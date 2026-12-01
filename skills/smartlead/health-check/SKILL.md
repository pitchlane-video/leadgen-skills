---
name: smartlead-health-check
description: Inspect Smartlead sending mailbox warmup status, daily send limits, bounce rates, and disconnect errors via the Smartlead MCP (https://mcp.smartlead.ai/mcp) before or during a campaign.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Mailbox & Sender Health Check

Use this skill before launching a campaign or when **`campaign-checkup`** / **`deliverability-audit`** suspects mailbox issues in Smartlead.

## Step-by-Step Flow

1. **List connected email accounts** assigned to the campaign (or client) via Smartlead MCP.
2. **Audit each mailbox against healthy thresholds:**
   - **Connection status:** Flag any disconnected / SMTP / IMAP auth failures immediately.
   - **Warmup status & reputation:** Warmup must be **enabled** and running for at least **14 days** on new domains; flag warmup reputation scores < 95% or high spam-folder landings in warmup stats.
   - **Daily sending volume:** Flag cold mailboxes exceeding ~30–40 cold emails/day/inbox.
   - **Bounce rate:** Flag any individual mailbox with bounce rate > 3% so it can be paused before dragging down the whole domain.
   - **Custom tracking domain:** Confirm custom tracking domain is verified if link/open tracking is enabled.
3. **Report & recommend actions:**
   - Output a per-mailbox status table (`Email | Domain | Connected | Warmup Rep | Daily Limit | Status`).
   - Never disconnect or modify mailboxes without user confirmation; propose pausing unhealthy inboxes and running **`smartlead-placement-test`** if inbox reputation is dropping.
