---
name: campaign-checkup
description: Diagnose why a personalized video cold outreach campaign is not getting results. Isolates whether the bottleneck is deliverability, list quality, subject/thumbnail hook, video pitch, or offer/CTA, and recommends concrete fixes.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

> **Helper scripts:** this is the Markdown-only edition of Leadgen Skills from the Claude plugin directory.
> The `bun run …/scripts/…` helpers mentioned below ship in the full pack at https://github.com/pitchlane-video/leadgen-skills
> (install it with `bunx skills add pitchlane-video/leadgen-skills`). If they are not in the workspace, do the same checks step by step instead.

# Campaign Checkup (Diagnose Low Results)

Run when a campaign isn't getting views, clicks, or replies. Work top-down through the funnel—never guess.

## 1. Gather Facts
- Pull numbers via **`analytics`** (delegating to the user's provider skill, e.g., **`smartlead-analytics`**) or ask for: sent, bounced, video views, average watch-through rate, replies, positive replies.
- Check Pitchlane render status (`list_videos`) to rule out failed renders or broken links.
- **Audit 3–5 actual sent messages** (from the sequencer or user screenshots/exports) alongside each recipient's title, company, website, and rendered video:
  - Check **lead ↔ ICP ↔ offer ↔ video ↔ email copy congruency** (does the spoken pitch and email actually fit the people who received it, or are off-ICP companies / wrong titles slipping through?).
  - Check for broken `{{thumbnailEmbed}}` / `{{thumbnailEmbedSmartleadSenderDomain}}`, blank or unrendered merge tags, or awkward uncleaned company/first names.

## 2. Isolate the Bottleneck
| Pattern | Primary Suspect | Next Action |
|---|---|---|
| **Bounce > 3%** | Unverified / stale list | Re-run **`list-cleaning`**; tighten verification at the lead source. |
| **Views < 5% + near-zero replies** | **Deliverability / spam**, Pattern 1 at high volume, or weak subject/hook | Run **`deliverability-audit`** + provider health/placement skills (`smartlead-health-check`, `smartlead-placement-test`, `smartlead-sender-domain-matching`). Confirm **open/link tracking is OFF**; if sending video in Email 1 at high volume, switch to Patterns 2–4 (**`campaign-design`**) and add semantic **`spintax`**. |
| **Views ≥ 10% + low watch-through** | **First-7-second hook** or broken background | Watch 2–3 rendered videos from their MP4 (`videoFileUrl`; never open `videoUrl`, which counts as a prospect view and skews these numbers): check for weak intros (*"Hi, my name is..."*), dead/cookie-walled backgrounds (report them with **`pitchlane-review-videos`**), or mistimed switches (**`video-script`**, **`pitchlane-time-pages`**). |
| **Views ≥ 10% + strong watch-through + replies < 2%** | **Offer, CTA, or list/script mismatch** | Check pitch length (`> 90s–2m`), verify list ↔ offer ↔ script congruency, and test a lower-friction CTA (**`video-script`**, **`email-copy`**). |
| **"Wrong person / not relevant" replies** | **ICP targeting** | Tighten title, headcount, and industry filters + ICP fit check in **`list-cleaning`** before sourcing more leads. |
| **High Pitchlane render failures** | Dead / bot-blocked URLs | Re-run **`list-cleaning`** (`scripts/check-urls.ts`). |

## 3. Output
Name the **#1 bottleneck** backed by the numbers, give **2–3 prioritized fixes** (no 15-point checklists), and offer to execute fix #1 now.
