# Pitchlane Leadgen Skills

24 open-source agent skills for personalized video cold outreach: campaign design, list cleaning, deliverability, email copy, video scripts, Pitchlane renders, and GetLeads, Instantly and Smartlead handoff.

Pitchlane checks applicable test-video approval state before batch rendering. The skills instruct your agent to ask before paid lead exports, batch renders and sending; these are playbook instructions, not limits Pitchlane enforces.

This is the Markdown-only edition published in the Claude plugin directory. It is built automatically from
https://github.com/pitchlane-video/leadgen-skills, where the full pack, its helper scripts, evals and a starter workspace live.

## MCP servers

The plugin declares these remote MCP servers in `.mcp.json`. Each one asks you to sign in with your own account for that service:

- Pitchlane: `https://mcp.pitchlane.com/mcp`
- GetLeads.io: `https://app.getleads.io/api/mcp`
- Smartlead: `https://mcp.smartlead.ai/mcp`
- Instantly: `https://mcp.instantly.ai/mcp`

## Data sent outside these MCP servers

- **Prospect websites:** list cleaning (and the campaign checkup that re-runs it) requests each lead's website to confirm it loads, and some playbooks open a prospect's site to take screenshots. These requests go to the prospects' own websites.
- **DNS and reputation lookups:** the deliverability audit, the Instantly and Smartlead health checks and sender-domain matching look up DNS records for your sending domains through public DNS, and the deliverability audit can check public blocklists such as Spamhaus or MXToolbox. Only your sending domains are looked up.

Lead data otherwise goes only to the MCP servers above. Files the skills write stay in your workspace.

## Skills

- `getleads-source-leads`
- `instantly-analytics`
- `instantly-health-check`
- `instantly-launch-sequence`
- `instantly-placement-test`
- `pitchlane-launch-campaign`
- `pitchlane-review-videos`
- `pitchlane-time-pages`
- `analytics`
- `campaign-checkup`
- `campaign-design`
- `case-study-visual`
- `deliverability-audit`
- `email-copy`
- `list-cleaning`
- `pre-launch-check`
- `spintax`
- `video-campaign`
- `video-script`
- `smartlead-analytics`
- `smartlead-health-check`
- `smartlead-launch-sequence`
- `smartlead-placement-test`
- `smartlead-sender-domain-matching`

More at https://skills.pitchlane.com. Licensed under MIT.
