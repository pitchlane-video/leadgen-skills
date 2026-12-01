---
name: video-campaign
description: Run an end-to-end personalized video outbound campaign from ICP definition and lead sourcing through list cleaning, Pitchlane video rendering, and sequencer launch. Use when a user wants to launch a complete personalized video outreach campaign from scratch.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# End-to-End Video Campaign Playbook

This playbook orchestrates a complete personalized video outbound campaign using the standardized workspace layout in `workspace/SCHEMA.md`. It stays provider-agnostic for lead sourcing and email sequencing, delegating each step to the matching playbook or provider skill.

## Workflow Stages

### Stage 0 — Workspace & Pre-Flight
1. Confirm `<client-slug>`, `<offer-slug>`, and `<campaign-slug>` (use `self` if the user is not an agency).
2. Create or load:
   - `workspace/<client>/client.yaml`
   - `workspace/<client>/offers/<offer>/offer.yaml`
   - `workspace/<client>/offers/<offer>/campaigns/<campaign>/campaign.yaml` (start at `status: draft`)
3. Confirm which lead source (e.g., GetLeads.io, existing CSV) and sequencer (e.g., Smartlead, CSV export) the user is using.

### Stage 1 — Source & Clean Leads
1. If sourcing fresh leads, delegate to the user's lead-source skill (e.g., `getleads-source-leads`) to write `leads/raw.csv`. Always confirm credit spend before exporting.
2. Run **`list-cleaning`** on `leads/raw.csv` to produce:
   - `leads/clean.csv` (deduped, normalized URLs, reachable websites only)
   - `leads/skipped.csv` (dropped rows with explicit `skip_reason`)
3. Report clean vs. skipped counts to the user and update `campaign.yaml`.

### Stage 2 — Script & Pitch Recording
1. If the user does not have a recorded pitch yet, run **`video-script`** to draft a 30–50s script paced to the prospect's website + secondary page.
2. Once the user provides a pitch recording (local file or public URL), continue to Stage 3.

### Stage 3 — Pitchlane Campaign, Timing & Test-Video Gate
1. Delegate to **`pitchlane-launch-campaign`** to:
   - Upload the pitch media and create the Pitchlane campaign.
   - Optionally run **`pitchlane-time-pages`** to align page transitions to the spoken transcript.
   - Render **exactly 1 test video** for the first lead in `leads/clean.csv`.
   - Update `campaign.yaml` (`status: test_pending`, `pitchlane.test_video_id`).
2. **HARD STOP:** Share the rendered test video `videoUrl` with the user and wait for explicit approval. Never call `approve_test_video` without a clear yes to that exact video.
3. Once approved, confirm the remaining lead count and credit usage, then queue the rest of `leads/clean.csv` (`status: rendering`).

### Stage 4 — Copy, Deliverability & Sequencer Launch
1. While videos render (or after), run **`email-copy`** to write `sequence.md` with video thumbnail/link merge variables.
2. If launching on new or untested sending domains, run **`deliverability-audit`** (and when using Smartlead + Pitchlane, **`smartlead-sender-domain-matching`**).
3. Once Pitchlane renders complete, delegate to the user's sequencer skill (e.g., **`smartlead-launch-sequence`**) to write `renders/videos.json` and load leads into a **paused** campaign (`status: ready_to_send`).
4. **HARD STOP:** Present final copy, merge variables, sending domains, and lead count. Only activate sending after explicit user sign-off (`status: active`).

### Stage 5 — Ongoing Monitoring
- After launch, use **`analytics`** for routine reporting and **`campaign-checkup`** whenever opens, video views, or replies underperform.
