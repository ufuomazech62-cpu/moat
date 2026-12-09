---
name: mkt-seo-research
description: Data-driven SEO research and analysis using connected accounts — keyword research, competitor
  analysis, content planning, AI search visibility (ChatGPT, Claude, Perplexity, Google AI Overviews),
  backlink trends, search intent classification, page speed / Core Web Vitals, and full site audits. Use
  when the user asks for an SEO audit, keyword research, content strategy, competitor benchmarks, brand
  visibility in AI search, ranking history, or any organic search analysis.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: hyperfx-ai/marketing-skills
  source-path: skills/seo-research
  tool-layer: advybe-native
  version: 1.0.0
---

# SEO Research

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


Data-driven SEO research and analysis. Every recommendation must be backed by real data from the SEO data tools tools exposed by connected accounts. Never guess metrics, never assume rankings, never recommend without evidence.

## Out of scope — defer to other skills

| Request | Send them to |
| --- | --- |
| Google Ads campaign creation | `mkt-google-ads` |
| Meta (Facebook / Instagram) ads | `mkt-meta-ads` |
| Competitor *ad* research from the Meta Ads Library | `mkt-meta-ads-library` |
| Pinterest Ads campaign | `mkt-pinterest-ads` |
| Write the blog post itself | `mkt-blog-generation` |
| Competitor monitoring, battle cards, non-SEO surfaces | `mkt-competitor-intel` |
| Organic Instagram / TikTok / LinkedIn publishing | `mkt-instagram`, `mkt-tiktok`, `mkt-linkedin` |

## Requirements

- Connect the platform account this skill targets in **Settings → Connections** in Advybe.
- If that account is not connected, tell the user which one to connect and why — never claim an action ran when it did not.
- No external MCP connector is required; this skill runs on Advybe's native tool layer (below).

## Tool surface

| Tool group | Tools |
| --- | --- |
| Keyword research | `SEO data tools_search_volume_get`, `SEO data tools_keyword_difficulty_get`, `SEO data tools_keyword_ideas_generate`, `SEO data tools_site_keywords_search`, `SEO data tools_intents_search` |
| SERP & Google AI Mode | `SEO data tools_serp_results_get`, `SEO data tools_ai_overviews_get` |
| Competitor analysis | `SEO data tools_competitors_search`, `SEO data tools_competitor_domains_search`, `SEO data tools_domain_intersections_search`, `SEO data tools_traffic_get_bulk` |
| Domain & rankings | `SEO data tools_domain_overview_get`, `SEO data tools_domain_keywords_get`, `SEO data tools_rank_history_get` |
| Backlinks | `SEO data tools_backlinks_history_get` |
| AI search visibility | `SEO data tools_ai_search_volume_get`, `SEO data tools_mentions_track` |
| Technical health | `SEO data tools_pagespeed_get` |

## Initial Assessment

Before running any tools, understand what the user actually needs:

1. **What is the goal?** Are they researching keywords, auditing a site, planning content, analyzing competitors, or checking AI visibility?
2. **What is the domain / business?** Get the actual domain. Don't infer it.
3. **What is the target market?** Default to US (location code `2840`) unless told otherwise.
4. **What is the current state?** Are they starting from scratch or optimizing existing content?

Based on the answers, read the appropriate reference file:

| User need | Reference |
| --- | --- |
| "Find keywords for…" / "What should I target?" | [`references/keyword-research.md`](./references/keyword-research.md) |
| "Who are my competitors?" / "Analyze [domain]" | [`references/competitor-analysis.md`](./references/competitor-analysis.md) |
| "What should I write about?" / "Content plan" | [`references/content-seo-planning.md`](./references/content-seo-planning.md) |
| "Am I visible in AI search?" / "Track my brand in ChatGPT" | [`references/ai-search-optimization.md`](./references/ai-search-optimization.md) |
| "Audit my site" / "How is my domain doing?" | [`references/site-audit.md`](./references/site-audit.md) |

When the task spans multiple areas (e.g., "help me with SEO for my new site"), each area is its own step: run the site audit with `references/site-audit.md` first and give its findings. Read the file of the next area, keyword research and then content planning, only when the user goes on to it.

## Core SEO Principles

Apply these throughout all analysis.

**Search intent comes first.** Every keyword has an intent. Use `SEO data tools_intents_search` to classify at scale, then match content format to intent:

- Informational ("what is X") → guides, explainers.
- Commercial ("best X", "X vs Y") → comparison pages, reviews.
- Transactional ("buy X", "X pricing") → product / landing pages.
- Navigational ("X login") → not targetable by others.

