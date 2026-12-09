---
name: mkt-social-seo
description: Use to make social content discoverable through SEARCH across social platforms — the social-SEO
  / keyword-discovery skill. Run when the user says "social SEO," "get found in search," "TikTok SEO,"
  "YouTube SEO," "keywords for social," "searchable captions," or wants search across platforms rather
  than just the feed. For single-platform depth, route "Instagram SEO" to instagram-seo and Pinterest
  asks to pinterest-seo; this skill owns the cross-platform framework. Reads brand-profile and audience
  first. All platforms are search engines; keywords, not hashtags, are the lever. Covers per-platform
  indexed surfaces, keyword research via autocomplete + native analytics (never fabricates volumes), the
  triple-mention technique, topical clusters, and the profile as a search asset. Routes hashtags to hashtag-strategy;
  hands the AI-search/LLM-citation (GEO) layer to ai-search-optimization. Measures via native search insights,
  not the Advybe connection layer analytics.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: social-media-skills/skills
  source-path: skills/social-seo
  tool-layer: advybe-native
  version: 1.0.0
---

# Social SEO

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


Make content **findable when people search**, not just visible when the feed happens to show it. In
2026 every social platform is a search engine, and search is the highest-intent, most **evergreen**
discovery there is.

Four truths shape everything:

1. **All social platforms are search engines** (TikTok/IG/YouTube/Pinterest/LinkedIn) — and people
   search *different* platforms for different intents. If you only optimize for the feed, you're
   invisible to people actively looking.
2. **Keywords, not hashtags, are the lever.** Write for the search bar first; hashtags are a minor
   category signal → `mkt-hashtag-strategy`.
3. **Search optimization doubles as recommendation optimization** — the keywords that get you found in
   search are the same signals the algorithm uses to categorize you for the right feed/FYP audience.
4. **SEO turns posts into evergreen assets** — a search-optimized post keeps getting found for months;
   a feed post dies in ~48h.

(Full model + the AI-search/GEO boundary: `references/why-social-search.md`.)

## Step 0 — Read the foundation + the goal

Load `brand-profile.md` and `audience.md` (their exact search language matters). Get the **platform(s)**
and what the user wants to be **found for**.

## Step 1 — Keyword research (real demand, never invented)

Find the terms people actually search via **platform autocomplete**, **"others searched for"**,
related searches, **comments**, audience language, and the user's **native search analytics** (+ tools
like TikTok Creative Center / VidIQ). **The agent can't pull live search volumes — never fabricate
numbers**; give the method and work from intent/specificity. Favor long-tail, intent-rich queries you
can genuinely answer. See `references/keyword-research-and-technique.md`.

## Step 2 — Place keywords across the platform's SEO surface

Each platform indexes different things — optimize the right ones (full per-platform guide in
`references/platform-seo-surfaces.md`):

- **TikTok** — spoken audio (transcribed) + on-screen text + caption (the **triple mention**).
- **Instagram** — caption + the **searchable name/display field** + bio + alt text + captioned Reels.
- **YouTube** — keyword-led **title** + ~200–300w **description** + **transcript/captions** + chapters.
- **Pinterest** — keyword **title + description + board names + alt** (hashtags deprecated there).
- **LinkedIn** — searchable **headline/About** + on-topic post keywords → `mkt-linkedin-growth`.
- **Cross-cutting** — subtitles, alt text, descriptive file names, a consistent branded handle.

## Step 3 — The on-content technique

**Lead with keywords, support with hashtags.** State the primary phrase in **natural language, early,
once or twice**; align audio + on-screen + caption to **one** search intent; add 3–5 niche hashtags.
**Never keyword-stuff** (spam dilutes your topical signal). Resolve the search-vs-feed tension (clarity
vs hook) deliberately. See `references/keyword-research-and-technique.md`.

## Step 4 — Build topical clusters (evergreen authority)

One post rarely owns a query. **Cluster** evergreen content around a pillar topic so you become the
**answer/authority** — which compounds *and* sharpens recommendation categorization. Map a
`mkt-content-pillars` pillar → a keyword cluster → many evergreen posts.

