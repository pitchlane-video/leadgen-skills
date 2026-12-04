---
name: video-script
description: "Interactively design a Pitchlane page plan (Page 1 always dynamic) and write one or more spoken video pitch scripts (ideally <= 90s, max 2m) in stages: ICP & list check -> dynamic/static pages & outro -> 2-3 script variations per section -> recording guide. Supports segment-specific scripts and bold A/B test variants."
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Pitchlane Video Script

Guide the user step-by-step from their **lead list** to one or more ready-to-record Pitchlane scripts. Never dump a single unvalidated script upfront—follow the strict decision order below (**ICP & List → Page Plan → Script Variations → Final Script(s) & Recording Guide**) so every page is backed by real lead data and every section is co-crafted.

## Hard Rules (Never Violate)
1. **NEVER say the prospect's name (or company name):** One recording covers the entire segment—saying a name breaks Pitchlane. Name/company personalization belongs in the email and video title, never in the audio.
2. **Page 1 MUST be a dynamic page:** Always open on a per-prospect dynamic URL (e.g., their website, LinkedIn profile, or a verified segment-specific URL like `pricing_page` or `careers_page`).
3. **Length:** Ideally **<= 90 seconds** (~120–210 spoken words at ~140 wpm), **hard max 2 minutes** (~280 words). Avoid ultra-short <30s scripts that feel rushed and deliver no value.
4. **First 7 seconds (the Hook) make or break the watch:**
   - **Bad hooks to avoid:** *"Hi, my name is..."*, *"I'm the founder of..."*, *"Hope you're doing well..."*, *"Thanks for taking a minute to watch..."*, *"I wanted to reach out because..."*
   - **Good hook patterns:**
     - *Direct category observation:* *"I was just looking at your site—most [ICP] teams we talk to are leaking pipeline right here..."*
     - *Result + curiosity:* *"We just helped a [similar company] cut [pain] in half in 30 days, and pulling up your site I spotted the same opportunity..."*
     - *Verified-page callout (when Page 1 is a specific URL column like `pricing_page`):* *"Pulling up your pricing page here—there's one change we've seen lift demo conversions right away..."*
5. **Only reference what is guaranteed on screen—and NEVER mention scrolling:** Every visual cue must match what is *actually* loaded for every lead in that campaign. If a segment has a verified URL column (e.g., `pricing_page`), referencing that page directly is strong personalization; never reference elements that won't exist across all leads, and **never narrate scrolling** (*"as I scroll down your site..."*)—scrolling is configured tastefully in page timings (`pitchlane-time-pages`), not spoken aloud.
6. **CTA options:** Booking a call (e.g., via the Pitchlane landing-page calendar) is common and works well—support it cleanly, while also offering lower-friction alternatives (e.g., *"reply 'yes' and I'll send the 2-minute breakdown"*, *"happy to share the template if useful"*).
7. **Spoken style:** Short sentences, plain language, zero corporate buzzwords.
8. **Templates & inspiration:** You may consult script templates on Pitchlane's help center (`https://helpdesk.pitchlane.com/`) for structure/ideas, updating them to obey every hard rule above.

## Decision Order (Run One Stage at a Time)

### Stage 1 — ICP, Offer & Lead List Check
Start from the **lead list**, not the script:
- If a cleaned lead CSV exists, inspect a 10–15 row sample (titles, companies, URL columns) to verify who is actually on the list and which URL columns are populated (`website`, `linkedin_url`, `pricing_page`, etc.).
- Gather any missing inputs: target persona, core problem/offer, proof/case studies available, and preferred CTA.
- Confirm congruency between the list, offer, and message.

### Stage 2 — Page & Outro Plan (and Segmentation / A/B Plan)
Design the background sequence *before* writing words:
1. **Dynamic Page 1 (mandatory) + any additional dynamic pages:** Confirm every dynamic page maps to a populated column in the lead list (or has a clean fallback URL).
   - **Split rule:** If a meaningful slice of leads lacks a dynamic URL (e.g., only half have `pricing_page` or `linkedin_url`) and has no good fallback, **split into separate campaigns/scripts** tailored to what's actually on screen.
2. **Static pages (actively suggest):** Proactively ask what static assets can strengthen proof and visual variety—e.g. a **case study page**, a specific page on the user's **own website**, a **presentation/deck slide**, or a **custom graphic** built from a tweet, testimonial, or screenshot (delegate to **`case-study-visual`**).
3. **Outro video (optional):** Suggest a short reusable **demo or outro video** at the end if the user has a pre-recorded walkthrough or CTA clip they want stitched onto every video.
4. **Multiple scripts / A/B test (optional):** Ask whether they want a single script, separate scripts per list segment, or an **A/B test with meaningfully different video styles** (e.g., punchy 45s direct-pitch vs. 90s case-study walkthrough, or website-only vs. website + custom proof slide + demo outro—never tiny wording tweaks).
5. Confirm the ordered page plan(s) and estimated durations before drafting.

### Stage 3 — Script Variations (2–3 Options per Section)
Present **2–3 distinct options** for each section and let the user pick, mix, or refine:
1. **Hook (first 7 seconds):** 2–3 genuinely engaging openers (zero bad-hook intros).
2. **Core Value & Proof (Page 1 → Static Page / Case Study):** 2–3 angles with clear verbal cues (`[SWITCH -> PAGE 2]`, etc.) so **`pitchlane-time-pages`** can lock onto the exact transcript timestamp.
3. **CTA:** 2–3 options (including both a direct call-booking option if desired and lower-friction alternatives).

### Stage 4 — Final Script(s) & Recording Guide
Once the user picks their preferred options, output for each script/segment/variant:
1. **Confirmed Page Plan** (Page 1 dynamic column + any extra dynamic/static/outro pages + est. seconds).
2. **Final Script** with `[0:00]` timestamp markers, `[SWITCH -> PAGE N]` cues, word count, and estimated duration (<= 90s ideal, <= 2:00 max).
3. **Quick Recording Guide:** Record in one natural take (in Pitchlane's in-app recorder or locally as `.mp4`/`.webm`), pause ~1s at each `[SWITCH -> PAGE N]` cue, keep energy conversational, and remember **never to say the prospect's name**.
