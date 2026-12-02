---
name: campaign-design
description: Design the overall video + email sending architecture before writing scripts or email copy. Walks the user through the 4 video-delivery patterns (Email 1 embed, permission-based, Email 2 follow-up, and "forgot to attach") with email, sequencer, video, and deliverability tradeoffs.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Campaign Design (Video + Email Architecture)

Decide **how** the video and email sequence work together *before* drafting scripts (`video-script`) or email copy (`email-copy`). Walk the user through the 4 patterns below, show what their top 1–2 candidates would look like for their campaign, and lock one before moving on.

## The 4 Video-Delivery Patterns

### Pattern 1: Video in Email 1
- **Email 1 & sequence:** Embeds the Pitchlane video thumbnail directly in Step 1 (`{{thumbnailEmbedSmartleadSenderDomain}}` on Smartlead with Sender Domain Matching, or `{{thumbnailEmbed}}`). Follow-ups bump the same thread.
  > **Email 1** — *Subject: quick video for {{company_name}}*
  >
  > Hi {{first_name}},
  >
  > Put together a 60-second video walking through a couple of ways {{company_name}} could lift demo bookings from your current site traffic:
  >
  > {{thumbnailEmbed}}
  >
  > Worth a quick reply if any of this looks useful?
- **Sequencer implications:** Open and link tracking **must** be disabled; HTML body is required on Step 1.
- **Video implications:** All leads must be rendered in Pitchlane before launch. Video does the heavy lifting immediately.
- **Deliverability considerations:** **High risk**—HTML + image + link in a cold first touch triggers stricter spam filtering. **Do not recommend** unless send volume is low **and** Sender Domain Matching is configured.
- **Best used when:** Small, high-value, low-volume batches with Sender Domain Matching already verified (`smartlead-sender-domain-matching`).

### Pattern 2: Permission-Based Email 1 → Video in Email 2 / Reply
- **Email 1 & sequence:** Plain-text Email 1 mentions the video and asks a low-friction permission question (*"Mind if I send it over?"*) with **zero links**. Email 2 (or a reply) delivers the video.
  > **Email 1** — *Subject: quick video for {{company_name}}*
  >
  > Hi {{first_name}},
  >
  > I recorded a short 60-second video walking through two quick conversion ideas I spotted on {{company_name}}'s site.
  >
  > Mind if I send it over?
  >
  > **Email 2 (same thread, Day 3)**
  >
  > Figured I'd just drop it here in case it's easier—takes about a minute to watch:
  >
  > {{thumbnailEmbed}}
- **Sequencer implications:** Email 1 can be sent as pure plain text; Email 2 carries the HTML thumbnail or plain-text video link.
- **Video implications:** Render all leads in Pitchlane **before** loading the sequencer, and push **only `RENDERED` leads** (never start Email 1 while renders are still in flight, or failed renders will have no video ready for Step 2).
- **Deliverability considerations:** Strong Email 1 inbox placement (plain text, zero links/images) while still priming the prospect to expect and click the video.
- **Best used when:** Moderate-to-high volume outbound where you want safe Step-1 deliverability plus warm intent before sending the video link.

### Pattern 3: Pure Cold Email 1 → Video in Email 2 Follow-Up
- **Email 1 & sequence:** Email 1 is standard plain-text cold outreach with **no mention of video** and zero links. Email 2 follows up in the same thread: *"I recorded a quick video going into more detail on this..."* + video embed/link.
  > **Email 1** — *Subject: {{company_name}} demo flow*
  >
  > Hi {{first_name}},
  >
  > Most B2B teams we speak with lose a chunk of qualified visitors right before the booking step. We've been helping similar teams fix that in a couple of weeks without a full redesign.
  >
  > Open to seeing how it would look for {{company_name}}?
  >
  > **Email 2 (same thread, Day 3)**
  >
  > Recorded a quick video going into more detail on what I meant here:
  >
  > {{thumbnailEmbed}}
- **Sequencer implications:** Email 1 runs as pure plain text; Step 2 (Day 2–4) introduces the video thumbnail/link.
- **Video implications:** Render all leads in Pitchlane **before** loading the sequencer, and push **only `RENDERED` leads** so no prospect receives Email 1 only for their Step-2 video to fail.
- **Deliverability considerations:** Strongest cold first-touch deliverability; the video acts as a high-contrast pattern interrupt on the follow-up.
- **Best used when:** Your cold offer already earns replies on text alone and you want video to lift follow-up engagement without risking Step-1 placement.

### Pattern 4: "Forgot to Attach" Email 1 → Immediate Email 2
- **Email 1 & sequence:** Email 1 reads naturally as if the video is attached—but contains **zero links or images**. Email 2 sends at the sequencer's minimum allowed delay (e.g., a few minutes to 1 day depending on sequencer) in the same thread: *"Oops, forgot to attach it—here's the video."* + video embed/link.
  > **Email 1** — *Subject: quick video for {{company_name}}*
  >
  > Hi {{first_name}},
  >
  > Put together a short video walking through two ideas for {{company_name}}—let me know what you think once you've had a chance to watch.
  >
  > **Email 2 (same thread, minimum sequencer delay)**
  >
  > Oops, forgot to attach the video—here it is:
  >
  > {{thumbnailEmbed}}
- **Sequencer implications:** Configure the shortest delay the sequencer allows between Step 1 and Step 2, in the **same thread** (empty subject on Step 2).
- **Video implications:** Videos must be rendered and uploaded before launch since Step 2 fires right after Step 1.
- **Deliverability considerations:** Email 1 lands cleanly as pure plain text, and the ultra-human correction drives strong opens and clicks on Step 2.
- **Best used when:** You want near-immediate video delivery without putting HTML/links in Email 1.

## Decisions to Lock
1. **Chosen pattern (1–4):** Confirm which pattern fits the user's volume, risk tolerance, and offer.
2. **Deliverability defaults:** Always **disable open tracking and link/click tracking** in the sequencer when sending videos; keep Email 1 **plain text** ideally.
3. **Volume & spintax:** If volume is low, plan to **skip spintax**; at moderate/high volume, plan to run **`spintax`** as a separate Stage 2 after base copy is locked.
4. **Handoff:** Pass the locked pattern into **`video-script`** (page plan + script) and **`email-copy`** (individual emails).
