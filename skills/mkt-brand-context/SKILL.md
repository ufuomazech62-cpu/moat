---
name: mkt-brand-context
description: Create and maintain a single brand-context.md — positioning, audience, personas, pain points,
  customer language, voice, proof points — that every other marketing skill reads before asking the user
  to re-explain their business. Auto-drafts from the brand's site via web fetch, or builds the doc through
  a short interview. Use when the user wants to set up brand context, onboard a new brand, define positioning
  / brand voice / ICP, or complains about re-answering the same brand questions.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: hyperfx-ai/marketing-skills
  source-path: skills/brand-context
  tool-layer: advybe-native
  version: 1.0.0
---

# Brand Context

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


Build and maintain **one `brand-context.md` file per brand**: the single source of truth for what the business sells, who it sells to, how it talks, and what it can prove. Every other skill in this collection reads this file before asking the user brand questions, so the user explains their business once — not once per task.

This is the hub in a hub-and-spoke model. Ad copy, blog posts, cold email, social content, and landing-page work are all downstream of the same positioning and voice; when those live in one maintained doc, every downstream skill starts warm and stays consistent.

> **The file contract.** `brand-context.md` is a portable markdown file, reused in place:
> - **In Advybe workspace storage** it lives at `/files/<brand-slug>/mkt-brand-context.md`, with an optional sibling `/files/<brand-slug>/brand-kit.json`.
> - **Outside Advybe** it lives at whatever project path the user chooses (for example `brand-context.md` in the repo or project folder).
>
> `brand-context.md` holds narrative positioning, ICP, customer quotes, voice, and verified proof points. Never recreate it from scratch when it already exists; bump `Last updated` on edits. A confirmed `brand-context.md` on its own is a complete, valid output — including when the user declines the JSON kit or is working outside Advybe.
>
> `brand-kit.json` is **optional** structured visual identity used by Advybe's ad tools. `creative_concepts_generate` reads `brand-kit.json` and the sibling or linked (`context`) `brand-context.md`; `ad_creatives_generate` reads only the `brand-kit.json` visual tokens. Schema version `1`:
> - Required: `brand_name`, `logo.primary`, `colors.{primary, background, text}` (`#RRGGBB`), `fonts.{headline, body}.family`, `updated_at` (ISO string).
> - Optional: `version` (defaults to `1`), `website`, `logo.on_dark`, `colors.{secondary, accent}`, `fonts.{headline, body}.file`, `product_photos`, `context` (path to `brand-context.md`), `confirmed_by_user` (defaults to `false`; set `true` only when the user confirms).

## Requirements

- Connect the platform account this skill targets in **Settings → Connections** in Advybe.
- If that account is not connected, tell the user which one to connect and why — never claim an action ran when it did not.
- No external MCP connector is required; this skill runs on Advybe's native tool layer (below).

## Tool surface

| Job | Tools |
| --- | --- |
| Read, create, update `brand-context.md` (and optional `brand-kit.json`) | `files_list`, `files_read`, `files_create`, `files_edit` in Advybe, or your local file tools when running outside Advybe |
| Auto-draft from the brand's site | `web fetch_urls_scrape` (homepage, about, pricing, product pages), `web_pages_fetch` fallback; outside Advybe, any web-fetch tool or pasted site copy |
| Visual identity (colors, logo, typography) | `web fetch_branding_extract` |
| Verbatim customer language (optional) | defer to `mkt-customer-research` |
| Competitive landscape (optional) | defer to `mkt-competitor-intel`, `mkt-seo-research` |

## Out of scope: defer to other skills

| Request | Send them to |
| --- | --- |
| Deep voice-of-customer mining (Reddit, reviews, social) | `mkt-customer-research` |
| Full competitor research, battle cards, monitoring | `mkt-competitor-intel` |
| Blog topic strategy and the published-post log | `mkt-blog-generation` (its `blog-strategy.md` **Brand brief** should be seeded from this doc, not rebuilt) |
| Extracting brand assets for image generation | `mkt-ad-creative-generation` (`web fetch_branding_extract` at creative time) |
| Keyword or SERP research | `mkt-seo-research` |

## The document

The full template with per-section guidance lives in `references/brand-context-template.md`. The sections, in order:

1. **Product overview** — what it is, what it does, category, one-liner.
2. **Target audience / ICP** — the specific customer, firmographics or demographics, who it is NOT for.
3. **Personas** — 2–4 buyer/user personas with role, trigger, and success criteria.
4. **Pain points** — the problems that drive purchase, ranked.
5. **Competitive landscape** — direct and indirect alternatives, including "do nothing" / spreadsheets / status quo.
6. **Differentiation** — why customers pick this brand over each alternative; what only this brand can claim.
7. **Objections & switching** — what stalls deals, what prospects fear, what switching costs them.
8. **Customer language** — verbatim quotes: how customers describe the problem and the product in their own words. The most valuable section in the doc.
9. **Brand voice** — tone, reading level, point of view, words to use, words to ban.
10. **Proof points** — real numbers, named customers, credentials, data. Only verified items belong here.
11. **Goals & current focus** — what marketing is trying to move this quarter, priority channels.
12. **Assets & channels** — site URL, blog, social handles, ad accounts in play, visual identity notes.

