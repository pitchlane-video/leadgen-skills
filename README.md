# Leadgen Skills

Turn your AI assistant (Claude, Claude Code, Codex, Cursor) into an outbound campaign operator.

Instead of stitching together CSV exports, video renders, and email sequencers by hand, connect your tools once and let your agent run the full loop—from finding verified leads, to recording personalized videos over each prospect's website, to launching and monitoring cold email sequences.

---

## Get Started in 30 Seconds

No terminal setup or config editing required. Open **Claude Code**, **Cursor**, or **Codex** and paste this:

> Install the skills from `github.com/pitchlane-video/leadgen-skills`, connect my Pitchlane (`https://mcp.pitchlane.com/mcp`), GetLeads (`https://mcp.getle.ad/mcp`), and Smartlead (`https://mcp.smartlead.ai/mcp`) MCP servers, and walk me through launching my first personalized video campaign.

Your agent will install the skills, prompt you to sign in to each tool, and guide you step by step.

---

## What This Turns Your AI Into

* **Drop in an ICP + a 45-second pitch video → get a live campaign:** Your agent sources and verifies leads in **GetLeads**, strips dead or broken websites before you spend credits, creates a **Pitchlane** campaign timed to your spoken script, renders **1 test video** for your approval, and pushes the finished videos straight into **Smartlead**.
* **Built-in guardrails:** Your agent will never approve a test video without your explicit yes, never burn render credits on a full list without confirming the count first, and never send a cold sequence until you sign off on the copy.
* **Agency-ready:** Clone winning campaigns across client folders, swap in re-recorded pitches without redoing page timings, and diagnose why opens, clicks, or video views are dropping off.

---

## What's Inside

Skills are organized by provider under [`skills/`](skills/) and come with inline evaluations so every workflow is tested, not just prompted.

### The Golden Trio (v1)

| Stage | Provider | What it covers | Status |
|---|---|---|---|
| **Find & Enrich** | [GetLeads](skills/getleads/) | Source ICP leads, verify emails & company URLs | Community Baseline |
| **Clean & Prepare** | [Playbooks](skills/playbooks/) | Lead list hygiene, URL pre-flight checks, video-first cold email copy | Official |
| **Personalized Video** | [Pitchlane](skills/pitchlane/) | Upload pitch, time pages to transcript, test-video gate, batch render, agency ops | Official |
| **Send & Sequence** | [Smartlead](skills/smartlead/) | Sync rendered videos + thumbnails into sequences, monitor replies & health | Community Baseline |

*(Each skill folder contains its own `SKILL.md` and inline `evals/`.)*

---

## Example Prompts You Can Steal

* *"Find 50 US SaaS founders (10–50 employees) in GetLeads, verify their emails and websites, and save a clean list for our Q1 outreach."*
* *"I just recorded `pitch.webm` in this folder. Set it up in Pitchlane with each prospect's website behind me, cut to our case study when I mention customer results, and render 1 test video so I can watch it."*
* *"The test video looks good—approve it, render the rest of the list, and once they're ready push the videos and thumbnails into a new Smartlead campaign."*
* *"Our Smartlead campaign has 45% opens but low replies—check Pitchlane video views and tell me where the funnel is dropping off."*

---

## For Outbound Tool Makers

We want this repo to be a **shared, vendor-maintained hub** for agent-run outbound.

If your tool has a baseline skill here (or you want to add yours—Instantly, EmailBison, Clay, Apollo, Lemlist, etc.):
1. Open a PR adding or improving your folder under `skills/<your-tool>/`.
2. We'll add your team to [`.github/CODEOWNERS`](.github/CODEOWNERS) so you own updates and reviews for your skills.
3. Official vendor-maintained skills are marked `status: official` here and on `skills.pitchlane.com`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the 5-minute guide.

---

<details>
<summary>Manual / Developer Setup</summary>

### Install via `skills` CLI
```bash
npx skills add pitchlane-video/leadgen-skills
```

### Connect MCPs in Claude Code
```bash
claude mcp add --transport http pitchlane https://mcp.pitchlane.com/mcp
claude mcp add --transport http getleads https://mcp.getle.ad/mcp
claude mcp add --transport http smartlead https://mcp.smartlead.ai/mcp
```

Or clone this repo directly—[`.mcp.json`](.mcp.json) pre-wires all three remote MCP servers and [`.gitignore`](.gitignore) keeps prospect CSVs, cookies, and `.env` files out of git.

### Validate & Run Evals
```bash
bun run validate                     # Check skill frontmatter, structure & inline evals
bun run eval -- skills/pitchlane/... # Run Promptfoo evals for a specific skill
```

</details>
