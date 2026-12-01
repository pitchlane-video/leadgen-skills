# Contributing to Leadgen Skills

This repository is an open, vendor-friendly hub for agent-run lead generation and cold outreach skills.

## Repository Layout

Skills live two levels deep under `skills/<provider>/<skill-name>/`:

```text
skills/
├── playbooks/                  # Tool-agnostic outbound workflows
│   └── <skill-name>/
│       ├── SKILL.md
│       ├── scripts/            # Optional local helper scripts
│       └── evals/
│           ├── promptfooconfig.yaml
│           └── fixtures/       # Safe dummy data (never real PII)
└── <provider>/                 # e.g. pitchlane, getleads, smartlead, instantly, emailbison
    ├── README.md               # Provider overview & MCP/API connection details (never SKILL.md)
    └── <skill-name>/
        ├── SKILL.md
        └── evals/
            └── promptfooconfig.yaml
```

> **Important:** Never place a `SKILL.md` directly inside `skills/<provider>/`—skill scanners treat a parent `SKILL.md` as shadowing all nested skills underneath it.

## Claiming Your Tool's Skills (for Vendors)

If you represent an outbound tool (Smartlead, GetLeads, Instantly, EmailBison, Clay, Apollo, etc.):

1. Open a PR adding or updating your skills under `skills/<your-tool>/`.
2. Add your GitHub handle or team to [`.github/CODEOWNERS`](.github/CODEOWNERS) for `/skills/<your-tool>/`.
3. Set `status: official` in your `SKILL.md` frontmatter metadata.

Once merged, your team is automatically requested as reviewers on any PR touching your tool's skills and evals.

## Skill Requirements

Every skill PR must pass `bun run validate`:

1. **Valid `SKILL.md` frontmatter** following the [Agent Skills spec](https://agentskills.io):
   - `name`: lowercase kebab-case, unique across the repo (prefer `<provider>-<action>` for provider skills so names never collide when installed flat).
   - `description`: clear, specific trigger description saying what the skill does and when to use it.
   - `metadata`: include `provider` and `status` (`official` or `community`).
2. **Inline evals (`evals/promptfooconfig.yaml`)**:
   - Every skill must ship with at least one Promptfoo eval verifying triggering, guardrails, or output shape against safe dummy fixtures.
3. **No real PII or secrets** in fixtures, examples, or scripts.
4. **No hidden telemetry or phone-home instructions** in any skill or `AGENTS.md`.
5. **Per-skill LLM scripts:** If a skill's `scripts/` calls an LLM, support `CLIPROXY_BASE_URL` + `CLIPROXY_API_KEY` (OpenAI-compatible, see `.env.example`) with fallback to `OPENAI_API_KEY`, and confirm spend before running batch calls.
