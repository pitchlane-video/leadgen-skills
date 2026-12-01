---
name: getleads-source-leads
description: Source, filter, count, iteratively refine, and export verified B2B ICP leads using the GetLeads.io MCP server (https://app.getleads.io/api/mcp). Confirms credit spend before exporting.
metadata:
  provider: getleads
  status: community
  interface: mcp
---

# GetLeads.io — Source & Refine ICP Leads

Source verified B2B leads via GetLeads.io MCP (`https://app.getleads.io/api/mcp`). Works standalone in any folder (if `offer.yaml` exists in `workspace/`, use it as defaults and still confirm with the user).

## 1. Nail Down ICP Filters First
If the user hasn't specified enough to run a tight search, ask concise clarifying questions before searching:
- **Job titles / seniority** (e.g., Founder, CEO, Head of Growth)
- **Company size** (headcount range) & **industry / keywords**
- **Geography** (countries / regions)
- **Exclusions or signals** (e.g., exclude agencies, require hiring/funding/tech stack)
- **Target list size** (how many leads they want to export)

Always require **verified work email** and **company website** (Pitchlane needs a website per lead).

## 2. Count & Iteratively Refine (Free)
1. Call `count_contacts` with the agreed filters — never export blindly.
2. Share the exact match count. If too broad (> 5,000) or too narrow (< 50), propose specific filter adjustments and re-run `count_contacts` until the pool is tight.
3. Call `search_contacts` for a **5–10 lead sample** and show Name, Title, Company, and Website so the user can eyeball ICP quality and refine filters if needed.

## 3. Confirm Spend & Export
- State the exact row count to export and wait for explicit confirmation before calling `export_contacts`.
- Save the export as CSV (`leads/raw.csv` if using `workspace/`, otherwise a clear local filename like `getleads-raw.csv`).
- Hand off to **`list-cleaning`** to dedupe and pre-flight check websites before Pitchlane rendering.
