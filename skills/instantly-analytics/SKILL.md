---
name: instantly-analytics
description: Pull campaign, per-step, daily, bounce, reply, tracking, and sample Unibox sent-message data from Instantly.ai via the Instantly MCP (https://mcp.instantly.ai/mcp) or API v2 to feed the analytics, campaign-checkup, and deliverability-audit playbooks.
metadata:
  provider: instantly
  status: community
  interface: mcp
---

# Instantly.ai — Campaign Analytics

Pull live Instantly.ai stats via the Instantly MCP (`https://mcp.instantly.ai/mcp`) or API v2 (`https://api.instantly.ai/api/v2`)—used standalone or called by **`analytics`** / **`campaign-checkup`**.

## Steps
1. **Locate campaign:** Use the campaign ID/name given by the user (or list Instantly campaigns via MCP / `GET /api/v2/campaigns` and ask which one).
2. **Fetch metrics & settings:**
   - Pull campaign overview (`GET /api/v2/campaigns/analytics/overview`), detailed analytics (`GET /api/v2/campaigns/analytics`), and per-step breakdown (`GET /api/v2/campaigns/analytics/steps`) for `sent`, `bounced`, `replies`, `positive_replies` / interest statuses, and `unsubscribed`.
   - Check campaign settings (`GET /api/v2/campaigns/{id}`): **`open_tracking` and `link_tracking` should be `false`** by default (flag if enabled; do not treat `0` opens/clicks as a problem when tracking is off). Also note `text_only` and `first_email_text_only`.
   - Identify which step actually carries the Pitchlane video so you report **`video_emails_delivered`** separately from Step-1 plain-text sends.
   - If bounce rate > 2%, pull **per-account daily analytics** (`GET /api/v2/accounts/analytics/daily`) and **actual bounce reasons / SMTP error messages** from Unibox emails so **`deliverability-audit`** can diagnose the exact SMTP codes.
   - When called for **`campaign-checkup`**, pull **3–5 actual sent messages** from Unibox (subject, rendered body, and recipient fields) for the lead ↔ ICP ↔ offer ↔ video ↔ copy congruency audit.
3. **Normalize:** Compute rates using `delivered = sent - bounced` as the denominator (`bounce_rate = bounced / sent`). Return a clean table ready for **`analytics`** or **`campaign-checkup`**.
