# Delivery

> App slug: angelux · Pipelines: `deploy.yml` (n2a), `promote.yml` (prod) · Decided: DEC-004, DEC-006, DEC-021, DEC-024, DEC-027
> Domains are provisional until bought (DEC-008): only `angelux.io` is bought; n2a is the subdomain `n2a.angelux.io` (DEC-027).

| Env | Web | API | Hosting | Access | Promotion |
|---|---|---|---|---|---|
| local | http://localhost:5173 | `/api` → Vite proxy → gateway :8080 (`docker compose`); `npm run dev:mock` uses MSW | Developer machine | Developer | — |
| n2a (pruebas) | https://n2a.angelux.io | https://n2a.angelux.io/api | Vercel `angelux-n2a`; Azure resource group `rg-angelux-n2a`; Atlas project `angelux-n2a` | Vercel Authentication + bypass for automation, noindex | Automatic on `main` |
| prod | https://angelux.io | https://angelux.io/api (from the go-live) | Vercel `angelux-prod`; `rg-angelux-prod` and Atlas `angelux-prod` created at the go-live (DEC-027) | Public site only until the go-live; then Business by invitation (DEC-020) | Approval by nicanororlando |

- **Build once:** web prebuilt artifact `web-{sha}` (release asset + provenance); container images `angelux/{gateway,business-svc,ai-engine}:{sha}` in Azure Container Registry (Trivy-scanned, SBOM + provenance). prod deploys the same artifacts
- **Same origin:** Vercel middleware routes `/api/*` to the gateway (Container Apps) with `X-Origin-Verify`; ai-engine and business-svc have internal ingress only
- **Runtime config** (`/config.json`, public): `environment`, `faroUrl`, `turnstileSiteKey`, `features.business`, `features.contactForm`, `features.agents`. Local defaults come from `configDefaults` by Vite mode
- **Version contract:** `/version.json` (web) and `/api/health` → `{ status, version }` (gateway), checked by automation
- **Migrations:** additive (expand → migrate → contract); rollback = redeploy the previous SHA

## Prod backend go-live (DEC-027)

**Trigger:** real data starts, either the owner's own business use or the first pilot, whichever comes first (n2a never holds real data). Adds about USD 100-150 per month.

1. Entra External ID tenant `angelux-prod`: user flow, branding, MFA (manual steps from spec 08, `infra/docs/entra-external-id.md`)
2. Apply `envs/prod` with `deploy_apps = false` (Atlas M10 with autoscaling, point-in-time restore, private endpoint; Key Vault; Storage; NAT), then with `deploy_apps = true`
3. Set the repository variable `PROD_BACKEND_ENABLED = true`; run `promote.yml` with the current SHA (web and backends)
4. Prod `/config.json`: `features.business`, `features.contactForm`, `features.agents` on (`features.internal` from spec 23); Turnstile prod keys
5. `Bootstrap__OwnerEmails`, the prod read-only automation identity, and the `@readonly` API tests
6. Verify `@readonly`, a rollback, and a backup restore; publish the privacy notice and terms before inviting anyone other than the owner (`security.md` §3)

## Progressive scaling (DEC-027)

Every change is a `{env}.auto.tfvars` PR (never a portal change).

| Resource | Start | Trigger | Next step |
|---|---|---|---|
| Atlas prod | M10, compute + storage autoscaling up to M30 | Autoscaling acts on sustained CPU or memory; review when it stays on M30 | Search nodes for vectors, then a higher tier |
| Atlas n2a | Flex | The capacity test throttles | M10 only for the run |
| Gateway prod | 1-3 replicas | First paying client (99.9% SLO) | 2-4 replicas |
| business-svc, ai-engine prod | 1-3 replicas | At max for over 15 minutes, repeatedly | Raise the max |
| Grafana Cloud | Free | Free quota exceeded | Pro, or log less |
| AI | USD 50 per organization + global cap | Global spend at 80% | Review the leader tier and caching; per-plan budgets (Stage 9) |
| Vercel | Pro | — | Enterprise only if needed |

## Variables & secrets (names only)

Values never appear in the repository. "KV" = Azure Key Vault secret referenced by the Container App (managed identity).

