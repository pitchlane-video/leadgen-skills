---
name: pitchlane-launch-campaign
description: Upload a pitch recording, create a Pitchlane campaign, render 1 test video, wait for explicit user approval, and batch-render remaining leads via the Pitchlane MCP (https://mcp.pitchlane.com/mcp).
metadata:
  provider: pitchlane
  status: official
  interface: mcp
---

# Pitchlane — Launch & Render Campaign

Use this skill to take a recorded pitch video and a cleaned lead list (`leads/clean.csv`) through the full Pitchlane campaign flow using the official Pitchlane MCP (`https://mcp.pitchlane.com/mcp`).

## Step-by-Step Flow

1. **Upload the pitch video:**
   - Local file → `create_media_upload` (then upload bytes to the returned URL).
   - Public URL → `create_media_from_url`.
   - Poll `get_media` until ready; record `pitchlane.media_id` in `campaign.yaml`.
2. **Create the campaign:**
   - Call `create_campaign` with the campaign name, `pitch_video` (`media_id`), and `pages` (e.g., Page 1: `lead_url` with `template: "website"` and auto-scroll; Page 2: optional static `url` such as a case study or booking page).
   - If the user wants to clone an existing winning campaign or swap a re-recorded pitch while keeping pages, pass `from_campaign_id`.
   - Poll `get_campaign` until status is `ready` and read `import_fields` (exact keys required for lead tools).
   - Record `pitchlane.campaign_id` in `campaign.yaml`.
   - If the user wants page switches synced to spoken cues in the pitch, run **`pitchlane-time-pages`** now before rendering.
3. **Render EXACTLY 1 test video:**
   - Take the **first** row from `leads/clean.csv`, keying fields **exactly** as `get_campaign`'s `import_fields` specifies.
   - Call `create_or_update_video` with `render: true`.
   - Poll `list_videos` until that video's status is `RENDERED`.
   - Update `campaign.yaml` (`status: test_pending`, `pitchlane.test_video_id`).
4. **HARD STOP — Human Test-Video Approval:**
   - Share the rendered test video's `videoUrl` with the user and ask them to watch it.
   - **Never** call `approve_test_video` until the user explicitly says yes to that exact video.
5. **Approve & Batch Render Remaining Leads:**
   - After explicit approval, call `approve_test_video` with that exact `video_id`.
   - Confirm the remaining lead count and credit usage with the user.
   - Call `add_videos` with the remaining leads and `render: "all"`.
   - Verify queueing via `list_videos` (`add_videos` alone does not confirm renders were queued).
   - Update `campaign.yaml` (`pitchlane.test_video_approved: true`, `status: rendering`).
6. **Export Rendered Video Map:**
   - Once renders finish (`list_videos` following `next_cursor`), write `renders/videos.json` per `workspace/SCHEMA.md` and report any failed leads separately so they are not pushed to the sequencer.
