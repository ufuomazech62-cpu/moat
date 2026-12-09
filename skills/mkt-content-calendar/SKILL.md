---
name: mkt-content-calendar
description: Use to build a content calendar — a sustainable, repeatable posting rhythm and recurring
  structure (which pillars/formats post on which days, on which platforms), derived from strategy and
  pillars. Run when the user says "content calendar," "editorial calendar," "social media calendar," "posting
  schedule," "content plan" (ongoing), "what should I post each week," "build me a posting routine/cadence,"
  or wants a repeatable system rather than one period's posts. Reads social-strategy, content-pillars,
  and brand-profile first; sizes cadence to real capacity; builds a recurring skeleton of buckets and
  named series with room reserved for reactive/trend content; sets the planning rhythm (batch, buffer,
  review). Hands a period's briefs to batch-content-plan, content to the writing skills, and scheduling
  to scheduling-and-queue. For filling one specific week/month with actual posts use batch-content-plan;
  for higher-level channel/goal choices use social-strategy.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/content-calendar
  tool-layer: advybe-native
  version: 1.0.0
---

# Content Calendar

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


A content calendar isn't a blank grid you fill by heroics — it's a **sustainable operating rhythm**:
a recurring structure that generates posts so you're never staring at an empty page, at a cadence
you can actually hold. Two ideas drive everything here:

1. **Cadence equals capacity.** The number-one reason calendars fail is overcommitting. A
   sustainable floor you keep for a year beats an ambitious plan abandoned in February.
2. **A recurring skeleton beats a blank page.** Define repeatable *buckets* (pillar × format × slot)
   and a couple of named series — then each cycle is fill-in-the-blanks, not invent-from-scratch.

**This skill owns the recurring system.** Filling a specific week/month with actual posts is
`mkt-batch-content-plan`; the higher-level channel/goal choices are `mkt-social-strategy`. This sits
between them: strategy + pillars → the repeatable rhythm → (per cycle) batch-content-plan →
content skills → scheduler.

## Step 0 — Read the foundation first

Load `social-strategy.md`, `content-pillars.md`, and `brand-profile.md`. If pillars don't exist,
route to `mkt-content-pillars` or derive lightweight provisional ones — the calendar must map to themes,
not float free.

## Step 1 — Size the cadence to real capacity

Estimate honest capacity (time, people, budget, the bad-week floor) and set a **sustainable cadence
per platform** — different per platform, not one number everywhere. Pick one or two primary
platforms to do well. Use repurposing to cover more without proportionally more work. See
`references/cadence-and-capacity.md`.

## Step 2 — Build the recurring skeleton

Map **buckets** — pillar × format × slot/day/platform — so each slot is a standing instruction, not
a fixed post. Distribute across pillars (signature pillar gets prime slots) and vary formats by
design. See `references/calendar-structure.md`.

## Step 3 — Design one or two recurring series

Add a named franchise in a fixed slot ("Teardown Tuesday," "Build Log") for anticipation, less
decision fatigue, and recognition. One or two — not every slot.

## Step 4 — Anchor dates + reserve reactive room

Layer time-bound anchors (launches, relevant events) onto the skeleton, and **reserve ~20–30% for
reactive/timely content** with one or two open slots a week (hand live trend research to
`mkt-trend-jacking`). Structure for consistency; reactive room for relevance.

## Step 5 — Set the operating rhythm

Define the workflow that sustains it: a **planning ritual** (monthly shape, weekly fill, daily
engage), **batch creation**, and a **buffer/queue** so a bad week doesn't break the streak. Assign
roles if a team. See `references/operating-rhythm.md`.

## Step 6 — Deliver + hand off

Output the **cadence + recurring skeleton + series + planned/reactive split + anchors**, plus a
filled **sample week** to make it concrete. Then:

- **Fill a specific period →** `mkt-batch-content-plan`.
- **Write each piece →** the content skills; **adapt across platforms →** `mkt-cross-platform-repurposing`.
- **Schedule →** `mkt-scheduling-and-queue` (into the buffer).

## Quality bar — self-check

- Is the **cadence sized to capacity** (the floor, not the ceiling), and **per-platform**?
- Is there a **recurring skeleton** of buckets (pillar × format × slot), not a one-off list?
- Are there **one or two named series**?
- Is **reactive room reserved** (~20–30%) alongside sensible anchors?
- Is there a **planning rhythm + buffer**, not just a grid?
- Are **hand-offs** to batch-content-plan / content skills / scheduler clear?
- Is multi-platform made feasible by **repurposing**, with **no analytics claims**?

## Edge cases & pushback

- **Overcommitting** ("5×/day on 6 platforms solo") → right-size hard to a sustainable floor;
  explain why; use repurposing.
- **Too rigid** ("lock 90 days, no gaps") → reserve reactive slots; a fully-locked calendar can't
  ride trends.
- **"Just give me 20 post ideas"** → that's `mkt-batch-content-plan`; offer the recurring skeleton here.
- **"Build it around our best times/top performers"** → the Advybe connection layer post analytics are lifetime
  counts, not a best-time model. Route top performers to `mkt-analytics-and-reporting`; don't claim data-driven timing.
- **No pillars/strategy yet** → route to `mkt-content-pillars` / `mkt-social-strategy` or derive provisional
  pillars; don't float free.
- **Keeps abandoning schedules** → fix the *rhythm* (sustainable floor + buffer + ritual), not just
  the grid.

## Related skills

- `mkt-social-strategy` — the channel/goal choices above this.
- `mkt-content-pillars` — the themes the skeleton maps to; `mkt-brand-profile`, `mkt-voice-builder`.
- `mkt-batch-content-plan` — fills a specific period with briefs (the per-cycle execution).
- `mkt-cross-platform-repurposing` — makes multi-platform sustainable.
- content skills (`mkt-caption-writer`, `mkt-reels-script`, `mkt-tiktok-script`, `mkt-carousel-writer`,
  `mkt-thread-writer`, `mkt-linkedin-post-writer`) — write each slot.
- `mkt-trend-jacking` — the reactive slots; `mkt-scheduling-and-queue` — ship into the buffer.

## References

- `references/cadence-and-capacity.md` — sizing cadence to capacity; per-platform norms; repurposing; buffer.
- `references/calendar-structure.md` — buckets, pillar × format × slot, series, planned/reactive, anchors.
- `references/operating-rhythm.md` — the planning ritual, batching, buffer, honest review, hand-offs.
- `references/examples.md` — worked calendars (solo + team) with sample weeks, vs an over-ambitious one.

<!-- advybe-execution-layer -->
## Execution layer — content-calendar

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
