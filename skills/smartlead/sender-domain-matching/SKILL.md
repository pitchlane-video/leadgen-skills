---
name: smartlead-sender-domain-matching
description: Set up and verify Pitchlane Sender Domain Matching in Smartlead using Smartlead's %sender-domain% variable so every video thumbnail is served from the exact domain of the sending mailbox for stronger deliverability.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Pitchlane Sender Domain Matching

**Why this matters:** When you send a Pitchlane video thumbnail from `alex@tryacme.com`, serving the thumbnail image/link from a *different* domain creates a cross-domain mismatch that spam filters scrutinize. **Sender Domain Matching** serves each video thumbnail from the exact domain of the Smartlead inbox that sends the email, using Smartlead's `%sender-domain%` variable.

*(Note: Sender Domain Matching is specific to Pitchlane + Smartlead because Smartlead exposes `%sender-domain%`. Other sequencers without a sender-domain variable fall back to a standard Pitchlane Custom Domain.)*

## Step-by-Step Setup & Verification

1. **Inventory sending domains:**
   - Pull all active sending mailboxes for the Smartlead campaign (via Smartlead MCP or `client.yaml`'s `sending_domains`) and extract every unique root domain.
2. **Verify Pitchlane custom domain / subdomain DNS for each sending domain:**
   - Each sending domain used in the Smartlead campaign must have its matching Pitchlane video subdomain (e.g., `video.<sending-domain>`) configured and verified via CNAME in Pitchlane before sending—otherwise thumbnails sent from an unconfigured domain will break.
   - Check each domain's CNAME record locally (`dig +short CNAME <subdomain>.<domain>`) and flag any missing or unpropagated domains.
3. **Verify Smartlead template uses `%sender-domain%`:**
   - Confirm the Pitchlane → Smartlead integration has **Sender Domain Matching** enabled (or that the HTML thumbnail snippet in `sequence.md` / Smartlead references `%sender-domain%` dynamically rather than a single hardcoded domain).
4. **Verify with a live test send:**
   - Send a test email from **two different sending domains** in Smartlead to a test inbox you control.
   - Inspect the rendered HTML in the received emails and confirm:
     - Image `src` and link `href` domains match the respective `From:` address's domain.
     - The thumbnail loads cleanly over HTTPS (valid SSL cert, no broken image).
     - Clicking the thumbnail opens the prospect's Pitchlane video page cleanly.
5. **Gate before launch:**
   - Do not activate the Smartlead campaign if any assigned mailbox belongs to a domain that is missing its Pitchlane CNAME verification.
