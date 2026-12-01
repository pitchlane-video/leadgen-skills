---
name: smartlead-placement-test
description: Run and interpret an inbox placement test (SmartDelivery) in Smartlead to verify Primary vs. Promotions vs. Spam placement across Gmail, Outlook, and Yahoo. Referenced by deliverability-audit.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Inbox Placement Test (SmartDelivery)

Measure real Primary vs. Promotions vs. Spam placement in Smartlead before scaling or when **`deliverability-audit`** / **`campaign-checkup`** suspects spam filtering.

## Steps
1. **Use real campaign copy:** Test the actual Step 1 subject, body, and a real rendered Pitchlane video thumbnail/link (never a dummy *"hello test"* email—that hides the HTML/link filter trigger). Ask the user for their Step 1 copy if not already in context.
2. **Confirm & trigger:** Confirm test scope and any credit cost, then run SmartDelivery via Smartlead MCP (or guide the user to trigger it in SmartDelivery UI if their tier requires it).
3. **Interpret by provider (Google Workspace, Gmail, Outlook/O365, Yahoo):**
   - **≥ 85% Primary:** Safe to launch/scale.
   - **Promotions-heavy:** Strip extra HTML/links, verify **`smartlead-sender-domain-matching`**, or test plain-text Step 1 + video in Step 2.
   - **Spam on one provider (e.g., Outlook):** Pause or isolate affected mailboxes/provider, re-check **`deliverability-audit`** (DMARC/DKIM/blacklists), and re-test before scaling.
