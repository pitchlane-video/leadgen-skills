---
name: pre-launch-check
description: Run a final Go/No-Go pre-launch audit across lead list, ICP congruency, Pitchlane renders, email copy, merge variables, and inbox deliverability before activating a cold video outreach campaign.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Pre-Launch Check (Go / No-Go Audit)

Run this final flight-check **after** videos are rendered and loaded into a paused sequencer campaign, and **before** activating sending. Never activate sending inside this skill—report a clear Go/No-Go scorecard and ask for final sign-off.

## Checks to Run
1. **List ↔ Offer ↔ Script ↔ Email congruency:**
   - Sample 5–10 leads queued for sending (titles, companies, websites).
   - Verify the target persona, problem, and offer in the spoken video script and email copy actually match the sampled leads. Flag any off-ICP rows or mixed segments.
2. **Pitchlane renders & landing page QA:**
   - Confirm the test video was explicitly approved and only `RENDERED` leads are queued in the sequencer (no `FAILED`, `PENDING`, or `SKIPPED` rows).
   - Confirm the rendered videos were reviewed with **`pitchlane-review-videos`** (MP4 frames checked, problems reported, affected videos held back), and that every queued lead has a `videoUrl` and `thumbnailUrl`. Don't open those links yourself: they are tracked, so a visit counts as a prospect view.
   - Verify the CTA / booking URL resolves (no 404 or broken Calendly link).
3. **Email copy & merge variables:**
   - Verify every merge tag in subject, body, and thumbnail (`{{first_name}}`, `{{company_name}}`, `{{videoUrl}}`, `{{thumbnailUrl}}`, etc.) maps to a populated field on the queued leads—zero blank or literal `{{...}}` tags.
   - Check that `first_name` / `company` values read naturally (no ALL-CAPS, stray `LLC`/`Inc.`, or broken formatting).
4. **Deliverability & sender readiness:**
   - Confirm sending domains have valid SPF, DKIM, and DMARC (`deliverability-audit`), inboxes are connected and warmed (`smartlead-health-check`), and daily send limits/schedule are conservative.
   - On Smartlead, verify Sender Domain Matching (`%sender-domain%`) if configured, and confirm open/link tracking is off unless the user explicitly wants it.
5. **Sequencer state:**
   - Confirm the campaign is still **paused** and state exact lead count, sending mailboxes, daily send cap, and start window.

## Output
1. **Go / No-Go Scorecard** (`PASS` / `WARN` / `FAIL` across all 5 areas).
2. **Blockers to fix first** (if any `FAIL` items exist—do not offer to launch until fixed).
3. **Final launch summary** (lead count, mailboxes, daily cap, CTA URL) asking for explicit sign-off before activating sending.
