---
name: pitchlane-faster-videos
description: Speed up Pitchlane video rendering using the outro trick — splits off the static, unchanging tail of a rendered video with ffmpeg into a reusable outro so only the per-prospect dynamic portion renders for each lead.
metadata:
  provider: pitchlane
  status: official
  interface: script
---

# Pitchlane — Faster Videos (The Outro Trick)

When a multi-page Pitchlane campaign shows the prospect's website for the first 15–20 seconds and then spends the remaining 30+ seconds on a **static page** (your case study, deck, or calendar that never changes between leads), rendering the full video per lead wastes render time.

This skill splits the static tail into a reusable outro so Pitchlane only renders the personalized portion per lead and stitches the outro on in ~1 second.

## Prerequisites
- `ffmpeg` installed locally.
- An existing Pitchlane campaign with at least **1 rendered test video** whose pages you've inspected via `get_campaign`.

## Step-by-Step Flow

1. **Find the split point:**
   - Call `get_campaign` and inspect `pages` in order.
   - Identify the **last dynamic page** (any page of type `lead_url` or using per-lead variables).
   - Sum the `durationSeconds` of all pages up to and including that last dynamic page → `SPLIT_SECONDS`.
   - If the *final* page is dynamic (no static tail), stop and tell the user the outro trick does not apply.
2. **Cut the pitch & static outro locally with `ffmpeg`:**
   - Download/use the original pitch recording and the rendered test video.
   - Trim the pitch video to `0 .. SPLIT_SECONDS`:
     ```bash
     ffmpeg -y -i pitch.webm -t <SPLIT_SECONDS> -c copy pitch-dynamic.webm
     ```
   - Extract the static tail from the rendered test video starting at `SPLIT_SECONDS`:
     ```bash
     ffmpeg -y -ss <SPLIT_SECONDS> -i rendered-test.mp4 -c copy outro-static.mp4
     ```
3. **Create a new optimized campaign (never mutate or delete the source campaign):**
   - Upload `pitch-dynamic.webm` and `outro-static.mp4` via `create_media_upload`.
   - Create a **new** Pitchlane campaign (`create_campaign`) with:
     - Only the pages up to and including the last dynamic page
     - `pitch-dynamic.webm` as the pitch video
     - `outro-static.mp4` as the outro video
4. **Verify with 1 test video:**
   - Render 1 test video on the new campaign, share its `videoUrl` so the user can check the seam at `SPLIT_SECONDS`, and wait for explicit approval before bulk rendering.
