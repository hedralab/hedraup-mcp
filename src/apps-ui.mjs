// MCP Apps Interactive UI (SEP-1865 / io.modelcontextprotocol/ui) & ChatGPT Apps SDK Dual-Compatible Widgets.
// Single-file HTML/CSS/JS bundles (0 external CDNs, CSP-safe, prefers-color-scheme light/dark, strict XSS escaping).

export const MCP_APP_MIME_TYPE = 'text/html;profile=mcp-app';
export const MCP_APP_EXTENSION_ID = 'io.modelcontextprotocol/ui';

export const MCP_APP_URIS = {
  calendar: 'ui://hedraup/calendar.html',
  inbox: 'ui://hedraup/inbox.html',
  analytics: 'ui://hedraup/analytics.html',
};

export const MCP_APP_RESOURCES = [
  {
    uri: MCP_APP_URIS.calendar,
    name: 'Hedra Up Content Calendar (MCP App)',
    description:
      'Interactive schedule board for TikTok, Instagram, Facebook, Threads, LinkedIn, Lazada, and other connected channels with status filters, refresh, and cancel actions.',
    mimeType: MCP_APP_MIME_TYPE,
  },
  {
    uri: MCP_APP_URIS.inbox,
    name: 'Hedra Up Unified Inbox & AI Drafts (MCP App)',
    description:
      'Interactive omnichannel inbox and 1-click AI draft approval console for reviewing customer conversations and sending grounded replies inline inside Claude or ChatGPT.',
    mimeType: MCP_APP_MIME_TYPE,
  },
  {
    uri: MCP_APP_URIS.analytics,
    name: 'Hedra Up Analytics Mini-Dashboard (MCP App)',
    description:
      'Interactive KPI cards, horizontal comparison chart, and top-performing posts table for connected social and commerce channels.',
    mimeType: MCP_APP_MIME_TYPE,
  },
];

function buildToolUiMeta(resourceUri, invoking, invoked) {
  return {
    ui: {
      resourceUri,
      visibility: ['model', 'app'],
    },
    'openai/outputTemplate': resourceUri,
    'openai/toolInvocation/invoking': invoking,
    'openai/toolInvocation/invoked': invoked,
  };
}

export const MCP_TOOL_UI_META = {
  hedraup_list_posts: buildToolUiMeta(
    MCP_APP_URIS.calendar,
    'Loading Hedra Up content calendar...',
    'Content calendar ready.',
  ),
  hedraup_get_post: buildToolUiMeta(
    MCP_APP_URIS.calendar,
    'Loading post details...',
    'Post details ready.',
  ),
  hedraup_list_inbox_conversations: buildToolUiMeta(
    MCP_APP_URIS.inbox,
    'Loading Unified Inbox conversations...',
    'Unified Inbox ready.',
  ),
  hedraup_list_ai_drafts: buildToolUiMeta(
    MCP_APP_URIS.inbox,
    'Loading pending AI drafts...',
    'AI drafts ready.',
  ),
  hedraup_get_channel_analytics: buildToolUiMeta(
    MCP_APP_URIS.analytics,
    'Loading channel analytics...',
    'Channel analytics ready.',
  ),
  hedraup_list_post_analytics: buildToolUiMeta(
    MCP_APP_URIS.analytics,
    'Loading post performance metrics...',
    'Post analytics ready.',
  ),
};

