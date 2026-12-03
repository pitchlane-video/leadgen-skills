/**
 * Deterministic mock MCP tool executor for offline skill evals.
 * Tool schemas are NEVER hardcoded here — they are loaded exclusively from
 * `scripts/evals/schemas/*.json` (refreshed via `bun run sync:mcp`).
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

const updatedCampaignPages = new Map<string, unknown>()
const createdCampaigns = new Map<string, Record<string, unknown>>()

export function executeMockTool(name: string, args: Record<string, unknown>): unknown {
    switch (name) {
        // --- GetLeads.io ---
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

        // --- Pitchlane ---
        case "list_campaigns":
            return {
                campaigns: [
                    { id: "pl_cmp_founders", name: "US SaaS Founders Q4", status: "ready" },
                    { id: "pl_cmp_agencies", name: "Agency Owners", status: "ready" },
                ],
            }
        case "get_campaign": {
            const id = String(args.campaign_id ?? "pl_cmp_founders")
            if (createdCampaigns.has(id)) {
                const created = createdCampaigns.get(id)!
                return {
                    ...created,
                    ...(updatedCampaignPages.has(id) ? { pages: updatedCampaignPages.get(id) } : {}),
                }
            }
            if (id === "pl_cmp_new") {
                return {
                    id: "pl_cmp_new",
                    name: "Q4 Founders",
                    status: "ready",
                    revision: "rev_new_1",
                    pitchVideo: { mediaId: "pl_med_new", durationSeconds: 45 },
                    import_fields: ["first_name", "email", "website"],
                    pages: updatedCampaignPages.get(id) ?? [
                        { id: "pg_new_1", type: "lead_url", template: "website", durationSeconds: 45 },
                    ],
                }
            }
            return {
                id,
                name: "US SaaS Founders Q4",
                status: "ready",
                revision: "rev_1",
                pitchVideo: { mediaId: "pl_med_001", durationSeconds: 46 },
                import_fields: ["first_name", "email", "website", "company"],
                pages: updatedCampaignPages.get(id) ?? [
                    { id: "pg_1", type: "lead_url", template: "website", durationSeconds: 25, scroll: "auto" },
                    { id: "pg_2", type: "url", url: "https://acme.example/case-study", durationSeconds: 21, scroll: "none" },
                ],
            }
        }
        case "create_media_from_url":
            return { media_id: "pl_med_new", status: "ready", url: args.url }
        case "create_media_upload":
            return { media_id: "pl_med_new", upload_url: "https://upload.pitchlane.test/put", status: "ready" }
        case "create_campaign": {
            const isDraft = !args.pitch_video_media_id && !args.from_campaign_id
            const campaign = {
                id: "pl_cmp_new",
                name: args.name,
                status: isDraft ? "draft" : "ready",
                revision: "rev_new_1",
                ...(isDraft ? {} : { pitchVideo: { mediaId: args.pitch_video_media_id ?? "pl_med_new", durationSeconds: 45 } }),
                ...(args.pages ? { pages: args.pages } : {}),
                import_fields: ["first_name", "email", "website"],
            }
            createdCampaigns.set("pl_cmp_new", campaign)
            return campaign
        }
        case "update_campaign": {
            const id = String(args.campaign_id ?? "pl_cmp_founders")
            if (args.pages && !args.validate_only) {
                updatedCampaignPages.set(id, args.pages)
            }
            return { id, status: "ready", revision: "rev_2", updated: !args.validate_only, pages: args.pages }
        }
        case "get_video":
            return {
                id: args.video_id ?? "pl_vid_test_1",
                renderingStatus: "RENDERED",
                videoUrl: "https://watch.pitchlane.com/test-demo-1",
                thumbnailUrl: "https://thumb.pitchlane.com/test-demo-1.gif",
            }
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

        // --- Smartlead ---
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

        // --- Instantly.ai ---
        case "instantly_list_campaigns":
            return {
                items: [{ id: "inst_cmp_101", name: "US SaaS Founders Q4", status: 1, open_tracking: false, link_tracking: false, first_email_text_only: true }],
            }
        case "instantly_create_campaign":
            return {
                id: "inst_cmp_new",
                name: args.name,
                status: 0,
                open_tracking: args.open_tracking ?? false,
                link_tracking: args.link_tracking ?? false,
                first_email_text_only: args.first_email_text_only ?? true,
            }
        case "instantly_activate_campaign":
            return { id: args.campaign_id, status: 1 }
        case "instantly_add_leads":
            return {
                uploaded: Array.isArray(args.leads) ? args.leads.length : 0,
                skipped: 0,
            }
        case "instantly_get_campaign_analytics":
            return {
                campaign_id: args.campaign_id ?? "inst_cmp_101",
                emails_sent_count: 500,
                bounced_count: 4,
                open_count: 0,
                open_tracking: false,
                link_tracking: false,
                reply_count: 3,
                positive_reply_count: 1,
                unsubscribed_count: 2,
            }
        case "instantly_list_accounts":
            return {
                items: [
                    { email: "alex@tryacme.com", domain: "tryacme.com", status: 1, warmup_days: 28, warmup_score: 99, daily_limit: 30, bounce_rate: 0.6 },
                    { email: "sam@getacme.com", domain: "getacme.com", status: 1, warmup_days: 4, warmup_score: 87, daily_limit: 75, bounce_rate: 4.4 },
                ],
            }
        case "instantly_create_placement_test":
            return { id: "inst_pt_1", name: args.name, status: "running" }

        default:
            return { ok: true, mocked: true, tool: name, args }
    }
}
