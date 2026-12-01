---
name: email-copy
description: Write plain-text cold email sequences designed around Pitchlane personalized video thumbnails, GIF hooks, and low-friction CTAs. Outputs workspace sequence.md ready for any sequencer.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Video Cold Email Copy Playbook

Write concise, deliverability-safe cold email sequences tailored to **personalized video outreach**, and save them to `workspace/<client>/offers/<offer>/campaigns/<campaign>/sequence.md`.

## Core Principles

1. **The email's only job is to earn the click (or reply)—not pitch the whole product.** Let the 40-second video do the heavy lifting.
2. **Short & scannable:** Step 1 should be **40–75 words** excluding the video thumbnail embed. No walls of text, no bulleted feature lists.
3. **Deliverability-first formatting:**
   - Avoid spam-trigger phrases (*"guaranteed"*, *"100% free"*, *"act now"*, excessive exclamation marks).
   - Keep subject lines **2–4 words, lowercase**, natural internal-email feel (e.g., `quick video for {{company}}`, `made this for {{first_name}}`).
   - Minimize links: the Pitchlane video thumbnail/link should be the **only** link in Step 1 (avoid calendar links + social icons + extra URLs in the same email).
4. **Thumbnail placement:** Introduce *why* you recorded the video in 1–2 sentences, drop the video thumbnail variable (`{{video_thumbnail_html}}` or sequencer-specific equivalent), and close with a 1-line soft CTA.
5. **Follow-ups (Steps 2–3):**
   - Step 2 (Day 3, same thread): 1–2 sentences bumping the video or offering a text-only alternative if they can't watch right now.
   - Step 3 (Day 7, same thread): Short breakup / angle shift without guilt-tripping.

## Output Format

Write `sequence.md` with:
- Exact merge variables used (`{{first_name}}`, `{{company}}`, `{{video_thumbnail_html}}`, `{{video_url}}`).
- 2 subject-line A/B variants for Step 1.
- 3 sequence steps with recommended day delays.
- A note reminding the user to verify domain matching (`smartlead-sender-domain-matching` when on Smartlead) before sending HTML thumbnails.
