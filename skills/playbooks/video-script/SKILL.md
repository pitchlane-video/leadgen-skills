---
name: video-script
description: Write a high-converting 30 to 50 second Pitchlane personalized video pitch script paced to background website scrolling and page transitions. Use when a user needs a script before recording their Pitchlane pitch video.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Pitchlane Video Script Playbook

Write natural, peer-to-peer scripts specifically engineered for **Pitchlane** (where the speaker's bubble appears over each prospect's live scrolling website, optionally switching to a second page like a case study or calendar).

## Core Rules

1. **Length:** Target **30–50 seconds** (~75–120 spoken words). Longer videos tank completion rate.
2. **No fake personalization:** Because one pitch is recorded for the whole segment, **never** reference something specific that might not exist on every prospect's homepage (e.g., *"I love your pricing table"*). Reference what is universally true for the ICP (*"I was looking at your site here..."*).
3. **Explicit page-switch cue:** Write a clean verbal transition phrase where the background cuts from the prospect's website to page 2 (e.g., *"And here's how we did this for..."*). This makes `pitchlane-time-pages` effortless using the transcript timestamps.
4. **Spoken cadence:** Short sentences, conversational tone, zero corporate buzzwords. Include `[PAUSE]` or `[SWITCH TO PAGE 2]` stage directions so the speaker knows when to breathe.
5. **Single soft CTA:** End with one low-friction next step that matches the email CTA (e.g., *"Reply 'yes' and I'll send over..."* or *"Grab a slot right below this video"*).

## Output Format

Deliver:
1. **Page plan** (Page 1: prospect's website + approximate duration; Page 2: optional case study / booking page).
2. **The script** with inline `[0:00]` timing cues and `[SWITCH -> PAGE 2]` marker.
3. **Word count & estimated speaking time** (~140 wpm).
4. **Recording checklist** (eye-level camera, quiet room, smiling on frame 1 for the thumbnail GIF, waving or pointing subtly only if it fits the brand).
