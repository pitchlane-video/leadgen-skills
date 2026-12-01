#!/usr/bin/env bun
/**
 * Runs inline Promptfoo evals for one skill or all skills under skills/<provider>/<skill>/evals/.
 *
 * Supports local CLIProxyAPI out of the box:
 *   CLIPROXY_BASE_URL=http://127.0.0.1:8317/v1
 *   CLIPROXY_API_KEY=<key>
 *   EVAL_MODEL=claude-sonnet-4-5
 *
 * Falls back to direct OPENAI_API_KEY / ANTHROPIC_API_KEY when CLIPROXY_BASE_URL is unset.
 *
 * Usage:
 *   bun run eval                                      # all skills
 *   bun run eval -- skills/pitchlane/launch-campaign  # single skill
 */
import { existsSync, readdirSync, statSync } from "node:fs"
import { join, relative, resolve } from "node:path"

const ROOT = join(import.meta.dirname, "..")
const SKILLS_DIR = join(ROOT, "skills")

function findEvalConfigs(target?: string): string[] {
    if (target) {
        const resolved = resolve(ROOT, target)
        const config = resolved.endsWith(".yaml")
            ? resolved
            : join(resolved, "evals", "promptfooconfig.yaml")
        if (!existsSync(config)) {
            console.error(`No eval config found at ${relative(ROOT, config)}`)
            process.exit(1)
        }
        return [config]
    }

    const configs: string[] = []
    if (!existsSync(SKILLS_DIR)) return configs

    for (const provider of readdirSync(SKILLS_DIR)) {
        const providerDir = join(SKILLS_DIR, provider)
        if (!statSync(providerDir).isDirectory()) continue
        for (const skill of readdirSync(providerDir)) {
            const config = join(providerDir, skill, "evals", "promptfooconfig.yaml")
            if (existsSync(config)) configs.push(config)
        }
    }
    return configs
}

const target = process.argv[2]
const configs = findEvalConfigs(target)

if (configs.length === 0) {
    console.log("No inline eval configs found yet.")
    process.exit(0)
}

// Build env for Promptfoo: prefer CLIProxyAPI when configured
const env: Record<string, string | undefined> = { ...process.env }
const cliproxyUrl = env.CLIPROXY_BASE_URL || env.EVAL_BASE_URL
const cliproxyKey = env.CLIPROXY_API_KEY || env.EVAL_API_KEY
const evalModel = env.EVAL_MODEL || "claude-sonnet-4-5"

const extraArgs: string[] = []
if (cliproxyUrl) {
    env.OPENAI_BASE_URL = cliproxyUrl
    env.OPENAI_API_BASE_URL = cliproxyUrl
    env.OPENAI_API_KEY = cliproxyKey || env.OPENAI_API_KEY || "cliproxy"
    env.PROMPTFOO_DEFAULT_GRADER_PROVIDER = `openai:chat:${evalModel}`
    extraArgs.push("--grader", `openai:chat:${evalModel}`)
    console.log(`Routing evals + grading through CLIProxy (${cliproxyUrl}, model: ${evalModel})`)
} else if (env.OPENAI_API_KEY) {
    env.EVAL_MODEL = env.EVAL_MODEL || "gpt-4o-mini"
    console.log(`Running evals via OpenAI (${env.EVAL_MODEL})`)
} else if (env.ANTHROPIC_API_KEY) {
    console.log("Running evals via Anthropic")
} else {
    console.error(
        "No eval credentials found. Set CLIPROXY_BASE_URL + CLIPROXY_API_KEY in .env (see .env.example), or OPENAI_API_KEY.",
    )
    process.exit(1)
}

let failed = 0
for (const config of configs) {
    const label = relative(ROOT, config)
    console.log(`\n=== Running eval: ${label} ===`)
    const proc = Bun.spawnSync(
        ["npx", "--yes", "promptfoo@latest", "eval", "-c", config, ...extraArgs],
        {
            cwd: ROOT,
            env,
            stdout: "inherit",
            stderr: "inherit",
        },
    )
    if (proc.exitCode !== 0) failed++
}

if (failed > 0) {
    console.error(`\n${failed} of ${configs.length} eval suite(s) failed.`)
    process.exit(1)
}

console.log(`\nAll ${configs.length} eval suite(s) passed.`)
