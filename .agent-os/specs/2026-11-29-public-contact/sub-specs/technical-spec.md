# Technical Spec: Public Contact

Security: `security.md` §1 (bots, injection). Contract: `api-conventions.md`.

## Web

- **`ContactSection` (`#contacto`):**
  - `ContactForm` + `ContactChannels`: email `mailto:hola@angelux.io` (confirm); WhatsApp, LinkedIn, Instagram as non-link "Próximamente"
  - the form renders when `features.contactForm` is on; otherwise channels only
- **Schema** (zod; the discriminated union `source: FORM | DIAGNOSTIC` shares `name`, `locale`, the honeypot, and `submissionId`; shared through `packages/contracts/fixtures/validation-cases.json`): `name` 2-80, `company` 2-120, `email` ≤ 254, `message` 10-2000 (FORM only), `website` (honeypot) empty; DIAGNOSTIC adds the answers, `phone`, optional `email`, and `consent: true`. Copy in es/en.
- **Guided diagnostic (`DiagnosticFlow`, in `#contacto`, behind `features.diagnostic`):**
  - **Steps** (progress bar, "Pregunta N de 4", "4 preguntas, menos de un minuto", "Atrás" on every step; single-choice steps advance on tap, the multi-select step has a "Continuar" disabled until one option is chosen):
    1. `businessType`, one of: `WHOLESALE_DISTRIBUTOR`, `RETAIL_ECOMMERCE`, `FOOD_SERVICE`, `HEALTHCARE`, `AGRIBUSINESS`, `REAL_ESTATE`, `CONSTRUCTION`, `AUTOMOTIVE`, `PROFESSIONAL_SERVICES`, `OTHER` (the list and order are confirmed in task 1; priority sectors first)
    2. `teamSize`: `SOLO`, `2_5`, `6_15`, `16_50`, `OVER_50`
    3. `pains[]`, up to 3 of: `PRICE_UPDATES_SLOW`, `UNKNOWN_MARGIN_BY_PRODUCT`, `MANUAL_SUPPLIER_INVOICES`, `ORDERS_RETYPED` (taken on paper or WhatsApp and typed again), `STOCK_MISMATCH`, `MANUAL_COLLECTIONS`, `MANUAL_APPOINTMENTS`, `REPETITIVE_CUSTOMER_QUESTIONS`, `OTHER` (copy per option in es/en, voseo)
    4. `dailyVolume`: `UNDER_5`, `5_20`, `20_50`, `50_100`, `OVER_100` (inquiries or orders per day, any channel)
  - **Contact step:** `name` 2-80, `phone` (E.164, country selector defaulting to `+54`, validated with the same fixtures), `email` optional ≤ 254, `company` optional, an unchecked consent checkbox ("Acepto que Angelux me contacte por WhatsApp o mail sobre mi consulta") and the data-use note with the privacy notice. No data is sent without the consent.
  - **Result screen:** a qualitative summary of the answers and an "Abrir WhatsApp" button (`https://wa.me/<number>?text=<encoded summary>`; number from `runtimeConfig.whatsappNumber`, never in code). The button is a real user click, so popup blockers do not interfere. Copy states that results are orientative; no amounts, no "based on real audits", no invented metrics (DEC-007). Any illustrative example is labeled "ejemplo".
  - **Order:** the inquiry is saved first, then the result screen shows. If saving fails (`unavailable`, `timeout`, `rate_limited`), the WhatsApp button still works and the screen says the record was not saved.
  - The chat text is built from fixed copy plus the enum labels and `name`; free text is never put into the URL beyond the name, which is encoded.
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
- rate limits: 5 per IP per 10 min (shared by both sources), 3 per email per hour, 3 per phone per hour
- an app-only token (client credentials, `web-bff` with app role `Inquiries.Write`, cached until 60 s before expiry) to business-svc `POST /api/v1/internal/inquiries`, forwarding `Idempotency-Key`

## business-svc `Modules/Inbox`

- **`inquiries`:** `organizationId` (= `Leads__OrganizationId`), `source` (`FORM DIAGNOSTIC`, default `FORM` for existing rows), `name`, `company?`, `email?`, `phone?` (E.164), `message?`, `diagnostic?` (`businessType`, `teamSize`, `pains[]`, `dailyVolume`), `consent?` (`givenAt`, `noticeVersion`), `locale`, `status` (`NEW HANDLED`), `handledBy?`, `handledAt?`, `receivedAt`. Additive change to the contract. At least one of `email` or `phone` is required. Indexes `organizationId+status+receivedAt`.
  - Personal data (module contract, DEC-026): the module's export and purge cover `phone`, `email`, and the answers; a person's inquiry can be deleted on request. Logs carry only the opaque inquiry id, never name, phone, or answers.
- **`idempotencyKeys`:** `key` (unique), `payloadHash` (business fields only), `inquiryId`, TTL 48 h.
- **Endpoints:**
  - `POST /api/v1/internal/inquiries`: `AppRolePolicy("Inquiries.Write")`; user tokens → `403`. Same key + same payload → `200` with the same id; different payload → `409 idempotency_conflict`; missing key → `400 idempotency_key_required`
  - `GET /organizations/{id}/inquiries`, `GET .../inquiries/{iid}`, `PATCH .../inquiries/{iid}` `{ status }` (member)
  - The Inbox module is enabled for the Angelux organization (`INBOX` in `configuration.modules`)

## Business UI

`/business/consultas`: a `DataTable` (date, source, name, company, status) with a status and source filter, a detail sheet with the message or the diagnostic answers, the phone (with an "Abrir chat" link) and the consent date, and "Marcar como atendida". The navigation entry `inbox` becomes available. Copy in es/en.

## Automation & variables

- **Automation:** `ui/contact.spec.ts` (`@regression` on n2a with Cloudflare test keys: submit → confirmation; diagnostic → result screen and WhatsApp link; prod `@readonly`: render only); `api/contact.spec.ts` (`@regression`: missing token `400`, limit `429`, honeypot `201` with nothing stored, idempotent repeat and conflict, diagnostic without consent `400`, diagnostic stored with its answers).
- **Variables:** `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `Leads__OrganizationId`, `CONTACT_FORM_ENABLED=true`, `DIAGNOSTIC_ENABLED=true`, `WHATSAPP_NUMBER` (the business number in international format, public, confirmed in task 1).

## Instruction impact

- **Before:** ADR "Turnstile on the contact form" (next DEC).
- **After:** `web.overview` (service result convention), `gateway.overview` (public intake, app-token cache), `delivery.md`, the roadmap.
