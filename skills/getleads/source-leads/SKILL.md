---
name: getleads-source-leads
description: Source, filter, count, and export verified B2B ICP leads using the GetLeads.io MCP server (https://app.getleads.io/api/mcp) into workspace leads/raw.csv, confirming credit spend before exporting.
metadata:
  provider: getleads
  status: community
  interface: mcp
---

# GetLeads.io — Source & Export ICP Leads

Use this skill to pull fresh B2B leads from **GetLeads.io** via its remote MCP server (`https://app.getleads.io/api/mcp`).

## Prerequisites
- GetLeads MCP connected (`https://app.getleads.io/api/mcp`, OAuth 2.1).
- ICP filters defined in `workspace/<client>/offers/<offer>/offer.yaml` (or provided directly by the user).

## Step-by-Step Flow

1. **Translate ICP into filters:**
   - Map `offer.yaml` fields (`titles`, `company_size`, `locations`, `industries`, tech stack, funding) into GetLeads search criteria.
   - Always require a **work email** and **company website** since Pitchlane records over each prospect's website.
2. **Count first (free) — HARD GATE:**
   - Call `count_contacts` with the exact filters to see the total addressable pool without spending export credits.
   - If the pool is too broad (> 5,000) or too narrow (< 50), propose tightening or widening filters before pulling rows.
3. **Preview a small sample:**
   - Call `search_contacts` (e.g., 5–10 rows) and show the user a quick preview (Name, Title, Company, Website) to confirm ICP fit.
4. **Confirm spend & export:**
   - State the exact number of leads to export and ask for explicit confirmation before calling `export_contacts`.
   - Respect per-call ceilings (batch if needed) and save the raw output to:
     `workspace/<client>/offers/<offer>/campaigns/<campaign>/leads/raw.csv`
5. **Update state & hand off:**
   - Update `source.provider: getleads`, `source.query_summary`, and `source.exported_count` in `campaign.yaml`.
   - Hand off immediately to **`list-cleaning`** to deduplicate and pre-flight check every website before Pitchlane rendering.
