#!/usr/bin/env bun
/**
 * Cold email domain deliverability checker: MX, SPF, DMARC, DKIM, optional Pitchlane SDM A record,
 * and domain DNSBL checks (with explicit detection of public-resolver query-blocked responses).
 *
 * Usage:
 *   bun run skills/playbooks/deliverability-audit/scripts/check-dns.ts <domain1> [domain2...] [--selector <dkim-selector>]
 */
import { resolve4, resolveMx, resolveTxt } from "node:dns/promises"

const args = process.argv.slice(2)
const domains: string[] = []
const customSelectors: string[] = []

for (let i = 0; i < args.length; i++) {
    if ((args[i] === "--selector" || args[i] === "-s") && args[i + 1]) {
        customSelectors.push(args[++i])
    } else if (!args[i].startsWith("-")) {
        domains.push(args[i].toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, ""))
    }
}

if (domains.length === 0) {
    console.error("Usage: bun run check-dns.ts <domain1> [domain2...] [--selector <dkim-selector>]")
    process.exit(1)
}

const DEFAULT_SELECTORS = ["google", "selector1", "selector2", "default", "k1", "s1"]
const PITCHLANE_SDM_IP = "34.90.0.109"

async function safeTxt(host: string): Promise<string[]> {
    try {
        const records = await resolveTxt(host)
        return records.map((parts) => parts.join(""))
    } catch {
        return []
    }
}

async function safeA(host: string): Promise<string[]> {
    try {
        return await resolve4(host)
    } catch {
        return []
    }
}

async function checkDnsbl(domain: string) {
    const zones = [
        { name: "spamhaus_dbl", zone: "dbl.spamhaus.org", blocked: (ip: string) => ip.startsWith("127.255.255.") },
        { name: "surbl", zone: "multi.surbl.org", blocked: (ip: string) => ip === "127.0.0.1" },
        { name: "uribl", zone: "multi.uribl.com", blocked: (ip: string) => ip === "127.0.0.1" },
    ]
    const results: Record<string, { status: "clean" | "listed" | "query_blocked"; codes?: string[] }> = {}
    for (const z of zones) {
        const ips = await safeA(`${domain}.${z.zone}`)
        if (ips.length === 0) {
            results[z.name] = { status: "clean" }
        } else if (ips.every(z.blocked)) {
            results[z.name] = { status: "query_blocked", codes: ips }
        } else {
            results[z.name] = { status: "listed", codes: ips }
        }
    }
    return results
}

async function auditDomain(domain: string) {
    let mx: Array<{ exchange: string; priority: number }> = []
    try {
        mx = (await resolveMx(domain)).sort((a, b) => a.priority - b.priority)
    } catch {
        mx = []
    }

    const rootTxt = await safeTxt(domain)
    const spfRecords = rootTxt.filter((t) => /^v=spf1\b/i.test(t))
    const spf = spfRecords[0] ?? null
    const spfLookupCount = spf ? (spf.match(/\b(include:|a:|mx:|ptr:|exists:|redirect=)/gi) ?? []).length : 0

    const dmarcRecords = (await safeTxt(`_dmarc.${domain}`)).filter((t) => /^v=DMARC1\b/i.test(t))
    const selectorsToTry = customSelectors.length > 0 ? customSelectors : DEFAULT_SELECTORS
    const foundDkim: string[] = []
    for (const sel of selectorsToTry) {
        const recs = await safeTxt(`${sel}._domainkey.${domain}`)
        if (recs.some((r) => /v=DKIM1|p=/i.test(r))) foundDkim.push(sel)
    }

    const rootA = await safeA(domain)
    const pitchlaneSdmConfigured = rootA.includes(PITCHLANE_SDM_IP)
    const dnsbl = await checkDnsbl(domain)

    return {
        domain,
        mx: mx.map((m) => `${m.priority} ${m.exchange}`),
        spf: {
            count: spfRecords.length,
            record: spf,
            estimated_lookups: spfLookupCount,
            valid: spfRecords.length === 1 && spfLookupCount <= 10 && /[~-]all\b/i.test(spf ?? ""),
        },
        dmarc: {
            present: dmarcRecords.length === 1,
            record: dmarcRecords[0] ?? null,
        },
        dkim: {
            checked_selectors: selectorsToTry,
            found_selectors: foundDkim,
        },
        pitchlane_sdm: {
            root_a_records: rootA,
            points_to_pitchlane_sdm_ip: pitchlaneSdmConfigured,
        },
        dnsbl,
    }
}

const report = await Promise.all(domains.map(auditDomain))
console.log(JSON.stringify(report, null, 2))