const SHARED_CSS = `
:root {
  color-scheme: light dark;
  --bg: #ffffff;
  --surface: #f7f8fa;
  --surface-2: #eff1f5;
  --border: #e2e6ee;
  --text: #111827;
  --muted: #5b6474;
  --accent: #4f46e5;
  --accent-hover: #4338ca;
  --accent-text: #ffffff;
  --ok-bg: #ecfdf5;
  --ok-text: #047857;
  --warn-bg: #fffbeb;
  --warn-text: #b45309;
  --err-bg: #fef2f2;
  --err-text: #b91c1c;
  --info-bg: #eef2ff;
  --info-text: #3730a3;
  --radius: 12px;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #0f1117;
    --surface: #171a23;
    --surface-2: #1f2430;
    --border: #2a3140;
    --text: #f3f4f6;
    --muted: #9ca3af;
    --accent: #6366f1;
    --accent-hover: #818cf8;
    --accent-text: #ffffff;
    --ok-bg: rgba(16,185,129,0.16);
    --ok-text: #6ee7b7;
    --warn-bg: rgba(245,158,11,0.16);
    --warn-text: #fcd34d;
    --err-bg: rgba(239,68,68,0.16);
    --err-text: #fca5a5;
    --info-bg: rgba(99,102,241,0.18);
    --info-text: #c7d2fe;
  }
}
* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  font-size: 13px;
  line-height: 1.45;
}
.app { padding: 14px; display: flex; flex-direction: column; gap: 12px; }
.header { display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
.brand { display: flex; align-items: center; gap: 8px; font-weight: 700; font-size: 14px; }
.dot { width: 8px; height: 8px; border-radius: 999px; background: var(--accent); display: inline-block; }
.subtitle { font-size: 12px; color: var(--muted); font-weight: 400; }
.toolbar { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
.pill {
  appearance: none;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}
.pill.active { background: var(--accent); border-color: var(--accent); color: var(--accent-text); }
.btn {
  appearance: none;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.btn:hover:not(:disabled) { background: var(--surface-2); }
.btn:disabled { opacity: 0.55; cursor: not-allowed; }
.btn-primary { background: var(--accent); border-color: var(--accent); color: var(--accent-text); }
.btn-primary:hover:not(:disabled) { background: var(--accent-hover); }
.btn-danger { color: var(--err-text); border-color: rgba(239,68,68,0.35); background: var(--err-bg); }
.list { display: flex; flex-direction: column; gap: 8px; }
.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; }
.badge {
  display: inline-flex;
  align-items: center;
  border-radius: 999px;
  padding: 2px 8px;
  font-size: 11px;
  font-weight: 600;
  text-transform: capitalize;
  background: var(--surface-2);
  color: var(--text);
}
.badge.ok { background: var(--ok-bg); color: var(--ok-text); }
.badge.warn { background: var(--warn-bg); color: var(--warn-text); }
.badge.err { background: var(--err-bg); color: var(--err-text); }
.badge.info { background: var(--info-bg); color: var(--info-text); }
.muted { color: var(--muted); font-size: 12px; }
.caption { white-space: pre-wrap; word-break: break-word; }
.empty {
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  padding: 22px 14px;
  text-align: center;
  color: var(--muted);
}
.toast {
  font-size: 12px;
  padding: 7px 10px;
  border-radius: 8px;
  background: var(--info-bg);
  color: var(--info-text);
  display: none;
}
.toast.show { display: block; }
.toast.err { background: var(--err-bg); color: var(--err-text); }
.toast.ok { background: var(--ok-bg); color: var(--ok-text); }
textarea, input[type="text"] {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text);
  padding: 7px 9px;
  font: inherit;
  font-size: 12px;
  resize: vertical;
}
.kpi-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
@media (max-width: 560px) { .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
.kpi {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 10px 12px;
}
.kpi-label { font-size: 11px; color: var(--muted); margin-bottom: 4px; }
.kpi-val { font-size: 18px; font-weight: 700; letter-spacing: -0.02em; }
.bar-row { display: grid; grid-template-columns: 120px 1fr 72px; align-items: center; gap: 8px; font-size: 12px; }
.bar-track { height: 8px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
.bar-fill { height: 100%; border-radius: 999px; background: var(--accent); }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
th, td { padding: 7px 6px; border-bottom: 1px solid var(--border); text-align: left; }
th { color: var(--muted); font-weight: 600; }
.num { text-align: right; font-variant-numeric: tabular-nums; }
.msg-list { display: flex; flex-direction: column; gap: 6px; max-height: 220px; overflow-y: auto; padding-right: 4px; }
.msg { padding: 7px 10px; border-radius: 10px; font-size: 12px; background: var(--surface-2); max-width: 88%; }
.msg.out { align-self: flex-end; background: var(--info-bg); color: var(--text); }
`;

