---
name: smartlead-sender-domain-matching
description: Set up and verify optional Pitchlane Sender Domain Matching in Smartlead using Smartlead's %sender-domain% variable, root A records (34.90.0.109), Pitchlane's Smartlead Integration, and {{thumbnailEmbedSmartleadSenderDomain}}.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

> **Helper scripts:** this is the Markdown-only edition of Leadgen Skills from the Claude plugin directory.
> The `bun run …/scripts/…` helpers mentioned below ship in the full pack at https://github.com/pitchlane-video/leadgen-skills
> (install it with `bunx skills add pitchlane-video/leadgen-skills`). If they are not in the workspace, do the same checks step by step instead.

# Smartlead — Pitchlane Sender Domain Matching (Optional)

Serve every Pitchlane video thumbnail and link from the exact domain of the Smartlead mailbox that sends the email using Smartlead's `%sender-domain%` variable—avoiding cross-domain link mismatches in spam filters.

*(Optional & Smartlead-only because Smartlead exposes `%sender-domain%`. Other sequencers use a standard Pitchlane Custom Domain + `{{thumbnailEmbed}}`.)*

## Prerequisites & Guardrails (Verify First!)
- **Root `A` record DNS control (CHECK FIRST):** Before doing anything else, verify that the user's inbox provider / DNS host actually allows editing the **root `A` record (`@`)** on **every** sending domain assigned to the campaign (many managed/DFY inbox providers lock DNS or disallow root `A` record edits). If they cannot edit the root `A` record on all assigned domains, **stop**—there is no point proceeding with SDM; use a standard Pitchlane Custom Domain (`{{thumbnailEmbed}}`) instead.
- **Secondary sending domains only:** **Never** set a root `A` record on a primary corporate website domain—pointing `@` to Pitchlane will hijack the company website.
- **Account feature:** Sender Domain Matching is a premium Pitchlane feature—confirm it is enabled on the user's Pitchlane account (contact Pitchlane Support to enable it).
- **Pitchlane Smartlead Integration required:** Leads must be pushed through **Pitchlane's Smartlead Integration** (not a manual CSV import) so Pitchlane generates `{{thumbnailEmbedSmartleadSenderDomain}}` and validates campaign domains.
- **Link/click tracking OFF:** Keep Smartlead open and link/click tracking disabled so Smartlead does not rewrite the matched `%sender-domain%` URLs.

## Part 1: Step-by-Step Setup
1. **Confirm root `A` record editability:** List every sending domain assigned to the Smartlead campaign and confirm the user (or their inbox provider) can point each domain's root `A` record (`@`) to `34.90.0.109`. Stop if not.
2. **Enable the feature:** Confirm with Pitchlane Support that Sender Domain Matching is enabled on the account.
3. **Connect Smartlead Integration:** In Pitchlane, open the **Smartlead Integration** tab, pick the target Smartlead campaign, and configure standard + custom variables as normal.
4. **Toggle SDM on:** Scroll to **"Enable Sender Domain Matching"** and switch it **ON**.
5. **Configure every sending domain:** Pitchlane automatically pulls all Email Accounts attached to that Smartlead campaign and checks each domain. For every domain flagged:
   - Add the domain as a **Custom Domain** in Pitchlane (following the integration prompt).
   - In DNS, add a **root `A` record (`@`) pointing to `34.90.0.109`** (if using Cloudflare, set proxy / orange cloud **OFF** / DNS-only).
6. **Confirm green status:** Wait for DNS propagation until Pitchlane's Smartlead Integration confirms all campaign domains are configured correctly.
7. **Update Smartlead copy:** Replace `{{thumbnailEmbed}}` with **`{{thumbnailEmbedSmartleadSenderDomain}}`**—or **`{{thumbnailEmbedSmartleadSenderDomain_<campaignId>}}`** if using **SUFFIXED** variable export mode (under Custom Variables settings).

## Part 2: Step-by-Step Verification
1. **List every assigned sending domain:** Pull all unique root domains from the campaign's Smartlead mailboxes (via Smartlead MCP or user list).
2. **Verify DNS on EVERY domain:** Run `dig +short A <domain>` (or `deliverability-audit`'s `scripts/check-dns.ts --sdm <domain>`) on every sending domain and confirm each resolves to **`34.90.0.109`**.
3. **Verify copy & tracking:** Confirm the Smartlead sequence uses `{{thumbnailEmbedSmartleadSenderDomain}}` (with `_<campaignId>` if SUFFIXED), Smartlead link/click tracking is **OFF**, and Pitchlane's Smartlead Integration shows all domains verified.
4. **Live two-domain test:** Send a test email from **2 different sending domains** to a test inbox. Confirm each email's thumbnail `src` and link `href` match its `From:` domain, load over valid HTTPS, and open the video cleanly.
5. **Launch gate:** Block launch if any assigned mailbox belongs to a domain without both `A → 34.90.0.109` and Pitchlane Custom Domain verification—otherwise that mailbox will send broken thumbnails.
