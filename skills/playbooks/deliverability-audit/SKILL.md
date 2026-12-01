---
name: deliverability-audit
description: Audit cold email sending domains and inboxes by checking MX, SPF, DKIM, DMARC, custom tracking domain, and spam-list status. Hands off to a provider placement test skill (such as smartlead-placement-test) when deeper inbox testing is needed.
metadata:
  provider: playbooks
  status: official
  interface: script
---

# Deliverability Audit

Audit sending domains before launching, before scaling volume, or when **`campaign-checkup`** flags suspected spam placement.

## 1. Identify Domains
Ask the user for their sending domain(s) (and DKIM selectors if known, e.g., `google`, `selector1`, `default`) — or pull them from their sequencer health skill (e.g., **`smartlead-health-check`**) or `client.yaml` if present.

## 2. Check DNS Records (`dig`)
For each domain:
- **MX:** `dig +short MX <domain>` — valid mail host required.
- **SPF:** `dig +short TXT <domain>` — must have **exactly one** `v=spf1` record, ≤ 10 DNS lookups, ending in `~all` or `-all` (duplicate SPF or `+all` = critical fail).
- **DMARC:** `dig +short TXT _dmarc.<domain>` — must have `v=DMARC1` policy (`p=none` or `p=quarantine` during warmup).
- **DKIM:** `dig +short TXT <selector>._domainkey.<domain>` — public key present.
- **Video/tracking domain:** If using Pitchlane + Smartlead, verify **`smartlead-sender-domain-matching`**.

## 3. Check Blacklists / Spam Lists
Check domain blocklists (e.g., Spamhaus DBL / SURBL). Note: public resolvers (`1.1.1.1`, `8.8.8.8`) often return query-blocked codes on Spamhaus—never misreport a blocked query as "listed"; fall back to MXToolbox if blocked.

## 4. Hand Off to Placement Test (When Needed)
Passing DNS does not guarantee Primary Inbox. If a domain is newly warmed or views/replies are near zero, delegate to the user's provider placement-test skill (e.g., **`smartlead-placement-test`**).

## Output
Per-domain table (`Domain | MX | SPF | DKIM | DMARC | Blacklist | Fix`) with exact DNS records to add or merge.
