# Tasks: Administration Agent (Order 20)

- [ ] 1. Prepare: seed the eval organization from the spec 19 fixture; write the eval datasets (numeric, routing, drafts, security); confirm the `subagent_mid` model and its price `[coder]`
- [ ] 2. Subagent: write tests (each tool's arguments and injected `organizationId`, the numbers validator, relative dates with a fake clock, drafts and the `DRAFT` undo extension (`409 not_draft` after recording), no forbidden tools, page context allowlist and re-read); implement; verify `[opus]`
- [ ] 3. Leader routing: write tests (ideas / admin / both / none, hand-off limit); implement; run the evals against the thresholds; verify `[opus]`
- [ ] 4. Web: write tests (panel on Administration screens, context sent, quick prompts, draft links and banners; axe es/en light/dark); implement; verify `[coder]`
- [ ] 5. Automation `api/admin-agent.spec.ts`; deploy and verify on n2a; promote; update instructions `[coder]`
