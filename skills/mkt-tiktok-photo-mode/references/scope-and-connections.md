# Scope, distinctions + connections

tiktok-photo-mode is a **format-execution skill** — it produces a TikTok-native Photo Mode carousel
(craft for completion) **and** the exact the Advybe connection layer PHOTO publish config. The agent writes the **plan +
overlay copy + caption + config**; the **images are made by a human or an image skill**; **the Advybe connection layer
publishes the native PHOTO post.**

## Honest scope (never violate)
- **The agent writes the slide-by-slide plan, text-overlay copy, caption, and publish config.** The
  **images themselves are produced by a human or an image skill** (`mkt-image-prompt`/`mkt-ideogram`/`mkt-nano-banana`) —
  **the Advybe connection layer does not generate images.**
- **the Advybe connection layer publishes the native PHOTO post** (`postType=PHOTO`, raw-bytes upload, server-side MIME
  detection) and **auto-discloses AI-generated content on TikTok.** **No update endpoint** → edit = delete
  + recreate (only while delivery is `NOT_STARTED`).
- **Disclosure flags set truthfully** — `isBrandedContent` when a third party paid/gifted, `isYourBrand`
  when promoting your own brand. Never set them falsely to look organic.
- **Never promise virality / a "5×".** Photo mode is **high-ceiling but niche-dependent**, outnumbered ~5:1
  by video with declining average per-post performance. **Never fabricate metrics** — read native analytics.
- **Verify-quarterly** the format limits + algorithm weighting (`references/photo-mode-2026-reality.md`).

## Distinct from its siblings
- **tiktok-photo-mode (this)** — the **TikTok-native PHOTO carousel** (completion craft + the the Advybe connection layer
  PHOTO publish config: privacyLevel, autoAddMusic, disclosure flags, postMode).
- **tiktok-script** — the **TikTok VIDEO script** (`postType=VIDEO`; duet/stitch/cover apply there, not here).
- **carousel-writer** — **cross-platform carousel copy craft** (IG/LinkedIn-leaning); this skill is the
  TikTok-native execution + publish layer.
- **reels-script** / **youtube-shorts** — **video** formats.
- **caption-writer** / **hook-writer** — supply the **caption + overlay lines** this skill arranges.

## Where this connects
- **Reads first:** `mkt-brand-profile` (niche/voice), `mkt-goals-and-kpis` (saves/comments/follows/reach).
- **Copy:** `mkt-hook-writer` (slide-1 hook), `mkt-caption-writer` (caption + CTA), `mkt-brand-profile` (voice).
- **Images (external to the Advybe connection layer):** `mkt-image-prompt`/`mkt-ideogram`/`mkt-nano-banana` (the slides), `mkt-carousel-writer`
  (if adapting a cross-platform carousel down to 9:16).
- **Publish:** `scheduling-and-queue → the Advybe connection layer` (native PHOTO), `mkt-platform-specs-and-validation`
  (validate-before-publish + the postType/field rules), `mkt-content-calendar`.
- **Reuse/measure:** `mkt-content-recycling` (adapt to IG carousel / Pinterest), `mkt-analytics-and-reporting`
  (native completion/saves readout), `mkt-experimentation-and-ab-testing` (A/B hooks/first slide). **Images stay external.**
