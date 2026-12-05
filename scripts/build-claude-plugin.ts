#!/usr/bin/env bun
/**
 * Builds the Markdown-only copy of the pack that the Claude plugin directory
 * accepts from a community (non-Verified) publisher, into an output folder:
 *
 *   .claude-plugin/plugin.json   (copied from the repo root)
 *   .claude-plugin/icon.png
 *   .mcp.json                    (the same MCP servers as the root pack)
 *   skills/<name>/SKILL.md       (one folder per skill, named by its `name`)
 *   README.md, LICENSE
 *
 * Why a separate build: the directory treats the folder it is given as the
 * plugin. It refuses scripts, package manifests with scripts, workflows and
 * .env files from community publishers, and Claude Code loads skills only at
 * skills/<name>/SKILL.md, while this repo groups them as skills/<group>/<name>.
 * The helper scripts four skills use stay in the full pack on main; the copy
 * here says where to get them. Evals are left out.
 *
 * The `claude-plugin` workflow runs this on every push to main and commits the
 * result to the `claude-plugin` branch, which the directory tracks.
 *
 * With --gemini it also copies gemini-extension.json, which makes the same
 * folder a Gemini CLI extension (Gemini also loads only skills/<name>/SKILL.md).
 * The gemini-release workflow packs that folder as the release archive.
 *
 * Usage: bun run scripts/build-claude-plugin.ts --out <dir> [--gemini]
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { join, relative } from "node:path"

const ROOT = join(import.meta.dirname, "..")
const SKILLS_DIR = join(ROOT, "skills")
const REPO_URL = "https://github.com/pitchlane-video/leadgen-skills"

const outIdx = process.argv.indexOf("--out")
const OUT = outIdx > -1 ? process.argv[outIdx + 1] : undefined
if (!OUT) {
    console.error("Usage: bun run scripts/build-claude-plugin.ts --out <dir> [--gemini]")
    process.exit(1)
}

interface Skill {
    name: string
    relDir: string
    content: string
}

function skillName(content: string, fallback: string): string {
    const front = /^---\r?\n([\s\S]*?)\r?\n---/.exec(content)?.[1] ?? ""
    const m = /^name:\s*(.+)$/m.exec(front)
    return m ? m[1].trim().replace(/^["']|["']$/g, "") : fallback
}

function collectSkills(): Skill[] {
    const skills: Skill[] = []
    for (const group of readdirSync(SKILLS_DIR).sort()) {
        const groupDir = join(SKILLS_DIR, group)
        if (!statSync(groupDir).isDirectory()) continue
        for (const folder of readdirSync(groupDir).sort()) {
            const skillFile = join(groupDir, folder, "SKILL.md")
            if (!existsSync(skillFile)) continue
            const content = readFileSync(skillFile, "utf8")
            skills.push({ name: skillName(content, folder), relDir: relative(ROOT, join(groupDir, folder)), content })
        }
    }
    const seen = new Set<string>()
    for (const s of skills) {
        if (!/^[a-z0-9-]+$/.test(s.name)) throw new Error(`${s.relDir}: skill name "${s.name}" must be lowercase letters, digits and hyphens`)
        if (seen.has(s.name)) throw new Error(`Two skills are named "${s.name}"`)
        seen.add(s.name)
    }
    return skills
}

const HELPER_NOTE = [
    "> **Helper scripts:** this is the Markdown-only edition of Leadgen Skills from the Claude plugin directory.",
    `> The \`bun run …/scripts/…\` helpers mentioned below ship in the full pack at ${REPO_URL}`,
    "> (install it with `bunx skills add pitchlane-video/leadgen-skills`). If they are not in the workspace, do the same checks step by step instead.",
    "",
].join("\n")

/** Points relative script links at GitHub and notes where helper scripts live. */
function toPluginSkill(skill: Skill): string {
    let content = skill.content.replace(/\]\(scripts\//g, `](${REPO_URL}/blob/main/${skill.relDir}/scripts/`)
    if (/scripts\//.test(skill.content)) {
        const end = /^---\r?\n[\s\S]*?\r?\n---\r?\n/.exec(content)
        const at = end ? end[0].length : 0
        content = `${content.slice(0, at)}\n${HELPER_NOTE}${content.slice(at)}`
    }
    return content
}

function readme(skills: Skill[]): string {
    return [
        "# Pitchlane Leadgen Skills",
        "",
        `${skills.length} open-source agent skills for personalized video cold outreach: campaign design, list cleaning, deliverability, email copy, video scripts, Pitchlane renders, and GetLeads, Instantly and Smartlead handoff.`,
        "",
        "Pitchlane checks applicable test-video approval state before batch rendering. The skills instruct your agent to ask before paid lead exports, batch renders and sending; these are playbook instructions, not limits Pitchlane enforces.",
        "",
        "This is the Markdown-only edition published in the Claude plugin directory. It is built automatically from",
        `${REPO_URL}, where the full pack, its helper scripts, evals and a starter workspace live.`,
        "",
        "## MCP servers",
        "",
        "The plugin declares these remote MCP servers in `.mcp.json`. Each one asks you to sign in with your own account for that service:",
        "",
        "- Pitchlane: `https://mcp.pitchlane.com/mcp`",
        "- GetLeads.io: `https://app.getleads.io/api/mcp`",
        "- Smartlead: `https://mcp.smartlead.ai/mcp`",
        "- Instantly: `https://mcp.instantly.ai/mcp`",
        "",
        "## Data sent outside these MCP servers",
        "",
        "- **Prospect websites:** list cleaning (and the campaign checkup that re-runs it) requests each lead's website to confirm it loads, and some playbooks open a prospect's site to take screenshots. These requests go to the prospects' own websites.",
        "- **DNS and reputation lookups:** the deliverability audit, the Instantly and Smartlead health checks and sender-domain matching look up DNS records for your sending domains through public DNS, and the deliverability audit can check public blocklists such as Spamhaus or MXToolbox. Only your sending domains are looked up.",
        "",
        "Lead data otherwise goes only to the MCP servers above. Files the skills write stay in your workspace.",
        "",
        "## Skills",
        "",
        ...skills.map((s) => `- \`${s.name}\``),
        "",
        "More at https://skills.pitchlane.com. Licensed under MIT.",
        "",
    ].join("\n")
}

const skills = collectSkills()
rmSync(OUT, { recursive: true, force: true })
mkdirSync(join(OUT, ".claude-plugin"), { recursive: true })
copyFileSync(join(ROOT, ".claude-plugin", "plugin.json"), join(OUT, ".claude-plugin", "plugin.json"))
copyFileSync(join(ROOT, ".claude-plugin", "icon.png"), join(OUT, ".claude-plugin", "icon.png"))
copyFileSync(join(ROOT, ".mcp.json"), join(OUT, ".mcp.json"))
copyFileSync(join(ROOT, "LICENSE"), join(OUT, "LICENSE"))
if (process.argv.includes("--gemini")) {
    copyFileSync(join(ROOT, "gemini-extension.json"), join(OUT, "gemini-extension.json"))
}
writeFileSync(join(OUT, "README.md"), readme(skills))
for (const skill of skills) {
    mkdirSync(join(OUT, "skills", skill.name), { recursive: true })
    writeFileSync(join(OUT, "skills", skill.name, "SKILL.md"), toPluginSkill(skill))
}
console.log(`Built the Claude plugin edition (${skills.length} skills) in ${OUT}`)
