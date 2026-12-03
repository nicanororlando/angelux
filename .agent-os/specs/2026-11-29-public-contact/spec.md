# Spec: Public Contact

> Created: 2026-11-29 · Status: Planning · Order: 11 · Roadmap: Stage 1 - Public site

## Overview

The contact section end to end:

- the public form (es/en: name, company, email, message, honeypot, Turnstile)
- the hero's **guided WhatsApp form** (`2026-12-01-hero-whatsapp`) saves its answers as an inquiry when the visitor consents, so Angelux keeps a record; it also gains two questions (business type, daily volume), "up to 3" pains, and phone and email fields, following the free-audit flows other studios use
- the gateway's public `POST /api/v1/contact` (rate limits, idempotency) calling business-svc's **Inbox** module with an app-only token; the form and the guided form share it (`source` tells them apart)
- the inquiry stored in the Angelux organization, plus a "Consultas" page in Angelux Business to read and mark them as handled (with the guided-form answers)

Later specs convert inquiries into contacts (16) and opportunities (22).

## User Stories

- As a prospect, I send a short form and get a clear confirmation, or an error with retry and the direct email.
- As a prospect who prefers WhatsApp, I answer a few quick questions in under a minute, leave my number, and land in a chat with Angelux where my answers are already written; Angelux keeps my answers only if I agree.
- As the owner, I see every inquiry in Angelux Business, including the guided-form answers and the contact's consent, and mark it handled.

## Expected Deliverable

1. n2a: a submission shows the confirmation, and the inquiry appears in `/business/consultas` for the owner; invalid Turnstile → `400 captcha_failed`; the 6th submission per IP in 10 min → `429`; a retry with the same submission id returns the same inquiry; the same id with different content → `409`.
2. n2a: finishing the guided form with consent saves the inquiry (`source: GUIDED`, answers, phone or email, consent date) and then shows the `wa.me` link with the answers; without consent nothing is saved and the link shows as before; if the API is down the link still shows and the screen says the answers were not saved; the same submission id returns the same inquiry.
3. Every form state and every guided-form step passes axe in es/en and light/dark; e2e mocks Turnstile and the API.
4. Gates and automation (`ui/contact`, `api/contact`) pass; prod form and guided-form saving live.
