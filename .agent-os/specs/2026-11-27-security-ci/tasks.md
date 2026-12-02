# Tasks: Security CI (Order 03)

- [x] 1. Workflow & ZAP rules `[coder]`
  - [x] 1.1 Baseline: run gitleaks, osv-scanner (vulnerabilities and licenses), and `trivy fs` locally in containers; record the findings here
    - Baseline 2026-12-02 on `90bb33f` (gitleaks 8.30.1, osv-scanner 2.7.1, Trivy 0.76.2): gitleaks no leaks (40 commits); osv-scanner no vulnerabilities (594 npm packages); Trivy no HIGH/CRITICAL vulnerabilities or misconfigurations (no IaC files yet)
    - Licenses fail, all in `apps/web`: `caniuse-lite` 1.0.30001829 (CC-BY-4.0); BlueOak-1.0.0: `@isaacs/nonrecursive-glob-match` 1.1.0, `graceful-fs` 4.2.12, `isexe` 3.1.5, `lru-cache` 11.5.4, `minimatch` 11.0.9
  - [x] 1.2 Add `security.yml` and `.zap/rules.tsv`; pin actions and images; verify with `actionlint`
- [ ] 2. Dependabot & settings `[coder]`
  - [ ] 2.1 Add `dependabot.yml`; enable the settings and variables with the developer
  - [ ] 2.2 Verify `security_and_analysis` (via `gh api`) and that Dependabot has no config errors
- [ ] 3. Blocking findings: fix by upgrading; ADR + override for license exceptions; verify all `security / ...` jobs are green and dependency review runs on the PR `[opus]`
- [ ] 4. Update instructions with measured facts (technical spec) `[coder]`
