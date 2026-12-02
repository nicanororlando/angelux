# Tasks: Sales (Order 22)

- [ ] 1. Prepare: write `sales-metrics.json`; extend the OpenAPI document; write the eval datasets `[coder]`
- [ ] 2. Stages: write tests (kinds required, limits, rename and reorder, delete with `moveTo` migration, audit); implement; verify `[opus]`
- [ ] 3. Opportunities and activities backend: write tests (validation, contact kinds, move with positions and `409`, `LOST` reason, inquiry → opportunity, won → draft invoice, activities `DRAFT`/`LOGGED` incl. `PROPOSAL`, task link with `source.type: OPPORTUNITY` and organization check, prospect → client on won and `contact_kind_disabled`, metrics vs the fixture, BOLA, module disabled); implement; verify `[opus]`
- [ ] 4. Web: write tests (Kanban drag and keyboard, rollback on `409`, lost dialog, drawer, list, metrics and funnel with tables, "Crear oportunidad", follow-ups widget; axe es/en light/dark); implement; verify `[coder]`
- [ ] 5. Subagent: write tests (tools, drafts only, untrusted inquiry wrapping, routing with three subagents); implement; run the evals against the thresholds; verify `[opus]`
- [ ] 6. E2E + automation `ui/sales.spec.ts` and `api/sales-agent.spec.ts`; capacity test (`seed-synthetic`, `perf/capacity.js`, thresholds) on n2a; deploy and verify on n2a; promote; update instructions `[coder]`
