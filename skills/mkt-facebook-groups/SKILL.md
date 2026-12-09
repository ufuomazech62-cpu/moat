---
name: mkt-facebook-groups
description: 'The Facebook Groups strategy skill -- Groups as Facebook''s real organic surface, deeper
  than what facebook-strategy routes to community-management. Use when someone wants to build/grow/run
  a Facebook Group, decide Group vs Page, or turn a community into leads. Groups reach 40-50% of members
  per post vs ~1.5% for Pages; Facebook deliberately favors Groups. Uses the TRIBE framework. Reads brand-profile
  + goals-and-kpis first. The agent designs the group strategy (niche, setup, content, growth, moderation,
  value-first monetization) and drafts group posts + the join-funnel content. CRUCIAL: connected social
  accounts does NOT post to Groups -- it publishes the Page + cross-channel content that funnels people
  to JOIN; in-group posting, admin, moderation, and Group analytics stay native/human, routed to community-management.
  No automation/spam or fake members; value-first, never fabricates metrics. Distinct from facebook-strategy
  (the Page play) and community-management (the engagement routine).'
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/facebook-groups
  tool-layer: advybe-native
  version: 1.0.0
---

# facebook-groups

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


The **Groups-as-organic-surface strategy** — build a niche group as a community asset (10–30× Page reach) and
grow it value-first. The agent **designs the strategy + drafts the group posts + drafts the Page/cross-channel
content that drives joins**; **the Advybe connection layer publishes the Page + cross-channel funnel content (not group
posts)**; **in-group posting, admin, and moderation are human/native → `mkt-community-management`.**

