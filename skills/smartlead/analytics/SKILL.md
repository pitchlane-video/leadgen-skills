---
name: smartlead-analytics
description: Pull campaign, sequence-step, A/B variant, bounce, click, and reply metrics from Smartlead via the Smartlead MCP (https://mcp.smartlead.ai/mcp) to feed the analytics and campaign-checkup playbooks.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Campaign Analytics

Pull live Smartlead stats via `https://mcp.smartlead.ai/mcp` (used standalone or called by **`analytics`** / **`campaign-checkup`**).

## Steps
1. **Locate campaign:** Use the campaign ID/name given by the user (or list Smartlead campaigns via MCP and ask which one).
2. **Fetch metrics:** Pull `sent`, `bounced`, `opens` (note if tracking is off), `clicks`, `replies`, `positive_replies` / lead categories, `unsubscribed`, plus per-step and per-variant breakdowns. If bounce rate > 2%, also pull per-mailbox bounce counts.
3. **Normalize:** Compute rates using `delivered = sent - bounced` as the denominator (`bounce_rate = bounced / sent`). Return a clean table ready for **`analytics`** or **`campaign-checkup`**.
