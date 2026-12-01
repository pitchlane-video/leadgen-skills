---
name: video-campaign
description: Run an end-to-end personalized video outbound campaign from ICP and lead sourcing through list cleaning, Pitchlane rendering, and sequencer launch. Provider-agnostic except Pitchlane; delegates each step to the matching skill.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# End-to-End Video Campaign

Orchestrate a full personalized video campaign from scratch. Ask only for missing inputs before starting; if a `workspace/` campaign folder exists, read/update it, otherwise keep files in the user's current folder.

## Gather Missing Inputs First
Ask concisely for whatever isn't provided yet:
1. Target ICP & offer (or existing lead CSV).
2. Lead source (e.g., GetLeads.io, CSV) and email sequencer (e.g., Smartlead, CSV).
3. Whether a pitch video is already recorded or needs a script first.

## Sequence of Skills
1. **Leads:** If sourcing fresh leads, run the user's lead-source skill (e.g., `getleads-source-leads`). Confirm spend before exporting.
2. **Hygiene:** Run **`list-cleaning`** on the raw list to dedupe and drop broken/missing websites before spending render credits.
3. **Script (if needed):** Run **`video-script`** to draft a 30–50s script paced to background page switches.
4. **Pitchlane:** Run **`pitchlane-launch-campaign`** (and **`pitchlane-time-pages`** if timing switches to speech).
   - **Hard stop:** Render **1** test video, share `videoUrl`, and wait for explicit yes before `approve_test_video` or batch rendering.
5. **Email & Deliverability:** Run **`email-copy`** for the sequence. For new/untested domains, run **`deliverability-audit`** (and **`smartlead-sender-domain-matching`** on Smartlead).
6. **Sequencer:** Once renders finish, run the user's sequencer skill (e.g., **`smartlead-launch-sequence`**) to load `RENDERED` leads into a **paused** campaign.
   - **Hard stop:** Show final copy, merge variables, domains, and lead count; never activate sending without explicit sign-off.
7. **Post-launch:** Use **`analytics`** for reporting and **`campaign-checkup`** if results lag.
