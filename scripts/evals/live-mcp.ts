/**
 * Minimal Streamable HTTP MCP client for optional --live evals.
 * Connects to configured remote MCP servers using API keys from .env.
 */
import type { OpenAiTool } from "./mock-mcp.ts"

interface RemoteServer {
    prefix: string
    url: string
    headers: Record<string, string>
}

export class LiveMcpClient {
    private servers: RemoteServer[] = []
    private toolToServer = new Map<string, { server: RemoteServer; remoteName: string }>()
    private tools: OpenAiTool[] = []
    private reqId = 1

    constructor(env: Record<string, string | undefined>) {
        if (env.PITCHLANE_API_KEY) {
            this.servers.push({
                prefix: "",
                url: env.PITCHLANE_MCP_URL || "https://mcp.pitchlane.com/mcp",
                headers: { "X-API-Key": env.PITCHLANE_API_KEY },
            })
        }
        if (env.GETLEADS_API_KEY) {
            this.servers.push({
                prefix: "",
                url: env.GETLEADS_MCP_URL || "https://app.getleads.io/api/mcp",
                headers: { Authorization: `Bearer ${env.GETLEADS_API_KEY}` },
            })
        }
        if (env.SMARTLEAD_API_KEY) {
            this.servers.push({
                prefix: "smartlead_",
                url: env.SMARTLEAD_MCP_URL || "https://mcp.smartlead.ai/mcp",
                headers: { Authorization: `Bearer ${env.SMARTLEAD_API_KEY}` },
            })
        }
    }

    private async rpc(server: RemoteServer, method: string, params: Record<string, unknown> = {}) {
        const res = await fetch(server.url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                ...server.headers,
            },
            body: JSON.stringify({ jsonrpc: "2.0", id: this.reqId++, method, params }),
        })
        if (!res.ok) throw new Error(`MCP ${server.url} HTTP ${res.status}`)
        const json = (await res.json()) as { result?: unknown; error?: { message: string } }
        if (json.error) throw new Error(`MCP error: ${json.error.message}`)
        return json.result
    }

    async init(): Promise<OpenAiTool[]> {
        for (const server of this.servers) {
            const list = (await this.rpc(server, "tools/list")) as {
                tools?: Array<{ name: string; description?: string; inputSchema?: Record<string, unknown> }>
            }
            for (const t of list?.tools ?? []) {
                const localName = `${server.prefix}${t.name}`
                this.toolToServer.set(localName, { server, remoteName: t.name })
                this.tools.push({
                    type: "function",
                    function: {
                        name: localName,
                        description: t.description ?? "",
                        parameters: t.inputSchema ?? { type: "object", properties: {} },
                    },
                })
            }
        }
        return this.tools
    }

    async call(name: string, args: Record<string, unknown>): Promise<unknown> {
        const entry = this.toolToServer.get(name)
        if (!entry) return { error: `Tool not connected in live mode: ${name}` }
        return this.rpc(entry.server, "tools/call", { name: entry.remoteName, arguments: args })
    }
}
