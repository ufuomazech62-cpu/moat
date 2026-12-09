---
name: mkt-instagram-growth
description: Use to grow an Instagram account — the Instagram-specific growth strategy that diagnoses
  where growth is stuck (reach, follow-conversion, retention, or shares) and orchestrates the other skills
  to fix it. Run when the user says "grow on Instagram," "Instagram growth," "get more followers/reach
  on Instagram," "my Instagram isn't growing," "Instagram strategy," or wants more reach/followers on
  IG. Reads brand-profile, social-strategy, and audience first. Built on the 2026 reality that Instagram
  is a discovery engine where watch time and sends (DM shares) drive non-follower reach. Diagnoses the
  broken stage of the growth loop and routes to the right skill (reels-script, carousel-writer, profile-optimization,
  content-calendar, hashtag-strategy, trend-jacking). Judges via native Instagram Insights — not connected
  social accounts analytics — and treats follower count as vanity.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/instagram-growth
  tool-layer: advybe-native
  version: 1.0.0
---

# Instagram Growth

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


This is the Instagram-specific **growth system** — not another content skill. It diagnoses *where*
growth is stuck and routes to the skills that fix it, on top of the 2026 reality of how Instagram
actually distributes content.

Three truths shape everything:

1. **Instagram is a discovery engine, not a follower feed.** ~94% of distribution is AI
   recommendations; most reach comes from **non-followers** via **Reels and Explore**. Reach is
   earned per post — **follower count is a vanity number.**
2. **Watch time and sends drive reach.** The top signals are watch time (the first ~3 seconds decide
   a Reel) and **sends-per-reach** (DM shares), which are **~3–5× more valuable than likes** for
   reaching new people. Strong hook + send-worthy content = travel.
3. **Each surface has its own algorithm.** Reels = discovery, Feed = followers, Stories = retention,
   Explore = discovery. Match the format to the surface's signal.

(Full model: `references/the-growth-engine.md`.)

## Step 0 — Read the foundation + the current state

Load `brand-profile.md`, `social-strategy.md`, `audience.md`. Get the **goal** (reach / follows /
leads) and the **current state** from the Advybe connection layer post analytics (views, impressions, saves, shares, likes) plus native
Insights for non-follower reach, profile visits, follows, and watch time — those are not stored
in the Advybe connection layer. Never fabricate.

## Step 1 — Diagnose the broken stage (the growth loop)

Find which stage is stuck: **Reach → Follow-conversion → Retention/Sends → Sustainability.** A growth
problem is almost always **one** specific stage — diagnose it before prescribing. See the diagnosis
table in `references/format-and-diagnosis.md`.

## Step 2 — Fix the reach engine (Reels-led)

If reach is the issue: prioritize **Reels** (the non-follower engine), nail the **3-second hook**
(watch time), and clear the **eligibility gates** — **original, no TikTok watermark**, has audio,
under the length cap, **clear niche** (the algorithm must categorize you). Use **Trial Reels** to
test with non-followers risk-free. → `mkt-reels-script`, `mkt-hook-writer`. See `references/the-growth-engine.md`.

## Step 3 — Pull the sends lever

Sends (DM shares) are the dominant discovery signal. Engineer **send-worthy** content — relatable,
useful/reference, conversation-starting — so people forward it. Track **sends-per-reach** (aim past
~1–2%). See `references/the-sends-lever.md`.

## Step 4 — Run the formats as a system

**Reels = reach · carousels = saves/authority · Stories = retention · photos = low discovery.** Map
each format to the signal its surface rewards; don't post them interchangeably. → `mkt-reels-script`,
`mkt-carousel-writer`. See `references/format-and-diagnosis.md`.

## Step 5 — Convert + retain

- **Convert** the reach: if views are high but follows are low, the **profile** is the problem →
  `mkt-profile-optimization`.
- **Retain** the warm audience: **Stories** (polls/questions/replies) + fast comment/DM replies +
  a **broadcast channel** (one-to-many DMs — the highest-attention surface for superfans) +
  community. This boosts early signals on every new post.

## Step 6 — Niche, SEO, cadence, measurement

- **Niche clarity** + **keywords** (caption/on-screen/audio) so Instagram categorizes and surfaces
  you → `mkt-hashtag-strategy` / `mkt-social-seo`.
- **Sustainable cadence** (consistency > volume) → `mkt-content-calendar`.
- **Measure** via native Insights (sends-per-reach, saves, watch time, profile visits, follower vs
  non-follower reach). Never claim the Advybe connection layer analytics; **follower count is vanity**.

## Orchestration map

instagram-growth diagnoses and routes; these execute: `mkt-reels-script` · `mkt-hook-writer` ·
`mkt-carousel-writer` · `mkt-caption-writer` · `mkt-profile-optimization` · `mkt-content-calendar` ·
`mkt-hashtag-strategy` · `mkt-trend-jacking` · `mkt-viral-reverse-engineering` · `mkt-cross-platform-repurposing` ·
`mkt-scheduling-and-queue`.

## Quality bar — self-check

- Did I **diagnose the broken stage** rather than spray generic tips?
- Did I center **Reels for reach** and **sends + watch time** as the signals?
- Did I **route to the right skills** to fix each stage?
- Did I respect the **eligibility gates** (original, no watermark, niche clarity)?
- Did I reframe **follower count as vanity** toward reach/sends/saves/profile-visits/leads?
- **Sustainable cadence**, measurement from the Advybe connection layer post analytics plus native Insights, **no fabricated metrics**, **no growth
  hacks / no guarantees**?

## Edge cases & pushback

- **"Get me 10k followers / buy followers"** → refuse fake engagement; reframe to reach/sends/leads;
  follower count is vanity.
- **"Repost my TikToks"** → watermark + originality gate throttles them; make native versions.
- **"Guarantee viral growth"** → no guarantees; a compounding system stacks the odds.
- **"Lots of views, no follows"** → it's the profile → `mkt-profile-optimization`.
- **Multi-niche / unclear lane** → tighten the niche (the algorithm must categorize you).
- **Unsustainable schedule** → match cadence to capacity → `mkt-content-calendar`.
- **"Which post performs best?"** → native Insights; no the Advybe connection layer analytics.

## Related skills

- `mkt-brand-profile`, `mkt-social-strategy`, `mkt-audience-research` — the positioning growth rests on.
- `mkt-reels-script`, `mkt-hook-writer`, `mkt-carousel-writer`, `mkt-caption-writer` — the content that earns reach.
- `mkt-profile-optimization` — converts reach to follows; `mkt-content-calendar` — sustainable cadence.
- `mkt-hashtag-strategy` / `mkt-social-seo` — the keyword/discoverability layer; `mkt-trend-jacking` — trends.
- `mkt-viral-reverse-engineering` — learn what already gets shared; `mkt-instagram-reels-publishing` +
  `mkt-scheduling-and-queue` — publish.

## References

- `references/the-growth-engine.md` — the discovery-engine model, the 3 signals, surfaces, the loop, gates, Trial Reels.
- `references/the-sends-lever.md` — sends (DM shares): the dominant discovery signal and how to earn it.
- `references/format-and-diagnosis.md` — format→surface jobs, niche/SEO/cadence, and the symptom→stage→fix table.
- `references/examples.md` — worked growth diagnoses with routing, plus honest expectations.

<!-- advybe-execution-layer -->
## Execution layer — instagram-growth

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
