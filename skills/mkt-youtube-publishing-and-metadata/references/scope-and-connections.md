# Scope, distinctions + connections

youtube-publishing-and-metadata is a **format-execution skill** — it writes the YouTube publish metadata
(title, description+chapters, tags) and sets category/privacy/madeForKids. The agent **writes the metadata
+ config**; the **video FILE + script are inputs**; **the Advybe connection layer publishes via the YouTube fields**; the
**thumbnail + A/B testing are native Studio**.

## Honest scope (never violate)
- **The agent writes the metadata** (title/description/chapters/tags) + picks **category/privacy** + sets
  **madeForKids**. The **video FILE + script are inputs** (`mkt-youtube-long-form`/`mkt-youtube-shorts` +
  filming/editing) — **the Advybe connection layer doesn't film/edit/generate video.**
- **The THUMBNAIL is a native YouTube Studio step** — **the Advybe connection layer has no thumbnail field** (and the
  thumbnail is a major CTR lever, so brief it via `mkt-thumbnail-design` and have a human upload it).
  **A/B title testing** is also native Studio.
- **the Advybe connection layer publishes via the YouTube fields** (`title`/`privacy`/`category`/`tags`/`madeForKids`;
  **description = `content.text`**; raw-bytes video upload). **No update** → delete+recreate before publish;
  **metadata edits happen in Studio** after publish.
- **`madeForKids` set truthfully** (COPPA/FTC — child-directed content; mislabeling is illegal, not a reach
  lever). **Affiliate + AI disclosure** where relevant. **No keyword-stuffing** (penalized). **Never promise
  a ranking; never fabricate metrics** — native analytics only. **Verify-quarterly.**

## Distinct from its siblings
- **youtube-publishing-and-metadata (this)** — the **publish METADATA + config** (title/description/tags/
  category/privacy/madeForKids).
- **youtube-long-form** / **youtube-shorts** — write the **SCRIPT/content**; this skill **publishes** it.
- **thumbnail-design** — the **thumbnail** craft (uploaded natively — no API field; this skill briefs it).
- **caption-writer** / **hook-writer** — generic copy; this skill owns the **YouTube metadata + config.**

## Where this connects
- **Reads first:** `mkt-brand-profile` (niche/voice), `mkt-goals-and-kpis` (search reach / subs / watch time), and
  the **script/video** (often from `mkt-youtube-long-form`/`mkt-youtube-shorts`).
- **Content inputs (external to the Advybe connection layer):** `mkt-youtube-long-form`/`mkt-youtube-shorts` (the script), the
  **video** cluster (`mkt-veo-3`/`mkt-luma`/`mkt-kling`) + editing, `mkt-thumbnail-design` (the thumbnail, native upload),
  `mkt-hook-writer`/`mkt-caption-writer` (copy lines).
- **Publish:** `scheduling-and-queue → the Advybe connection layer` (YouTube fields), `mkt-platform-specs-and-validation`
  (validate + field rules), `mkt-content-calendar` (cadence).
- **Reuse/measure:** `mkt-content-recycling` (→ Shorts/clips), `mkt-analytics-and-reporting` (search/watch-time/
  CTR readout), `mkt-experimentation-and-ab-testing` (title/thumbnail A/B — run natively in Studio). **Video/thumbnail/A/B stay
  external/native.**
