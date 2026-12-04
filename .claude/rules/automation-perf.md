---
paths:
  - "automation/perf/**"
---

# Performance scripts (automation)

k6 scripts, kept in lean and standard modes and deferred in solo mode until the triggers in `.agent-os/product/delivery.md` fire. Strategy and thresholds: `.agent-os/playbooks/testing.md`.

- One script per hot flow or endpoint, `perf/{flow}.js`, with explicit `thresholds` (error rate and p95 per endpoint)
- Read `BASE_URL` and the edge-access header (`EDGE_ACCESS_HEADER` / `EDGE_ACCESS_TOKEN`) from the environment; no URL or token literals. Requests that carry it set `redirects: 0`
- Requests that carry the edge secret set `redirects: 0`
- Never target prod (`perf/home.js` throws on `angelux.io`), and never run while other automation runs on the same environment: standard mode runs k6 on n1 after promotion, lean mode on n2a (nightly here; there is no n1, DEC-021) or on demand on a schedule that doesn't overlap
- Modest load (realistic peak x 1.5) with synthetic data; clean up what the script creates
- **Many users:** a `ramping-vus` scenario up to `__ENV.PERF_VUS` for `__ENV.PERF_DURATION`; each virtual user logs in once with its own account from `JSON.parse(__ENV.PERF_USERS)` (index `(__VU - 1) % users.length`) and keeps its token, so the test exercises per-user sessions and data, not one shared account
- Run weekly by `performance.yml` (Sunday, its own slot); thresholds that break open a `performance` issue
- A new or changed hot endpoint gets a script in the same change
- Example: `.agent-os/stacks/automation/patterns.md` › Performance
