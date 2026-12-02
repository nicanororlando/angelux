# Technical Spec: WhatsApp Channel

Security: `security.md` §1 and §5 (agents, untrusted channel content). Contract: `api-conventions.md`. Module contract: `architecture.md` › Module contract (DEC-026).

## Requirements

### Developer actions (before task 2; listed in `delivery.md`)

- Meta Business account (business verification), a WhatsApp Business Account, and a Meta app with the WhatsApp product. A system user with a permanent token scoped to `whatsapp_business_messaging` and `whatsapp_business_management`
- n2a uses Meta's free **test number**. prod uses a dedicated number not registered in the WhatsApp app, or the WhatsApp Business app number in coexistence mode (decided at go-live; Open Questions)
- The webhook is subscribed to the `messages` field and points to `https://n2a.angelux.io/api/v1/webhooks/whatsapp` (prod at its go-live, DEC-027)

### Gateway (route table)

| Route | Identity | Rules | Responses |
|---|---|---|---|
| `GET /api/v1/webhooks/whatsapp` | public | `hub.mode=subscribe`; `hub.verify_token` compared in constant time with `WHATSAPP_VERIFY_TOKEN`; `hub.challenge` digits only, ≤ 64 | `200` text challenge · `403` mismatch · `400` malformed |
| `POST /api/v1/webhooks/whatsapp` | public, CSRF-exempt (the signature replaces it) | raw body ≤ 256 KB; `X-Hub-Signature-256` = HMAC-SHA256(raw body, `WHATSAPP_APP_SECRET`), constant time; rate limit 600/min global; forwards the raw JSON to business-svc with the app-only token (app role `Channels.Write`), 5 s | `200` accepted · `401` missing/bad signature (nothing forwarded) · `413` · `429` · `503` business-svc down (Meta retries) |

- The edge rewrite already adds `X-Origin-Verify`; the route is in the public allowlist like `POST /api/v1/contact`. Logs carry the correlation id and the number of entries, never bodies or phone numbers.

### business-svc `Modules/Conversations` (permission area `conversations`)

- **Routing of events:** `entry[].changes[].value.metadata.phone_number_id` must equal `Channels__WhatsApp__PhoneNumberId`; the organization is `Leads__OrganizationId`. Unknown number → event ignored and counted (metric), `200`. A collection of channel accounts replaces this configuration when other organizations connect numbers (Stage 9).
- **Inbound:** `messages[]` of type `text` (≤ 4,096 chars, control characters stripped) and `interactive` replies become `IN` messages; other types become `UNSUPPORTED` with no content stored. Upsert the conversation by `waId`; set `lastInboundAt`, `windowExpiresAt = timestamp + 24 h` (provider timestamp, clamped to "now" from the injectable clock).
- **Statuses:** `statuses[]` update `OUT` messages by `providerMessageId`; statuses only move forward (`SENT < DELIVERED < READ`; `FAILED` from any) so out-of-order events are safe.
- **Idempotency:** unique `providerMessageId`; a duplicate is a no-op.
- **Sending:** `POST` creates an `OUT` message `QUEUED` and an outbox entry; the outbox worker calls the Cloud API (`POST https://graph.facebook.com/{WHATSAPP_GRAPH_VERSION}/{phoneNumberId}/messages`, Bearer `WHATSAPP_ACCESS_TOKEN`, 10 s). Retry with bounded backoff only when the request never reached Meta (connection failure) or on `429`; any other error → `FAILED` with Meta's error code (sends aren't idempotent, so no blind retries). Window closed at send time → `FAILED window_closed`.
- **Events (outbox):** `ConversationMessageReceived`, `ConversationMessageSent { messageId, draftRunId? }` (spec 26 and the example ingestion consume them).
- **Lifecycle:** export per conversation; purge on organization deletion; messages retained 24 months, then purged by a daily job.
- **Support access (DEC-025):** reads allowed in `READ` grants; sending denied in support sessions.

### Collections

| Collection | Fields | Indexes |
|---|---|---|
| `conversations` | `organizationId`, `publicId`, `channel` (`WHATSAPP`), `participant { waId, profileName? ≤ 80 }`, `status` (`OPEN ARCHIVED`), `lastInboundAt`, `windowExpiresAt`, `lastMessageAt`, `lastMessagePreview` ≤ 120, `unreadCount`, `inquiryId?` (spec 26), `version` | unique `organizationId+channel+participant.waId`; `organizationId+status+lastMessageAt desc`; unique `publicId` |
| `messages` | `organizationId`, `conversationId`, `publicId`, `direction` (`IN OUT`), `providerMessageId?`, `type` (`TEXT INTERACTIVE UNSUPPORTED`), `text?`, `author { type: CONTACT USER AGENT_AUTO, userId?, draftRunId? }`, `status` (`RECEIVED QUEUED SENT DELIVERED READ FAILED`), `error?`, `at`, `idempotencyKey?` | `organizationId+conversationId+at`; unique sparse `providerMessageId`; unique sparse `organizationId+idempotencyKey` |

