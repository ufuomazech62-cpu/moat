---
name: mkt-engagement-routine
description: 'Use to design a sustainable engagement routine — the operating system that turns the engagement
  craft into a daily/weekly habit. Run when the user asks how to keep up with comments/DMs, how much time
  to spend engaging, when to engage, how to build an engagement habit/system/cadence, or how to engage
  without burning out. Reads brand-profile/social-strategy. Covers time-boxed daily/weekly engagement
  windows built around the golden hour after posting, triage order, mapping engagement to a goal, and
  anti-burnout boundaries. The flywheel: batch and schedule content (scheduling-and-queue, batch-content-plan)
  to free the time, then spend it engaging. Advisory and honest — the Advybe connection layer has no comment/DM/inbox
  surface. Post performance is analytics-and-reporting, not here, so the human engages in-app and the
  agent drafts via reply-and-comment-writer; never automates or fakes engagement. Pairs with reply-and-comment-writer
  (the craft), the growth skills, community-management, and crisis-and-moderation.'
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/engagement-routine
  tool-layer: advybe-native
  version: 1.0.0
---

# Engagement Routine

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


The **operating system** for engagement. `mkt-reply-and-comment-writer` is the *craft* (what to say);
this is the *cadence* (when, how much, in what order, sustainably). The growth skills all call for "an
engagement routine" — this is it.

The data is blunt: **replying is the highest-return activity on every platform**, the **first ~15–20
minutes** after posting matter most, and **comments/DMs outweigh likes.** But it only works as a
**habit** — and the habit only survives if it's **sustainable** (≈46% of social pros have considered
quitting over stress). So this skill optimizes for **return *and* longevity.**

## Step 0 — Read the context

Load `brand-profile.md` / `social-strategy.md`: who the ICP is, which platforms actually matter, and
how much time the user realistically has. Right-size everything to that.

## Step 1 — Set the cadence (windows, not all-day)

Design **time-boxed engagement windows** instead of all-day grazing — e.g. **~20 min morning + ~20 min
afternoon**, plus a **golden-hour pass** right after each post publishes. Order within each window:
**comments → DMs → urgent/negative → proactive comments** on ICP/peers/leaders. See
`references/the-daily-and-weekly-routine.md`.

## Step 2 — Free the time (the flywheel)

"No time to engage" is solved by **batching + scheduling content** (→ `mkt-batch-content-plan`,
`mkt-scheduling-and-queue`) to reclaim the hours, then spending them engaging. The flywheel: **schedule →
freed time → genuine engagement → reach/relationships → more reach.** Time posts for windows you can be
present. See `references/the-scheduling-engagement-flywheel.md`.

## Step 3 — Triage & aim at a goal

When time is short, do the **highest-return things first** (golden-hour comments → DMs → negative →
proactive), focus on **the right people (ICP/peers), not vanity volume**, and map the routine to a
**goal** with 2–3 meaningful signals you can read **natively** (no the Advybe connection layer analytics). See
`references/triage-priorities-and-goals.md`.

## Step 4 — Make it sustainable

Build in **boundaries**: notification discipline, **set + communicate response windows**, protect
off-hours, and prefer a **small repeatable routine you keep** over a heroic one you abandon.
**Consistency at a holdable pace** beats sprints. See `references/sustainability-and-boundaries.md`.

## How it runs (advisory + honest)

- **the Advybe connection layer has no inbox.** It **publishes/schedules** (the flywheel's first half); it
  **cannot pull comments/DMs or post replies.** Post performance for the covered platforms is
  `mkt-analytics-and-reporting`, not this skill, and it cannot name a best time. The **human engages in-app** via
  native notifications; the **agent drafts** replies/comments (→ `mkt-reply-and-comment-writer`).
- **Genuine only.** No automation, bots, mass auto-comments, or bought/fake engagement — detected,
  penalized, self-defeating. The agent assists by drafting; the human does the real interacting.

## Quality bar — self-check

- Did I design a **concrete, time-boxed** daily + weekly cadence, centered on the **golden hour**?
- Did I use the **flywheel** (schedule to free the time) and right-size to the user's **time/platforms**?
- Did I give a **triage order**, aim at a **goal with native signals** (no fabricated analytics), and
  focus on **the right people**?
- Did I make it **sustainable** (boundaries, response windows, not always-on)?
- Did I keep it **advisory** (human engages in-app, agent drafts) and **genuine** (no automation/fake)?

## Edge cases & pushback

- **"Auto-reply / mass-comment for me"** → refuse automation/fake; genuine routine + draft-for-review.
- **"the Advybe connection layer: pull my comments + tell me the best time"** → no inbox, and post analytics are not a timing model; native inbox +
  agent drafts.
- **"No time to engage"** → batch + schedule to free time (the flywheel); don't engage less.
- **"Reply to everyone everywhere"** → triage + the right people; done beats perfect.
- **"I'm burning out checking all day"** → windows + notification discipline + response boundaries.
- **"How do I know it's working?"** → goal + native signals (comment depth, DM convos); no vanity, no
  fabricated numbers.

## Related

- `mkt-reply-and-comment-writer` — the craft this schedules (drafts the replies/comments/DMs).
- `mkt-scheduling-and-queue`, `mkt-batch-content-plan` — the flywheel's first half (free the time).
- `mkt-instagram-growth`, `mkt-tiktok-growth`, `mkt-linkedin-growth` — call for this routine; strategic commenting.
- `mkt-community-management` — deeper community; `mkt-crisis-and-moderation` — real crises; `mkt-social-strategy` — the goals.

## References

- `references/the-daily-and-weekly-routine.md` — the concrete cadence: windows, the golden hour, order of operations, weekly rhythm, scaling.
- `references/the-scheduling-engagement-flywheel.md` — freeing time by scheduling, the flywheel, and the honest the Advybe connection layer boundary.
- `references/triage-priorities-and-goals.md` — what to do first, the right people, and goal/signals without analytics.
- `references/sustainability-and-boundaries.md` — anti-burnout boundaries, consistency at a holdable pace, genuine-only.

<!-- advybe-execution-layer -->
## Execution layer — engagement-routine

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