## Building the doc

**Step 0: check for an existing doc.** Look for `brand-context.md` at the brand's path — `/files/<brand-slug>/` in Advybe, or the user's chosen project path outside Advybe (and reasonable legacy locations). If one exists, this is an **update** run: read it fully, then only revise the sections the user wants changed or that new evidence contradicts. Only when nothing exists do you build fresh.

**Path A — auto-draft (default when the brand has a website).**
1. Ask for the site URL if you don't have it.
2. Scrape the load-bearing pages with `web fetch_urls_scrape` (or another web-fetch tool, or site copy the user pastes): homepage, about, pricing, 1–2 product/feature pages, and a customer-facing page with testimonials or case studies if one exists.
3. Optionally call `web fetch_branding_extract` once to fill the visual identity notes in section 12.
4. Draft every section you have real evidence for. Where the site is silent (objections, goals, most customer language), leave the section marked `*(unverified — needs input)*` instead of guessing.
5. **Present the draft to the user section by section for correction before saving.** The site says what the brand *wants* to be true; the user knows what *is* true. Ask specifically about: the ICP ("who actually buys?"), differentiation ("why do people pick you over X?"), and proof points ("which of these numbers are real and current?").
6. Save `brand-context.md` — `/files/<brand-slug>/mkt-brand-context.md` in Advybe, or the user's chosen path outside Advybe. Optionally, in Advybe, when visual identity was extracted with `web fetch_branding_extract` or supplied by the user and the user confirms it, also save `/files/<brand-slug>/brand-kit.json` using the schema v1 fields in the file contract above (set `context` to `/files/<brand-slug>/mkt-brand-context.md`, `confirmed_by_user: true`, and a current `updated_at`). Skip the kit if the user declines it; the doc alone is complete. Report every path saved.

**Path B — interview (no site, pre-launch, or user prefers talking).**
Walk the sections conversationally, a few questions at a time, in the order given in `references/brand-context-template.md` — not as one giant questionnaire. Start with product overview and ICP (everything else hangs off those), and let the user skip sections; an honest partial doc beats a padded complete one. Save incrementally so a broken-off interview still leaves a usable doc. If the user supplies visual identity during the interview (logo, colors, fonts), you can also save an optional `brand-kit.json` as in Path A step 6.

**Either path, before saving:** run the quality gate below.

## Quality gate

- **No fabrication, anywhere.** Never invent a customer quote, a stat, a competitor claim, or a persona detail. An empty section marked "needs input" is correct; a plausible invented one is corrosive — downstream skills will confidently repeat it in ads and emails.
- **Verbatim means verbatim.** Customer language is quoted exactly as customers said or wrote it, with a source (review, call, Reddit thread). Polished paraphrases go in positioning, not in section 8.
- **Specific beats complete.** "Ops managers at 20–200-person e-commerce brands drowning in carrier spreadsheets" is useful; "businesses that want to save time" is filler. Cut filler.
- **Proof points are verified.** Only numbers and names the user confirmed. Date them ("2,400 customers as of Jun 2026").
- **The one-liner passes the stranger test.** Category + audience + core value in one sentence a stranger could repeat.

## How other skills consume this doc (the spoke contract)

When any marketing skill needs brand context — positioning, audience, tone, proof:

1. **Check for `brand-context.md` first** (at `/files/<brand-slug>/mkt-brand-context.md` in Advybe, or the user's project path) before asking the user a single brand question. If it exists, read the whole file and ask only for what the task needs that the doc doesn't cover.
2. **Honor the voice section** — the words-to-use / words-to-ban lists are hard constraints on generated copy.
3. **Pull hooks from customer language** — verbatim phrases from section 8 outperform invented copy; prefer them for headlines, subject lines, and openers.
4. **Never cite a proof point that isn't in section 10.** If the doc has no proof for a claim, the copy doesn't make the claim.
5. **Check freshness.** If `Last updated` is more than ~6 months old, flag it and offer a refresh — but do not silently rebuild the doc mid-task.
6. **Write back nothing.** Spokes read; only this skill (with the user) writes. If a task surfaces something that belongs in the doc — a great customer quote, a new competitor — suggest the user run `mkt-brand-context` to add it.

## Maintaining the doc

The doc is alive. Update it when positioning shifts, a new competitor matters, pricing changes, or research (from `mkt-customer-research` / `mkt-competitor-intel`) yields better quotes and landscape data. On update runs: read first, edit only what changed, keep everything the user curated, bump `Last updated`, and summarize the diff back to the user. For multiple brands, keep one doc per brand under its own `<brand-slug>` directory — never mix brands in one file.

## References

- `references/brand-context-template.md`: the full copy-paste document template, per-section guidance on what good looks like, and the interview question bank for Path B.

<!-- advybe-execution-layer -->
## Execution layer — brand-context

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
