# Product Decisions Log

> Override priority: highest. These decisions override conflicting preferences elsewhere.

## 2026-11-27: Product scope: Angelux public website

**ID:** DEC-001 · **Status:** Superseded in part by DEC-009 (the exclusion of internal tools no longer applies) · **Category:** product

### Decision

Build the official public-facing Angelux website: Spanish-first, responsive, premium, communicating Angelux's identity ("Hacemos simple lo complejo." / "Menos complejidad. Más negocio."), its four service lines (Software Development, AI & Intelligent Automation, Business Process Automation, Technology Consulting), its four-step approach (Discover, Analyze, Build, Optimize), illustrative use cases, and its philosophy, and generating inquiries through a contact form. Target market: SMBs, startups, and companies modernizing their operations.

The website must NOT include an internal dashboard, CRM, lead management, sales pipeline, prospecting tools, marketing campaign management, internal AI assistant, business analytics dashboards, or internal operations platform.

### Context

Angelux is an independent technology and automation business without a professional online presence. A credible website is needed to explain the offering, build trust with non-technical decision makers, and open an inbound inquiry channel. This project replicates the planning and the reference implementation recorded in `.github/replicate/project-snapshot.md` under the current Agent OS framework.

### Alternatives Considered

- **Website builder or template (Webflow, Wix, WordPress theme):** pros: faster launch, no-code edits / cons: generic look that undermines the "serious technology company" positioning, limited custom interactions, harder backend integration later
- **Website plus internal tools (CRM, lead management) in one project:** pros: one codebase / cons: large scope increase, delayed launch, mixes public and internal concerns

### Consequences

- Positive: professional presence and inbound channel; the site itself demonstrates engineering quality; ready for i18n and backend integration
- Negative: content changes need a developer until a CMS exists; the contact form delivers no messages until a backend or email service is connected (roadmap Phase 4)

## 2026-11-27: Architecture: static site, single repo

**ID:** DEC-002 · **Status:** Superseded by DEC-010 · **Category:** technical

### Decision

A static site / JAMstack in a single repository with three components: `web` (`apps/web`, React SPA), `automation` (`automation`), and `infra` (`infra`). No backend, database, or authentication. Contact submission goes through `src/services` against the mocked `POST /api/contact` (MSW) and can later be served by a backend at the same origin without changing UI components. Details: `architecture.md`.

### Context

Content-first product, one team, no users or business data of its own; the only dynamic need (contact) has a stable contract.

### Alternatives Considered

- **Layered monolith (web + Java API) now:** pros: real lead delivery from day one / cons: backend, hosting, and operations cost before they're needed
- **Repository root app (as in the reference snapshot):** pros: byte-identical paths / cons: scoped rules would overlap other components; the framework requires component folders

### Consequences

- Positive: fast delivery, cheap hosting, UI decoupled from the data source
- Negative: no real lead delivery until Phase 4 (or an interim email integration)

## 2026-11-27: Stacks, styling, and code organization

**ID:** DEC-003 · **Status:** Accepted, amended by DEC-011 (shadcn/ui replaces Material UI; the gateway and business-svc profiles are activated) · **Category:** technical

### Decision

- `web` uses the `web-react` profile (React 19, Vite 8, TypeScript 7 strict, Tailwind CSS 4, Material UI 9, Vitest 5 + `vitest-axe`, MSW 3, Playwright), with the MUI and MSW optional sections kept and the dev proxy targeting `http://localhost:8080`; `automation` uses `automation-playwright`; `infra` uses `infra-terraform`
- **Styling:** Tailwind is the primary styling system; branded, visual components (cards, buttons, sections, hero) are custom-built; Material UI is used for behavior-heavy components (inputs, Drawer, dialogs, snackbars), themed to the Angelux tokens. One token source (`tokens.ts`) feeds both Tailwind and MUI; CSS layers (`StyledEngineProvider enableCssLayer`) let Tailwind utilities override MUI predictably; don't style one element with both systems; import MUI components individually
- **Organization:** `components/layout`, `components/ui`, `components/sections` (each section folder is a feature slice), `pages`, `hooks`, `data`, `services`, `mocks`, `assets`, `styles`, `lib`, `test`. All user-facing copy lives in typed modules in `src/data`, never in JSX, so a future i18n layer can replace it
- **Testing:** unit and `vitest-axe` tests in jsdom, plus Playwright + axe in real Chromium (desktop and mobile) against the production bundle, because jsdom can't scroll, lay out, or check contrast
- The unused profiles (`java-remote`, `net-services`, `ai-python-langgraph`) are **kept**, not pruned, because a backend or AI component may be added later

### Alternatives Considered

- **Tailwind only:** pros: one styling engine / cons: rebuilding accessible Drawer and form fields by hand
- **MUI only:** pros: one engine / cons: the default Material look fights the premium reference

### Consequences

- Positive: accessible complex components without rebuilding them; full visual control for brand-defining UI; copy ready for translation
- Negative: two styling engines (Tailwind + Emotion) increase bundle size and the risk of conflicts; slower per-commit gate (build + browser)

## 2026-11-27: Delivery and environments

**ID:** DEC-004 · **Status:** Accepted, amended by DEC-021 (three environments: no n1) and DEC-027 (n2a at `n2a.angelux.io`) · **Category:** process

### Decision