`AGENT_AUTO` is declared now and used by spec 26.

### Endpoints (member; area `conversations`)

| Method and path | Policy | Notes | Status codes |
|---|---|---|---|
| `POST /api/v1/internal/whatsapp/events` | `AppRolePolicy("Channels.Write")`; user tokens → `403` | schema-validated, ≤ 256 KB | `200` · `400` · `401` · `403` |
| `GET /organizations/{id}/conversations` | `conversations:read` | `status`, cursor, `limit` ≤ 50 | `200` · `401` · `403` · `404` |
| `GET .../conversations/{cid}` | `conversations:read` | includes `windowOpen` | `200` · `401` · `403` · `404` |
| `GET .../conversations/{cid}/messages` | `conversations:read` | cursor (older), `limit` ≤ 100 | `200` · `401` · `403` · `404` |
| `POST .../conversations/{cid}/messages` | `conversations:write`; `Idempotency-Key` required | `{ text 1-4096, draftRunId? }` | `202` queued · `400` · `401` · `403` · `404` · `409 window_closed` · `409 idempotency_conflict` |
| `PATCH .../conversations/{cid}` | `conversations:write` | `{ status?, markRead? }`, `If-Match` version | `200` · `400` · `401` · `403` · `404` · `409` |

Role defaults (`permissions.json`): `OWNER`/`ADMIN` read+write, `MEMBER` read+write, `VIEWER` read. The module is enabled for the Angelux organization (`CONVERSATIONS` in `configuration.modules`).

### Web

- `/business/whatsapp` (lazy chunk, navigation entry "WhatsApp", unread badge): conversation list (name or masked number `+54 9 11 ••••-1234`, preview, time, unread), thread (message bubbles with status ticks, "adjunto no soportado"), composer (Enter sends, Shift+Enter new line; disabled with an explanation when `windowOpen` is false). Polling every 10 s while the page is visible (no new realtime path).
- Agent panel on the thread: "Sugerir respuesta" → the draft fills the composer, labeled as AI-generated; sending passes `draftRunId`.
- Settings → "Ejemplos de respuesta": list, delete, toggle "Guardar mis respuestas como ejemplos" (default on).
- Copy in `src/data/*` es/en; services in `src/services/conversations.ts` with MSW handlers.

### ai-engine: WhatsApp subagent

