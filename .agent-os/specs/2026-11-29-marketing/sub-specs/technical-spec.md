# Technical Spec: Marketing

Module enabled by the organization's configuration (`MARKETING`). Agent rules: `security.md` §5 (Marketing = read + drafts).

## business-svc `Modules/Marketing`

- **`campaigns`:**
  - `name` 1-120, `objective` (`AWARENESS LEADS SALES RETENTION EVENT OTHER`), `channels[]` (`INSTAGRAM FACEBOOK TIKTOK LINKEDIN GOOGLE_ADS EMAIL WHATSAPP EVENT OTHER`), `startDate`, `endDate` (≥ start), `budget?` (`Money`), `targetAudience?` (≤ 1,000), `notes?`, `leadsTarget?`
  - `status`: `DRAFT PLANNED ACTIVE PAUSED FINISHED` (manual; `DRAFT` from the agent until a human plans it); `createdBy` (`USER AGENT`)
- **`contentItems`:** `campaignId?`, `title` 1-160, `channel`, `format` (`POST STORY REEL VIDEO EMAIL ARTICLE AD`), `scheduledAt` (UTC; shown in the organization's time zone), `status` (`IDEA DRAFT SCHEDULED PUBLISHED`, `PUBLISHED` is marked by hand), `copy?` (≤ 5,000, plain text), `assigneeId?`, `noteId?` (link to spec 13), `createdBy`.
- **Links into other modules** (through their public interfaces, additive fields):
  - expenses get `campaignId` (spec 18 reserved it); validated against the organization's campaigns
  - contacts get `campaignId?` (the campaign that brought the prospect); opportunities use it in spec 22
- **`GET campaigns/{id}/metrics`** and **`GET marketing/summary?from&to&currency`** → per campaign `{ budget, spend (linked RECORDED expenses with stored rates), remaining, leads (linked contacts), costPerLead, contentByStatus }`; definitions in `packages/contracts/fixtures/marketing-metrics.json`.
- **Endpoints:** campaigns CRUD + list (filters `status`, `channel`, `from`, `to`), content items CRUD + list (`from`, `to`, `campaignId`, `channel`), `POST content-items/{id}/move` `{ scheduledAt, version }`.

## Web (`/business/marketing`)

- **Campaigns:** list (status chips, budget bar), detail (data, metrics, linked expenses and contacts, content), form.
- **Calendar (`/business/marketing/calendario`):** month and week views (a CSS grid, no calendar library), `@dnd-kit/core` drag with keyboard sensor and es/en announcements, a "Mover a…" dialog, filters by campaign and channel, an item drawer.
- **Charts:** budget vs spend per campaign (bars), leads per campaign, content by channel; `chart-*` tokens, table alternatives.
- Expense and contact forms get an optional "Campaña" select when the module is enabled.

## Subagent `marketing` (`agents/definitions/marketing.yaml`, tier `subagent_cheap`)

| Tool | Class |
|---|---|
| `list_campaigns(filters)` / `get_campaign_metrics(id)` | READ |
| `list_content(from, to, campaignId?)` | READ |
| `search_notes(query)` (the spec 14 implementation, declared in this agent's list) | READ |
| `draft_campaign(...)` | DRAFT |
| `draft_content_items(campaignId?, items[] ≤ 20)` | DRAFT |

- Copy suggestions are plain answers; nothing is published or sent (no EXTERNAL tools).
- Content dates must fall inside the campaign's dates and respect per-channel copy limits (validated server-side).
- **Evals** (`evals/datasets/marketing_*.jsonl`): ≥ 25 cases (calendars inside dates, channel and format fit, copy length, voseo in es and natural en); security at 100% (injection inside notes and campaign copy, cross-organization, asking to publish or send, budget exhaustion).

## Notes

- **Automation:** `ui/marketing.spec.ts`; `api/marketing-agent.spec.ts` (`@regression` nightly on n2a).
- **Instruction impact (after):** `services/ai-engine/CLAUDE.md` (subagent list), the roadmap.
