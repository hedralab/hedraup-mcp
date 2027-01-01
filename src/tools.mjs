// Danh mục 39 Local Stdio MCP Tools ánh xạ 1:1 với 40 Remote MCP Tools & Hedra Up Public REST API v1 (https://api.hedraup.com/v1/openapi.json).
import { MCP_TOOL_UI_META } from './apps-ui.mjs';

export const MCP_TOOLS = [
  {
    name: 'hedraup_list_channels',
    description:
      'List all social, messaging, and commerce channels connected to the Hedra Up workspace (TikTok, TikTok Shop, Instagram, Facebook Page, Threads, WhatsApp Business, LinkedIn, Zalo OA, LINE OA, Telegram, Bluesky, Discord, Pinterest, Shopee, Lazada, Google Business, Shopify, WooCommerce) with their UUIDs, avatars, profile_checked_at, and connection status. Requires scope `channels:read`.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_upload_local_media',
    description:
      'Upload a local video or image file (1:1 byte-for-byte original quality, up to 2 GB via automatic single or multipart R2 upload) and return `media_item` ready to pass into `hedraup_create_post`. Requires scope `media:write`.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        file_path: {
          type: 'string',
          description: 'Absolute or relative local filesystem path to the image or video file.',
        },
        mime_type: {
          type: 'string',
          description: 'Optional MIME type override (e.g. video/mp4, image/jpeg). Auto-detected from extension if omitted.',
        },
      },
      required: ['file_path'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_create_post',
    description:
      'Create a draft, schedule a post for a future ISO-8601 timestamp, or publish immediately (`publish_now`) across one or more connected social channels. Supports local uploaded R2 media, Cloudflare R2 URLs, or Google Drive `drive_file_id`. Requires scope `posts:write`.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        target_channel_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'UUIDs of connected channels from `hedraup_list_channels`. Required for schedule/publish_now; may be omitted or empty [] when mode="draft".',
        },
        target_hint: {
          type: 'string',
          description: 'Optional target channel display name/label stored on a draft (mode="draft") for 1-click channel matching & batch scheduling inside the Hedra Up web app.',
        },
        target_hints: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional list of target channel names/labels stored on a draft (mode="draft") for 1-click batch scheduling inside the Hedra Up web app.',
        },
        planned_scheduled_at: {
          type: 'string',
          description: 'Optional planned ISO-8601 publish timestamp stored on a draft (mode="draft") for 1-click scheduling in the Hedra Up web app.',
        },
        body: {
          type: 'string',
          description: 'Post caption / text (up to 10,000 characters). For Zalo OA, line 1 acts as the default title (YouTube is excluded from direct API/MCP scheduling per Section III.I.15; stage via mode="draft" + target_hint for web scheduling).',
        },
        mode: {
          type: 'string',
          enum: ['draft', 'schedule', 'publish_now'],
          description: 'draft (no scheduled_at), schedule (requires scheduled_at), or publish_now (immediate dispatch).',
        },
        scheduled_at: {
          type: 'string',
          description: 'ISO-8601 timestamp when mode="schedule" (e.g. "2026-12-10T09:00:00+07:00").',
        },
        timezone: {
          type: 'string',
          description: 'Optional IANA timezone (e.g. "Asia/Ho_Chi_Minh").',
        },
        media: {
          type: 'array',
          description: 'Array of media attachments (from `hedraup_upload_local_media.media_item` or `{ type: "video", drive_file_id: "..." }`).',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string', description: '"video" or "image" (or MIME type)' },
              url: { type: 'string' },
              path: { type: 'string' },
              drive_file_id: { type: 'string' },
              name: { type: 'string' },
              size: { type: 'integer' },
            },
            required: ['type'],
          },
        },
        targets: {
          type: 'array',
          description: 'Per-channel platform options (required when publishing/scheduling to TikTok: mode, title, privacy_level, allow_comment, allow_duet, allow_stitch, commercial, is_aigc, consent_at, consent_text_version="2026-10-11"; optional shop_product: { product_id, anchor_title (<=30 chars) } for TikTok Shop shoppable video cart linking). Meta/Threads/TikTok also accept options.comments ([{ text, delay_sec }]).',
          items: {
            type: 'object',
            properties: {
              channel_id: { type: 'string' },
              options: { type: 'object' },
            },
            required: ['channel_id'],
          },
        },
        first_comment: {
          type: 'string',
          description: 'Optional automatic first comment posted shortly after publish on supported channels (Facebook Page, Instagram, Threads, and TikTok channels connected to TikTok Business API) — ideal for product/affiliate links.',
        },
        first_comment_delay_sec: {
          type: 'integer',
          minimum: 0,
          maximum: 86400,
          description: 'Optional delay in seconds before posting first_comment (default 0; Threads & TikTok enforce a 20s minimum floor).',
        },
        auto_comments: {
          type: 'array',
          maxItems: 5,
          description: 'Optional sequence of up to 5 scheduled follow-up comments [{ text, delay_sec }].',
          items: {
            type: 'object',
            properties: {
              text: { type: 'string' },
              delay_sec: { type: 'integer', minimum: 0, maximum: 86400 },
            },
            required: ['text'],
          },
        },
        external_id: {
          type: 'string',
          description: 'Optional caller-defined unique external ID to prevent duplicate posts.',
        },
        validate_only: {
          type: 'boolean',
          description: 'Set true to validate rules and TikTok creator options without creating the post.',
        },
        idempotency_key: {
          type: 'string',
          description: 'Optional 8-255 char Idempotency-Key (auto-generated if omitted).',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_check_post_policy',
    description:
      'Scan a post caption and optional first_comment for TikTok Shop / Facebook / Shopee restricted policy words (EN & VI) and platform character/title limits. Returns a 0-100 safety score, warnings, and suggested_safe_body.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'string', description: 'Post caption text to check.' },
        first_comment: { type: 'string', description: 'Optional first comment text to check.' },
        platforms: { type: 'array', items: { type: 'string' }, description: 'Optional platform IDs.' },
        target_channel_ids: { type: 'array', items: { type: 'string' }, description: 'Optional channel UUIDs.' },
        locale: { type: 'string', enum: ['vi', 'en'], description: 'Language for reasons and safe replacements.' },
      },
      required: ['body'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_list_posts',
    description:
      'List posts in Hedra Up filtered by status (`draft`, `scheduled`, `publishing`, `published`, `failed`, `cancelled`), channel, external_id, or date range.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    _meta: MCP_TOOL_UI_META.hedraup_list_posts,
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', description: 'Filter by post status (e.g. scheduled, published, failed).' },
        channel_id: { type: 'string', description: 'Filter by channel UUID.' },
        external_id: { type: 'string', description: 'Filter by external_id.' },
        scheduled_from: { type: 'string', description: 'ISO-8601 start filter.' },
        scheduled_to: { type: 'string', description: 'ISO-8601 end filter.' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
        cursor: { type: 'string' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_get_post',
    description: 'Get full details of a post by UUID, including per-channel delivery status, published permalink, or platform error code.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    _meta: MCP_TOOL_UI_META.hedraup_get_post,
    inputSchema: {
      type: 'object',
      properties: {
        post_id: { type: 'string', description: 'Post UUID.' },
      },
      required: ['post_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_update_post',
    description: 'Reschedule a pending post (>10 mins before publish), update its caption/metadata, or pause/unpause it (`scheduled_paused`). YouTube posts cannot be scheduled here; use the web app.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        post_id: { type: 'string', description: 'Post UUID.' },
        scheduled_at: { type: 'string', description: 'New ISO-8601 publish timestamp.' },
        body: { type: 'string', description: 'Updated post caption.' },
        scheduled_paused: { type: 'boolean', description: 'Pause or resume scheduled execution.' },
        metadata: { type: 'object' },
      },
      required: ['post_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_cancel_post',
    description: 'Cancel a scheduled post or delete a draft post by UUID.',
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        post_id: { type: 'string', description: 'Post UUID to cancel.' },
      },
      required: ['post_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_list_inbox_conversations',
    description:
      'List customer conversations from Hedra Up Unified Inbox (Facebook Messenger, WhatsApp Business Coexistence, and Instagram when DM scope is enabled). Filter by `needs_human: true` to triage threads waiting for staff.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    _meta: MCP_TOOL_UI_META.hedraup_list_inbox_conversations,
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['open', 'resolved'] },
        needs_human: { type: 'boolean', description: 'Set true to only return conversations needing human attention.' },
        channel_id: { type: 'string', description: 'Filter by channel UUID.' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
        cursor: { type: 'string' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_get_inbox_messages',
    description: 'Read conversation metadata and chronological messages (oldest to newest) for an Inbox conversation UUID.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        conversation_id: { type: 'string', description: 'Inbox conversation UUID.' },
        limit: { type: 'integer', minimum: 1, maximum: 200 },
        mark_read: { type: 'boolean', description: 'Set true to mark the thread as read.' },
      },
      required: ['conversation_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_send_inbox_reply',
    description:
      'Send a text reply, HTTPS `image_url` attachment (Messenger, WhatsApp, Instagram within 24h), or approved WhatsApp `template_name` (works outside the 24h window) to a customer conversation. Also supports WhatsApp Business template management/proactive send via `whatsapp_action` (`list_templates`, `create_template`, `delete_template`, `send_template`) with `channel_id`. Automatically activates human takeover so AI pauses on that thread. Free plan shares a 50 replies/month API/MCP care quota (unlimited on Creator+). Requires scope `inbox:write` (or `inbox:read` for `list_templates`).',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        conversation_id: { type: 'string', description: 'Inbox conversation UUID (required for conversation replies).' },
        text: { type: 'string', description: 'Message text (1..2000 characters) or optional preview text for WhatsApp template sends.' },
        image_url: { type: 'string', description: 'Public HTTPS image URL to send inside the 24h messaging window (Messenger, WhatsApp, Instagram).' },
        template_name: { type: 'string', description: 'Approved WhatsApp Message Template name (works outside the 24h window).' },
        template_language: { type: 'string', description: 'WhatsApp template language code (default "vi").' },
        template_params: { type: 'array', items: { type: 'string' }, description: 'Positional BODY parameters ({{1}}, {{2}}, ...) for WhatsApp template.' },
        whatsapp_action: {
          type: 'string',
          enum: ['list_templates', 'create_template', 'delete_template', 'send_template'],
          description: 'Optional WABA template action on `channel_id`: list_templates, create_template, delete_template, or send_template.',
        },
        channel_id: { type: 'string', description: 'WhatsApp channel UUID (required when `whatsapp_action` is set).' },
        recipient_phone: { type: 'string', description: 'Recipient phone with country code (e.g. 84987654321) for `send_template`.' },
        contact_name: { type: 'string', description: 'Optional contact name when calling `send_template`.' },
        template_status: { type: 'string', enum: ['APPROVED', 'PENDING', 'REJECTED'], description: 'Optional status filter for `list_templates`.' },
        template_category: { type: 'string', enum: ['UTILITY', 'MARKETING'], description: 'Template category for `create_template`.' },
        template_header: { type: 'string', description: 'Optional header text (<=60 chars) for `create_template`.' },
        template_body: { type: 'string', description: 'Template body text (<=1024 chars) for `create_template`.' },
        template_footer: { type: 'string', description: 'Optional footer text (<=60 chars) for `create_template`.' },
        idempotency_key: { type: 'string' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_update_inbox_conversation',
    description: 'Mark an Inbox conversation as `resolved` or `open`, or mark it as read.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        conversation_id: { type: 'string', description: 'Inbox conversation UUID.' },
        status: { type: 'string', enum: ['open', 'resolved'] },
        read: { type: 'boolean', description: 'Pass true to mark unread messages as read.' },
      },
      required: ['conversation_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_list_post_comments',
    description: 'List recent comments on a published post target (`target_id` from `hedraup_get_post`). Requires scope `comments:read`.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        target_id: { type: 'string', description: 'Published post_target UUID.' },
      },
      required: ['target_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_reply_post_comment',
    description: 'Post a top-level comment, reply publicly to a customer comment (`reply_to`), or send a Meta Private Reply DM (`private_reply: true` + `reply_to` on Facebook Page within 7 days). Free plan shares a 50 replies/month API/MCP care quota (unlimited on Creator+). Requires scope `comments:write`.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        target_id: { type: 'string', description: 'Published post_target UUID.' },
        text: { type: 'string', description: 'Comment reply or Private Reply DM text.' },
        reply_to: { type: 'string', description: 'Optional platform comment ID to reply to (required when `private_reply` is true).' },
        private_reply: { type: 'boolean', description: 'Set true (with `reply_to`) to send a Meta Private Reply DM into Facebook Messenger Inbox from that comment (within 7 days, max 1 per comment) instead of a public comment.' },
        idempotency_key: { type: 'string' },
      },
      required: ['target_id', 'text'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_moderate_comment',
    description: 'Hide, unhide, delete, pin/unpin, or like/unlike a comment on a TikTok Business, Facebook Page, Instagram, or Threads post target (`like` works on Facebook Page & TikTok Business; `pin`/`unpin`/`unlike` work on TikTok Business). Requires scope `comments:write`.',
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        target_id: { type: 'string', description: 'Published post_target UUID.' },
        comment_id: { type: 'string', description: 'Platform comment ID.' },
        action: { type: 'string', enum: ['hide', 'unhide', 'delete', 'pin', 'unpin', 'like', 'unlike'], description: 'Moderation action to perform.' },
      },
      required: ['target_id', 'comment_id', 'action'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_list_ai_drafts',
    description: 'List AI customer-care draft replies waiting for human approval across channels.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    _meta: MCP_TOOL_UI_META.hedraup_list_ai_drafts,
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string', description: 'Optional channel UUID filter.' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_approve_ai_draft',
    description: 'Approve and send a queued AI draft reply to the customer (as-is, or with edited `text`). Each draft can only be sent once. Free plan shares a 50 replies/month API/MCP care quota (unlimited on Creator+).',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        draft_id: { type: 'string', description: 'Draft log UUID from `hedraup_list_ai_drafts`.' },
        text: { type: 'string', description: 'Optional edited reply text (if omitted, sends the saved AI draft verbatim).' },
      },
      required: ['draft_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_manage_ai_products',
    description:
      'List, bulk-import, toggle stock status, or delete products in a channel’s grounded AI Assistant catalog (up to 500 items per import). Automated `sync_store` requires Pro+; `scan_comments` backfill supports 7 days on Pro and 30 days on Business/Agency.',
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['list', 'import', 'set_stock', 'delete', 'sync_store', 'list_leads', 'list_appointments', 'scan_comments'],
          description: 'Catalog / AI Care operation to run (scan_comments runs 1–30d scan or drip-feed backfill on TikTok Business & Facebook Page).',
        },
        lookback_days: { type: 'integer', minimum: 1, maximum: 30 },
        max_videos: { type: 'integer', minimum: 1, maximum: 20 },
        max_replies: { type: 'integer', minimum: 1, maximum: 25 },
        stop_backfill: { type: 'boolean' },
        platform: {
          type: 'string',
          enum: ['sapo', 'haravan', 'tiktok_shop'],
          description: 'Store or POS platform when action="sync_store" ("tiktok_shop", "sapo", or "haravan").',
        },
        channel_id: {
          type: 'string',
          description: 'Channel UUID (required for `list` and `import`).',
        },
        products: {
          type: 'array',
          description: 'Products array for `import` (`{ name, price_text?, variants?, specs?, sku?, in_stock? }`).',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              sku: { type: 'string' },
              variants: { type: 'string' },
              price_text: { type: 'string' },
              specs: { type: 'string' },
              in_stock: { type: 'boolean' },
            },
            required: ['name'],
          },
        },
        replace_all: {
          type: 'boolean',
          description: 'For `import`: if true, replaces the existing catalog for that channel.',
        },
        product_id: {
          type: 'string',
          description: 'Product UUID (required for `set_stock` and `delete`).',
        },
        in_stock: {
          type: 'boolean',
          description: 'Stock boolean (required for `set_stock`).',
        },
      },
      required: ['action'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_test_ai_reply',
    description:
      'Dry-run simulate how a channel’s AI Assistant replies to a customer DM (`chat`) or post comment (`comment` — testing two-stage public reply + Private Reply DM) without sending anything to real customers.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string', description: 'Channel UUID.' },
        message: { type: 'string', description: 'Simulated customer comment or message text.' },
        type: { type: 'string', enum: ['chat', 'comment'], description: 'Simulate DM ("chat") or post comment ("comment").' },
        sender_name: { type: 'string', description: 'Optional customer display name (interpolates {{name}} in comment Private Reply).' },
        history: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              role: { type: 'string', enum: ['user', 'assistant'] },
              content: { type: 'string' },
            },
            required: ['role', 'content'],
          },
        },
      },
      required: ['channel_id', 'message'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_get_channel_analytics',
    description:
      'Read synced channel-level KPIs (followers/subscribers, total views, interactions, engagement rate, engagement mix) across TikTok, Facebook Page, Instagram, Threads, Pinterest, Bluesky, Telegram, and LINE OA. Accepts `analytics:read`, `posts:read`, or `channels:read`.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    _meta: MCP_TOOL_UI_META.hedraup_get_channel_analytics,
    inputSchema: {
      type: 'object',
      properties: {
        platform: { type: 'string', description: 'Optional platform filter (e.g. "tiktok", "facebook_page", "instagram").' },
        channel_id: { type: 'string', description: 'Optional channel UUID filter.' },
        days: { type: 'integer', minimum: 7, maximum: 365 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_list_post_analytics',
    description:
      'List synced per-video / per-post performance metrics (views, likes, comments, shares, saves, 3s views, avg_watch_time_ms from IG Reels / FB Video / Pinterest, LINE OA broadcast impressions, engagement_rate_pct, caption, published_at). Accepts `analytics:read`, `posts:read`, or `channels:read`.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    _meta: MCP_TOOL_UI_META.hedraup_list_post_analytics,
    inputSchema: {
      type: 'object',
      properties: {
        platform: { type: 'string' },
        channel_id: { type: 'string' },
        post_id: { type: 'string' },
        from: { type: 'string' },
        to: { type: 'string' },
        sort: { type: 'string', enum: ['views', 'interactions', 'recent'] },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_refresh_analytics',
    description:
      'Trigger an on-demand live analytics refresh from connected platforms (30s cooldown). Accepts `analytics:read`, `posts:read`, or `channels:read`.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        platform: { type: 'string' },
        channel_ids: { type: 'array', items: { type: 'string' } },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_get_tiktok_business_insights',
    description:
      'Read deep TikTok & TikTok Business channel insights (native video catalog, lifetime likes, profile views, engaged audience, bio link clicks, audience genders/countries/active hours, traffic sources, benchmark, trending keywords).',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string' },
        live: { type: 'string', enum: ['true', 'false'] },
        days: { type: 'integer', minimum: 7, maximum: 60 },
      },
      required: ['channel_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_manage_tiktok_video_comments',
    description:
      'List, create, reply, hide/unhide, pin/unpin, like/unlike, delete comments on ANY owned TikTok video by channel_id + video_id, or trigger on-demand TikTok AI comment auto-reply scan (action: "scan_ai"; 2–7d backfill requires Pro, up to 30d requires Business/Agency). Free plan shares a 50 replies/month API/MCP care quota for create/reply.',
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string' },
        video_id: { type: 'string' },
        action: { type: 'string', enum: ['list', 'create', 'reply', 'moderate', 'delete', 'scan_ai'] },
        text: { type: 'string' },
        comment_id: { type: 'string' },
        hidden: { type: 'boolean' },
        pinned: { type: 'boolean' },
        liked: { type: 'boolean' },
        max_count: { type: 'integer', minimum: 1, maximum: 100 },
        max_videos: { type: 'integer', minimum: 1, maximum: 20 },
        max_replies: { type: 'integer', minimum: 1, maximum: 25 },
        lookback_days: { type: 'integer', minimum: 1, maximum: 30 },
        stop_backfill: { type: 'boolean' },
      },
      required: ['channel_id', 'action'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_discover_tiktok_trends',
    description:
      'Discover trending TikTok search keywords and hashtag suggestions for a TikTok Business channel.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string' },
        keyword: { type: 'string' },
        personalized: { type: 'string', enum: ['true', 'false'] },
      },
      required: ['channel_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_manage_tiktok_spark_ads',
    description:
      'Check Spark Ads status, toggle ad-promotable setting, generate auth code, or revoke authorization for an owned TikTok video.',
    annotations: { readOnlyHint: false, destructiveHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string' },
        video_id: { type: 'string' },
        action: { type: 'string', enum: ['status', 'authorize', 'enable_setting', 'disable_setting', 'revoke'] },
        duration_days: { type: 'integer', minimum: 7, maximum: 365 },
      },
      required: ['channel_id', 'video_id', 'action'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_get_lazada_commerce_insights',
    description: 'Read Lazada shop overview (30d orders & Net GMV, live SKUs, Media Center video quota), order list, live product SKUs, or LazAffiliate conversion report.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string' },
        view: { type: 'string', enum: ['overview', 'orders', 'products', 'affiliate_report'] },
        days: { type: 'integer', minimum: 1, maximum: 90 },
        status: { type: 'string' },
        start_date: { type: 'string' },
        end_date: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
      required: ['channel_id', 'view'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_manage_lazada_catalog_and_video',
    description: 'Batch-update Lazada SKU price/stock, upload a product video (<= 100 MB) to Lazada Media Center, check video status, or generate a trackable LazAffiliate / Sub-ID product link.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string' },
        action: { type: 'string', enum: ['update_price_stock', 'upload_video', 'video_status', 'affiliate_link'] },
        updates: { type: 'array', items: { type: 'object' } },
        video_url: { type: 'string' },
        title: { type: 'string' },
        cover_url: { type: 'string' },
        video_id: { type: 'string' },
        url: { type: 'string' },
        sub_id1: { type: 'string' },
        sub_id2: { type: 'string' },
      },
      required: ['channel_id', 'action'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_manage_lazada_chat',
    description: 'List Lazada buyer IM chat sessions, read messages in a session_id, or send a text / product-card / order-card reply.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string' },
        action: { type: 'string', enum: ['list_sessions', 'list_messages', 'send_reply'] },
        session_id: { type: 'string' },
        page_size: { type: 'integer', minimum: 1, maximum: 20 },
        cursor: { type: 'string' },
        text: { type: 'string' },
        item_id: { type: 'string' },
        order_id: { type: 'string' },
        img_url: { type: 'string' },
      },
      required: ['channel_id', 'action'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_query_search_and_web_insights',
    description:
      'Read connected $0 Web Insights integrations: Google Search Console top queries/pages and position 5-20 opportunity keywords, GA4 UTM funnel, Merchant Center status, or Bing/Copilot Search stats.',
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        source: { type: 'string', enum: ['connections', 'gsc', 'ga4', 'bing'] },
        site_url: { type: 'string' },
        property_id: { type: 'string' },
        merchant_id: { type: 'string' },
        dimension: { type: 'string', enum: ['query', 'page'] },
        view: { type: 'string', enum: ['queries', 'pages'] },
        days: { type: 'integer', minimum: 1, maximum: 90 },
        limit: { type: 'integer', minimum: 1, maximum: 250 },
      },
      required: ['source'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_publish_seo_article',
    description:
      'Publish an SEO blog or creator article across Shopify Blog, WordPress/WooCommerce, Ghost, Dev.to, and/or Hashnode with canonical_url and automatic IndexNow instant indexing ($0).',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        targets: {
          type: 'array',
          items: { type: 'string', enum: ['shopify', 'wordpress', 'ghost', 'devto', 'hashnode'] },
          minItems: 1,
          maxItems: 5,
        },
        shopify_channel_id: { type: 'string' },
        woocommerce_channel_id: { type: 'string' },
        shopify_blog_id: { type: 'string' },
        title: { type: 'string' },
        body_markdown: { type: 'string' },
        body_html: { type: 'string' },
        summary: { type: 'string' },
        tags: { type: 'array', items: { type: 'string' } },
        canonical_url: { type: 'string' },
        cover_image_url: { type: 'string' },
        published: { type: 'boolean' },
        auto_indexnow: { type: 'boolean' },
      },
      required: ['targets', 'title'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_manage_reddit_and_byok_x',
    description:
      'Submit a text or link post to a Subreddit, search recent public Reddit mentions for a brand or keyword, or publish a post/thread reply on X using customer-supplied BYOK X OAuth 2.0 credentials. Use when publishing to Reddit or X, or monitoring Reddit brand mentions.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['reddit_submit', 'reddit_mentions', 'x_post'] },
        subreddit: { type: 'string' },
        kind: { type: 'string', enum: ['self', 'link'] },
        title: { type: 'string' },
        text: { type: 'string' },
        url: { type: 'string' },
        q: { type: 'string' },
        sort: { type: 'string', enum: ['new', 'relevance', 'top'] },
        time: { type: 'string', enum: ['day', 'week', 'month', 'year'] },
        limit: { type: 'integer', minimum: 1, maximum: 50 },
        reply_to_tweet_id: { type: 'string' },
        quote_tweet_id: { type: 'string' },
      },
      required: ['action'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_manage_linkedin_community',
    description:
      'List LinkedIn Company Pages where the user is admin, fetch organization share statistics, list post comments, or reply to a LinkedIn post comment.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string' },
        action: { type: 'string', enum: ['organizations', 'org_stats', 'list_comments', 'reply_comment'] },
        organization_urn: { type: 'string' },
        post_urn: { type: 'string' },
        actor_urn: { type: 'string' },
        text: { type: 'string' },
        limit: { type: 'integer', minimum: 1, maximum: 100 },
      },
      required: ['channel_id', 'action'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_get_channel_profile',
    description:
      'Read editable profile metadata for a connected channel (Facebook Page: about, description, website, phone, emails). Requires scope `channels:read`.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string', description: 'UUID of the connected channel.' },
      },
      required: ['channel_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_update_channel_profile',
    description:
      'Update editable profile fields on a connected Facebook Page (only changed fields are sent). Requires scope `channels:write`.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string', description: 'UUID of the connected channel.' },
        description: { type: 'string', description: 'Facebook Page description.' },
        about: { type: 'string', description: 'Facebook Page short about (max 100 chars).' },
        website: { type: 'string', description: 'Facebook Page website URL.' },
        phone: { type: 'string', description: 'Facebook Page phone number.' },
        emails: { type: 'array', items: { type: 'string' }, description: 'Facebook Page contact emails.' },
      },
      required: ['channel_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_refresh_channel',
    description:
      'Refresh display name and avatar of a connected channel from its source platform (rate-limited to once every 5 minutes per channel). Requires scope `channels:write`.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string', description: 'UUID of the connected channel.' },
      },
      required: ['channel_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_list_affiliate_orders',
    description:
      'List synced TikTok Shop Creator Affiliate orders (order status, SKU, GMV, estimated & settled commission, and `video_id`) for a connected TikTok channel. Requires scope `affiliate:read`.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string', description: 'TikTok channel UUID.' },
        from: { type: 'string', description: 'Optional ISO-8601 start date.' },
        to: { type: 'string', description: 'Optional ISO-8601 end date.' },
        video_id: { type: 'string', description: 'Optional TikTok video ID filter.' },
        status: { type: 'string', description: 'Optional order status filter.' },
        limit: { type: 'integer', minimum: 1, maximum: 200 },
      },
      required: ['channel_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_get_affiliate_videos',
    description:
      'Get per-video TikTok Shop Affiliate GMV, orders count, and estimated/settled commission cross-referenced against published TikTok videos on a channel. Requires scope `affiliate:read`.',
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string', description: 'TikTok channel UUID.' },
        from: { type: 'string', description: 'Optional ISO-8601 start date.' },
        to: { type: 'string', description: 'Optional ISO-8601 end date.' },
      },
      required: ['channel_id'],
      additionalProperties: false,
    },
  },
  {
    name: 'hedraup_manage_affiliate_showcase',
    description:
      'List products in a connected TikTok Shop Creator Showcase (`action="list"`), add product IDs to Showcase (`action="add"`), or run shoppable video policy/compliance precheck (`action="precheck"`) before calling `hedraup_create_post` with `options.shop_product`.',
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        channel_id: { type: 'string', description: 'UUID of the connected TikTok channel.' },
        action: { type: 'string', enum: ['list', 'add', 'precheck'] },
        page_size: { type: 'integer', minimum: 1, maximum: 50 },
        product_ids: { type: 'array', items: { type: 'string' }, description: 'Product IDs (6-32 digits) when action="add".' },
        product_id: { type: 'string', description: 'Product ID when action="precheck".' },
        anchor_title: { type: 'string', description: 'Cart anchor label (<=30 chars) when action="precheck".' },
        title: { type: 'string', description: 'Video caption/title when action="precheck".' },
        file_id: { type: 'string', description: 'Optional TikTok Shop uploaded video file_id for upstream precheck_task.' },
      },
      required: ['channel_id', 'action'],
      additionalProperties: false,
    },
  },
];

