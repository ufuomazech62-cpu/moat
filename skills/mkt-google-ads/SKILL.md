---
name: mkt-google-ads
description: Plan and create new Google Ads campaigns and report on existing accounts using connected
  accounts. Use when the user wants to launch Search, Display, Performance Max, Video, Demand Gen, Shopping,
  or App campaigns, build Google Ads reports or dashboards, diagnose conversion tracking, or mentions
  Google Ads, AdWords, search ads, display ads, Performance Max, PMax, PPC, Google campaigns, search term
  reports, budget analysis, conversion funnels, negative keywords, or manager accounts (MCC).
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: hyperfx-ai/marketing-skills
  source-path: skills/google-ads
  tool-layer: advybe-native
  version: 1.0.0
---

# Google Ads

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


Strategic guide for building new Google Ads campaigns and reporting on existing accounts. Research first, consult intelligently, validate everything, and build with the granular resource tools in dependency order (budget → campaign → targeting → ad groups → ads / asset groups). The API has exactly one campaign create — `google_ads_campaigns_create` — and the campaign type is just `advertising_channel_type`; type-specific requirements are enforced by the tools' built-in validators, which return corrective errors. Reporting is GAQL-backed and evidence-first — dashboards are optional presentation surfaces.

## Requirements

- Connect the platform account this skill targets in **Settings → Connections** in Advybe.
- If that account is not connected, tell the user which one to connect and why — never claim an action ran when it did not.
- No external MCP connector is required; this skill runs on Advybe's native tool layer (below).

## Out of scope

- **Live optimization mutations** (bid adjustments, pausing keywords, restructuring existing campaigns). Reports may *recommend* these changes; applying them needs explicit per-change user approval.
- **Creative generation** (headlines, descriptions, images) → the `mkt-ad-creative-generation` skill.
- **Cross-platform campaign launches** → use this skill for Google, then invoke `mkt-meta-ads` / `mkt-tiktok-ads` separately.

## Tool surface

Reads are GAQL (`google_ads_gaql_query` covers every resource). For Search impression share, auction insights and search terms, use the typed report tools in the table below first: they build the GAQL for you. Writes are one tool per resource operation, named `google_ads_<resource>_<create|update|remove>`. Generated create and update tools take `(customer_id, body)`, where `body` is the bare resource object in snake_case. A generated `_remove` takes `body={"resource_name": "customers/<cid>/<collection>/<id>"}`. The keyword, location, asset-group, asset-link, image-upload and `_delete` tools take flat arguments: read their schemas from the live capability catalog.

| Tool | Purpose |
| --- | --- |
| `google_ads_accounts_list` | Discover accessible accounts (and MCC sub-accounts). |
| `google_ads_gaql_query` | Run a GAQL query (conversion actions, search terms, any resource). |
| `google_ads_impression_share_get` | Search impression share per day, per campaign or keyword, with the share lost to budget and to rank. |
| `google_ads_auction_insights_get` | Search auction insights per day: one row per competitor domain. |
| `google_ads_search_terms_get` | Matched search terms with keyword, clicks, cost, conversions and Google's status (`ADDED`, `EXCLUDED`, `NONE`). |
| `google_ads_search_term_proposals_get` | Keyword and negative keyword proposals from search terms, each with its totals. `conversion_name_contains` names the conversion actions that decide a keyword. A term that converts in any Search campaign is never a negative. Changes nothing. |
| `google_ads_conversions_by_source_get` | Conversions per day, campaign, conversion action and source (Firebase, app analytics, web). All campaign types. |
| `google_ads_campaign_budgets_create` | Create the budget first (micros!). |
| `google_ads_campaigns_create` / `_update` / `_remove` | The ONE campaign create — every `advertising_channel_type` (SEARCH, DISPLAY, PERFORMANCE_MAX, VIDEO, DEMAND_GEN, SHOPPING, MULTI_CHANNEL for App). |
| `google_ads_ad_groups_create` / `_update`, `google_ads_ad_groups_delete` | Ad groups under a campaign. |
| `google_ads_ad_group_ads_create` / `_update` / `_remove` | Ads (typed: `responsive_search_ad`, `responsive_display_ad`, video / demand-gen ad types). |
| `google_ads_keywords_create` / `_update` / `_delete` / `_list` | Keywords (positive and negative). |
| `google_ads_locations_search`, `google_ads_location_targets_add` | Resolve location names, target them. |
| `google_ads_location_targets_list` | A campaign's locations, each with its place name (`canonical_name`). |
| `google_ads_image_assets_upload` | Image assets — accepts `file_id` from the workspace file manager, `image_url`, or base64. |
| `google_ads_video_assets_link` | Register a YouTube video ID as a video asset (the Ads API cannot host video files — videos must be on YouTube). |
| `google_ads_asset_groups_create` | PMax asset group (atomic: text + image assets in one call). |
| `google_ads_conversion_actions_create`, `google_ads_user_lists_create`, `google_ads_bidding_strategies_create`, `google_ads_shared_sets_create`, … | Full per-resource CRUD surface — same naming pattern. |
| `google_ads_request` | Raw escape hatch for any uncovered endpoint. |
| `data_apps_build`, `data_apps_refresh` | Optional dashboards / data apps for reports. |

## Rules that must never be forgotten

> **BUDGETS IN MICROS**: $50/day = 50,000,000 micros. Never pass dollar amounts directly.

