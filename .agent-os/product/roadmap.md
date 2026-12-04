# Product Roadmap

> Guardrails: each stage is closed before the next opens (one module at a time). Modules are built end to end (UI + API + tests), with no mock phase (DEC-016). No payments, plans, self-service sign-up, or external sends without confirmation until their stage and an ADR. Never fabricate testimonials or results (DEC-007). Security rules: `security.md`. Until the prod backend go-live (DEC-027), prod is the public site only: backend specs verify on n2a, and "promote" deploys the web.

## Execution order

Run `/agent-os:execute .agent-os/specs/{folder}` in this order. Opus orchestrates and writes the `[opus]` tasks; the `coder` agent (Sonnet) writes the `[coder]` tasks. Large specs: one parent task per session (`/agent-os:execute {folder} {n}`).

| # | Spec folder | Stage |
|---|---|---|
| 01 | `2026-11-27-web-skeleton` | 0 Foundation |
| 02 | `2026-11-27-automation-skeleton` | 0 |
| 03 | `2026-11-27-security-ci` | 0 |
| — | *(developer action)* Domains | 0 |
| 04 | `2026-11-27-infra-skeleton` | 0 |
| 04b | `2026-12-02-public-site-polish` | 1 Public site (web only, no dependencies; self-hosts fonts so the CSP needs no Google origins; before 05) |
| 05 | `2026-11-27-delivery-pipeline` | 0 |
| 06 | `2026-11-27-business-svc-skeleton` | 1 Technical base |
| 07 | `2026-11-27-gateway-skeleton` | 1 |
| 08 | `2026-11-29-platform-infra-azure` | 1 |
| 09 | `2026-11-29-business-foundation` | 1 |
| 10 | `2026-11-29-public-sections` | 1 Public site |
| 10b | `2026-12-01-hero-whatsapp` | 1 Public site (done) |
| 11 | `2026-11-29-public-contact` | 1 Public site |
| 12 | `2026-11-29-ai-engine-skeleton` | 2 Notes & ideas |
| 13 | `2026-11-29-notes-ideas` | 2 |
| 14 | `2026-11-29-ideas-agent-voice` | 2 |
| 15 | `2026-11-29-tasks-board` | 3 Tasks |
| 16 | `2026-11-29-admin-contacts-rates` | 4 Administration |
| 17 | `2026-11-29-admin-invoices-payments` | 4 |
| 18 | `2026-11-29-admin-expenses-budgets` | 4 |
| 19 | `2026-11-29-admin-dashboard` | 4 |
| 20 | `2026-11-29-admin-agent` | 5 Leader + Administration agent |
| 21 | `2026-11-29-marketing` | 6 Marketing |
| 22 | `2026-11-29-sales` | 7 Sales |
| 23 | `2026-11-29-internal-mode` | 7b Internal mode |
| 24 | `2026-11-30-agent-skills` | 7c Personal onboarding, context & skills (any time after 20) |
| — | *(developer action)* Meta Business account, WhatsApp Cloud API app, test number (spec 25) | 8 |
| 25 | `2026-12-02-whatsapp-channel` | 8 Channels |
| — | *(developer action)* Google Cloud project and OAuth client (spec 26) | 8 |
| 26 | `2026-12-02-whatsapp-meeting-booking` | 8 |
| — | *(developer action)* Prod backend go-live when real data starts (checklist in `delivery.md`; DEC-027) | any time after 09 |

## Stage 0: Foundation

- [x] Skeleton: web: snapshot rebuilt as Angelux, shadcn/ui, React Router, **dark mode + es/en** (spec 01) `M`
- [x] Skeleton: automation: environment-aware suite, guards, Playwright Test Agents (spec 02) `S`
- [ ] Security CI (spec 03) `S`
- [ ] Domain: buy `angelux.io` after an availability and trademark check; n2a uses `n2a.angelux.io` (developer action; DEC-027) `XS`
- [ ] Infrastructure: Vercel `angelux-n2a`, `angelux-prod` (spec 04) `M`
- [ ] Delivery pipeline: n2a → prod, headers, runtime config, observability, nightly exploratory AI testing (spec 05) `M`
- [ ] PR merge policy: `pr-policy.yml` as a required check, auto-merge, `PR_OWNER_LOGIN`, `owner-approved` label (DEC-034; no spec yet) `S`
- [ ] Weekly verification, after spec 05: `functional.yml`, `performance.yml` (k6, `PERF_USERS`), `security-dast.yml` (`@abuse`, ZAP active, nuclei) on n2a, issues per family, and the weekly cloud tasks that open fix PRs (`.agent-os/playbooks/delivery.md` › Weekly verification; no spec yet) `M`

