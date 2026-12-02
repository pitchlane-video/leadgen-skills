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
- **Sequencer:** Delegate to the user's sequencer analytics skill (e.g., **`smartlead-analytics`**), or ask them to paste stats / share an exported CSV. Needed: sent, bounced, replies, positive replies, step & variant breakdown.
  - **Open/link tracking should be OFF** for deliverability—treat open/click metrics as intentionally N/A, and **flag it as a deliverability warning** if open or link tracking is still enabled.
- **Pitchlane:** Check rendered vs. failed counts via `list_videos` if connected. Ask the user for campaign **video views** and **average watch-through / completion rate** from the Pitchlane dashboard (Pitchlane's MCP does not expose view analytics yet).

## 2. Normalize Against Real Denominators
Use `delivered = sent - bounced`, and `video_emails_delivered` = delivered count of the **step that actually carried the video** (e.g., Step 2 for Patterns 2–4, not total Step-1 delivered):

| Metric | Healthy Benchmark (Cold Video) |
|---|---|
| Bounce rate (`bounced / sent`) | < 2% (warn > 3%, stop > 5%) |
| Video view rate (`views / video_emails_delivered`) | 8% – 25%+ |
| Total reply rate (`replies / delivered`) | 3% – 8%+ |
| Positive reply rate (`positive / delivered`) | 1% – 3%+ |
| Video-to-reply (`replies / views`) | 15% – 35%+ |

## 3. Interpret Clearly
- Flag low sample size whenever `delivered < 100`.
- Break out Step 1 vs. follow-ups and A/B variants separately.
- Use **watch-through rate** to separate video drop-offs: high views + low watch time points to a **first-7-second hook** problem; high watch time + low replies points to an **offer/CTA** problem.
- If any stage misses benchmark, offer **`campaign-checkup`** to diagnose why.
