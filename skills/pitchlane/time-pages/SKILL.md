---
name: pitchlane-time-pages
description: Align Pitchlane background page transitions to exact spoken cues in a pitch video using word-level timestamps from get_pitch_transcript and update_campaign.
metadata:
  provider: pitchlane
  status: official
  interface: mcp
---

# Pitchlane — Time Pages to Pitch Transcript

Use this skill when a user wants their Pitchlane background pages (e.g., prospect's website → case study → booking page) to switch at exact moments in their spoken pitch, or wants to nudge an existing switch by a few seconds.

## Step-by-Step Flow

1. **Inspect current campaign & media:**
   - Call `get_campaign` to read the current `pages` list (their types, URLs/templates, and `durationSeconds`) and `pitchVideo.mediaId`.
2. **Fetch word-level transcript:**
   - Call `get_pitch_transcript` for the campaign's pitch media with word timestamps included.
   - If the transcript is still processing, wait briefly and re-check; if unavailable, ask the user for the timestamp in seconds.
3. **Locate the transition cue:**
   - Find the exact start time (`startSeconds`) of the spoken phrase the user named (e.g., *"when I start saying our customers see..."*).
   - Set Page 1's `duration_seconds` to that timestamp (or calculate cumulative durations for multi-page switches).
   - Keep all existing page types, templates, and URLs untouched unless the user asked to change them.
4. **Apply & confirm:**
   - Call `update_campaign` with the updated `pages` array.
   - Report the exact timestamp found, the spoken phrase it matched, and the updated page schedule.
   - Update `pitchlane.pages` in `campaign.yaml`.
5. **Quick nudges:**
   - If the user replies *"give their website 2 more seconds"*, add `+2` to the current `duration_seconds` and call `update_campaign` again.
