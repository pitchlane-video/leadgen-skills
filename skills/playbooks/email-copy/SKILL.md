---
name: email-copy
description: Write plain-text cold email sequences designed around Pitchlane personalized video thumbnails and low-friction CTAs. Works standalone or saves to workspace sequence.md if present.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Video Cold Email Copy

Write concise, deliverability-safe cold email sequences whose only job is to earn the video click or a quick reply.

## Gather Missing Inputs First
If not provided, ask concisely for: target persona, offer/hook, CTA, and which sequencer is used (so merge tags match).

## Rules
1. **Step 1 length:** 40–75 words excluding the video embed. Let the video pitch; don't dump feature lists.
2. **Subject lines:** 2–4 lowercase words, natural internal feel (`quick video for {{company}}`). Provide 2 A/B variants.
3. **Single link:** Keep the Pitchlane video thumbnail/link as the **only** link in Step 1 (no extra calendar links or social icons). Avoid spam-trigger phrases and exclamation marks.
4. **Follow-ups:**
   - Step 2 (Day 3, same thread): 1–2 sentences bumping the video or offering a text-only summary.
   - Step 3 (Day 7, same thread): Short, no-pressure close.

## Output
- Merge variables used — match the user's sequencer built-ins (e.g., Smartlead uses `{{first_name}}` and `{{company_name}}`, plus custom fields `{{video_thumbnail_html}}` and `{{video_url}}`).
- 2 Step-1 subject variants + 3 sequence steps with day delays.
- Save to `sequence.md` if working inside a `workspace/` campaign folder; otherwise output directly.
- If the user sends via Smartlead, remind them to verify **`smartlead-sender-domain-matching`** before sending HTML thumbnails.
