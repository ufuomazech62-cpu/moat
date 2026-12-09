---
name: mkt-educational-content-and-how-to
description: 'The teach-to-grow content type -- pick a genuinely useful topic, teach ONE thing completely,
  structure it as a clear lesson, keep it accurate, and route it to the right format. Use when someone
  wants to teach their audience, make a how-to / tutorial / step-by-step / explainer / myth-buster, build
  authority content, or earn saves. Uses the TEACH framework. Reads brand-profile + audience-research
  + content-pillars first. Feeds the format writers (carousel-writer, reels-script, tiktok-script, thread-writer,
  caption-writer), hook-writer, the design/image tools, and lead-magnets/social-selling-and-dm; connected
  social accounts publishes + schedules the series. Accuracy is non-negotiable: cite sources, stay within
  real expertise, YMYL care, never fabricate steps or stats; measure saves/sends, not likes. Distinct
  from carousel-writer (the format it pairs with), reels-script/tiktok-script/thread-writer (other formats),
  storytelling-and-narrative (narrative vs didactic), and content-pillars (which topics).'
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/educational-content-and-how-to
  tool-layer: advybe-native
  version: 1.0.0
---

# educational-content-and-how-to

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


The **teach-to-grow content type** — pick a useful topic, teach **one thing completely + accurately**,
structure it, and route it to the right format. The agent **teaches**; the **format writers build it**;
**the Advybe connection layer publishes + serializes.**

## The POV: teach one thing completely, accurately
Teaching is the **highest-trust, highest-save authority builder** — **saves + sends are top-weighted 2026
signals, far above likes** and **educational/how-to content is the most reliable way to earn them** (it's
reference-worthy). The win
isn't recycled generic tips — it's **one genuinely useful idea, taught completely**, as a **flashcard, not a
chapter.** And the gate that separates authority from embarrassment: **accuracy.** Teaching wrong info destroys
trust, and **YMYL** how-tos (health/finance/legal) can cause real harm. The angle works across formats — so the
agent shapes the **lesson** and hands the format mechanics to the writers. **Saves/sends are the metric, not
likes.**

## Read these first
1. **brand-profile** — expertise + voice.
2. **audience-research** — skill level + real pain points.
3. **content-pillars** — which themes.

## The framework: TEACH
(Depth: `references/the-teach-framework.md`.)
- **T — Target one teachable thing:** one process/point/next-step; flashcard not chapter; useful + within real
  expertise; if it can't be taught well in one piece, **split into a series.**
- **E — Earn trust with accuracy:** be correct; **cite sources**; stay within expertise; **YMYL → disclaimer +
  point to a pro**; never fabricate steps/stats.
- **A — Arrange the lesson:** hook/cover ("is this for me?" + payoff) → context/problem → one step/idea per unit
  → recap → specific CTA; structure step-by-step / PAS / myth-bust / data; 8–12 units, each earns its place.
- **C — Carry it to the right format:** carousel (`mkt-carousel-writer`) / tutorial video (`mkt-reels-script`/
  `mkt-tiktok-script`) / thread (`mkt-thread-writer`) / post (`mkt-caption-writer`); cover → `mkt-hook-writer`; visual →
  `mkt-design-and-templates`/image tools; CTA → `mkt-lead-magnets-and-funnels`.
- **H — Harvest saves + serialize:** saves/sends = the top authority signal; serialize a weekly series
  (`mkt-content-calendar`); evergreen → repurpose across formats (`mkt-content-recycling`).

