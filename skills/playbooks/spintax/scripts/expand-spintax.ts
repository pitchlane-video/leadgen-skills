#!/usr/bin/env bun
/**
 * Expands spintax expressions (e.g. `{option A|option B}` or `{{RANDOM |option A |option B}}`)
 * while preserving merge variables (`{{first_name}}`, `{{company_name}}`, `{{thumbnailEmbed}}`),
 * validates balanced braces, and prints combinations so an agent can read and verify every output.
 *
 * Usage:
 *   bun run skills/playbooks/spintax/scripts/expand-spintax.ts <file-or-text> [--limit 20] [--syntax auto|curly|instantly]
 */
import { existsSync, readFileSync } from "node:fs"

const args = process.argv.slice(2)
let inputArg = ""
let limit = 25
let syntax: "auto" | "curly" | "instantly" = "auto"

for (let i = 0; i < args.length; i++) {
    const a = args[i]
    if (a === "--limit" && args[i + 1]) {
        limit = Number(args[++i]) || 25
    } else if (a === "--syntax" && args[i + 1]) {
        const s = args[++i]
        if (s === "auto" || s === "curly" || s === "instantly") syntax = s
    } else if (!inputArg) {
        inputArg = a
    }
}

if (!inputArg) {
    console.error(
        "Usage: bun run expand-spintax.ts <file-or-text> [--limit 25] [--syntax auto|curly|instantly]",
    )
    process.exit(1)
}

const raw = existsSync(inputArg) ? readFileSync(inputArg, "utf8") : inputArg

// Normalize Instantly `{{RANDOM |a |b}}` to `{a|b}` when detected so one expander handles both.
function normalizeSpintax(text: string): string {
    if (syntax === "curly") return text
    return text.replace(/\{\{\s*RANDOM\s*\|([\s\S]*?)\}\}/gi, (_m, inner: string) => {
        const parts = inner.split("|").map((p) => p.trim())
        return `{${parts.join("|")}}`
    })
}

// Temporarily shield double-brace merge variables like `{{first_name}}` so they are never treated as spintax.
const placeholders: string[] = []
function shieldMergeVars(text: string): string {
    return text.replace(/\{\{[^{}|]+\}\}/g, (match) => {
        const idx = placeholders.push(match) - 1
        return `\u0000VAR_${idx}\u0000`
    })
}
function restoreMergeVars(text: string): string {
    return text.replace(/\u0000VAR_(\d+)\u0000/g, (_m, i) => placeholders[Number(i)] ?? "")
}

function checkBalancedBraces(text: string): string | null {
    let depth = 0
    for (let i = 0; i < text.length; i++) {
        if (text[i] === "{") depth++
        else if (text[i] === "}") depth--
        if (depth < 0) return `Unmatched '}' at index ${i}`
    }
    if (depth !== 0) return `Unclosed '{' (${depth} remaining)`
    return null
}

function expand(text: string, maxResults: number): { outputs: string[]; truncated: boolean } {
    const match = /\{([^{}]+)\}/.exec(text)
    if (!match) return { outputs: [text], truncated: false }

    const options = match[1].split("|")
    const before = text.slice(0, match.index)
    const after = text.slice(match.index + match[0].length)

    const outputs: string[] = []
    let truncated = false

    for (const opt of options) {
        const remaining = maxResults - outputs.length
        if (remaining <= 0) {
            truncated = true
            break
        }
        const sub = expand(`${before}${opt}${after}`, remaining)
        outputs.push(...sub.outputs)
        if (sub.truncated) truncated = true
    }

    return { outputs, truncated }
}

const normalized = normalizeSpintax(raw)
const shielded = shieldMergeVars(normalized)
const braceError = checkBalancedBraces(shielded)
if (braceError) {
    console.error(`Spintax syntax error: ${braceError}`)
    process.exit(1)
}

const { outputs, truncated } = expand(shielded, limit)
const rendered = outputs.map((o) => restoreMergeVars(o))

console.log(
    JSON.stringify(
        {
            shown: rendered.length,
            truncated,
            merge_vars_preserved: [...new Set(placeholders)],
            combinations: rendered,
        },
        null,
        2,
    ),
)
