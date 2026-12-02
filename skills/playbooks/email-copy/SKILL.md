---
name: email-copy
description: Write concise, ready-to-copy cold email sequences tailored to the chosen Pitchlane video-delivery pattern and finalized video script, with accurate Pitchlane thumbnail embed variables and sequencer-exact merge tags.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Video Cold Email Copy

Focus on writing **crisp, natural, ready-to-copy** cold email copy that earns the reply or video click. (Overall sending architecture lives in **`campaign-design`**; semantic spintax lives in **`spintax`**; DNS/Sender Domain Matching setup lives in **`deliverability-audit`** and **`smartlead-sender-domain-matching`**.)

## Gather Missing Inputs First
If not provided, ask concisely for:
1. Target persona, offer/hook, and finalized video script (so email and video stay congruent).
2. Chosen pattern from **`campaign-design`** (Pattern 1: Video in Email 1 [low volume + SDM only]; Pattern 2: Permission-based Email 1; Pattern 3: Pure cold Email 1 → Video in Email 2; Pattern 4: "Forgot to attach" quick follow-up).
3. Email sequencer (e.g., Smartlead) so merge tags match.

## Copywriting Rules
1. **Congruency with the video script:** Pull the exact angle and CTA from the finalized video script. Tease what is in the video—don't repeat the entire pitch in text or contradict the video's CTA.
2. **Keep every email short:** 40–75 words per step (excluding the video embed). No feature lists, no corporate buzzwords, no exclamation marks, no spam-trigger phrasing.
3. **Honest framing:** Never make fake *"I recorded this one-off just for you"* claims on a scaled campaign. Frame naturally (e.g., *"put together a quick video walking through a few ideas for {{company_name}}"*).
4. **Subject lines:** 2–4 lowercase words with a natural internal feel, using the sequencer's built-in variable (e.g., `quick video for {{company_name}}` on Smartlead). Provide 2–3 A/B variants.
5. **Offer 2–3 Step-1 body variations:** Give 2–3 meaningfully different Step-1 angles (e.g., ultra-short curiosity vs. value/result-first) so the user can pick or A/B test.
6. **Keep Email 1 plain text (Patterns 2–4) & single link on the video step:** Zero links in Email 1 for Patterns 2–4; on whichever step carries the video, keep the Pitchlane thumbnail/link as the **only** link (no extra calendar links or social icons).

## Pitchlane Thumbnail Embedding
Use Pitchlane's generated embed variable on the step that delivers the video (never hand-roll a hardcoded domain `<img>` tag when using Sender Domain Matching):
- **Smartlead with Sender Domain Matching:** `{{thumbnailEmbedSmartleadSenderDomain}}` (add `_<campaignId>` if using SUFFIXED variable export mode).
- **Standard Pitchlane Custom Domain (other sequencers or non-SDM):** `{{thumbnailEmbed}}` (add `_<campaignId>` if using SUFFIXED export mode).
- **Plain-text link fallback:** `{{video_url}}` if the user wants strict plain text with no HTML image.

## Output
1. **Merge variables used** (matching sequencer built-ins, e.g., Smartlead `{{first_name}}`, `{{company_name}}`, plus Pitchlane's embed variable).
2. **Ready-to-copy sequence** (2–3 Step-1 subject variants, 2–3 Step-1 body variants, and follow-up steps with delays matching the chosen pattern).
3. Save to `sequence.md` if working inside a `workspace/` campaign folder; otherwise output directly.
4. **Short handoff notes:** Remind the user to disable open/link tracking in the sequencer, and—once base copy is locked—run **`spintax`** if sending at moderate/high volume (skip at low volume).
