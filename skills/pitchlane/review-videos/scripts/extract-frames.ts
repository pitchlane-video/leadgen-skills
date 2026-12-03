#!/usr/bin/env bun
/**
 * Pull review frames out of a rendered Pitchlane video's MP4 (needs ffmpeg + ffprobe on PATH).
 *
 * Takes a frame ~1s after each page starts (popups appear on load) and every `--every` seconds,
 * plus contact sheets (12 frames per image) to scan cheaply before opening single frames.
 *
 * Usage:
 *   bun run skills/pitchlane/review-videos/scripts/extract-frames.ts <videoFileUrl | local.mp4> <outDir> \
 *     [--starts 0,14.5,31] [--every 5] [--until 31]
 *
 *   --starts  page start times in seconds (from get_campaign page durations); default 0
 *   --every   seconds between regular frames; default 5
 *   --until   stop at this second, e.g. where the last dynamic page ends; default the whole video
 *
 * Prints JSON: { durationSeconds, frameWidth, frameHeight, frames: [{ t, file }], sheets: [{ file, columns, timestamps }] }.
 * Only pass the MP4 (`videoFileUrl`). The viewer page (`videoUrl`) is refused: opening it counts as a prospect view.
 */
import { existsSync, mkdirSync, readdirSync, rmSync } from "node:fs"
import { join, resolve } from "node:path"

const FRAME_WIDTH = 960
const SHEET_COLUMNS = 4
const SHEET_ROWS = 3
const MAX_FRAMES = 60
const VIDEO_EXTENSION = /\.(mp4|m4v|mov|webm)$/i

const args = process.argv.slice(2)
const positional = args.filter((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"))
const flag = (name: string) => {
    const i = args.indexOf(`--${name}`)
    return i >= 0 ? args[i + 1] : undefined
}

const [source, outArg] = positional
if (!source || !outArg) {
    console.error("Usage: bun run extract-frames.ts <videoFileUrl | local.mp4> <outDir> [--starts 0,14.5] [--every 5] [--until 31]")
    process.exit(1)
}
const every = Number(flag("every") ?? 5)
const starts = (flag("starts") ?? "0").split(",").map(Number)
const until = flag("until") === undefined ? undefined : Number(flag("until"))
const positive = (n: number) => Number.isFinite(n) && n > 0
if (!positive(every) || starts.some((s) => !Number.isFinite(s) || s < 0) || (until !== undefined && !positive(until))) {
    console.error("--every and --until must be positive numbers; --starts a comma-separated list of seconds.")
    process.exit(1)
}

function run(cmd: string[]): string {
    const proc = Bun.spawnSync(cmd, { stdout: "pipe", stderr: "pipe" })
    if (proc.exitCode !== 0) {
        console.error(`${cmd[0]} failed: ${proc.stderr.toString().trim().slice(0, 400)}`)
        process.exit(1)
    }
    return proc.stdout.toString()
}

const outDir = resolve(outArg)
mkdirSync(outDir, { recursive: true })
// A rerun must not tile frames left over from an earlier, longer run.
for (const old of readdirSync(outDir)) {
    if (/^(frame-\d{3}|sheet-\d{2})\.jpg$/.test(old)) rmSync(join(outDir, old), { force: true })
}

// 1. Get the video file: download the MP4, never a page.
let videoPath: string
if (/^https?:\/\//i.test(source)) {
    const url = new URL(source)
    if (!VIDEO_EXTENSION.test(url.pathname)) {
        console.error(
            "Refusing: not a video file URL. Pass the video's `videoFileUrl` (the MP4), never `videoUrl` or a thumbnail: opening those counts as a prospect view and can fire the user's webhooks.",
        )
        process.exit(1)
    }
    const res = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(60_000) })
    if (!res.ok) {
        console.error(`Download failed: HTTP ${res.status}`)
        process.exit(1)
    }
    const contentType = res.headers.get("content-type")?.split(";")[0]
    if (!contentType?.startsWith("video/") && contentType !== "application/octet-stream") {
        console.error("The file server did not return a video. Check the MP4 link from Pitchlane.")
        process.exit(1)
    }
    videoPath = join(outDir, `video${url.pathname.match(VIDEO_EXTENSION)![0].toLowerCase()}`)
    await Bun.write(videoPath, res)
} else {
    videoPath = resolve(source)
    if (!existsSync(videoPath)) {
        console.error(`No such file: ${videoPath}`)
        process.exit(1)
    }
}

// 2. Choose timestamps: ~1s after each page start, then every N seconds.
const durationSeconds = Number(
    run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", videoPath]).trim(),
)
if (!positive(durationSeconds)) {
    console.error("The video duration could not be determined.")
    process.exit(1)
}
const end = Math.min(durationSeconds - 0.2, until ?? Number.POSITIVE_INFINITY)
const inRange = (t: number) => t >= 0 && t <= end
const pageFrames = [...new Set(starts.map((s) => Math.round((s + 1) * 10) / 10))]
    .filter(inRange)
    .sort((a, b) => a - b)
    .slice(0, MAX_FRAMES)
const remaining = MAX_FRAMES - pageFrames.length
const interval = remaining ? Math.max(every, end / remaining) : every
const regularCount = Math.max(0, Math.min(remaining, Math.floor(end / interval)))
const regularFrames = Array.from({ length: regularCount }, (_, k) => (k + 1) * interval).filter(
    (t) => inRange(t) && pageFrames.every((p) => Math.abs(t - p) >= 1),
)
const timestamps = [...pageFrames, ...regularFrames].sort((a, b) => a - b)
if (timestamps.length === 0) timestamps.push(Math.max(0, Math.min(1, end)))

// 3. Extract the frames (numbered so ffmpeg can tile them) and the contact sheets.
const frames = timestamps.map((t, i) => {
    const file = join(outDir, `frame-${String(i + 1).padStart(3, "0")}.jpg`)
    run(["ffmpeg", "-v", "error", "-y", "-ss", String(t), "-i", videoPath, "-frames:v", "1", "-vf", `scale=${FRAME_WIDTH}:-2`, "-q:v", "3", file])
    return { t, file }
})
const [frameWidth, frameHeight] = run([
    "ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", frames[0].file,
])
    .trim()
    .split(",")
    .map(Number)

// Fewer rows when there are few frames, so a short video gets a small sheet.
const rows = Math.min(SHEET_ROWS, Math.ceil(frames.length / SHEET_COLUMNS))
const perSheet = SHEET_COLUMNS * rows
run([
    "ffmpeg", "-v", "error", "-y", "-i", join(outDir, "frame-%03d.jpg"),
    "-vf", `scale=480:-2,tile=${SHEET_COLUMNS}x${rows}:padding=4`, "-q:v", "3", join(outDir, "sheet-%02d.jpg"),
])
const sheets = Array.from({ length: Math.ceil(frames.length / perSheet) }, (_, s) => ({
    file: join(outDir, `sheet-${String(s + 1).padStart(2, "0")}.jpg`),
    columns: SHEET_COLUMNS,
    timestamps: frames.slice(s * perSheet, (s + 1) * perSheet).map((f) => f.t),
})).filter((sheet) => existsSync(sheet.file))

console.log(JSON.stringify({ durationSeconds, frameWidth, frameHeight, frames, sheets }, null, 2))
