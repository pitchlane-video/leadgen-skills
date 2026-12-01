---
name: smartlead-launch-sequence
description: Push rendered Pitchlane videos and thumbnails from renders/videos.json into a paused Smartlead campaign via the Smartlead MCP (https://mcp.smartlead.ai/mcp), or generate a ready-to-upload Smartlead CSV fallback.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Launch Personalized Video Sequence

Use this skill to move rendered Pitchlane videos (`renders/videos.json`) and email copy (`sequence.md`) into **Smartlead** via its remote MCP server (`https://mcp.smartlead.ai/mcp`), or fall back to a ready-to-import CSV if Smartlead MCP is not connected.

## Prerequisites
- `renders/videos.json` populated from Pitchlane (`RENDERED` videos only—never include failed or pending videos).
- `sequence.md` finalized via **`email-copy`**.
- Sending domains verified (**`smartlead-health-check`** and, if using HTML video thumbnails, **`smartlead-sender-domain-matching`**).

## Step-by-Step Flow

1. **Filter rendered videos:**
   - Read `renders/videos.json` joined with `leads/clean.csv` on lowercase `email`.
   - Exclude any lead whose Pitchlane status is not `RENDERED` or whose `videoUrl` is missing; report excluded leads clearly.
2. **Create or select the Smartlead campaign (PAUSED):**
   - Via Smartlead MCP, create a new campaign (or locate an existing draft campaign) under `client.yaml`'s `smartlead.client_id` if set.
   - Always keep the campaign in **`DRAFTED` / `PAUSED`** state—**never** activate sending automatically.
3. **Configure sequence steps & merge variables:**
   - Load the steps from `sequence.md`.
   - Ensure every custom variable used in the email body (e.g., `{{video_url}}`, `{{video_thumbnail_html}}`) matches the exact custom field keys pushed on each lead.
   - Recommend disabling open tracking (or keeping links minimal) for better inbox placement unless the user explicitly wants open tracking on.
4. **Upload leads (MCP or CSV fallback):**
   - **With Smartlead MCP:** Batch-push leads with standard fields (`email`, `first_name`, `last_name`, `company_name`) and `custom_fields` (`video_url`, `video_thumbnail_html`, `video_id`). Respect Smartlead's skipped/blocklist/unsubscribed response counts and report them.
   - **Without Smartlead MCP:** Write `renders/sequencer-export.csv` with exact column headers matching the sequence variables.
5. **Update state & HARD STOP:**
   - Record `sequencer.campaign_id` and set `status: ready_to_send` in `campaign.yaml`.
   - Show the user a final summary (lead count uploaded, skipped count, sending mailboxes, sequence preview) and wait for explicit approval before activating the campaign.
