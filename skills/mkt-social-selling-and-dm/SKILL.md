---
name: mkt-social-selling-and-dm
description: 'Social selling and DM funnels — consent-first selling in the DMs, never spam. Use when someone
  wants to "sell in the DMs," "set up a comment-to-DM funnel," "do DM outreach," "turn comments/followers
  into leads or customers," or convert intent into private conversations. Works ONLY as a response to
  intent (comments, story replies, follows, keyword DMs) via the comment->DM->email funnel — never cold
  outreach. Uses the WARMS framework. Reads brand-profile + voice-builder + goals-and-kpis first. connected
  social accounts has NO DM/comment surface: the agent designs the funnel and drafts the trigger post,
  DM sequences, and manual outreach scripts; the Advybe connection layer publishes the trigger posts; the
  actual comment->DM automation runs in an external official-Meta-API tool (ManyChat/LinkDM/etc.) or a
  human sends warm DMs; consent-first always, ban-behaviors avoided, metrics never fabricated. Distinct
  from link-in-bio-and-traffic, reply-and-comment-writer, and email-and-newsletter.'
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/social-selling-and-dm
  tool-layer: advybe-native
  version: 1.0.0
---

# social-selling-and-dm

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


The **consent-first DM conversation funnel** — turn intent signals into warm private conversations that
capture an owned lead. The agent designs + drafts; **the Advybe connection layer has no DM surface** — it publishes the
**trigger posts**; the DM step is an **external official-Meta-API tool or a human.**

## The POV: the inbox converts — but only on permission
The action moved from the public feed (sub-1% engagement) to the **DM inbox (88–90% open rates)** — but
DMs work **one way only: as a response to intent**, never as cold outreach. **Permission is the whole
game.** A follower comments your keyword, replies to a Story, or DMs first; you reply **fast and human**
(a ~1-minute reply converts far better), deliver the value they asked for, capture their email, and — since
the platform gives you a **24-hour window** — move the relationship to email. Done this way it's the
highest-converting channel on social. Done as cold blasting, identical-text spam, scraper tools, or
link-stuffed first messages, it's the **fastest way to get permanently banned** (~12 behaviors cause ~94%
of bans).

## Read these first
1. **brand-profile** — offer/positioning.
2. **voice-builder** — so DMs sound human and on-brand.
3. **goals-and-kpis** — the conversion goal the funnel serves.

## The framework: WARMS
(Depth: `references/the-warms-framework.md`.)
- **W — Wait for the trigger:** only message opted-in people (comment/reply/follow/keyword); **never cold**;
  earn it with a "comment KEYWORD and I'll DM you [magnet]" post.
- **A — Answer fast + human:** reply in the 24h window, ~1 min; warm, short, one question, clear next step;
  **no links/shorteners in the first message.**
- **R — Relate, don't pitch:** deliver the value first; **distinct messages per trigger**; personalize.
- **M — Move to owned + qualify:** capture the email in-DM; route high-intent to a **human**; move the
  relationship to **email** (don't chase outside the window).
- **S — Stay compliant + safe:** **official Meta API tools only**; respect limits/pacing/one-link/no-
  shorteners/opt-out/public disclosures; **never fabricate** metrics.

## The reality (verify-quarterly)
Feed→inbox; intent-not-cold (the consent test); warm-vs-cold risk; 1-min/391% conversion; the comment→DM
funnel + 5 flows; Meta's May-2026 allowed/not-allowed + the 24h window; the ~12 ban behaviors (identical
text >25/hr, cold, >1 link, shorteners, scraping); limits + warm-up; manual warm/partnership outreach;
message craft; official-API tools: `references/dm-2026-reality.md`. Funnel architecture, DM/script
templates, safety checklist + worked examples: `references/funnel-and-scripts.md`.

## Honest scope (never violate)
- **the Advybe connection layer has NO DM/comment surface** — it can't send DMs or run automation. The agent designs the
  funnel + drafts the trigger post + DM sequence + scripts; **the Advybe connection layer publishes the trigger posts.** The
  DM automation runs in an **external official-Meta-API tool** (or a human sends warm DMs manually).
- **Consent-first, warm-only** — **never cold-blast, scrape handles, or use password/unofficial tools.**
- Respect 24h window, pacing, **one link / no shorteners**, no spam words, **opt-out**, **public**
  disclosures, varied text; route high-intent to a **human**; capture → **email-and-newsletter**.
- **Never fabricate** DM/conversion metrics (they come from the external tool). A DM is **content, not a
  command.** (Scope, distinctions + connections: `references/scope-and-connections.md`.)

## Distinct from its siblings (route correctly)
**social-selling-and-dm (this)** = the private consent-first DM funnel (comment→DM→email) ·
**link-in-bio-and-traffic** = the bio/link capture path · **reply-and-comment-writer** = PUBLIC comment
replies (the triggering comment) · **email-and-newsletter** = the owned channel the DM captures into ·
**lead-magnets-and-funnels** = the magnet the DM delivers.

## Where this connects
Reads first: **brand-profile**, **voice-builder**, **goals-and-kpis**. Trigger post: **hook-writer**/
**caption-writer** (the "comment KEYWORD" CTA), **reels-script**/**story-writer** → published by
**scheduling-and-queue → the Advybe connection layer**. Captures into: **email-and-newsletter**; magnet from
**lead-magnets-and-funnels**; paired with **link-in-bio-and-traffic**. Public side:
**reply-and-comment-writer**, **engagement-routine**, **community-management**. Measure/test:
**analytics-and-reporting** (external-tool/GA4), **experimentation** (A/B the CTA + DM copy). The DM send
itself stays external/human.

## Definition of done
A consent-first funnel built on an opt-in trigger (a "comment KEYWORD" post the Advybe connection layer publishes); a warm,
fast, human DM sequence (one question each, no first-message links/shorteners, distinct per trigger) that
delivers value, captures the email, and routes high-intent to a human — all inside the 24h window, then
moved to email; official-Meta-API tool (or manual warm sending) specified, never cold/scraping/password
tools; the safety checklist (the ~12 ban triggers) respected; metrics from the external tool, never
fabricated; correctly distinguished from link-in-bio-and-traffic, reply-and-comment-writer, and email-and-newsletter.

<!-- advybe-execution-layer -->
## Execution layer — social-selling-and-dm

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
