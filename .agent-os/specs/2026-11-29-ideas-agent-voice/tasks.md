# Tasks: Ideas Agent with Voice (Order 14)

- [ ] 1. Ingestion: write tests (business-svc outbox and dispatcher with the app token, idempotency, stale versions, the backfill command; ai-engine `ingest` with the role check, chunking, embedding with a fake model, upsert and delete; retriever organization filter, cross-organization returns nothing); implement; verify `[opus]`
- [ ] 2. Subagent & tools: write tests with fake models (tool args validation, the organization never from args, removal limited to session-created nodes, undo of a batch, leader routing, onboarding proposal never applies); implement `ideas`, its tools, and prompts; verify `[opus]`
- [ ] 3. Live sessions: write API tests (session creation, utterance queueing, per-utterance limits, SSE events) and web tests (`useSpeech` with a mocked `SpeechRecognition`, fallback, mic UI, transcript `aria-live`, highlight of agent ops, undo; axe); implement; verify `[opus]`
- [ ] 4. Onboarding by conversation: write tests; implement; verify `[opus]`
- [ ] 5. Evals & rollout: write the eval sets and thresholds; run them; add `api/ideas.spec.ts`; deploy n2a and verify the deliverables; promote; update instructions with measured facts `[coder]`
