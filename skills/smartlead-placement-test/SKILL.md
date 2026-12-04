---
name: smartlead-placement-test
description: Run and interpret an inbox placement test (SmartDelivery) in Smartlead to isolate inbox/domain reputation from copy/HTML triggers across Gmail, Outlook, and Yahoo. Referenced by deliverability-audit.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Inbox Placement Test (SmartDelivery)

Measure real Primary vs. Promotions vs. Spam placement in Smartlead before scaling or when **`deliverability-audit`** / **`campaign-checkup`** suspects spam filtering.

## Steps
1. **Choose the right test copy (isolate inbox vs. copy):**
   - **Inbox / domain health baseline:** Send a normal, plain-text **corporate-style email** (everyday business note, zero links, zero HTML, no sales language) to see whether the mailbox/domain itself lands in Primary.
   - **Campaign copy test:** Test the **actual Email 1** and (if different under **`campaign-design`** Patterns 2–4) the **actual video-bearing step** with a real rendered Pitchlane video (`{{thumbnailEmbed}}`, `{{thumbnailEmbedSmartleadSenderDomain}}`, or `{{video_url}}`).
   - Running the corporate baseline first (or alongside the campaign copy) immediately tells you whether a placement drop is **the inbox/domain** or **the copy/HTML/link**.
2. **Confirm & trigger:** Confirm test scope and any credit cost, then run SmartDelivery via Smartlead MCP (or guide the user to trigger it in SmartDelivery UI if their tier requires it).
3. **Interpret by provider (Google Workspace, Gmail, Outlook/O365, Yahoo):**
   - **≥ 85% Primary on campaign copy:** Safe to launch/scale.
   - **Corporate baseline lands in Spam:** The **inbox or domain reputation / DNS** is the problem (not the copy). Pause/isolate affected mailboxes or provider, run **`deliverability-audit`** (DNS, spam lists, SMTP bounce codes) and **`smartlead-health-check`**, and re-test before scaling.
   - **Corporate baseline lands in Primary, but campaign copy lands in Promotions/Spam:** The **copy, HTML, tracking, or link** is triggering filters. Verify open & click tracking are **OFF**, strip extra HTML/links, move the video out of Email 1 (**`campaign-design`** Patterns 2–4), or optionally configure **`smartlead-sender-domain-matching`**, then re-test.
