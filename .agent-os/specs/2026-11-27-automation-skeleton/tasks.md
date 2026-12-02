# Tasks: Automation Skeleton (Order 02)

- [x] 1. Prepare instructions: update `automation/CLAUDE.md` per the technical spec's instruction impact (before); verify no placeholders and that links resolve
- [x] 2. Scaffold & guards
  - [x] 2.1 Write `fixtures/guards.spec.ts` (local-only `guards` project): a readonly env fails untagged tests, blocks a POST, `dataFactory` throws, `apiClient` refuses other origins, and a cross-origin redirect carries neither the bypass header nor the cookie
  - [x] 2.2 Scaffold, install, and add the config files and the lint rule
  - [x] 2.3 Implement `environments.ts`, `playwright.config.ts`, `fixtures/test.ts` (`apiClient`, bypass cookie setup)
  - [x] 2.4 `.env.example` and scripts; verify the guards and the gate
- [x] 3. Specs & k6
  - [x] 3.1 Write `ui/home`, `ui/version`, `security/headers`; add `perf/home.js`
  - [x] 3.2 Verify against `apps/web` `npm run dev`; `TARGET_ENV=prod ... --list` shows only `@readonly`; `k6 inspect` parses the script
- [x] 4. Workflows & test agents: add `automation-ci.yml`, `automation.yml`, `ai-explore.yml` (schedule commented), pin actions; run `init-agents` and add `seed.spec.ts`; generate one plan + spec for the home page with the agents to prove the loop; verify with `actionlint` and a green run
- [x] 5. Update instructions with measured facts (technical spec, instruction impact "after")
