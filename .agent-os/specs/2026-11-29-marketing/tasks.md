# Tasks: Marketing (Order 21)

- [ ] 1. Prepare: write `marketing-metrics.json`; extend the OpenAPI document; write the eval datasets `[coder]`
- [ ] 2. Backend: write tests (campaign and content validation, move with `version`, expense and contact `campaignId` validation, metrics vs the fixture with mixed currencies, module disabled → `404`, BOLA); implement; verify `[coder]`
- [ ] 3. Web: write tests (campaigns list, detail, form; calendar month and week, drag and keyboard move, "Mover a…"; charts with tables; campaign selects; axe es/en light/dark); implement; verify `[coder]`
- [ ] 4. Subagent: write tests (tools, drafts only, date and channel rules, leader routing to `marketing`); implement; run the evals against the thresholds; verify `[opus]`
- [ ] 5. E2E + automation `ui/marketing.spec.ts` and `api/marketing-agent.spec.ts`; deploy and verify on n2a; promote; update instructions `[coder]`
