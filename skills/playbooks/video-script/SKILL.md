---
name: video-script
description: Write a 30 to 50 second Pitchlane personalized video pitch script paced to background website scrolling and page transitions. Use before recording a Pitchlane pitch video.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Pitchlane Video Script

Write a natural, spoken **30–50 second** (~75–120 word) script for Pitchlane (speaker bubble over each prospect's scrolling website, plus an optional second page).

## Gather Missing Inputs First
If not provided, ask concisely for: target persona, core problem/offer, optional Page 2 (case study / calendar / none), and desired CTA.

## Rules
1. **Length:** 75–120 spoken words (~30–50s at 140 wpm).
2. **No fake personalization:** One recording covers the whole segment—never reference page elements that won't exist on every prospect's site (e.g., *"love your pricing table"*). Keep references universally true (*"pulling up your site here..."*).
3. **Clear page-switch cue:** If using Page 2, include a distinct verbal cue (`[SWITCH -> PAGE 2]`) so `pitchlane-time-pages` can lock onto the exact transcript timestamp.
4. **Spoken style:** Short sentences, plain language, zero buzzwords.
5. **Single soft CTA:** One low-friction ask matching the email CTA.

## Output
1. **Page plan** (Page 1: prospect website + est. seconds; Page 2: optional URL).
2. **Script** with `[0:00]` markers and `[SWITCH -> PAGE 2]`.
3. **Word count & estimated duration.**
