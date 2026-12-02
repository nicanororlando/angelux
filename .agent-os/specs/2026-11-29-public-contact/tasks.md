# Tasks: Public Contact (Order 11)

- [ ] 1. Prepare: approve the Turnstile ADR; confirm the contact email; verify links `[opus]`
- [ ] 2. Inbox module: write integration tests (app-role policy, idempotency repeat/conflict/missing, list and patch with membership, BOLA); implement; publish OpenAPI; verify `[opus]`
- [ ] 3. Gateway intake: write tests (Turnstile success/failure/hostname/timeout, app-token caching, honeypot, validation parity, limits, `413`, CSRF, downstream mapping); implement; allowlist; verify `[opus]`
- [ ] 4. Web: write tests (schema, service results, Turnstile lazy load and reset, states, field errors, flag off; Consultas page; axe es/en light/dark); implement the section, the CSP, and the Inbox page; verify `[coder]`
- [ ] 5. Automation & go-live: add the automation specs and variables; enable on n2a and verify; promote and verify `@readonly`; update instructions with measured facts `[coder]`