## The reality (verify-quarterly)
Saves + sends are top-weighted 2026 signals — sends/DM shares rank highest per Mosseri, both far above likes;
educational content earns saves best (carousels ~3× the save
rate of Reels, highest engagement ~0.55% vs ~0.50%/0.41%, longest lifespan — Socialinsider/Buffer, attribute;
tutorials inherently saveable + high completion). Teach one job well ("flashcard not chapter"). Structure:
hook/cover (specific, <8–10 words) → context → one step/idea per unit → recap → specific CTA; structures
step/PAS/myth/data; 8–12 units (12–20 deep), every unit earns its place. Format spread: carousel (save king) /
tutorial video / thread / post — same lesson, route to the writer. CTAs: save / send to X / comment GUIDE (→
lead-magnets). Serialize + evergreen → repurpose; **measure saves/sends, not likes.** **Accuracy gate:** cite
sources, stay within expertise, YMYL disclaimer + extra care, never fabricate: `references/educational-content-
2026-reality.md`. The teaching structures, the format-spread table, the accuracy/YMYL checklist, the CTA
library, the the Advybe connection layer flow + worked examples: `references/structures-formats-and-accuracy.md`.

## Honest scope (never violate)
- **The agent** picks the **topic**, structures the **lesson**, writes the **teaching copy + CTA**, and
  **ensures accuracy + sourcing + YMYL care** — then **routes** the build to the **format writers**, the cover
  to `mkt-hook-writer`, the visual to `mkt-design-and-templates`/the image tools, and lead-gen CTAs to
  `mkt-lead-magnets-and-funnels`.
- **the Advybe connection layer publishes + schedules the series.** It does **NOT** verify accuracy, generate the asset, or
  teach.
- **Accuracy is non-negotiable** (wrong info destroys authority); **cite sources**; **stay within expertise**;
  **YMYL → not-professional-advice disclaimer + point to a pro**; **never fabricate steps/stats** or pad;
  **saves/sends = the metric.** (Scope, distinctions + connections: `references/scope-and-connections.md`.)

## Distinct from its siblings (route correctly)
**educational-content-and-how-to (this)** = the teaching ANGLE/substance (what to teach + how to structure a
lesson, across formats) · **carousel-writer** = the carousel FORMAT (they pair — this decides the lesson,
carousel-writer builds the slides) · **reels-script**/**tiktok-script** = the video format · **thread-writer**
= the thread format · **storytelling-and-narrative** = narrative craft (story vs didactic) · **content-pillars**
= which topics · **hook-writer** = the cover/open (pairs) · **data-and-original-research** = producing original
data · **lead-magnets-and-funnels**/**social-selling-and-dm** = the comment-to-DM CTA.

## Where this connects
Reads first: **brand-profile** + **audience-research** + **content-pillars.** Feeds: the **format writers** (the
lesson → the carousel/video/thread/post), **hook-writer** (the cover), **content-calendar** (the series),
**design-and-templates**/**image-prompt** (the visuals). Pairs with: **data-and-original-research** (teach with
original data), **social-seo**/**ai-search-optimization** (how-to is highly indexable + citable in search/AI
answers), **lead-magnets-and-funnels** (the comment-GUIDE CTA). Publishes via: the format writer's output →
**scheduling-and-queue → the Advybe connection layer**. Measure with: native + **analytics-and-reporting** on **saves/sends/
completion** (never fabricated). Accuracy stays with the human/expert.

## Definition of done
A lesson that teaches one genuinely useful thing completely (flashcard not chapter), within the brand's real
expertise, structured as hook/cover (is-this-for-me + a specific payoff) → context → one step or idea per unit
→ recap → a specific CTA (save / send to X / comment GUIDE), using the right structure (step-by-step / PAS /
myth-bust / data) at 8–12 units where every unit earns its place; accurate and sourced, within genuine
expertise, with a not-professional-advice disclaimer + a pointer to a qualified pro for any YMYL topic and
nothing fabricated; carried to the right format via the format writer, the cover to hook-writer and visuals to
the design tools; serialized into a series in the content-calendar and published via the Advybe connection layer; measured on
saves/sends, not likes; correctly distinguished from carousel-writer, the other format writers, and
storytelling-and-narrative.

<!-- advybe-execution-layer -->
## Execution layer — educational-content-and-how-to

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
