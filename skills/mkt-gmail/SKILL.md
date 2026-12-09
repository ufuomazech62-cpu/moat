---
name: mkt-gmail
description: Manage Gmail end-to-end — send, reply, search, drafts, labels, attachments, and inbox organization.
  Use when the user wants to send or reply to email, clean up an inbox, build label systems, manage drafts,
  or pull attachments.
user-invocable: true
argument-hint: ''
action-sets: []
allowed-tools: []
metadata:
  license: MIT
  source: hyperfx-ai/marketing-skills
  source-path: skills/gmail
  tool-layer: advybe-native
  version: 1.0.0
---

# Gmail Email Management

## Tool layer in Advybe

Tool names in this skill are canonical operation names (e.g. `<provider>_<action>`). Run them with Advybe's own capabilities — not an external MCP connector:

- Research, discovery and scraping → `web_search`, `web_fetch`.
- Provider APIs → `http_request`, using credentials from the connected account in **Settings → Connections**.
- Creative → `generate_image`, `generate_video`.
- Artifacts and files → `read_file`, `write_file`, `run_shell` where needed.

Check the capability catalog in your system prompt for the actions actually available this session. If a needed account or action is unavailable, say which account to connect and what this skill would do once it is connected. Never simulate a tool call or invent its result.


This skill provides comprehensive guidance for managing Gmail emails, labels, and organization.

## Requirements

- Connect the platform account this skill targets in **Settings → Connections** in Advybe.
- If that account is not connected, tell the user which one to connect and why — never claim an action ran when it did not.
- No external MCP connector is required; this skill runs on Advybe's native tool layer (below).

## Label Operations - Critical Distinctions

### ADD LABEL (keeps email in current location + adds new label)
- Use: `gmail_labels_add`
- Use case: Adding labels WITHOUT moving the email from its current location
- Example: Email stays in INBOX and also gets labeled "Important"

### MOVE TO LABEL (removes from INBOX + adds to target label)
- Use: `gmail_messages_move_to_label`
- Use case: Moving email OUT of inbox and INTO a specific label/folder
- Example: Email is removed from INBOX and moved to "Archive" or "Work"
- This performs TWO operations: removes INBOX label + adds target label

### REMOVE LABEL (removes specific label)
- Use: `gmail_labels_remove`
- Use case: Removing labels from an email
- Can remove any label including INBOX

## Getting Label IDs

**CRITICAL**: Most Gmail label operations require label IDs, NOT label names.
- Always call `gmail_labels_list` first to get available labels and their IDs
- Label IDs look like: "Label_123", "Label_456", or system labels: "INBOX", "SENT", "TRASH"
- Never guess or make up label IDs

## Common Workflows

### Email Triage/Organization
1. Call `gmail_labels_list` to see available labels
2. Call `gmail_messages_list` to get emails
3. Use `gmail_messages_move_to_label` to move emails from INBOX to appropriate labels

### Adding Categories (keep in inbox)
1. Call `gmail_labels_list` to get label IDs
2. Use `gmail_labels_add` to categorize emails while keeping them in INBOX

### Creating New Labels
- Use `gmail_labels_create` if the desired label doesn't exist
- Returns the new label's ID for immediate use

## Searching and Listing Messages

**gmail_messages_list** supports full Gmail search query syntax:
- `query` parameter accepts the same syntax as Gmail's search box
- Examples: `"is:unread"`, `"from:user@example.com"`, `"has:attachment subject:invoice"`
- Combine operators: `"from:user@example.com is:unread has:attachment"`
- With no `query`, the tool adds `-in:draft`. When you pass a `query`, add `-in:draft` to it yourself
- The `label` parameter takes the label NAME (or INBOX, SENT, SPAM, TRASH, CATEGORY_*), not a `Label_…` ID. An ID is ignored with no error

## Drafts Workflow

### Creating and sending draft emails
1. `gmail_drafts_create` - Create initial draft
2. `gmail_drafts_update` - Edit existing draft (optional)
3. `gmail_drafts_send` - Send the draft as email

### Managing drafts
- `gmail_drafts_list` - List all draft emails
- `gmail_drafts_get` - Get a specific draft by ID
- `gmail_drafts_delete` - Delete a draft without sending

### When to use drafts vs direct send
- Use `gmail_messages_send` for immediate one-step sending
- Use the draft workflow when a person must review or edit the email before it is sent
- To send later, pass `scheduled_at="<ISO datetime>"` to `gmail_messages_send`; a draft does not schedule

### Replies
- `gmail_messages_reply(message_id=..., body=..., reply_all=False)` sends a reply at once
- `gmail_drafts_create(reply_to_message_id=..., mode="reply", body=...)` drafts a reply; `mode` is also `"reply_all"`, or `"forward"` with `to`

## Email Actions - Important Distinctions

### Archive vs Trash
- `gmail_messages_archive` - Removes from INBOX but keeps in "All Mail" (recoverable, not deleted)
- `gmail_messages_trash` - Moves to Trash folder (will be auto-deleted after 30 days)
- Archive is the preferred way to "clean up" inbox while keeping emails

### Attachments
- `gmail_attachments_get` - Download attachments from received emails
- To attach files, pass their workspace file IDs in `file_ids`, not `/files/...` paths (`files_create` returns the `file_id`). An unknown ID is skipped with no error, so check each ID before you send

## Tool Selection Quick Reference

| Action | Tool |
|--------|------|
| Add label X | `gmail_labels_add` |
| Move to label X | `gmail_messages_move_to_label` |
| Remove from inbox | `gmail_messages_move_to_label` (move to target) OR `gmail_labels_remove` (just remove INBOX) |
| Archive email | `gmail_messages_archive` (preferred for cleanup) |
| Delete/trash email | `gmail_messages_trash` |
| Send email now | `gmail_messages_send` |
| Send email later | `gmail_messages_send` with `scheduled_at="<ISO datetime>"` |
| Reply now | `gmail_messages_reply` |
| Draft a reply or forward | `gmail_drafts_create` with `reply_to_message_id` |

<!-- advybe-execution-layer -->
## Execution layer — gmail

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
