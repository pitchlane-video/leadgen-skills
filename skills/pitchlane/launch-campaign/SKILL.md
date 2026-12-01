---
name: pitchlane-launch-campaign
description: Upload a pitch recording, create a Pitchlane campaign, render 1 test video, wait for explicit user approval, and batch-render remaining leads via the Pitchlane MCP (https://mcp.pitchlane.com/mcp).
metadata:
  provider: pitchlane
  status: official
  interface: mcp
---

# Pitchlane — Launch & Render Campaign

Launch a Pitchlane campaign via `https://mcp.pitchlane.com/mcp` from any pitch recording and lead CSV (optionally updating `campaign.yaml` / `renders/videos.json` if inside `workspace/`).

## Gather Missing Inputs First
If not provided, ask concisely for: pitch file path or public URL, campaign name, page plan (default: prospect's website), and lead CSV path.

## Steps
1. **Upload pitch:** Local file → `create_media_upload` (then PUT bytes); public URL → `create_media_from_url`. Poll `get_media` until ready (stop polling after ~2 minutes and report status + ID to the user instead of hanging).
2. **Create campaign:** Call `create_campaign` with name, `pitch_video` (`media_id`), and `pages` (use `from_campaign_id` when cloning or swapping a re-recorded pitch). Poll `get_campaign` until `ready` (max ~2 minutes before reporting status) and read `import_fields`.
   - If the user wants page switches synced to speech, run **`pitchlane-time-pages`** before rendering.
3. **Render 1 test video:** Take the first lead, keyed **exactly** as `get_campaign`'s `import_fields` lists. Call `create_or_update_video` with `render: true`. Poll `list_videos` until `RENDERED` (max ~2 minutes before checking in with the user).
4. **HARD STOP — Approval:** Send the user the test video's `videoUrl`. **Never** call `approve_test_video` until the user explicitly approves that exact video.
5. **Approve & batch render:** Call `approve_test_video` with that video's `id`. Confirm the remaining lead count and credit spend with the user, then call `add_videos` with `render: "all"`. Verify queueing with `list_videos`.
6. **Collect finished videos:** Paginate `list_videos` (`next_cursor`), output the `RENDERED` video map (writing `renders/videos.json` if in `workspace/`), and report any failed renders separately.
