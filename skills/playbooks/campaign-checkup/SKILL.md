---
name: campaign-checkup
description: Diagnose why a personalized video cold outreach campaign is not getting results. Isolates whether the bottleneck is deliverability, list quality, subject/thumbnail hook, video pitch, or offer/CTA, and recommends concrete fixes.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Campaign Checkup (Underperformance Diagnosis)

Run this playbook whenever a user says *"my campaign isn't getting views / clicks / replies"* or *"results dropped off."* Never guess—work top-down through the funnel to isolate the exact drop-off layer.

## Step 1 — Pull the Numbers
1. Run **`analytics`** (which delegates to the user's provider skill, e.g., **`smartlead-analytics`**) to get delivered, bounce %, video views, clicks, and replies.
2. Check Pitchlane render health (`list_videos`) to verify videos actually rendered cleanly and didn't ship broken links or blank thumbnails.

## Step 2 — Diagnose by Funnel Pattern

| Symptom | Most Likely Bottleneck | Next Diagnostic / Fix |
|---|---|---|
| **Bounce rate > 3%** | Unverified list or stale data | Re-run **`list-cleaning`** and tighten verification in your lead source (e.g., `getleads-source-leads`). |
| **Low views (< 5% of delivered) + near-zero replies** | **Deliverability / spam placement** or weak subject/thumbnail hook | Run **`deliverability-audit`** + provider health/placement skills (`smartlead-health-check`, `smartlead-placement-test`, `smartlead-sender-domain-matching`). Check whether open tracking or extra links are hurting placement. |
| **Healthy views (10%+) but low replies (< 2%)** | **Video pitch, background page, or offer/CTA** | Watch 2–3 rendered videos. Check if background websites look broken/cookie-walled, if page timing cuts too late (`pitchlane-time-pages`), if the pitch runs > 50s (`video-script`), or if the CTA asks for too much friction (`email-copy`). |
| **Replies are mostly "not relevant" / "wrong person"** | **ICP targeting** | Tighten title, headcount, and industry filters in `offer.yaml` and re-source leads. |
| **High renders failed in Pitchlane** | Dead or bot-blocked URLs | Re-run **`list-cleaning`** (`scripts/check-urls.ts`) before re-queuing. |

## Step 3 — Deliver a Focused Action Plan
- Name the **#1 bottleneck** backed by the actual numbers.
- Recommend at most **2–3 concrete fixes** in priority order (never a generic 15-item checklist).
- Offer to execute the first fix right away using the relevant skill.
