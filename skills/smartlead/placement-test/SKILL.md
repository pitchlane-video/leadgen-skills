---
name: smartlead-placement-test
description: Run and interpret an inbox placement test (SmartDelivery) in Smartlead to verify Primary vs. Promotions vs. Spam placement across Gmail, Outlook, and Yahoo. Referenced by the deliverability-audit playbook.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Inbox Placement Test (SmartDelivery)

Use this skill when **`deliverability-audit`** or **`campaign-checkup`** needs ground-truth inbox placement data—not just DNS checks—using Smartlead's SmartDelivery placement testing.

## Step-by-Step Flow

1. **Test the REAL email, not a dummy "hello" test:**
   - Pull the actual Step 1 subject line and body from `workspace/.../sequence.md`, including a real rendered Pitchlane video thumbnail/link from `renders/videos.json` (using a dummy test lead).
   - Testing without the actual HTML thumbnail/link hides the #1 trigger of spam filtering in video campaigns.
2. **Confirm test scope & run:**
   - Select the sending mailboxes/domains being audited.
   - Run the SmartDelivery placement test via Smartlead MCP (or walk the user through triggering it in Smartlead SmartDelivery if their plan/MCP tier requires UI trigger) and confirm any test credit usage first.
3. **Interpret results by provider (Google Workspace, Gmail, Outlook/O365, Yahoo):**
   - **≥ 85% Primary:** Safe to launch / scale.
   - **Promotions tab heavy:** Simplify HTML, remove extra links/signatures, verify **`smartlead-sender-domain-matching`**, or test plain-text Step 1 with video in Step 2.
   - **Spam heavy on one provider (e.g., Outlook only):** Isolate sending to healthy providers, pause affected mailboxes, and re-check **`deliverability-audit`** (DMARC/DKIM/blacklists).
4. **Recommend next step:**
   - Never scale sending volume on domains landing in Spam; summarize exact remediation steps and schedule a re-test after fixes.
