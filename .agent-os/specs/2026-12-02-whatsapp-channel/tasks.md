# Tasks: WhatsApp Channel (Order 25)

> Requires the Meta developer actions in `sub-specs/technical-spec.md` › Developer actions before task 2. DEC-032 and the roadmap entry were added with the spec.

- [ ] 1. Prepare architecture docs, contracts, and infrastructure `[opus]`
  - [ ] 1.1 Record the baseline: `terraform plan` for n2a shows no changes; the contract tests pass
  - [ ] 1.2 `architecture.md`: Conversations module, Meta as a business-svc downstream, the webhook path; `security.md` §5: the WhatsApp row ("read + drafts; sending is the owner's click") and the channel threat row; DEC-028 note ("agent integrations")
  - [ ] 1.3 `delivery.md` and `.env.example`: the Meta developer actions, variables, and secrets (names only)
  - [ ] 1.4 `packages/contracts`: OpenAPI for the webhook, the internal events endpoint, and the conversations routes; `permissions.json` area `conversations`
  - [ ] 1.5 infra: Key Vault secrets (`WHATSAPP_APP_SECRET`, `WHATSAPP_VERIFY_TOKEN`, `Channels__WhatsApp__AccessToken`), business-svc variables, egress allowlist `graph.facebook.com`, app role `Channels.Write`; plan summary for n2a and prod
  - [ ] 1.6 `services/ai-engine/evals/datasets/whatsapp.jsonl` with the golden and adversarial cases
  - [ ] 1.7 Verify: infra gate passes, contract tests pass, docs render
- [ ] 2. Webhook intake and Conversations backend (gateway + business-svc) `[opus]`
  - [ ] 2.1 Write tests:
    - gateway: verify challenge, bad or missing signature → `401` with no downstream call, size `413`, rate `429`, downstream `503`, `MockWebServer` timeouts
    - business-svc: event parsing, unknown phone number id ignored, idempotent `providerMessageId`, forward-only statuses, window computation with the fake clock, unsupported types, send `202`/`409 window_closed`/idempotency, outbox sender retry rules (connect failure and `429` only), BOLA `404`, support sessions can't send, lifecycle export and purge
  - [ ] 2.2 gateway: the `GET`/`POST /api/v1/webhooks/whatsapp` routes, HMAC over the raw body, the app-token forward
  - [ ] 2.3 business-svc `Modules/Conversations`: collections and indexes, the internal events endpoint, `IChannelSender` + the WhatsApp client (resilience handler, error mapping)
  - [ ] 2.4 Member endpoints, outbox events `ConversationMessageReceived`/`ConversationMessageSent`, the retention job, `CONVERSATIONS` enabled for the Angelux organization
  - [ ] 2.5 Metrics, spans, and the send-failure alert
  - [ ] 2.6 Verify: gateway and business-svc gates pass
- [ ] 3. WhatsApp subagent and reply examples (ai-engine) `[opus]`
  - [ ] 3.1 Write tests with fake models: definition validation, closed tool list (no send tool), untrusted wrapping of client text, no phone numbers in prompts, `organizationId` from context, example ingestion from `ConversationMessageSent` with the toggle and masking, purge
  - [ ] 3.2 `agents/definitions/whatsapp.yaml` and the tools `get_conversation`, `search_reply_examples`, `draft_whatsapp_reply`
  - [ ] 3.3 `replyExamples` collection, vector index, ingestion, delete endpoint, and the export command
  - [ ] 3.4 Run the smoke and full evals against the thresholds (quality ≥ 0.85, security 100%); attach the results to the PR
  - [ ] 3.5 Verify: ai-engine gate passes
- [ ] 4. WhatsApp inbox UI (web) `[coder]`
  - [ ] 4.1 Write tests:
    - unit and component (MSW): list with masked numbers, thread with status ticks and "adjunto no soportado", composer (Enter/Shift+Enter, disabled when the window is closed), polling while visible, "Sugerir respuesta" fills the composer with the AI label and sends `draftRunId`, the examples setting
    - axe es/en, light/dark
    - mocked e2e
  - [ ] 4.2 `src/services/conversations.ts`, copy in `src/data/*`, navigation entry with the unread badge
  - [ ] 4.3 `/business/whatsapp` page, agent panel, and Settings → "Ejemplos de respuesta"
  - [ ] 4.4 Verify: web gate passes; smoke-tested at mobile and desktop widths with the keyboard and no console errors
- [ ] 5. Automation, n2a verification, and instructions with measured facts `[coder]`
  - [ ] 5.1 Write `ui/whatsapp.spec.ts`, `api/whatsapp-webhook.spec.ts`, `api/conversations.spec.ts` with their tags
  - [ ] 5.2 Deploy to n2a; with Meta's test number, check every Expected Deliverable
  - [ ] 5.3 `apps/gateway/CLAUDE.md` (signed public webhooks), `services/business-svc/CLAUDE.md` (channel adapter, outbox sending), `services/ai-engine/CLAUDE.md` (reply examples), `delivery.md`, measured test counts; tick the roadmap item
  - [ ] 5.4 Verify: automation gate passes locally and on n2a
