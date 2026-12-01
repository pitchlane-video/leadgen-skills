#!/usr/bin/env bun
/**
 * Runs inline Promptfoo evals for one skill or all skills under skills/<provider>/<skill>/evals/.
 *
 * Modes:
 *   Default: Mock MCP servers (fast, free, deterministic — safe for PRs)
 *   --live:  Connects to real remote MCP servers using PITCHLANE_API_KEY / GETLEADS_API_KEY / SMARTLEAD_API_KEY
 *
 * LLM routing:
 *   Set CLIPROXY_BASE_URL + CLIPROXY_API_KEY in .env to route both agent & grader through CLIProxyAPI.
 *   Otherwise uses OPENAI_API_KEY.
 *
 * Usage:
 *   bun run eval                                      # all skills (mock MCP)
 *   bun run eval -- skills/getleads/source-leads      # single skill (mock MCP)
 *   bun run eval -- --live skills/pitchlane/time-pages # live MCP
 */
import { existsSync, readdirSync, statSync } from "node:fs"
import { join, relative, resolve } from "node:path"

const ROOT = join(import.meta.dirname, "..", "..")
const SKILLS_DIR = join(ROOT, "skills")

const rawArgs = process.argv.slice(2)
const isLive = rawArgs.includes("--live")
const target = rawArgs.find((a) => !a.startsWith("--"))

function findEvalConfigs(skillTarget?: string): string[] {
    if (skillTarget) {
        const resolved = resolve(ROOT, skillTarget)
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

const configs = findEvalConfigs(target)
if (configs.length === 0) {
    console.log("No inline eval configs found yet.")
    process.exit(0)
}

const env: Record<string, string | undefined> = { ...process.env }
const cliproxyUrl = env.CLIPROXY_BASE_URL || env.EVAL_BASE_URL
const cliproxyKey = env.CLIPROXY_API_KEY || env.EVAL_API_KEY
const evalModel = env.EVAL_MODEL || (cliproxyUrl ? "claude-sonnet-4-5" : "gpt-4o-mini")

env.EVAL_MODEL = evalModel
env.EVAL_MODE = isLive ? "live" : "mock"

const extraArgs: string[] = []
if (cliproxyUrl) {
    env.OPENAI_BASE_URL = cliproxyUrl
    env.OPENAI_API_BASE_URL = cliproxyUrl
    env.OPENAI_API_KEY = cliproxyKey || env.OPENAI_API_KEY || "cliproxy"
    env.PROMPTFOO_DEFAULT_GRADER_PROVIDER = `openai:chat:${evalModel}`
    extraArgs.push("--grader", `openai:chat:${evalModel}`)
    console.log(`Evals: ${env.EVAL_MODE} MCP | CLIProxy (${cliproxyUrl}, model: ${evalModel})`)
} else if (env.OPENAI_API_KEY) {
    console.log(`Evals: ${env.EVAL_MODE} MCP | OpenAI (${evalModel})`)
} else {
    console.error(
        "No LLM credentials found. Set CLIPROXY_BASE_URL + CLIPROXY_API_KEY in .env (see .env.example), or OPENAI_API_KEY.",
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
