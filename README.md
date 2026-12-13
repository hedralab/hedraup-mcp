# `@hedralab/mcp-server` — Official Hedra Up MCP Server

Official **Model Context Protocol (MCP)** server for [**Hedra Up (`hedraup.com`)**](https://hedraup.com) — the multi-channel 1:1 original-quality social scheduler, Unified Omnichannel Inbox, and AI customer-care workspace built for creators, online shops, and agencies.

- **Zero external runtime dependencies** (pure Node.js `>= 20`, `< 20 ms` cold start, automatic single & multipart R2 video upload up to `2 GB`).
- **Dual JSON-RPC 2.0 framing**: Works out-of-the-box with **Claude Desktop, Claude Code, Cursor, Antigravity, Windsurf, Cline, Zed, Raycast, Smithery, and Glama**.
- **Full REST API v1 coverage** ([OpenAPI 3.1 Reference](https://api.hedraup.com/v1/docs) · [Product Knowledge `llms-full.txt`](https://hedraup.com/llms-full.txt)).

---

## Quick Start

### 1. Get your Hedra Up API Key
Sign in at [**hedraup.com**](https://hedraup.com/en/login) (every plan is **$0 / 0 VND** during the launch period), open **Settings → Developers** (`/en/app/settings/developers`), and create a key starting with `hu_live_`.

### 2. Connect to your AI Client

#### Option A — Zero-Install Remote Streamable HTTP (Recommended for Cloud, Cursor, Antigravity, Claude Code & n8n)
```json
{
  "mcpServers": {
    "hedraup": {
      "url": "https://api.hedraup.com/v1/mcp",
      "headers": {
        "Authorization": "Bearer hu_live_your_key_here"
      }
    }
  }
}
```
Or one command in **Claude Code CLI**:
```bash
claude mcp add --transport http hedraup https://api.hedraup.com/v1/mcp --header "Authorization: Bearer hu_live_your_key_here"
```

#### Option B — Local Stdio CLI (`npx`, enables direct local disk video upload up to `2 GB`)
```json
{
  "mcpServers": {
    "hedraup": {
      "command": "npx",
      "args": ["-y", "@hedralab/mcp-server"],
      "env": {
        "HEDRAUP_API_KEY": "hu_live_your_key_here"
      }
    }
  }
}
```

#### Claude Code CLI (Local Stdio)
```bash
claude mcp add hedraup -e HEDRAUP_API_KEY=hu_live_your_key_here -- npx -y @hedralab/mcp-server
```

---

## Available Tools (18)

| Tool | Scope | Description |
| :--- | :--- | :--- |
| `hedraup_list_channels` | `channels:read` | List connected TikTok, YouTube, Facebook, Instagram, Threads, WhatsApp, Zalo OA, Shopee & Google Business channels. |
| `hedraup_upload_local_media` | `media:write` | Upload a local image or video (up to `2 GB`, byte-for-byte 1:1 without recompression) via single or multipart R2 upload. |
| `hedraup_create_post` | `posts:write` | Create draft, schedule, or immediately publish (`publish_now`) across channels (supports `validate_only` dry-run). |
| `hedraup_list_posts` | `posts:read` | Filter posts by status (`scheduled`, `published`, `failed`…), channel, date range, or `external_id`. |
| `hedraup_get_post` | `posts:read` | Inspect per-channel delivery status, published permalink, or platform error codes. |
| `hedraup_update_post` | `posts:write` | Reschedule, edit caption/metadata, or pause/resume (`scheduled_paused`) a pending post. |
| `hedraup_cancel_post` | `posts:write` | Cancel a scheduled post or delete a draft. |
| `hedraup_list_inbox_conversations` | `inbox:read` | List Unified Inbox threads (Messenger, Instagram DM, WhatsApp Coexistence); filter by `needs_human: true`. |
| `hedraup_get_inbox_messages` | `inbox:read` | Read conversation details and chronological message history. |
| `hedraup_send_inbox_reply` | `inbox:write` | Reply to a customer in Unified Inbox (automatically triggers human-takeover pause on AI). |
| `hedraup_update_inbox_conversation` | `inbox:write` | Resolve, reopen, or mark a conversation as read. |
| `hedraup_list_post_comments` | `comments:read` | List recent comments on a published post target. |
| `hedraup_reply_post_comment` | `comments:write` | Comment or reply (`reply_to`) under a published post. |
| `hedraup_moderate_comment` | `comments:write` | Hide, unhide, or delete comments on Facebook Page / Instagram posts. |
| `hedraup_list_ai_drafts` | `comments:read` | List AI customer-care draft replies awaiting human approval. |
| `hedraup_approve_ai_draft` | `comments:write` | Approve and send an AI draft verbatim or with edited text. |
| `hedraup_manage_ai_products` | `ai:read` / `ai:write` | List, bulk-import (up to 500 items), toggle stock, or delete products in a channel's AI catalog. |
| `hedraup_test_ai_reply` | `ai:read` | Simulate two-stage comment replies (public + Private Reply DM) or chat replies without messaging real customers. |

### Built-in MCP Resources & Prompts
- **Resources:** `hedraup://docs/llms-full` (live `llms-full.txt` specification) · `hedraup://api/openapi` (live OpenAPI 3.1 JSON).
- **Prompts:** `triage-inbox-and-drafts` · `schedule-multi-channel-video`.

---

## Publishing & Free Directory Listing Guide (Maintainers)

1. **Publish to npm (Free):**
   ```bash
   cd packages/mcp-server
   npm test
   npm publish --access public
   ```
2. **Submit for free indexing on the 5 major MCP Registries:**
   - **Official MCP Registry (`registry.modelcontextprotocol.io`):** Run `mcp-publisher publish` in `packages/mcp-server` (uses `server.json` + `"mcpName"` in `package.json`).
   - **Glama (`https://glama.ai/mcp/servers`):** Submit repo URL (`glama.json` is pre-configured).
   - **Smithery (`https://smithery.ai/new`):** Connect repo URL (`smithery.yaml` is pre-configured).
   - **MCP.so (`https://mcp.so/submit`) & PulseMCP (`https://www.pulsemcp.com/submit`):** Paste GitHub URL & npm package `@hedralab/mcp-server`.
   - **Awesome MCP Servers:** Open a 1-line PR to `punkpeye/awesome-mcp-servers` under *Social Media / Marketing*.

---

## Links
- Website: [https://hedraup.com](https://hedraup.com) ([Tiếng Việt](https://hedraup.com/vi) · [English](https://hedraup.com/en) · [Português](https://hedraup.com/pt-br) · [Español](https://hedraup.com/es) · [Bahasa Indonesia](https://hedraup.com/id) · [繁體中文](https://hedraup.com/zh-tw) · [日本語](https://hedraup.com/ja) · [ไทย](https://hedraup.com/th))
- Free Browser Utilities: [https://hedraup.com/en/cong-cu-mien-phi](https://hedraup.com/en/cong-cu-mien-phi)
- REST API v1 Docs: [https://hedraup.com/en/docs/tich-hop-api](https://hedraup.com/en/docs/tich-hop-api) · [Interactive OpenAPI Scalar](https://api.hedraup.com/v1/docs)
- License: MIT
