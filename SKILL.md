---
name: hedraup
description: Schedule 1:1 original-quality social media posts and videos across 19+ channels (TikTok, TikTok Shop, YouTube, Meta, LinkedIn, Lazada, Shopee, WordPress, Shopify) from local files, Google Drive, or Cloudflare R2, query cross-channel & GSC/GA4 analytics, triage Unified Omnichannel Inbox conversations, moderate comments, and approve AI customer-care drafts via Hedra Up (hedraup.com) using 40 Remote / 39 Local MCP tools.
---

# Hedra Up Skill (`@hedralab/mcp-server`)

Use this skill whenever the user wants to automate social video publishing, schedule multi-channel posts, inspect or reply to customer conversations in Hedra Up's Unified Inbox, moderate post comments, sync product catalogs into the AI Customer-Care Assistant, or approve queued AI drafts.

## Setup

1. Obtain a scoped API key (`hu_live_...`) from **Settings → Developers** at `https://hedraup.com/en/app/settings/developers`.
2. Add the MCP server to Claude Code, Cursor, Antigravity, or Claude Desktop:

```json
{
  "mcpServers": {
    "hedraup": {
      "command": "npx",
      "args": ["-y", "@hedralab/mcp-server"],
      "env": {
        "HEDRAUP_API_KEY": "hu_live_your_api_key_here"
      }
    }
  }
}
```

## Recommended Agent Workflows

### 1. Uploading & Scheduling 1:1 Videos Without Recompression
1. Call `hedraup_list_channels` to list connected channel UUIDs (`tiktok`, `youtube`, etc.).
2. Call `hedraup_upload_local_media` with `file_path` — files `<= 100 MB` use a single presigned `PUT`, and files up to `2 GB` automatically chunk and complete multipart R2 upload.
3. Call `hedraup_create_post` with `validate_only: true` first to verify platform rules (especially TikTok `targets[].options`), then submit with `validate_only: false` to schedule or `publish_now`.

### 2. Customer-Care Inbox Triage & Safe AI Draft Approval
1. Call `hedraup_list_inbox_conversations` with `needs_human: true` and `hedraup_list_ai_drafts`.
2. For threads requiring context, call `hedraup_get_inbox_messages`.
3. Present proposed replies to the human operator before calling `hedraup_approve_ai_draft` or `hedraup_send_inbox_reply` (sending a manual reply automatically pauses AI on that thread so AI never talks over human staff).
