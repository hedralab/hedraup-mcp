import test from 'node:test';
import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import { spawn } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHedraUpClient } from '../src/client.mjs';
import { MCP_TOOLS } from '../src/tools.mjs';
import { createMcpServer, SERVER_INFO } from '../src/server.mjs';

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BIN_PATH = path.join(PKG_DIR, 'bin/hedraup-mcp.mjs');

test('MCP initialize, tools/list (39 tools), resources/list và prompts/get chuẩn JSON-RPC 2.0', async () => {
  const server = createMcpServer({ apiKey: 'hu_live_test_key' });

  const init = await server.handleMessage({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } },
  });
  assert.equal(init.result.protocolVersion, '2025-03-26');
  assert.equal(init.result.serverInfo.name, SERVER_INFO.name);

  // Notification không có id phải trả null
  const notif = await server.handleMessage({ jsonrpc: '2.0', method: 'notifications/initialized' });
  assert.equal(notif, null);

  const toolsRes = await server.handleMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list' });
  assert.equal(toolsRes.result.tools.length, 39);
  assert.equal(toolsRes.result.tools.length, MCP_TOOLS.length);
  for (const t of toolsRes.result.tools) {
    assert.match(t.name, /^hedraup_/);
    assert.equal(t.inputSchema.type, 'object');
  }

  const resList = await server.handleMessage({ jsonrpc: '2.0', id: 3, method: 'resources/list' });
  assert.equal(resList.result.resources.length, 5);
  const uiRead = await server.handleMessage({
    jsonrpc: '2.0',
    id: 31,
    method: 'resources/read',
    params: { uri: 'ui://hedraup/calendar.html' },
  });
  assert.equal(uiRead.result.contents[0].mimeType, 'text/html;profile=mcp-app');
  assert.match(uiRead.result.contents[0].text, /window\.openai/);

  const promptRes = await server.handleMessage({
    jsonrpc: '2.0',
    id: 4,
    method: 'prompts/get',
    params: { name: 'triage-inbox-and-drafts' },
  });
  assert.match(promptRes.result.messages[0].content.text, /hedraup_list_inbox_conversations/);
});

