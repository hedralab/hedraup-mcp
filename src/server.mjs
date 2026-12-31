// Máy chủ MCP JSON-RPC 2.0 chuẩn (tương thích MCP 2025-03-26 & 2024-11-05).
// Hỗ trợ tự động cả 2 kiểu đóng khung trên stdio: newline-delimited JSON (\n) và Content-Length header.
import { createHedraUpClient } from './client.mjs';
import { MCP_TOOLS, executeMcpTool } from './tools.mjs';
import {
  MCP_APP_EXTENSION_ID,
  MCP_APP_MIME_TYPE,
  MCP_APP_RESOURCES,
  renderMcpAppWidget,
} from './apps-ui.mjs';

export const SERVER_INFO = {
  name: '@hedralab/mcp-server',
  version: '1.3.0',
};

const SUPPORTED_PROTOCOLS = ['2025-03-26', '2024-11-05'];

export const MCP_RESOURCES = [
  {
    uri: 'hedraup://docs/llms-full',
    name: 'Hedra Up Full Product & API Reference (llms-full.txt)',
    description: 'Complete Markdown guide to Hedra Up omnichannel publishing, two-stage AI comment-to-inbox care, WhatsApp Coexistence, and plans.',
    mimeType: 'text/markdown',
  },
  {
    uri: 'hedraup://api/openapi',
    name: 'Hedra Up Public REST API v1 OpenAPI 3.1 Schema',
    description: 'Live OpenAPI 3.1 JSON schema from https://api.hedraup.com/v1/openapi.json.',
    mimeType: 'application/json',
  },
  ...MCP_APP_RESOURCES,
];

export const MCP_PROMPTS = [
  {
    name: 'triage-inbox-and-drafts',
    description: 'Inspect Unified Inbox conversations needing human attention alongside pending AI drafts, and summarize proposed replies.',
    arguments: [],
  },
  {
    name: 'schedule-multi-channel-video',
    description: 'Upload a local video file 1:1 without recompression and schedule it to connected TikTok, Instagram Reels, and Threads channels.',
    arguments: [
      { name: 'file_path', description: 'Local path to the video file', required: true },
      { name: 'scheduled_at', description: 'ISO-8601 publish time', required: true },
      { name: 'caption', description: 'Video title (line 1) and description', required: true },
    ],
  },
];

