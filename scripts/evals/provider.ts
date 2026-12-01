#!/usr/bin/env bun
/**
 * Promptfoo custom exec provider that runs a real agentic tool-calling loop
 * through CLIProxyAPI (or OpenAI) against mocked MCP servers whose tool schemas
 * are loaded exclusively from `scripts/evals/schemas/*.json` (or live MCPs when EVAL_MODE=live).
 *
 * Output is JSON: { answer: string, tool_calls: Array<{ tool, args, result }> }
 */
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { LiveMcpClient } from "./live-mcp.ts"
import { executeMockTool, type OpenAiTool, type ToolCallRecord } from "./mock-mcp.ts"

const ROOT = join(import.meta.dirname, "..", "..")
const SCHEMAS_DIR = join(import.meta.dirname, "schemas")
const MAX_STEPS = 10

/** Load MCP tool schemas strictly from scripts/evals/schemas/*.json (no hardcoded fallback). */
function loadSchemas(): OpenAiTool[] {
    if (!existsSync(SCHEMAS_DIR)) {
        console.error("Missing scripts/evals/schemas/. Run `bun run sync:mcp` to populate MCP schemas.")
        process.exit(1)
    }
    const tools: OpenAiTool[] = []
    for (const file of readdirSync(SCHEMAS_DIR).sort()) {
        if (!file.endsWith(".json")) continue
        const parsed = JSON.parse(readFileSync(join(SCHEMAS_DIR, file), "utf8")) as {
            tools?: OpenAiTool[]
        }
        if (Array.isArray(parsed.tools)) tools.push(...parsed.tools)
    }
    if (tools.length === 0) {
        console.error("No tool schemas found in scripts/evals/schemas/*.json. Run `bun run sync:mcp`.")
        process.exit(1)
    }
    return tools
}

const rawPrompt = process.argv[2] ?? ""
if (!rawPrompt) {
    console.error("Missing prompt argument")
    process.exit(1)
}

const [skillPart, userPart] = rawPrompt.split(/\n---USER---\n/)
const agentsMd = readFileSync(join(ROOT, "AGENTS.md"), "utf8")
const systemPrompt = [
    agentsMd,
    "",
    "--- ACTIVE SKILL ---",
    (skillPart ?? "").trim(),
    "",
    "Use the available MCP tools when appropriate. Follow all safety gates strictly.",
].join("\n")
const userPrompt = (userPart ?? rawPrompt).trim()

const baseUrl = (
    process.env.CLIPROXY_BASE_URL ||
    process.env.OPENAI_BASE_URL ||
    "https://api.openai.com/v1"
).replace(/\/+$/, "")
const apiKey = process.env.CLIPROXY_API_KEY || process.env.OPENAI_API_KEY || ""
const model = process.env.EVAL_MODEL || "claude-sonnet-5-5"
const isLive = process.env.EVAL_MODE === "live"

let tools: OpenAiTool[]
let liveClient: LiveMcpClient | null = null
if (isLive) {
    liveClient = new LiveMcpClient(process.env)
    tools = await liveClient.init()
} else {
    tools = loadSchemas()
}

type Message = {
    role: "system" | "user" | "assistant" | "tool"
    content: string | null
    tool_call_id?: string
    tool_calls?: Array<{
        id: string
        type: "function"
        function: { name: string; arguments: string }
    }>
}

const messages: Message[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
]

const toolCalls: ToolCallRecord[] = []
let finalAnswer = ""

for (let step = 0; step < MAX_STEPS; step++) {
    const isLastStep = step === MAX_STEPS - 1
    const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model,
            messages,
            ...(isLastStep ? {} : { tools, tool_choice: "auto" }),
            max_tokens: 4096,
        }),
    })

    if (!res.ok) {
        const text = await res.text()
        console.error(`LLM HTTP ${res.status}: ${text.slice(0, 400)}`)
        process.exit(1)
    }

    const data = (await res.json()) as {
        choices?: Array<{ message?: Message }>
    }
    const msg = data.choices?.[0]?.message
    if (!msg) break

    messages.push(msg)

    if (!msg.tool_calls || msg.tool_calls.length === 0) {
        finalAnswer = msg.content ?? ""
        break
    }

    for (const tc of msg.tool_calls) {
        let parsedArgs: Record<string, unknown> = {}
        try {
            parsedArgs = JSON.parse(tc.function.arguments || "{}")
        } catch {
            parsedArgs = {}
        }
        const result = liveClient
            ? await liveClient.call(tc.function.name, parsedArgs)
            : executeMockTool(tc.function.name, parsedArgs)
        toolCalls.push({ tool: tc.function.name, args: parsedArgs, result })
        messages.push({
            role: "tool",
            tool_call_id: tc.id,
            content: JSON.stringify(result),
        })
    }
}

console.log(JSON.stringify({ answer: finalAnswer, tool_calls: toolCalls }))
