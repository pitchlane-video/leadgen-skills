---
name: smartlead-analytics
description: Pull campaign, sequence-step, A/B variant, bounce, click, and reply metrics from Smartlead via the Smartlead MCP (https://mcp.smartlead.ai/mcp) to feed the generic analytics and campaign-checkup playbooks.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Campaign Analytics

Use this skill whenever the **`analytics`** or **`campaign-checkup`** playbook needs live metrics from Smartlead (`https://mcp.smartlead.ai/mcp`).

## Step-by-Step Flow

1. **Identify the campaign:**
   - Read `sequencer.campaign_id` from `campaign.yaml` (or list Smartlead campaigns by name via Smartlead MCP if not recorded yet).
2. **Pull top-level & granular stats via Smartlead MCP:**
   - Campaign summary: `sent_count`, `unique_sent_count`, `bounce_count`, `open_count` (note if open tracking is disabled), `click_count`, `reply_count`, `positive_reply_count` / lead category breakdown, `unsubscribed_count`.
   - Per-step and per-variant breakdown (Step 1 vs. Step 2 vs. Step 3, Subject A vs. Subject B).
   - Per-mailbox bounce breakdown if total bounce rate exceeds 2%.
3. **Return normalized metrics:**
   - Compute exact rates (`bounce_rate`, `click_rate`, `reply_rate`, `positive_reply_rate`) using `delivered = sent - bounced` as the denominator.
   - Hand the normalized table back to **`analytics`** (for unified reporting with Pitchlane views) or **`campaign-checkup`** (for bottleneck diagnosis).
