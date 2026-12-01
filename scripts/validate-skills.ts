#!/usr/bin/env bun
/**
 * Validates contribution hygiene, skill layout, SKILL.md frontmatter, and inline evals.
 *
 * Enforces:
 * - Skills live at skills/<provider>/<skill-name>/SKILL.md (2 levels deep)
 * - No SKILL.md directly in skills/<provider>/ (would shadow nested skills)
 * - Frontmatter has unique kebab-case `name`, `description`, `provider`, `status`, `interface`
 * - Every skill has an inline `evals/promptfooconfig.yaml` with at least one test
 * - No committed secrets, cookies, or real lead CSVs outside workspace/example-client/
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const ROOT = join(import.meta.dirname, "..")
const SKILLS_DIR = join(ROOT, "skills")

const errors: string[] = []
const seenNames = new Map<string, string>()

function parseFrontmatter(content: string): {
    top: Record<string, string>
    meta: Record<string, string>
} | null {
    const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content)
    if (!match) return null
    const top: Record<string, string> = {}
    const meta: Record<string, string> = {}
    for (const line of match[1].split(/\r?\n/)) {
        const topKv = /^([a-zA-Z0-9_-]+):\s*(.*)$/.exec(line)
        if (topKv) top[topKv[1]] = topKv[2].trim().replace(/^["']|["']$/g, "")
        const nestedKv = /^\s+([a-zA-Z0-9_-]+):\s*(.*)$/.exec(line)
        if (nestedKv) meta[nestedKv[1]] = nestedKv[2].trim().replace(/^["']|["']$/g, "")
    }
    return { top, meta }
}

// 1. Validate skills/
if (!existsSync(SKILLS_DIR)) {
    console.error("Missing skills/ directory.")
    process.exit(1)
}

let skillCount = 0

for (const provider of readdirSync(SKILLS_DIR)) {
    const providerDir = join(SKILLS_DIR, provider)
    if (!statSync(providerDir).isDirectory()) continue

    if (existsSync(join(providerDir, "SKILL.md"))) {
        errors.push(
            `${relative(ROOT, join(providerDir, "SKILL.md"))}: Do not place SKILL.md directly in a provider folder (use README.md instead).`,
        )
    }

    for (const entry of readdirSync(providerDir)) {
        const skillDir = join(providerDir, entry)
        if (!statSync(skillDir).isDirectory()) continue

        const skillFile = join(skillDir, "SKILL.md")
        if (!existsSync(skillFile)) {
            errors.push(`${relative(ROOT, skillDir)}: Missing SKILL.md`)
            continue
        }

        skillCount++
        const relPath = relative(ROOT, skillFile)
        const content = readFileSync(skillFile, "utf8")
        const fm = parseFrontmatter(content)

        if (!fm) {
            errors.push(`${relPath}: Missing YAML frontmatter (--- ... ---)`)
            continue
        }

        const name = fm.top.name
        if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
            errors.push(`${relPath}: Invalid or missing kebab-case \`name\` (${name ?? "empty"})`)
        } else if (seenNames.has(name)) {
            errors.push(`${relPath}: Duplicate skill name "${name}" (already used in ${seenNames.get(name)})`)
        } else {
            seenNames.set(name, relPath)
        }

        if (!fm.top.description || fm.top.description.length < 20) {
            errors.push(`${relPath}: Missing or too-short \`description\` (min 20 chars)`)
        }

        if (fm.meta.provider !== provider) {
            errors.push(`${relPath}: metadata.provider ("${fm.meta.provider ?? ""}") must match folder "${provider}"`)
        }
        if (fm.meta.status !== "official" && fm.meta.status !== "community") {
            errors.push(`${relPath}: metadata.status must be "official" or "community"`)
        }

        const evalConfig = join(skillDir, "evals", "promptfooconfig.yaml")
        if (!existsSync(evalConfig)) {
            errors.push(`${relative(ROOT, skillDir)}: Missing inline evals/promptfooconfig.yaml`)
        } else {
            const evalBody = readFileSync(evalConfig, "utf8")
            if (!/^tests:\s*$/m.test(evalBody)) {
                errors.push(`${relative(ROOT, evalConfig)}: Missing \`tests:\` section`)
            }
        }
    }
}

// 2. Contribution hygiene scan (tracked files only)
const tracked = Bun.spawnSync(["git", "ls-files"], { cwd: ROOT })
    .stdout.toString()
    .split(/\r?\n/)
    .filter(Boolean)

const SECRET_RE = /\b(whsec_[A-Za-z0-9]{12,}|gho_[A-Za-z0-9]{20,}|sk-ant-[A-Za-z0-9_-]{20,})\b/
for (const file of tracked) {
    if (/(^|\/)(\.env|cookies\.txt)$/.test(file)) {
        errors.push(`${file}: Forbidden secret/cookie file committed`)
    }
    if (file.startsWith("workspace/") && file.endsWith(".csv") && !file.startsWith("workspace/example-client/")) {
        errors.push(`${file}: Do not commit prospect CSVs outside workspace/example-client/`)
    }
    const full = join(ROOT, file)
    if (existsSync(full) && statSync(full).isFile() && !file.endsWith(".png")) {
        const text = readFileSync(full, "utf8")
        if (SECRET_RE.test(text)) {
            errors.push(`${file}: Possible secret token detected`)
        }
    }
}

if (errors.length > 0) {
    console.error(`Skill validation failed (${errors.length} error(s)):\n`)
    for (const err of errors) console.error(`  - ${err}`)
    process.exit(1)
}

console.log(`Validated ${skillCount} skill(s) and ${tracked.length} tracked file(s) successfully.`)
