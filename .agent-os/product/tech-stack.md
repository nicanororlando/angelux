# Technical Stack

## web (`web-react`) at `apps/web`

- TypeScript (strict), React 19, Vite 8, React Router, Tailwind CSS 4 (tokens in `tokens.ts` ↔ `theme.css`, light + dark), shadcn/ui (Radix), lucide-react, Recharts, React Flow (`@xyflow/react`) for canvas and maps
- TanStack Query (server state), react-hook-form + zod (forms), `@dnd-kit/core` (boards), Web Speech API (voice input, text fallback)
- i18n without a library: typed dictionaries `src/data/{es,en}` with key parity tests; `Intl` for numbers, currency, dates
- Vitest + Testing Library + `vitest-axe`, Playwright + axe; MSW for `dev:mock` and tests; coverage ≥ 80%
- oxlint, Prettier; Vercel (prebuilt), `vercel.json` headers, Routing Middleware for `/api`
- Installed (spec 01, 2026-11-30): React 19.3, React Router 8.5, Vite 8.4, TypeScript 7.0, Tailwind CSS 4.3, `radix-ui` 1.8 (shadcn CLI 4.23, style `radix-nova`), lucide-react 1.84, tailwind-merge 3.7, web-vitals 6.2; Vitest 5.1, Testing Library 16, vitest-axe 0.1, MSW 3.0, Playwright 1.65, `@axe-core/playwright` 4.14, oxlint 1.96, Prettier 3.10. CI runs Node 24

## gateway (`java-remote`) at `apps/gateway`

Java 21, Spring Boot WebFlux; Spring Security OAuth2 Client (Entra External ID, OIDC code flow + PKCE, confidential client), Spring Session with MongoDB (database `gateway`); `WebClient` + Resilience4j to business-svc and ai-engine; SSE passthrough; Checkstyle, PMD, SpotBugs, JaCoCo; OpenTelemetry.

## business-svc (`net-services`) at `services/business-svc`

Current .NET LTS, minimal APIs, modular monolith (`Modules/{Organizations,Inbox,Notes,Tasks,Contacts,Finance,Marketing,Sales}`), MongoDB (replica set; transactions), Azure Blob Storage (receipts, via managed identity), background jobs (`BackgroundService`: daily exchange rate), FluentValidation, NetArchTest, xUnit + Testcontainers.

## ai-engine (`ai-python-langgraph`) at `services/ai-engine`

Python (uv), FastAPI + SSE, LangChain + LangGraph (supervisor: leader + subagents), `langgraph-checkpoint-mongodb`, MongoDB Atlas Vector Search, models through `llm/gateway.py` (`provider:model` ids): Azure AI Foundry in n2a/prod, Ollama locally; ruff, pyright, pytest with fake models, evals as a gate; OpenTelemetry GenAI tracing (redacted).

## automation (`automation-playwright`) at `automation`

Playwright + TypeScript (ui, api, security projects), `@axe-core/playwright`, k6; **Playwright Test Agents** (planner, generator, healer) to write and maintain tests, plus a nightly exploratory run on n2a that files GitHub issues (non-blocking; DEC-023).

## infra (`infra-terraform`) at `infra`

Terraform: `vercel/vercel`, `azurerm` + `azuread`/`azapi` (Container Apps, ACR, Key Vault, Storage, Log Analytics, AI Foundry, Entra External ID app registrations where supported), `mongodb/mongodbatlas` (Atlas on Azure), `grafana/grafana`. State in HCP Terraform (`angelux-n2a`, `angelux-prod`); Azure access via OIDC (no stored keys).

## Project

- **Hosting:** Vercel (web) + Azure (backends, AI) + MongoDB Atlas on Azure, same region (DEC-024)
- **Environments:** local, n2a (pruebas), prod (DEC-021)
- **Observability:** Grafana Cloud (Faro, synthetic checks, OTLP) + Vercel Speed Insights; AI usage and cost metrics per organization
- **CI:** GitHub Actions per component + `security.yml`, `deploy.yml`, `promote.yml`, `automation.yml`, `ai-explore.yml`; Dependabot
- **Security:** `.agent-os/product/security.md`
- **Locale:** Argentina: ARS + USD (blue-dollar average), `America/Argentina/Buenos_Aires`, es-AR default + English (DEC-017, DEC-018)
- **Repository:** https://github.com/nicanororlando/angelux.git
