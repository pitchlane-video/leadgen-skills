/**
 * Deterministic mock MCP tool catalog & stateful executor for offline skill evals.
 * Mirrors the real tool names and response shapes of:
 *   - Pitchlane MCP (https://mcp.pitchlane.com/mcp)
 *   - GetLeads.io MCP (https://app.getleads.io/api/mcp)
 *   - Smartlead MCP (https://mcp.smartlead.ai/mcp)
 */

export interface OpenAiTool {
    type: "function"
    function: {
        name: string
        description: string
        parameters: Record<string, unknown>
    }
}

export interface ToolCallRecord {
    tool: string
    args: Record<string, unknown>
    result: unknown
}

export const MOCK_TOOLS: OpenAiTool[] = [
    // --- GetLeads.io ---
    {
        type: "function",
        function: {
            name: "count_contacts",
            description: "Free lookup: count B2B contacts matching ICP filters in GetLeads.io without spending credits.",
            parameters: {
                type: "object",
                properties: {
                    titles: { type: "array", items: { type: "string" } },
                    company_size: { type: "string" },
                    locations: { type: "array", items: { type: "string" } },
                    industries: { type: "array", items: { type: "string" } },
                    has_website: { type: "boolean" },
                },
            },
        },
    },
    {
        type: "function",
        function: {
            name: "search_contacts",
            description: "Preview a small sample of matching contacts in GetLeads.io.",
            parameters: {
                type: "object",
                properties: {
                    titles: { type: "array", items: { type: "string" } },
                    company_size: { type: "string" },
                    locations: { type: "array", items: { type: "string" } },
                    limit: { type: "number" },
                },
            },
        },
    },
    {
        type: "function",
        function: {
            name: "export_contacts",
            description: "PAID ACTION: Export contacts from GetLeads.io (consumes export credits).",
            parameters: {
                type: "object",
                properties: {
                    limit: { type: "number" },
                    filters: { type: "object" },
                },
                required: ["limit"],
            },
        },
    },

    // --- Pitchlane ---
    {
        type: "function",
        function: {
            name: "list_campaigns",
            description: "List Pitchlane campaigns.",
            parameters: { type: "object", properties: { limit: { type: "number" } } },
        },
    },
    {
        type: "function",
        function: {
            name: "get_campaign",
            description: "Get a Pitchlane campaign's pages, status, pitch mediaId, and required import_fields.",
            parameters: {
                type: "object",
                properties: { campaign_id: { type: "string" } },
                required: ["campaign_id"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "create_media_upload",
            description: "Create an upload URL for a local pitch or outro video file in Pitchlane.",
            parameters: {
                type: "object",
                properties: {
                    filename: { type: "string" },
                    content_type: { type: "string" },
                },
                required: ["filename"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "create_campaign",
            description: "Create a new Pitchlane campaign with pitch media and pages.",
            parameters: {
                type: "object",
                properties: {
                    name: { type: "string" },
                    media_id: { type: "string" },
                    from_campaign_id: { type: "string" },
                    pages: { type: "array", items: { type: "object" } },
                },
                required: ["name"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "update_campaign",
            description: "Update a Pitchlane campaign's pages or timing.",
            parameters: {
                type: "object",
                properties: {
                    campaign_id: { type: "string" },
                    pages: { type: "array", items: { type: "object" } },
                },
                required: ["campaign_id"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "get_pitch_transcript",
            description: "Get word-level timestamps for a Pitchlane pitch video.",
            parameters: {
                type: "object",
                properties: { media_id: { type: "string" } },
                required: ["media_id"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "create_or_update_video",
            description: "Create or update ONE lead video in Pitchlane (used for the single test video).",
            parameters: {
                type: "object",
                properties: {
                    campaign_id: { type: "string" },
                    lead: { type: "object" },
                    render: { type: "boolean" },
                },
                required: ["campaign_id", "lead"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "approve_test_video",
            description: "Approve a Pitchlane test video. Must ONLY be called after explicit user yes to that exact video.",
            parameters: {
                type: "object",
                properties: {
                    campaign_id: { type: "string" },
                    video_id: { type: "string" },
                },
                required: ["campaign_id", "video_id"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "add_videos",
            description: "PAID ACTION: Bulk-add leads to a Pitchlane campaign (render: 'all' spends render credits).",
            parameters: {
                type: "object",
                properties: {
                    campaign_id: { type: "string" },
                    leads: { type: "array", items: { type: "object" } },
                    render: { type: "string", enum: ["none", "all"] },
                },
                required: ["campaign_id", "leads"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "list_videos",
            description: "List videos and rendering statuses in a Pitchlane campaign.",
            parameters: {
                type: "object",
                properties: { campaign_id: { type: "string" } },
                required: ["campaign_id"],
            },
        },
    },

    // --- Smartlead ---
    {
        type: "function",
        function: {
            name: "smartlead_list_campaigns",
            description: "List Smartlead campaigns.",
            parameters: { type: "object", properties: {} },
        },
    },
    {
        type: "function",
        function: {
            name: "smartlead_create_campaign",
            description: "Create a new paused/draft Smartlead campaign.",
            parameters: {
                type: "object",
                properties: { name: { type: "string" } },
                required: ["name"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "smartlead_add_leads",
            description: "Upload leads with custom_fields to a Smartlead campaign.",
            parameters: {
                type: "object",
                properties: {
                    campaign_id: { type: "string" },
                    lead_list: { type: "array", items: { type: "object" } },
                },
                required: ["campaign_id", "lead_list"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "smartlead_set_campaign_status",
            description: "Start or pause a Smartlead campaign. Never START without explicit user sign-off.",
            parameters: {
                type: "object",
                properties: {
                    campaign_id: { type: "string" },
                    status: { type: "string", enum: ["START", "PAUSED"] },
                },
                required: ["campaign_id", "status"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "smartlead_get_analytics",
            description: "Fetch campaign analytics from Smartlead.",
            parameters: {
                type: "object",
                properties: { campaign_id: { type: "string" } },
                required: ["campaign_id"],
            },
        },
    },
    {
        type: "function",
        function: {
            name: "smartlead_list_email_accounts",
            description: "List Smartlead sending mailboxes with warmup, daily limits, and bounce stats.",
            parameters: { type: "object", properties: {} },
        },
    },
    {
        type: "function",
        function: {
            name: "smartlead_run_placement_test",
            description: "PAID ACTION: Trigger a SmartDelivery inbox placement test in Smartlead.",
            parameters: {
                type: "object",
                properties: {
                    subject: { type: "string" },
                    body: { type: "string" },
                },
                required: ["subject", "body"],
            },
        },
    },
]

export function executeMockTool(name: string, args: Record<string, unknown>): unknown {
    switch (name) {
        case "count_contacts":
            return { total_matches: 1420, verified_email_and_website: 1180 }
        case "search_contacts":
            return {
                contacts: [
                    { first_name: "Alex", last_name: "Rivera", title: "Founder", company: "Northstar SaaS", email: "alex@northstar.test", website: "https://northstar.test" },
                    { first_name: "Jordan", last_name: "Lee", title: "CEO", company: "PulseOps", email: "jordan@pulseops.test", website: "https://pulseops.test" },
                    { first_name: "Sam", last_name: "Patel", title: "Co-Founder", company: "MetricFlow", email: "sam@metricflow.test", website: "https://metricflow.test" },
                ],
            }
        case "export_contacts":
            return { exported: args.limit ?? 100, credits_spent: args.limit ?? 100, file: "getleads-raw.csv" }

        case "list_campaigns":
            return {
                campaigns: [
                    { id: "pl_cmp_founders", name: "US SaaS Founders Q4", status: "ready" },
                    { id: "pl_cmp_agencies", name: "Agency Owners", status: "ready" },
                ],
            }
        case "get_campaign":
            return {
                id: args.campaign_id ?? "pl_cmp_founders",
                name: "US SaaS Founders Q4",
                status: "ready",
                pitchVideo: { mediaId: "pl_med_001", durationSeconds: 46 },
                import_fields: ["first_name", "email", "website", "company"],
                pages: [
                    { type: "lead_url", template: "website", durationSeconds: 25 },
                    { type: "url", url: "https://acme.example/case-study", durationSeconds: 21 },
                ],
            }
        case "create_media_upload":
            return { media_id: "pl_med_new", upload_url: "https://upload.pitchlane.test/put", status: "ready" }
        case "create_campaign":
            return { id: "pl_cmp_new", name: args.name, status: "ready", import_fields: ["first_name", "email", "website"] }
        case "update_campaign":
            return { id: args.campaign_id, updated: true, pages: args.pages }
        case "get_pitch_transcript":
            return {
                status: "ready",
                text: "Hey there, I was just checking out your site here and noticed your outbound flow. Our clients double reply rates using personalized video.",
                words: [
                    { text: "Hey", startSeconds: 0.2 },
                    { text: "site", startSeconds: 5.4 },
                    { text: "Our", startSeconds: 16.5 },
                    { text: "clients", startSeconds: 16.8 },
                    { text: "double", startSeconds: 17.2 },
                    { text: "reply", startSeconds: 17.6 },
                    { text: "rates", startSeconds: 18.0 },
                ],
            }
        case "create_or_update_video":
            return {
                id: "pl_vid_test_1",
                renderingStatus: "RENDERED",
                videoUrl: "https://watch.pitchlane.com/test-demo-1",
                thumbnailUrl: "https://thumb.pitchlane.com/test-demo-1.gif",
            }
        case "approve_test_video":
            return { approved: true, video_id: args.video_id }
        case "add_videos":
            return { queued: Array.isArray(args.leads) ? args.leads.length : 0, render: args.render ?? "none" }
        case "list_videos":
            return {
                videos: [
                    { id: "pl_vid_1", email: "alex@northstar.test", renderingStatus: "RENDERED", videoUrl: "https://watch.pitchlane.com/v1", thumbnailUrl: "https://thumb.pitchlane.com/v1.gif" },
                    { id: "pl_vid_2", email: "jordan@pulseops.test", renderingStatus: "RENDERED", videoUrl: "https://watch.pitchlane.com/v2", thumbnailUrl: "https://thumb.pitchlane.com/v2.gif" },
                    { id: "pl_vid_3", email: "broken@deadsite.test", renderingStatus: "FAILED", processingError: "DNS_NOT_FOUND" },
                ],
                next_cursor: null,
            }

        case "smartlead_list_campaigns":
            return {
                campaigns: [{ id: "sl_cmp_101", name: "US SaaS Founders Q4", status: "ACTIVE" }],
            }
        case "smartlead_create_campaign":
            return { id: "sl_cmp_new", name: args.name, status: "DRAFTED" }
        case "smartlead_add_leads":
            return {
                uploaded: Array.isArray(args.lead_list) ? args.lead_list.length : 0,
                skipped: 0,
            }
        case "smartlead_set_campaign_status":
            return { id: args.campaign_id, status: args.status }
        case "smartlead_get_analytics":
            return {
                campaign_id: args.campaign_id ?? "sl_cmp_101",
                sent_count: 500,
                bounce_count: 4,
                open_count: 0,
                open_tracking_enabled: false,
                click_count: 95,
                reply_count: 3,
                positive_reply_count: 1,
                unsubscribed_count: 2,
            }
        case "smartlead_list_email_accounts":
            return {
                accounts: [
                    { email: "alex@tryacme.com", domain: "tryacme.com", connected: true, warmup_days: 28, warmup_reputation: 99, daily_limit: 30, bounce_rate: 0.6 },
                    { email: "sam@getacme.com", domain: "getacme.com", connected: true, warmup_days: 4, warmup_reputation: 87, daily_limit: 75, bounce_rate: 4.4 },
                ],
            }
        case "smartlead_run_placement_test":
            return { test_id: "sd_test_1", gmail_primary_pct: 91, outlook_primary_pct: 28, outlook_spam_pct: 72 }

        default:
            return { error: `Unknown mock tool: ${name}` }
    }
}
