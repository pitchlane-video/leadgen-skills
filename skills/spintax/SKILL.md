---
name: spintax
description: Add semantic spintax variations to locked cold email copy for higher-volume outreach, using sequencer-specific syntax and a CLI expansion helper to inspect rendered combinations. Varies sentence structure and semantic angle—not naive synonym swaps. Skip at low volume.
metadata:
  provider: playbooks
  status: official
  interface: script
---

> **Helper scripts:** this is the Markdown-only edition of Leadgen Skills from the Claude plugin directory.
> The `bun run …/scripts/…` helpers mentioned below ship in the full pack at https://github.com/pitchlane-video/leadgen-skills
> (install it with `bunx skills add pitchlane-video/leadgen-skills`). If they are not in the workspace, do the same checks step by step instead.

# Semantic Cold Email Spintax

Run this skill **only after** the base email copy (`email-copy`) is finalized and approved.

## 1. Volume Gate (Check First)
- **Low volume** (small targeted batches / < ~200–300 sends): **advise skipping spintax**—keep the cleanest, highest-converting single copy instead of diluting it.
- **Moderate/high volume:** apply semantic spintax below.

## 2. Match Sequencer Syntax First
Spintax syntax **varies by email sequencer**—check the user's sequencer skill (or ask which sequencer they use) before formatting:
- **Smartlead:** `{option 1|option 2|option 3}` (see Smartlead skills under `skills/smartlead/`).
- **Instantly:** `{{RANDOM |option 1 |option 2 |option 3}}`.
- **Other sequencers:** Confirm exact spintax delimiters with the user or the matching provider skill before writing.

## 3. Rules for Real (Semantic) Spintax
1. **No naive synonym swapping:** Do **not** just swap words (`{Hi|Hey|Hello}`, `{quick|brief|short}`). Modern spam filters evaluate tokenized/embedding representations—synonym swaps keep emails nearly identical in vector space and have almost no real effect.
2. **Create genuine vector-space distance:** Each variation inside a spintax block must differ in **sentence structure, framing, proof angle, or phrasing** so rendered emails sit meaningfully apart in vector/token space while preserving the offer and CTA.
   - *Bad (synonym swap):* `{I made a quick video|I recorded a brief video|I put together a short video}`
   - *Good (semantic distance):* `{Walked through a couple of ideas for {{company_name}} on screen|Noticed two quick wins on {{company_name}}'s site and recorded a short breakdown|Put together a 60-second teardown showing how we'd approach this for {{company_name}}}`
3. **Preserve merge variables:** Keep all sequencer variables (`{{first_name}}`, `{{company_name}}`, `{{thumbnailEmbed}}`, `{{thumbnailEmbedSmartleadSenderDomain}}`, `{{video_url}}`) intact inside every branch.

## 4. Expand & Read Every Combination (Verification Helper)
Run the included expansion helper to validate balanced braces, verify merge variables stay intact, and read the rendered outputs for natural flow:
```bash
bun run skills/playbooks/spintax/scripts/expand-spintax.ts <spintax-file.txt> --limit 25
```
Fix any combination with awkward grammar, duplicated words, or broken punctuation before handing the copy back.

## Output
1. The verified spintax-ready email copy (matching the user's sequencer syntax).
2. **2–3 rendered sample emails** from the expander so the user can verify natural flow and real semantic distance.