## Stage 1: Technical base and public site

**Goal:** real sign-in, organizations with separated data, and the three environments deployed; public site live. · **Success criteria:** an invited user signs in through the Entra pages, completes onboarding, and sees only their organization's modules in es/en and light/dark; a non-invited user sees "pendiente de aprobación"; a foreign identity gets `404`; public contact messages land in the Business inbox.

- [ ] business-svc skeleton: Organizations module, roles, invitations, templates (spec 06) `M`
- [ ] Gateway: Entra OIDC, sessions, CSRF, forwarding (spec 07) `M`
- [ ] Azure platform: Container Apps, ACR, Key Vault, Storage, Entra, Atlas, routing, pipeline images (spec 08) `L`
- [ ] Business foundation: private area, onboarding with CRM template, settings (spec 09) `M`
- [x] Public sections: hero, services, how we work, use cases, about + FAQ (spec 10) `M`
- [x] Public hero guided WhatsApp form (`2026-12-01-hero-whatsapp`) `S`
- [ ] Public contact end to end: Turnstile, saving the guided WhatsApp form answers, inbox (spec 11) `M`
- [ ] Public site polish (`2026-12-02-public-site-polish`): motion, SEO, performance, accessibility audit, privacy notice and terms `M`

## Stage 2: Notes & ideas

**Goal:** organize ideas from day one, by hand and by voice. · **Success criteria:** linkable notes with tags, a canvas, and mind/concept maps; talking to the Ideas agent builds a map live; every agent change is logged and undoable; budget limits enforced.

- [ ] AI engine skeleton: leader, subagent registry, limits, action log, evals (spec 12) `L`
- [ ] Notes, canvas, maps with realtime updates (spec 13) `L`
- [ ] Ideas agent with voice (spec 14) `M`

## Stage 3: Tasks

- [ ] Tasks board (To do / In progress / Done), ideas convertible into tasks by hand or by the Ideas agent (spec 15) `M`

## Stage 4: Administration

**Goal:** bimonetary administration with real charts. · **Success criteria:** invoices, expenses, payments, and budgets in ARS/USD with the day's blue rate stored; the dashboard matches the records in each currency view.

- [ ] Configurable contacts, categories, daily exchange rate (spec 16) `M`
- [ ] Invoices and payments (internal register) (spec 17) `L`
- [ ] Expenses with receipts and monthly budgets (spec 18) `M`
- [ ] Administration dashboard (spec 19) `M`

## Stage 5: Leader + Administration agent

- [ ] Administration subagent and the agent panel on every admin screen (spec 20) `M`

## Stage 6: Marketing

- [ ] Campaigns, charts, Marketing subagent (spec 21) `M`

## Stage 7: Sales

- [ ] Configurable pipeline, activities, funnel, Sales subagent (spec 22) `L`

## Stage 7b: Internal mode

- [ ] Consent-based support access ("act as"), internal console: organizations, switches, suspension, health, support log (spec 23) `L`

## Stage 7c: Personal onboarding, context & skills

- [ ] Personal onboarding ("Conozcámonos"), private user context and memory, guided skill builder (form, gallery, agent interview), personal and organization skills (spec 24) `L`

## Stage 8: Channels

- [ ] WhatsApp channel and subagent: inbox, drafts sent by the owner, reply examples (spec 25, DEC-032) `L`
- [ ] WhatsApp auto-reply with an approved template and Google Meet booking synced with Google Calendar (spec 26, DEC-033) `L`
- [ ] Gmail subagent (read, classify, draft; confirmation before sending) `L`
- [ ] Analysis subagent and RAG over each business's documents `L`

## Stage 9: Commercial readiness (roadmap only; ADR first)

- [ ] Plans and billing (entitlements), self-service sign-up, roles UI, documentation, support `XL`
- [ ] ARCA electronic invoicing (CAE) `L`
- [ ] Legal review (Ley 25.326, AAIP), external penetration test, incident drill `M`

## Stage 10: Launch (roadmap only)

- [ ] Pilot customers, adjustments, then open sale `L`
