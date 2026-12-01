#!/usr/bin/env bun
/**
 * Fetches live `tools/list` schemas from configured remote MCP servers and writes
 * normalized snapshots to scripts/evals/schemas/<provider>.json so offline mock evals
 * stay in sync with real upstream tool names, descriptions, and input schemas.
 *
 * Usage:
 *   bun run sync:mcp                # Sync every provider that has an API key in .env
 *   bun run sync:mcp -- pitchlane   # Sync one provider only
 */
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const SCHEMAS_DIR = join(import.meta.dirname, "schemas")

interface ProviderSpec {
    id: string
    url: string
    prefix: string
    authHeader: () => Record<string, string> | null
}

const PROVIDERS: ProviderSpec[] = [
    {
        id: "pitchlane",
        url: process.env.PITCHLANE_MCP_URL || "https://mcp.pitchlane.com/mcp",
        prefix: "",
        authHeader: () =>
            process.env.PITCHLANE_API_KEY ? { "X-API-Key": process.env.PITCHLANE_API_KEY } : null,
    },
    {
        id: "getleads",
        url: process.env.GETLEADS_MCP_URL || "https://app.getleads.io/api/mcp",
        prefix: "",
        authHeader: () =>
            process.env.GETLEADS_API_KEY
                ? { Authorization: `Bearer ${process.env.GETLEADS_API_KEY}` }
                : null,
    },
    {
        id: "smartlead",
        url: process.env.SMARTLEAD_MCP_URL || "https://mcp.smartlead.ai/mcp",
        prefix: "smartlead_",
        authHeader: () =>
            process.env.SMARTLEAD_API_KEY
                ? { Authorization: `Bearer ${process.env.SMARTLEAD_API_KEY}` }
                : null,
    },
]

const only = process.argv[2]
const selected = only ? PROVIDERS.filter((p) => p.id === only) : PROVIDERS
if (selected.length === 0) {
    console.error(`Unknown provider "${only}". Valid: ${PROVIDERS.map((p) => p.id).join(", ")}`)
    process.exit(1)
}

mkdirSync(SCHEMAS_DIR, { recursive: true })

let synced = 0
for (const provider of selected) {
    const headers = provider.authHeader()
    if (!headers) {
        console.log(`Skipping ${provider.id} (no API key set in .env)`)
        continue
    }

    const res = await fetch(provider.url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            ...headers,
        },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
    })

    if (!res.ok) {
        console.error(`Failed ${provider.id} (${provider.url}): HTTP ${res.status}`)
        process.exit(1)
    }

    const json = (await res.json()) as {
        result?: {
            tools?: Array<{
                name: string
                description?: string
                inputSchema?: Record<string, unknown>
            }>
        }
        error?: { message: string }
    }

    if (json.error) {
        console.error(`MCP error from ${provider.id}: ${json.error.message}`)
        process.exit(1)
    }

    const tools = (json.result?.tools ?? [])
        .map((t) => ({
            type: "function" as const,
            function: {
                name: `${provider.prefix}${t.name}`,
                description: t.description ?? "",
                parameters: t.inputSchema ?? { type: "object", properties: {} },
            },
        }))
        .sort((a, b) => a.function.name.localeCompare(b.function.name))

    const outPath = join(SCHEMAS_DIR, `${provider.id}.json`)
    writeFileSync(
        outPath,
        `${JSON.stringify({ provider: provider.id, url: provider.url, syncedAt: new Date().toISOString(), tools }, null, 2)}\n`,
    )
    console.log(`Synced ${provider.id}: ${tools.length} tool(s) -> scripts/evals/schemas/${provider.id}.json`)
    synced++
}

if (synced === 0) {
    console.log("No providers synced. Add PITCHLANE_API_KEY, GETLEADS_API_KEY, or SMARTLEAD_API_KEY to .env.")
}