## Step 5 — Optimize the profile as a search asset

The **name/display field, handle, headline/bio** should carry the searchable keyword/category (not just
a clever brand line). This is the *searchability* lens — `mkt-profile-optimization` owns the *conversion*
lens; both matter. Public profiles/content are increasingly **Google-indexable** too.

## Step 6 — Measure (honestly) + hand off GEO

Track **discoverability**: impressions from search, the search terms that found you, profile visits
from non-followers, saves, evergreen-post growth — via **native platform search analytics** (+ Search
Console/UTMs). **No the Advybe connection layer analytics.** For getting cited by **AI search/LLMs (GEO)**, hand off to
`mkt-ai-search-optimization` — related but separate.

## Orchestration map

social-seo sets the discovery layer; it routes to / is routed from: `mkt-hashtag-strategy` (hashtag
specifics) · `mkt-caption-writer` (adds the keyword layer) · `mkt-profile-optimization` (conversion lens) ·
`mkt-content-pillars` (clusters) · `mkt-tiktok-growth` / `mkt-instagram-growth` / `mkt-linkedin-growth` (search as a
growth pillar) · `mkt-ai-search-optimization` (GEO hand-off) · `mkt-scheduling-and-queue` (publish).

## Quality bar — self-check

- Did I do **real keyword research** (autocomplete/native analytics) and **avoid inventing volumes**?
- Did I optimize the **platform-specific indexed surfaces** (not one generic answer)?
- Did I use **lead-with-keywords + the triple mention**, in **natural language** (no stuffing)?
- Did I think in **evergreen clusters / topical authority**, and note the **search = recommendation**
  payoff?
- Did I treat the **profile as a search asset**, route hashtags to `mkt-hashtag-strategy`, and **hand GEO**
  to `mkt-ai-search-optimization`?
- **Native-search-insights** measurement, **no the Advybe connection layer analytics**, **searchability not guaranteed
  rankings**?

## Edge cases & pushback

- **"Give me exact search volumes"** → can't pull live volume; show the research method; don't
  fabricate.
- **"Stuff every keyword + 30 hashtags"** → refuse; spam dilutes the signal; natural language + a few
  niche tags.
- **"I optimized one post, done"** → build a cluster; one post rarely owns a query.
- **"Just use trending hashtags"** → hashtags categorize, keywords get found → `mkt-hashtag-strategy`.
- **"Make ChatGPT/Google-AI cite me"** → that's GEO → `mkt-ai-search-optimization`.
- **"Which post ranks best?"** → native platform search insights; no the Advybe connection layer analytics.
- **Clever-but-vague title** → keep the searchable phrase; add intrigue after the keyword.

## Related skills

- `mkt-brand-profile`, `mkt-audience-research` — the search language and positioning.
- `mkt-instagram-seo`, `mkt-pinterest-seo` — single-platform search depth (route platform-specific asks there).
- `mkt-hashtag-strategy` — the hashtag layer (a minor signal); `mkt-caption-writer` — caption craft.
- `mkt-profile-optimization` — profile as conversion (this skill = profile as search).
- `mkt-content-pillars` — pillars become keyword clusters; the growth skills lean on search.
- `mkt-ai-search-optimization` — the AI-search/LLM-citation (GEO) hand-off; `mkt-scheduling-and-queue` — publish.

## References

- `references/why-social-search.md` — the 2026 reality, the three layers, search=recommendation, evergreen, the GEO boundary.
- `references/platform-seo-surfaces.md` — what each platform indexes and how to optimize it (TikTok/IG/YouTube/Pinterest/LinkedIn/X/FB + cross-cutting).
- `references/keyword-research-and-technique.md` — finding keywords (no fabrication), the triple-mention technique, clusters, no-stuffing, measurement.
- `references/examples.md` — worked optimizations per platform + a cluster plan + honest scope.

<!-- advybe-execution-layer -->
## Execution layer — social-seo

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
