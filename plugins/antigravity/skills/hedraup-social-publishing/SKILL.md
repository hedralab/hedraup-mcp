---
name: hedraup-social-publishing
description: >-
  Publish and schedule 1:1 original videos and posts across 18 social, messaging,
  and commerce channels, inspect TikTok Business v1.3 and YouTube analytics,
  moderate comments, and triage Unified AI Inbox conversations via Hedra Up MCP.
---

# Hedra Up Social Publishing, Analytics & Unified Inbox

Use the bundled `hedra-up` MCP server tools whenever the user asks to list social channels, upload 1:1 original media, schedule or publish posts, check analytics/retention, moderate comments, or triage Unified AI Inbox messages and AI customer-care drafts.

## Recommended Workflow

1. **Discover connected channels first:** Call `hedraup_list_channels` to get channel UUIDs, platforms, and connection health.
2. **Validate before publishing:** Always confirm target channels, caption text, and scheduled time with the user before calling `hedraup_create_post`. Run `hedraup_check_post_policy` to scan for TikTok/Facebook/Shopee restricted words, and use `first_comment` on `hedraup_create_post` when placing product/affiliate links in the first comment. For TikTok posts, run `hedraup_create_post` with `validate_only: true` first to verify creator permissions and settings.
3. **Inspect analytics & comments:** Use `hedraup_get_channel_analytics` and `hedraup_get_tiktok_business_insights` (watch-time, 3s retention, saves, Spark Ads, and comment threads) to report performance and suggest next steps.
4. **Triage Unified AI Inbox:** Call `hedraup_list_inbox_conversations`, `hedraup_get_inbox_messages`, and `hedraup_list_ai_drafts` to summarize customer threads. Always ask for confirmation before sending replies (`hedraup_send_inbox_reply`, `hedraup_reply_post_comment`) or approving drafts (`hedraup_approve_ai_draft`).
