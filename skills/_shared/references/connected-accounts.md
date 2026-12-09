# Advybe connected accounts — execution guide

The canonical reference for any skill that publishes, schedules, advertises, or
reads data through a connected account. Advybe owns the connection layer: users
sign in once, the company-held connection key and all OAuth tokens stay on the
server, and the agent only ever sees results.

> Never ask a user for an API key or token. Never paste a credential or a
> sign-in link into a chat as if it were a result. If an app is not connected,
> say so plainly and offer the sign-in link.

## The five execution actions

Always available (core action set):

| Action | Use |
|---|---|
| `composio_status` | Which providers are connected for this installation |
| `composio_connect` | Returns a hosted sign-in URL for a provider |
| `composio_tools` | Discovers the exact tool slug + argument schema for a toolkit |
| `composio_execute` | Runs a named tool in the connection layer against a connected account |
| `composio_call` | Calls a raw provider endpoint via the connection (no dedicated tool) |

The connection UI lives in **Settings → Connections**. Opening it produces the
same hosted sign-in link as `composio_connect`; completion is polled and the
card flips to Connected automatically. The only things crossing the wire are a
URL and status booleans.

## Standard contract for every skill

1. **Check** with `composio_status`. If the provider is missing, call
   `composio_connect` and hand the URL to the user. Do not fabricate a result.
2. **Discover** with `composio_tools` — resolve the exact slug and required
   arguments. Tool names written inside skill playbooks are intent shorthand,
   not guaranteed API names.
3. **Confirm** with the user before any write, spend, publish, or delete.
4. **Execute** with `composio_execute` (or `composio_call` for a raw endpoint),
   then read back or verify the result where the platform allows it.
5. **Schedule** by queuing the connected-account publish call with `schedule_task` /
   `cron_job_add`. Advybe keeps timing, retries, and approvals.
6. **Report** exactly what happened, including an unconnected or failed state.
   A missing field is not zero; an unconnected account is not a published post.

## Provider map (truthful coverage)

| Advybe provider | Connection toolkit |
|---|---|
| Instagram, Facebook, TikTok, YouTube, WhatsApp | `instagram`, `facebook`, `tiktok`, `youtube`, `whatsapp` |
| Shopify, eBay | `shopify`, `ebay` |
| Google Ads, Meta Ads (Facebook/Instagram), TikTok Ads | `googleads`, `metaads`, `tiktok_ads` |
| LinkedIn Ads, Pinterest Ads, Reddit Ads | `linkedin_ads`, `pinterest_ads`, `reddit_ads` |

**Not available:** Amazon Ads / Amazon shop, Etsy, TikTok Shop, OpenAI Ads, and
the Canva / CapCut / HeyGen / Runway / ElevenLabs family of point tools — those
skills produce a plan or an asset and hand off to a human or to Advybe's native
image/video actions. Show these as "still being set up", never as connected.

## What this layer does and does not do

- It **does** hold credentials, publish/schedule posts, create and read ad
  campaign objects, upload media, and call provider endpoints through the
  connection.
- It **does not** generate or edit images, video, or audio; those use Advybe's
  native `generate_image` / `generate_video` actions. It does not fabricate
  analytics — read metrics from the provider or from
  `mkt-analytics-and-reporting`.
- The agent never sees the company key, provider tokens, or connected-account
  IDs in user-facing copy.

*Tool slugs and argument schemas are discovered at runtime; do not hardcode
them from this guide.*
