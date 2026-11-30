# Spec: Public Contact

> Created: 2026-11-29 · Status: Planning · Order: 11 · Roadmap: Stage 1 - Public site

## Overview

The contact section end to end:

- the public form (es/en: name, company, email, message, honeypot, Turnstile)
- the gateway's public `POST /api/v1/contact` (rate limits, idempotency) calling business-svc's **Inbox** module with an app-only token
- the inquiry stored in the Angelux organization, plus a "Consultas" page in Angelux Business to read and mark them as handled

Later specs convert inquiries into contacts (16) and opportunities (22).

## User Stories

- As a prospect, I send a short form and get a clear confirmation, or an error with retry and the direct email.
- As the owner, I see every inquiry in Angelux Business and mark it handled.

## Expected Deliverable

1. n2a: a submission shows the confirmation, and the inquiry appears in `/business/consultas` for the owner; invalid Turnstile → `400 captcha_failed`; the 6th submission per IP in 10 min → `429`; a retry with the same submission id returns the same inquiry; the same id with different content → `409`.
2. Every form state passes axe in es/en and light/dark; e2e mocks Turnstile and the API.
3. Gates and automation (`ui/contact`, `api/contact`) pass; prod form live.
