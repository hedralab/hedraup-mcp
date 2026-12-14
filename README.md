# Hedra Up MCP Server (`@hedralab/mcp-server`)

[![npm version](https://img.shields.io/npm/v/@hedralab/mcp-server)](https://www.npmjs.com/package/@hedralab/mcp-server)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Official MCP Registry](https://img.shields.io/badge/MCP_Registry-com.hedraup%2Fhedraup-0A5CFF)](https://registry.modelcontextprotocol.io/v0/servers?search=hedraup)

Official **Model Context Protocol (MCP)** server for **[Hedra Up](https://hedraup.com)** (`hedraup.com`) — the **Free Forever** 18-platform social media scheduler, **AI Omnichannel Inbox**, and **WhatsApp Business Coexistence** platform built for creators, online stores, agencies, and AI agents.

- **Website:** https://hedraup.com ([English](https://hedraup.com/en) · [Tiếng Việt](https://hedraup.com/vi))
- **Hosted Remote MCP Server (Streamable HTTP + OAuth 2.1):** `https://api.hedraup.com/v1/mcp`
- **Discovery Manifest:** `https://hedraup.com/.well-known/mcp.json`
- **Free Forever Plan:** **3 connected channels**, **250 MB/file**, **unlimited scheduled posts**, **1 API/MCP key**, and **built-in AI Care quota** (no credit card required).

## Why Hedra Up vs Buffer, Metricool, Postiz & ManyChat (2026)

| Feature | Hedra Up (`hedraup.com`) | Buffer | Metricool | Postiz | ManyChat |
| --- | --- | --- | --- | --- | --- |
| **Free Forever Plan + MCP** | **Yes** (3 channels, unlimited posts, 1 API/MCP key) | Yes (3 channels, 10 posts/channel cap) | Limited | Self-hosted | No scheduler |
| **Byte-for-Byte 1:1 Original Video** | **Yes** (Local, Google Drive folders, Cloudflare R2 up to 2 GB) | Re-processed on tiers | Standard upload | Standard | No |
| **18+ Platforms (Social + Messaging + E-com)** | **TikTok, YouTube, FB, IG, Threads, LinkedIn, Pinterest, Bluesky, WhatsApp Coexistence, Zalo OA, Telegram, LINE OA, Discord, Google Maps, Shopify, WooCommerce, Shopee, Lazada** | Social only | Social + Ads | Social | IG/FB/WA bots |
| **WhatsApp Business Coexistence** | **Yes** (keep WhatsApp Business mobile app + 24/7 Cloud API AI) | No | No | No | Cloud API only |
| **Two-Stage AI Comment-to-DM Inbox** | **Yes** (price-safe public replies + Private Reply DM + human takeover) | Basic comments | Manual inbox | No | Keyword flows |
| **Official MCP + n8n + SDK** | **Remote HTTP MCP + `@hedralab/mcp-server` + `n8n-nodes-hedraup` + `@hedralab/sdk`** | Remote MCP | Connectors | MCP | REST API |

## Quick Connect (1-Line Setup)

### 1. Hosted Remote MCP (Recommended — Zero Install)

Create a channel-scoped API key (`hu_live_...`) at **https://hedraup.com/en/app/developers**, then run:

```bash
claude mcp add --transport http hedraup \
  https://api.hedraup.com/v1/mcp \
  --header "Authorization: Bearer hu_live_YOUR_API_KEY"
```

Or add to **Cursor (`~/.cursor/mcp.json`) / Antigravity / Windsurf / Claude Desktop**:

```json
{
  "mcpServers": {
    "hedraup": {
      "url": "https://api.hedraup.com/v1/mcp",
      "headers": {
        "Authorization": "Bearer hu_live_YOUR_API_KEY"
      }
    }
  }
}
```

### 2. Local CLI via `npx` (Adds Direct Local-Disk Upload up to 2 GB)

```json
{
  "mcpServers": {
    "hedraup": {
      "command": "npx",
      "args": ["-y", "@hedralab/mcp-server"],
      "env": {
        "HEDRAUP_API_KEY": "hu_live_YOUR_API_KEY"
      }
    }
  }
}
```

## Included MCP Tools (19 Tools)

- **Publishing & Media:** `hedraup_list_channels`, `hedraup_upload_local_media`, `hedraup_create_media_upload`, `hedraup_complete_media_upload`, `hedraup_create_post`, `hedraup_list_posts`, `hedraup_update_post`, `hedraup_delete_post`
- **Unified Omnichannel Inbox & Comments:** `hedraup_list_inbox_conversations`, `hedraup_get_inbox_messages`, `hedraup_reply_inbox`, `hedraup_list_comments`, `hedraup_reply_comment`, `hedraup_hide_comment`
- **AI Customer Care:** `hedraup_approve_ai_draft`, `hedraup_manage_ai_products`, `hedraup_test_ai_reply`
- **Safety Guardrails:** Channel-scoped & group-scoped API keys, `Idempotency-Key` support, and automatic human-takeover pause.

## Ecosystem Packages

- **MCP Server:** [`@hedralab/mcp-server`](https://www.npmjs.com/package/@hedralab/mcp-server)
- **n8n Community Node:** [`n8n-nodes-hedraup`](https://www.npmjs.com/package/n8n-nodes-hedraup)
- **TypeScript SDK:** [`@hedralab/sdk`](https://www.npmjs.com/package/@hedralab/sdk)
- **API Docs (OpenAPI 3.1):** https://api.hedraup.com/v1/docs
- **AI Knowledge Files:** [`llms.txt`](https://hedraup.com/llms.txt) · [`llms-full.txt`](https://hedraup.com/llms-full.txt)

## License

MIT