Four environments: local (`http://localhost:5173`), n2a (`https://angeluxn2a.io`, automatic on `main`), n1 (`https://angeluxn1.io`, approved promotion), prod (`https://angelux.io`, approved promotion); reviewer nicanororlando. Build once (prebuilt Vercel output published per commit SHA) and promote the same artifact with `deploy.yml` and `promote.yml`. n2a and n1 are protected by Vercel Authentication with a protection-bypass header for automation and ZAP, and are `noindex`. Conventional Commits, one branch per spec, a commit per parent task. Repository: https://github.com/nicanororlando/angelux.git (private, GitHub Code Security). Details: `delivery.md`.

### Alternatives Considered

- **Vercel Git integration (preview per branch, production from `main`):** pros: zero pipeline code / cons: rebuilds per environment, no approval gates or automation between stages, environment changes outside the pipeline

### Consequences

- Positive: every environment runs a verified, identical artifact; approvals and automation gate each promotion
- Negative: more pipeline code; the domains are provisional until bought (DEC-008); protecting custom production domains of the n2a/n1 projects may need a paid Vercel plan (checked in the infra spec)

## 2026-11-27: Security baseline and CI

**ID:** DEC-005 · **Status:** Accepted · **Category:** security

### Decision

Follow `.agent-os/playbooks/security.md`: OWASP Top 10:2025 and ASVS 5.0 L2 as the target; the header baseline (CSP with `style-src 'self'` as the target; `'unsafe-inline'` for styles only through an accepted-risk ADR if a dependency injects `style` element elements) set in `apps/web/vercel.json` and checked by automation `@security` in every environment. CI: gitleaks, osv-scanner (vulnerabilities and licenses, default allowlist), Trivy fs/IaC, CodeQL `security-extended` (`CODEQL_ENABLED=true`), Dependency Review (`GHAS_ENABLED=true`), Dependabot, build provenance, ZAP baseline on n2a. Coverage: 80% floor, 90% on changed lines. No secrets in client code (every `VITE_*` value is public).

### Consequences

- Positive: supply chain, misconfiguration, and header regressions are blocked before deploy
- Negative: slower CI; a few scanners run as containers

## 2026-11-27: Hosting and observability

**ID:** DEC-006 · **Status:** Accepted, extended by DEC-024 (backend hosting on Azure), amended by DEC-021 (no n1 project) · **Category:** technical

### Decision

Host on **Vercel**, one project per environment (`angelux-n2a`, `angelux-n1`, `angelux-prod`), managed as code by `infra` with Terraform (Vercel provider) and state in HCP Terraform (free tier). Region: Vercel's global edge network (functions, if ever added: `iad1`). Observability: Grafana Cloud (free tier) with Faro frontend observability (errors and Core Web Vitals) and synthetic checks, plus Vercel Speed Insights; alerts to nicanororlando@gmail.com. This supersedes the reference snapshot's "Vercel, deployment workflow undecided".

### Alternatives Considered

- **Azure Static Web Apps or AWS S3 + CloudFront:** pros: full edge control, OIDC deploys / cons: more setup for a static marketing site; Vercel fits the JAMstack-first product
- **No IaC (dashboard-managed Vercel):** pros: faster start / cons: environment drift, no reviewable changes

### Consequences

- Positive: CDN, TLS, and previews managed by the platform; reviewable infrastructure
- Negative: Vercel deploys need a `VERCEL_TOKEN` secret (no GitHub OIDC federation for deploys); vendor coupling for headers and protection

## 2026-11-27: Visual reference and content integrity

**ID:** DEC-007 · **Status:** Accepted · **Category:** product

### Decision

Use https://clonify.com/ as the primary visual and UX reference. Adapt its color identity, typography hierarchy, spacing, components, hover states, and motion to Angelux (`design-system.md`: forest green, lime, teal accent, Geist + Geist Mono, `GlowPanel`), but never copy its content, logo, or branding. Label use cases as illustrative examples; never fabricate testimonials, client logos, metrics, or completed projects.

### Consequences

- Positive: premium, coherent visual language from day one; trustworthy messaging
- Negative: fewer social-proof elements until real projects exist

## 2026-11-27: Brand name Angelux

**ID:** DEC-008 · **Status:** Accepted, amended by DEC-027 (one domain: n2a is `n2a.angelux.io`) · **Category:** product

### Decision

The company and website brand is **Angelux** (Angel + *lux*, Latin for "light"); the central message stays "Hacemos simple lo complejo." The reference snapshot's code still reads NOVAIR; the web skeleton rebuilds it as Angelux from the start (copy, `Logo` wordmark, `index.html` metadata, `package.json` name `angelux-web`, contact email placeholder, and the tests that assert them), so no separate rename item exists.

### Context

`novair.com` and `novex.com` were already registered. Angelux carries a personal meaning for the founder (his middle name, Ángel), is easy to pronounce in Spanish and English, and evokes clarity, which fits the "simple, not complex" positioning.

### Consequences

- Positive: a distinctive brand with a meaningful story
- Negative: `angelux.com` is registered, so the planned domains use `.io` (`angelux.io`, `angeluxn2a.io`, `angeluxn1.io`); confirm availability and run a trademark search before the Phase 0 Infrastructure item (n2a needs its domain)

## 2026-11-27: Angelux Business: the private platform

**ID:** DEC-009 · **Status:** Accepted, amended by DEC-016 (module order: notes, tasks, administration, marketing, sales; agents from stage 2) · **Category:** product

### Decision

Angelux becomes one product with two areas on the same application and domain: the **public website** (everyone) and **Angelux Business** (registered users, later registered and subscribed customers). Angelux Business is not a separate app or brand. It grows incrementally into an operations hub (sales, companies, contacts, activities, marketing, metrics, knowledge base, AI agents, automations). Its first phase is the **Sales & Business Dashboard** with clearly labeled mock data persisted locally. This supersedes DEC-001's exclusion of a CRM, dashboards, and internal tools.

