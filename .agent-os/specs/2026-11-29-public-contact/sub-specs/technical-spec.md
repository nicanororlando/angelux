# Technical Spec: Public Contact

Security: `security.md` §1 (bots, injection). Contract: `api-conventions.md`.

## Web

- **`ContactSection` (`#contacto`):**
  - `ContactForm` + `ContactChannels`: email `mailto:hola@angelux.io` (confirm); WhatsApp, LinkedIn, Instagram as non-link "Próximamente"
  - the form renders when `features.contactForm` is on; otherwise channels only
- **Schema** (zod, shared through `packages/contracts/fixtures/validation-cases.json`): `name` 2-80, `company` 2-120, `email` ≤ 254, `message` 10-2000, `website` (honeypot) empty. Copy in es/en.
- **`contactService.submit()`:**
  - relative `POST /api/v1/contact` with `X-Requested-With` and `Idempotency-Key` = `submissionId` (a UUID per form instance, kept on retry); 10 s timeout
  - returns `{ ok: true, id } | { ok: false, reason: validation|captcha|rate_limited|unavailable|timeout, fields? }`; never throws; no form values in telemetry
- **Turnstile:**
  - loaded lazily when the section enters the viewport (`api.js`, `language` = locale, `interaction-only`); site key from `runtimeConfig`
  - the widget is reset after every attempt (tokens are single-use)
  - e2e mocks the widget and the API (no external calls)
- **States:** sending (`aria-busy`), success (`role="status"`, focused), failure (`role="alert"`, "Reintentar", mailto); server field errors mapped onto the fields. The data-use note under the button, with the privacy notice ("próximamente") as text until the public polish.
- **CSP:** `script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com` (the ADR in task 1).

## Gateway

`POST /api/v1/contact`:
- public in the security chain, but CSRF/origin-checked; ≤ 8 KB
- honeypot filled → `201` with a random id, nothing stored
- Turnstile `siteverify` (secret from Key Vault, `remoteip`, hostname check; 3 s; breaker): failure → `400 captcha_failed`, down → `503`
- rate limits: 5 per IP per 10 min, 3 per email per hour
- an app-only token (client credentials, `web-bff` with app role `Inquiries.Write`, cached until 60 s before expiry) to business-svc `POST /api/v1/internal/inquiries`, forwarding `Idempotency-Key`

## business-svc `Modules/Inbox`

- **`inquiries`:** `organizationId` (= `Leads__OrganizationId`), `name`, `company`, `email`, `message`, `locale`, `status` (`NEW HANDLED`), `handledBy?`, `handledAt?`, `receivedAt`. Indexes `organizationId+status+receivedAt`.
- **`idempotencyKeys`:** `key` (unique), `payloadHash` (business fields only), `inquiryId`, TTL 48 h.
- **Endpoints:**
  - `POST /api/v1/internal/inquiries`: `AppRolePolicy("Inquiries.Write")`; user tokens → `403`. Same key + same payload → `200` with the same id; different payload → `409 idempotency_conflict`; missing key → `400 idempotency_key_required`
  - `GET /organizations/{id}/inquiries`, `GET .../inquiries/{iid}`, `PATCH .../inquiries/{iid}` `{ status }` (member)
  - The Inbox module is enabled for the Angelux organization (`INBOX` in `configuration.modules`)

## Business UI

`/business/consultas`: a `DataTable` (date, name, company, status) with a status filter, a detail sheet with the message, and "Marcar como atendida". The navigation entry `inbox` becomes available. Copy in es/en.

## Automation & variables

- **Automation:** `ui/contact.spec.ts` (`@regression` on n2a with Cloudflare test keys: submit → confirmation; prod `@readonly`: render only); `api/contact.spec.ts` (`@regression`: missing token `400`, limit `429`, honeypot `201` with nothing stored, idempotent repeat and conflict).
- **Variables:** `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `Leads__OrganizationId`, `CONTACT_FORM_ENABLED=true`.

## Instruction impact

- **Before:** ADR "Turnstile on the contact form" (next DEC).
- **After:** `apps/web/CLAUDE.md` (service result convention), `apps/gateway/CLAUDE.md` (public intake, app-token cache), `delivery.md`, the roadmap.

## Later changes

- `2026-12-01-hero-whatsapp`: WhatsApp is a live link (not "Próximamente"). `components/sections/contact/ContactChannels.tsx` already renders the live channels in the contact section; extend it.
- The privacy notice must say that the guided form stores nothing and that WhatsApp (Meta) processes what the visitor sends.
