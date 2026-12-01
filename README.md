# Leadgen Skills

Turn your AI assistant (Claude, Claude Code, Codex, Cursor) into an outbound campaign operator.

Instead of stitching together CSV exports, video renders, and email sequencers by hand, connect your tools once and let your agent run the full loop—from finding verified leads, to recording personalized videos over each prospect's website, to launching and monitoring cold email sequences.

---

## Get Started in 30 Seconds

No terminal setup or config editing required. Open **Claude Code**, **Cursor**, or **Codex** and paste this:

> Help me get set up with `github.com/pitchlane-video/leadgen-skills` (install the skills with `npx skills add pitchlane-video/leadgen-skills` or clone the repo and work inside it). Interview me one quick step at a time to gather what you need:
> 1. Whether I'm running outbound for myself or for agency clients (and my first brand/offer + ICP).
> 2. Which tools I use for lead sourcing and email sending (e.g. GetLeads.io, Pitchlane, Smartlead) so you can connect their MCPs and walk me through signing in.
> 3. Whether I have a GitHub account so you can set up a private copy of this repo for my campaigns with `upstream` pointed here for skill updates.
> 4. My sending domains and whether I already have a pitch video recorded or need a script first.
>
> Once you have my answers, scaffold my first `workspace/` folder and guide me through launching my first personalized video campaign.

Your agent will interview you, wire up your private workspace and tools, and walk you through your first campaign step by step.

---

## What This Turns Your AI Into

* **Drop in an ICP + a 45-second pitch video → get a live campaign:** Your agent sources and verifies leads in **GetLeads.io**, strips dead or broken websites before you spend credits, creates a **Pitchlane** campaign timed to your spoken script, renders **1 test video** for your approval, and pushes the finished videos straight into **Smartlead**.
* **Built-in guardrails:** Your agent will never approve a test video without your explicit yes, never burn render or export credits on a full list without confirming the count first, and never send a cold sequence until you sign off on the copy.
* **Agency-ready workspace:** Organized around `workspace/<client>/offers/<offer>/campaigns/<campaign>/` with standardized YAML/JSON/CSV files so you can run dozens of clients and offers cleanly—and pull upstream skill improvements anytime.

---

## What's Inside

Skills are organized by provider under [`skills/`](skills/) and ship with inline evaluations so every workflow is tested, not just prompted.

### Supported Stack (v1)

<!-- SKILLS_TABLE:START -->
### Providers Overview

| Provider | Support Level | Interface | Skills | Evals Coverage |
|---|---|---|---|---|
| [playbooks](skills/playbooks/) | Official | PLAYBOOK, SCRIPT | 7 | 7/7 |
| [pitchlane](skills/pitchlane/) | Official | SCRIPT, MCP | 3 | 3/3 |
| [getleads](skills/getleads/) | Community Baseline | MCP | 1 | 1/1 |
| [smartlead](skills/smartlead/) | Community Baseline | MCP | 5 | 5/5 |

### All Skills