Still excluded until explicitly decided: payments, subscriptions, checkout, billing integrations, plans, prices, or usage limits; social or third-party sign-in; real AI agents, RAG, embeddings, and vector databases; services or infrastructure the current phase doesn't need.

### Context

Source: `angelux-business.md` (product brief, part two). Angelux needs to manage its own sales and marketing, and the platform may later be sold to customers.

### Alternatives Considered

- **A separate application and subdomain:** pros: independent deploys / cons: rejected by the brief (same app, same domain, same identity)
- **An off-the-shelf CRM (HubSpot, Pipedrive):** pros: immediate / cons: doesn't become Angelux's product or demonstrate its capability; no path to custom AI agents

### Consequences

- Positive: one identity and account; the platform itself is a portfolio piece; a path to monetization
- Negative: authentication, authorization, and personal data enter the scope (security impact); the public site gets a private, lazy-loaded area

## 2026-11-27: Architecture: one web app with two areas, evolving to gateway + modular business service

**ID:** DEC-010 · **Status:** Accepted, amended by DEC-016 (no mock phase; real backend first), DEC-020 (Entra), DEC-022 (ai-engine activated now), and DEC-024 (Azure) · **Category:** technical

### Decision

- **Now:** `apps/web` holds the public site and the private `/business/*` area (lazy, `RequireAuth`, enabled per environment by `/config.json`). Business UI talks only to repository interfaces implemented over `localStorage`; auth is a simulated `AuthService`. No backend
- **Backend phase:** `apps/gateway` (`java-remote`: Java 21 WebFlux BFF, owns `/api`, no database, Cognito auth flows, HttpOnly cookie sessions) in front of `services/business-svc` (`net-services`: .NET modular monolith with Workspaces, CRM, Sales, Marketing, and Leads modules; MongoDB). Vercel rewrites `/api/*` to the gateway
- **Later:** `services/ai-engine` (`ai-python-langgraph`) through its own ADR (DEC-015)

This supersedes DEC-002. Details: `architecture.md`.

### Context

The brief mandates Java Spring Boot for the gateway, C# for business services, Python for the AI engine, and MongoDB, as a future direction, and forbids building them before they're needed. One team builds everything.

### Alternatives Considered

- **One C# service per domain now (sales-svc, crm-svc, marketing-svc):** pros: matches a microservices end state / cons: three deployables, distributed consistency between tightly coupled data (opportunities ↔ companies ↔ activities) for one team; rejected until there's evidence
- **C# API called directly by the browser (no gateway):** pros: one fewer component / cons: tokens or sessions in a business service, no single edge for auth and future AI routing; the brief asks for a Java gateway
- **Next.js or a separate private SPA:** pros: server rendering / cons: rewrites the Phase 0 stack; the private area doesn't need SEO

### Consequences

