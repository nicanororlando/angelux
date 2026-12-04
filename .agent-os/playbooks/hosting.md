# Playbook: Hosting & Infrastructure as Code

Read at `/agent-os:init` (Step 4), when building the `infra` component, or when changing hosting, domains, networking, or managed services. Hosting is **decided per project** (ADR); every option must satisfy the same contract from `delivery.md`.

## Contract every hosting option must meet

- The environments of the project's mode (`delivery.md` › Environment modes: `local`, `n2a`, `n1`, `prod`, or no `n1` in solo or lean mode) as **separate, identical stacks** differing only by variables (size, scale, data, access)
- **Same origin:** `https://<app>[n2a|n1].com` (or `https://[n2a.|n1.]<app>.com` with the subdomain layout, `delivery.md`) serves the web app and routes `/api/*` to the API or BFF at the edge (CDN/front door/ingress)
- **TLS** managed by the platform; HSTS; the security header baseline (`security.md`) set at the edge or app
- **Edge-only origin:** the API or BFF accepts traffic only from the edge (private networking, or a shared origin secret header added by the edge and compared in constant time). A shared secret is rotated on a schedule (for example every 90 days) with the current and previous values both accepted during the rotation
- **Non-prod access restriction** at the edge (SSO or IP allowlist) plus the `EDGE_ACCESS_HEADER` bypass for automation and ZAP; `X-Robots-Tag: noindex`
- **Immutable artifacts** from a registry, deployed by SHA; secrets in the platform's secret store, injected at runtime; workload identity / OIDC instead of keys
- OpenTelemetry export to the chosen backend (`observability.md`); logs retained per environment

## Options (pick one per project, or mix per component)

| Option | Web | API / services | Edge & `/api` routing | Secrets | Good for |
|---|---|---|---|---|---|
| **PaaS, scale to zero** (solo default) | Vercel or Cloudflare Pages (free/hobby tiers; check commercial-use terms) | One container on Azure Container Apps (consumption), Google Cloud Run, Fly.io, or Render; min replicas 0 on n2a | Platform rewrite `/api/:path*` → API (`vercel.json`, Cloudflare `_redirects`) | Platform env vars + the API platform's secret store | Solo developers, MVPs, tight budgets |
| **Azure** | Static Web Apps or Storage + Front Door | Container Apps (or App Service) | Azure Front Door rules (`/api/*` → API origin), WAF | Key Vault + managed identity | Microsoft shops, .NET |
| **AWS** | S3 + CloudFront | ECS Fargate or App Runner (Lambda for functions) | CloudFront behaviors (`/api/*` → ALB/App Runner), WAF | Secrets Manager + IAM roles | Broad ecosystem, serverless |
| **Vercel + managed backend** | Vercel | Backend on a container platform (Fly.io, Render, Azure/AWS) | Vercel `rewrites` `/api/:path*` → backend | Vercel env + backend store | Static/JAMstack-first products |
| **Kubernetes (any cloud)** | Nginx/Ingress static or CDN | Deployments + HPA | Ingress paths (`/api` → service), cert-manager | External Secrets → cloud store | Many services, platform team exists |

Record the choice, region(s), and data residency in DEC-xxx and `delivery.md`. The data store and its provider are chosen with `data.md`.

**Solo mode on PaaS** relaxes two contract items, recorded in the hosting ADR: the API may be reachable directly on its platform URL (it still authenticates every non-public request and allows only the app's `Origin`), and the platform's deployment protection replaces an edge restriction for n2a. Platform configuration lives as files in the owning component (`vercel.json`, `fly.toml`, Container Apps or Cloud Run YAML) and changes through PRs; no Terraform until a trigger in `delivery.md` › Later.

## Cost per stage

Estimate in the hosting ADR and `delivery.md`; verify current prices when deciding (they change). Typical shapes:

| Stage | Solo on PaaS | Lean/standard on a cloud |
|---|---|---|
| Building (n2a only, no users) | Web free tier; API scale-to-zero (often within free grants); Neon free tier; observability free tiers → near zero | Container platform minimums, a managed database per environment, edge/WAF base fees → tens of USD per month per environment |
| Go-live (prod with real data) | Paid web plan if the product is commercial; API with min 1 replica; database on a paid tier with PITR → low tens of USD per month | Add n1 (standard), backups, alerts → grows per environment |
| First customers | Scale by the triggers in **Progressive scaling** | Same |

Cost traps to avoid by default:
- **A paid edge product per environment** (for example Azure Front Door Standard has a fixed monthly base fee per profile, before traffic). Use the web platform's rewrites in lower environments; add Front Door/WAF in prod only when an ADR needs it
- **Separate domains per environment** (one domain with subdomains is the default)
- **Always-on compute in n2a** (min replicas 0), **one database server per environment when branches or databases on one server would do** (n2a may share a server with separate databases; prod never shares with lower environments)
- **Unbounded AI usage**: per-tenant token budgets, caching, and cheap models first (`ai.md`)
- **Log ingestion**: sample traces, keep debug logs out of prod, set retention per environment

## Infrastructure as code

- Lean and standard modes (solo mode: platform config files, see above)
- Component **`infra`** (profile `infra-terraform`) at `infra/`, using **Terraform/OpenTofu**; Bicep is acceptable only for Azure-only projects that prefer it (ADR)
- Layout: `modules/` (reusable), `envs/{n2a,n1,prod}/` (no `n1` in solo or lean mode; thin roots: backend config + variables), no copy-paste between envs
- Remote state per environment with locking (Azure Storage, S3 + lock table, or Terraform Cloud); state never in git
- **Plan on PR** (`terraform plan` per env, posted as a summary), in the GitHub Environment `plan-{env}` with a read-only plan identity federated only to that environment; `plan-n1` and `plan-prod` require a reviewer because the plan runs PR code; **apply in the pipeline** for the same environment and with the same approvals as the app deploy (n2a automatic, n1/prod approved), before the app deploy step
- Everything is code: DNS, certificates, edge rules, WAF, registries, databases, secret *containers* (not values), identities, dashboards, alert rules, budgets
- Tags on every resource: `app`, `env`, `component`, `owner`, `cost-center`; a **budget alert** per environment
- Security: `trivy config infra/` (or `checkov`) in the gate; least-privilege identities; private networking for databases; deletion protection and backups (with a tested restore) for prod data stores

## Start small, scale by triggers

- Every environment starts at the **lowest tier that meets the contract** (smallest database tier with autoscaling where offered, minimum replicas 0 on n2a and 1 on prod, free observability tiers). Sizes are variables in `envs/<env>`, so scaling up is a reviewed PR, never a portal change
- `delivery.md` keeps a **Progressive scaling** table (resource · start · trigger · next step) with measurable triggers (sustained CPU or memory, replicas at max, latency SLO burn, quota limits, first paying customer for a second replica)
- The hosting ADR includes a **cost estimate per stage** (building, go-live, first customers, target scale) and names the dominant variable cost (often AI usage)
- **Optional prod backend go-live:** lower environments never hold real data, so until the first real data exists (the owner's own use or the first customer), prod may run only its public or static parts. The prod backend is configured but not deployed; the pipeline (`deploy-solo.yml` or `promote.yml`) skips the backend jobs until the repository variable `PROD_BACKEND_ENABLED` is `true`; the go-live checklist lives in `delivery.md`

## Spec requirements

A spec that needs new infrastructure (a database, queue, bucket, secret, domain) includes an infrastructure parent task before the app tasks (`infra` component, or the platform config files in solo mode), lists new variables/secrets by name in `delivery.md`, and states the rollback (state is additive first; destructive changes need an ADR and a backup).
