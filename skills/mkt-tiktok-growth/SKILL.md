---
name: mkt-tiktok-growth
description: Use to grow a TikTok account — the TikTok-specific growth strategy that diagnoses where growth
  is stuck and orchestrates the other skills to fix it. Run when the user says "grow on TikTok," "TikTok
  growth," "get more followers/views on TikTok," "my TikTok isn't growing," "go viral on TikTok," or "TikTok
  strategy." Reads brand-profile, social-strategy, and audience first. Built on the 2026 reality that
  TikTok is an interest graph — follower count is not a ranking factor; completion rate and rewatches
  drive reach, and search/SEO is a major evergreen pillar. Diagnoses the broken stage of the test-and-expand
  loop and routes to the right skill (tiktok-script, hook-writer, profile-optimization, content-calendar,
  hashtag-strategy, trend-jacking, viral-reverse-engineering). Judges via native TikTok analytics — not
  the Advybe connection layer analytics — and treats followers as a business asset, not the reach mechanism.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/tiktok-growth
  tool-layer: advybe-native
  version: 1.0.0
---

# TikTok Growth

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


This is the TikTok-specific **growth system** — not a content skill. It diagnoses *where* growth is
stuck and routes to the skills that fix it, on top of how TikTok actually distributes content in
2026. Don't carry over Instagram assumptions; TikTok is a different machine.

Three truths shape everything:

1. **TikTok is an interest graph, not a social graph.** Follower count is **not a ranking factor** —
   every video is tested on a cold audience, and ~70–80% of the FYP is non-followers. **You don't
   grow by accumulating followers for reach.**
2. **Completion + rewatch win.** The top signal is **completion rate (aim ~70%+)**, then
   **rewatches/loops**; likes are the weakest. The first ~1 second decides everything.
3. **Search and volume are growth pillars.** TikTok is a search engine (evergreen discovery), and
   each post is a cheap **at-bat** — consistency + reading patterns beats one-off luck.

Followers are the **business** asset (LIVE/Shop/owned audience), not the reach mechanism. (Full
model: `references/the-growth-engine.md`.)

## Step 0 — Read the foundation + the current state

Load `brand-profile.md`, `social-strategy.md`, `audience.md`. Get the **goal** and the **current
state** from the Advybe connection layer post analytics (views, likes, comments, shares, saves) plus native TikTok
analytics for completion %, rewatches, traffic source, and follows-per-video — those are not stored
in the Advybe connection layer. Never fabricate.

## Step 1 — Diagnose the broken stage/phase

Find where it's stuck in the **test-and-expand loop**: Phase-1 death (hook/completion) → Phase-2
plateau (cold-audience hold) → follow-conversion → search → volume/consistency → niche → community. A
growth problem is almost always **one** stage. See the diagnosis table in
`references/features-and-diagnosis.md`.

## Step 2 — Fix completion + rewatch (the dominant signal)

If reach is the issue: rebuild the **1-second hook**, raise **completion toward ~70%+** (fast pacing,
no dead air, right length), and add a **loop/rewatch trigger**. → `mkt-tiktok-script`, `mkt-hook-writer`. See
`references/completion-search-volume.md`.

## Step 3 — Build the search lane (evergreen discovery)

Put the **primary keyword in spoken audio + on-screen text + caption** (the triple mention), write
captions like search queries, and build keyword clusters so videos get found for months independent
of the FYP. → `mkt-hashtag-strategy`/`mkt-social-seo`, `mkt-tiktok-script`.

## Step 4 — Run consistent at-bats + read patterns

A sustainable cadence (commonly ~3–5×/week, quality-gated) gives the algorithm more tests; **judge by
patterns across many videos, not one flop**; the back-catalog resurfaces. **Photo Mode carousels** are
cheap extra at-bats where the niche fits (high-ceiling, niche-dependent — not a reach hack) →
`mkt-tiktok-photo-mode`. → `mkt-content-calendar`, `mkt-viral-reverse-engineering`. See
`references/completion-search-volume.md`.

