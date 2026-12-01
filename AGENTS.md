# Outbound Agent Guardrails

These rules apply whenever you operate in this workspace.

## 1. Credit & Spend Safety
- **Always confirm before bulk rendering or bulk enrichment.** State the exact lead count and wait for an explicit "yes" before queuing more than 1 Pitchlane video or enriching a large list.
- **One test video first.** When launching a new Pitchlane campaign, render a single test video (`create_or_update_video` with `render: true`), share its `videoUrl`, and **never** call `approve_test_video` until the user explicitly approves that exact video.

## 2. Outreach Safety
- **Never launch or activate a live sending sequence without explicit confirmation.** Create campaigns as drafts/paused, show the exact copy, merge variables, and lead count, and wait for sign-off before starting sends.
- **Validate URLs before rendering.** Strip or flag leads with missing, malformed, or unreachable websites so render credits aren't wasted.

## 3. Data & PII Hygiene
- Keep raw lead CSVs, exports, and browser `cookies.txt` inside `workspace/` (already gitignored).
- Never commit prospect PII, API keys, webhook secrets (`whsec_…`), or session cookies.

## 4. Progressive Disclosure
- Check [`skills/`](skills/) for the matching provider or playbook skill before improvising API calls or CSV formats.
