# Tasks: Delivery Pipeline (Order 05)

- [ ] 1. Prepare: resolve the open questions; draft and approve the CSP ADR; verify links `[opus]`
- [ ] 2. Observability (`infra`) `[coder]`
  - [ ] 2.1 Write `terraform test` for `modules/observability` (runbook annotations, contact point, check frequencies)
  - [ ] 2.2 Implement it, wire it into `envs/*`, add the runbooks
  - [ ] 2.3 With the developer: apply prod; verify that a test alert arrives
- [ ] 3. Web deploy contract `[coder]`
  - [ ] 3.1 Write the `vercel.json`, `runtimeConfig`/`configDefaults`, telemetry, version plugin, and CSP e2e tests; mock `/config.json` in `e2e/fixtures.ts`
  - [ ] 3.2 Implement `vercel.json`, the version plugin, `runtimeConfig`, `configDefaults`, Faro, and Speed Insights
  - [ ] 3.3 Verify the web gate, coverage ≥ 80%, and `dist/version.json`
- [ ] 4. Pipeline & settings `[opus]`
  - [ ] 4.1 Write `deploy.yml` and `promote.yml` (n2a → prod); enable the `automation.yml` (hourly prod, nightly n2a regression + k6) and `ai-explore.yml` schedules; verify with `actionlint`
  - [ ] 4.2 With the developer: environments, reviewers, variables, secrets, branch protection
  - [ ] 4.3 After the merge: `deploy.yml` green on n2a; `promote.yml` to prod; a rollback run; verify the deliverables
- [ ] 5. Update instructions with measured facts (technical spec) `[coder]`