const SHARED_BRIDGE_JS = `
function esc(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fmtNum(v) {
  var n = Number(v || 0);
  if (!isFinite(n)) return '0';
  if (Math.abs(n) >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (Math.abs(n) >= 1000) return (n / 1000).toFixed(1) + 'K';
  return Math.round(n).toLocaleString();
}

function fmtTime(iso) {
  if (!iso) return '—';
  var d = new Date(iso);
  if (isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function parsePayload(raw) {
  if (!raw) return null;
  if (typeof raw === 'string') {
    try { return JSON.parse(raw); } catch (e) { return { raw: raw }; }
  }
  if (raw.structuredContent && typeof raw.structuredContent === 'object') return raw.structuredContent;
  if (Array.isArray(raw.content)) {
    var txt = raw.content.find(function (c) { return c && c.type === 'text' && typeof c.text === 'string'; });
    if (txt) {
      try { return JSON.parse(txt.text); } catch (e) { return { raw: txt.text }; }
    }
  }
  return raw;
}

function createDualBridge(onData, onInput) {
  var nextId = 1;
  var pending = {};

  function notifySize() {
    try {
      var h = Math.max(120, Math.min(960, document.documentElement.scrollHeight || document.body.scrollHeight || 240));
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({
          jsonrpc: '2.0',
          method: 'ui/notifications/size-changed',
          params: { height: h, width: document.documentElement.clientWidth || 600 }
        }, '*');
      }
    } catch (e) {}
  }

  function sendRpc(method, params) {
    return new Promise(function (resolve, reject) {
      if (!window.parent || window.parent === window) {
        reject(new Error('Host bridge unavailable'));
        return;
      }
      var id = nextId++;
      var timer = setTimeout(function () {
        delete pending[id];
        reject(new Error('Tool call timed out'));
      }, 20000);
      pending[id] = function (msg) {
        clearTimeout(timer);
        if (msg.error) reject(new Error(msg.error.message || 'Host RPC error'));
        else resolve(msg.result);
      };
      window.parent.postMessage({ jsonrpc: '2.0', id: id, method: method, params: params || {} }, '*');
    });
  }

  async function callTool(name, args) {
    // 1. ChatGPT Apps SDK bridge (window.openai)
    if (window.openai && typeof window.openai.callTool === 'function') {
      var oaiRes = await window.openai.callTool(name, args || {});
      return parsePayload(oaiRes);
    }
    // 2. Open MCP Apps standard (JSON-RPC over postMessage)
    var rpcRes = await sendRpc('tools/call', { name: name, arguments: args || {} });
    return parsePayload(rpcRes);
  }

  window.addEventListener('message', function (event) {
    var msg = event && event.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.id != null && pending[msg.id]) {
      var fn = pending[msg.id];
      delete pending[msg.id];
      fn(msg);
      return;
    }
    if (msg.method === 'ui/notifications/tool-input' && onInput) {
      onInput(msg.params && msg.params.arguments ? msg.params.arguments : msg.params);
      notifySize();
    } else if (msg.method === 'ui/notifications/tool-result' && onData) {
      onData(parsePayload(msg.params));
      notifySize();
    } else if (msg.method === 'ui/notifications/host-context-changed') {
      notifySize();
    }
  });

  // ChatGPT Apps SDK initial state & updates
  window.addEventListener('openai:set_globals', function (ev) {
    var g = (ev && ev.detail && ev.detail.globals) || window.openai;
    if (g && (g.toolOutput || g.toolInput) && onData) {
      onData(parsePayload(g.toolOutput || g.toolInput));
      notifySize();
    }
  });

  if (window.openai) {
    var initial = window.openai.toolOutput || window.openai.toolInput;
    if (initial && onData) setTimeout(function () { onData(parsePayload(initial)); notifySize(); }, 0);
  } else if (window.parent && window.parent !== window) {
    try {
      window.parent.postMessage({
        jsonrpc: '2.0',
        id: nextId++,
        method: 'ui/initialize',
        params: {
          protocolVersion: '2025-03-26',
          appCapabilities: {},
          appInfo: { name: 'hedraup-mcp-app', version: '1.3.0' }
        }
      }, '*');
    } catch (e) {}
  }

  return { callTool: callTool, notifySize: notifySize };
}
`;

