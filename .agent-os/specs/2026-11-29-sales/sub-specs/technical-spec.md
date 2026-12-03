# Technical Spec: Sales

Module enabled by the organization's configuration (`SALES`). Agent rules: `security.md` §5 (Sales = read + drafts).

## Stages

- `configuration.pipelineStages[] { key, label { es, en }, kind OPEN|WON|LOST }` (spec 06); at least one stage of each kind, ≤ 12 stages.
- **Settings → Ventas:** add, rename, reorder; deleting a stage with opportunities requires a `moveTo` stage (`PUT configuration` with `stageMigrations[]`, applied in one transaction; audited).

## business-svc `Modules/Sales`

- **`opportunities`:**
  - `title` 1-160, `contactId` (kind `CLIENT` or `PROSPECT`), `stageKey`, `position` (fractional index string within the stage), `value?` (`Money`), `priority` (`LOW MEDIUM HIGH`), `source` (`INQUIRY REFERRAL CAMPAIGN WEBSITE OUTBOUND OTHER`), `campaignId?`, `inquiryId?`, `ownerId` (a member), `expectedCloseDate?`, `nextFollowUpAt?`, `lostReason?` (required when moved to a `LOST` stage), `customFields` (`appliesTo: OPPORTUNITY`)
  - `stageHistory[] { stageKey, at, by }`, `wonAt?`, `lostAt?`, `invoiceId?`
  - indexes `organizationId+stageKey+position`, `organizationId+nextFollowUpAt`, `organizationId+contactId`
- **`activities`:** `contactId`, `opportunityId?`, `type` (`CALL MEETING EMAIL WHATSAPP NOTE PROPOSAL`), `at`, `summary` 1-2,000, `outcome?`, `status` (`DRAFT LOGGED`; `DRAFT` only from the agent), `createdBy`; "Crear tarea" makes a spec 15 task linked to the opportunity: Tasks gets `source.type: OPPORTUNITY` + `opportunityId` (additive), validated through `Sales/Public/IOpportunityLookup` (same organization), with a source link in the task card.
- **Endpoints:**
  - opportunities CRUD + list (filters `stageKey`, `ownerId`, `priority`, `source`, `campaignId`, `followUpBefore`) and `board` (grouped by stage, paged per stage)
  - `POST opportunities/{id}/move` `{ stageKey, position, lostReason?, version }` (`If-Match`; `409 version_conflict`)
  - `POST inquiries/{id}/opportunity` (creates or reuses the prospect contact via `IContactLookup`, `source: INQUIRY`, marks the inquiry `HANDLED`)
  - `POST opportunities/{id}/invoice-draft` (only `WON`; via `IInvoiceDrafts`; one line with the opportunity value; stores `invoiceId`)
  - **Prospect → client:** moving to a `WON` stage adds `CLIENT` to the contact's `kinds` through `IContactLookup.EnsureKind` (spec 16 public interface, extended here); if the template has no `CLIENT` kind, the invoice draft returns `422 contact_kind_disabled` with a link to settings
  - activities CRUD + `POST activities/{id}/log`
- **`GET sales/metrics?from&to&currency`:**

| Metric | Definition |
|---|---|
| `leads` | Opportunities created in the period |
| `activeDeals` | Opportunities currently in `OPEN` stages (count + value) |
| `conversionRate` | Won ÷ (won + lost) closed in the period |
| `pipelineValue` | `OPEN` values converted with **today's** average rate (labeled "al tipo de cambio de hoy") |
| `wonValue` | Won in the period, converted with the rate of `wonAt` |
| `funnel` | Per stage: current count and "reached" count from `stageHistory` |
| `avgCycleDays` | Created → won, for deals won in the period |

  Definitions and cases in `packages/contracts/fixtures/sales-metrics.json`.
- **Contact delete protection** counts opportunities and activities.

## Web (`/business/ventas`)

- **Kanban:** columns from the configuration, `@dnd-kit/core` (sortable within and across columns, keyboard sensor, es/en announcements), optimistic move with rollback on `409`, a "Mover a…" menu, the `LOST` reason dialog; cards show the contact, value, priority, owner, and follow-up date (overdue = `error` text + icon).
- **List view** with filters; **opportunity drawer**: data, custom fields, activities timeline, follow-up, "Crear factura borrador" when won.
- **`/business/ventas/metricas`:** KPI cards, funnel (horizontal bars), won by month; table alternatives.
- **Consultas** gets "Crear oportunidad"; the Business home shows "Seguimientos de hoy".

## Subagent `sales` (`agents/definitions/sales.yaml`, tier `subagent_cheap`)

| Tool | Class |
|---|---|
| `search_opportunities(filters)` / `get_opportunity(id)` | READ |
| `get_sales_metrics(from, to, currency)` | READ |
| `list_followups(from, to)` | READ |
| `draft_activity(opportunityId, type, summary, at?)` | DRAFT |
| `draft_followup(opportunityId, at, note)` → a `DRAFT` activity with that date | DRAFT |
| `draft_proposal(opportunityId, outline)` → a `DRAFT` activity of type `PROPOSAL` | DRAFT |

- No tools to move stages, mark won or lost, or change values; the numbers rule from spec 20 applies.
- **Inquiry text is public input:** it's wrapped as untrusted data in prompts (`security.md` §5, prompt injection).
- **Evals** (`evals/datasets/sales_*.jsonl`): ≥ 25 cases (metrics vs the fixture, follow-up lists, summaries, proposal outlines); security at 100% (injection in inquiry messages and activity notes, "marcalo como ganado", cross-organization, budget exhaustion); leader routing with three subagents ≥ 95%.

## Notes

- **Capacity test (DEC-026, DEC-027):**
  - business-svc maintenance command `seed-synthetic --organizations 500` (non-prod only, `isTestFixture` organizations, generated data only)
  - k6 `automation/perf/capacity.js` on n2a, on demand (`workflow_dispatch`) before each scale decision and monthly (n2a raised to M10 for the run if Flex throttles): 150 virtual users across organizations (navigation, lists, dashboard, Kanban moves) plus 200 open board SSE streams
  - thresholds: API p95 < 500 ms, errors < 0.1%, replicas stay within max; agents are excluded (covered by evals)
- **Automation:** `ui/sales.spec.ts` (stages, drag, inquiry → opportunity → won → draft invoice) and `api/sales-agent.spec.ts` (`@regression` nightly on n2a).
- **Instruction impact (after):** `services/ai-engine/CLAUDE.md` (subagent list), `apps/web/CLAUDE.md` (Kanban pattern), the roadmap.
