---
name: instantly-launch-sequence
description: Push rendered Pitchlane videos and custom-domain thumbnails into a paused Instantly.ai campaign via the Instantly MCP (https://mcp.instantly.ai/mcp), Instantly API v2 (https://api.instantly.ai/api/v2), or a ready-to-upload CSV fallback. Handles Instantly's camelCase merge tags, {{RANDOM | ...}} spintax, first_email_text_only, and Custom Domain hosting (no Sender Domain Matching).
metadata:
  provider: instantly
  status: community
  interface: mcp
---

# Instantly.ai — Launch Video Sequence

Push rendered Pitchlane videos and email copy into **Instantly.ai** via the official Instantly MCP (`https://mcp.instantly.ai/mcp`, header `Authorization: YOUR_API_KEY` or fallback URL `https://mcp.instantly.ai/mcp/YOUR_API_KEY`), Instantly API v2 (`https://api.instantly.ai/api/v2`, Bearer token), or a ready-to-upload CSV fallback. Works standalone from Pitchlane MCP + chat/files, or reads `renders/videos.json` + `sequence.md` if present.

## Critical Instantly Differences (Read Before Building)
- **No Sender Domain Matching on Instantly:** Pitchlane Sender Domain Matching is **Smartlead-only** because Instantly does not expose a `%sender-domain%` variable (only sender name, email, and signature). With Instantly, configure a **Pitchlane Custom Domain** (e.g., `videos.yourdomain.com`) and use **`{{thumbnailEmbed}}`** (or plain-text `{{videoUrl}}`).
- **Default merge tags are camelCase:** Use `{{firstName}}`, `{{lastName}}`, `{{companyName}}`, `{{email}}`—not snake_case (`{{first_name}}`).
- **Custom variables are strictly case-sensitive:** `{{thumbnailEmbed}}` and `{{videoUrl}}` must match the exact key in `custom_variables` (API v2) or the CSV column mapped as **"Custom Variable"**.
- **Spintax requires `RANDOM`:** Always use **`{{RANDOM | option A | option B | option C}}`**—never bare `{a|b|c}`. Instantly also supports LiquidJS conditionals (`{% if ... %} ... {% endif %}`).
- **Plain-text Email 1 + HTML Email 2:** In API v2 (`POST /api/v2/campaigns` / `PATCH /api/v2/campaigns/{id}`), set **`open_tracking: false`**, **`link_tracking: false`**, and for **`campaign-design`** Patterns 2–4 set **`first_email_text_only: true`** + **`text_only: false`** so Email 1 sends as pure plain text while Email 2 renders the HTML `{{thumbnailEmbed}}`. *(Warning: `text_only: true` strips HTML from every step—only use `text_only: true` if sending a plain-text `{{videoUrl}}` link instead of `{{thumbnailEmbed}}`.)*

## Gather Missing Inputs First
If not provided, ask concisely for: Pitchlane campaign (name/ID or video JSON/CSV), target Instantly campaign (new or existing), email sequence copy (or offer to draft via **`campaign-design`** + **`email-copy`**), and sending accounts.

## Steps
1. **Filter rendered videos:** Ensure Pitchlane batch rendering is finished and pull **`RENDERED` videos only** (via Pitchlane `list_videos` or provided file). Never load `NOT_RENDERED`, `ERRORED`, or `ISSUE` leads—exclude and report them clearly.
2. **Create/select paused campaign:** Create or open the Instantly campaign in **draft / paused** state—**never** call `POST /api/v2/campaigns/{id}/activate` (or activate via MCP) automatically.
3. **Wire sequence, tracking & variables:**
   - Set **`open_tracking: false`** and **`link_tracking: false`** by default so Instantly doesn't inject tracking pixels or rewrite Pitchlane video URLs.
   - Set **`first_email_text_only: true`** (and `text_only: false`) when using **`campaign-design`** Patterns 2–4 with `{{thumbnailEmbed}}` in Email 2.
   - Convert standard merge tags to Instantly's camelCase (`{{firstName}}`, `{{companyName}}`), spintax to `{{RANDOM | ...}}` (via **`spintax`** at higher volume), and confirm `{{thumbnailEmbed}}` (served from a Pitchlane Custom Domain) or `{{videoUrl}}` matches the exact `custom_variables` keys being uploaded.
4. **Upload leads:**
   - **Instantly MCP / API v2 (`POST /api/v2/leads/add`):** Batch-push leads (up to **1,000 leads per request**; respect workspace rate limits of 100 req/s and 6,000 req/min) with `email`, `first_name`, `last_name`, `company_name`, and `custom_variables: { thumbnailEmbed, videoUrl, ... }`. Report uploaded vs. skipped counts.
   - **CSV fallback:** Write an Instantly-ready CSV with exact headers and remind the user to map `thumbnailEmbed` as **"Custom Variable"** on import.
5. **HARD STOP:** Run **`pre-launch-check`**, show the final summary (uploaded count, skipped count, sending accounts, tracking & `first_email_text_only` settings, rendered sequence preview), and wait for explicit user approval before activating sends.