**Pipeline & infra:** `VERCEL_TOKEN` (secret), `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, `TF_API_TOKEN` (secret), `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID` (GitHub OIDC federated credential, no secret), HCP workspace: `VERCEL_API_TOKEN`, `GRAFANA_CLOUD_ACCESS_POLICY_TOKEN`, `MONGODB_ATLAS_PUBLIC_KEY`, `MONGODB_ATLAS_PRIVATE_KEY` (sensitive), Azure dynamic credentials; `ORIGIN_VERIFY_TOKEN` (generated; Vercel env + KV).

**Web (`/config.json`):** `FARO_COLLECTOR_URL`, `TURNSTILE_SITE_KEY`, `BUSINESS_ENABLED`, `CONTACT_FORM_ENABLED`, `AGENTS_ENABLED`.

**gateway:** `ENTRA_AUTHORITY`, `ENTRA_CLIENT_ID`, `ENTRA_CLIENT_SECRET` (KV), `ENTRA_API_SCOPE`, `MONGODB_SESSIONS_URI` (KV), `GATEWAY_ALLOWED_ORIGINS`, `GATEWAY_TRUSTED_PROXY_HOPS`, `ORIGIN_VERIFY_TOKEN` + `ORIGIN_VERIFY_TOKEN_PREVIOUS` (KV, rotated every 90 days), `BUSINESS_SVC_BASE_URL`, `AI_ENGINE_BASE_URL`, `TURNSTILE_SECRET_KEY` (KV, out-of-band), `MANAGEMENT_SERVER_PORT` (8081, probes only), `OTEL_EXPORTER_OTLP_ENDPOINT`.

**business-svc:** `Auth__Authority`, `Auth__Audience`, `Auth__AllowedClientIds`, `Mongo__ConnectionString` (KV), `Storage__AccountUrl`, `Bootstrap__OwnerEmails`, `Bootstrap__AngeluxOrganizationId`, `Signup__AllowedEmails`, `ExchangeRates__ProviderUrl`, `Leads__OrganizationId`, `AiIngest__BaseUrl`, `AiIngest__ClientId` + `AiIngest__ClientSecret` (KV, only without a federated credential; spec 14), `OTEL_EXPORTER_OTLP_ENDPOINT`.

**ai-engine:** `Auth__Authority`, `Auth__Audience`, `MONGODB_AI_URI` (KV), `AI_FOUNDRY_ENDPOINT`, model ids per tier (`MODELS__LEADER`, `MODELS__SUBAGENT_CHEAP`, `MODELS__SUBAGENT_MID`, `MODELS__EMBEDDINGS`), `BUSINESS_SVC_BASE_URL`, `MODELS__LEADER_STRONG`, `AI_BUDGET_USD_MONTHLY` (default 50), `AI_BUDGET_USD_MONTHLY_GLOBAL`, `AI_LIMITS__*` (security.md), `OTEL_EXPORTER_OTLP_ENDPOINT`. Foundry access via managed identity (no key).

**Automation (`automation-{env}`):** `EDGE_ACCESS_HEADER`, `EDGE_ACCESS_TOKEN` (n2a); `AUTOMATION_WRITER_*`, `AUTOMATION_VIEWER_*`, `AUTOMATION_FOREIGN_*`, `AUTOMATION_SUPPORT_*` (platform role, spec 23) (n2a); `AUTOMATION_USER_*` (prod, read-only). Identities are Entra External ID test users created by `infra/scripts/create-automation-users`; memberships via the business-svc `grant-membership` command (refuses prod).

GitHub Environments: `n2a`, `prod` (reviewer nicanororlando, `main` only), `automation-n2a`, `automation-prod`. Repository variables: `CODEQL_ENABLED=true`, `GHAS_ENABLED=true`.

## Automation

- After each deploy: n2a `@smoke|@regression`, prod `@readonly` (+ hourly; the web only until the go-live). Nightly on n2a: full regression, k6, AI evals (full suite), and the **exploratory AI run** (`ai-explore.yml`: Playwright planner agent against n2a, files GitHub issues, never blocks)
- Failures: nicanororlando (nicanororlando@gmail.com)

## Observability & performance

- Grafana Cloud: Faro (errors, Web Vitals), synthetic checks (`/`, `/version.json`, `/api/health`), OTLP traces/metrics/logs from the three backends; Vercel Speed Insights
- SLOs (prod): availability 99.9%; Web Vitals p75 LCP < 2.5 s, INP < 200 ms, CLS < 0.1; API p95 < 500 ms; agent first token p95 < 3 s
- Alerts (email): availability burn rate, prod `@readonly` failing, JS error spike, auth failure/403 spikes, AI budget at 50/80/100%, agent error rate; runbooks in `docs/runbooks/`
- Capacity target (DEC-026): 500 organizations, 150 concurrent users, 300 open SSE streams within max replicas; the capacity test (spec 22) runs on demand before each scale decision and monthly (DEC-027)
- Recovery (prod): RPO ≤ 15 min (Atlas point-in-time restore), RTO ≤ 4 h; quarterly restore test
- Azure budget alerts per resource group; Atlas billing alerts

## Rollback

`promote.yml` with a previous SHA and `rollback: true` (prod still needs approval), verified with `@smoke`; n2a rolls forward with a revert.
