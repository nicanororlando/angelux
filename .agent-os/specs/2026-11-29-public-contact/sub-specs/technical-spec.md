# Technical Spec: Public Contact

Security: `security.md` §1 (bots, injection). Contract: `api-conventions.md`.

## Web

- **`ContactSection` (`#contacto`):**
  - `ContactForm` + `ContactChannels`: email `mailto:hola@angelux.io` (confirm); WhatsApp, LinkedIn, Instagram as non-link "Próximamente"
  - the form renders when `features.contactForm` is on; otherwise channels only
- **Schema** (zod; the discriminated union `source: FORM | GUIDED` shares `name`, `locale`, the honeypot, and `submissionId`; shared through `packages/contracts/fixtures/validation-cases.json`): `name` 2-80, `company` 2-120, `email` ≤ 254, `message` 10-2000 (FORM only), `website` (honeypot) empty; GUIDED adds the answers (`businessType`, `need`, `details[]` ≤ 3, `teamSize`, `dailyVolume`, `timeline?`), `phone?`, `email?` (at least one), `note?` ≤ 280, and `consent: true`. Copy in es/en.
- **Guided form saved to the inbox (extends `2026-12-01-hero-whatsapp`; no second flow):** the hero's `InquiryDialog` keeps its steps, reducer, message builder, and `wa.me` link, and gains what the free-audit flows of other studios do well (reference reviewed 2026-12-02: a 4-question audit with business type, team size, "what hurts most, up to 3", daily volume, then contact data):
  - **New step before "¿En qué te podemos ayudar?":** "¿Qué tipo de negocio tenés?", single choice in a 2-column grid, advances on tap. Ids: `wholesale`, `retail`, `food`, `health`, `agro`, `real-estate`, `construction`, `automotive`, `professional-services`, `other`, `no-business-yet` (list and order confirmed in task 1).
  - **New step after team size:** "¿Cuántas consultas o pedidos te entran por día?" with the hint "Por WhatsApp, Instagram, teléfono o en el local.", single choice, grid. Ids: `under-5`, `5-20`, `20-50`, `50-100`, `over-100`.
  - **The details step (multiple choice) allows up to 3**, with "Elegí hasta 3." and the rest disabled once 3 are chosen; options worded as everyday pains (for example "Los pedidos llegan por WhatsApp y se cargan de nuevo a mano"); copy reviewed in task 1.
  - Whether "¿Cuándo te gustaría empezar?" stays (the form grows from 5 to 7 steps) is decided in task 1; the target is "menos de un minuto".
  - **Progress copy:** "Pregunta N de M", "Última pregunta" on the last question, "Último paso" on the contact step, and "Menos de un minuto." under the dialog title.
  - **Last step:** the optional `name` and `note` stay; it adds an optional `phone` (E.164, country selector defaulting to `+54`), an optional `email` (≤ 254), and an unchecked consent checkbox ("Quiero que Angelux guarde mis respuestas y me contacte por WhatsApp o mail"). Under it, the data-use note and the privacy notice link.
  - **Saving:** with consent and a phone or email, pressing "Enviar por WhatsApp" first saves the inquiry (`source: GUIDED`) through `contactService.submit()` and then shows the final screen with the `wa.me` link (a real link the visitor taps, never `window.open`). Without consent nothing is sent and the link shows at once, as today. If saving fails (`unavailable`, `timeout`, `rate_limited`), the link still shows and the screen says the answers were not saved.
  - No invented results or amounts on any screen (DEC-007): the final screen recaps the answers; nothing like "your business loses USD X".
  - The message sent to WhatsApp adds the business type and daily volume to the existing template.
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

- **`inquiries`:** `organizationId` (= `Leads__OrganizationId`), `source` (`FORM GUIDED`, default `FORM` for existing rows), `name`, `company?`, `email?`, `phone?` (E.164), `message?`, `answers?` (`businessType`, `need`, `details[]`, `teamSize`, `dailyVolume`, `timeline?`, `note?`; the guided form's English ids), `consent?` (`givenAt`, `noticeVersion`), `locale`, `status` (`NEW HANDLED`), `handledBy?`, `handledAt?`, `receivedAt`. Additive change to the contract. At least one of `email` or `phone` is required. Indexes `organizationId+status+receivedAt`.
  - Personal data (module contract, DEC-026): the module's export and purge cover `phone`, `email`, and the answers; a person's inquiry can be deleted on request. Logs carry only the opaque inquiry id, never name, phone, or answers.
- **`idempotencyKeys`:** `key` (unique), `payloadHash` (business fields only), `inquiryId`, TTL 48 h.
- **Endpoints:**
  - `POST /api/v1/internal/inquiries`: `AppRolePolicy("Inquiries.Write")`; user tokens → `403`. Same key + same payload → `200` with the same id; different payload → `409 idempotency_conflict`; missing key → `400 idempotency_key_required`
  - `GET /organizations/{id}/inquiries`, `GET .../inquiries/{iid}`, `PATCH .../inquiries/{iid}` `{ status }` (member)
  - The Inbox module is enabled for the Angelux organization (`INBOX` in `configuration.modules`)

## Business UI

`/business/consultas`: a `DataTable` (date, source, name, company, status) with a status and source filter, a detail sheet with the message or the guided-form answers, the phone (with an "Abrir chat" link) and the consent date, and "Marcar como atendida". The navigation entry `inbox` becomes available. Copy in es/en.

## Automation & variables

- **Automation:** `ui/contact.spec.ts` (`@regression` on n2a with Cloudflare test keys: submit → confirmation; guided form with consent → saved, final screen with the `wa.me` link (never followed); prod `@readonly`: render only); `api/contact.spec.ts` (`@regression`: missing token `400`, limit `429`, honeypot `201` with nothing stored, idempotent repeat and conflict, guided without consent `400`, guided stored with its answers).
- **Variables:** `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY`, `Leads__OrganizationId`, `CONTACT_FORM_ENABLED=true`. The WhatsApp number stays the `WHATSAPP_NUMBER` constant of the hero spec.

## Instruction impact

- **Before:** ADR "Turnstile on the contact form" (next DEC).
- **After:** `apps/web/CLAUDE.md` (service result convention), `apps/gateway/CLAUDE.md` (public intake, app-token cache), `delivery.md`, the roadmap.

## Later changes

- `2026-12-01-hero-whatsapp`: WhatsApp is a live link (not "Próximamente"). `components/sections/contact/ContactChannels.tsx` already renders the live channels in the contact section; extend it.
- The privacy notice must say that the guided form stores the answers only with the visitor's consent, what is stored and for how long, and that WhatsApp (Meta) processes what the visitor sends.
