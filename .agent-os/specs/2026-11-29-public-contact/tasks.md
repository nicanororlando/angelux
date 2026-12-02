# Tasks: Public Contact (Order 11)

- [ ] 1. Prepare: approve the Turnstile ADR; confirm the contact email and the WhatsApp business number; confirm the diagnostic's sector list and option copy with the owner; verify links
- [ ] 2. Inbox module: write integration tests (diagnostic inquiry with answers, phone, and consent; email-or-phone rule; export and purge; app-role policy, idempotency repeat/conflict/missing, list and patch with membership, BOLA); implement; publish OpenAPI; verify
- [ ] 3. Gateway intake: write tests (diagnostic payload validation parity, consent required, per-phone limit; Turnstile success/failure/hostname/timeout, app-token caching, honeypot, validation parity, limits, `413`, CSRF, downstream mapping); implement; allowlist; verify
- [ ] 4. Web: write tests (diagnostic steps, back, multi-select limit of 3, result screen, WhatsApp link encoding, save failure still offers the link; schema, service results, Turnstile lazy load and reset, states, field errors, flag off; Consultas page; axe es/en light/dark); implement the section, the diagnostic, the CSP, and the Inbox page; verify
- [ ] 5. Automation & go-live: add the automation specs and variables; enable on n2a and verify; promote and verify `@readonly`; update instructions with measured facts
