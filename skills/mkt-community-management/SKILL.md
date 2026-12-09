---
name: mkt-community-management
description: 'Use to build a genuine community — turning an audience into people who interact with each
  other, not just with the brand. Run when the user asks how to build community, foster belonging/loyalty,
  create superfans, start a group/Discord channel, get members talking to each other, or move beyond chasing
  followers/virality. Reads brand-profile/social-strategy/audience-research. Community outperforms virality,
  measured by relationship depth/retention, not follower count. Covers the audience-to-community distinction
  (member-to-member interaction), choosing the space (in-feed -> semi-owned -> owned groups/Discord),
  recurring rituals, building belonging, and nurturing superfans into advocates. KPIs read natively, never
  fabricated. Advisory: the Advybe connection layer schedules the content but does NOT run Discord/Slack
  or show analytics — the human runs the community, the agent drafts. Never fake community; get consent
  before spotlighting. Pairs with reply-and-comment-writer and crisis-and-moderation.'
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/community-management
  tool-layer: advybe-native
  version: 1.0.0
---

# Community Management

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


Turn an **audience into a community** — the strategy layer of the engagement cluster. The tactical
skills handle the brand talking *to* people (`mkt-reply-and-comment-writer` = craft, `mkt-engagement-routine` =
cadence, `mkt-crisis-and-moderation` = when it goes wrong). This skill builds the space where members talk
*to each other.*

The 2026 shift is **broadcasting → belonging**: community **outperforms virality**, it's
**algorithm-proof** (closed spaces aren't suppressed by feed changes), and it's measured by
**relationship depth, not follower count.** A real community is a moat; an audience is rented.

## Step 0 — Read the context

Load `brand-profile.md`, `social-strategy.md`, `audience-research.md`: who these people are, what they
care about, and where they already gather.

## Step 1 — Diagnose: audience or community?

**The marker is member-to-member.** Diagnostic: is your comment section all *brand replies*, or are
**members talking to each other**? The goal is a **self-sustaining** space where members help each
other. Then define the **purpose** — the clear reason this community exists (no purpose → it plateaus).
See `references/audience-to-community.md`.

## Step 2 — Choose the space (by audience + purpose, not hype)

Pick along the spectrum — **in-feed comment culture → semi-owned (broadcast channels/DMs) → owned
(groups/Discord/Substack/newsletter)** — by **where the audience already is** and **whether there's a
clear promise to join.** Don't launch a Discord because a competitor did. **Max out in-feed first**;
graduate the engaged into an owned space you can **commit to** (it needs moderation from day one →
`mkt-crisis-and-moderation`). See `references/where-community-lives.md`.

## Step 3 — Build belonging with rituals

Run the **seven moves** (initiate conversations, exclusive spaces, shared identity/inside language,
respond personally, feature members, surprise-and-delight, **facilitate member-to-member connections**)
on a backbone of **recurring rituals** (weekly thread, AMA, challenge, member spotlight, resource drop)
— **consistency over scattered activity.** Schedule the ritual content via `mkt-scheduling-and-queue`. See
`references/building-belonging.md`.

## Step 4 — Nurture superfans

Find the devoted core, **nurture them** (recognition, access, status/roles, collaboration), and
**elevate them into advocates** (lurker → regular → advocate). A small core beats broad reach. See
`references/superfans-and-honest-scope.md`.

## Measure community, not vanity

**Active members, returning members/retention, member-to-member interaction, response time, advocacy** —
**not follower count.** Read **natively** (no the Advybe connection layer analytics); **never fabricate a number.**
Community is a **long game** — judged over months.

## Honest scope (always)

- **the Advybe connection layer schedules the community content** (rituals, prompts, spotlights, announcements) via
  `mkt-scheduling-and-queue` — that's its real role. It does **not** run Discord/Slack/groups, manage a
  broadcast channel or inbox, identify superfans from data, or show analytics. **The human runs the
  space in-platform; the agent advises + drafts/schedules.**
- **No fake community** — no bought members, pods, or astroturfing (fake, detected, trust-destroying).
- **Consent & privacy** — get permission before spotlighting a member; don't expose member data.
- **Sustainable** — don't open a space you can't keep tending (boundaries → `mkt-engagement-routine`).

## Quality bar — self-check

- Did I diagnose **audience vs community** (member-to-member marker) and define a **purpose**?
- Did I choose the space by **audience + purpose, not hype**, and max out in-feed before an owned space?
- Did I design **recurring rituals** + belonging moves that get **members connecting with each other**?
- Did I plan to **nurture superfans into advocates**, and measure by **community signals (not vanity,
  not fabricated)**?
- Did I keep it **advisory + genuine** (the Advybe connection layer schedules content; human runs the space; no fake
  community; consent)?

## Edge cases & pushback

- **"Big following = community?"** → no; the marker is member-to-member, self-sustaining interaction.
- **"Competitor has a Discord, should we?"** → purpose gate + where the audience is; commitment/moderation.
- **"How do I measure it?"** → community signals read natively; no vanity, no fabricated numbers.
- **"Buy members / run a pod to look active"** → refuse; genuine belonging only; consent for spotlights.
- **"Run our Discord / find my top members via the Advybe connection layer"** → the Advybe connection layer schedules content, doesn't run
  spaces/inbox or show analytics; human runs it, agent drafts.

## Related

- `mkt-reply-and-comment-writer` — the personal replies that build belonging; `mkt-engagement-routine` — the cadence + boundaries.
- `mkt-crisis-and-moderation` — protecting/moderating the community; `mkt-content-pillars` — a "community" pillar.
- `mkt-scheduling-and-queue` — schedule the ritual/spotlight content; `mkt-profile-optimization` — the community's front door.
- `mkt-audience-research`, `mkt-social-strategy`, `mkt-brand-profile` — who the community is for and why.

## References

- `references/audience-to-community.md` — the core distinction, why it matters, purpose, and community KPIs.
- `references/where-community-lives.md` — the in-feed → semi-owned → owned spectrum and choosing by audience + purpose.
- `references/building-belonging.md` — the seven moves, the rituals engine, UGC/live, and how the Advybe connection layer helps.
- `references/superfans-and-honest-scope.md` — finding/nurturing/elevating superfans, and the genuine-only honest scope.

<!-- advybe-execution-layer -->
## Execution layer — community-management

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
