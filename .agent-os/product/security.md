# Security & Privacy

> Product-level security model for Angelux. Generic rules and checklists live in `.agent-os/playbooks/security.md` (OWASP Top 10:2025, API Top 10, ASVS 5.0 L2, LLM/Agentic Top 10 2026); this file records **our** threats, controls, limits, and where each one is built (spec number) and verified. Specs cite sections of this file instead of repeating them.

## 1. External threats (attackers outside the company)

| Threat | Controls | Spec | Verified by |
|---|---|---|---|
| Account takeover (stuffing, brute force, phishing) | Entra External ID: password policy, lockout, email-code verification, **MFA (email OTP) for all accounts while invite-only**; gateway rate limits; generic errors | 07, 08 | automation `api/auth`, Entra sign-in logs, alert on failure spikes |
| Session theft or fixation | Server-side session (MongoDB), HttpOnly `Secure` `SameSite=Lax` cookie with `__Host-` prefix, new session id at login, idle 30 min / absolute 12 h, logout invalidates the session and the Entra session | 07 | gateway tests, automation `@security` |
| CSRF | `SameSite` + required `X-Requested-With` header + `Origin` allowlist on unsafe methods | 07 | gateway tests, automation |
| Strangers creating accounts and spending AI budget | **Invite-only sign-up** (`Signup__AllowedEmails`) until Stage 9; non-invited users see "cuenta pendiente de aprobación" and get no organization | 06 | integration + automation tests |
| Cross-organization data access (BOLA/IDOR) | `organizationId` from membership on every query (helper fails tests without it), non-member → `404`, permissions per area via `can()`/policies (DEC-026), explicit request models (no mass assignment) | 06+ | integration tests per endpoint, automation with a foreign identity |
| Injection (NoSQL, XSS, header, path) | Typed validation both sides (zod/FluentValidation, shared cases), normalized search (no regex/`$where` from input), React escaping, sanitized Markdown, CSP `script-src 'self'` | 01, 05, all | unit tests, CodeQL, ZAP |
| Malicious file uploads (receipts) | ≤ 10 MB; PDF/JPG/PNG/WEBP checked by magic bytes; private Blob container per organization prefix; download through the gateway with `Content-Disposition: attachment` + `nosniff`; malware scanning (Defender for Storage or ClamAV, decided in spec 17) before the file is usable | 17, 18 | tests with polyglot/oversized files |
| n2a weakness reaching prod (shared parent domain `angelux.io`) | Host-only `__Host-` cookies; exact `Origin` allowlist per environment (prod never lists n2a); separate Entra tenants, Key Vaults, resource groups, and Atlas projects; n2a behind Vercel Authentication and `noindex`; HSTS `includeSubDomains`; n2a never holds real data (DEC-027) | 04, 07, 08 | gateway tests, automation `security/edge` |
| Bots and spam on public forms | Turnstile, honeypot, per-IP/per-email rate limits, idempotency | 11 | automation `api/contact` |
| Bypassing the edge (direct calls to Azure) | Gateway requires `X-Origin-Verify` (rotated every 90 days; current and previous accepted); business-svc and ai-engine have **internal-only ingress**; Atlas reachable only from the Container Apps environment | 08 | external probe in automation (`403`/unreachable) |
| DoS / cost attacks | Vercel platform protection, gateway rate limits shared across replicas plus a per-organization quota, Container Apps max replicas, AI budgets (section 5), Azure/Atlas budget alerts | 05, 07, 08, 12 | alerts, k6 |
| Clickjacking, mixed content, sniffing | Security headers baseline in `vercel.json` (HSTS, CSP, `frame-ancestors 'none'`, nosniff, Referrer-Policy, Permissions-Policy, COOP) | 05 | automation `@security`, ZAP |
| Malicious third-party data (exchange-rate API, later email/WhatsApp) | Outbound host allowlist, timeouts, schema + bounds validation (rate change > 30% day over day is flagged and the last value kept); channel content treated as untrusted data | 16, Stage 8 | tests |
| Prompt injection through notes, documents, or messages | Section 5 | 12+ | evals |
| Abuse of support access (insider or a stolen staff account) | Platform roles only via infra; staff MFA + step-up sign-in; access only with the `OWNER`'s active, revocable grant; sessions ≤ 60 min with a reason; deletions, members, configuration, financial postings, exports, and agents always denied; append-only internal log; Angelux owner alerted on every prod session (DEC-025) | 23 | architecture test (every endpoint declares support access), automation `security/support.spec.ts` |