test('Thực thi các MCP tools ánh xạ chuẩn REST API v1, Idempotency-Key và RFC 9457 problem+json', async () => {
  /** @type {{ url: string, method: string, headers: Record<string, string>, body?: any }[]} */
  const calls = [];
  const mockFetch = async (url, init = {}) => {
    const u = String(url);
    calls.push({
      url: u,
      method: init.method || 'GET',
      headers: init.headers || {},
      body: typeof init.body === 'string' ? JSON.parse(init.body) : init.body,
    });

    if (u.endsWith('/channels')) {
      return new Response(JSON.stringify({ data: [{ id: 'ch-1', platform: 'tiktok', status: 'connected' }] }), { status: 200 });
    }
    if (u.includes('/posts?validate_only=true')) {
      return new Response(JSON.stringify({ valid: true }), { status: 200 });
    }
    if (u.includes('/inbox/conversations?needs_human=true')) {
      return new Response(JSON.stringify({ data: [{ id: 'conv-1', needs_human: true }] }), { status: 200 });
    }
    if (u.endsWith('/ai/drafts/draft-409/send')) {
      return new Response(
        JSON.stringify({ type: 'urn:problem:conflict', title: 'Conflict', status: 409, detail: 'Draft already sent', code: 'conflict' }),
        { status: 409, headers: { 'content-type': 'application/problem+json', 'x-request-id': 'req-99' } },
      );
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };

  const client = createHedraUpClient({
    apiKey: 'hu_live_demo123',
    baseUrl: 'https://api.hedraup.com/v1',
    fetch: mockFetch,
  });
  const server = createMcpServer({ client, fetch: mockFetch });

  const ch = await server.handleMessage({
    jsonrpc: '2.0',
    id: 10,
    method: 'tools/call',
    params: { name: 'hedraup_list_channels', arguments: {} },
  });
  assert.equal(ch.result.isError, false);
  assert.match(ch.result.content[0].text, /"platform": "tiktok"/);
  assert.equal(ch.result.structuredContent.data[0].platform, 'tiktok');
  assert.equal(calls[0].headers.authorization, 'Bearer hu_live_demo123');

  const post = await server.handleMessage({
    jsonrpc: '2.0',
    id: 11,
    method: 'tools/call',
    params: {
      name: 'hedraup_create_post',
      arguments: {
        target_channel_ids: ['ch-1'],
        body: 'Test video',
        mode: 'draft',
        validate_only: true,
      },
    },
  });
  assert.equal(post.result.isError, false);
  assert.ok(calls[1].headers['idempotency-key'].startsWith('mcp-'), 'POST phải tự gắn Idempotency-Key');

  const inbox = await server.handleMessage({
    jsonrpc: '2.0',
    id: 12,
    method: 'tools/call',
    params: { name: 'hedraup_list_inbox_conversations', arguments: { needs_human: true } },
  });
  assert.equal(inbox.result.isError, false);
  assert.match(inbox.result.content[0].text, /conv-1/);

  // Lỗi RFC 9457 phải trả isError: true kèm mã lỗi & request_id
  const conflict = await server.handleMessage({
    jsonrpc: '2.0',
    id: 13,
    method: 'tools/call',
    params: { name: 'hedraup_approve_ai_draft', arguments: { draft_id: 'draft-409' } },
  });
  assert.equal(conflict.result.isError, true);
  assert.match(conflict.result.content[0].text, /409 \(conflict\): Draft already sent \[request_id=req-99\]/);

  const profileRes = await server.handleMessage({
    jsonrpc: '2.0',
    id: 14,
    method: 'tools/call',
    params: { name: 'hedraup_get_channel_profile', arguments: { channel_id: 'ch-1' } },
  });
  assert.equal(profileRes.result.isError, false);
  assert.ok(calls.some((c) => c.method === 'GET' && c.url.endsWith('/channels/ch-1/profile')));

  const showcaseRes = await server.handleMessage({
    jsonrpc: '2.0',
    id: 15,
    method: 'tools/call',
    params: { name: 'hedraup_manage_affiliate_showcase', arguments: { channel_id: 'ch-1', action: 'list', page_size: 20 } },
  });
  assert.equal(showcaseRes.result.isError, false);
  assert.ok(calls.some((c) => c.method === 'GET' && c.url.includes('/channels/ch-1/affiliate/showcase')));
});

test('uploadLocalMedia xử lý chuẩn cả single PUT lẫn multipart PUT + /media/upload/complete', async () => {
  const tmpDir = await mkdtemp(path.join(os.tmpdir(), 'hedraup-mcp-'));
  try {
    const filePath = path.join(tmpDir, 'clip.mp4');
    const content = Buffer.from('0123456789ABCDEF'); // 16 bytes
    await writeFile(filePath, content);

    const putChunks = [];
    let completedBody = null;

    const mockFetch = async (url, init = {}) => {
      const u = String(url);
      if (u.endsWith('/media/upload')) {
        return new Response(
          JSON.stringify({
            mode: 'multipart',
            key: 'u1/clip.mp4',
            uploadId: 'up-xyz',
            partSize: 10,
            publicUrl: 'https://media.hedraup.com/u1/clip.mp4',
            parts: [
              { partNumber: 1, uploadUrl: 'https://r2.example.com/part1' },
              { partNumber: 2, uploadUrl: 'https://r2.example.com/part2' },
            ],
          }),
          { status: 200 },
        );
      }
      if (u.startsWith('https://r2.example.com/part')) {
        putChunks.push(Buffer.from(init.body).toString('utf8'));
        return new Response('', { status: 200 });
      }
      if (u.endsWith('/media/upload/complete')) {
        completedBody = JSON.parse(init.body);
        return new Response(JSON.stringify({ key: 'u1/clip.mp4', publicUrl: 'https://media.hedraup.com/u1/clip.mp4' }), { status: 200 });
      }
      throw new Error(`Unexpected URL: ${u}`);
    };

    const client = createHedraUpClient({ apiKey: 'hu_live_k', fetch: mockFetch });
    const res = await client.uploadLocalMedia({ file_path: filePath });

    assert.equal(res.mode, 'multipart');
    assert.deepEqual(putChunks, ['0123456789', 'ABCDEF']);
    assert.deepEqual(completedBody, { key: 'u1/clip.mp4', upload_id: 'up-xyz', size: 16 });
    assert.equal(res.media_item.type, 'video');
    assert.equal(res.media_item.url, 'https://media.hedraup.com/u1/clip.mp4');
  } finally {
    await rm(tmpDir, { recursive: true, force: true });
  }
});

test('stdio framing hỗ trợ cả Content-Length header lẫn tiến trình CLI thực tế (newline JSON)', async () => {
  // 1. Kiểm tra Content-Length framing qua PassThrough
  const input = new PassThrough();
  const output = new PassThrough();
  const server = createMcpServer({ apiKey: 'hu_live_x' });
  server.connectStdio(input, output);

  const reqJson = JSON.stringify({ jsonrpc: '2.0', id: 77, method: 'ping' });
  const outPromise = new Promise((resolve) => {
    output.once('data', (chunk) => resolve(chunk.toString('utf8')));
  });
  input.write(`Content-Length: ${Buffer.byteLength(reqJson)}\r\n\r\n${reqJson}`);
  const framedReply = await outPromise;
  assert.match(framedReply, /^Content-Length: \d+\r\n\r\n\{"jsonrpc":"2\.0","id":77,"result":\{\}\}/);
  server. connectStdio && input.end();

  // 2. Chạy thật tiến trình CLI bin/hedraup-mcp.mjs với newline-delimited JSON
  const child = spawn(process.execPath, [BIN_PATH], { stdio: ['pipe', 'pipe', 'pipe'] });
  const linePromise = new Promise((resolve, reject) => {
    let acc = '';
    child.stdout.on('data', (d) => {
      acc += d.toString('utf8');
      if (acc.includes('\n')) resolve(acc.trim());
    });
    child.on('error', reject);
  });
  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} })}\n`);
  const line = await linePromise;
  child.kill();
  const parsed = JSON.parse(line);
  assert.equal(parsed.id, 1);
  assert.equal(parsed.result.serverInfo.name, '@hedralab/mcp-server');
});

test('hedraup_send_inbox_reply hỗ trợ image_url & whatsapp_action; hedraup_reply_post_comment truyền private_reply', async () => {
  /** @type {{ url: string, method: string, body?: any }[]} */
  const calls = [];
  const mockFetch = async (url, init = {}) => {
    calls.push({
      url: String(url),
      method: init.method || 'GET',
      body: typeof init.body === 'string' ? JSON.parse(init.body) : undefined,
    });
    return new Response(JSON.stringify({ ok: true }), { status: 200 });
  };
  const server = createMcpServer({ apiKey: 'hu_live_demo123', fetch: mockFetch });

  const r1 = await server.handleMessage({
    jsonrpc: '2.0',
    id: 21,
    method: 'tools/call',
    params: {
      name: 'hedraup_send_inbox_reply',
      arguments: { whatsapp_action: 'list_templates', channel_id: 'ch-wa', template_status: 'APPROVED' },
    },
  });
  assert.equal(r1.result.isError, false);
  assert.match(calls[0].url, /\/channels\/ch-wa\/whatsapp\/templates\?status=APPROVED$/);

  const r2 = await server.handleMessage({
    jsonrpc: '2.0',
    id: 22,
    method: 'tools/call',
    params: {
      name: 'hedraup_reply_post_comment',
      arguments: { target_id: 'tgt-1', reply_to: 'cmt-1', text: 'Inbox ạ', private_reply: true },
    },
  });
  assert.equal(r2.result.isError, false);
  assert.equal(calls[1].body.private_reply, true);
});
