---
name: list-cleaning
description: Clean, deduplicate, and pre-flight validate a lead CSV before spending Pitchlane render credits or sending emails. Strips missing websites, normalizes URLs, checks HTTP reachability, and outputs canonical leads/clean.csv and leads/skipped.csv.
metadata:
  provider: playbooks
  status: official
  interface: script
---

# Lead List Cleaning & Pre-Flight Validation

Run this skill on any raw lead export (GetLeads.io, Apollo, Clay, LinkedIn) **before** queuing Pitchlane video renders. Rendering a video over a dead, parked, or bot-blocked website wastes credits and hurts reply rates.

## Canonical Output Schema

Normalize `leads/clean.csv` to these exact lowercase snake_case columns:

```text
first_name,last_name,email,company,website,title,linkedin_url
```

Write every dropped row to `leads/skipped.csv` with an extra `skip_reason` column.

## Cleaning Steps

1. **Email & identity validation:**
   - Trim whitespace, lowercase `email`.
   - Drop rows with missing or syntactically invalid email (`missing_email` / `invalid_email`).
   - Drop generic role inboxes (`info@`, `support@`, `sales@`, `admin@`, `noreply@`) unless the user explicitly asks to keep them (`role_inbox`).
2. **Deduplication:**
   - Deduplicate by lowercase `email` (`duplicate_email`).
   - If the campaign targets one decision-maker per company, also flag or dedupe by root domain (`duplicate_domain`).
3. **Website normalization:**
   - If `website` is empty, try deriving from a non-free corporate email domain only if the user approves; otherwise drop (`missing_website`).
   - Prepend `https://` when scheme is missing; strip tracking params (`utm_*`).
4. **URL pre-flight check (local script):**
   - Run the bundled checker on the normalized list:
     ```bash
     bun run skills/playbooks/list-cleaning/scripts/check-urls.ts <input.csv> <clean.csv> <skipped.csv>
     ```
   - Drops domains that fail DNS/TLS, return 4xx/5xx (except recoverable 403s flagged for review), or match common parking/under-construction pages.
5. **Summary report:**
   - Always report exact totals: input rows, clean rows, and a breakdown of skipped rows by `skip_reason` (naming specific dropped leads when the list is small).
   - Update `source.clean_count` in `campaign.yaml`.