> **ALWAYS START PAUSED**: Create campaigns with `status="PAUSED"`. Activate only after explicit user approval.

> **SUMMARIZE BEFORE CREATE**: Present the full build plan (budget, campaign settings, targeting, ad groups, ads/assets) and get explicit user approval before the first mutate. Create in dependency order. Generated bodies take the full `resource_name` that the mutate returns (e.g. `"campaign": "customers/<cid>/campaigns/<id>"`). The flat tools (`google_ads_location_targets_add`, `google_ads_keywords_create`, `google_ads_asset_groups_create`, `google_ads_asset_group_assets_link`, `google_ads_campaign_assets_link`) take the bare id: the last part of that resource name. The tools validate bodies against the real API schema (writable fields, enum values) plus channel-type rules and return corrective errors — fix and retry rather than guessing.

> **NEVER INVENT**: Don't assume URLs, budgets, or location IDs. Don't skip research. Don't invent keywords or copy — creative comes only from the actual site. Don't build without user buy-in.

> **PLACES COME FROM THE ID**: Name a targeted place only from its `canonical_name` (`google_ads_location_targets_list`, or `geo_target_constant.canonical_name` in GAQL). A campaign name or the user's words is not a location.

> **SMALL SAMPLES**: A cost per result from fewer than 10 conversions gets one line that the sample is too small to judge. Do not rank or cut a campaign on that cost alone.

> **DERIVED NUMBERS SHOW THEIR INPUTS**: A total, difference or rate that you compute names the tool values it comes from: "312 carts with no purchase (414 add-to-carts − 102 purchases)".

> **GAQL GUARDRAILS**: Never join `ad_group_criterion` with `search_term_view`. Never query more than 5 sub-accounts in a single batch.

See [references/constraints.md](references/constraints.md) for the full constraint set.

> **All reference files live in `references/`.** Read them at `references/<file>` (e.g. `references/discovery.md`). They are not in the same directory as this SKILL.md.

## Core process

Every campaign build follows this sequence. Do not skip steps.

1. **Identify the goal** — new campaign, reporting/analysis, or both?
2. **Check the routing table** and read the files of your row only, before calling any tools. The other reference files are for other tasks
3. **Discovery is mandatory for creation** ([references/discovery.md](references/discovery.md)) — account setup, site scan, conversion tracking check, market research, consultation
4. **Present the pre-creation summary** and wait for explicit approval
5. **Build in dependency order (budget → campaign PAUSED → targeting → ad groups → ads/assets)** after approval, by the campaign file; read a section of [references/constraints.md](references/constraints.md) only when a step names it
6. **Activate only when the user approves**

Full workflow: Initial Setup → Research (site + GAQL + market) → Analyze (goals, audience, keywords) → Consult (options + trade-offs) → Recommend (structure + bids) → Confirm (summary approved) → Create in dependency order (PAUSED) → Verify by GAQL → Activate (post-approval).

## Routing table

| The user wants to… | Read these files first |
|---|---|
| Create a Search or Display campaign | Plan: [references/discovery.md](references/discovery.md). Build, after the user approves the plan: [references/campaigns/search-display.md](references/campaigns/search-display.md) |
| Create a Performance Max campaign | Plan: [references/discovery.md](references/discovery.md). Build, after the user approves the plan: [references/campaigns/pmax.md](references/campaigns/pmax.md) |
| Add an asset group to an existing PMax campaign | [references/campaigns/pmax.md](references/campaigns/pmax.md) |
| Create a Video, Demand Gen, Shopping, or App campaign | Plan: [references/discovery.md](references/discovery.md). Build, after the user approves the plan: [references/campaigns/other-types.md](references/campaigns/other-types.md) |
| Run a report / GAQL query / analyze performance with no recipe below | [references/reporting.md](references/reporting.md) |
| Account health snapshot / "how is the account doing?" | [references/reports/account-overview.md](references/reports/account-overview.md) |
| Diagnose conversion tracking | [references/reports/conversion-tracking.md](references/reports/conversion-tracking.md) |
| Find wasteful search terms / negative keyword candidates | [references/reports/search-terms-waste.md](references/reports/search-terms-waste.md) |
| Conversions by action or per stage | [references/reports/conversion-by-action.md](references/reports/conversion-by-action.md) |
| A lead-gen or B2B multi-stage funnel | [references/reports/conversion-funnel.md](references/reports/conversion-funnel.md) |
| Where the spend goes | [references/reports/budget-distribution.md](references/reports/budget-distribution.md) |
| Whether to restructure | [references/reports/campaign-structure.md](references/reports/campaign-structure.md) |
| Campaign performance over time | [references/reports/campaign-performance.md](references/reports/campaign-performance.md) |
| Ad-level performance | [references/reports/ad-performance.md](references/reports/ad-performance.md) |
| Build a Google Ads dashboard or data app | [references/reporting.md](references/reporting.md) → matching report recipe's dashboard section |
| Work across an MCC / many sub-accounts | [references/mcc.md](references/mcc.md) → [references/reporting.md](references/reporting.md) |
| Goal not yet clear | [references/discovery.md](references/discovery.md) — discovery clarifies the goal |

A report names the customer ID, the date range, the GAQL resource queried and its key results, and says whether the output is a written report or a dashboard. It treats rows as evidence, not as recommendations, unless the user asks for recommendations.

<!-- advybe-execution-layer -->
## Execution layer — google-ads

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