function wrapHtml(title, bodyHtml, appScript) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${title}</title>
<style>${SHARED_CSS}</style>
</head>
<body>
${bodyHtml}
<script>
${SHARED_BRIDGE_JS}
${appScript}
</script>
</body>
</html>`;
}

function renderCalendarWidget() {
  const body = `
<div class="app">
  <div class="header">
    <div class="brand"><span class="dot"></span><span>Hedra Up Content Calendar</span><span class="subtitle" id="count"></span></div>
    <div class="toolbar">
      <button class="btn" id="btn-refresh" type="button">Refresh</button>
    </div>
  </div>
  <div class="toolbar" id="filters">
    <button class="pill active" data-filter="all" type="button">All</button>
    <button class="pill" data-filter="scheduled" type="button">Scheduled</button>
    <button class="pill" data-filter="draft" type="button">Draft</button>
    <button class="pill" data-filter="published" type="button">Published</button>
    <button class="pill" data-filter="failed" type="button">Failed</button>
  </div>
  <div class="toast" id="toast"></div>
  <div class="list" id="list"><div class="empty">Waiting for posts from Hedra Up...</div></div>
</div>`;

  const script = `
var state = { posts: [], filter: 'all', busy: false };
var toastEl = document.getElementById('toast');
var listEl = document.getElementById('list');
var countEl = document.getElementById('count');

function showToast(text, kind) {
  toastEl.textContent = text;
  toastEl.className = 'toast show' + (kind ? ' ' + kind : '');
  setTimeout(function () { toastEl.className = 'toast'; }, 4000);
}

function extractPosts(payload) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.posts)) return payload.posts;
  if (payload.post && typeof payload.post === 'object') return [payload.post];
  if (payload.id) return [payload];
  return [];
}

function statusClass(s) {
  s = String(s || '').toLowerCase();
  if (s === 'published' || s === 'succeeded' || s === 'posted') return 'ok';
  if (s === 'scheduled' || s === 'queued' || s === 'processing') return 'info';
  if (s === 'failed' || s === 'error' || s === 'cancelled') return 'err';
  return 'warn';
}

function render() {
  var rows = state.posts.filter(function (p) {
    if (state.filter === 'all') return true;
    var s = String(p.status || '').toLowerCase();
    return s === state.filter || (state.filter === 'published' && s === 'succeeded');
  });
  countEl.textContent = rows.length + ' / ' + state.posts.length;
  if (!rows.length) {
    listEl.innerHTML = '<div class="empty">No posts match this filter.</div>';
    bridge.notifySize();
    return;
  }
  listEl.innerHTML = rows.map(function (p) {
    var st = String(p.status || 'draft');
    var canCancel = st === 'scheduled' || st === 'draft' || st === 'queued';
    var targets = Array.isArray(p.platforms) ? p.platforms : (Array.isArray(p.target_platforms) ? p.target_platforms : []);
    var platText = targets.length ? targets.join(', ') : (p.platform || p.target_hint || 'channel');
    var caption = p.body || p.caption || p.title || '(no caption)';
    var when = p.scheduled_at || p.published_at || p.created_at;
    return '<div class="card">' +
      '<div class="row">' +
        '<div class="toolbar">' +
          '<span class="badge ' + statusClass(st) + '">' + esc(st) + '</span>' +
          '<span class="badge">' + esc(platText) + '</span>' +
        '</div>' +
        '<span class="muted">' + esc(fmtTime(when)) + '</span>' +
      '</div>' +
      '<div class="caption">' + esc(String(caption).slice(0, 260)) + (String(caption).length > 260 ? '…' : '') + '</div>' +
      '<div class="row">' +
        '<span class="muted">ID: ' + esc(String(p.id || '').slice(0, 12)) + '</span>' +
        (canCancel ? '<button class="btn btn-danger" data-cancel="' + esc(p.id || '') + '" type="button">Cancel Post</button>' : '') +
      '</div>' +
    '</div>';
  }).join('');
  bridge.notifySize();
}

var bridge = createDualBridge(function (data) {
  state.posts = extractPosts(data);
  render();
});

document.getElementById('filters').addEventListener('click', function (ev) {
  var btn = ev.target && ev.target.closest ? ev.target.closest('[data-filter]') : null;
  if (!btn) return;
  state.filter = btn.getAttribute('data-filter') || 'all';
  document.querySelectorAll('#filters .pill').forEach(function (el) {
    el.classList.toggle('active', el === btn);
  });
  render();
});