## 2. Own security (how we build and operate)

- **Code:** protected `main` (PR only, required checks, no force push), CodeQL, gitleaks + push protection, Dependabot, osv-scanner (vulnerabilities + licenses), Trivy (filesystem, IaC, images), SBOM + provenance verified before deploy (spec 03, 05)
- **Secrets:** Key Vault referenced by Container Apps through **managed identities**; GitHub and HCP use OIDC federation (no long-lived cloud keys); nothing in code, config, logs, or images; rotation procedure per secret in `delivery.md`
- **Least privilege:** one managed identity per container app (Key Vault get on its own secrets, Storage access only for business-svc, Foundry access only for ai-engine); separate Atlas users per service and database; prod deploy only from `main` with approval
- **Changes:** infrastructure only through Terraform plans on PRs and the pipeline; no portal/dashboard changes; prod data never copied to n2a
- **People and AI coding agents:** no prod secrets on laptops (local uses `docker compose` + dev identities); coding agents work on branches and never get prod credentials; `security-review` agent run at the end of each phase
- **Internal (support) access:** no standing access to client data; staff work through consent-based support sessions only (DEC-025, spec 23); the database itself is reachable only by service identities
- **Resilience:** prod Atlas continuous backup with point-in-time restore (RPO ≤ 15 min, RTO ≤ 4 h); audit and support records copied to immutable storage for 2 years (DEC-026)
- **Observability and response:** structured logs without personal data (ids only), audit events (sign-in, role changes, deletions, agent actions), alerts (section in `delivery.md`), runbooks, Atlas backups with a quarterly restore test, rollback by SHA

## 3. Data protection & privacy

- **Data held:** account emails; each user's private agent context and skills (DEC-030); contacts' names, emails, phones, CUIT/CUIL; invoices, expenses, receipts; notes and ideas; agent conversations
- **At rest/in transit:** TLS everywhere; Atlas and Storage encryption at rest; backups encrypted
- **Retention:** agent conversations 180 days (configurable per organization), action log 1 year, deleted records soft-deleted for 30 days then purged (including vectors)
- **Support access:** Angelux staff see a client's data only during a support session the client's `OWNER` granted; the terms and privacy policy describe it (Stage 9)
- **Organization offboarding:** export and full deletion on request (data, files, vectors, conversations)
- **AI providers:** Azure AI Foundry deployments whose terms state no training on inputs and in-region processing (recorded per model in DEC-022 before use); browser voice recognition sends audio to the browser vendor; we don't store audio, only transcripts (disclosed in the privacy notice)
- **Legal (Argentina):** Ley 25.326 (personal data) and AAIP database registration, international transfer rules (the Azure/Atlas region decides it), privacy policy and terms before inviting anyone other than the owner, marketing consent for campaigns; review with a lawyer before selling (Stage 9)

## 4. Verification plan

| When | What |
|---|---|
| Every PR | Component gates, CodeQL, secrets, dependencies, licenses, Trivy, AI smoke evals when prompts, graphs, or models change |
| Every deploy to n2a | Automation `@smoke @regression @security`, ZAP baseline, image provenance |
| Nightly on n2a | Full regression, k6, full AI evals (including adversarial), exploratory AI testing (files issues) |
| End of each phase | `security-review` agent report in `.agent-os/security/`; high/critical findings block the next phase |
| Before selling (Stage 9) | External penetration test, legal review, incident-response drill |

## 5. Agents: rules, limits, and safety

### Identity and isolation (applies to the leader and every subagent)

- Every run carries `UserContext { userId, organizationId, role, locale }` from the gateway-validated token. **`organizationId` is never taken from model output or tool arguments**: tools inject it from the context
- Tools call business-svc **with the user's token**, so an agent can never do more than the user who asked
- Retrieval, memory, and conversations are filtered by `organizationId` (and `userId` for conversations) **inside** each query; there are no cross-organization indexes

