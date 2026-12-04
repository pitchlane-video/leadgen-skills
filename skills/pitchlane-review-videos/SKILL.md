---
name: pitchlane-review-videos
description: Review rendered Pitchlane videos before test approval or outreach. Inspect the MP4 for popups, broken pages, scrolling problems, and other recording defects, then use report_video_issue to send evidence to Pitchlane.
metadata:
  provider: pitchlane
  status: official
  interface: mcp
---

> **Helper scripts:** this is the Markdown-only edition of Leadgen Skills from the Claude plugin directory.
> The `bun run …/scripts/…` helpers mentioned below ship in the full pack at https://github.com/pitchlane-video/leadgen-skills
> (install it with `bunx skills add pitchlane-video/leadgen-skills`). If they are not in the workspace, do the same checks step by step instead.

# Review Pitchlane Videos

Use `videoFileUrl` from `get_video` or `list_videos` to inspect the MP4. Keep the `renderVersion` from that same read to identify the footage you inspected. Share `videoUrl` with the user when they need to watch it. Leave the viewer page and tracked thumbnails unopened during agent QA because those requests can count as prospect activity and fire webhooks.

## Choose what to review

- Review the rendered test video before sharing it for approval. Include your findings and wait for the user's explicit approval before calling `approve_test_video`.
- After a bulk render, follow `list_videos` pagination until you have the batch's rendered videos. Review all videos in batches of up to 40 by default. For larger batches, sample up to 40, or use the user's requested budget.
- For a sample, include up to 10 videos with warnings or unusually long queue-to-render times when that data is available. Use `renderedAt` minus `queuedAt` and flag values over twice the batch median. Then pick one per distinct prospect website domain where possible. Fill any remaining slots randomly from the batch.
- Use `get_campaign` to find the pages and their `durationSeconds`. Check every page on the test video. In bulk reviews, prioritize the pages personalized per lead.
- If you cannot inspect the MP4 in this environment, tell the user which videos need a manual review and what to check. Keep the test-approval and sending gates in place.

## Inspect the MP4

Use the [frame helper](https://github.com/pitchlane-video/leadgen-skills/blob/main/skills/pitchlane/review-videos/scripts/extract-frames.ts) with Bun, FFmpeg, and ffprobe. Pass the page start times in seconds and use a fresh temporary directory for each video.

```bash
bun run skills/pitchlane/review-videos/scripts/extract-frames.ts "<videoFileUrl>" "<temp-dir>" --starts 0,14.5,31
```

Scan the contact sheets and open the individual frames where you see a problem. Play the local MP4 if you need to judge scrolling, freezes, or audio sync. Use the available evidence when you can only inspect still frames.

| What you see | Issue type |
| --- | --- |
| A cookie banner, chat window, or modal covers the page | `POPUP` |
| A blank, partially loaded, or error page | `NOT_LOADING` |
| Unexpected language or region | `LOCALIZATION` |
| Playback stutters, freezes, or loses audio sync | `VIDEO_LAG` |
| Scrolling jumps or fails on a page that should scroll | `SCROLLING_BUGGY` or `NO_SCROLLING` |
| Wrong content or another recording defect | `OTHER` |

A wrong URL in the lead data belongs in list cleanup. If you independently verify a popup on the prospect's website, include the page URL and CSS selector. Keep prospect details and access tokens out of the report.

## File the report

1. Use `list_video_issue_reports` with the video's `id` as `video_id`. Skip a problem already pending or confirmed. If the same defect affects several videos of one site, file on a representative example.
2. Call `report_video_issue` once per distinct problem. Pass the inspected MP4’s `renderVersion` as `render_version` and include 1–20 observations with the clearest evidence. A `frame` takes a timestamp in seconds and an optional region measured from the top-left corner, as fractions of frame width and height. A `page` takes the URL you verified and an optional CSS selector.

```json
{
  "video_id": "DHFG2C09n_3qrsSymZjjm",
  "issue_type": "POPUP",
  "render_version": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "comment": "A consent banner covers the pricing table from 1 to 14 seconds.",
  "observations": [
    {
      "kind": "frame",
      "timestamp_seconds": 1.5,
      "region": { "x": 0, "y": 0.68, "width": 1, "height": 0.32 }
    },
    {
      "kind": "page",
      "page_url": "https://northstar.example/pricing",
      "selector": "#onetrust-banner-sdk"
    }
  ]
}
```

3. A video holds **3 reports**. Each organisation can file **100 per hour** across its agents and integrations. On `issue_report_limit_reached` (409), move on from that video. On `issue_report_rate_limited` (429), respect `Retry-After` and tell the user about anything you could not file. On `video_render_changed` (409), inspect the current MP4 before trying again.
4. If the MCP reporting tools are unavailable, you can use the authenticated [Pitchlane public API](https://docs.pitchlane.com) if you have access. Add `includeRenderVersion=true` to the query when reading the video to get its MP4 and version together. Use `GET` or `POST https://api.pitchlane.com/api/public/v1/videos/{videoId}/issue-reports` with camelCase request fields. If neither is available, give the user the video ID, timestamp, and symptom so they can report it in the dashboard.

## Summarize the review

Tell the user how many videos you inspected, what you found, and the report IDs. The report starts in `pending_review`. Use `list_video_issue_reports` to check its status and share any plain-text `response` from Recording QA.

Flag affected videos for the user before adding them to a sequencer. Follow the existing approval rules for rerenders that spend credits and for starting any send.