document.getElementById('btn-refresh').addEventListener('click', async function () {
  var btn = this;
  btn.disabled = true;
  try {
    var data = await bridge.callTool('hedraup_list_posts', { limit: 30 });
    state.posts = extractPosts(data);
    render();
    showToast('Calendar refreshed.', 'ok');
  } catch (e) {
    showToast(e.message || 'Failed to refresh posts', 'err');
  } finally {
    btn.disabled = false;
  }
});

listEl.addEventListener('click', async function (ev) {
  var btn = ev.target && ev.target.closest ? ev.target.closest('[data-cancel]') : null;
  if (!btn) return;
  var postId = btn.getAttribute('data-cancel');
  if (!postId) return;
  btn.disabled = true;
  try {
    await bridge.callTool('hedraup_cancel_post', { post_id: postId });
    state.posts = state.posts.map(function (p) {
      return String(p.id) === String(postId) ? Object.assign({}, p, { status: 'cancelled' }) : p;
    });
    render();
    showToast('Post cancelled.', 'ok');
  } catch (e) {
    btn.disabled = false;
    showToast(e.message || 'Failed to cancel post', 'err');
  }
});
`;

  return wrapHtml('Hedra Up Content Calendar', body, script);
}

function renderInboxWidget() {
  const body = `
<div class="app">
  <div class="header">
    <div class="brand"><span class="dot"></span><span>Hedra Up Unified Inbox &amp; AI Drafts</span></div>
    <div class="toolbar">
      <button class="pill active" data-tab="conversations" type="button">Conversations</button>
      <button class="pill" data-tab="drafts" type="button">AI Drafts</button>
      <button class="btn" id="btn-refresh" type="button">Refresh</button>
    </div>
  </div>
  <div class="toast" id="toast"></div>
  <div class="list" id="view"><div class="empty">Waiting for inbox data from Hedra Up...</div></div>
</div>`;

  const script = `
var state = { tab: 'conversations', conversations: [], drafts: [], activeConvId: null, messages: [] };
var toastEl = document.getElementById('toast');
var viewEl = document.getElementById('view');

function showToast(text, kind) {
  toastEl.textContent = text;
  toastEl.className = 'toast show' + (kind ? ' ' + kind : '');
  setTimeout(function () { toastEl.className = 'toast'; }, 4000);
}

function extractItems(payload, key) {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload[key])) return payload[key];
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload.items)) return payload.items;
  return [];
}

function setActiveTab(tab) {
  state.tab = tab;
  document.querySelectorAll('[data-tab]').forEach(function (el) {
    el.classList.toggle('active', el.getAttribute('data-tab') === tab);
  });
}

