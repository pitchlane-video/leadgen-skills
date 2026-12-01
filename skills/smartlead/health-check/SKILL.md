---
name: smartlead-health-check
description: Inspect Smartlead sending mailbox warmup status, daily send limits, bounce rates, and disconnect errors via the Smartlead MCP (https://mcp.smartlead.ai/mcp) before or during a campaign.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Mailbox Health Check

Audit Smartlead mailboxes via `https://mcp.smartlead.ai/mcp` before launching or whenever deliverability dips.

## Steps
1. **List mailboxes:** Pull email accounts for the target campaign (or all active accounts if the user didn't name a campaign).
2. **Check thresholds:**
   - **Connection:** Flag any disconnected / SMTP / IMAP auth error.
   - **Warmup:** Require warmup enabled for ≥ 14 days on new domains and reputation ≥ 95%.
   - **Daily volume:** Flag cold send limits > 30–40/day/inbox.
   - **Bounces:** Flag any mailbox with bounce rate > 3%.
   - **Tracking domain:** Confirm custom tracking domain is verified if tracking is enabled.
3. **Report:** Output `Email | Domain | Connected | Warmup | Daily Limit | Bounce % | Status`. Never pause or edit mailboxes without explicit confirmation; recommend **`smartlead-placement-test`** if reputation is dropping.
