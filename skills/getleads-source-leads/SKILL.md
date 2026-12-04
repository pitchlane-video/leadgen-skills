---
name: getleads-source-leads
description: Source, filter, count, iteratively refine, and export verified B2B ICP leads using the GetLeads.io MCP server (https://app.getleads.io/api/mcp). Uses get_available_columns and the full people/company/tech/funding filter set, and confirms credit spend before exporting.
metadata:
  provider: getleads
  status: community
  interface: mcp
---

# GetLeads.io — Source & Refine ICP Leads

Source verified B2B leads via GetLeads.io MCP (`https://app.getleads.io/api/mcp`). Works standalone in any folder (if `offer.yaml` exists in `workspace/`, use it as defaults and still confirm with the user).

## 1. Inspect Available Columns & Nail Down Full ICP Filters
Call **`get_available_columns`** first (when available) so you use GetLeads.io's exact supported filter names, industry enums, and headcount/revenue buckets instead of guessing.

Ask concise clarifying questions to take full advantage of GetLeads.io's filter dimensions:
- **People filters:** Job titles, **seniority levels** (C-level, VP, Director, Manager), **departments**, and contact location.
- **Company filters:** **Industries**, **headcount range**, **HQ geography** (country/region/city), **revenue band**, **funding status/stage**, **keywords**, and **technologies used (tech stack)** (e.g., HubSpot, Shopify, Stripe).
- **Exclusions & caps:** Industries/keywords/titles to exclude (e.g., exclude agencies/consultancies), **contacts per company** (e.g., 1 per company for SMB founders vs. multiple stakeholders), and **target export size**.

Always require **verified work email** and whichever **dynamic URL column** the Pitchlane campaign will use (`website` by default, or `linkedin_url` if scrolling LinkedIn profiles).

## 2. Count & Iteratively Refine (Free)
1. For account-first targeting, use **`search_companies`** to tighten the company pool first; otherwise call **`count_contacts`** with the agreed filters — never export blindly.
2. Share the exact match count. If too broad (> 5,000) or too narrow (< 50), propose specific refinements using GetLeads.io's deeper filters (seniority, department, tech stack, revenue, funding, keyword exclusions) and re-run `count_contacts` until the pool is tight.
3. Call **`search_contacts`** for a **5–10 lead sample** and show Name, Title, Company, Industry/Size, and Website. Explicitly flag any off-ICP companies/titles slipping through keyword filters (e.g., agencies in a SaaS search) and get the user's confirmation that the sample is on-ICP before exporting.

## 3. Confirm Spend & Export
- State the exact row count to export (up to 50,000 rows per batch) and wait for explicit confirmation before calling **`export_contacts`**.
- Save the export as CSV (`leads/raw.csv` if using `workspace/`, otherwise a clear local filename like `getleads-raw.csv`).
- Hand off to **`list-cleaning`** to dedupe, verify ICP fit, and pre-flight check websites before Pitchlane rendering.
