#!/usr/bin/env bun
/**
 * Validates the repository's skill layout, SKILL.md frontmatter, and inline evals.
 *
 * Enforces:
 * - Skills live at skills/<provider>/<skill-name>/SKILL.md (2 levels deep)
 * - No SKILL.md directly in skills/<provider>/ (would shadow nested skills)
 * - Frontmatter has unique kebab-case `name` and non-empty `description`
 * - Every skill has an inline `evals/promptfooconfig.yaml`
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative } from "node:path"

const ROOT = join(import.meta.dirname, "..")
const SKILLS_DIR = join(ROOT, "skills")

const errors: string[] = []
const seenNames = new Map<string, string>()

function parseFrontmatter(content: string): Record<string, string> | null {
    const match = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content)
    if (!match) return null
    const fields: Record<string, string> = {}
    for (const line of match[1].split(/\r?\n/)) {
        const kv = /^([a-zA-Z0-9_-]+):\s*(.*)$/.exec(line)
        if (kv) fields[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "")
    }
    return fields
}

if (!existsSync(SKILLS_DIR)) {
    console.error("Missing skills/ directory.")
    process.exit(1)
}

let skillCount = 0

for (const provider of readdirSync(SKILLS_DIR)) {
    const providerDir = join(SKILLS_DIR, provider)
    if (!statSync(providerDir).isDirectory()) continue

    // Prevent shadowing in `npx skills add`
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

        if (!fm.name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(fm.name)) {
            errors.push(`${relPath}: Invalid or missing kebab-case \`name\` (${fm.name ?? "empty"})`)
        } else if (seenNames.has(fm.name)) {
            errors.push(
                `${relPath}: Duplicate skill name "${fm.name}" (already used in ${seenNames.get(fm.name)})`,
            )
        } else {
            seenNames.set(fm.name, relPath)
        }

        if (!fm.description || fm.description.length < 20) {
            errors.push(`${relPath}: Missing or too-short \`description\` (min 20 chars)`)
        }

        const evalConfig = join(skillDir, "evals", "promptfooconfig.yaml")
        if (!existsSync(evalConfig)) {
            errors.push(`${relative(ROOT, skillDir)}: Missing inline evals/promptfooconfig.yaml`)
        }
    }
}

if (errors.length > 0) {
    console.error(`Skill validation failed (${errors.length} error(s)):\n`)
    for (const err of errors) console.error(`  - ${err}`)
    process.exit(1)
}

console.log(`Validated ${skillCount} skill(s) successfully.`)
