## Summary

- **Type:** [ ] New skill  [ ] Improve existing skill  [ ] Claim vendor ownership (`CODEOWNERS`)  [ ] Eval / tooling
- **Provider / Playbook:**
- **Skill(s) touched:**
- **Pitchlane account email (optional — for free Pitchlane credits on merged contributions):**

## What changed & why?

<!-- Keep it brief: what workflow or guardrail does this add or fix? -->

## Verification

- [ ] `bun run validate` passes
- [ ] `bun run sync:check` passes (or `bun run sync` run)
- [ ] Inline evals added/updated under `skills/<provider>/<skill>/evals/promptfooconfig.yaml` with realistic user prompts
- [ ] Skill works standalone (does not require `workspace/` to exist)
- [ ] Every action that spends money or credits requires explicit user confirmation
- [ ] No real customer PII, API keys, webhook secrets, or session cookies anywhere in the diff
- [ ] (Vendors) Updated `.github/CODEOWNERS` and set `status: official` in frontmatter if claiming official ownership
