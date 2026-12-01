# Workspace Schema

Every campaign run in this workspace follows a standardized, agency-friendly folder hierarchy so all skills—whether MCP-backed or CLI/API-backed—read and write the exact same contracts.

```text
workspace/
└── <client-slug>/                        # e.g. acme-corp (or "self" for solo operators)
    ├── client.yaml                       # Brand voice, sender domains, Pitchlane folderId, sequencer clientId
    └── offers/
        └── <offer-slug>/                 # e.g. saas-video-audit
            ├── offer.yaml                # ICP filters, value prop, CTA, default pitch asset
            └── campaigns/
                └── <campaign-slug>/      # e.g. 2026-q4-us-founders
                    ├── campaign.yaml     # Live state & IDs across tools (source, video, sequencer)
                    ├── sequence.md       # Cold email steps + merge variables
                    ├── leads/            # Gitignored by default (PII)
                    │   ├── raw.csv       # Raw export from GetLeads / Apollo / Clay
                    │   ├── clean.csv     # Deduplicated & URL-validated leads
                    │   └── skipped.csv   # Dropped rows + skip_reason
                    └── renders/
                        ├── videos.json   # Pitchlane video map (email -> videoId, videoUrl, thumbnailUrl, status)
                        └── sequencer-export.csv  # Fallback CSV when not pushing via MCP/API
```

---

## File Formats

### 1. `client.yaml`
```yaml
slug: acme-corp
name: Acme Corp
website: https://acme.example
pitchlane:
  folder_id: null           # Optional Pitchlane folder ID for this client
smartlead:
  client_id: null           # Optional Smartlead client ID
sending_domains:
  - tryacme.example
voice:
  tone: peer-to-peer, concise, plain text
  avoid:
    - exclamation marks in subject lines
    - generic compliments
```

### 2. `offer.yaml`
```yaml
slug: saas-video-audit
name: Personalized Video Outbound Audit
icp:
  titles: ["Founder", "CEO", "Head of Growth"]
  company_size: "10-50"
  locations: ["United States", "United Kingdom"]
  industries: ["Software", "B2B SaaS"]
cta: "Reply 'yes' and I'll send 3 sample videos built for your ICP."
default_pitch_file: pitch.webm
```

### 3. `campaign.yaml`
```yaml
slug: 2026-q4-us-founders
status: draft               # draft | test_pending | rendering | ready_to_send | active | paused | completed
source:
  provider: getleads
  query_summary: "US B2B SaaS Founders, 10-50 employees"
  exported_count: 0
  clean_count: 0
pitchlane:
  campaign_id: null
  media_id: null
  test_video_id: null
  test_video_approved: false
  pages:
    - type: lead_url
      template: website
      duration_seconds: 18
    - type: url
      url: https://acme.example/case-study
sequencer:
  provider: smartlead
  campaign_id: null
  sync_mode: mcp            # mcp | cli | csv
```

### 4. `leads/clean.csv` (Canonical Lead Columns)
Every lead-hygiene and sourcing skill normalizes to these lowercase snake_case columns:
```text
first_name,last_name,email,company,website,title,linkedin_url
```

### 5. `renders/videos.json` (Pitchlane → Sequencer Handoff)
```json
{
  "campaignId": "pl_cmp_...",
  "syncedAt": "2026-12-01T00:00:00Z",
  "videos": [
    {
      "email": "alex@example-saas.test",
      "videoId": "pl_vid_...",
      "status": "RENDERED",
      "videoUrl": "https://watch.pitchlane.com/...",
      "thumbnailUrl": "https://..."
    }
  ]
}
```

---

## Lightweight CLIs for Non-MCP Providers

When a provider does not have an official MCP server, its skill ships a small zero-dependency Bun/TypeScript CLI inside `skills/<provider>/<skill>/scripts/cli.ts`:
- Reads credentials from `.env` (never committed).
- Accepts JSON or paths to the canonical workspace files above (`leads/clean.csv`, `renders/videos.json`).
- Outputs structured JSON to stdout so any agent can compose it cleanly.
