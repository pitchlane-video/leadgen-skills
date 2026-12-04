---
name: case-study-visual
description: Create a clean, high-contrast 16:9 static visual or HTML slide (from a tweet, customer quote, metric, or product screenshot) designed to be used as a static background page in a Pitchlane video without colliding with the speaker bubble.
metadata:
  provider: playbooks
  status: official
  interface: playbook
---

# Case Study & Proof Visual for Pitchlane

Turn raw proof—a tweet, Slack/email testimonial, before/after metric, or product screenshot—into a crisp **16:9 (1920x1080)** static visual (HTML/CSS page or rendered PNG) built specifically as a **Pitchlane static background page**.

## Gather Inputs
Ask concisely for:
1. **Source proof:** Tweet URL/text, testimonial quote, metric/result, or local screenshot path.
2. **Brand basics (optional):** Logo/brand colors (or pull from the user's website).
3. **Bubble position:** Which corner the Pitchlane speaker bubble sits in (default: **bottom-left**).

## Layout Rules (Pitchlane-Safe)
1. **16:9 canvas (`1920x1080`):** High contrast, generous whitespace, legible even inside a small email thumbnail or laptop viewport.
2. **Respect the speaker-bubble safe zone:** Keep the bubble corner (default bottom-left ~360x360 px) completely free of headlines, stats, logos, or faces. Anchor key proof and headlines center-right or top-center.
3. **One glanceable idea per slide:** 1 headline (<= 10 words), 1 hero metric or highlighted quote/tweet card, and optional clean screenshot—never a wall of text.
4. **No fake numbers or fabricated quotes:** Use only exact figures, quotes, and assets supplied or confirmed by the user.

## Output
1. Generate a self-contained HTML file (e.g., `assets/case-study-page.html`) and render a `1920x1080` PNG screenshot if a headless browser/Playwright/Chrome is available (or give instructions to host/upload as a static Pitchlane page).
2. Preview/verify with the user that the bubble safe zone is clear and text is readable at thumbnail size before attaching it in **`pitchlane-launch-campaign`**.
