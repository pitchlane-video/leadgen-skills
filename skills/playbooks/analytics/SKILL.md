---
name: analytics
description: Pull, normalize, and interpret cold outreach and personalized video funnel metrics across any sequencer and Pitchlane. Delegates tool-specific fetching to provider skills such as smartlead-analytics.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Outbound & Video Analytics

Build a unified funnel report combining sequencer stats and Pitchlane video engagement.

## 1. Collect Data
- **Sequencer:** Delegate to the user's sequencer analytics skill (e.g., **`smartlead-analytics`**), or ask them to paste stats / share an exported CSV. Needed: sent, bounced, clicks, replies, positive replies, step & variant breakdown.
- **Pitchlane:** Check rendered vs. failed counts via `list_videos` if connected. Ask the user for campaign video views / watch rate from the Pitchlane dashboard (Pitchlane's MCP does not expose view analytics yet).

## 2. Normalize Against `delivered = sent - bounced`
| Metric | Healthy Benchmark (Cold Video) |
|---|---|
| Bounce rate (`bounced / sent`) | < 2% (warn > 3%, stop > 5%) |
| Video view rate (`views / delivered`) | 8% – 25%+ |
| Total reply rate (`replies / delivered`) | 3% – 8%+ |
| Positive reply rate (`positive / delivered`) | 1% – 3%+ |
| Video-to-reply (`replies / views`) | 15% – 35%+ |

## 3. Interpret Clearly
- Flag low sample size whenever `delivered < 100`.
- Break out Step 1 vs. follow-ups and A/B variants separately.
- If any stage misses benchmark, offer **`campaign-checkup`** to diagnose why.
