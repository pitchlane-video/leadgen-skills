---
name: smartlead-analytics
description: Pull campaign, sequence-step, A/B variant, bounce, reply, tracking, and sample sent-message data from Smartlead via the Smartlead MCP (https://mcp.smartlead.ai/mcp) to feed the analytics, campaign-checkup, and deliverability-audit playbooks.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Campaign Analytics

Pull live Smartlead stats via `https://mcp.smartlead.ai/mcp` (used standalone or called by **`analytics`** / **`campaign-checkup`**).

## Steps
1. **Locate campaign:** Use the campaign ID/name given by the user (or list Smartlead campaigns via MCP and ask which one).
2. **Fetch metrics & settings:**
   - Pull `sent`, `bounced`, `replies`, `positive_replies` / lead categories, `unsubscribed`, plus per-step and per-variant breakdowns.
   - Check tracking settings: **open and link/click tracking should be OFF** by default (flag if enabled; do not treat `0` opens/clicks as a problem when tracking is off).
   - Identify which step actually carries the Pitchlane video so you report **`video_emails_delivered`** separately from Step-1 plain-text sends.
   - If bounce rate > 2%, also pull **per-mailbox bounce counts** and **actual bounce reasons / SMTP error messages** (from bounced lead records or Master Inbox bounce notifications) for **`deliverability-audit`**.
   - When called for **`campaign-checkup`**, pull **3–5 actual sent messages** (subject, rendered body, and recipient fields) for the lead ↔ ICP ↔ offer ↔ video ↔ copy congruency audit.
3. **Normalize:** Compute rates using `delivered = sent - bounced` as the denominator (`bounce_rate = bounced / sent`). Return a clean table ready for **`analytics`** or **`campaign-checkup`**.