- Positive: no backend cost until Phase 5; UI is decoupled from the data source; clear seams for auth, APIs, and AI
- Negative: two languages on the backend (Java and C#) for one team; data entered during the mock phase stays in one browser until the API integration imports it

## 2026-11-27: UI components: shadcn/ui replaces Material UI; React Router; Recharts

**ID:** DEC-011 · **Status:** Accepted · **Category:** technical

### Decision

- **shadcn/ui** (Radix UI primitives, copied into `src/components/shadcn`) replaces Material UI for behavior-heavy components (mobile menu Sheet, Dialog, Select, DropdownMenu, Table, Tabs, Tooltip, Input, Label). *Problem solved:* accessible behavior without a second styling engine; removes Emotion (bundle size, CSS-in-JS CSP needs). shadcn's semantic tokens are added as aliases of existing Angelux values; branded `Button`, `Card`, and `Badge` stay the app's primitives
- **React Router** for the public, auth, and private route areas. *Problem solved:* separated, guardable routes with lazy loading on one domain
- **Recharts** for the Overview charts. *Problem solved:* accessible SVG charts (line, bar) without building chart math
- `cn()` adopts `clsx` + `tailwind-merge` so shadcn's `className` overrides resolve correctly

### Consequences

- Positive: one styling system (Tailwind), smaller bundle, simpler CSP
- Negative: the web skeleton deviates from the reference snapshot for `TextField` and `MobileNav` (MUI) and for `cn`; copied shadcn components are owned code to maintain

## 2026-11-27: Authentication: Amazon Cognito through the gateway; simulated until then

**ID:** DEC-012 · **Status:** Superseded by DEC-020 (Entra External ID, hosted pages, server-side session; no simulated auth) · **Category:** security

### Decision

- **Real auth (backend phase):** Amazon Cognito user pool per environment with email as the username, email + password only (no social or federated providers), email verification by a confirmation code (Cognito `SignUp` → emailed code → `ConfirmSignUp`), sent through Amazon SES. The **gateway** calls Cognito server-side with the app client secret and returns HttpOnly, `Secure`, `SameSite=Lax` cookies (access token 15 min; refresh token cookie scoped to `/api/auth`, renewed with `GetTokensFromRefreshToken`). Sign-in completes only after business-svc bootstrap, which takes the verified email from the ID token sent once by the gateway (`X-Id-Token`); the ID token is never stored in the browser. The browser never sees tokens. CSRF: `SameSite` plus a required custom header on state-changing requests. Rate limits and generic errors on auth routes; Cognito advanced security or lockout settings per the security playbook. Passwords are never handled outside Cognito
- **Mock phase:** a **simulated** `AuthService` with the same interface and flow (register → code → sign-in). It is labeled "Autenticación simulada" in the UI, stores no passwords (not even hashed), shows the verification code on screen instead of emailing it, and runs only where `features.business` is on (local, n2a, n1). It is not security and is never presented as such

### Alternatives Considered

- **Microsoft Entra External ID:** pros: email OTP signup, generous free tier / cons: fits an Azure backend better; we chose AWS
- **Keycloak:** pros: full control / cons: we'd run and patch it
- **Custom auth in the gateway:** pros: no vendor / cons: we'd own password storage and verification (OWASP A07 risk)
- **Tokens in the SPA (Amplify):** pros: simpler gateway / cons: tokens readable by JavaScript (XSS exposure)

### Consequences

- Positive: hardened credential handling, no tokens in the browser, the same UX in both phases
- Negative: Angelux Business can't go to prod before the backend phase; Cognito has no official local emulator, so local development uses a dedicated `angelux-dev` user pool (synthetic users only)

## 2026-11-27: Tenancy, roles, and entitlements

**ID:** DEC-013 · **Status:** Accepted, amended by DEC-019 ("workspace" is renamed "organization", `organizationId`; templates per organization) and DEC-026 (area-scoped permissions) · **Category:** technical

### Decision

Multi-tenant-ready from the first record: every business record carries `workspaceId`. Users join workspaces through **memberships** with a role (`OWNER`, `ADMIN`, `MEMBER`, `VIEWER`: `UPPER_SNAKE_CASE` like every enum on the wire, per `api-conventions.md`). Authorization goes through one `can(user, action, resource)` function (web) and policies (business-svc) mapping roles to permissions, so finer permissions can be added later. Each workspace has an **entitlements** object (feature flags and limits), all unrestricted today, read through `hasEntitlement()`. A future billing provider only updates entitlements. No plans, prices, or limits are assumed. The first workspace is Angelux; a newly registered user gets a personal workspace until invitations exist.

### Alternatives Considered

- **Single-tenant (Angelux only):** pros: simpler now / cons: retrofitting tenancy into every collection, query, and test later is expensive and risky (BOLA)

### Consequences

- Positive: customers and subscriptions can be added without rebuilding auth or data
- Negative: every repository, query, and test carries `workspaceId` from day one

## 2026-11-27: Backend hosting on AWS

**ID:** DEC-014 · **Status:** Superseded by DEC-024 (backend hosting on Azure) · **Category:** technical

### Decision

From the backend phase: AWS hosts gateway and business-svc on **ECS Fargate** (one cluster per environment, private subnets, an ALB that accepts only Vercel-rewritten traffic carrying an origin-verify header), with **Cognito**, **SES**, **Secrets Manager**, and CloudWatch. **MongoDB Atlas** on AWS in the same region (private endpoint or peering). All of it is Terraform in `infra` (`hashicorp/aws`, `mongodb/mongodbatlas`) with HCP Terraform dynamic credentials. The region is proposed as `us-east-1` and confirmed in the backend-infra spec against where the customers are. The web stays on Vercel (DEC-006).

### Alternatives Considered

- **Azure Container Apps + Entra External ID:** pros: strong .NET story / cons: a second cloud for Cognito-style auth; AWS keeps auth, email, and compute together
- **Fly.io or Render:** pros: simplest / cons: less control over networking, secrets, and IAM

### Consequences

- Positive: one cloud for the backend, least-privilege IAM, private networking for data
- Negative: AWS cost (NAT, ALB, Fargate) from the backend phase; more infrastructure to review

## 2026-11-27: AI and knowledge direction (future)

**ID:** DEC-015 · **Status:** Superseded by DEC-022 (agents accepted and built from stage 2) · **Category:** technical

### Decision

- A separate `services/ai-engine` (Python, FastAPI, LangChain/LangGraph; profile `ai-python-langgraph`) will host agents, reached through the gateway, using business data only through business-svc APIs as tools (with the user's identity and permissions)
- The design keeps distinct: system instructions, RAG retrieval (document fragments, never instructions), conversation memory, business memory, and structured business data (APIs and tools, never RAG documents)
- **Open for its ADR:** model hosting (Ollama for local development; a provider for deployed environments), the vector store (the profile's pgvector vs ChromaDB from the brief), the data classes allowed per provider, budgets, and evals as a gate (`.agent-os/playbooks/ai.md`)
- Agent actions that change data follow a draft-then-confirm pattern (observed in the clonify.com reference: actions stay as drafts until the user confirms)

### Consequences

- Positive: Phase 1 code (navigation, entitlements, repositories) leaves room for agents without implementing them
- Negative: none now; the ADR must be written before any AI work starts

## 2026-11-29: Module order and end-to-end construction

**ID:** DEC-016 · **Status:** Accepted · **Category:** product

### Decision

Source: the owner's plan "Plan en español" (2026-11-29). Angelux Business is built in stages, one module at a time and **end to end** (UI + API + tests on the real backend). There's no mock-data or simulated-auth phase. Order: technical base (+ public site) → notes & ideas with the Ideas agent (voice, live maps) → tasks → administration → leader + Administration agent → marketing → sales → channels → commercial readiness → launch. This replaces the earlier "Sales & Business Dashboard first with mock data".

### Consequences

- Positive: nothing is built twice; the owner uses notes and tasks from the start; agents are proven early on low-risk data
- Negative: the backend and Azure platform come before any private screen; AI cost starts in stage 2 (bounded by the budget in `security.md`)

## 2026-11-29: Argentina, pesos and dollars, blue rate

**ID:** DEC-017 · **Status:** Accepted · **Category:** product

### Decision

The first market is Argentina:
- **Currencies:** ARS and USD; every amount keeps its original currency.
- **Conversion:** to pesos at the **blue dollar average** ((buy + sell) / 2). Each invoice and expense stores the day's rate when registered. Rates are fetched once a day from a public API (chosen in spec 16); if the fetch fails, the last stored rate is used.
- **Locale:** time zone `America/Argentina/Buenos_Aires`; tax id CUIT/CUIL and VAT status on contacts.
- **Invoices:** an internal management register (the official invoice is issued elsewhere and attached); ARCA electronic invoicing is a later roadmap item.

This supersedes the EUR/`Europe/Madrid` defaults.

## 2026-11-29: Languages and dark mode

**ID:** DEC-018 · **Status:** Accepted · **Category:** product

### Decision

- **Languages:** Spanish (es-AR, voseo) by default and English, for the public site and Angelux Business, with a language switcher next to the theme toggle. The public site uses `/` and `/en/` with `hreflang`; the app stores the user's choice. Agents answer in the user's language.
- **Dark mode:** in both areas, following the system preference until the user chooses; dark tokens with AA contrast tests.
- **Code language:** code, identifiers, data models, API fields, and enums are always in English.
- **No i18n library:** typed dictionaries per locale with key-parity tests.

## 2026-11-29: Configurable CRM by business template

**ID:** DEC-019 · **Status:** Accepted · **Category:** product

### Decision

**Onboarding:** a form, or a conversation with the agent once it exists, builds an **organization profile**: industry, B2B/B2C, products and/or services, has suppliers, team size.

**Templates:** a **template** maps the profile to a configuration stored on the organization:
- enabled modules and sections
- contact kinds (`CLIENT SUPPLIER PROSPECT`)
- pipeline stages
- custom fields (typed definitions, validated server-side)

The agent may **propose** a configuration; the user confirms. Settings allows later changes.

**Data model:**
- One `Contact` entity (company or person, with kinds, CUIT, VAT status, and contact persons) serves Administration, Marketing, and Sales.
- "Workspace" is renamed **organization** (`organizationId`).
- Roles: `OWNER ADMIN MEMBER VIEWER`.

### Consequences

- Positive: one product fits different businesses without code changes; the same structure later lets agents configure the app
- Negative: custom fields and stages make validation, filters, and metrics generic (built once in specs 06, 09, 16)

## 2026-11-29: Authentication with Entra External ID; invite-only sign-up

**ID:** DEC-020 · **Status:** Accepted · **Category:** security

### Decision

**Identity:** Microsoft Entra External ID with **Angelux-branded hosted pages**, with sign-up by email + password + emailed verification code, and MFA by email code enabled for all accounts while invite-only.

**Gateway session (Spring Security OAuth2 Client):**
- OIDC authorization-code flow + PKCE as a confidential client
- tokens kept server-side in a **Spring Session stored in MongoDB** (database `gateway`, technical data only: an accepted deviation from "the BFF owns no data", because Entra tokens are too large for cookies and Redis would add infrastructure)
- the browser holds only an HttpOnly `__Host-` session cookie

**Access:** **invite-only sign-up** (`Signup__AllowedEmails`) until stage 9; a non-invited user gets no organization and sees "pendiente de aprobación". There's no simulated auth outside tests and `dev:mock`.

Supersedes DEC-012 (Cognito).

### Alternatives Considered

- **Own screens with the Entra native authentication API:** pros: full UI control / cons: more custom security code, and server-side use needs verification
- **Cognito:** dropped with AWS

## 2026-11-29: Three environments

**ID:** DEC-021 · **Status:** Accepted, amended by DEC-027 (prod backend created at the go-live) · **Category:** process

### Decision

local, **n2a** (pruebas: automatic on `main`, protected, noindex), and **prod** (approved promotion of the same artifacts). n1 is removed: performance tests and full evals run nightly on n2a. Reviewer: nicanororlando.

2026-12-02: the owner confirmed no n1 for now; revisit when pilot customers start (Stage 10).

## 2026-11-29: AI agents: leader, subagents, providers, data

**ID:** DEC-022 · **Status:** Accepted, amended by DEC-026 (mid-price leader with escalation, prompt caching, global AI cap) · **Category:** technical

### Decision

**Component:** `services/ai-engine` (Python, FastAPI, LangChain/LangGraph, profile `ai-python-langgraph`) is activated now.

**Team:**
- a **leader** agent (powerful model) that routes, reviews, and answers
- **subagents** (cheaper models) with closed tool lists: Ideas (stage 2), Administration (5), Marketing (6), Sales (7); WhatsApp, Gmail, and Analysis later

**Models:** through a provider-agnostic gateway (`provider:model` ids from configuration), with Azure AI Foundry as the initial provider and Ollama locally. The model per agent tier is chosen in spec 12 by comparing current prices, and each model's data terms are recorded here.

**Storage:**
- Vectors: **MongoDB Atlas Vector Search**
- Agent state: LangGraph MongoDB checkpointer (database `ai`)
- No PostgreSQL (a deviation from the profile)

**Safety:** rules, limits (USD 50/month per organization), confirmations, isolation, and the action log are in `security.md` › Agents.

**Voice:** browser speech recognition first; an AI speech service later.

Supersedes DEC-015.

## 2026-11-29: AI-assisted testing

**ID:** DEC-023 · **Status:** Accepted · **Category:** process

### Decision

**Gate:** deterministic Playwright suites stay the deployment gate.

**AI assistance:**
- **Playwright Test Agents** (planner, generator, healer) write and maintain those suites
- a nightly **exploratory AI run** on n2a (`ai-explore.yml`) files GitHub issues and never blocks a deploy
- AI testing uses only the n2a automation identities

## 2026-11-29: Backend hosting on Azure

**ID:** DEC-024 · **Status:** Accepted · **Category:** technical

### Decision

**Compute:** **Azure Container Apps** run gateway (external ingress, reached through Vercel), business-svc, and ai-engine (internal ingress), with images in **Azure Container Registry**.

**Azure services:** Key Vault (secrets, managed identities), Blob Storage (receipts), Log Analytics, AI Foundry, Entra External ID.

**Database:** MongoDB Atlas on Azure in the same region.

**Region and access:** the region is decided in spec 08 (Brazil South is closest to Argentina; East US 2 has broader model availability). Terraform uses `azurerm`, with GitHub and HCP access through OIDC.

Supersedes DEC-014 (AWS); the web stays on Vercel.

## 2026-11-29: Internal mode: consent-based support access

**ID:** DEC-025 · **Status:** Accepted · **Category:** security

### Decision

**Staff identity:** Angelux staff get platform roles (`Platform.Support`, `Platform.Admin`) as Entra app roles assigned only through infra; never from the app, never to automation identities in prod.

**Consent:** staff enter a client organization only while its `OWNER` has an active **support grant** (READ or READ_WRITE, 1-72 h, revocable). No break-glass access.

**Act as:** a support session (step-up sign-in, reason, 60 minutes max) acts as a chosen role limited by the grant scope. Deletions, members and roles, configuration, financial postings, exports, and agents are always blocked; passwords and MFA stay in Entra. Writes are attributed to "Soporte Angelux".

**Console:** `/interno` lists organizations, switches agents and modules, suspends organizations, shows system health, and keeps an internal, append-only support access log. The owner chose **not** to show that log to clients; the grant itself (status, expiry, revoke) is always visible to them, and every prod support session notifies the Angelux owner.

### Alternatives Considered

- Staff always able to enter (no consent): rejected; it breaks the data-separation promise
- Break-glass emergency access: deferred; revisit with the commercial terms (Stage 9)
- Showing the support log to clients: possible later as a setting; recommended before selling

### Consequences

- Every organization-scoped endpoint declares its support access (default deny), checked by an architecture test
- The terms and privacy policy (Stage 9) must describe support access

## 2026-11-29: Growth readiness: permissions per area, module contract, scale guardrails

**ID:** DEC-026 · **Status:** Accepted, amended by DEC-027 (start small, scale by triggers; capacity test on demand) · **Category:** technical

### Decision

Angelux will keep adding modules (for example people and hiring) and is sized for 100-500 organizations:

- **Permissions per area:** `{area}:read|write|delete` (notes, tasks, contacts, finance, marketing, sales, inbox, and each new module's area) with role defaults (`MEMBER` and `VIEWER` get no finance by default) and per-organization overrides for `MEMBER` and `VIEWER`. Replaces the generic `record:*` actions
- **Module contract:** every business module declares its permission area, its lifecycle (export, purge, retention), its support access per endpoint (DEC-025), and its navigation entry; it reacts to other modules through domain events in the outbox; its web routes are a lazy chunk within a bundle budget; its subagent, if any, is offered only when the module is enabled and the user can read its area
- **Scale guardrails:** Container Apps scale rules sized for SSE, 2 gateway replicas in prod, one change stream per instance, rate limits shared across replicas plus a per-organization quota, quantized vectors, and the app in Brazil South when available
- **AI cost:** a mid-price leader that escalates to a strong model only when needed, prompt caching, and a global monthly cap besides the per-organization budget
- **Resilience and audit:** Atlas point-in-time restore (RPO ≤ 15 min, RTO ≤ 4 h), audit records copied to immutable storage for 2 years, and the origin token rotated every 90 days
- **Capacity test:** a nightly k6 run on n2a with 500 synthetic organizations

### Context

Estimate for 500 organizations (about 1,500 users, 150 concurrent at peak): 10-30 API requests per second, a few GB of data per year, and 100-300 open SSE connections, all within 1-3 replicas. AI is the main cost: roughly USD 2,000-9,000 per month with a strong leader, while the per-organization cap alone would allow USD 25,000.

### Consequences

- Positive: new modules plug in without touching the others; finance and future sensitive data (salaries, CVs) aren't visible to every member
- Negative: more contract code per module and a larger permissions fixture; the strong leader the owner proposed becomes an escalation tier, not the default

## 2026-11-29: Lean start: progressive scaling, one domain, prod backend at go-live

**ID:** DEC-027 · **Status:** Accepted · **Category:** operations

### Decision

- **One domain:** only `angelux.io` is bought; n2a is `n2a.angelux.io` (DNS `CNAME` to Vercel). Separate Vercel projects, Entra tenants, Azure resource groups, Key Vaults, and Atlas projects per environment stay as before
- **Prod backend at go-live:** until real data starts (the owner's own business use or the first pilot, whichever comes first; n2a never holds real data), prod is the public site on Vercel only, with `features.business`, `features.contactForm`, and `features.agents` off (the contact section shows the channels only). The Azure, Atlas, and Entra prod resources are created at the go-live with the checklist in `delivery.md`; until then `envs/prod` is plan-only and `promote.yml` promotes the web only
- **Progressive scaling:** prod starts with Atlas M10 (compute and storage autoscaling up to M30) and 1-3 replicas per app; n2a uses Atlas Flex. Each step up (gateway minimum 2 replicas, higher tiers, paid observability) follows the triggers in `delivery.md` through a `{env}.auto.tfvars` PR
- **Capacity test:** on demand before each scale decision and monthly, not nightly (n2a is raised to M10 for the run if Flex throttles)

### Context

The owner wants the lowest cost until there are clients. Estimated savings: about USD 100-150 per month until the go-live, and about USD 50 per year in domains.

### Consequences

- Positive: the fixed cost while building is about USD 70-130 per month (Vercel Pro, n2a NAT and Flex, little compute, own AI use)
- Negative: n2a and prod share the parent domain, so cookies are host-only, origins are checked exactly per environment, and n2a never trusts or is trusted by prod (`security.md` §1); the go-live is a planned step (about one day) before the first real data

## 2026-11-30: Agents as data, MCP for integrations, levels of user-created agents

**ID:** DEC-028 · **Status:** Accepted · **Category:** technical

### Decision

- **Agents as data:** every subagent is a validated, versioned definition (prompt, model tier, closed tool list, limits, required modules and permission area) run by one generic runner. Built-in definitions are files reviewed in PRs; a MongoDB store is added when custom agents arrive. The leader routes on the definitions' descriptions, and switches to hierarchical routing or agent retrieval when the number of agents makes flat routing fail its evals
- **One tool gateway:** internal tools (business-svc) and external tools (MCP) go through the same catalog and the same rules: classes, identity injection, limits, confirmation, action log. Security lives in the gateway, never in prompts
- **MCP as the integration standard** (specification 2026-07-28): Angelux is the MCP client; integrations (WhatsApp, Gmail, Drive, Calendar, ...) are catalog-approved MCP servers with pinned versions and tool descriptions, connected per organization with OAuth (Stage 8 onward)
- **User-created agents, in levels:**
  1. Custom agents: name, instructions, tools from the catalog the user can use, model tier, knowledge sources, and a "Probar" sandbox
  2. Catalog integrations connected by the organization's admin
  3. (Later, ADR) Arbitrary MCP servers
  4. (Later, ADR) A visual multi-agent workflow builder

  Levels 1-2 are candidates for the paid plans (Stage 9); roadmap items are added when approved

### Context

The owner wants to keep adding agents and tools, and possibly let users build their own. With agents in code, every agent needs a deploy and the security rules are easy to bypass; as data behind one gateway, adding agents is configuration, and a user-defined agent can never do more than its user.

### Consequences

- Positive: new built-in agents are a definition, a prompt, and evals; user-created agents reuse the same runner and rules
- Negative: the registry and the gateway carry more upfront design in spec 12; MCP servers need a review process and an egress allowlist

## 2026-11-30: Agent skills per user and organization; never-allowed capabilities

**ID:** DEC-029 · **Status:** Accepted, amended by DEC-030 (structured skills, guided creation, user context) · **Category:** security

### Decision

- **Skills, not edited agents:** users customize agents with **skills** (text-only guidance loaded on demand), never by editing the agent definitions, which stay code-reviewed files (DEC-028)
- **Scopes:** personal skills (owner only) and organization skills (`OWNER`/`ADMIN`, new action `agents:configure`, audited)
- **Real time with history:** changes apply from the next message, with versions, restore, and a "Probar" thread limited to read and draft tools. The agent may propose a personal skill as a disabled draft
- **Layering:** platform rules > agent definition > organization skills > personal skills > the message. Tools, classes, confirmations, limits, and identity are enforced in code, so no skill can change them
- **Never-allowed capabilities** for every agent at every level (including future user-created agents): executing code or touching files, direct database access, changing code/CI/infrastructure, changing agents or other users' skills, managing members, permissions, configuration, billing, or support grants, reading secrets, reaching other organizations or arbitrary hosts. Each is enforced by the absence of tools plus infrastructure permissions, and checked by tests and evals (`security.md` §5)

### Context

The owner wants each user to adapt agents to how they work, in real time, without affecting others, and asked for explicit limits so agents can't modify code or reach the database.

### Consequences

- Positive: personalization without new code or risk to other users; one explicit list of what no agent may ever do
- Negative: more prompt assembly logic and eval cases; skill quality depends on users (mitigated by "Probar" and versions)

## 2026-11-30: Personal onboarding, user context, and guided skills

**ID:** DEC-030 · **Status:** Accepted · **Category:** product

### Decision

- **Personal onboarding:** every member gets a short adaptive interview ("Conozcámonos": chat, voice, or form) that builds a private **user context** and drafts their first skills; everything is applied with one confirmation on a summary screen (checked by default)
- **User context and memory:** profile, preferences, glossary, limits, and learned facts, always available to the agents; the agent adds facts with `remember` (visible and undoable) only from the user's own messages
- **Skills in the Agent Skills format** (name, description, body sections, references), text only: no scripts or `allowed-tools`. Created through a guided form, a template gallery, or an agent interview that fills the form live, with a quality meter, "Probar", versions, and `SKILL.md` export and import
- Amends DEC-029 (skills now have structured content and three creation paths)

### Context

The owner wants the app to get to know each user and add skills and context automatically, and wants skill creation to be easy rather than plain text.

### Consequences

- Positive: agents fit each user from day one; skills are portable and easy to write
- Negative: more personal data to protect (private context, retention, export and deletion); memory needs evals against poisoning

## 2026-12-01: The agent opens, reviews, and merges spec PRs that need no developer decision

**ID:** DEC-031 · **Status:** Superseded by DEC-034 · **Category:** process

### Decision

When a spec's last parent task is pushed, the agent opens its PR, waits for CI and the automatic Copilot code review (repository ruleset, set up with branch protection in spec 05), runs `/code-review`, and fixes what they find. It may then merge the PR into `main` (merge commit) when every CI check is green, every task in the spec's `tasks.md` is checked, `/code-review` found no important findings, and nothing in the PR or spec is left for the developer (public-facing copy, security, money, personal data, open questions, instruction changes). Everything else is still merged by the developer. The agent never approves PRs, bypasses checks or protection, deletes branches, or promotes to prod: `promote.yml` keeps the developer's approval. Rule: root `CLAUDE.md` › Project rules.

### Context

Several specs now run in parallel sessions, and waiting for a manual merge of routine PRs (tooling, tests, infrastructure code) slows the path to n2a. Merging to `main` reaches n2a only; prod stays behind an approval.

### Consequences

- Positive: routine specs land without waiting for the developer
- Negative: GitHub can't record an approval (the agent acts with the developer's account), so the `/code-review` result in the PR is the review record; `main` must be protected (delivery pipeline spec) so a merge can't skip the checks

## 2026-12-02: WhatsApp channel

**ID:** DEC-032 · **Status:** Accepted · **Category:** technical

### Decision

- Stage 8 opens with WhatsApp (spec 25). business-svc talks to the **WhatsApp Cloud API** directly through a `Conversations` module with a channel adapter, instead of an MCP server, because the channel receives webhooks and must work without a signed-in user. Agents reach it only through catalog tools
- The WhatsApp subagent reads and drafts; sending is always the owner's click
- Sent replies are stored as **examples** (masked, per organization, deletable) for few-shot drafting and as eval dataset candidates; no fine-tuning
- Amends DEC-028: "integrations are MCP servers" applies to agent integrations; channels with inbound traffic are business-svc modules

### Alternatives Considered

- An MCP WhatsApp server: no inbound webhooks, an extra hop
- A BSP such as Twilio: cost per message, another vendor

### Context

The owner wants prospects who write on WhatsApp answered from Angelux and an agent that learns his way of replying.

### Consequences

- Positive: one inbox in the app; the agent improves from real, owner-approved replies
- Negative: a Meta dependency and its developer actions; clients' messages are personal data to protect (retention, privacy notice)

## 2026-12-02: Automatic replies with approved templates and meeting booking

**ID:** DEC-033 · **Status:** Accepted · **Category:** product

### Decision

- An agent may send an external message **without per-message confirmation** only when all of these hold:
  - the text is a template the owner approved by saving it (versioned, sanitized variables only)
  - a deterministic rule in business-svc triggers it
  - it is sent once per conversation, inside the channel's service window, under a daily cap and a kill switch
- Transactional confirmations of actions the client took (booking, rescheduling, cancelling) follow the same rule
- No LLM-generated text is sent without a click
- The first rule (spec 26): about 60 s after a WhatsApp message matching the website's prefilled text, the invitation with a booking link
- Meetings are booked on a public page through a per-conversation token:
  - availability is the Angelux weekly hours minus Google free/busy
  - events with Meet are created through the Google Calendar API from business-svc with an OAuth connection (minimum scopes, tokens in a dedicated Key Vault)
- Amends `security.md` §5 (`EXTERNAL`) and the mission's confirmation sentence

### Alternatives Considered

- **Per-message confirmation:** misses "answer within a minute" when the owner is busy
- **LLM-written auto-replies:** injection and tone risk, and no user identity to run under
- **Calendly or Cal.com:** another vendor and brand, availability outside Angelux, cost
- **The Google Calendar MCP server:** agent-oriented, while the page is anonymous and deterministic

### Context

The owner wants prospects from the contact form answered automatically on WhatsApp and able to book a Google Meet in his free time, kept in sync with his Google Calendar.

### Consequences

- Positive: prospects get an answer within a minute at any hour; the owner controls the text and the switch; his calendar stays the source of busy time
- Negative: Google verification is needed before other organizations connect calendars (Stage 9); a public endpoint that writes to the owner's calendar needs strong abuse limits

## 2026-12-04: Auto-merge for ordinary PRs, owner approval for sensitive ones

**ID:** DEC-034 · **Status:** Accepted · **Category:** process · **Supersedes:** DEC-031

### Decision

Every change reaches `main` through a PR. Ordinary PRs (features, docs, tests, refactors) merge by themselves with auto-merge once every gate, the security jobs, and `pr-policy` pass. Sensitive PRs (fixes and reverts, security work, CI, `.claude/` and `CLAUDE.md`, infrastructure, migrations, auth, the security doc, the automation guards) wait until the owner adds the `owner-approved` label; a new commit removes it. Agents never approve, merge directly, use `--admin`, or add the label: the Agent OS guard hook and the project settings block it locally, and the required `pr-policy` check blocks it on GitHub. Details: `.agent-os/playbooks/delivery.md` › Merge policy.

Until `pr-policy.yml` exists and is a required check (Stage 0 roadmap item), agents open PRs without auto-merge and the owner merges them.

### Alternatives Considered

- Keep DEC-031 (the agent merges routine spec PRs itself): it relies on the agent judging what is routine, acts with the owner's account, and leaves no GitHub-enforced gate for sensitive changes

### Context

Agent OS 2.3.0 moved merging out of the agent's hands: a required check decides, and only the owner can release sensitive changes. The owner adopted it for all projects on 2026-12-04.

### Consequences

- Positive: routine PRs still land without waiting; fixes and sensitive changes always get the owner's review, enforced by GitHub rather than by the agent's judgment
- Negative: needs `pr-policy.yml`, auto-merge enabled, the `PR_OWNER_LOGIN` variable, and `pr-policy` in the required checks; until then the owner merges every PR
