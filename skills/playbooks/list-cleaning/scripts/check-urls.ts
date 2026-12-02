#!/usr/bin/env bun
/**
 * Pre-flight URL checker for lead CSVs before spending Pitchlane render credits.
 *
 * Usage:
 *   bun run skills/playbooks/list-cleaning/scripts/check-urls.ts <input.csv> <clean.csv> <skipped.csv>
 */
import { readFileSync, writeFileSync } from "node:fs"

const [inputPath, cleanPath, skippedPath] = process.argv.slice(2)
if (!inputPath || !cleanPath || !skippedPath) {
    console.error("Usage: bun run check-urls.ts <input.csv> <clean.csv> <skipped.csv>")
    process.exit(1)
}

const CONCURRENCY = 10
const TIMEOUT_MS = 8000
const PARKED_PATTERNS = [
    /domain is for sale/i,
    /buy this domain/i,
    /sedoparking/i,
    /hugedomains/i,
    /parked free, courtesy of/i,
]

function parseCsvLine(line: string): string[] {
    const out: string[] = []
    let cur = ""
    let inQuotes = false
    for (let i = 0; i < line.length; i++) {
        const ch = line[i]
        if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') {
                cur += '"'
                i++
            } else {
                inQuotes = !inQuotes
            }
        } else if (ch === "," && !inQuotes) {
            out.push(cur.trim())
            cur = ""
        } else {
            cur += ch
        }
    }
    out.push(cur.trim())
    return out
}

function escapeCsv(val: string): string {
    if (/[",\n\r]/.test(val)) return `"${val.replace(/"/g, '""')}"`
    return val
}

function normalizeUrl(raw: string): string | null {
    const trimmed = raw.trim()
    if (!trimmed) return null
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    try {
        const parsed = new URL(withScheme)
        if (!parsed.hostname.includes(".")) return null
        for (const key of [...parsed.searchParams.keys()]) {
            if (key.toLowerCase().startsWith("utm_")) parsed.searchParams.delete(key)
        }
        return parsed.toString()
    } catch {
        return null
    }
}

async function checkWebsite(
    url: string,
): Promise<{ ok: boolean; flag?: "bot_blocked_403"; reason?: string }> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
        const res = await fetch(url, {
            method: "GET",
            redirect: "follow",
            signal: controller.signal,
            headers: { "user-agent": "Mozilla/5.0 (compatible; LeadgenPreFlight/1.0)" },
        })
        if (res.status === 403) return { ok: true, flag: "bot_blocked_403" }
        if (res.status >= 400) return { ok: false, reason: `http_${res.status}` }
        const snippet = (await res.text()).slice(0, 8000)
        if (PARKED_PATTERNS.some((re) => re.test(snippet))) {
            return { ok: false, reason: "parked_domain" }
        }
        return { ok: true }
    } catch (err) {
        const msg = err instanceof Error ? err.name : "fetch_error"
        return { ok: false, reason: msg === "AbortError" ? "timeout" : "unreachable" }
    } finally {
        clearTimeout(timer)
    }
}

const lines = readFileSync(inputPath, "utf8").split(/\r?\n/).filter(Boolean)
if (lines.length < 2) {
    console.error("Input CSV has no data rows.")
    process.exit(1)
}

const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase())
const emailIdx = headers.indexOf("email")
const webIdx = headers.indexOf("website")
if (emailIdx === -1 || webIdx === -1) {
    console.error("Input CSV must contain `email` and `website` columns.")
    process.exit(1)
}

const rows = lines.slice(1).map(parseCsvLine)
const seenEmails = new Set<string>()
const cleanRows: string[][] = []
const skippedRows: Array<{ row: string[]; reason: string }> = []

const toCheck: Array<{ row: string[]; url: string }> = []

for (const row of rows) {
    const email = (row[emailIdx] ?? "").toLowerCase().trim()
    if (!email || !email.includes("@")) {
        skippedRows.push({ row, reason: "invalid_email" })
        continue
    }
    if (seenEmails.has(email)) {
        skippedRows.push({ row, reason: "duplicate_email" })
        continue
    }
    seenEmails.add(email)

    const url = normalizeUrl(row[webIdx] ?? "")
    if (!url) {
        skippedRows.push({ row, reason: "missing_or_invalid_website" })
        continue
    }
    row[webIdx] = url
    toCheck.push({ row, url })
}

let cursor = 0
let botBlocked403 = 0
async function worker() {
    while (cursor < toCheck.length) {
        const item = toCheck[cursor++]
        const result = await checkWebsite(item.url)
        if (result.ok) {
            if (result.flag === "bot_blocked_403") botBlocked403++
            cleanRows.push(item.row)
        } else {
            skippedRows.push({ row: item.row, reason: result.reason ?? "unreachable" })
        }
    }
}

await Promise.all(Array.from({ length: Math.min(CONCURRENCY, toCheck.length) }, worker))

writeFileSync(
    cleanPath,
    [headers.map(escapeCsv).join(","), ...cleanRows.map((r) => r.map(escapeCsv).join(","))].join(
        "\n",
    ) + "\n",
)
writeFileSync(
    skippedPath,
    [
        [...headers, "skip_reason"].map(escapeCsv).join(","),
        ...skippedRows.map(({ row, reason }) => [...row, reason].map(escapeCsv).join(",")),
    ].join("\n") + "\n",
)

console.log(
    JSON.stringify({
        input: rows.length,
        clean: cleanRows.length,
        bot_blocked_403: botBlocked403,
        skipped: skippedRows.length,
    }),
)