## The POV: Groups are Facebook's last organic goldmine
**Pages are dying organically** (~1.4–1.65% reach), while **Groups reach 40–50% of members per post** — a
**10–30× multiplier** (a 10k-member group reaches 4,000–5,000 vs a Page's ~137–600). With **1.8B monthly Group
users** across **10M+ groups**, Facebook **deliberately favors Groups** (the Andromeda AI reads back-and-forth
conversation as **meaningful social interaction**). The mindset is **community engineering, not broadcasting**:
a niche **Private (Visible)** group as a compounding asset, **value first, trust second, sales third.**
the Advybe connection layer can't post to Groups — it publishes the **Page + cross-channel content that funnels people to
join**, while the group itself is native.

## Read these first
1. **brand-profile** — niche/voice.
2. **goals-and-kpis** — community vs leads vs paid membership.

## The framework: TRIBE
(Depth: `references/the-tribe-framework.md`.)
- **T — Treat it as a community asset, not a broadcast:** niche, keyword-rich, **Private (Visible)**, 2–3
  membership questions + rules. The 10–30× goldmine.
- **R — Run two-way engagement daily:** varied posts, **polls**, short-form video (~3×); respond in the **first
  30–60 min** (velocity/MSI); never post-and-ghost.
- **I — Invite quality, not blasts:** email list + social (~30% acceptance / ~40% retention), non-competing
  admin partnerships, a lead magnet, ads to the join link, **genuine** cross-posting (200–500/month). *No
  bulk-poster automation or bought members (ToS/ban risk).*
- **B — Build trust before selling:** value first → trust → sales; **no selling in the first 30 days**; a warm
  niche → ~20–23% conversion / $3–15K/mo.
- **E — Extend from the Page (group stays native):** **the Advybe connection layer publishes the Page + cross-channel content
  that drives joins**; in-group posting, admin, moderation + analytics are human/native →
  `mkt-community-management` + `mkt-crisis-and-moderation`.

## The reality (verify-quarterly)
Pages dying (~1.4–1.65%) vs Groups 40–50%/post (10–30×); 1.8B monthly group users / 10M+ groups / 700M daily;
5× engagement, 2× return, 3–5× conversion (20–23% on offers, $3–15K/mo); FB deliberately favors Groups
(MSI/Andromeda, through 2027); community engineering not broadcast; setup (keyword name, Private-Visible,
description/rules, cover, tags, 2–3 membership questions, admin approval); content (two-way, daily varied,
polls, short video ~3×, first 30–60 min velocity, saves/shares, no sell first 30 days, no post-and-ghost,
sub-groups, welcome/pinned); growth (200–500/mo quality not blasts, ~1k in 2–4 months, email/social invites
30%/40%, partnerships, lead magnet, ads to join link, genuine cross-posting NOT bulk automation [ban risk]); AI
content treated equally (spam detected); monetization $3–15K/mo value-first: `references/facebook-groups-2026-
reality.md`. The setup checklist, engagement calendar, growth playbook, monetization ladder, the Page→Group
funnel + worked examples: `references/setup-growth-and-monetization.md`.

## Honest scope (never violate)
- **The agent** designs the strategy, **drafts the group posts**, and **drafts the Page/cross-channel content
  that drives joins.**
- **the Advybe connection layer does NOT post to Groups.** The **`FACEBOOK` platform is the Page** (no Group target) —
  the Advybe connection layer publishes the **Page + cross-channel content that funnels people to JOIN the group.**
- **Native/human (→ `mkt-community-management` + `mkt-crisis-and-moderation`):** in-group **posting, admin, membership
  questions, moderation, Group analytics.**
- **No bulk-poster/automation blasting** (ToS/ban risk); **no fake members/bots**; **value-first, not
  promotion-first** (no selling the first 30 days); **respond, don't post-and-ghost**; **quality growth over
  invite blasts**; **never fabricate metrics or revenue.** (Scope, distinctions + connections: `references/
  scope-and-connections.md`.)

## Distinct from its siblings (route correctly)
**facebook-groups (this)** = the Groups-as-organic-surface STRATEGY (the community asset, 10–30× reach,
value-first growth + monetization) · **facebook-strategy** = the FB Page/account play (REACH — the Page funnels
here) · **community-management** = the cross-platform engagement/moderation ROUTINE (the in-group execution
runs here) · **crisis-and-moderation** = moderation/crisis · **lead-magnets-and-funnels**/
**creator-monetization** = the funnel/monetization the group feeds.

## Where this connects
Reads first: **brand-profile**, **goals-and-kpis**. Routes execution to: **community-management** (in-group
engagement + admin), **crisis-and-moderation** (moderation), **reply-and-comment-writer** (the replies).
Funnels from/to: **facebook-strategy** (the Page that drives joins — what the Advybe connection layer publishes),
**lead-magnets-and-funnels**/**email-and-newsletter** (capture via membership questions),
**creator-monetization** (offers to the warm audience), **link-in-bio-and-traffic** (the join link),
**caption-writer**/**reels-script**/**nano-banana** (the Page + group content). Publishes via:
**scheduling-and-queue → the Advybe connection layer** — the **Page + cross-channel join-funnel content only** (the group is
native). Measures with: native **Group Insights** + **analytics-and-reporting** (acceptance, retention, engaged
members). In-group posting, admin, moderation + analytics stay native/human.

## Definition of done
A niche, keyword-rich, Private (Visible) group positioned as a community asset (with the 10–30× Page-reach case
made honestly and membership questions/rules advised); a two-way daily engagement plan (polls, short video,
first-30–60-min responses, no day-one selling, no post-and-ghost) with the in-group execution routed to
community-management + crisis-and-moderation; a quality-growth plan (email/social invites, admin partnerships, a
lead magnet, ads to the join link, genuine cross-posting — not automation/bots — at 200–500/month); a
value-first monetization ladder; the Page + cross-channel join-funnel content published via the Advybe connection layer while
in-group posting/admin/moderation/analytics stay native; no bulk-automation, no fake members, no fabricated
metrics or revenue; correctly distinguished from facebook-strategy and community-management.

<!-- advybe-execution-layer -->
## Execution layer — facebook-groups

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
