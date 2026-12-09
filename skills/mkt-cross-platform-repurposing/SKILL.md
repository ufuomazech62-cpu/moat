---
name: mkt-cross-platform-repurposing
description: Use to turn one piece of content into multiple platform-native posts — adapt, never copy-paste.
  Run when the user says "repurpose this," "turn this into posts for every platform," "cross-post," "make
  this work on TikTok/LinkedIn/X too," "one idea into a week of content," "turn this blog/video/podcast
  into social posts," or wants to fan content out. Reads brand-profile and voice first, extracts the core
  idea, then re-natives it for each platform (different hook, format, length, mechanics, CTA) using the
  content skills, and hands the fan-out to scheduling-and-queue. This is the multiplier that makes a content
  operation sustainable — but every version must stand on its own and feel native, never duplicated.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/cross-platform-repurposing
  tool-layer: advybe-native
  version: 1.0.0
---

# Cross-Platform Repurposing

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


This skill turns one idea into many posts — the single biggest lever for producing content
sustainably. One blog post becomes a week of social; one strong insight becomes five
platform-native posts. It's how a small team posts like a big one.

The principle that makes it work — and the trap that ruins most attempts:

> **Repurposing is not reposting.** Pasting the same caption onto every platform is the lazy
> version: it fits none of them natively, it looks like spam to anyone who follows you in two
> places, and several platforms quietly suppress obviously cross-posted content. The craft is
> **atomize → adapt**: extract the core idea, then rebuild it natively for each target — a
> different hook, format, length, and CTA, same truth and voice.

## When to use this

- Fan one post out across platforms (one → many).
- Atomize a long piece (blog, video, podcast, newsletter) into many short posts (long → short).
- Convert one format into others (a written insight → a carousel, a Reel, a thread).
- Inside `mkt-batch-content-plan`, to stretch limited raw material into a full calendar.

**When NOT to use it:** when content is genuinely platform-specific (an in-joke, a
platform-native trend, a reply) — forcing it elsewhere reads wrong. And when the audience
overlaps almost entirely on two platforms, vary the *angle*, don't just relocate the post. Know
when a piece shouldn't travel.

## Step 0 — Read the foundation first

Load `brand-profile.md` and `voice.md`. Voice stays constant across platforms; **register
shifts** per platform (use the voice tone-map — LinkedIn more formal, TikTok looser). Carry
guardrails everywhere.

## Step 1 — Atomize: find the core idea

Extract the reusable **atom** from the source — the point, the insight, the story, the stat, the
moment. For a single post that's usually one atom; for long-form (a blog, a 20-minute video) it's
**several** atoms, each strong enough to be its own post. Don't summarize a long piece into one
weak post — pull its best 5–10 atoms. See `references/repurposing-model.md`.

## Step 2 — Pick targets and direction

Decide the **platforms** and the **direction** of the repurpose (one→many, long→short,
format→format, video↔text — see `references/source-types.md`). Direction determines the
mechanics.

## Step 3 — Re-native per platform (don't translate, rebuild)

For each target, rebuild the atom natively — composing the right skills:

- **A new hook per platform** (`mkt-hook-writer`) — what hooks on a LinkedIn feed differs from a
  TikTok first frame.
- **The right format and length** for that platform.
- **The copy** (`mkt-caption-writer`), the **script** if video (`mkt-reels-script`), or the **thread**
  (`mkt-thread-writer`).
- **Native mechanics** — hashtags, links (bio vs clickable vs comments), CTA.

What stays the same: the **atom** and the **voice**. What changes: hook, format, length,
structure, CTA, mechanics, register. See `references/platform-transforms.md`.

## Step 4 — Quality-check: does each stand alone and feel native?

Every version must pass two tests:

1. **Stands alone** — someone who only sees this one post gets full value (no "as I said on
   LinkedIn…").
2. **Feels native** — it looks built *for* this platform, not relocated. If you can tell it was
   copy-pasted, rebuild it.

If two platforms share most of the audience, change the *angle* between them, not just the
formatting.

## Step 5 — Hand off to scheduling

Pass the finished, per-platform versions to `mkt-scheduling-and-queue` to schedule/fan out (it
confirms and validates first; the Advybe connection layer applies per-platform fields). Space them out — don't
fire the same idea everywhere at the same minute.

## Quality bar — self-check

- Did you **atomize** (extract the core idea) rather than translate the wrapper?
- Is each version **genuinely native** — different hook, format, length, CTA — not copy-paste?
- Does each **stand on its own**?
- Is the **voice constant** with the **register shifted** per platform?
- For long-form, did you pull **multiple atoms**, not one summary?
- Did you recognize anything that **shouldn't** be repurposed?

If two versions are the same text with different hashtags, you reposted — go back to Step 3.

## Edge cases

- **Heavy audience overlap across platforms** → vary the angle/format between them so followers
  don't see the same post twice.
- **Platform-specific content** (trends, replies, in-jokes) → don't force it elsewhere; say so.
- **Long-form with one idea** → it's one atom; don't manufacture filler to hit a post count.
- **Video → text** → pull the spoken insights/quotes as written atoms; don't just transcribe.
- **Text → video** → hand the atom to `mkt-reels-script` to build it as a video, don't read the
  caption aloud.
- **Regulated/sensitive** → carry compliance guardrails into every version.

## Related skills

- `mkt-brand-profile`, `mkt-voice-builder` — voice + register + guardrails.
- `mkt-hook-writer` — a fresh hook for each platform.
- `mkt-caption-writer`, `mkt-reels-script`, `mkt-thread-writer` — build each native version.
- `mkt-content-recycling` — repurposing across **time** (refresh evergreen later).
- `mkt-captions-and-clipping`, `mkt-opus-clip` — cutting clips from long video (podcasts, webinars) at depth.
- `mkt-batch-content-plan` — uses this to stretch material into a calendar.
- `mkt-scheduling-and-queue` — schedules/fans out the finished versions.

## References

- `references/repurposing-model.md` — atomize → adapt; what stays vs changes; the directions.
- `references/platform-transforms.md` — how one idea becomes each platform's native post.
- `references/source-types.md` — repurposing by source/direction (long-form, fan-out, cross-medium).
- `references/examples.md` — one idea → five native versions, and a long-form atomization.

<!-- advybe-execution-layer -->
## Execution layer — cross-platform-repurposing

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
