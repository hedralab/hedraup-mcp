# `@hedralab/mcp-server` — Official Hedra Up MCP Server

Official **Model Context Protocol (MCP)** server for [**Hedra Up (`hedraup.com`)**](https://hedraup.com) — the multi-channel 1:1 original-quality social scheduler, Unified Omnichannel Inbox, and AI customer-care workspace built for creators, online shops, and agencies.

- **Zero external runtime dependencies** (pure Node.js `>= 20`, `< 20 ms` cold start, automatic single & multipart R2 video upload up to `2 GB`).
- **Dual JSON-RPC 2.0 framing**: Works out-of-the-box with **Claude Desktop, Claude Code, Cursor, Antigravity, Windsurf, Cline, Zed, Raycast, Smithery, and Glama**.
- **Full REST API v1 coverage** ([OpenAPI 3.1 Reference](https://api.hedraup.com/v1/docs) · [Product Knowledge `llms-full.txt`](https://hedraup.com/llms-full.txt)).

---

## Quick Start

### 1. Get your Hedra Up API Key
Sign in at [**hedraup.com**](https://hedraup.com/en/login) (Free Forever plan available — no credit card required), open **Settings → Developers** (`/en/app/settings/developers`), and create a key starting with `hu_live_`.

### 2. Connect to your AI Client

#### Option A (Recommended) — 1-Click OAuth 2.1 Zero-Key Remote MCP
Connect directly to `https://api.hedraup.com/v1/mcp/oauth` using RFC 9728 + RFC 7591 Dynamic Client Registration (no manual API key required). OAuth grants all **17 master scopes** by default, supports desktop IDE custom redirect URI schemes (`cursor://`, `antigravity://`, `vscode://`, `claude://`, `windsurf://`, `http://[::1]`), and includes dual-compatible **MCP Apps** interactive UI widgets (`ui://hedraup/calendar.html`, etc.).

#### Option B — Remote Streamable HTTP with Bearer API Key (for Cloud, Cursor, Antigravity, Claude Code & n8n)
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

#### Option C — Local Stdio CLI (`npx`, enables direct local disk video upload up to `2 GB`)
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

## Available Tools (39 Local Stdio / 40 Remote OAuth)

| Tool | Scope | Description |
| :--- | :--- | :--- |
| `hedraup_list_channels` | `channels:read` | List connected channels across 19+ social, messaging, commerce & blog platforms. |
| `hedraup_get_channel_profile` | `channels:read` | Read editable profile metadata for Facebook Pages and supported social channels. |
| `hedraup_update_channel_profile` | `channels:write` | Update editable profile metadata on Facebook Pages and supported social channels. |
| `hedraup_refresh_channel` | `channels:write` | Refresh channel display name and avatar from the upstream platform. |
| `hedraup_upload_local_media` | `media:write` | Upload a local image or video (up to `2 GB`, byte-for-byte 1:1 without recompression) via single or multipart R2 upload. |
| `hedraup_create_post` | `posts:write` | Create draft, schedule, or publish (`publish_now`) with `first_comment`, `auto_comments`, `shop_product` cart linking & `validate_only`. |
| `hedraup_check_post_policy` | `posts:read` | Scan captions & first comments for restricted policy words (EN/VI) and platform limits (0 LLM cost). |
| `hedraup_list_posts` / `get_post` / `update_post` / `cancel_post` | `posts:read` / `posts:write` | List, inspect, reschedule/pause, or cancel posts across connected channels. |
| `hedraup_list_inbox_conversations` / `get_inbox_messages` / `send_inbox_reply` / `update_inbox_conversation` | `inbox:read` / `inbox:write` | Triage and reply to Unified Inbox threads (Messenger, WhatsApp Coexistence, Instagram when DM scope enabled) with text, `image_url`, and WhatsApp Message Templates (`whatsapp_action`: `list_templates`, `create_template`, `delete_template`, `send_template` outside the 24h window). |
| `hedraup_list_post_comments` / `reply_post_comment` / `moderate_comment` | `comments:read` / `comments:write` | List, reply publicly, send Meta Private Reply DMs (`private_reply: true` on Facebook Page), hide/unhide, pin/unpin, like, or delete post comments. |
| `hedraup_list_ai_drafts` / `approve_ai_draft` / `manage_ai_products` / `test_ai_reply` | `ai:read` / `ai:write` | Manage grounded AI product catalog, simulate replies, and approve queued AI drafts. |
| `hedraup_get_channel_analytics` / `list_post_analytics` / `refresh_analytics` | `analytics:read` | Query cross-channel & per-post KPIs (views, retention, watch time, engagement) and trigger refresh. |
| `hedraup_get_tiktok_business_insights` / `manage_tiktok_video_comments` / `discover_tiktok_trends` / `manage_tiktok_spark_ads` | `analytics:read` / `comments:write` | TikTok Business v1.3 insights, comment moderation, on-demand AI comment scan & 7–30d drip-feed backfill (`scan_ai` with `lookback_days`), trend discovery & Spark Ads codes. |
| `hedraup_list_affiliate_orders` / `get_affiliate_videos` / `manage_affiliate_showcase` | `affiliate:read` / `posts:write` | TikTok Shop Creator Affiliate orders, video GMV, Showcase management & shoppable video prechecks. |
| `hedraup_get_lazada_commerce_insights` / `manage_lazada_catalog_and_video` / `manage_lazada_chat` | `channels:read` / `inbox:write` | Lazada Seller overview, orders, stock/price updates, videos, affiliate links & buyer chat. |
| `hedraup_query_search_and_web_insights` / `publish_seo_article` | `analytics:read` / `posts:write` | Google Search Console, GA4 funnel & Bing Webmaster insights, plus multi-channel SEO article publishing. |
| `hedraup_manage_reddit_and_byok_x` / `manage_linkedin_community` | `posts:write` / `comments:write` | Reddit posts/mentions, BYOK X posting, and LinkedIn Company Page analytics & comment replies. |

### Built-in MCP Resources & Prompts
- **Resources:** `hedraup://docs/llms-full` (live `llms-full.txt` specification) · `hedraup://api/openapi` (live OpenAPI 3.1 JSON).
- **Prompts:** `triage-inbox-and-drafts` · `schedule-multi-channel-video`.
- **MCP Apps Interactive UI Widgets:** `ui://hedraup/calendar.html`, `ui://hedraup/analytics.html`, `ui://hedraup/inbox.html`, `ui://hedraup/affiliate.html`, `ui://hedraup/post-composer.html`.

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
