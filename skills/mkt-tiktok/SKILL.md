---
name: mkt-tiktok
description: Publish organic TikTok content (videos, photos, carousels) through the TikTok-compliant consent
  card using connected accounts. Use when the user wants to post a video to TikTok, share photos on TikTok,
  upload to TikTok, or any phrase like "post this to TikTok" / "share on TikTok" / "put this on my TikTok".
  For paid TikTok advertising campaigns, use the `tiktok-ads` skill instead.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: hyperfx-ai/marketing-skills
  source-path: skills/tiktok
  tool-layer: advybe-native
  version: 1.0.0
---

# TikTok

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


End-to-end skill for publishing organic content to TikTok. Each post waits for the user's Approve on a **TikTok Content Sharing Guidelines-compliant** consent card.

## Out of scope — defer to other skills

| Request | Send them to |
| --- | --- |
| TikTok ad campaign, Spark Ads, paid promotion | `mkt-tiktok-ads` |
| Instagram post / Reel / story | `mkt-instagram` |
| LinkedIn document or carousel post | `mkt-linkedin` |

## Requirements

- Connect the platform account this skill targets in **Settings → Connections** in Advybe.
- If that account is not connected, tell the user which one to connect and why — never claim an action ran when it did not.
- No external MCP connector is required; this skill runs on Advybe's native tool layer (below).

## Tool surface

| Tool | Purpose |
| --- | --- |
| `tiktok_videos_send_from_url`, `tiktok_post_video_from_file`, `tiktok_photos_send` | Post tools. Each call waits for the user's Approve on the consent card. |
| `tiktok_current_user_get` | Authenticated user profile. |
| `tiktok_creator_info_get` | Check posting capabilities and limits. |
| `tiktok_videos_list`, `tiktok_videos_query` | Browse the user's published videos. |
| `tiktok_posts_status_get` | Check the status of a previously submitted post. |
| `tiktok_videos_upload_from_url`, `tiktok_videos_upload_from_file`, `tiktok_photos_upload` | Send to inbox as draft (the user posts manually in the TikTok app). |

## Critical Rules

> **CRITICAL**: Call the post tool when the user wants to post to TikTok. Advybe pauses the call on a consent card in every access mode, and the user fills TikTok's form on that card. No setting turns this off.

> **CRITICAL**: Do NOT ask the user about privacy, policies, captions, or branded content settings before the call. The card asks for them.

> **CRITICAL**: Do NOT call the post tool again while its card waits, and do NOT tell the user the post went out until the tool returns.

## When the User Wants to Post

If the user says ANY of:

- "post this video/photo to TikTok"
- "share this on TikTok"
- "upload to TikTok"
- "put this on my TikTok"

**Call the post tool with what you know:**

| Media | Tool |
| --- | --- |
| Video from a URL | `tiktok_videos_send_from_url` |
| Video stored in Advybe (a `/files` path or file id) | `tiktok_post_video_from_file` |
| Photos or a carousel (max 35) | `tiktok_photos_send` |

Fill `title` when the user gave a caption. On a video tool, set `is_aigc` when you generated the media (Veo, Seedance, image gen, etc.). Send `privacy_level: "SELF_ONLY"` and both brand toggles off; the user sets the real values on the card.

## What the Consent Card Handles

The card is TikTok Content Sharing Guidelines compliant and handles:

- Creator identity display (username, avatar).
- Caption / title entry with character limits (`#hashtags` and `@mentions`).
- Privacy level selection (filtered to account-eligible options).
- Interaction settings (comments, duet, stitch).
- AI-generated content labeling.
- Commercial content disclosure (branded / promotional).
- Music Usage Confirmation and Branded Content Policy declarations.

Approve stays off until the user picks a privacy level and ticks the music declaration.

## After the Approve

The tool posts the settings the user approved on the card, not the arguments of your call. It polls the post status and returns a completion message. When the user rejects the card, the tool does not post; tell the user and stop.

## Media Format Requirements

**Videos:**
- Format: MP4 + H.264 recommended.
- Resolution: 720p minimum, 4K maximum.
- Aspect ratio: 9:16, 16:9, or 1:1.
- Duration: 3s minimum, max varies by account (`tiktok_creator_info_get` returns it).

**Photos:**
- Format: WebP or JPEG only (PNG is NOT supported).
- Resolution: 1080p maximum.
- Size: 20MB per photo maximum.
- Carousel: up to 35 photos.

**Domain verification:**
- All media URLs must be from verified domains in the TikTok Developer Portal.
- Unverified domains will fail with an authentication error.

## Example Flow

1. User: "Post this video to TikTok".
2. You: call `tiktok_videos_send_from_url(video_url="<url>", privacy_level="SELF_ONLY", brand_content_toggle=false, brand_organic_toggle=false, is_aigc=false)`.
3. The consent card opens in the chat.
4. User sets privacy, caption, switches and declarations, then clicks Approve.
5. The tool posts the approved settings, polls, and returns status (complete, failed, or timeout).

## Inbox / Draft Path

These tools send content to the user's TikTok app, where the user posts it manually:

- `tiktok_videos_upload_from_url` — send video to inbox as draft.
- `tiktok_videos_upload_from_file` — upload file to inbox as draft.
- `tiktok_photos_upload` — send photos to inbox as draft.

Use these only when the user explicitly asks to "send to my TikTok drafts" or "I want to post manually in the app". Otherwise, use the post tools.

<!-- advybe-execution-layer -->
## Execution layer — tiktok

The tool names in this playbook describe **intent**. Real execution runs through
Advybe's server-side connection layer; credentials never reach the agent or the
browser. Do not ask the user for API keys or tokens, and never report an action
as done when it was only planned.

1. `composio_status` — check whether the required app is connected. If it is not,
   call `composio_connect` for that provider and hand the returned sign-in URL to
   the user. Wait for them to finish; then re-check. **A missing connection is an
   honest state, not a failed tool call and never a success.**
2. `composio_tools` — resolve the exact tool slug and argument schema for the
   intended action (publish, schedule, create campaign, fetch report, …). Tool
   names written in this skill are descriptive shorthand —
   discover the live slug rather than guessing it.
3. `composio_execute` (named tool) or `composio_call` (raw provider endpoint for
   operations with no dedicated tool) — execute only after the user confirms a
   write, spend, publish, or destructive action.
4. To schedule, use Advybe's scheduler (`schedule_task` / `cron_job_add`) to queue
   the connected-account publish call. Timing and approvals stay in Advybe.

Coverage is honest: Amazon, Etsy and TikTok Shop are not available. The full
contract and provider map live in `skills/_shared/references/connected-accounts.md`.
