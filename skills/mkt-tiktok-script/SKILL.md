---
name: mkt-tiktok-script
description: Use to write a TikTok script — a native, sound-aware short-video script optimized for TikTok's
  discovery engine (the FYP), built around a brutal 1-second hook, watch-time, and rewatches. Run when
  the user says "TikTok script," "TikTok video," "script for TikTok," "make a TikTok," "storytime," "TikTok
  hook," or wants short-form video for TikTok specifically. Reads brand-profile and voice first; rides
  a trending sound/format where it genuinely fits (live trend research goes to trend-jacking); structures
  for completion + rewatch; optimizes for TikTok search; outputs a production doc (shot - on-screen text
  - spoken - sound - timing) plus a Veo prompt pack for faceless/b-roll shots (native filming often beats
  AI on TikTok). For Instagram Reels use reels-script; for YouTube Shorts use youtube-shorts; for the
  platform-agnostic scripting craft use short-form-video-script; hands caption to caption-writer and scheduling
  to scheduling-and-queue.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/tiktok-script
  tool-layer: advybe-native
  version: 1.0.0
---

# TikTok Script

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


TikTok is the purest **discovery engine** in social: the For You Page decides reach from how people
respond to the video, not from your follower count — so every TikTok has to earn its reach from
scratch. That makes the rules specific, and different from Reels:

1. **The hook is brutal — ~1 second.** Stop the scroll instantly on three channels (verbal +
   on-screen text + visual) or the video is invisible.
2. **Watch-time and rewatches are everything.** Design for completion and a loop, not just a hook.
3. **Make TikToks, not ads.** Native, authentic, slightly-raw content beats polished/ad-like
   content. This is the biggest brand mistake on TikTok — and the pushback this skill makes.
4. **Sound and trends are part of discovery** — ride them where they fit, never forced.
5. **TikTok is also a search engine** — keywords (spoken + on-screen + caption) get you found.

(Full mechanics in `references/tiktok-mechanics.md`.)

## Step 0 — Read the foundation first

Load `brand-profile.md` and `voice.md`. Voice carries into the spoken script and the caption. Carry
guardrails and compliance rules.

## Step 1 — Lock the concept, goal, and format

- **One idea** — a TikTok does one thing.
- **Goal** — reach, saves, follows, or comments (shapes the close/CTA).
- **Format** — talking head, storytime, POV, tutorial, listicle, green-screen, Stitch/Duet, or
  faceless voiceover. Match it to the message *and* who's making it. See `references/formats-and-sound.md`.

## Step 2 — Decide the sound

Ride a **trending sound** only where it genuinely fits; otherwise use **original audio** (most
brand/founder content) or a commercial-safe music bed. A forced trend hurts. For live trend research
and timing, hand off to `mkt-trend-jacking`. See `references/formats-and-sound.md`.

## Step 3 — Write the 1-second hook

Use `mkt-hook-writer`. Fire the hook on all three channels at once in the first ~1–3 seconds — no intro,
no logo, no "hey guys." It must be true (no clickbait the video won't pay off). See
`references/hooks-and-retention.md`.

## Step 4 — Structure for watch-time and the loop

Front-load value, keep an open loop, cut all dead air, and design a **loop or rewatch trigger** so
the ending feeds the start (rewatches are one of the strongest FYP signals). Re-hook mid-video for
longer scripts. See `references/hooks-and-retention.md`.

## Step 5 — Write the production doc

Output a shootable doc — a row per beat with **shot · on-screen text · spoken · sound · timing** —
so it can be filmed or generated as-is, not a vague paragraph.

## Step 6 — TikTok SEO + caption + hashtags

Place target **keywords in the spoken script, on-screen text, and caption** (TikTok reads all
three). Use keyword + niche hashtags, not generic high-volume ones. Hand the caption to
`mkt-caption-writer`.

## Step 7 — Production: film-first, or the Veo pack

Default to **native filming** for faces/voices (it out-trusts AI on TikTok). For **faceless niches,
b-roll, or unfilmable concepts**, use the bundled Veo prompt pack
(`references/veo-prompt-pack.md`; API layer in `skills/_shared/references/veo.md`) — generated
"native/handheld," not glossy. **AI-disclosure** is auto on TikTok via the Advybe connection layer.

## Step 8 — Hand off

- **Caption →** `mkt-caption-writer`.
- **Schedule →** `mkt-scheduling-and-queue` (upload the video to the Advybe connection layer Media, then schedule).

## Quality bar — self-check

- Does the **hook land in ~1 second** on all three channels, with no intro tax?
- Is it built for **watch-time** (fast, no dead air) with a **loop/rewatch trigger**?
- Is the **sound** chosen intentionally and does it actually fit?
- Is it **native, not ad-like**?
- Are **TikTok-search keywords** in spoken + on-screen + caption?
- Is the output a **shootable production doc**?
- On-voice; truthful hook; AI-disclosure where generated?

## Edge cases & pushback

- **"Make it a polished ad with our tagline"** → push back: ad-style underperforms on TikTok;
  deliver a native version that still hits the goal.
- **"Put the trending dance sound on our B2B explainer"** → don't force a mismatched trend; pick a
  sound/format that fits, or original audio.
- **"Generate it with AI instead of filming"** → fine for faceless/b-roll, but flag that filming
  often wins on TikTok; recommend honestly.
- **Thin concept** → shape the one idea; don't pad to fill time.
- **Repurposing a Reel** → re-fit for TikTok (native tone, sound, search keywords), don't cross-post
  the watermarked identical file — see `mkt-cross-platform-repurposing`.
- **Regulated/sensitive** → carry guardrails; only verifiable claims; required disclaimers.

## Related skills

- `mkt-brand-profile`, `mkt-voice-builder` — voice + guardrails.
- `mkt-short-form-video-script` — the master scripting craft this specializes for TikTok.
- `mkt-hook-writer` — the 1-second hook.
- `mkt-trend-jacking` — live trend/sound research and timing.
- `mkt-reels-script` — Instagram Reels; `mkt-youtube-shorts` — Shorts; `mkt-cross-platform-repurposing`
  — adapt across them.
- `mkt-caption-writer` — the caption; `mkt-scheduling-and-queue` — schedule the post.
- `skills/_shared/references/veo.md` — the Veo API/connection layer.

## References

- `references/tiktok-mechanics.md` — the FYP discovery engine, signals, native rule, TikTok SEO, length.
- `references/hooks-and-retention.md` — the 1-second hook, watch-time tactics, loop/rewatch design.
- `references/formats-and-sound.md` — TikTok formats + sound/trend strategy and the fit test.
- `references/veo-prompt-pack.md` — AI-video pack for faceless/b-roll, with the native-beats-AI caveat.
- `references/examples.md` — worked production docs, with loops + SEO, vs a polished-ad version.

<!-- advybe-execution-layer -->
## Execution layer — tiktok-script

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