export function createMcpServer(opts = {}) {
  const client = opts.client || createHedraUpClient(opts);
  const siteBase = (opts.siteBase || 'https://hedraup.com').replace(/\/$/, '');
  const fetchImpl = opts.fetch || globalThis.fetch;

  /**
   * Xử lý một thông điệp JSON-RPC 2.0; trả `null` với notification không có `id`.
   * @param {any} msg
   */
  async function handleMessage(msg) {
    if (!msg || typeof msg !== 'object') {
      return { jsonrpc: '2.0', id: null, error: { code: -32600, message: 'Invalid Request' } };
    }

    const isNotification = msg.id === undefined;
    const id = msg.id ?? null;
    const method = msg.method;
    const params = msg.params || {};

    if (isNotification) {
      return null;
    }

    try {
      switch (method) {
        case 'initialize': {
          const requested = typeof params.protocolVersion === 'string' ? params.protocolVersion : SUPPORTED_PROTOCOLS[0];
          const protocolVersion = SUPPORTED_PROTOCOLS.includes(requested) ? requested : SUPPORTED_PROTOCOLS[0];
          return {
            jsonrpc: '2.0',
            id,
            result: {
              protocolVersion,
              capabilities: {
                tools: { listChanged: false },
                resources: { subscribe: false, listChanged: false },
                prompts: { listChanged: false },
                extensions: {
                  [MCP_APP_EXTENSION_ID]: {
                    mimeTypes: [MCP_APP_MIME_TYPE],
                  },
                },
              },
              serverInfo: SERVER_INFO,
              instructions:
                'Hedra Up MCP Server manages multi-channel social publishing (1:1 original media up to 2 GB across 19+ social, messaging, commerce & blog channels), cross-channel & GSC/GA4 analytics, TikTok Shop & Lazada commerce, Unified Omnichannel Inbox, comment moderation, and AI customer-care drafts via https://api.hedraup.com/v1.',
            },
          };
        }

        case 'ping':
          return { jsonrpc: '2.0', id, result: {} };

        case 'tools/list':
          return { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } };

        case 'tools/call': {
          const toolName = params.name;
          const toolArgs = params.arguments || {};
          if (!MCP_TOOLS.some((t) => t.name === toolName)) {
            return {
              jsonrpc: '2.0',
              id,
              error: { code: -32602, message: `Unknown tool: ${toolName}` },
            };
          }
          try {
            const output = await executeMcpTool(toolName, toolArgs, client);
            const payloadOut = output ?? { ok: true };
            const structuredContent =
              payloadOut && typeof payloadOut === 'object' && !Array.isArray(payloadOut)
                ? payloadOut
                : { data: payloadOut };
            return {
              jsonrpc: '2.0',
              id,
              result: {
                content: [{ type: 'text', text: JSON.stringify(payloadOut, null, 2) }],
                structuredContent,
                isError: false,
              },
            };
          } catch (toolErr) {
            const message = toolErr instanceof Error ? toolErr.message : String(toolErr);
            const payload =
              toolErr && typeof toolErr === 'object' && 'raw' in toolErr && toolErr.raw
                ? `${message}\n${JSON.stringify(toolErr.raw, null, 2)}`
                : message;
            return {
              jsonrpc: '2.0',
              id,
              result: {
                content: [{ type: 'text', text: payload }],
                isError: true,
              },
            };
          }
        }

        case 'resources/list':
          return { jsonrpc: '2.0', id, result: { resources: MCP_RESOURCES } };

        case 'resources/read': {
          const uri = params.uri;
          if (uri === 'hedraup://docs/llms-full') {
            const res = await fetchImpl(`${siteBase}/llms-full.txt`);
            const text = await res.text();
            return {
              jsonrpc: '2.0',
              id,
              result: { contents: [{ uri, mimeType: 'text/markdown', text }] },
            };
          }
          if (uri === 'hedraup://api/openapi') {
            const res = await fetchImpl(`${client.baseUrl}/openapi.json`);
            const text = await res.text();
            return {
              jsonrpc: '2.0',
              id,
              result: { contents: [{ uri, mimeType: 'application/json', text }] },
            };
          }
          const widgetHtml = renderMcpAppWidget(uri);
          if (widgetHtml) {
            return {
              jsonrpc: '2.0',
              id,
              result: {
                contents: [
                  {
                    uri,
                    mimeType: MCP_APP_MIME_TYPE,
                    text: widgetHtml,
                    _meta: { ui: { prefersBorder: true } },
                  },
                ],
              },
            };
          }
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: `Unknown resource URI: ${uri}` },
          };
        }

        case 'prompts/list':
          return { jsonrpc: '2.0', id, result: { prompts: MCP_PROMPTS } };

        case 'prompts/get': {
          if (params.name === 'triage-inbox-and-drafts') {
            return {
              jsonrpc: '2.0',
              id,
              result: {
                description: 'Triage conversations needing human help and pending AI drafts.',
                messages: [
                  {
                    role: 'user',
                    content: {
                      type: 'text',
                      text: 'Call `hedraup_list_inbox_conversations` with `needs_human: true` and `hedraup_list_ai_drafts`. Summarize each customer thread, show any queued AI draft reply, and ask me before calling `hedraup_approve_ai_draft` or `hedraup_send_inbox_reply`.',
                    },
                  },
                ],
              },
            };
          }
          if (params.name === 'schedule-multi-channel-video') {
            const fp = params.arguments?.file_path || '<file_path>';
            const at = params.arguments?.scheduled_at || '<ISO-8601>';
            const cap = params.arguments?.caption || '<caption>';
            return {
              jsonrpc: '2.0',
              id,
              result: {
                description: 'Upload a local video and schedule it across connected channels.',
                messages: [
                  {
                    role: 'user',
                    content: {
                      type: 'text',
                      text: `1. Call \`hedraup_list_channels\` to find my connected video channels.\n2. Upload "${fp}" via \`hedraup_upload_local_media\`.\n3. Run \`hedraup_create_post\` with \`validate_only: true\` first for scheduled_at="${at}" and caption:\n${cap}\n4. Once validation succeeds, create the scheduled post and report the post ID.`,
                    },
                  },
                ],
              },
            };
          }
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: `Unknown prompt: ${params.name}` },
          };
        }

        default:
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32601, message: `Method not found: ${method}` },
          };
      }
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32603, message: err instanceof Error ? err.message : 'Internal error' },
      };
    }
  }

  /**
   * Nối máy chủ vào luồng stdin / stdout (tự nhận diện newline JSON hoặc Content-Length framing).
   * @param {NodeJS.ReadableStream} input
   * @param {NodeJS.WritableStream} output
   */
  function connectStdio(input = process.stdin, output = process.stdout) {
    let buffer = Buffer.alloc(0);
    /** @type {'line' | 'header'} */
    let replyMode = 'line';

    function send(payload) {
      if (!payload) return;
      const json = JSON.stringify(payload);
      if (replyMode === 'header') {
        const byteLen = Buffer.byteLength(json, 'utf8');
        output.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
      } else {
        output.write(`${json}\n`);
      }
    }

    async function dispatchRaw(rawStr) {
      const trimmed = rawStr.trim();
      if (!trimmed) return;
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        send({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } });
        return;
      }
      if (Array.isArray(parsed)) {
        const replies = (await Promise.all(parsed.map((m) => handleMessage(m)))).filter(Boolean);
        if (replies.length > 0) send(replies);
        return;
      }
      const reply = await handleMessage(parsed);
      if (reply) send(reply);
    }

    async function drain() {
      while (buffer.length > 0) {
        // Bỏ khoảng trắng dẫn đầu giữa các frame (trừ khi chưa đủ dòng)
        const headStr = buffer.subarray(0, Math.min(buffer.length, 64)).toString('utf8');
        if (/^Content-Length:/i.test(headStr)) {
          replyMode = 'header';
          const sepIdx = buffer.indexOf('\r\n\r\n');
          if (sepIdx === -1) return;
          const headerBlock = buffer.subarray(0, sepIdx).toString('utf8');
          const m = /Content-Length:\s*(\d+)/i.exec(headerBlock);
          if (!m) {
            buffer = buffer.subarray(sepIdx + 4);
            continue;
          }
          const len = Number(m[1]);
          const bodyStart = sepIdx + 4;
          if (buffer.length < bodyStart + len) return;
          const jsonStr = buffer.subarray(bodyStart, bodyStart + len).toString('utf8');
          buffer = buffer.subarray(bodyStart + len);
          await dispatchRaw(jsonStr);
          continue;
        }

        const nlIdx = buffer.indexOf(0x0a); // '\n'
        if (nlIdx === -1) return;
        const line = buffer.subarray(0, nlIdx).toString('utf8');
        buffer = buffer.subarray(nlIdx + 1);
        if (!line.trim()) continue;
        replyMode = 'line';
        await dispatchRaw(line);
      }
    }

    let chain = Promise.resolve();
    input.on('data', (chunk) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      buffer = Buffer.concat([buffer, buf]);
      chain = chain.then(drain).catch((err) => {
        process.stderr.write(`[hedraup-mcp] stdio error: ${err instanceof Error ? err.message : String(err)}\n`);
      });
    });

    return { close: () => input.removeAllListeners('data') };
  }

  return {
    client,
    handleMessage,
    connectStdio,
  };
}
