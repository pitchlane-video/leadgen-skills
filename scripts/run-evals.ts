#!/usr/bin/env bun
/**
 * Runs inline Promptfoo evals for one skill path or every skill in skills/<provider>/<skill>/evals/.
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

let failed = 0
for (const config of configs) {
    const label = relative(ROOT, config)
    console.log(`\n=== Running eval: ${label} ===`)
    const proc = Bun.spawnSync(["npx", "--yes", "promptfoo@latest", "eval", "-c", config], {
        cwd: ROOT,
        stdout: "inherit",
        stderr: "inherit",
    })
    if (proc.exitCode !== 0) failed++
}

if (failed > 0) {
    console.error(`\n${failed} of ${configs.length} eval suite(s) failed.`)
    process.exit(1)
}

console.log(`\nAll ${configs.length} eval suite(s) passed.`)
