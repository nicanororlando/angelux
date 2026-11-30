# Technical Spec: Azure Platform

Security: `security.md` §1-2. Variables: `delivery.md`.

## Terraform

- **Providers:** `azurerm`, `azuread` (app registrations), `azapi` (gaps such as External ID tenant settings where available), `mongodb/mongodbatlas`, `vercel/vercel`, pinned; check the Registry docs.
- **Access:** HCP dynamic credentials to Azure (OIDC federated identity per workspace); GitHub deploy jobs use `azure/login` with OIDC (`AZURE_CLIENT_ID/TENANT_ID/SUBSCRIPTION_ID`).
- **Modules:**
  - `azure-foundation`: resource group `rg-angelux-{env}`, Log Analytics; VNet with subnets for the Container Apps environment (workload-profiles, consumption) and private endpoints; a NAT gateway with a static public IP (Atlas allowlist on n2a); ACR (in n2a, pull access granted to prod identities); Key Vault (RBAC, firewall: VNet + pipeline); Storage account + private container `files` (CORS for the web origins, PUT only, needed by spec 17 direct uploads); an `audit` Storage container with a time-based immutability policy (2 years) fed by a Log Analytics data export of records with category `audit` (business-svc, gateway, ai-engine); a consumption budget with email alerts
  - `container-app` (generic, reused for gateway, business-svc, and ai-engine in 12): image by digest, a user-assigned managed identity (AcrPull, Key Vault Secrets User on its own secrets, for business-svc only: Storage Blob Data Contributor on the `files` container and Storage Blob Delegator on the storage account, needed for user delegation SAS in spec 17), ingress `external` (gateway) or `internal`, secrets as Key Vault references, env vars, probes (gateway: the Actuator management port; others: `/api/health`), min/max replicas as variables per app (prod: 1-3 at the start, gateway 2-4 from the first paying client; n2a 0-2; DEC-027), an HTTP scale rule with `concurrentRequests` per app (gateway and ai-engine 150, business-svc 50; long-lived SSE connections count as concurrent requests, so the low default would scale to max), revision mode single
  - `entra-external-id`:
    - app registrations: `angelux-web-bff` (confidential client, redirect `https://{domain}/api/auth/callback` + `http://localhost:8080/api/auth/callback` for dev, secret → Key Vault); `angelux-api` (app id URI, scope `Business.Access`, app roles `Inquiries.Write` and `Ingest.Write`, the `email` optional claim on access tokens)
    - grants: `web-bff` → `Business.Access`; the `Inquiries.Write` app role assigned to `web-bff` (spec 11)
    - `angelux-business-worker` (client credentials for business-svc → ai-engine ingestion in spec 14; a federated credential trusting the business-svc managed identity where supported, else a secret in Key Vault) with the `Ingest.Write` app role
    - **Manual, documented in `infra/docs/entra-external-id.md`** (if the providers can't do it): the tenant per env (`angelux-dev` and `angelux-n2a` now; `angelux-prod` at the go-live, DEC-027); the user flow "email with password" with email verification; company branding (logo, colors from `design-system.md`, es/en); MFA by email OTP for all users except the group `automation-identities`
  - `atlas`: a project per env, a cluster on Azure in the same region; users `business`, `gateway`, `ai` (`readWrite` on their own database only); backups on (prod: continuous cloud backup with point-in-time restore; RPO ≤ 15 min, RTO ≤ 4 h, recorded in `delivery.md`); prod tier M10 with compute and storage autoscaling up to M30 (DEC-027; triggers in `delivery.md`); prod deletion protection. Networking: prod = Private Endpoint (dedicated tier); n2a = Flex with the NAT IP allowlist (DEC-027)
  - `secrets`: Key Vault secrets `entra-client-secret`, `mongodb-business-uri`, `mongodb-gateway-uri`, `mongodb-ai-uri`, `origin-verify-token` (`random_password` rotated every 90 days with `time_rotating`; the old value stays as `origin-verify-token-previous` until the next deploy completes, so the gateway accepts both), `turnstile-secret` (out-of-band, never read by Terraform)
- **Two-phase first rollout:** `deploy_apps` (default true; false on the first apply per env) gates the container apps so ACR exists before the first image push.

## Edge

- `apps/web/middleware.ts` (Vercel Routing Middleware) rewrites `/api/:path*` to the gateway FQDN, adding `X-Origin-Verify` from the Vercel env (set by the `vercel` provider); the header never reaches the client.
- API bodies ≤ 1 MB; files go straight to Blob Storage (spec 17).
- **Streaming check:** verify that SSE responses stream through the middleware (spec 12 and 13 depend on it); if not, record the fallback (see open questions).

## Pipeline

- **`deploy.yml`:**
  - per backend: gate → `docker build` (`GIT_SHA`) → `trivy image` (HIGH/CRITICAL fail) → push to ACR via OIDC → SBOM + provenance
  - then infra apply (n2a) → `az containerapp update --image {acr}/angelux/{app}@{digest}` for business-svc, then gateway → wait healthy → web deploy → automation with `EXPECTED_VERSION`
- **`promote.yml`:** the same for prod, but the backend jobs run only when the repository variable `PROD_BACKEND_ENABLED` is `true` (set at the go-live, DEC-027); before that it promotes the web only. Rollback redeploys the given SHA's digests.

## Automation

- Enable the `api` project and `api/health.spec.ts` (`@smoke @readonly`).
- `setup/auth.setup.ts`: signs in through the Entra hosted pages with the test identity (no MFA, group `automation-identities`) and saves `storageState`.
- `security/edge.spec.ts`: the gateway FQDN without the header → `403`; the business-svc FQDN isn't resolvable or reachable.
- Identities: `infra/scripts/create-automation-users` (Graph API: create users in the tenant, add them to the group, then `grant-membership` via a one-off Container Apps job in n2a).

## Open questions (task 1)

1. **Region:** Brazil South (closest to Argentina; check AI Foundry model and Atlas availability) or East US 2 (broadest models). **Recommended (DEC-026):** the app (Container Apps, Atlas, Storage) in Brazil South (about 30-40 ms from Buenos Aires vs 130-150 ms to East US 2, on every API call); AI models may use another region or a Data Zone/Global deployment when Brazil South lacks them, since model time dominates agent latency. It also decides the international data-transfer review (`security.md` §3).
2. **Atlas n2a:** decided: Flex with the NAT IP allowlist (DEC-027).
3. **Entra External ID via Terraform:** confirm which tenant settings, user flows, branding, and MFA options providers support today; the rest becomes documented manual steps.
4. **SSE through Vercel middleware:** if streaming isn't supported, use a `realtime` route on the same domain via `vercel.json` rewrites (if they stream) or a ticket-based subdomain (short-lived single-use ticket from `/api/auth/realtime-ticket`).
5. **Monthly cost estimate** per env, for the start and for each step in `delivery.md` › Progressive scaling (Container Apps, NAT, Atlas, Storage, Key Vault, Log Analytics), approved before the first apply.

## Instruction impact

- **Before:** update DEC-024 with the region and the answers.
- **After:** `infra.overview` (modules, OIDC, manual Entra steps), `delivery.md` (resources, costs, hostnames), `copilot-instructions.md` environments, runbooks (API availability, revision failures), the roadmap.
