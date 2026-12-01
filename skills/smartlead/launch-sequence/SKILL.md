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
If not provided, ask concisely for: Pitchlane campaign (name/ID or video JSON/CSV), target Smartlead campaign (new or existing), email sequence copy (or offer to draft via **`email-copy`**), and sending mailboxes.

## Steps
1. **Filter rendered videos:** Pull `RENDERED` videos only (via Pitchlane `list_videos` or provided file). Exclude any pending/failed lead and report excluded rows clearly.
2. **Create/select paused campaign:** Create or open the Smartlead campaign in **`DRAFTED` / `PAUSED`** state—**never** activate sending automatically.
3. **Wire sequence & variables:** Load email steps and confirm every merge variable (`{{video_url}}`, `{{video_thumbnail_html}}`, etc.) matches the exact `custom_fields` keys being uploaded. Recommend disabling open tracking unless the user explicitly wants it. If using HTML thumbnails, verify **`smartlead-sender-domain-matching`**.
4. **Upload leads:**
   - **Smartlead MCP:** Batch-push leads (`email`, `first_name`, `last_name`, `company_name`, `custom_fields`) and report uploaded vs. skipped/blocklist/unsubscribed counts.
   - **No MCP fallback:** Write a Smartlead-ready CSV with exact matching headers.
5. **HARD STOP:** Show final summary (uploaded count, skipped count, mailboxes, sequence preview) and wait for explicit user approval before activating sends.
