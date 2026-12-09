---
name: mkt-image-generation
description: Generate images from text, edit or compose with reference images, and adapt one design cleanly
  across multiple aspect ratios. Use when the user asks to generate an image, create a static ad creative,
  do an image-to-image edit, render text inside an image, or produce a print-quality poster.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: hyperfx-ai/marketing-skills
  source-path: skills/image-generation
  tool-layer: advybe-native
  version: 1.0.0
---

# Image Generation

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


Use `images_generate` for text-to-image, image-to-image editing, multi-reference composition, and multi-ratio creative sets (`ratios` + `match_base` + `design_id`). Prompts go straight to the image model with no hidden HTML banners, overlays, or CTA pills added.

## Requirements

- Connect the platform account this skill targets in **Settings → Connections** in Advybe.
- If that account is not connected, tell the user which one to connect and why — never claim an action ran when it did not.
- No external MCP connector is required; this skill runs on Advybe's native tool layer (below).

## Call shape

Pass these JSON arguments to `images_generate`.

```json
{
  "requests": [
    {
      "id": "mug-hero",
      "prompt": "Morning daylight product photo on a sunlit stone counter. Keep the mug's silhouette, glaze, and logo from the reference.",
      "reference_images": ["<stored image file ID>"]
    }
  ],
  "ratios": ["9:16", "4:5", "1:1"],
  "match_base": true,
  "design_id": "Morning Mug Hero",
  "quality": "standard",
  "n": 1,
  "model": "gpt-image-2.6-sunburst"
}
```

| Argument | Values |
| --- | --- |
| `requests` | Array of objects with `prompt`, optional `id`, optional `reference_images` (stored image file IDs or `/files/...` paths), and optional per-item `design_id`. |
| `aspect_ratio` | Single output ratio when `ratios` is omitted: `"1:1"` (default), `"9:16"`, `"16:9"`, `"4:5"`, `"5:4"`, `"2:3"`, `"3:2"`, `"3:4"`, `"4:3"`, or `"21:9"`. For `"1:4"`, `"1:8"`, `"4:1"`, or `"8:1"`, use `nano-banana-2.1` or `mkt-nano-banana`. Nano Banana Pro substitutes `"9:16"` for tall ratios and `"21:9"` for wide ratios. |
| `ratios` | Optional list of aspect ratios to generate in one call (e.g. `["9:16", "4:5", "1:1"]`). Standard social ratios (`9:16`, `4:5`, `1:1`) are fitted to `1080x1920`, `1080x1350`, and `1080x1080`. |
| `match_base` | Optional boolean, default `false`. When `true` with 2+ `ratios`, generates one base size first (`4:5` → `1:1` → `9:16` → `16:9`) and adapts the remaining ratios in parallel using that base image as a reference so all sizes share one visual design in a single call. Requires a reference-capable model (`gpt-image-2.6-*`, `nano-banana*`); under `model="auto"`, selects `mkt-nano-banana` (or `nano-banana-pro` if `use_search=true`). |
| `design_id` | Optional custom label grouping outputs that belong to the same design (e.g. `"Morning Mug Hero"`). Images sharing a `design_id` group into one matched-height row in Advybe chat and stamp `design_id` when saved to Advybe Ads Creatives. Omit for standalone or unrelated images. |
| `quality` | `"draft"`, `"standard"` (default), or `"high"`. |
| `n` | `1`–`4` images per request, default `1`. |
| `seed` | Optional integer for reproducible runs with `seedream-4.5` only. |
| `use_search` | Optional boolean, default `false`. Search grounding works with `nano-banana-pro` only. |
| `model` | `"auto"` by default, or an explicit model below. |

For full paid-ad workflows (brand context, copy variants, safe zones, and video packs), see [Ad creative generation](../mkt-ad-creative-generation/SKILL.md).

## Choosing a model

Start with `model="auto"` for general runs, or name the exact model when quality, typography, or style matters. Under `"auto"`, priority order is: `use_search=true` → `nano-banana-pro`; any `reference_images` or `match_base=true` with 2+ `ratios` → `mkt-nano-banana`; plain text-to-image (with or without `seed`) → `seedream-4.5`.

| Model | Choose it for |
| --- | --- |
| `gpt-image-2.6-sunburst` | Complex compositions, precise edits, product fidelity, and production static ads |
| `gpt-image-2.6-flare` | Fast drafts and concept iteration |
| `nano-banana-2.1` | Reference fidelity, multi-reference edits, and extreme aspect ratios |
| `mkt-nano-banana` | Fast reference-based edits and multi-ratio `match_base=true` adaptations |
| `nano-banana-pro` | Readable text in posters, static ads, labels, or infographics, or search-grounded scenes |
| `flux-3-image` | Candid lifestyle and UGC-style photography from text (no references, no `match_base`) |
| `seedream-4.5` | Product photography from text, detailed materials, and seeded runs (no references, no `match_base`) |

`flux-3-image` and `seedream-4.5` accept text-only requests and cannot run `match_base=true` across multiple ratios. `flux-3-image` ignores `quality`. [Image prompting](references/image-prompting.md)

## Branded / website ad creatives

1. Use the user's logo, colors, fonts, and screenshots first. If you need brand assets from a website, call `web fetch_branding_extract(url=...)` for colors, typography, and any available `logo.file_id`, `logo.path`, or `screenshot`.
2. A cached result or failed asset save can leave you with a source URL and no stored file ID. If needed, store a usable raster copy first. For additional visual context, call `web fetch_urls_scrape(url=..., formats=["screenshot"])`.
3. Put the real hex colors, typography, layout, and exact quoted headline/copy directly in the prompt. Pass only raster images (`png`, `jpg`, `gif`, `webp`) as stored file IDs or `/files/...` paths. Convert SVGs to raster first. The branding response's `file` field contains JSON data.

## Higher-level workflows

- For studio, lifestyle, hero, or carousel shots from the same product, use `images_product_photoshoots_create`. [Product photoshoot](references/product-photoshoot.md)
- For listing image sets and A+ modules, use `images_marketplace_cards_create`. [Marketplace cards](references/marketplace-cards.md)

## Delivery & reminders

- Match `aspect_ratio` or `ratios` to the channel and refine vague prompts unless the user asks for verbatim generation.
- Use `design_id` only when outputs are size variants of the same design; omit it for unrelated images so they stay individual tiles.
- Use `"draft"` or `"standard"` for iteration and `"high"` for production when the model honors `quality`. Reuse generated image file IDs in later edits.
- In Advybe chat, generated images render automatically. On MCP or CLI, share the returned image URL or workspace path for viewing or download. Without image tools, return structured prompts and aspect-ratio specs.

<!-- advybe-execution-layer -->
## Execution layer — image-generation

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