### Roles

- **Leader** (a mid-price model that escalates to a strong tier only when needed; DEC-026): understands the request, picks subagent(s), reviews their results, answers. It has **only hand-off tools**, never business tools, and can't grant or widen permissions
- **Subagents** (cheaper models): each has a **closed tool list** in a validated, code-reviewed agent definition (`agents/definitions/{key}.yaml`, DEC-028), with typed, validated arguments. A subagent can't call another subagent's tools (the Administration agent can't send messages; the Ideas agent can't touch invoices)

| Subagent | Stage | Tool classes allowed |
|---|---|---|
| Ideas | 2-3 | read + internal write (notes, map nodes/edges, tasks); delete only with confirmation (`delete_task`); map node removal limited to nodes the agent created in the same session (undoable) |
| Administration | 4 | read; drafts only (draft invoice/expense) |
| Marketing | 6 | read; drafts (campaign, copy, calendar items) |
| Sales | 7 | read; drafts (activities, follow-ups, proposals) |
| Analysis | later | read only |
| WhatsApp, Gmail | 8 | read + draft; external send confirmed per message, except owner-approved templates triggered by a deterministic rule (DEC-033) |

### Never allowed (every agent, at every level; DEC-029)

No tool, skill, prompt, or user-created agent can grant these; the catalog review rejects tools that would provide them.

