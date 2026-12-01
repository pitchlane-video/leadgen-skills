---
name: analytics
description: Pull, normalize, and interpret cold outreach and personalized video funnel metrics across any sequencer and Pitchlane. Delegates tool-specific metric fetching to provider analytics skills such as smartlead-analytics.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Outbound & Video Analytics Playbook

Use this playbook to produce a clear, apples-to-apples funnel report combining your **email sequencer** metrics and **Pitchlane** video engagement.

## Step 1 — Gather Data from Provider Skills

1. **Sequencer metrics:** Delegate to the user's sequencer analytics skill (e.g., **`smartlead-analytics`**) or ask for an exported CSV if no MCP/API is connected. Collect:
   - Sent, Delivered, Bounced (bounce rate %)
   - Opens (if tracked — note open tracking can be noisy or turned off for deliverability)
   - Clicks (video thumbnail/link clicks)
   - Replies & Positive Replies (positive reply rate %)
   - Breakdown by sequence step & A/B variant
2. **Pitchlane render & video engagement:**
   - Use Pitchlane MCP (`list_videos`) to check rendered vs. failed video counts.
   - Note: Pitchlane's MCP does not currently expose per-video view analytics directly—ask the user for the campaign's video view count / watch rate from the Pitchlane dashboard (or their CSV export) if you need view-to-reply correlation.

## Step 2 — Compute the Unified Funnel

Present a single clean funnel table:

| Stage | Metric | Healthy Benchmark (Cold Video) |
|---|---|---|
| Delivery | Bounce rate | < 2% (warn > 3%, stop > 5%) |
| Interest | Video view rate (views / delivered) | 8% – 25%+ |
| Conversion | Total reply rate | 3% – 8%+ |
| Conversion | Positive reply rate | 1% – 3%+ |
| Video → Reply | Replies / video views | 15% – 35%+ |

## Step 3 — Highlight Signal vs. Noise

* Always state sample size: do not draw strong conclusions on < 100 delivered emails.
* Compare **Step 1 vs. follow-ups** and **A/B variants** separately.
* If any stage is clearly below benchmark, offer to run **`campaign-checkup`** to diagnose the root cause.