function render() {
  if (state.tab === 'drafts') {
    if (!state.drafts.length) {
      viewEl.innerHTML = '<div class="empty">No pending AI drafts. Click Refresh to check.</div>';
      bridge.notifySize();
      return;
    }
    viewEl.innerHTML = state.drafts.map(function (d) {
      var id = d.id || d.draft_id || '';
      var customerMsg = d.customer_message || d.source_text || d.question || '';
      var replyText = d.draft_text || d.reply_text || d.text || d.proposed_reply || '';
      var platform = d.platform || d.channel_platform || 'inbox';
      return '<div class="card">' +
        '<div class="row">' +
          '<div class="toolbar"><span class="badge info">' + esc(platform) + '</span><span class="badge warn">Pending AI Draft</span></div>' +
          '<span class="muted">' + esc(fmtTime(d.created_at)) + '</span>' +
        '</div>' +
        (customerMsg ? '<div class="muted"><strong>Customer:</strong> ' + esc(customerMsg) + '</div>' : '') +
        '<textarea rows="3" data-draft-input="' + esc(id) + '">' + esc(replyText) + '</textarea>' +
        '<div class="row">' +
          '<span class="muted">ID: ' + esc(String(id).slice(0, 12)) + '</span>' +
          '<button class="btn btn-primary" data-approve="' + esc(id) + '" type="button">Approve &amp; Send</button>' +
        '</div>' +
      '</div>';
    }).join('');
    bridge.notifySize();
    return;
  }

  if (!state.conversations.length) {
    viewEl.innerHTML = '<div class="empty">No conversations loaded. Click Refresh to check.</div>';
    bridge.notifySize();
    return;
  }
  viewEl.innerHTML = state.conversations.map(function (c) {
    var cid = c.id || c.conversation_id || '';
    var open = String(state.activeConvId) === String(cid);
    var name = c.customer_name || c.participant_name || c.external_user_name || 'Customer';
    var snippet = c.last_message_preview || c.last_message || c.snippet || '';
    var platform = c.platform || 'inbox';
    var msgBlock = '';
    if (open) {
      var msgsHtml = state.messages.length
        ? state.messages.map(function (m) {
            var isOut = m.direction === 'outbound' || m.sender_type === 'agent' || m.from_me === true;
            return '<div class="msg' + (isOut ? ' out' : '') + '">' + esc(m.text || m.body || '') + '</div>';
          }).join('')
        : '<div class="muted">No messages found.</div>';
      msgBlock = '<div class="msg-list">' + msgsHtml + '</div>' +
        '<textarea rows="2" placeholder="Write a quick reply..." data-reply-input="' + esc(cid) + '"></textarea>' +
        '<div class="row"><span></span><button class="btn btn-primary" data-send-reply="' + esc(cid) + '" type="button">Send Reply</button></div>';
    }
    return '<div class="card">' +
      '<div class="row">' +
        '<div class="toolbar">' +
          '<span class="badge info">' + esc(platform) + '</span>' +
          '<strong>' + esc(name) + '</strong>' +
          (c.needs_human ? '<span class="badge err">Needs Human</span>' : '') +
        '</div>' +
        '<span class="muted">' + esc(fmtTime(c.last_message_at || c.updated_at)) + '</span>' +
      '</div>' +
      (snippet ? '<div class="caption muted">' + esc(String(snippet).slice(0, 180)) + '</div>' : '') +
      '<div class="row">' +
        '<span class="muted">ID: ' + esc(String(cid).slice(0, 12)) + '</span>' +
        '<button class="btn" data-open-conv="' + esc(cid) + '" type="button">' + (open ? 'Hide Thread' : 'View Messages') + '</button>' +
      '</div>' +
      msgBlock +
    '</div>';
  }).join('');
  bridge.notifySize();
}

function ingest(data) {
  if (!data) return;
  if (Array.isArray(data.drafts) || (data.data && data.data[0] && ('draft_text' in data.data[0] || 'proposed_reply' in data.data[0]))) {
    state.drafts = extractItems(data, 'drafts');
    setActiveTab('drafts');
  } else {
    state.conversations = extractItems(data, 'conversations');
    setActiveTab('conversations');
  }
  render();
}

var bridge = createDualBridge(ingest);

document.querySelectorAll('[data-tab]').forEach(function (btn) {
  btn.addEventListener('click', async function () {
    var tab = btn.getAttribute('data-tab');
    setActiveTab(tab);
    render();
    try {
      if (tab === 'drafts' && !state.drafts.length) {
        var d = await bridge.callTool('hedraup_list_ai_drafts', { limit: 20 });
        state.drafts = extractItems(d, 'drafts');
        render();
      } else if (tab === 'conversations' && !state.conversations.length) {
        var c = await bridge.callTool('hedraup_list_inbox_conversations', { limit: 20 });
        state.conversations = extractItems(c, 'conversations');
        render();
      }
    } catch (e) {}
  });
});

document.getElementById('btn-refresh').addEventListener('click', async function () {
  var btn = this;
  btn.disabled = true;
  try {
    if (state.tab === 'drafts') {
      var d = await bridge.callTool('hedraup_list_ai_drafts', { limit: 20 });
      state.drafts = extractItems(d, 'drafts');
    } else {
      var c = await bridge.callTool('hedraup_list_inbox_conversations', { limit: 20 });
      state.conversations = extractItems(c, 'conversations');
    }
    render();
    showToast('Inbox refreshed.', 'ok');
  } catch (e) {
    showToast(e.message || 'Refresh failed', 'err');
  } finally {
    btn.disabled = false;
  }
});

