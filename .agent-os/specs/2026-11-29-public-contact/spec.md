# Spec: Public Contact

> Created: 2026-11-29 · Status: Planning · Order: 11 · Roadmap: Stage 1 - Public site

## Overview

The contact section end to end:

- the public form (es/en: name, company, email, message, honeypot, Turnstile)
- the **guided diagnostic**: a 4-question flow (business type, team size, what hurts most, daily volume) plus contact data, inspired by the free-audit flows other studios use. It ends by opening a WhatsApp chat with the answers already written, and the same data is stored as an inquiry so Angelux keeps a record
- the gateway's public `POST /api/v1/contact` (rate limits, idempotency) calling business-svc's **Inbox** module with an app-only token; the form and the diagnostic share it (`source` tells them apart)
- the inquiry stored in the Angelux organization, plus a "Consultas" page in Angelux Business to read and mark them as handled (with the diagnostic answers)

Later specs convert inquiries into contacts (16) and opportunities (22).

## User Stories

- As a prospect, I send a short form and get a clear confirmation, or an error with retry and the direct email.
- As a prospect who prefers WhatsApp, I answer 4 quick questions in under a minute, leave my name and number, and land in a chat with Angelux where my answers are already written.
- As the owner, I see every inquiry in Angelux Business, including the diagnostic answers and the contact's consent, and mark it handled.

## Expected Deliverable

1. n2a: a submission shows the confirmation, and the inquiry appears in `/business/consultas` for the owner; invalid Turnstile → `400 captcha_failed`; the 6th submission per IP in 10 min → `429`; a retry with the same submission id returns the same inquiry; the same id with different content → `409`.
2. n2a: completing the diagnostic shows the result screen with an "Abrir WhatsApp" button whose chat text carries the answers; the inquiry appears in `/business/consultas` with `source: DIAGNOSTIC`, the answers, the phone, and the consent; if the API is down the button still works and the screen says the record was not saved; the same submission id returns the same inquiry.
3. Every form state and every diagnostic step passes axe in es/en and light/dark; e2e mocks Turnstile and the API.
4. Gates and automation (`ui/contact`, `api/contact`) pass; prod form and diagnostic live.