## Step 5 — Convert + retain with native features

- **Convert:** if views are high but follows are low, it's the **profile** + no reason to follow →
  `mkt-profile-optimization` + a **Series/Parts** (drives binge + follows).
- **Reach features:** **Stitch/Duet** to piggyback momentum; **pinned comment** to seed engagement.
- **Community/business:** **LIVE** (needs ~1k followers), playlists, video replies — for warm fans,
  not early reach. See `references/features-and-diagnosis.md`.

## Step 6 — Niche, cadence, measurement

- **Tighten the niche** so the interest graph can categorize and recommend you ("sides of TikTok").
- **Sustainable cadence** → `mkt-content-calendar`.
- **Measure** via native analytics (completion, rewatch, shares, traffic source, follows-per-video).
  No the Advybe connection layer analytics; **follower count isn't the goal metric.**

## Orchestration map

tiktok-growth diagnoses and routes; these execute: `mkt-tiktok-script` · `mkt-tiktok-photo-mode` ·
`mkt-hook-writer` · `mkt-caption-writer` · `mkt-profile-optimization` · `mkt-content-calendar` · `mkt-hashtag-strategy` ·
`mkt-trend-jacking` · `mkt-viral-reverse-engineering` · `mkt-cross-platform-repurposing` · `mkt-scheduling-and-queue`.

## Quality bar — self-check

- Did I **diagnose the broken stage/phase** rather than spray generic tips?
- Did I center **completion (~70%+) + rewatch** as the signals, and the **1-second hook**?
- Did I build the **search lane** and frame growth as **consistent at-bats + patterns**?
- Did I treat **followers as a business asset**, not a reach lever?
- Did I route to the right skills, with **sustainable cadence** and **native-analytics** measurement?
- **No bought followers / no #fyp / no polished-ad advice / no guarantees**, and the **flux** caveat?

## Edge cases & pushback

- **"Buy followers / I need followers for reach"** → refuse fake engagement; follower count isn't a
  ranking factor; reframe to completion/search + followers-as-business-asset.
- **"~200 views then dead"** → Phase-1 death → hook + completion → `mkt-tiktok-script`/`mkt-hook-writer`.
- **"One flop, the algorithm hates me"** → single videos are noise; consistent at-bats + read
  patterns.
- **"Guarantee me viral"** → no guarantees; stack the odds; note the 2026 algorithm flux.
- **Scattered niche** → tighten the lane so the interest graph can categorize you.
- **"Use LIVE to grow"** (small account) → LIVE needs ~1k and is community/monetization, not early
  reach.
- **"Which video performs best?"** → native TikTok analytics; no the Advybe connection layer analytics.

## Related skills

- `mkt-brand-profile`, `mkt-social-strategy`, `mkt-audience-research` — the positioning growth rests on.
- `mkt-tiktok-script`, `mkt-hook-writer`, `mkt-caption-writer` — the content that earns completion + search.
- `mkt-profile-optimization` — converts reach to follows; `mkt-content-calendar` — sustainable at-bats.
- `mkt-hashtag-strategy`/`mkt-social-seo` — the search/keyword layer; `mkt-trend-jacking` — sounds/trends.
- `mkt-viral-reverse-engineering` — read patterns across videos; `mkt-tiktok-video-publishing` /
  `mkt-tiktok-photo-mode` + `mkt-scheduling-and-queue` — publish.

## References

- `references/the-growth-engine.md` — interest graph, the 3-phase test, the signals, the loop, flux.
- `references/completion-search-volume.md` — the three pillars: completion/rewatch, search/SEO, volume + patterns.
- `references/features-and-diagnosis.md` — native features, niche, followers-as-business, symptom→stage→fix.
- `references/examples.md` — worked diagnoses with routing, plus honest expectations.

<!-- advybe-execution-layer -->
## Execution layer — tiktok-growth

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