viewEl.addEventListener('click', async function (ev) {
  var openBtn = ev.target && ev.target.closest ? ev.target.closest('[data-open-conv]') : null;
  if (openBtn) {
    var cid = openBtn.getAttribute('data-open-conv');
    if (String(state.activeConvId) === String(cid)) {
      state.activeConvId = null;
      state.messages = [];
      render();
      return;
    }
    openBtn.disabled = true;
    try {
      var res = await bridge.callTool('hedraup_get_inbox_messages', { conversation_id: cid, limit: 20 });
      state.activeConvId = cid;
      state.messages = extractItems(res && res.messages ? res.messages : res, 'messages');
      render();
    } catch (e) {
      openBtn.disabled = false;
      showToast(e.message || 'Failed to load messages', 'err');
    }
    return;
  }

  var sendBtn = ev.target && ev.target.closest ? ev.target.closest('[data-send-reply]') : null;
  if (sendBtn) {
    var rcid = sendBtn.getAttribute('data-send-reply');
    var ta = viewEl.querySelector('[data-reply-input="' + rcid + '"]');
    var text = ta ? ta.value.trim() : '';
    if (!text) return;
    sendBtn.disabled = true;
    try {
      await bridge.callTool('hedraup_send_inbox_reply', { conversation_id: rcid, text: text });
      state.messages.push({ direction: 'outbound', text: text });
      render();
      showToast('Reply sent.', 'ok');
    } catch (e) {
      sendBtn.disabled = false;
      showToast(e.message || 'Failed to send reply', 'err');
    }
    return;
  }

  var appBtn = ev.target && ev.target.closest ? ev.target.closest('[data-approve]') : null;
  if (appBtn) {
    var did = appBtn.getAttribute('data-approve');
    var dta = viewEl.querySelector('[data-draft-input="' + did + '"]');
    var edited = dta ? dta.value.trim() : '';
    appBtn.disabled = true;
    try {
      await bridge.callTool('hedraup_approve_ai_draft', edited ? { draft_id: did, text: edited } : { draft_id: did });
      state.drafts = state.drafts.filter(function (d) { return String(d.id || d.draft_id) !== String(did); });
      render();
      showToast('AI draft approved and sent.', 'ok');
    } catch (e) {
      appBtn.disabled = false;
      showToast(e.message || 'Failed to approve draft', 'err');
    }
  }
});
`;

  return wrapHtml('Hedra Up Unified Inbox & AI Drafts', body, script);
}

function renderAnalyticsWidget() {
  const body = `
<div class="app">
  <div class="header">
    <div class="brand"><span class="dot"></span><span>Hedra Up Analytics Dashboard</span></div>
    <div class="toolbar">
      <button class="btn" id="btn-refresh" type="button">Refresh Analytics</button>
    </div>
  </div>
  <div class="toast" id="toast"></div>
  <div class="kpi-grid" id="kpis"></div>
  <div class="card">
    <div class="row"><strong>Performance Breakdown</strong><span class="muted" id="chart-sub"></span></div>
    <div class="list" id="bars"><div class="empty">Waiting for analytics data from Hedra Up...</div></div>
  </div>
  <div class="card" id="table-card" style="display:none;">
    <strong>Top Posts</strong>
    <div style="overflow-x:auto;">
      <table>
        <thead><tr><th>Post / Channel</th><th class="num">Views</th><th class="num">Likes</th><th class="num">Comments</th><th class="num">Shares</th></tr></thead>
        <tbody id="tbody"></tbody>
      </table>
    </div>
  </div>
</div>`;

  const script = `
var toastEl = document.getElementById('toast');
var kpisEl = document.getElementById('kpis');
var barsEl = document.getElementById('bars');
var tableCard = document.getElementById('table-card');
var tbodyEl = document.getElementById('tbody');
var chartSub = document.getElementById('chart-sub');

function showToast(text, kind) {
  toastEl.textContent = text;
  toastEl.className = 'toast show' + (kind ? ' ' + kind : '');
  setTimeout(function () { toastEl.className = 'toast'; }, 4000);
}

