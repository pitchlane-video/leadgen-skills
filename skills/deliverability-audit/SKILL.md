---
name: deliverability-audit
description: Audit cold email sending domains and inboxes by checking MX, SPF, DKIM, DMARC, optional Pitchlane video domain / SDM DNS, spam-list status via CLI script, and real SMTP bounce reasons. Hands off to provider placement-test skills when needed.
metadata:
  provider: playbooks
  status: official
  interface: script
---

> **Helper scripts:** this is the Markdown-only edition of Leadgen Skills from the Claude plugin directory.
> The `bun run …/scripts/…` helpers mentioned below ship in the full pack at https://github.com/pitchlane-video/leadgen-skills
> (install it with `bunx skills add pitchlane-video/leadgen-skills`). If they are not in the workspace, do the same checks step by step instead.

# Deliverability Audit

Audit sending domains before launching, before scaling volume, or when **`campaign-checkup`** flags suspected spam placement or high bounces.

## 1. Identify Domains
Ask the user for their sending domain(s) (and DKIM selectors if known, e.g., `google`, `selector1`, `default`) — or pull them from their sequencer health skill (e.g., **`smartlead-health-check`**) or `client.yaml` if present.
- **Primary-domain warning:** Warn if the user is sending cold outbound from their main corporate domain (`company.com`) instead of dedicated secondary sending domains (`trycompany.com`, `getcompany.com`).
- **Tracking-off reminder:** For Pitchlane video campaigns, **open & link tracking should be OFF**, so a custom tracking domain is not needed for tracking—what matters is the Pitchlane video domain.

## 2. Run Automated DNS & Spam-List Audit (`check-dns.ts`)
Run the included checker for MX, SPF, DMARC, DKIM, optional Pitchlane SDM `A` record, and DNSBLs:
```bash
bun run skills/playbooks/deliverability-audit/scripts/check-dns.ts <domain1> [domain2...] [--selector <dkim-selector>]
```
What to verify:
- **MX:** Valid mail host present.
- **SPF:** **Exactly one** `v=spf1` record, ≤ 10 DNS lookups, ending in `~all` or `-all` (duplicate SPF or `+all` = critical fail).
- **DMARC:** `v=DMARC1` present (`p=none` or `p=quarantine` during warmup).
- **DKIM:** Public key present for the active mail provider's selector.
- **Pitchlane video domain (optional):** If using **Smartlead Sender Domain Matching** (optional), confirm each sending domain has its root **`A` record pointing to `34.90.0.109`** and is added as a Custom Domain in Pitchlane (`smartlead-sender-domain-matching`). If using a standard Pitchlane Custom Domain subdomain (e.g., `videos.mycompany.com`), verify its CNAME resolves cleanly.
- **Spam lists (DNSBL):** The script queries Spamhaus DBL, SURBL, and URIBL and flags `query_blocked` separately (`127.255.255.*` on Spamhaus, `127.0.0.1` on URIBL/SURBL from public resolvers). **Never misreport `query_blocked` as "listed"**—if blocked, verify via MXToolbox (`https://mxtoolbox.com/blacklists.aspx`) or Spamhaus's web lookup.

## 3. Investigate Actual Email Bounce Reasons (SMTP Diagnostics)
When bounces occur (or bounce rate > 2%), pull or ask the user to paste **3–10 actual bounce messages / SMTP diagnostic codes** from their sequencer or inbox and classify them:

| SMTP Code / Pattern | Meaning | Root Cause & Action |
|---|---|---|
| **`550 5.1.1`** / **`550 5.1.10`** / *"User unknown"* / *"Recipient not found"* | **Hard bounce (invalid address)** | Stale/unverified lead list—not a domain reputation failure by itself, but high hard bounces burn rep. Re-run **`list-cleaning`** and tighten email verification. |
| **`550 5.7.26`** / **`550 5.7.27`** (Gmail) / **`550 5.7.509`** (M365) | **Authentication failure (SPF/DKIM/DMARC)** | Missing or broken SPF/DKIM/DMARC alignment. Pause sending and fix DNS immediately. |
| **`550 5.7.1`** / **`550 5.7.350`** / **`550 5.7.515`** / **`554 5.7.1`** / *"unsolicited mail"* / Mimecast or Proofpoint policy block | **Reputation or content/link spam block** | Domain/IP reputation, HTML/link in Email 1, or repetitive copy. Pause affected domain, disable tracking, move video to Step 2 (**`campaign-design`**), add semantic **`spintax`**, and run a placement test. |
| **`421 4.7.28`** (Gmail) / **`451 4.7.0`** / *"unusual rate"* / temporary deferral | **Rate-limiting / throttling** | Sending too fast from a mailbox or domain. Lower daily per-inbox send cap, space sends out, and verify warmup (**`smartlead-health-check`**). |
| **`452 4.2.2`** / *"Mailbox full"* / *"Over quota"* | **Recipient inbox full** | Recipient-side issue—ignore unless widespread. |

## 4. Hand Off to Placement Test (When Needed)
Passing DNS does not guarantee Primary Inbox. If a domain is newly warmed, bounce codes show `5.7.1` spam blocks, or views/replies are near zero, delegate to the user's provider placement-test skill (e.g., **`smartlead-placement-test`**).

## Output
1. Per-domain table (`Domain | MX | SPF | DKIM | DMARC | Video Domain | Spam Lists | Fix`) with exact DNS records to add or merge.
2. Bounce-code diagnosis (if bounce logs were provided) with the top concrete remediation.
