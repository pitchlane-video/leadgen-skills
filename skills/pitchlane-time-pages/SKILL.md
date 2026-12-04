---
name: pitchlane-time-pages
description: Align Pitchlane background page transitions to exact spoken cues in a pitch video using word-level timestamps from get_pitch_transcript and update_campaign.
metadata:
  provider: pitchlane
  status: official
  interface: mcp
---

# Pitchlane — Time Pages to Pitch Transcript

Sync background page switches to spoken moments in a Pitchlane pitch video, configure tasteful scrolling, or nudge an existing switch by +/- seconds.

## Steps
1. **Read campaign:** Call `get_campaign` (or `list_campaigns` if the user only gave a name) to get current `pages` (with each page's `id`), `revision`, and `pitchVideo.mediaId`.
2. **Fetch transcript:** Call `get_pitch_transcript` with word timestamps. If unavailable, ask the user for the target timestamp in seconds.
3. **Compute page durations:** Find `startSeconds` for each spoken cue. Remember `duration_seconds` is each page's **duration**, not an absolute timestamp (e.g., if Page 1 switches at `14.5s` and Page 2 switches at `31.0s`, Page 1 = `14.5` and Page 2 = `16.5`). Omit `duration_seconds` on the **last** page (it runs to the end of the pitch).
4. **Tasteful scrolling:** For `lead_url` and `url` pages, use `scroll: "auto"` on long dynamic pages (like a prospect's homepage) and `scroll: "none"` on single-screen pages where scrolling is distracting. Preserve `scroll: "custom"` if already recorded in the dashboard (`image` and `video` pages do not take `scroll`).
5. **Apply safely:** Because `update_campaign` replaces the full `pages` array, include every existing page's `id` and existing fields (types, templates, URLs, custom scrolls) plus `revision` from `get_campaign` (use `validate_only: true` first if unsure). Call `update_campaign`, poll `get_campaign` until `status` is `ready` (~2 min cap), and report the matched phrase + exact timestamp.
6. **Quick nudges:** For follow-ups like *"give their site 2 more seconds"*, adjust the current `duration_seconds` by `+2`, pass `revision` + full `pages` with `id`s to `update_campaign`, and poll until `ready`.