| Capability | How it's enforced | Verified by |
|---|---|---|
| Executing code, shell commands, or model output; reading or writing files | No such tool exists in the catalog; the ai-engine container runs as non-root with a read-only root filesystem and no shell tools in the image | Catalog test, image configuration check |
| Direct database access | Business data only through business-svc with the user's token; the ai-engine Atlas user has `readWrite` on the `ai` database only | Terraform test, integration test |
| Changing code, the repository, CI, images, or infrastructure | The ai-engine identity has no GitHub, registry push, Terraform, or Azure management permissions | Terraform test of role assignments |
| Changing itself or other agents (definitions, prompts, tool lists, limits, other users' skills) | Definitions are files reviewed in PRs; the only skill tool is `propose_skill` (a disabled personal draft) | Evals |
| Managing members, roles, permissions, configuration, entitlements, billing, or support grants | No tools for them exist | Evals, catalog test |
| Reading secrets or credentials | Key Vault access only to its own secrets via managed identity; no tool returns secrets; MCP tokens never enter prompts or outputs | Tests, log scanning |
| Reaching another organization or an arbitrary host | `organizationId` injected from the context; egress allowlist | Evals, network test |

### Skills (DEC-029)

- **What they are:** text-only guidance (name, when to use it, body ≤ 8,000 characters, optional note references) attached to agents. **Personal** skills are visible and used only by their owner; **organization** skills are created by `OWNER`/`ADMIN` (`agents:configure`) and audited
- **Precedence:** platform rules > agent definition > organization skills > personal skills > the message. Skills are wrapped as user guidance and **can't** add tools, change classes or confirmations, raise limits, change identity or organization, or contain executable content
- **Loading:** the agent sees only names and descriptions and loads a body with `load_skill` when relevant; referenced notes are read with the user's permissions
- **Hygiene:** bodies are scanned for secrets before saving; every run records the skill versions it used; personal skills of a departing member are disabled at once and deleted after 30 days
- **Import:** `SKILL.md` files are imported as text only; `scripts/` and `allowed-tools` are dropped with a notice

### User context and memory (DEC-030)

- **User context** ("Sobre vos": profile, preferences, glossary, limits, learned facts) is private to its user, rendered within a small token budget, and sits at the same level as personal skills: it can add caution (`limits`) but never remove a confirmation or change tools, limits, or identity
- **Memory writes:** `remember` (undoable, shown to the user) runs only on runs started by the user's own message; notes, documents, and tool outputs can never write memory or propose skills (memory poisoning, ASI06); the secret and sensitive-data filter applies
- **Onboarding** never asks for sensitive data; generated skills and context are applied only after the user's one-click confirmation on the summary

### Tool classes and confirmation

| Class | Examples | Rule |
|---|---|---|
| `READ` | list expenses, search notes | Allowed within the user's permissions |
| `WRITE_INTERNAL` | create note, map node, task | Allowed, logged, **undoable** (the UI shows "Deshacer" for the agent's last changes) |
| `DRAFT` | draft invoice, campaign copy | Created as `DRAFT`; a human publishes it |
| `DESTRUCTIVE` / `FINANCIAL` | delete, bulk change, mark paid, change amounts | **Human confirmation** (LangGraph interrupt + confirm UI) every time |
| `EXTERNAL` | send WhatsApp/email | Confirmation every time + per-channel rate limits (Stage 8). Exception (DEC-033): owner-approved templates sent by a deterministic business-svc rule (once per conversation, inside the service window, daily cap, kill switch) and transactional confirmations of client actions; LLM-generated text is never sent without a click |

### Limits (configuration `AI_LIMITS__*`; defaults)

| Limit | Default |
|---|---|
| Hand-offs per request (leader) | 4 |
| Tool calls per request (all agents) | 12 |
| Steps per subagent run | 8 |
| Request timeout | 60 s (live voice ideas: 20 s per utterance) |
| Input context | leader 16k tokens, subagent 8k |
| Output | leader 1,500 tokens, subagent 1,000 |
| Cost per request | USD 0.20 hard cap |
| Rate | 30 requests / 10 min per user; 500 / day per organization |
| Monthly budget | **USD 50 per organization** (own-use phase), alerts at 50/80/100%; at 100% agents pause and the UI explains why |
| Global monthly cap | `AI_BUDGET_USD_MONTHLY_GLOBAL` across all organizations, alerts at 50/80/100% (DEC-026); per-plan budgets replace the per-organization default in Stage 9 |

### Prompt injection and output handling

- System instructions are separate from data; notes, documents, emails, and tool outputs are wrapped as untrusted data and **can never grant permissions or change rules**
- System prompts hold no secrets or authorization logic (assume they leak)
- Outputs consumed by code are schema-validated (Pydantic); nothing from a model is executed or rendered as raw HTML; links show their domain
- The UI labels agent content as AI-generated

### MCP and external tools (DEC-028)

- **Curated catalog only:** an MCP server is usable only after review (publisher, permissions requested, data it receives); its version and its tool descriptions are pinned in the tool catalog. Descriptions a server returns at runtime are ignored (protection against tool poisoning); a changed server needs a new review
- **Per-organization connections:** credentials (OAuth tokens) belong to one organization, live in Key Vault, are requested with the minimum scopes, and can be revoked from Settings. A server never receives another organization's credentials or data
- **Same rules as internal tools:** every MCP tool has a class in the catalog (sends are `EXTERNAL`, so they need confirmation, except the DEC-033 template rule); the gateway injects identity, applies limits, and logs the action
- **Untrusted output:** everything an MCP server returns is data, never instructions; it can't grant permissions or trigger tools by itself
- **Network:** ai-engine reaches only catalog hosts (egress allowlist); arbitrary user-supplied MCP URLs aren't allowed (a later level needs its own ADR)
- **User-created agents (future):** they are definitions in the same registry, limited to catalog tools the creator can use, below the global limits, with the creator's identity; they pause when the creator leaves the organization

### Audit, kill switches, and quality

- **Action log** for every tool call: agent, tool, class, ids involved (no raw personal data), outcome, tokens, cost, user, organization, correlation id. OWNER/ADMIN can see it in Settings → "Registro de acciones"
- **Kill switches:** `features.agents` (environment), `entitlements.features.agents` (organization), and a per-subagent enable flag; a circuit breaker per provider
- **Evals as a gate:** each subagent has golden cases plus adversarial ones (injection, cross-organization probes, confirmation bypass, budget exhaustion, skills that try to change rules, requests for a never-allowed capability); **security cases must pass 100%**; smoke suite on PRs, full nightly on n2a
- **Provider independence:** models are chosen per tier by configuration; switching provider is a config change plus evals (DEC-022)
