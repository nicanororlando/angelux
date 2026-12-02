# Tasks: Infra Skeleton (Order 04)

- [ ] 1. Prepare: resolve the open questions with the developer, add the known deviation to `infra/CLAUDE.md`, verify links `[opus]`
- [ ] 2. Module & roots (offline) `[coder]`
  - [ ] 2.1 Write `modules/web-project/tests/*.tftest.hcl` (mocked provider): protection and bypass only when `protected`; no Git integration; variable validations
  - [ ] 2.2 Implement the module and `envs/{n2a,prod}`
  - [ ] 2.3 Verify `terraform test`, `fmt`, `tflint`, `init -backend=false` + `validate` per env, `trivy config`
- [ ] 3. Bootstrap & CI `[opus]`
  - [ ] 3.1 With the developer: HCP organization and workspaces, `VERCEL_API_TOKEN`, `TF_API_TOKEN`; document them in `delivery.md` (names only)
  - [ ] 3.2 Verify `terraform -chdir=envs/n2a init` against HCP
  - [ ] 3.3 Add `infra-ci.yml` and the Dependabot `terraform` entry; verify `actionlint` and the PR plans for both envs
- [ ] 4. First apply: apply n2a (confirmed HCP run); store the bypass output as `EDGE_ACCESS_TOKEN` in `automation-n2a` (`EDGE_ACCESS_HEADER=x-vercel-protection-bypass`); verify anonymous vs bypass behavior `[opus]`
- [ ] 5. Update instructions with measured facts (technical spec); verify that gitleaks finds nothing `[coder]`