| Skill | Provider | Support | Evals | What it does |
|---|---|---|---|---|
| [`analytics`](skills/playbooks/analytics/SKILL.md) | playbooks | Official | Yes (1 test) | Pull, normalize, and interpret cold outreach and personalized video funnel metrics across any sequencer and Pitchlane. |
| [`campaign-checkup`](skills/playbooks/campaign-checkup/SKILL.md) | playbooks | Official | Yes (2 tests) | Diagnose why a personalized video cold outreach campaign is not getting results. |
| [`deliverability-audit`](skills/playbooks/deliverability-audit/SKILL.md) | playbooks | Official | Yes (1 test) | Audit cold email sending domains and inboxes by checking MX, SPF, DKIM, DMARC, custom tracking domain, and spam-list ... |
| [`email-copy`](skills/playbooks/email-copy/SKILL.md) | playbooks | Official | Yes (1 test) | Write plain-text cold email sequences designed around Pitchlane personalized video thumbnails and low-friction CTAs. |
| [`list-cleaning`](skills/playbooks/list-cleaning/SKILL.md) | playbooks | Official | Yes (1 test) | Clean, deduplicate, and pre-flight validate any lead CSV before spending Pitchlane render credits or sending emails. |
| [`video-campaign`](skills/playbooks/video-campaign/SKILL.md) | playbooks | Official | Yes (2 tests) | Run an end-to-end personalized video outbound campaign from ICP and lead sourcing through list cleaning, Pitchlane re... |
| [`video-script`](skills/playbooks/video-script/SKILL.md) | playbooks | Official | Yes (1 test) | Write a 30 to 50 second Pitchlane personalized video pitch script paced to background website scrolling and page tran... |
| [`pitchlane-faster-videos`](skills/pitchlane/faster-videos/SKILL.md) | pitchlane | Official | Yes (1 test) | Speed up Pitchlane rendering using the outro trick — splits off the static tail of a rendered video with ffmpeg into ... |
| [`pitchlane-launch-campaign`](skills/pitchlane/launch-campaign/SKILL.md) | pitchlane | Official | Yes (1 test) | Upload a pitch recording, create a Pitchlane campaign, render 1 test video, wait for explicit user approval, and batc... |
| [`pitchlane-time-pages`](skills/pitchlane/time-pages/SKILL.md) | pitchlane | Official | Yes (1 test) | Align Pitchlane background page transitions to exact spoken cues in a pitch video using word-level timestamps from ge... |
| [`getleads-source-leads`](skills/getleads/source-leads/SKILL.md) | getleads | Community | Yes (2 tests) | Source, filter, count, iteratively refine, and export verified B2B ICP leads using the GetLeads.io MCP server (https:... |
| [`smartlead-analytics`](skills/smartlead/analytics/SKILL.md) | smartlead | Community | Yes (1 test) | Pull campaign, sequence-step, A/B variant, bounce, click, and reply metrics from Smartlead via the Smartlead MCP (htt... |
| [`smartlead-health-check`](skills/smartlead/health-check/SKILL.md) | smartlead | Community | Yes (1 test) | Inspect Smartlead sending mailbox warmup status, daily send limits, bounce rates, and disconnect errors via the Smart... |
| [`smartlead-launch-sequence`](skills/smartlead/launch-sequence/SKILL.md) | smartlead | Community | Yes (1 test) | Push rendered Pitchlane videos and thumbnails into a paused Smartlead campaign via the Smartlead MCP (https://mcp.sma... |
| [`smartlead-placement-test`](skills/smartlead/placement-test/SKILL.md) | smartlead | Community | Yes (1 test) | Run and interpret an inbox placement test (SmartDelivery) in Smartlead to verify Primary vs. |
| [`smartlead-sender-domain-matching`](skills/smartlead/sender-domain-matching/SKILL.md) | smartlead | Community | Yes (1 test) | Set up and verify Pitchlane Sender Domain Matching in Smartlead using Smartlead's %sender-domain% variable so every v... |
<!-- SKILLS_TABLE:END -->

*(This table is auto-generated from `skills/` on every push.)*

---

## Example Prompts You Can Steal

* *"Find 50 US SaaS founders (10–50 employees) in GetLeads, verify their emails and websites, and save them under my `saas-video-audit` offer."*
* *"I just recorded `pitch.webm` in this folder. Set it up in Pitchlane with each prospect's website behind me, cut to our case study when I mention customer results, and render 1 test video so I can watch it."*
* *"The test video looks good—approve it, render the rest of the list, and once they're ready push the videos and thumbnails into a paused Smartlead campaign."*
* *"Our Smartlead campaign has 45% opens but low replies—check Pitchlane video views and tell me where the funnel is dropping off."*

---

## For Outbound Tool Makers

We want this repo to be a **shared, vendor-maintained hub** for agent-run outbound.

If your tool has a baseline skill here (or you want to add yours—Instantly, EmailBison, Clay, Apollo, Lemlist, etc.):
1. Open a PR adding or improving your folder under `skills/<your-tool>/` (using your MCP server, or a lightweight CLI in `scripts/` if you don't have an MCP yet).
2. We'll add your team to [`.github/CODEOWNERS`](.github/CODEOWNERS) so you own updates and reviews for your skills.
3. Official vendor-maintained skills are marked `status: official` here and on `skills.pitchlane.com`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the 5-minute guide.

---

<details>
<summary>Manual / Developer Setup</summary>

### Install Skills Only (via `skills` CLI)
```bash
npx skills add pitchlane-video/leadgen-skills
```

### Connect MCPs in Claude Code
```bash
claude mcp add --transport http pitchlane https://mcp.pitchlane.com/mcp
claude mcp add --transport http getleads https://app.getleads.io/api/mcp
claude mcp add --transport http smartlead https://mcp.smartlead.ai/mcp
```

### Pull Upstream Skill Updates (from your private workspace)
```bash
git fetch upstream && git merge upstream/main
```

### Validate & Run Evals
```bash
bun run validate                     # Check skill frontmatter, structure & inline evals
bun run eval -- skills/pitchlane/... # Run Promptfoo evals for a specific skill
```

</details>
