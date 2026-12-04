#!/usr/bin/env bun
/**
 * Auto-generates:
 * 1. The Skills & Providers catalog tables in README.md (between SKILLS_TABLE markers)
 * 2. The `plugins[0].skills` list in .claude-plugin/marketplace.json
 * 3. The `skills` list in .cursor-plugin/plugin.json
 *
 * Usage:
 *   bun run sync          # Rewrite README.md and both plugin manifests in place
 *   bun run sync:check    # Exit 1 if any of them is out of date
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"

const ROOT = join(import.meta.dirname, "..")
const SKILLS_DIR = join(ROOT, "skills")
const README_PATH = join(ROOT, "README.md")
const MARKETPLACE_PATH = join(ROOT, ".claude-plugin", "marketplace.json")
const CURSOR_PLUGIN_PATH = join(ROOT, ".cursor-plugin", "plugin.json")

const START_MARKER = "<!-- SKILLS_TABLE:START -->"
const END_MARKER = "<!-- SKILLS_TABLE:END -->"

interface SkillEntry {
    provider: string
    folder: string
    relDir: string
    name: string
    description: string
    status: "official" | "community"
    iface: string
    hasEvals: boolean
    evalTestCount: number
}

function parseSkillFrontmatter(content: string): {
    name: string
    description: string
    status: "official" | "community"
    iface: string
} {
    const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content)
    const body = match?.[1] ?? ""

    const getTop = (key: string) => {
        const m = new RegExp(`^${key}:\\s*(.+)$`, "m").exec(body)
        return m ? m[1].trim().replace(/^["']|["']$/g, "") : ""
    }
    const getNested = (key: string) => {
        const m = new RegExp(`^\\s+${key}:\\s*(.+)$`, "m").exec(body)
        return m ? m[1].trim().replace(/^["']|["']$/g, "") : ""
    }

    const rawStatus = (getNested("status") || getTop("status")).toLowerCase()
    const status = rawStatus === "official" ? "official" : "community"
    const iface = getNested("interface") || getTop("interface") || "mcp"

    return {
        name: getTop("name"),
        description: getTop("description"),
        status,
        iface,
    }
}

function countEvalTests(evalPath: string): number {
    if (!existsSync(evalPath)) return 0
    const content = readFileSync(evalPath, "utf8")
    const testsSection = content.split(/^tests:\s*$/m)[1]
    if (!testsSection) return 0
    const matches = testsSection.match(/^  -\s+/gm)
    return matches ? matches.length : 0
}

function collectSkills(): SkillEntry[] {
    const entries: SkillEntry[] = []
    if (!existsSync(SKILLS_DIR)) return entries

    const providers = readdirSync(SKILLS_DIR).sort((a, b) => {
        if (a === "playbooks") return -1
        if (b === "playbooks") return 1
        if (a === "pitchlane") return -1
        if (b === "pitchlane") return 1
        return a.localeCompare(b)
    })

    for (const provider of providers) {
        const providerDir = join(SKILLS_DIR, provider)
        if (!statSync(providerDir).isDirectory()) continue

        for (const folder of readdirSync(providerDir).sort()) {
            const skillDir = join(providerDir, folder)
            if (!statSync(skillDir).isDirectory()) continue
            const skillFile = join(skillDir, "SKILL.md")
            if (!existsSync(skillFile)) continue

            const fm = parseSkillFrontmatter(readFileSync(skillFile, "utf8"))
            const evalPath = join(skillDir, "evals", "promptfooconfig.yaml")
            const hasEvals = existsSync(evalPath)
            const evalTestCount = countEvalTests(evalPath)

            entries.push({
                provider,
                folder,
                relDir: relative(ROOT, skillDir),
                name: fm.name || folder,
                description: fm.description,
                status: fm.status,
                iface: fm.iface,
                hasEvals,
                evalTestCount,
            })
        }
    }

    return entries
}

function formatStatus(status: "official" | "community"): string {
    return status === "official" ? "Official" : "Community"
}

function formatEvals(entry: SkillEntry): string {
    if (!entry.hasEvals) return "Missing"
    if (entry.evalTestCount === 1) return "Yes (1 test)"
    return entry.evalTestCount > 1 ? `Yes (${entry.evalTestCount} tests)` : "Yes"
}

function shortDesc(desc: string): string {
    const firstSentence = desc.split(/(?<!\b(?:vs|e\.g|i\.e))(?<=[.!?])\s+/)[0] ?? desc
    return firstSentence.length > 120 ? `${firstSentence.slice(0, 117)}...` : firstSentence
}

function renderCatalog(entries: SkillEntry[]): string {
    if (entries.length === 0) {
        return "_Skills are being added — run `bun run sync` to refresh this table._"
    }

    // Provider summary table
    const byProvider = new Map<string, SkillEntry[]>()
    for (const entry of entries) {
        const list = byProvider.get(entry.provider) ?? []
        list.push(entry)
        byProvider.set(entry.provider, list)
    }

    const providerLines = [
        "### Providers Overview",
        "",
        "| Provider | Support Level | Interface | Skills | Evals Coverage |",
        "|---|---|---|---|---|",
    ]
    for (const [provider, list] of byProvider) {
        const support = list.every((s) => s.status === "official")
            ? "Official"
            : list.some((s) => s.status === "official")
              ? "Mixed (Official + Community)"
              : "Community Baseline"
        const ifaces = [...new Set(list.map((s) => s.iface.toUpperCase()))].join(", ")
        const withEvals = list.filter((s) => s.hasEvals).length
        providerLines.push(
            `| [${provider}](skills/${provider}/) | ${support} | ${ifaces} | ${list.length} | ${withEvals}/${list.length} |`,
        )
    }

    // Full skills table
    const skillLines = [
        "",
        "### All Skills",
        "",
        "| Skill | Provider | Support | Evals | What it does |",
        "|---|---|---|---|---|",
    ]
    for (const entry of entries) {
        skillLines.push(
            `| [\`${entry.name}\`](${entry.relDir}/SKILL.md) | ${entry.provider} | ${formatStatus(entry.status)} | ${formatEvals(entry)} | ${shortDesc(entry.description)} |`,
        )
    }

    return [...providerLines, ...skillLines].join("\n")
}

const checkOnly = process.argv.includes("--check")
const entries = collectSkills()

// 1. Update README.md
const readme = readFileSync(README_PATH, "utf8")
const startIdx = readme.indexOf(START_MARKER)
const endIdx = readme.indexOf(END_MARKER)
if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    console.error(`README.md is missing ${START_MARKER} ... ${END_MARKER} markers.`)
    process.exit(1)
}

const nextReadme =
    readme.slice(0, startIdx + START_MARKER.length) +
    "\n" +
    renderCatalog(entries) +
    "\n" +
    readme.slice(endIdx)

// 2. Update .claude-plugin/marketplace.json
const marketplaceRaw = readFileSync(MARKETPLACE_PATH, "utf8")
const marketplace = JSON.parse(marketplaceRaw)
if (Array.isArray(marketplace.plugins) && marketplace.plugins[0]) {
    marketplace.plugins[0].skills = entries.map((e) => `./${e.relDir}`)
}
const nextMarketplace = `${JSON.stringify(marketplace, null, 2)}\n`

// 3. Update .cursor-plugin/plugin.json
const cursorRaw = readFileSync(CURSOR_PLUGIN_PATH, "utf8")
const cursorPlugin = JSON.parse(cursorRaw)
cursorPlugin.skills = entries.map((e) => `./${e.relDir}`)
const nextCursor = `${JSON.stringify(cursorPlugin, null, 2)}\n`

const readmeChanged = nextReadme !== readme
const marketplaceChanged = nextMarketplace !== marketplaceRaw
const cursorChanged = nextCursor !== cursorRaw

if (checkOnly) {
    if (readmeChanged || marketplaceChanged || cursorChanged) {
        console.error(
            "Catalog is out of sync. Run `bun run sync` to update README.md, .claude-plugin/marketplace.json and .cursor-plugin/plugin.json.",
        )
        process.exit(1)
    }
    console.log(`Catalog is in sync (${entries.length} skill(s)).`)
    process.exit(0)
}

if (readmeChanged) writeFileSync(README_PATH, nextReadme, "utf8")
if (marketplaceChanged) writeFileSync(MARKETPLACE_PATH, nextMarketplace, "utf8")
if (cursorChanged) writeFileSync(CURSOR_PLUGIN_PATH, nextCursor, "utf8")

const anyChanged = readmeChanged || marketplaceChanged || cursorChanged
console.log(`Synced catalog (${entries.length} skill(s))${anyChanged ? " - updated files." : " - already up to date."}`)
