# Tasks: Public Contact (Order 11)

- [ ] 1. Prepare: approve the Turnstile ADR; confirm the contact email; confirm the new guided-form questions, the business types, the pain copy, and whether the timeline step stays; verify links `[opus]`
- [ ] 2. Inbox module: write integration tests (guided inquiry with answers, phone or email, and consent; email-or-phone rule; export and purge; app-role policy, idempotency repeat/conflict/missing, list and patch with membership, BOLA); implement; publish OpenAPI; verify `[opus]`
- [ ] 3. Gateway intake: write tests (guided payload validation parity, consent required, per-phone limit; Turnstile success/failure/hostname/timeout, app-token caching, honeypot, validation parity, limits, `413`, CSRF, downstream mapping); implement; allowlist; verify `[opus]`
- [ ] 4. Web: write tests (guided form: new steps, limit of 3, consent, save then link, no save without consent, save failure still shows the link; schema, service results, Turnstile lazy load and reset, states, field errors, flag off; Consultas page; axe es/en light/dark); implement the section, the guided-form saving, the CSP, and the Inbox page; verify `[coder]`
- [ ] 5. Automation & go-live: add the automation specs and variables; enable on n2a and verify; promote and verify `@readonly`; update instructions with measured facts `[coder]`
