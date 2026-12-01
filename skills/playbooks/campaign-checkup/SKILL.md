---
name: campaign-checkup
description: Diagnose why a personalized video cold outreach campaign is not getting results. Isolates whether the bottleneck is deliverability, list quality, subject/thumbnail hook, video pitch, or offer/CTA, and recommends concrete fixes.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Campaign Checkup (Diagnose Low Results)

Run when a campaign isn't getting views, clicks, or replies. Work top-down through the funnel—never guess.

## 1. Gather Facts
- Pull numbers via **`analytics`** (delegating to the user's provider skill, e.g., **`smartlead-analytics`**) or ask for: sent, bounced, video views, replies, positive replies.
- Check Pitchlane render status (`list_videos`) to rule out failed renders or broken links.

## 2. Isolate the Bottleneck
| Pattern | Primary Suspect | Next Action |
|---|---|---|
| **Bounce > 3%** | Unverified / stale list | Re-run **`list-cleaning`**; tighten verification at the lead source. |
| **Views < 5% + near-zero replies** | **Deliverability / spam** or weak subject/thumbnail | Run **`deliverability-audit`** + provider health/placement skills (`smartlead-health-check`, `smartlead-placement-test`, `smartlead-sender-domain-matching`). Check if open tracking or extra links hurt placement. |
| **Views ≥ 10% + replies < 2%** | **Video pitch, visuals, or offer/CTA** | Watch 2–3 rendered videos: check broken/cookie-walled backgrounds, late page switches (`pitchlane-time-pages`), pitch length > 50s (`video-script`), or high-friction CTA (`email-copy`). |
| **"Wrong person / not relevant" replies** | **ICP targeting** | Tighten title, headcount, and industry filters before sourcing more leads. |
| **High Pitchlane render failures** | Dead / bot-blocked URLs | Re-run **`list-cleaning`** (`scripts/check-urls.ts`). |

## 3. Output
Name the **#1 bottleneck** backed by the numbers, give **2–3 prioritized fixes** (no 15-point checklists), and offer to execute fix #1 now.
