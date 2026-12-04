---
name: list-cleaning
description: Clean, deduplicate, and pre-flight validate any lead CSV before spending Pitchlane render credits or sending emails. Strips missing/dead websites, normalizes URLs, and outputs clean and skipped CSVs with reasons.
metadata:
  provider: playbooks
  status: official
  interface: script
---

> **Helper scripts:** this is the Markdown-only edition of Leadgen Skills from the Claude plugin directory.
> The `bun run …/scripts/…` helpers mentioned below ship in the full pack at https://github.com/pitchlane-video/leadgen-skills
> (install it with `bunx skills add pitchlane-video/leadgen-skills`). If they are not in the workspace, do the same checks step by step instead.

# Lead List Cleaning

Clean any lead CSV (GetLeads.io, Apollo, Clay, LinkedIn) **before** rendering Pitchlane videos. Works on any CSV path the user provides (or `leads/raw.csv` if inside `workspace/`).

## Rules
1. **Normalize columns & text:** Standardize core columns to `first_name,last_name,email,company,website,title,linkedin_url` while **preserving all extra custom columns** (e.g., `icebreaker`, `city`, `industry`) for email merge variables. Clean `first_name` (strip ALL-CAPS, emoji, credentials) and `company` (strip legal suffixes like `LLC`, `Inc.`, `Ltd.` so merge tags read naturally).
2. **Email hygiene:** Trim, lowercase `email`. Drop missing/invalid emails (`invalid_email`) and role inboxes (`info@`, `support@`, `sales@`, `admin@`, `noreply@` → `role_inbox`) unless the user asks to keep them.
3. **Dedupe:** Drop duplicate lowercase emails (`duplicate_email`). If the user only wants 1 contact per company, also dedupe by root domain (`duplicate_domain`).
4. **Dynamic background URL:** Validate whichever URL column Pitchlane will use as the dynamic background (`website` by default, or `linkedin_url` / custom URL if specified). Drop rows with missing/invalid URLs (`missing_or_invalid_website`), prepend `https://` if missing, and strip `utm_*` params. Do not guess websites from corporate email domains unless the user approves. Skip HTTP probing for LinkedIn URLs (LinkedIn blocks automated probes, while Pitchlane handles them natively).
5. **Pre-flight reachability check (for website URLs):**
   ```bash
   bun run skills/playbooks/list-cleaning/scripts/check-urls.ts <input.csv> <clean.csv> <skipped.csv>
   ```
   Drops unreachable, 404/410/5xx, timeout, and parked domains into `<skipped.csv>` with `skip_reason`. HTTP `403` (often Cloudflare bot protection on real B2B sites that Pitchlane's browser still renders) is kept in `<clean.csv>` and flagged (`bot_blocked_403`) in the summary for review instead of silently dropped.
6. **ICP fit verification:** If the user provided an ICP/persona (or `workspace/` has an `icp.yaml`), audit a 10–15 row sample (or classify the full list on request) against title, industry, company size, and website fit. Flag mismatches (`off_icp`) and report the estimated ICP match rate—if >15–20% looks off-ICP, pause and offer to filter or re-source before spending render credits.
7. **Report:** State input count, clean count, `bot_blocked_403` count (if any), ICP match rate (if checked), and skipped counts by `skip_reason` (name dropped leads when the list is small).
