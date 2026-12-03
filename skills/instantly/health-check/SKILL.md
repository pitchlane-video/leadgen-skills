---
name: instantly-health-check
description: Inspect Instantly.ai sending account warmup status, vitals, daily send limits, individual bounce reasons, and connection errors via the Instantly MCP (https://mcp.instantly.ai/mcp) or API v2 before or during a campaign.
metadata:
  provider: instantly
  status: community
  interface: mcp
---

# Instantly.ai — Account Health Check

Audit Instantly.ai sending accounts via the Instantly MCP (`https://mcp.instantly.ai/mcp`) or API v2 (`https://api.instantly.ai/api/v2`) before launching or whenever deliverability dips.

## Steps
1. **List accounts & warmup stats:** Pull sending accounts (`GET /api/v2/accounts`), warmup analytics (`POST /api/v2/accounts/warmup-analytics`), daily account performance (`GET /api/v2/accounts/analytics/daily`), and vitals (`POST /api/v2/accounts/test/vitals`) for the target campaign (or all active accounts if no campaign was named).
2. **Check thresholds per account:**
   - **Connection / vitals:** Flag any disconnected, SMTP/IMAP auth, or vitals check failure.
   - **Sending domain:** Flag any account sending cold outreach from the user's **primary corporate domain** instead of dedicated secondary domains.
   - **Warmup:** Require warmup enabled for ≥ 14 days on new domains and warmup health/score ≥ 95%.
   - **Daily volume:** Flag cold send limits > 30–40/day/inbox.
   - **Bounces (aggregate + individual):** Flag `> 2%` bounce rate as warning and `> 3%` as critical (pause candidate). For any account with bounces, **inspect individual bounce messages / SMTP codes** via Unibox so you separate bad-list bounces (`550 5.1.1`) from auth (`550 5.7.26`) or reputation/spam blocks (`550 5.7.1`, `550 5.7.350`, `421 4.7.28`).
   - **Tracking:** `open_tracking` and `link_tracking` should ideally be **OFF**; only require a verified custom tracking domain if the user explicitly enabled tracking.
3. **Report:** Output `Email | Domain | Connected | Warmup | Daily Limit | Bounce % | Top Bounce Code | Status`. Never pause or edit accounts without explicit confirmation; recommend **`deliverability-audit`** (DNS, spam-list checks, SMTP bounce diagnosis) and/or **`instantly-placement-test`** for degraded domains/accounts.
