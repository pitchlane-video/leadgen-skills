---
name: deliverability-audit
description: Audit cold email sending domains and inboxes by checking MX, SPF, DKIM, DMARC, custom tracking domain, and DNSBL/spam-list status. Hands off to a provider placement test skill (such as smartlead-placement-test) when deeper inbox testing is needed.
metadata:
  provider: playbooks
  status: official
  interface: script
---

# Deliverability Audit Playbook

Run this playbook before launching a new sending domain, before scaling daily volume, or when **`campaign-checkup`** flags suspected spam placement.

## Step 1 — Gather Sending Domains
1. Read `sending_domains` from `workspace/<client>/client.yaml` (or pull active mailboxes via the user's sequencer health skill, e.g., **`smartlead-health-check`**).
2. Confirm the list of domains (and DKIM selectors if known, e.g., `google`, `selector1`, `selector2`, `default`).

## Step 2 — Check DNS Authentication & MX (Local)
For each sending domain, inspect DNS records via `dig` (or `nslookup`):
- **MX:** `dig +short MX <domain>` — must resolve to a valid mail host.
- **SPF:** `dig +short TXT <domain>` — look for exactly **one** `v=spf1` record, ≤ 10 DNS lookups, ending in `~all` or `-all` (flag `+all` or duplicate SPF records as critical).
- **DMARC:** `dig +short TXT _dmarc.<domain>` — must exist with `v=DMARC1; p=none|quarantine|reject` (recommend `p=none` or `p=quarantine` with `rua=` during warmup).
- **DKIM:** `dig +short TXT <selector>._domainkey.<domain>` — verify public key is present for the provider's selector.
- **Custom Tracking / Video Domain:** If using Pitchlane Sender Domain Matching on Smartlead, verify the CNAME/domain alignment via **`smartlead-sender-domain-matching`**.

## Step 3 — Check Spam Lists / Blacklists
Check each domain against major domain blocklists (e.g., Spamhaus DBL / SURBL via DNS query or instruct the user to run a quick check on MXToolbox if local DNS resolvers block DNSBL queries—note that public resolvers like 1.1.1.1 / 8.8.8.8 often return blocked-query responses on Spamhaus and should not be misread as "listed").

## Step 4 — Optional Inbox Placement Test
DNS passing does not guarantee Primary Inbox placement. When a domain is newly warmed or views/replies are suspiciously low:
- Hand off to the user's provider placement-test skill (e.g., **`smartlead-placement-test`** for Smartlead SmartDelivery) to measure Primary vs. Promotions vs. Spam across Gmail, Outlook, and Yahoo.

## Output Format
Return a per-domain pass/warn/fail table (`Domain | MX | SPF | DKIM | DMARC | Blacklist | Action`) with exact DNS fixes for anything red or yellow.
