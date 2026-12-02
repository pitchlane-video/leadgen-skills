---
name: smartlead-health-check
description: Inspect Smartlead sending mailbox warmup status, daily send limits, individual bounce reasons, and disconnect errors via the Smartlead MCP (https://mcp.smartlead.ai/mcp) before or during a campaign.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Mailbox Health Check

Audit Smartlead mailboxes via `https://mcp.smartlead.ai/mcp` before launching or whenever deliverability dips.

## Steps
1. **List mailboxes:** Pull email accounts for the target campaign (or all active accounts if the user didn't name a campaign).
2. **Check thresholds per mailbox:**
   - **Connection:** Flag any disconnected / SMTP / IMAP auth error.
   - **Sending domain:** Flag any mailbox sending cold outreach from the user's **primary corporate domain** instead of dedicated sending domains.
   - **Warmup:** Require warmup enabled for ≥ 14 days on new domains and reputation ≥ 95%.
   - **Daily volume:** Flag cold send limits > 30–40/day/inbox.
   - **Bounces (aggregate + individual):** Flag `> 2%` bounce rate as warning and `> 3%` as critical (pause candidate). For any mailbox with bounces, **inspect individual bounce messages / SMTP codes** (e.g., via Master Inbox NDRs or bounced lead records) so you separate bad-list bounces (`550 5.1.1`) from auth (`550 5.7.26`) or reputation/spam blocks (`550 5.7.1`, `550 5.7.350`, `421 4.7.28`).
   - **Tracking:** Open and link/click tracking should ideally be **OFF**; only require a verified custom tracking domain if the user explicitly enabled tracking.
3. **Report:** Output `Email | Domain | Connected | Warmup | Daily Limit | Bounce % | Top Bounce Code | Status`. Never pause or edit mailboxes without explicit confirmation; recommend **`deliverability-audit`** (DNS, spam-list checks, SMTP bounce diagnosis) and/or **`smartlead-placement-test`** for degraded domains/mailboxes.
