// HTTP client mỏng gọi Hedra Up Public REST API v1 (https://api.hedraup.com/v1).
// Hỗ trợ tự sinh Idempotency-Key, xử lý chuẩn lỗi RFC 9457 application/problem+json và upload single/multipart R2 tới 2 GB.
import { randomUUID } from 'node:crypto';
import { open, stat } from 'node:fs/promises';
import path from 'node:path';

export const DEFAULT_API_BASE = 'https://api.hedraup.com/v1';

const MIME_BY_EXT = {
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  avi: 'video/x-msvideo',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

export class HedraUpApiError extends Error {
  /** @param {number} status @param {string} code @param {string} detail @param {string | null} requestId @param {unknown} raw */
  constructor(status, code, detail, requestId, raw) {
    super(`Hedra Up API ${status} (${code}): ${detail}${requestId ? ` [request_id=${requestId}]` : ''}`);
    this.name = 'HedraUpApiError';
    this.status = status;
    this.code = code;
    this.detail = detail;
    this.requestId = requestId;
    this.raw = raw;
  }
}

export function createHedraUpClient(opts = {}) {
  const baseUrl = (opts.baseUrl || process.env.HEDRAUP_API_BASE_URL || DEFAULT_API_BASE).replace(/\/$/, '');
  const getApiKey = () => opts.apiKey || process.env.HEDRAUP_API_KEY || '';
  const fetchImpl = opts.fetch || globalThis.fetch;

  /**
   * @param {string} method
   * @param {string} routePath
   * @param {{ query?: Record<string, unknown>, body?: unknown, idempotencyKey?: string, auth?: boolean }} [reqOpts]
   */
  async function request(method, routePath, reqOpts = {}) {
    const needAuth = reqOpts.auth !== false;
    const apiKey = getApiKey().trim();
    if (needAuth && !apiKey) {
      throw new Error(
        'Missing HEDRAUP_API_KEY. Create an API key (starting with hu_live_) at https://hedraup.com/en/app/settings/developers and pass it via the HEDRAUP_API_KEY environment variable.',
      );
    }

    const url = new URL(`${baseUrl}${routePath.startsWith('/') ? routePath : `/${routePath}`}`);
    if (reqOpts.query) {
      for (const [k, v] of Object.entries(reqOpts.query)) {
        if (v !== undefined && v !== null && v !== '') {
          url.searchParams.set(k, String(v));
        }
      }
    }

    /** @type {Record<string, string>} */
    const headers = {
      accept: 'application/json, application/problem+json',
      'user-agent': '@hedralab/mcp-server/1.0.0',
    };
    if (needAuth) headers.authorization = `Bearer ${apiKey}`;
    if (reqOpts.idempotencyKey) {
      headers['idempotency-key'] = reqOpts.idempotencyKey;
    } else if (method === 'POST' && reqOpts.auth !== false) {
      headers['idempotency-key'] = `mcp-${randomUUID()}`;
    }

    let payload;
    if (reqOpts.body !== undefined) {
      headers['content-type'] = 'application/json';
      payload = JSON.stringify(reqOpts.body);
    }

    const res = await fetchImpl(url.toString(), {
      method,
      headers,
      body: payload,
    });

    const requestId = res.headers.get('x-request-id');
    const text = await res.text();
    let parsed = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = { raw: text };
      }
    }

    if (!res.ok) {
      const code = (parsed && typeof parsed === 'object' && parsed.code) || `http_${res.status}`;
      const detail =
        (parsed && typeof parsed === 'object' && (parsed.detail || parsed.title || parsed.message)) ||
        text ||
        res.statusText;
      throw new HedraUpApiError(res.status, String(code), String(detail), requestId, parsed);
    }

    return parsed;
  }

  /**
   * Upload tệp ảnh/video từ ổ đĩa cục bộ lên R2 của Hedra Up (tự động chọn single PUT <= 100 MB hoặc multipart PUT > 100 MB).
   * @param {{ file_path: string, mime_type?: string }} input
   */
  async function uploadLocalMedia(input) {
    const absPath = path.resolve(input.file_path);
    const info = await stat(absPath);
    if (!info.isFile() || info.size <= 0) {
      throw new Error(`File does not exist or is empty: ${absPath}`);
    }

    const rawExt = path.extname(absPath).replace(/^\./, '').toLowerCase() || 'mp4';
    const mimeType = input.mime_type || MIME_BY_EXT[rawExt] || 'application/octet-stream';
    const mediaKind = mimeType.startsWith('image/') ? 'image' : 'video';

    const ticket = await request('POST', '/media/upload', {
      body: {
        size: info.size,
        type: mimeType,
        ext: rawExt,
        storage: 'r2',
      },
    });

    const handle = await open(absPath, 'r');
    try {
      if (ticket.mode === 'multipart' && Array.isArray(ticket.parts)) {
        const partSize = Number(ticket.partSize);
        for (const part of ticket.parts) {
          const partIndex = Number(part.partNumber) - 1;
          const offset = partIndex * partSize;
          const length = Math.min(partSize, info.size - offset);
          const buf = Buffer.allocUnsafe(length);
          const { bytesRead } = await handle.read(buf, 0, length, offset);
          const slice = bytesRead === length ? buf : buf.subarray(0, bytesRead);

          const putRes = await fetchImpl(part.uploadUrl, {
            method: 'PUT',
            headers: { 'content-type': mimeType },
            body: slice,
          });
          if (!putRes.ok) {
            throw new Error(`Multipart PUT failed on part ${part.partNumber} (HTTP ${putRes.status})`);
          }
        }

        const completed = await request('POST', '/media/upload/complete', {
          body: {
            key: ticket.key,
            upload_id: ticket.uploadId,
            size: info.size,
          },
        });

        return {
          mode: 'multipart',
          key: completed.key ?? ticket.key,
          publicUrl: completed.publicUrl ?? ticket.publicUrl,
          size: info.size,
          mime_type: mimeType,
          media_item: {
            url: completed.publicUrl ?? ticket.publicUrl,
            path: completed.key ?? ticket.key,
            name: path.basename(absPath),
            type: mediaKind,
            size: info.size,
          },
        };
      }

      // Single PUT (<= 100 MB)
      const buf = Buffer.allocUnsafe(info.size);
      await handle.read(buf, 0, info.size, 0);
      const putRes = await fetchImpl(ticket.uploadUrl, {
        method: 'PUT',
        headers: { 'content-type': mimeType },
        body: buf,
      });
      if (!putRes.ok) {
        throw new Error(`Single PUT upload failed (HTTP ${putRes.status})`);
      }

      return {
        mode: 'single',
        key: ticket.key,
        publicUrl: ticket.publicUrl,
        size: info.size,
        mime_type: mimeType,
        media_item: {
          url: ticket.publicUrl,
          path: ticket.key,
          name: path.basename(absPath),
          type: mediaKind,
          size: info.size,
        },
      };
    } finally {
      await handle.close();
    }
  }

  return {
    baseUrl,
    request,
    uploadLocalMedia,
  };
}