function pickRows(data) {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.channels)) return data.channels;
  if (Array.isArray(data.posts)) return data.posts;
  if (Array.isArray(data.items)) return data.items;
  return [];
}

function render(data) {
  var rows = pickRows(data);
  var views = 0, likes = 0, comments = 0, shares = 0;
  rows.forEach(function (r) {
    views += Number(r.views || r.view_count || r.impressions || 0);
    likes += Number(r.likes || r.like_count || r.reactions || 0);
    comments += Number(r.comments || r.comment_count || 0);
    shares += Number(r.shares || r.share_count || 0);
  });
  if (data && data.totals && typeof data.totals === 'object') {
    if (views === 0) views = Number(data.totals.views || data.totals.impressions || 0);
    if (likes === 0) likes = Number(data.totals.likes || 0);
    if (comments === 0) comments = Number(data.totals.comments || 0);
    if (shares === 0) shares = Number(data.totals.shares || 0);
  }

  kpisEl.innerHTML = [
    ['Views', fmtNum(views)],
    ['Likes', fmtNum(likes)],
    ['Comments + Shares', fmtNum(comments + shares)],
    ['Items', fmtNum(rows.length)]
  ].map(function (k) {
    return '<div class="kpi"><div class="kpi-label">' + esc(k[0]) + '</div><div class="kpi-val">' + esc(k[1]) + '</div></div>';
  }).join('');

  if (!rows.length) {
    barsEl.innerHTML = '<div class="empty">No analytics rows returned yet.</div>';
    tableCard.style.display = 'none';
    chartSub.textContent = '';
    bridge.notifySize();
    return;
  }

  var maxVal = Math.max(1, Math.max.apply(null, rows.map(function (r) {
    return Number(r.views || r.view_count || r.impressions || r.likes || 0);
  })));
  chartSub.textContent = rows.length + ' entries';
  barsEl.innerHTML = rows.slice(0, 8).map(function (r) {
    var label = r.display_name || r.platform || r.title || r.caption || r.id || 'Item';
    var val = Number(r.views || r.view_count || r.impressions || r.likes || 0);
    var pct = Math.max(2, Math.round((val / maxVal) * 100));
    return '<div class="bar-row">' +
      '<div style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(String(label).slice(0, 26)) + '</div>' +
      '<div class="bar-track"><div class="bar-fill" style="width:' + pct + '%;"></div></div>' +
      '<div class="num">' + esc(fmtNum(val)) + '</div>' +
    '</div>';
  }).join('');

  tableCard.style.display = 'block';
  tbodyEl.innerHTML = rows.slice(0, 10).map(function (r) {
    var label = r.title || r.caption || r.display_name || r.platform || r.id || '—';
    return '<tr>' +
      '<td>' + esc(String(label).slice(0, 48)) + '</td>' +
      '<td class="num">' + esc(fmtNum(r.views || r.view_count || r.impressions || 0)) + '</td>' +
      '<td class="num">' + esc(fmtNum(r.likes || r.like_count || r.reactions || 0)) + '</td>' +
      '<td class="num">' + esc(fmtNum(r.comments || r.comment_count || 0)) + '</td>' +
      '<td class="num">' + esc(fmtNum(r.shares || r.share_count || 0)) + '</td>' +
    '</tr>';
  }).join('');
  bridge.notifySize();
}

var bridge = createDualBridge(render);

document.getElementById('btn-refresh').addEventListener('click', async function () {
  var btn = this;
  btn.disabled = true;
  try {
    await bridge.callTool('hedraup_refresh_analytics', {});
    var data = await bridge.callTool('hedraup_get_channel_analytics', { days: 30 });
    render(data);
    showToast('Analytics refreshed.', 'ok');
  } catch (e) {
    showToast(e.message || 'Failed to refresh analytics', 'err');
  } finally {
    btn.disabled = false;
  }
});
`;

  return wrapHtml('Hedra Up Analytics Dashboard', body, script);
}

export function renderMcpAppWidget(uri) {
  switch (uri) {
    case MCP_APP_URIS.calendar:
      return renderCalendarWidget();
    case MCP_APP_URIS.inbox:
      return renderInboxWidget();
    case MCP_APP_URIS.analytics:
      return renderAnalyticsWidget();
    default:
      return null;
  }
}
