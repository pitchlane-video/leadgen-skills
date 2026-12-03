---
name: instantly-placement-test
description: Run and interpret an Instantly.ai Inbox Placement test via the Instantly MCP (https://mcp.instantly.ai/mcp) or API v2 to isolate inbox/domain reputation from copy/HTML triggers across Gmail, Outlook, and Yahoo. Referenced by deliverability-audit.
metadata:
  provider: instantly
  status: community
  interface: mcp
---

# Instantly.ai — Inbox Placement Test

Measure real Primary vs. Promotions vs. Spam placement in Instantly.ai before scaling or when **`deliverability-audit`** / **`campaign-checkup`** suspects spam filtering.

## Steps
1. **Choose the right test copy (isolate inbox vs. copy):**
   - **Inbox / domain health baseline:** Send a normal, plain-text **corporate-style email** (everyday business note, zero links, zero HTML, no sales language) to see whether the account/domain itself lands in Primary.
   - **Campaign copy test:** Test the **actual Email 1** and (if different under **`campaign-design`** Patterns 2–4) the **actual video-bearing step** with a real rendered Pitchlane video (`{{thumbnailEmbed}}` on a Pitchlane Custom Domain, or plain-text `{{videoUrl}}`).
   - Running the corporate baseline first (or alongside the campaign copy) immediately tells you whether a placement drop is **the inbox/domain** or **the copy/HTML/link**. When a user asks for a quick test email, explain both halves up front and ask for their actual campaign copy (including the video-bearing step) alongside confirming the baseline test.
2. **Confirm & trigger:** Confirm test scope and any plan/credit usage, then create the test via Instantly MCP / API v2 (`POST /api/v2/inbox-placement-tests` with `name`, `email_subject`, `email_body`, `type`) and read results via `GET /api/v2/inbox-placement-analytics`, `POST /api/v2/inbox-placement-analytics/stats-by-test-id`, and `POST /api/v2/inbox-placement-analytics/deliverability-insights`.
3. **Interpret by provider (Google Workspace, Gmail, Outlook/O365, Yahoo):**
   - **≥ 85% Primary on campaign copy:** Safe to launch/scale.
   - **Corporate baseline lands in Spam:** The **inbox or domain reputation / DNS** is the problem (not the copy). Pause/isolate affected accounts or provider, run **`deliverability-audit`** (DNS, spam lists, SMTP bounce codes) and **`instantly-health-check`**, and re-test before scaling.
   - **Corporate baseline lands in Primary, but campaign copy lands in Promotions/Spam:** The **copy, HTML, tracking, or link** is triggering filters. Verify `open_tracking: false` and `link_tracking: false`, set `first_email_text_only: true` and move the video out of Email 1 (**`campaign-design`** Patterns 2–4), and confirm videos are hosted on a **Pitchlane Custom Domain** (note: Sender Domain Matching is Smartlead-only and not available on Instantly), then re-test.