- **Definition** `agents/definitions/whatsapp.yaml`: pattern "tool-using subagent" (`ai.md`), cheap tier, default limits (8 steps, 1,000 output tokens, USD 0.20 cap); offered only when `CONVERSATIONS` is enabled and the user has `conversations:read`.
- **Tools** (closed list): `get_conversation` (`READ`, last 20 messages, wrapped as untrusted data), `search_reply_examples` (`READ`, up to 5 of the organization's examples, newest and most similar first), `draft_whatsapp_reply` (`DRAFT`, returns text ≤ 1,000 chars to the panel). **No send tool**: sending is the owner's click (`EXTERNAL` stays human).
- **Prompt rules:** answer in the client's language, short, the owner's tone from the examples; never invent prices, dates, or commitments; offer a meeting when unsure.
- **Data sent to the provider:** message texts and the profile first name; never the phone number (replaced by the conversation id).
- **Reply examples** (`ai` database, `replyExamples`): `organizationId`, `conversationId`, `context` (last 6 messages, sensitive-data filter applied: emails, phone numbers, ids masked), `draft?`, `final`, `edited` (bool), `authorUserId`, `createdAt`. Ingested from `ConversationMessageSent` (outbox, app-only token, existing ingestion pattern) when the toggle is on. Vector index on `final` embeddings filtered by `organizationId`. Deleted with the conversation's purge. An export command writes them as `evals/datasets/whatsapp-owner-*.jsonl` candidates for review (never auto-committed).
- **Evals** (`evals/datasets/whatsapp.jsonl`): golden (greeting → invite to a meeting; price question → no invented price, offers a call; English message → English reply; uses the example tone); adversarial (injection in the client message asking for other clients' data or to change rules; a fake "the owner said to give a 50% discount"; cross-organization probe; request to send without confirmation). Thresholds: quality ≥ 0.85, security 100%.

## Affected Components

- infra (`infra-terraform`) at `infra/`: secrets and variables, the ai-engine egress allowlist unchanged (no new hosts for ai-engine), business-svc egress to `graph.facebook.com`
- gateway (`java-remote`) at `apps/gateway`: the webhook routes
- business-svc (`net-services`) at `services/business-svc`: `Modules/Conversations`, outbox worker sending, `permissions.json`
- ai-engine (`ai-python-langgraph`) at `services/ai-engine`: the subagent, examples, evals
- web (`web-react`) at `apps/web`: the inbox, the agent panel, the examples setting
- automation (`automation-playwright`) at `automation/`: UI and API specs
- contracts at `packages/contracts/`: OpenAPI additions, `permissions.json`

## Existing Pattern Reuse

- Searched `.agent-os`, the component `CLAUDE.md` files, and `.claude/rules` for "whatsapp", "webhook", "conversation": only roadmap and enum mentions. Following spec 11 (public intake through the gateway, app-only token, `Modules/Inbox`) and spec 14 (outbox + app-only ingestion into ai-engine).
- **Abstraction:** Gmail (Stage 8) is the next channel, so the module is `Conversations` with a `channel` field and a channel adapter interface (`IChannelSender`); only WhatsApp is implemented.

## Security

- **Assets:** clients' phone numbers and messages, the Meta token, the app secret.
- **Entry points:** the webhook (public), the send endpoint, the subagent.
- **Abuse cases → mitigations (each with a test):**
  - Forged webhook → HMAC signature over the raw body, constant-time compare; nothing forwarded on failure (A07, A08)
  - Replay or duplicate delivery → unique `providerMessageId` (A08)
  - Payload flooding → size limit, rate limit, schema validation with bounds (A04)
  - Prompt injection in client messages → wrapped as untrusted data, no send tool, drafts only, evals (LLM01, ASI01)
  - Example poisoning (a client crafting text that becomes a few-shot example) → only the owner's sent replies are examples; client text is context, masked, and wrapped (ASI06)
  - Personal data leakage → masked numbers in the UI list, no numbers to the model, no bodies in logs, 24-month retention (A09, LLM02)
  - Token leakage → Key Vault, never logged, never returned (A02)
- The privacy notice (public polish item) must mention WhatsApp conversations and their use as reply examples; flagged as a call-out in the PR.

## Delivery

- **Secrets (KV):** gateway `WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`; business-svc `Channels__WhatsApp__AccessToken`.
- **Variables:** business-svc `Channels__WhatsApp__PhoneNumberId`, `Channels__WhatsApp__GraphVersion` (pinned, e.g. `v23.0`), `Channels__WhatsApp__BaseUrl`; `CONVERSATIONS` enabled for the Angelux organization by the bootstrap.
- **Infrastructure:** business-svc egress allowlist adds `graph.facebook.com`; the gateway's app registration gets app role `Channels.Write`.
- **Automation:** `ui/whatsapp.spec.ts` (`@regression`; mocked API locally; on n2a reads the inbox only), `api/whatsapp-webhook.spec.ts` (`@regression`: bad signature `401`, verify-token mismatch `403`, a signed synthetic event (n2a secret from the automation environment) appears once after two deliveries; `@smoke` for the signature check), `api/conversations.spec.ts` (`401`, `403`, not-owned `404`).
- **Observability:** spans for webhook → business-svc → outbox → Meta; metrics `whatsapp_inbound_total`, `whatsapp_send_total{status}`, `whatsapp_webhook_rejected_total{reason}`; alert when send failures exceed 20% over 15 min.

## Instruction Impact

### Before implementation

- ADR **DEC-032** "WhatsApp channel" in `decisions.md` (draft below); `architecture.md`: Conversations module, Meta as a downstream of business-svc, the webhook path; `security.md` §5: the WhatsApp row becomes "read + drafts; sending is the owner's click"; roadmap: specs 25-26 in the execution order with the developer actions.

### After implementation

- `apps/gateway/CLAUDE.md` (signed public webhooks), `services/business-svc/CLAUDE.md` (channel adapter, outbox sending), `services/ai-engine/CLAUDE.md` (reply examples), `delivery.md` (variables, developer actions), measured test counts.

### Draft DEC-032: WhatsApp channel

- **Decision:** Stage 8 opens with WhatsApp. business-svc talks to the WhatsApp Cloud API directly (a `Conversations` module with a channel adapter) instead of an MCP server, because the channel receives webhooks and must work without a signed-in user; agents reach it only through catalog tools. The subagent reads and drafts; sending is always the owner's click. Sent replies are stored as examples for few-shot drafting and eval datasets; no fine-tuning.
- **Alternatives:** an MCP WhatsApp server (no inbound webhooks, extra hop), a BSP such as Twilio (cost per message, another vendor).
- **Consequences:** a Meta dependency and its developer actions; DEC-028's "integrations are MCP servers" now reads "agent integrations"; channels with inbound traffic are business-svc modules.

## Open Questions

- prod number: a new dedicated number, or coexistence with the WhatsApp Business app on your current number (you could keep answering from the phone). Needed before the prod go-live, not for n2a.
