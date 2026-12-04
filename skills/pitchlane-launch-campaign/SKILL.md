---
name: pitchlane-launch-campaign
description: Create and launch a Pitchlane campaign via the Pitchlane MCP (https://mcp.pitchlane.com/mcp)—either as a draft with per-page script speaker notes to record in Pitchlane's recording booth (most common), by uploading a pitch video, or by copying an existing campaign—then render 1 representative test video, wait for explicit approval, and batch-render remaining leads.
metadata:
  provider: pitchlane
  status: official
  interface: mcp
---

# Pitchlane — Launch & Render Campaign

Launch a Pitchlane campaign via `https://mcp.pitchlane.com/mcp` from a script, an uploaded pitch video, or an existing campaign, plus a cleaned lead CSV (optionally updating `campaign.yaml` / `renders/videos.json` if inside `workspace/`).

## Gather Missing Inputs First
If not provided, ask concisely for:
1. **How they want to supply the pitch:**
   - **Record in Pitchlane's recording booth (most common):** Provide the script (or run **`video-script`** first) so you can load it into a draft campaign's per-page speaker notes (`notes`).
   - **Upload a recording:** Local file path or public `https://` URL (`.mp4`/`.webm`).
   - **Reuse an existing campaign/recording:** Pick one via `list_campaigns` (`from_campaign_id`).
2. **Campaign name & page plan:** Page 1 **must** be a dynamic `lead_url` page (e.g., `template: "website"` or `"linkedin"`); confirm any static pages (`url`, `image`, `video`) or outro video.
3. **Video title & landing page details:** `title_template` (e.g., `Video for {{first_name}}` — where name/company personalization lives), plus CTA / booking link and custom domain (or optional Smartlead Sender Domain Matching).
4. **Cleaned lead CSV path.**

## Step 1: Create & Prepare the Campaign (Choose Path A, B, or C)
Upload any static page assets (`page_image`, `page_video`) or `outro_video` first via `create_media_upload` / `create_media_from_url` and poll `get_media` until `ready` (stop polling after ~2 minutes and report status + ID instead of hanging).

- **Path A — Script → Pitchlane Recording Booth (default when no video exists yet):**
  1. Call `create_campaign` **without** `pitch_video_media_id`, passing `name`, `title_template`, `outro_media_id` (if any), and `pages` (Page 1 `lead_url` + any static pages), putting each page's section of the script into that page's **`notes`** field as speaker notes for the recording booth. This creates a `draft` campaign.
  2. **HARD STOP — Record in Booth:** Send the user the campaign link (`https://app.pitchlane.com/campaigns/<id>`) and ask them to open Pitchlane's recording booth, record their pitch using the per-page script notes (and confirm landing-page CTA / custom domain settings while there), then reply when finished.
  3. Once they reply, poll `get_campaign` until `status` is `ready` (max ~2 minutes before reporting status).
- **Path B — Upload an Existing Pitch Video:**
  1. Local file → `create_media_upload` (then PUT bytes); public URL → `create_media_from_url`. Poll `get_media` until `ready` (max ~2 minutes).
  2. Call `create_campaign` with `pitch_video_media_id` and `pages` (or `update_campaign` with `pitch_video_media_id` + page `duration_seconds` if attaching to an existing `draft` campaign). Poll `get_campaign` until `ready` (max ~2 minutes).
- **Path C — Reuse an Existing Campaign:**
  1. Call `list_campaigns` to find the source campaign, then `create_campaign` with `from_campaign_id` (and any updated `name`, `pages`, `title_template`, or new `pitch_video_media_id`). Poll `get_campaign` until `ready`.

## Step 2: Timing & Scrolling (Once `ready`)
- Read `import_fields` from `get_campaign`.
- Run **`pitchlane-time-pages`** to sync page switches and tasteful scrolling to the spoken transcript (especially for uploaded recordings or if booth timing needs tightening).

## Step 3: Render 1 Representative Test Video
Pick a clean, representative ICP lead (avoid rows flagged `bot_blocked_403` or unusual domains), keyed **exactly** as `get_campaign`'s `import_fields` lists. Call `create_or_update_video` with `render: true` (check `renderQueue`) and poll **`get_video`** with the returned `video.id` until `RENDERED` (or `ERRORED` / `ISSUE`; stop after ~2 minutes before checking in).

## Step 4: HARD STOP — Review, Then Test Video Approval
First run **`pitchlane-review-videos`** on the test video: download its MP4 (`videoFileUrl`), check the frames for cookie banners, popups and broken pages, and report what you find. Never open `videoUrl` yourself: a visit counts as a prospect view. If you can't download or run `ffmpeg` here, say so and continue.

Then send the user the test video's `videoUrl`, with what the review found, and prompt them to check **audio, speaker-bubble position, page-switch timing & scrolling, background load, and landing-page CTA**. **Never** call `approve_test_video` until the user explicitly approves that exact video.

## Step 5: Approve & Batch Render
Call `approve_test_video` with that video's `id`. Confirm the remaining lead count and credit spend with the user, then call `add_videos` with `render: "all"`. Verify queueing with `list_videos` (filtered by `status`).

## Step 6: Collect & Review Finished Videos
Paginate `list_videos` (`next_cursor`, filtered by `status`), output the `RENDERED` video map (writing `renders/videos.json` if in `workspace/`), and report any `ERRORED` / `ISSUE` / `NOT_RENDERED` leads separately (**never** push unrendered or errored leads to a sequencer).

Run **`pitchlane-review-videos`** on the rendered batch (every video up to 40, a sampled set above that) and report problems before the videos go into a sequencer.