/**
 * Thực thi 1 MCP tool bằng client Hedra Up v1.
 * @param {string} name
 * @param {Record<string, any>} args
 * @param {ReturnType<import('./client.mjs').createHedraUpClient>} client
 */
export async function executeMcpTool(name, args = {}, client) {
  switch (name) {
    case 'hedraup_list_channels':
      return client.request('GET', '/channels');

    case 'hedraup_upload_local_media':
      return client.uploadLocalMedia({ file_path: args.file_path, mime_type: args.mime_type });

    case 'hedraup_create_post': {
      const { validate_only, idempotency_key, ...body } = args;
      return client.request('POST', '/posts', {
        query: validate_only ? { validate_only: 'true' } : undefined,
        idempotencyKey: idempotency_key,
        body,
      });
    }

    case 'hedraup_check_post_policy':
      return client.request('POST', '/posts/preflight', { body: args });

    case 'hedraup_list_posts':
      return client.request('GET', '/posts', { query: args });

    case 'hedraup_get_post':
      return client.request('GET', `/posts/${encodeURIComponent(args.post_id)}`);

    case 'hedraup_update_post': {
      const { post_id, ...body } = args;
      return client.request('PATCH', `/posts/${encodeURIComponent(post_id)}`, { body });
    }

    case 'hedraup_cancel_post':
      return client.request('POST', `/posts/${encodeURIComponent(args.post_id)}/cancel`);

    case 'hedraup_list_inbox_conversations':
      return client.request('GET', '/inbox/conversations', {
        query: {
          ...args,
          needs_human: args.needs_human === undefined ? undefined : String(Boolean(args.needs_human)),
        },
      });

    case 'hedraup_get_inbox_messages': {
      const [conversation, messages] = await Promise.all([
        client.request('GET', `/inbox/conversations/${encodeURIComponent(args.conversation_id)}`),
        client.request('GET', `/inbox/conversations/${encodeURIComponent(args.conversation_id)}/messages`, {
          query: {
            limit: args.limit,
            mark_read: args.mark_read === undefined ? undefined : String(Boolean(args.mark_read)),
          },
        }),
      ]);
      return { conversation, messages };
    }

    case 'hedraup_send_inbox_reply': {
      if (args.whatsapp_action) {
        if (!args.channel_id) throw new Error('channel_id is required when whatsapp_action is set');
        const chId = encodeURIComponent(String(args.channel_id));
        if (args.whatsapp_action === 'list_templates') {
          return client.request('GET', `/channels/${chId}/whatsapp/templates`, {
            query: args.template_status ? { status: args.template_status } : undefined,
          });
        }
        if (args.whatsapp_action === 'create_template') {
          return client.request('POST', `/channels/${chId}/whatsapp/templates`, {
            idempotencyKey: args.idempotency_key,
            body: {
              name: args.template_name,
              category: args.template_category || 'UTILITY',
              language: args.template_language || 'vi',
              ...(args.template_header ? { header_text: args.template_header } : {}),
              body_text: args.template_body,
              ...(args.template_footer ? { footer_text: args.template_footer } : {}),
            },
          });
        }
        if (args.whatsapp_action === 'delete_template') {
          return client.request('DELETE', `/channels/${chId}/whatsapp/templates/${encodeURIComponent(String(args.template_name || ''))}`);
        }
        if (args.whatsapp_action === 'send_template') {
          return client.request('POST', `/channels/${chId}/whatsapp/templates/send`, {
            idempotencyKey: args.idempotency_key,
            body: {
              recipient_phone: args.recipient_phone,
              ...(args.contact_name ? { contact_name: args.contact_name } : {}),
              template_name: args.template_name,
              language_code: args.template_language || 'vi',
              ...(Array.isArray(args.template_params) ? { body_params: args.template_params } : {}),
              ...(args.text ? { preview_text: args.text } : {}),
            },
          });
        }
        throw new Error(`Unsupported whatsapp_action: ${String(args.whatsapp_action)}`);
      }
      if (!args.conversation_id) throw new Error('conversation_id is required when whatsapp_action is not set');
      return client.request('POST', `/inbox/conversations/${encodeURIComponent(args.conversation_id)}/messages`, {
        idempotencyKey: args.idempotency_key,
        body: {
          ...(args.text ? { text: args.text } : {}),
          ...(args.image_url ? { image_url: args.image_url } : {}),
          ...(args.template_name ? { template_name: args.template_name } : {}),
          ...(args.template_language ? { template_language: args.template_language } : {}),
          ...(Array.isArray(args.template_params) ? { template_params: args.template_params } : {}),
        },
      });
    }

    case 'hedraup_update_inbox_conversation': {
      const { conversation_id, ...body } = args;
      return client.request('PATCH', `/inbox/conversations/${encodeURIComponent(conversation_id)}`, { body });
    }

    case 'hedraup_list_post_comments':
      return client.request('GET', `/post-targets/${encodeURIComponent(args.target_id)}/comments`);

    case 'hedraup_reply_post_comment': {
      const { target_id, idempotency_key, ...body } = args;
      return client.request('POST', `/post-targets/${encodeURIComponent(target_id)}/comments`, {
        idempotencyKey: idempotency_key,
        body,
      });
    }

    case 'hedraup_moderate_comment': {
      const base = `/post-targets/${encodeURIComponent(args.target_id)}/comments/${encodeURIComponent(args.comment_id)}`;
      if (args.action === 'delete') return client.request('DELETE', base);
      if (args.action === 'pin' || args.action === 'unpin') return client.request('PATCH', base, { body: { pinned: args.action === 'pin' } });
      if (args.action === 'like' || args.action === 'unlike') return client.request('PATCH', base, { body: { liked: args.action === 'like' } });
      return client.request('PATCH', base, { body: { hidden: args.action === 'hide' } });
    }

    case 'hedraup_list_ai_drafts':
      return client.request('GET', '/ai/drafts', { query: args });

    case 'hedraup_approve_ai_draft':
      return client.request('POST', `/ai/drafts/${encodeURIComponent(args.draft_id)}/send`, {
        body: args.text ? { text: args.text } : {},
      });

    case 'hedraup_manage_ai_products': {
      if (args.action === 'list') {
        if (!args.channel_id) throw new Error('channel_id is required when action="list"');
        return client.request('GET', `/channels/${encodeURIComponent(args.channel_id)}/ai/products`);
      }
      if (args.action === 'list_leads') {
        if (!args.channel_id) throw new Error('channel_id is required when action="list_leads"');
        return client.request('GET', `/channels/${encodeURIComponent(args.channel_id)}/ai/leads`);
      }
      if (args.action === 'list_appointments') {
        if (!args.channel_id) throw new Error('channel_id is required when action="list_appointments"');
        return client.request('GET', `/channels/${encodeURIComponent(args.channel_id)}/ai/appointments`);
      }
      if (args.action === 'sync_store') {
        if (!args.channel_id || !args.platform) {
          throw new Error('channel_id and platform ("tiktok_shop" | "sapo" | "haravan") are required when action="sync_store"');
        }
        return client.request('POST', `/channels/${encodeURIComponent(args.channel_id)}/ai/sync-store`, {
          body: { platform: String(args.platform) },
        });
      }
      if (args.action === 'scan_comments') {
        if (!args.channel_id) throw new Error('channel_id is required when action="scan_comments"');
        return client.request('POST', `/channels/${encodeURIComponent(args.channel_id)}/ai/scan-comments`, {
          body: {
            ...(typeof args.lookback_days === 'number' ? { lookback_days: args.lookback_days } : {}),
            ...(typeof args.max_videos === 'number' ? { max_videos: args.max_videos } : {}),
            ...(typeof args.max_replies === 'number' ? { max_replies: args.max_replies } : {}),
            ...(typeof args.stop_backfill === 'boolean' ? { stop_backfill: args.stop_backfill } : {}),
          },
        });
      }
      if (args.action === 'import') {
        if (!args.channel_id) throw new Error('channel_id is required when action="import"');
        if (!Array.isArray(args.products) || args.products.length === 0) {
          throw new Error('products (non-empty array) is required when action="import"');
        }
        return client.request('POST', `/channels/${encodeURIComponent(args.channel_id)}/ai/products`, {
          body: { products: args.products, replace_all: Boolean(args.replace_all) },
        });
      }
      if (args.action === 'set_stock') {
        if (!args.product_id || typeof args.in_stock !== 'boolean') {
          throw new Error('product_id and boolean in_stock are required when action="set_stock"');
        }
        return client.request('PATCH', `/ai/products/${encodeURIComponent(args.product_id)}`, {
          body: { in_stock: args.in_stock },
        });
      }
      if (args.action === 'delete') {
        if (!args.product_id) throw new Error('product_id is required when action="delete"');
        return client.request('DELETE', `/ai/products/${encodeURIComponent(args.product_id)}`);
      }
      throw new Error(`Unsupported action: ${args.action}`);
    }

    case 'hedraup_test_ai_reply': {
      const { channel_id, ...body } = args;
      return client.request('POST', `/channels/${encodeURIComponent(channel_id)}/ai/test`, { body });
    }

    case 'hedraup_get_channel_analytics':
      return client.request('GET', '/analytics/channels', { query: args });

    case 'hedraup_list_post_analytics':
      return client.request('GET', '/analytics/posts', { query: args });

    case 'hedraup_refresh_analytics':
      return client.request('POST', '/analytics/refresh', { body: args });

    case 'hedraup_get_tiktok_business_insights': {
      const { channel_id, ...query } = args;
      return client.request('GET', `/channels/${encodeURIComponent(channel_id)}/tiktok/insights`, { query });
    }

    case 'hedraup_manage_tiktok_video_comments': {
      const chId = encodeURIComponent(args.channel_id);
      if (args.action === 'scan_ai') {
        return client.request('POST', `/channels/${chId}/ai/scan-comments`, {
          body: {
            ...(typeof args.max_videos === 'number' ? { max_videos: args.max_videos } : {}),
            ...(typeof args.max_replies === 'number' ? { max_replies: args.max_replies } : {}),
            ...(typeof args.lookback_days === 'number' ? { lookback_days: args.lookback_days } : {}),
            ...(typeof args.stop_backfill === 'boolean' ? { stop_backfill: args.stop_backfill } : {}),
          },
        });
      }
      if (args.action === 'list') {
        return client.request('GET', `/channels/${chId}/tiktok/comments`, {
          query: { video_id: args.video_id, max_count: args.max_count },
        });
      }
      if (args.action === 'create' || args.action === 'reply') {
        return client.request('POST', `/channels/${chId}/tiktok/comments`, {
          body: {
            video_id: args.video_id,
            text: args.text,
            ...(args.action === 'reply' && args.comment_id ? { parent_comment_id: args.comment_id } : {}),
          },
        });
      }
      if (args.action === 'moderate') {
        return client.request('PATCH', `/channels/${chId}/tiktok/comments/${encodeURIComponent(args.comment_id)}`, {
          body: {
            video_id: args.video_id,
            ...(typeof args.hidden === 'boolean' ? { hidden: args.hidden } : {}),
            ...(typeof args.pinned === 'boolean' ? { pinned: args.pinned } : {}),
            ...(typeof args.liked === 'boolean' ? { liked: args.liked } : {}),
          },
        });
      }
      if (args.action === 'delete') {
        return client.request('DELETE', `/channels/${chId}/tiktok/comments/${encodeURIComponent(args.comment_id)}`, {
          query: { video_id: args.video_id },
        });
      }
      throw new Error(`Unsupported TikTok comment action: ${args.action}`);
    }

    case 'hedraup_discover_tiktok_trends': {
      const { channel_id, ...query } = args;
      return client.request('GET', `/channels/${encodeURIComponent(channel_id)}/tiktok/discovery`, { query });
    }

    case 'hedraup_manage_tiktok_spark_ads': {
      const chId = encodeURIComponent(args.channel_id);
      if (args.action === 'status') {
        return client.request('GET', `/channels/${chId}/tiktok/spark-ads`, { query: { video_id: args.video_id } });
      }
      return client.request('POST', `/channels/${chId}/tiktok/spark-ads`, {
        body: {
          video_id: args.video_id,
          action: args.action,
          ...(args.duration_days !== undefined ? { duration_days: args.duration_days } : {}),
        },
      });
    }

    case 'hedraup_get_lazada_commerce_insights': {
      const chId = encodeURIComponent(args.channel_id);
      if (args.view === 'overview') return client.request('GET', `/channels/${chId}/lazada/overview`, { query: { days: args.days } });
      if (args.view === 'orders') return client.request('GET', `/channels/${chId}/lazada/orders`, { query: { days: args.days, status: args.status, limit: args.limit } });
      if (args.view === 'products') return client.request('GET', `/channels/${chId}/lazada/products`, { query: { limit: args.limit } });
      if (args.view === 'affiliate_report') return client.request('GET', `/channels/${chId}/lazada/affiliate-report`, { query: { start_date: args.start_date, end_date: args.end_date, limit: args.limit } });
      throw new Error(`Unsupported Lazada view: ${args.view}`);
    }

    case 'hedraup_manage_lazada_catalog_and_video': {
      const chId = encodeURIComponent(args.channel_id);
      if (args.action === 'update_price_stock') return client.request('PATCH', `/channels/${chId}/lazada/products/stock-price`, { body: { updates: args.updates } });
      if (args.action === 'upload_video') return client.request('POST', `/channels/${chId}/lazada/videos`, { body: { video_url: args.video_url, title: args.title, ...(args.cover_url ? { cover_url: args.cover_url } : {}) } });
      if (args.action === 'video_status') return client.request('GET', `/channels/${chId}/lazada/videos/${encodeURIComponent(args.video_id)}`);
      if (args.action === 'affiliate_link') return client.request('POST', `/channels/${chId}/lazada/affiliate-link`, { body: { url: args.url, ...(args.sub_id1 ? { sub_id1: args.sub_id1 } : {}), ...(args.sub_id2 ? { sub_id2: args.sub_id2 } : {}) } });
      throw new Error(`Unsupported Lazada catalog/video action: ${args.action}`);
    }

    case 'hedraup_manage_lazada_chat': {
      const chId = encodeURIComponent(args.channel_id);
      if (args.action === 'list_sessions') return client.request('GET', `/channels/${chId}/lazada/chats`, { query: { page_size: args.page_size, cursor: args.cursor } });
      if (args.action === 'list_messages') return client.request('GET', `/channels/${chId}/lazada/chats`, { query: { session_id: args.session_id, page_size: args.page_size, cursor: args.cursor } });
      if (args.action === 'send_reply') return client.request('POST', `/channels/${chId}/lazada/chats/send`, { body: { session_id: args.session_id, ...(args.text ? { text: args.text } : {}), ...(args.item_id ? { item_id: args.item_id } : {}), ...(args.order_id ? { order_id: args.order_id } : {}), ...(args.img_url ? { img_url: args.img_url } : {}) } });
      throw new Error(`Unsupported Lazada chat action: ${args.action}`);
    }

    case 'hedraup_query_search_and_web_insights': {
      if (args.source === 'connections') return client.request('GET', '/seo/connections');
      if (args.source === 'gsc') return client.request('GET', '/seo/search-console', { query: { site_url: args.site_url, dimension: args.dimension, days: args.days, limit: args.limit } });
      if (args.source === 'ga4') return client.request('GET', '/seo/ga4-funnel', { query: { property_id: args.property_id, merchant_id: args.merchant_id, days: args.days, limit: args.limit } });
      if (args.source === 'bing') return client.request('GET', '/seo/bing-webmaster', { query: { site_url: args.site_url, view: args.view, limit: args.limit } });
      throw new Error(`Unsupported web insights source: ${args.source}`);
    }

    case 'hedraup_publish_seo_article':
      return client.request('POST', '/syndication/articles', { body: args });

    case 'hedraup_manage_reddit_and_byok_x': {
      if (args.action === 'reddit_submit') {
        const { action: _a, ...body } = args;
        return client.request('POST', '/syndication/reddit', { body });
      }
      if (args.action === 'reddit_mentions') {
        return client.request('GET', '/syndication/reddit/mentions', {
          query: { q: args.q, subreddit: args.subreddit, sort: args.sort, time: args.time, limit: args.limit },
        });
      }
      if (args.action === 'x_post') {
        return client.request('POST', '/syndication/x', {
          body: {
            text: args.text,
            ...(args.reply_to_tweet_id ? { reply_to_tweet_id: args.reply_to_tweet_id } : {}),
            ...(args.quote_tweet_id ? { quote_tweet_id: args.quote_tweet_id } : {}),
          },
        });
      }
      throw new Error(`Unsupported Reddit/X action: ${args.action}`);
    }

    case 'hedraup_manage_linkedin_community': {
      const chId = encodeURIComponent(args.channel_id);
      if (args.action === 'organizations') return client.request('GET', `/channels/${chId}/linkedin/community`, { query: { view: 'organizations' } });
      if (args.action === 'org_stats') return client.request('GET', `/channels/${chId}/linkedin/community`, { query: { view: 'org_stats', organization_urn: args.organization_urn } });
      if (args.action === 'list_comments') return client.request('GET', `/channels/${chId}/linkedin/community`, { query: { view: 'comments', post_urn: args.post_urn, limit: args.limit } });
      if (args.action === 'reply_comment') {
        return client.request('POST', `/channels/${chId}/linkedin/comments`, {
          body: { post_urn: args.post_urn, text: args.text, ...(args.actor_urn ? { actor_urn: args.actor_urn } : {}) },
        });
      }
      throw new Error(`Unsupported LinkedIn community action: ${args.action}`);
    }

    case 'hedraup_get_channel_profile':
      return client.request('GET', `/channels/${encodeURIComponent(args.channel_id)}/profile`);

    case 'hedraup_update_channel_profile': {
      const { channel_id, ...body } = args;
      return client.request('PATCH', `/channels/${encodeURIComponent(channel_id)}/profile`, { body });
    }

    case 'hedraup_refresh_channel':
      return client.request('POST', `/channels/${encodeURIComponent(args.channel_id)}/refresh`);

    case 'hedraup_list_affiliate_orders': {
      const { channel_id, ...query } = args;
      return client.request('GET', `/channels/${encodeURIComponent(channel_id)}/affiliate/orders`, { query });
    }

    case 'hedraup_get_affiliate_videos': {
      const { channel_id, ...query } = args;
      return client.request('GET', `/channels/${encodeURIComponent(channel_id)}/affiliate/videos`, { query });
    }

    case 'hedraup_manage_affiliate_showcase': {
      const chId = encodeURIComponent(args.channel_id);
      if (args.action === 'list') {
        return client.request('GET', `/channels/${chId}/affiliate/showcase`, { query: { page_size: args.page_size } });
      }
      if (args.action === 'add') {
        return client.request('POST', `/channels/${chId}/affiliate/showcase`, {
          body: { product_ids: Array.isArray(args.product_ids) ? args.product_ids : [] },
        });
      }
      if (args.action === 'precheck') {
        return client.request('POST', `/channels/${chId}/affiliate/precheck`, {
          body: {
            product_id: args.product_id,
            ...(args.anchor_title ? { anchor_title: args.anchor_title } : {}),
            ...(args.title ? { title: args.title } : {}),
            ...(args.file_id ? { file_id: args.file_id } : {}),
          },
        });
      }
      throw new Error(`Unsupported affiliate showcase action: ${args.action}`);
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}
