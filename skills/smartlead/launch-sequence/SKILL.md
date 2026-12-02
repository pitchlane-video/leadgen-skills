---
name: smartlead-launch-sequence
description: Push rendered Pitchlane videos and thumbnails into a paused Smartlead campaign via the Smartlead MCP (https://mcp.smartlead.ai/mcp), or generate a ready-to-upload Smartlead CSV fallback.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Launch Video Sequence

Push rendered Pitchlane videos and email copy into **Smartlead** via `https://mcp.smartlead.ai/mcp` (or export a ready-to-upload CSV if Smartlead MCP isn't connected). Works standalone from Pitchlane MCP + chat/files, or reads `renders/videos.json` + `sequence.md` if present.

## Gather Missing Inputs First
If not provided, ask concisely for: Pitchlane campaign (name/ID or video JSON/CSV), target Smartlead campaign (new or existing), email sequence copy (or offer to draft via **`campaign-design`** + **`email-copy`**), and sending mailboxes.

## Steps
1. **Filter rendered videos:** Ensure Pitchlane batch rendering is finished and pull **`RENDERED` videos only** (via Pitchlane `list_videos` or provided file). Never load `NOT_RENDERED`, `ERRORED`, or `ISSUE` leads — exclude and report them clearly.
2. **Create/select paused campaign:** Create or open the Smartlead campaign in **`DRAFTED` / `PAUSED`** state—**never** activate sending automatically.
3. **Wire sequence, tracking & variables:**
   - Load email steps (keep Email 1 plain text for Patterns 2–4 from **`campaign-design`**; use Smartlead `{a|b|c}` syntax via **`spintax`** if sending at higher volume).
   - **Disable open tracking and link/click tracking** by default so Smartlead doesn't inject tracking pixels or rewrite Pitchlane video URLs.
   - Confirm every merge variable matches the exact `custom_fields` keys being uploaded: **`{{thumbnailEmbed}}`** (standard Pitchlane custom domain), **`{{thumbnailEmbedSmartleadSenderDomain}}`** (if using optional **`smartlead-sender-domain-matching`**), with `_<campaignId>` appended if using SUFFIXED export mode, or **`{{video_url}}`** for plain-text links.
4. **Upload leads:**
   - **Smartlead MCP:** Batch-push leads (`email`, `first_name`, `last_name`, `company_name`, `custom_fields`) and report uploaded vs. skipped/blocklist/unsubscribed counts.
   - **No MCP fallback:** Write a Smartlead-ready CSV with exact matching headers.
5. **HARD STOP:** Run **`pre-launch-check`**, show the final summary (uploaded count, skipped count, mailboxes, tracking settings, rendered sequence preview), and wait for explicit user approval before activating sends.
