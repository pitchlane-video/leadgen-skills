---
name: pitchlane-time-pages
description: Align Pitchlane background page transitions to exact spoken cues in a pitch video using word-level timestamps from get_pitch_transcript and update_campaign.
metadata:
  provider: pitchlane
  status: official
  interface: mcp
---

# Pitchlane — Time Pages to Pitch Transcript

Sync background page switches to spoken moments in a Pitchlane pitch video, or nudge an existing switch by +/- seconds.

## Steps
1. **Read campaign:** Call `get_campaign` (or `list_campaigns` if the user only gave a name) to get current `pages` and `pitchVideo.mediaId`.
2. **Fetch transcript:** Call `get_pitch_transcript` with word timestamps. If unavailable, ask the user for the target timestamp in seconds.
3. **Compute switch time:** Find `startSeconds` for the exact spoken phrase the user named. Update `duration_seconds` on the preceding page(s) without altering existing page types, templates, or URLs.
4. **Apply:** Call `update_campaign` with the updated `pages` array and report the matched phrase + exact timestamp.
5. **Quick nudges:** For follow-ups like *"give their site 2 more seconds"*, adjust the current `duration_seconds` by `+2` and call `update_campaign`.
