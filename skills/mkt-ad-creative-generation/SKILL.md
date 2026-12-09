---
name: mkt-ad-creative-generation
description: Generate on-brand ad creative for Meta, Google, and other paid platforms - copy variants,
  creative concepts, and multi-ratio static or video ads. Works using connected accounts, and still delivers
  copy, concepts, and visual briefs without Advybe. Use when the user asks for ad creative, ad copy variants,
  RSA headlines, Meta ad creative, display ads, carousel ads, or A/B test variants.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: hyperfx-ai/marketing-skills
  source-path: skills/ad-creative-generation
  tool-layer: advybe-native
  version: 1.0.0
---

# Ad Creative Generation

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


Write ad copy variants, pitch creative concepts, and produce ratio-sized static or video ads that match a brand. The workflow is the same everywhere: gather brand context, write copy, pick a concept, generate creatives directly with the model, and review before delivery.

> **Brand files.** In a Advybe workspace, brand files live under `/files/<brand-slug>/`:
> - `brand-context.md` — positioning, audience, voice, and verified proof. Owned by the `mkt-brand-context` skill; this skill only reads it.
> - `brand-kit.json` (optional) — visual tokens: logo, colors, fonts, product photos. See `references/brand-extraction.md`.
>
> `creative_concepts_generate` reads `brand-kit.json`, and only when a kit exists does it also read `brand-context.md` (through the kit's `context` field or the sibling path). When calling `images_generate`, read both files and pass the brand tokens, references, and visual direction directly in the prompt and `reference_images`. Outside Advybe, use whatever brand doc or details the user provides.

## Requirements

- Connect the platform account this skill targets in **Settings → Connections** in Advybe.
- If that account is not connected, tell the user which one to connect and why — never claim an action ran when it did not.
- No external MCP connector is required; this skill runs on Advybe's native tool layer (below).

## Tool surface

| Group | Tools |
| --- | --- |
| Brand files (Advybe workspace) | `files_list`, `files_read`, `files_create` |
| Brand extraction | `web fetch_branding_extract` |
| Competitor ads (optional) | `marketing_queries_start`, `marketing_queries_continue` (stream `ads.meta_library`) |
| Static ad creatives (primary) | `images_generate` (background; supports `ratios`, `match_base`, `design_id`) |
| Concept brainstorming | `creative_concepts_generate` |
| Video ad packs and Google Display `1.91:1` | `ad_creatives_generate`, `videos_generate`, `ugc_videos_create` |

For detailed image model selection see `mkt-image-generation`; for video models and post-production see `mkt-video-generation`. To launch finished creatives see `mkt-google-ads` and `mkt-meta-ads`.

## Out of scope

- General image work that isn't an ad creative — use `mkt-image-generation`.
- Creating, launching, or budgeting campaigns — use `mkt-google-ads`, `mkt-meta-ads`, `mkt-tiktok-ads`, `mkt-pinterest-ads`, or `mkt-amazon-ads`.
- Broad competitor ad research — use `mkt-meta-ads-library` or `mkt-competitor-intel`.
- Writing or rebuilding `brand-context.md` — use `mkt-brand-context`.

## Workflow

### Step 0 — Gather brand context (never skip)

**With Advybe workspace file tools (`files_list` / `files_read`):**

1. List `/files/` and check for `/files/<brand-slug>/brand-kit.json` and `brand-context.md` for the requested brand.
2. **Both exist for this brand:** read them, then ask only for campaign details (offer, goal, target ratios).
3. **Several folders contain `brand-kit.json`:** read the right brand's kit and pass `brand_kit_path="/files/<brand-slug>/brand-kit.json"` whenever calling `creative_concepts_generate` or `ad_creatives_generate`.
4. **The only `brand-kit.json` belongs to a different brand:** do not let any tool auto-apply it. Gather the new brand's details instead.
5. **Only `brand-context.md` exists:** use the positioning, audience, voice rules, banned words, and verified proof directly in your prompts and `brief`.
6. **Only `brand-kit.json` exists:** ask for audience, offer, proof points, and words to avoid, or suggest running `mkt-brand-context`.
7. **Neither exists:** ask for the website URL or brand assets. For physical products, also ask for real product photos so generation does not invent packaging.
   - With a URL, call `web fetch_branding_extract(url=...)` and read `brand.screenshot.description` to learn what the product really is. Never guess from the company name.
   - If extraction fails (`success` is false) or there is no URL, ask for a PNG/JPG logo, 2–3 hex colors, headline and body fonts, product photos, and a one-sentence product description.
   - If the user wants to skip brand setup, proceed unbranded and say so.
   - Save `/files/<brand-slug>/brand-kit.json` only after the user confirms the extracted or supplied visual tokens (schema v1 in `references/brand-extraction.md`). Never create or overwrite `brand-context.md` here; suggest running `mkt-brand-context` if the user wants a persistent narrative brand doc.

**Outside Advybe (no workspace file tools):** ask the user for their brand doc, website URL, or a quick 5-point intake: product one-liner, target audience, offer, visual colors and fonts, proof points and words to avoid. Do not mention `/files/` paths.

### Step 1 — Write ad copy variants

1. **Hook variants** — number-led, question, pain-point, benefit-first, social proof.
2. **Body variants** — problem-agitate-solve, feature-benefit, before-after.
3. **CTA variants** — matched to funnel stage (Learn More, Get Started, Shop Now, Book a Demo).

Change one variable per variant so results are attributable. Ground every claim in verified proof from the brand context; if the proof isn't there, the copy doesn't make the claim. Platform limits and copy rules: `references/google-ads-creatives.md` and `references/meta-ads-creatives.md`. Frameworks, variant grouping, and A/B pairing: `references/ad-copy-frameworks.md`.

### Step 2 — Generate concepts (optional for brainstorming)

```json
{
  "brief": "Summer hydration launch for amateur runners; offer: 20% off first order",
  "count": 4,
  "formats": ["image"],
  "brand_kit_path": "/files/acme/brand-kit.json"
}
```

Call `creative_concepts_generate` when the user wants structured concept options first (`count` `1`–`10`, default `5`; `formats` defaults to `["image"]`). Show the returned concepts and let the user pick before generating full sets. Without Advybe, present each concept as text: `title`, `angle`, `hook`, `visual_direction`, `headline`, `primary_text`, `call_to_action`.

### Step 3 — Generate creatives

**Static ads (primary path — `images_generate`):** let the image model draw the complete static creative directly. No hidden HTML bars, banners, or CTA pills are stamped onto outputs.

```json
{
  "requests": [
    {
      "id": "morning-stride",
      "prompt": "Paid social static ad for Acme Hydration. Warm sunlit patio photography of a runner pouring cold citrus electrolytes into a frosted glass bottle, preserving the exact bottle silhouette and logo from the reference. Clean editorial headline near the upper-middle third in bold grotesque type (#111111): 'Hydrate faster after every run'. Keep the top 15% and bottom 20% clear of text and key subjects so 9:16 Stories/Reels UI never overlaps them. Brand palette #0F3D3E and #F4C430. No fake CTA buttons or platform chrome.",
      "reference_images": ["<product photo file ID>", "<logo file ID>"]
    }
  ],
  "ratios": ["9:16", "4:5", "1:1"],
  "match_base": true,
  "design_id": "Morning Stride",
  "model": "gpt-image-2.6-sunburst",
  "quality": "standard",
  "n": 1
}
```

Key rules when calling `images_generate` for static ads:

- **Default social ratios:** `ratios=["9:16", "4:5", "1:1"]` produces exact `1080x1920`, `1080x1350`, and `1080x1080` assets. Omit ratios the user did not ask for.
- **Matched multi-ratio set:** pass `match_base=true` when generating 2+ ratios of one concept so `images_generate` creates the base visual (`4:5` → `1:1` → `9:16`) first and adapts the other ratios in parallel from it in one tool call.
- **Grouping with `design_id`:** pass a clean human label (such as the concept title `"Morning Stride"`) in `design_id` when sizes belong to the same design. They render as one matched-height row in chat and carry `design_id` straight into Advybe Ads Creatives when saved (while Advybe Ads assigns its own immutable Concept ID). Omit `design_id` for standalone or unrelated images.
- **Model choice:**
  - `gpt-image-2.6-sunburst` — default for branded static ads, product fidelity, and complex layouts.
  - `nano-banana-pro` — best when large, crisp typography or multi-block text is the focal point.
  - `mkt-nano-banana` / `nano-banana-2.1` — fast reference-preserving adaptations.
  - `flux-3-image` — candid single-ratio photography/UGC with no references (`match_base=false`).
- **Safe zones in the prompt:** for `9:16`, explicitly keep the top ~15% (`250px`) and bottom ~20% (`340px`) free of headlines, logos, and faces. Never ask for fake CTA buttons or app UI chrome unless the user explicitly asks for an in-image CTA — Meta and Google render native CTA buttons.
- **References:** pass raster PNG/JPG/WebP file IDs or `/files/...` paths only (product photo, logo, screenshot). Never pass SVG or JSON files.

**Video ad packs or Google Display `1.91:1` (`1200x628`):**

- For video ads, use `videos_generate` / `ugc_videos_create`, or `ad_creatives_generate(..., kind="video", placements=["9:16", "4:5", "1:1"], design_id="...")` to crop one clip cleanly across vertical, portrait, and square without hardcoded overlay bars.
- For Google Display landscape (`1.91:1`, `1200x628`) paired with `1:1`, `ad_creatives_generate(..., kind="image", placements=["1:1", "1.91:1"], design_id="...")` renders directly via the image model and fits exact `1200x628` dimensions.

| Ratio | Size | Use |
| --- | --- | --- |
| `"9:16"` | 1080x1920 | Stories and Reels; keep top 250px and bottom 340px clear |
| `"4:5"` | 1080x1350 | Feed portrait (best mobile feed real estate) |
| `"1:1"` | 1080x1080 | Feed square (also accepted for Google Display alongside 1200x1200) |
| `"1.91:1"` | 1200x628 | Google Display landscape (`ad_creatives_generate`, images only) |

**Without Advybe:** write one creative brief per ratio: dimensions, visual layout, exact copy placement, safe zones, and reference notes, ready for the user's design or image tool.

### Step 4 — Review and deliver

Inspect the generated assets against the brief before recommending launch: check product fidelity, text spelling/legibility, safe zones (`9:16` top/bottom clearance), and brand match. If one ratio looks off, regenerate just that ratio with `images_generate` using the winning ratio's `file_id` in `reference_images` and the same `design_id`.

**Delivery by surface:**

- **Advybe chat:** assets render automatically in chat; do not repeat raw image or video URLs in prose. Users can save any image or full `design_id` set to Advybe Ads Creatives with the Save to Creatives button (when Advybe Ads is installed).
- **MCP / CLI:** list each asset's ratio, `design_id`, `file_id`, and returned `url` (or `path`) so the user can view or download it.

## Quality gate

- No invented products, packaging, labels, mascots, or claims; never guess the product from the company name.
- No fake UI chrome (buttons, nav bars, form fields) unless explicitly requested; ad platforms add their own native CTA.
- Proof points only from `brand-context.md` or facts the user confirmed.
- Character limits respected for every platform and field.
- One variable per variant, with variants grouped by what they test.
- Follow the user's style direction (UGC, lifestyle, editorial, illustration, testimonial); references still carry brand consistency.

## Platform quick reference

| Platform | Format | Size | Key limits |
| --- | --- | --- | --- |
| Meta Feed | 1:1 or 4:5 | 1080x1080 / 1080x1350 | Primary text ~125 chars visible; headline ~40 chars |
| Meta Stories / Reels | 9:16 | 1080x1920 | Vertical full screen; keep top 250px and bottom 340px clear |
| Meta Carousel | 1:1 or 4:5 | 1080x1080 / 1080x1350 | 2–10 cards |
| Google RSA | Text only | — | Up to 15 headlines (30 chars), 4 descriptions (90 chars) |
| Google Display | 1.91:1 and 1:1 | 1200x628 / 1200x1200 | Short headline 30, long headline 90, description 90 chars |

## Routing table

| User need | Reference |
| --- | --- |
| Brand colors, logo, extraction, `brand-kit.json` | `references/brand-extraction.md` |
| Ad copy, headlines, hooks, variants, A/B pairs | `references/ad-copy-frameworks.md` |
| Google RSAs, Display, Performance Max assets | `references/google-ads-creatives.md` |
| Meta Feed, Stories, Reels, carousel | `references/meta-ads-creatives.md` |

When the request spans several areas (for example "make ads for this website"), run the full workflow above.

<!-- advybe-execution-layer -->
## Execution layer — ad-creative-generation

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
