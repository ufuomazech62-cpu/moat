---
name: mkt-video-generation
description: Produce AI video from text or images with scene chaining, video analysis, transcription,
  subtitles, TikTok captions and karaoke captions, voiceover, audio mixing, clipping, stitching, and text
  overlays. Use when the user asks to generate a video, create UGC, scene-chain, add captions or subtitles,
  add narration, stitch clips, clip a podcast highlight, or do any AI video editing.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: hyperfx-ai/marketing-skills
  source-path: skills/video-generation
  tool-layer: advybe-native
  version: 1.0.0
---

# Video Generation & Editing

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


Generate video from text, a start frame, or a structured UGC brief. Review clips, chain shots, and add the narration, captions, or overlays called for by the brief.

## Requirements

- Connect the platform account this skill targets in **Settings → Connections** in Advybe.
- If that account is not connected, tell the user which one to connect and why — never claim an action ran when it did not.
- No external MCP connector is required; this skill runs on Advybe's native tool layer (below).

## Tool surface

| Tool | Purpose | Runs in Background | Surface notes |
| --- | --- | --- | --- |
| `videos_generate` | Generate video from text or a start frame | Yes | Chat, full MCP, CLI |
| `ugc_videos_create` | Generate a creator video from beats and references | Yes | Chat, full MCP, CLI |
| `videos_status_check` | Check a pending video operation by its `operation_id` | No | Chat, full MCP, CLI |
| `tool_job_read` | Poll a pending background job by its `background_job.job_id` | No | Chat, full MCP, CLI |
| `videos_frames_capture` | Save a frame as an image | No | Chat, full MCP, CLI |
| `videos_analyze` | Review visual and audio content | No | Chat, full MCP, CLI |
| `videos_transcribe` | Extract a transcript | No | Chat, full MCP, CLI |
| `videos_subtitles_generate` | Generate an SRT or VTT file | No | Chat, full MCP, CLI |
| `audio_speech_generate` | Generate speech from text | No | Chat, full MCP, CLI |
| `videos_subtitles_burn` | Burn subtitles into the video | No | **Advybe chat only** |
| `videos_captions_burn_highlighted` | Burn TikTok or karaoke-style captions | No | **Advybe chat only** |
| `videos_audio_add` | Replace or mix in an audio track | No | **Advybe chat only** |
| `videos_clips_extract` | Extract a timestamped segment | No | **Advybe chat only** |
| `videos_stitch` | Join multiple clips | No | **Advybe chat only** |
| `videos_text_overlays_add` | Add titles, lower thirds, or calls to action | No | **Advybe chat only** |

## Video Understanding

`videos_analyze(file_id=...)` takes an accessible, stored video file in a supported format and within the tool's size limit. Choose an `analysis_type` based on the task.

- `"general"` (default) describes visual and audio content.
- `"quality_review"` checks for glitches, character drift, or lighting issues.
- `"scene_breakdown"` returns a timestamped breakdown.
- `"comparison"` checks the video against an intended prompt or description.

Use `question` for a specific review request. It takes precedence over the preset prompt.

For a generated clip, wait for completion and take the `video_file_id` from the completed result. Pass that value as `file_id` to the review call. [Waiting for generation](references/generation.md#wait-for-completion)

```python
review = videos_analyze(file_id=completed.video_file_id, analysis_type="quality_review")
```

## Routing table

| The user wants to… | Read first |
| --- | --- |
| Generate a clip or chain several scenes | [Generation and scene chaining](references/generation.md) |
| Generate structured UGC or a creator ad | [UGC modes, templates, and beats](references/ugc-video.md) |
| Write a prompt for a specific model | [Video prompting](references/video-prompting.md) |
| Add subtitles, captions, narration, or overlays, or clip a video | [Post-production](references/post-production.md) |
| Produce narrated UGC or turn a podcast into shorts | [End-to-end workflows](references/workflows.md) |

## Best Practices

1. Plan each shot around the selected model's duration and keep the same model, framing, and visual anchors across chained shots.
2. Review generated clips with `videos_analyze` before chaining or stitching. Check the finished video for timing, continuity, and readable captions where requested.
3. Change one major element at a time when iterating, such as lighting, camera direction, or action.
4. In Advybe chat, finished videos render automatically. On MCP or CLI, return the output URL or stored file ID so the user can open or download the clip.

## Out of scope

- For image generation or branded ad packs, use [Image Generation](../mkt-image-generation/SKILL.md) or [Ad Creative Generation](../mkt-ad-creative-generation/SKILL.md).
- For publishing finished videos, use the `mkt-tiktok`, `mkt-instagram`, or `mkt-linkedin` skill.
- For launching paid campaigns, use the `mkt-google-ads`, `mkt-meta-ads`, or `mkt-tiktok-ads` skill.

<!-- advybe-execution-layer -->
## Execution layer — video-generation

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
