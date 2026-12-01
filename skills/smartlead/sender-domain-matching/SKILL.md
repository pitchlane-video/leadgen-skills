---
name: smartlead-sender-domain-matching
description: Set up and verify Pitchlane Sender Domain Matching in Smartlead using Smartlead's %sender-domain% variable so every video thumbnail is served from the sending mailbox's own domain.
metadata:
  provider: smartlead
  status: community
  interface: mcp
---

# Smartlead — Pitchlane Sender Domain Matching

Serve every Pitchlane video thumbnail from the exact domain of the Smartlead mailbox that sends the email using Smartlead's `%sender-domain%` variable—avoiding cross-domain link mismatches in spam filters.

*(Smartlead-specific because Smartlead exposes `%sender-domain%`; other sequencers use a standard Pitchlane Custom Domain.)*

## Steps
1. **List sending domains:** Pull unique root domains from the campaign's Smartlead mailboxes (via Smartlead MCP or ask the user for their sending domains).
2. **Verify Pitchlane CNAME for EVERY domain:** Each sending domain assigned to the campaign must have its Pitchlane video subdomain CNAME configured and propagated (`dig +short CNAME <subdomain>.<domain>`). Any unconfigured domain will send broken thumbnails.
3. **Check `%sender-domain%` wiring:** Confirm Sender Domain Matching is enabled in the Pitchlane → Smartlead integration (or the HTML embed dynamically uses `%sender-domain%`, not a hardcoded domain).
4. **Live two-domain test:** Send a test email from **2 different sending domains** to a test inbox. Confirm each email's image `src` and link `href` match its `From:` domain, load over valid HTTPS, and open the video cleanly.
5. **Launch gate:** Block launch if any assigned mailbox belongs to a domain without a verified Pitchlane CNAME.
