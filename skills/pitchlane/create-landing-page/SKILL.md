---
name: pitchlane-create-landing-page
description: Create, iterate, preview, and assign a custom Pitchlane video landing page template via the Pitchlane MCP (https://mcp.pitchlane.com/mcp)—starting from user brand/layout requirements and a built-in starter, validating HTML/Liquid/SDK constraints, embedding the pre-built Pitchlane video player and tracked Calendly/SavvyCal widgets, sharing a signed preview for feedback, and assigning to a campaign only after explicit approval.
metadata:
  provider: pitchlane
  status: official
  interface: mcp
---

# Pitchlane — Create & Iterate Video Landing Page

Author a custom single-file HTML/CSS/JS/Liquid landing page template via `https://mcp.pitchlane.com/mcp`, validate it with Pitchlane's static compiler, preview it on an isolated preview origin, iterate from user feedback, and assign it to a campaign once approved.

## Gather Missing Inputs First
If not already provided, ask concisely for:
1. **Brand & visual direction:** Brand colors, light vs dark theme, logo/headline copy, and tone.
2. **Personalization fields:** Which recipient variables to show (e.g. `commonData.firstName`, `commonData.companyName`, or campaign-specific `leadData.<key>` fields — always provide Liquid fallbacks).
3. **Call-to-action & calendar embed:** Scheduling link (Calendly or SavvyCal URL) or external CTA button URL, plus whether to reveal/highlight the CTA at a playback cue (e.g. 15–30s).
4. **Target campaign (optional):** Whether to leave as an unassigned library template first (recommended default) or check against a specific campaign's lead schema.

## Step 1: Discover Starters & Existing Templates
1. Call `get_landing_page_templates` with `{ request: { op: "list" } }` to inspect existing organization templates and built-in starters (`blank@1`, `sales-letter@1`).
2. Call `get_landing_page_templates` with `{ request: { op: "read", ref: { kind: "starter", starterKey: "sales-letter@1" } } }` to read the exact starter HTML and the environment's `docsUrl` (`.../guides/landing-page-sdk-v1`).
3. If editing an existing template used by live campaigns, **always copy to an unassigned draft first** unless the user explicitly asks to edit the shared template in place.

## Step 2: Author the Single-File HTML Template
Follow Pitchlane's Landing Page SDK v1 contract strictly:
- **Do NOT include a `<script>` tag for the Pitchlane SDK.** The Viewer automatically injects the immutable pinned SDK build before author scripts.
- **Exactly one video player mount** on every Liquid branch: `<div data-pitchlane-player></div>`. Style its light DOM via CSS custom properties (e.g. `--pl-accent`, `--pl-control-radius`); never replace the native player.
- **No untrusted external scripts or iframes:** Use inline `<script>` and `<style>`, or only the exact approved calendar provider script (e.g. `https://assets.calendly.com/assets/external/widget.js`).
- **Liquid syntax:** Use output (`{{ ... }}`), `default` filters, and `if`/`elsif`/`else` only. Always give nullable fields a fallback, e.g. `{{ commonData.firstName | default: "your team" }}`.
- **Playback cues:** Register directly via `pitchlane.on("player:cue", { at: 15 }, () => { ... })` (never `"cue"`). Always keep a visible fallback CTA for short videos.
- **Calendar embeds with Pitchlane tracking:** Use the official Calendly/SavvyCal recipe with a fallback link and `window.addEventListener("message", ...)` forwarding verified provider events to `pitchlane.track("calendar_step", ...)` and `pitchlane.track("calendar_booking", { provider: "calendly" })` (never send invitee PII or form payloads).

## Step 3: Validate Before Saving (Fix Every Diagnostic)
1. Call `get_landing_page_templates` with `{ request: { op: "check", ref: { kind: "starter", starterKey: "sales-letter@1" }, sourceHtml } }`.
2. If targeting a specific campaign, also pass `campaignId` (and optionally a `videoId` record ID from `list_videos` with `detail: "ids"`, not `shortId`) so campaign schema visibility (`unknown_campaign_field`) and lead playback are verified.
3. Fix every `severity: "error"` diagnostic (e.g. `forbidden_resource`, `player_mount_count`, `liquid_syntax`, `unknown_sdk_event`, `unknown_campaign_field`) and re-run `check` until `scopes.global.status === "passed"`.

## Step 4: Save Unassigned Draft & Preview
1. Call `save_landing_page_template` with `{ request: { op: "create", name, from: { kind: "starter", key: "sales-letter@1" }, sourceHtml } }`.
2. Saving returns `id`, `versionId`, `revision`, `editorUrl` (Dashboard preview), and a temporary signed `previewUrl` on the isolated preview origin (synthetic fixture, tracking disabled).
3. If you have browser access, open `previewUrl` at desktop and mobile widths, play the sample video, and verify layout and calendar rendering.
4. **HARD STOP — Review & Feedback:** Send the user both `previewUrl` and `editorUrl` and ask for visual/copy feedback. Do **not** assign any campaign until the user approves.

## Step 5: Iterate From Feedback
1. For each round of feedback, check the updated HTML via `get_landing_page_templates` (`op: "check"`), then save via `save_landing_page_template` (`op: "edit"`, passing `templateId` and `sourceHtml`).
2. Share the new revision's `previewUrl`. To revert, use `save_landing_page_template` (`op: "restore"`, passing `templateId` and `versionId`).

## Step 6: Assign to a Campaign (Only After Explicit Approval)
- **Hosted on Pitchlane (default):** Call `update_campaign` with `campaign_id`, `landing_page_hosting: { mode: "viewer", templateId }`, and `landing_page_public_fields` listing the exact lead schema keys referenced via `leadData.*`.
- **Hosted on customer's own website (alternative):** Call `update_campaign` with `landing_page_hosting: { mode: "external", baseUrl: "https://..." }`, then call `get_campaign` to return the auto-generated `landingPageInstallation` embed snippet.
- Optionally subscribe to `CALENDAR_BOOKED` via `create_webhook` if the user wants booking webhook notifications.
