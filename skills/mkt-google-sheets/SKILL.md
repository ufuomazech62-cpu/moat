---
name: mkt-google-sheets
description: Safe workflow for reading, mapping, and writing Google Sheets without shifting columns or
  overwriting the wrong ranges. Use when the user wants to read, update, or append spreadsheet data, fix
  sheet structure, or sync data into Google Sheets.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: hyperfx-ai/marketing-skills
  source-path: skills/google-sheets
  tool-layer: advybe-native
  version: 1.0.0
---

# Google Sheets Writing

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


Use this skill whenever you need to write structured data into an existing spreadsheet.

## Requirements

- Connect the platform account this skill targets in **Settings → Connections** in Advybe.
- If that account is not connected, tell the user which one to connect and why — never claim an action ran when it did not.
- No external MCP connector is required; this skill runs on Advybe's native tool layer (below).

## Core Rule

Always:
1. inspect the workbook and target worksheet
2. find the real header row
3. map fields by header name
4. verify the destination range
5. write
6. read back sample rows to confirm alignment

## Critical Failure Modes To Avoid

- Do not assume row 1 is the real header row.
- Do not assume column `A` is the first business/data column.
- Do not treat helper cells like `Total`, notes, formulas, merged labels, or spacer columns as real headers.
- Do not overwrite a broad range before checking existing data and layout.
- Do not claim success until you read back the written cells.

## Required Workflow

### Step 1: Inspect workbook structure

If the user gave a link, the `spreadsheet_id` is the part after `/d/` in it. If the user gave only a name, call `google_sheets_list` and take the `id` whose `title` matches.

Start with:
- `google_sheets_get`: it lists every worksheet with its size

Confirm:
- worksheet title
- row/column counts
- whether there are multiple candidate tabs

### Step 2: Read enough context to find the real headers

Read more than one row when structure is unknown.

Typical pattern:
- `google_sheets_values_get(..., range="Sheet1!A1:Z5")`

Look for:
- true column labels
- helper columns before the real table
- title rows, totals, formulas, blank separators

If the first row contains labels like `Total`, `Notes`, or other non-record metadata, do not anchor your write range to that row alone.

### Step 3: Build a header map

Map your source fields to actual sheet headers by name, not memory.

Example:
- source field `business_name` -> sheet header `Business Name`
- source field `contact_email` -> sheet header `Owner (s) Email`

If a required header is missing or ambiguous, stop and ask the user instead of guessing.

### Step 4: Choose the safest write strategy

Use:
- `google_sheets_values_update` for one verified contiguous range
- `google_sheets_values_batch_update` for multiple verified ranges

Prefer narrow writes over large blanket writes.

There is no append tool. To add rows, read the key column of the table (for example `Sheet1!B:B`) with `google_sheets_values_get`; the first empty row is the row after the last one it returns. Write from that row with `google_sheets_values_update`, in the mapped columns only. The sheet grows to fit by itself.

## Write Rules

- Only write columns you have positively mapped.
- Leave unrelated columns untouched.
- When a sheet contains helper columns before the table, start writing at the true mapped column, not column `A`.
- If a field is intentionally blank, write a blank value only to that verified column.
- Use `RAW` unless the user explicitly wants formulas or Sheets parsing behavior.

## Verification Is Mandatory

Immediately after writing:
1. read back the exact written range
2. inspect at least 2-3 sample rows
3. confirm each field landed under the intended header

If the read-back is misaligned, acknowledge it and correct it before reporting success.

## Recommended Tool Pattern

1. `google_sheets_get`
2. `google_sheets_values_get` on a header-discovery range such as `A1:Z5`
3. optional `google_sheets_values_batch_get` for existing data + destination area
4. `google_sheets_values_update` or `google_sheets_values_batch_update`
5. `google_sheets_values_get` on the written range for verification

## Example Mindset

Bad:
- “I saw `Business Name` near the start, so I will write `A2:F51`.”

Good:
- “The first visible row includes `Total: 7` in column `A`, while `Business Name` is actually in column `B`, so I will map the write range from `B` onward and verify it after writing.”

<!-- advybe-execution-layer -->
## Execution layer — google-sheets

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
