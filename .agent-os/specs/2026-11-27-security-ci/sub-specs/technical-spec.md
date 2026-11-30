# Technical Spec: Security CI

- **`security.yml`** from the template:
  - keep `workflow_call`, the weekly schedule, and minimal permissions
  - pin actions (third-party by SHA) and scanner images (release tag or digest, not `latest`)
  - CodeQL languages: `javascript-typescript`, plus `actions` if the current CodeQL release supports it
- **Licenses:** the default `ALLOWED_LICENSES`. Anything outside it (likely `caniuse-lite`, CC-BY-4.0) gets an ADR and a package-level override in `osv-scanner.toml`, never a broader allowlist.
- **`dependabot.yml`:** `github-actions` `/`, and `npm` `/apps/web` and `/automation` with the `minor-and-patch` group. No entries for folders that don't exist yet.
- **Settings** (developer-assisted): Code Security, Secret Protection with push protection, Dependabot alerts and security updates, `CODEQL_ENABLED=true`, `GHAS_ENABLED=true`. If the plan lacks Code Security, set both false (Semgrep runs) and update DEC-005.
- **Instruction impact (after):** `tech-stack.md` › Security (languages, license exceptions); roadmap.