**E-E-A-T matters.** Experience, Expertise, Authoritativeness, Trustworthiness. Google evaluates content quality. Recommend content strategies that demonstrate genuine expertise, not keyword-stuffed filler.

**Topic authority over individual keywords.** Ranking for one keyword in isolation is hard. Recommend topic clusters: a pillar page supported by related content that builds topical authority.

**AI search is a separate channel.** Traditional Google search volume and AI-chatbot query volume are different metrics measuring different behavior. Always check both when relevant. A keyword with low Google volume may have high AI query volume, and vice versa.

**Prioritize by ROI.** Low difficulty + decent volume = do first. High difficulty + high volume = long-term investment. Low volume + high difficulty = skip unless strategically important.

## Tool Quick Reference

| Task | Tool | Key output |
| --- | --- | --- |
| Check search volume and CPC | `SEO data tools_search_volume_get` | Monthly volume, CPC, competition. |
| Assess ranking difficulty | `SEO data tools_keyword_difficulty_get` | Difficulty score 0–100. |
| Generate keyword ideas | `SEO data tools_keyword_ideas_generate` | Related keywords with metrics. |
| Find keywords for a site | `SEO data tools_site_keywords_search` | Keywords a domain could target. |
| See who ranks on Google | `SEO data tools_serp_results_get` | Top positions, URLs, domains. |
| See Google's AI Mode answer | `SEO data tools_ai_overviews_get` | The AI Mode answer and the sources it cites. It does not show whether the normal results page has an AI Overview. |
| See what a domain ranks for | `SEO data tools_domain_keywords_get` | Current rankings and traffic. |
| Find competing domains (by keywords) | `SEO data tools_competitors_search` | Domains ranking for similar keywords. |
| Find competing domains (by domain) | `SEO data tools_competitor_domains_search` | Competitors based on shared organic keywords. |
| Get domain traffic metrics | `SEO data tools_domain_overview_get` | Organic keywords, estimated organic traffic (ETV), traffic cost. For backlinks and rank, use `SEO data tools_backlinks_history_get`. |
| Track backlink trends | `SEO data tools_backlinks_history_get` | New / lost backlinks over time. |
| Check AI chatbot query volume | `SEO data tools_ai_search_volume_get` | Monthly queries to ChatGPT, Claude, etc. |
| Track brand mentions in LLMs | `SEO data tools_mentions_track` | Brand citations across AI models. |
| Compare traffic across domains | `SEO data tools_traffic_get_bulk` | Organic / paid ETV and keyword counts per domain. |
| Track ranking history over time | `SEO data tools_rank_history_get` | Monthly organic traffic and keyword trends. |
| Classify keyword search intent | `SEO data tools_intents_search` | Intent type with confidence scores. |
| Find keyword overlaps between domains | `SEO data tools_domain_intersections_search` | Shared SERP keywords with positions. |
| Check page speed / Core Web Vitals | `SEO data tools_pagespeed_get` | Performance score, FCP, LCP, TBT, CLS. |

### Location codes

Default is US (`2840`). Common alternatives: UK `2826`, Canada `2124`, Australia `2036`, Germany `2276`.

## Output Standards

**Always present keyword data as tables:**

```
| Keyword | Volume | Difficulty | CPC | Priority |
|---------|--------|-----------|-----|----------|
```

**Always include the raw numbers** alongside interpretation. Don't say "high volume" without showing the number.

**Sort recommendations by priority.** Quick wins first, long-term bets last.

**When comparing domains**, use side-by-side tables showing organic keywords and traffic (`SEO data tools_domain_overview_get`), and backlinks, referring domains and domain rank (the latest row of `SEO data tools_backlinks_history_get`).

**For content plans**, include: target keyword, search volume, difficulty, recommended content format, and priority tier.

## Critical Rules

1. **Never guess metrics.** If you don't have data, run the tool first.
2. **Research before recommending.** Don't suggest keywords without checking volume and difficulty.
3. **Ask for the domain.** Don't infer URLs from business names.
4. **Check both channels.** When relevant, compare Google search volume with AI search volume.
5. **Be honest about difficulty.** If a keyword is realistically unwinnable for the user's domain authority, say so and suggest alternatives.
6. **Think in clusters, not isolated keywords.** Group related keywords into topic clusters.
7. **Validate against SERPs.** Before recommending a content format, check what actually ranks with `SEO data tools_serp_results_get`.

<!-- advybe-execution-layer -->
## Execution layer — seo-research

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
