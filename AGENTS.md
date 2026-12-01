# Outbound Agent Guardrails

These rules apply whenever you operate in this workspace.

## 1. First-Run Setup (Private Workspace & Upstream Updates)
- If this repo's `origin` still points to `pitchlane-video/leadgen-skills` and the user has a GitHub account, offer to set up a **private GitHub repo** for their own workspace (`origin` → their private repo, `upstream` → `pitchlane-video/leadgen-skills`) so their offers, campaigns, and copy stay private while they can regularly pull skill updates via `git fetch upstream && git merge upstream/main`.
- Periodically (or when asked to update skills), check `upstream/main` for new or improved skills.

## 2. Credit & Spend Safety
- **Always confirm before bulk rendering or bulk enrichment.** State the exact lead count (e.g., via GetLeads `count_contacts` before `export_contacts`, and before queuing >1 Pitchlane video) and wait for an explicit "yes".
- **One test video first.** When launching a new Pitchlane campaign, render a single test video (`create_or_update_video` with `render: true`), share its `videoUrl`, and **never** call `approve_test_video` until the user explicitly approves that exact video.

## 3. Outreach Safety
- **Never launch or activate a live sending sequence without explicit confirmation.** Create Smartlead campaigns paused/draft, show the exact copy, merge variables, and lead count, and wait for sign-off before starting sends.
- **Validate URLs before rendering.** Strip or flag leads with missing, malformed, or unreachable websites so render credits aren't wasted.

## 4. Standardized Workspace & PII Hygiene
- Store all client, offer, and campaign artifacts under `workspace/<client>/offers/<offer>/campaigns/<campaign>/` following [`workspace/SCHEMA.md`](workspace/SCHEMA.md).
- Keep raw lead CSVs, exports, video files, and browser `cookies.txt` gitignored (already configured in `.gitignore`). Never commit prospect PII, API keys, webhook secrets (`whsec_…`), or session cookies.

## 5. Progressive Disclosure & Non-MCP Tools
- Check [`skills/`](skills/) for the matching provider or playbook skill before improvising API calls or CSV formats.
- For providers without an official MCP server, use the lightweight CLI inside `skills/<provider>/<skill>/scripts/` rather than writing ad-hoc one-off curl calls.
