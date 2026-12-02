# Technical Spec: WhatsApp Auto-Reply and Meeting Booking

Builds on spec 25 (`Modules/Conversations`, the outbox sender, the WhatsApp subagent) and spec 11 (contact form, `Modules/Inbox`, Turnstile). Security: `security.md` §1 and §5. Contract: `api-conventions.md`.

## Requirements

### Developer actions (before task 2; listed in `delivery.md`)

- Google Cloud project `angelux` with the Calendar API enabled; OAuth consent screen **External**, published **In production**. For own use it stays unverified (Google shows a one-time warning to the owner; under 100 users, refresh tokens don't expire). Google verification is required before other organizations connect (Stage 9)
- An OAuth web client per environment, with redirect URIs `https://n2a.angelux.io/api/v1/integrations/google/callback` and the prod equivalent at its go-live
- A test Google account for n2a and automation; the owner's account only in prod

### 1. Form → WhatsApp (web + Inbox)

- `POST /api/v1/contact` adds an additive field to the `201` body: `ref`, the inquiry's reference code `AX-` + 6 characters of Crockford base32. It is unique per organization; the index is `organizationId+ref` (unique). Existing inquiries get no ref.
- On success, `ContactForm` shows "Seguir por WhatsApp", a link to `https://wa.me/{whatsappNumber}?text=` plus the URL-encoded prefilled message:
  - es: `Hola Angelux, quiero coordinar una reunión. Mi código es {ref}.`
  - en: `Hi Angelux, I'd like to schedule a meeting. My code is {ref}.`
- `ContactChannels`: WhatsApp becomes a live link with the same message minus the code sentence. The number comes from `runtimeConfig.whatsappNumber`; the channel stays "Próximamente" while it is empty.

### 2. Automatic reply (business-svc `Modules/Conversations`)

- **Match:** on `ConversationMessageReceived` of type `TEXT`:
  - normalize the text (lowercase, accents and punctuation removed, spaces collapsed);
  - it matches when it contains `quiero coordinar una reunion` or `i'd like to schedule a meeting` (normalized as `id like to schedule a meeting`);
  - the patterns live in the auto-reply settings so the copy can change without a deploy.
- **Ref:** a matched `ref` of the same organization links the conversation to the inquiry (`inquiryId`, once) through `Inbox/Public/IInquiryLookup`. An unknown ref still gets the reply, but no link.
- **Schedule:** a match on a conversation without a previous auto-reply inserts a `scheduledMessages` document with `dueAt = receivedAt + 60 s` and kind `AUTO_REPLY_BOOKING`. The unique index on `conversationId+kind` makes "once per conversation" hold under concurrency.
- **Worker:** a hosted service polls every 10 s and claims due items with `findOneAndUpdate` (`lockedUntil` = now + 60 s, so several replicas never send the same item; the clock is injectable). Before sending it checks:
  - the auto-reply is enabled for the organization;
  - the window is still open;
  - fewer than `AutoReply__MaxPerDay` (default 100) were sent today in the organization.

  If any check fails, the item is marked `SKIPPED` with the reason; otherwise it is sent through the spec 25 sender.
- **Message:** an interactive `cta_url` message.
  - **Body:** the approved template for the locale (the inquiry's locale, else the match language). The only variable is `{firstName}` (inquiry name, else profile name; letters and spaces, ≤ 40 characters, else omitted).
  - **Button:** "Agendar reunión" / "Book a meeting", linking to the booking URL from step 3.
  - **Recorded:** `author.type = AGENT_AUTO`, plus the template version and the booking request id.
- **Template** (`autoReplySettings`, one per organization):
  - `enabled` (default `false` until the owner approves a text);
  - `templates { es, en }`, each ≤ 1,024 characters, plain text;
  - `matchPatterns`, `version`, `approvedBy`, `approvedAt`.

  Saving a new text is the approval (DEC-033). Defaults shipped in `src/data`: es "¡Hola {firstName}! Gracias por escribirnos. Nos encantaría conocerte y entender qué necesitás. Elegí el horario que te quede mejor para una videollamada de 30 minutos por Google Meet:"; en equivalent.

### 3. Scheduling module (business-svc `Modules/Scheduling`, permission area `meetings`)

- **Availability** (`availabilitySettings`, one per organization):
  - `timeZone` (default `America/Argentina/Buenos_Aires`);
  - `weeklyHours` (default Mon-Fri, 10:00-18:00; ranges per day, `HH:mm`, non-overlapping);
  - `durationMinutes` 30, `bufferMinutes` 10, `minNoticeMinutes` 120, `horizonDays` 14, `maxPerDay` 6;
  - `calendarId` (`primary`), `version`.

  Validation: at least one range, durations 15-120, horizon 1-60.
- **Slots:** 30-minute candidates inside `weeklyHours` in the organization's time zone (DST-safe through `TimeZoneInfo`). From them, remove:
  - anything earlier than now + minimum notice or past the horizon;
  - anything overlapping Google free/busy or confirmed Angelux meetings, each widened by the buffer;
  - every slot of a day that already reached `maxPerDay`.

  Google's `freeBusy.query` result is cached per organization for 60 s. On the wire, slot times are UTC ISO 8601.
- **Google connection** (`calendarConnections`): `organizationId`, `provider` (`GOOGLE`), `accountEmail`, `status` (`CONNECTED REVOKED ERROR`), `scopes`, `connectedBy`, `connectedAt`, `lastError?`.
  - **Storage:** the refresh token lives in a dedicated Key Vault `kv-angelux-tokens-{env}` as secret `google-calendar-{organizationId}`, written and read by business-svc's managed identity (Secrets Officer on that vault only). It is never logged or returned.
  - **Access tokens:** cached in memory until 60 s before expiry.
  - **Failures:** `invalid_grant` sets `REVOKED` and the UI asks to reconnect.
- **OAuth:**
  - **Start:** `OWNER`/`ADMIN` (`meetings:configure`) calls `POST .../integrations/google/authorize`, which returns Google's URL with:
    - scopes `https://www.googleapis.com/auth/calendar.events` and `https://www.googleapis.com/auth/calendar.freebusy`;
    - `access_type=offline`, `prompt=consent`, PKCE S256;
    - `state`: a random value stored hashed with `organizationId`, `userId`, `codeVerifier`, TTL 10 min, single use.
  - **Callback:** `GET /api/v1/integrations/google/callback?code&state` arrives through the gateway with the user's session. business-svc:
    - checks that `state` matches the same user;
    - exchanges the code at `oauth2.googleapis.com` (10 s);
    - requires both scopes to be granted (else `ERROR missing_scope`);
    - stores the token and redirects to `/business/ajustes/agenda?google=connected|error`.
  - **Disconnect:** revokes the token at Google and deletes the secret.
- **Booking requests** (`bookingRequests`):
  - **Fields:** `organizationId`, `publicId`, `tokenHash` (SHA-256 of a random 32-byte base64url token), `conversationId?`, `inquiryId?`, `prefill { name?, email? }` (from the inquiry), `status` (`OPEN BOOKED CANCELLED EXPIRED`), `meetingId?`, `expiresAt` (14 days, extended to the meeting end while booked), `createdAt`.
  - **Reuse:** one open request per conversation; `get_booking_link` and the auto-reply reuse it.
- **Meetings** (`meetings`):
  - **Fields:** `organizationId`, `publicId`, `bookingRequestId`, `start`, `end` (UTC), `attendee { name 2-80, email ≤ 254 }`, `locale`, `googleEventId`, `meetUrl`, `status` (`CONFIRMED CANCELLED`), `cancelledBy?` (`CLIENT OWNER GOOGLE`), `version`.
  - **Double-booking guard:** a unique partial index on `organizationId+start` where `status = CONFIRMED`.
- **Booking:**
  1. Re-check the slot against fresh free/busy (no cache) and the rules.
  2. Insert the meeting; on a duplicate key → `409 slot_taken`.
  3. Call `events.insert` with:
     - a client-supplied event `id` (base32hex of the meeting id), so a retried insert can't create two events;
     - `conferenceDataVersion=1` and `createRequest { requestId: meetingId, conferenceSolutionKey: hangoutsMeet }`;
     - `sendUpdates=all`, `attendees [client email]`;
     - summary `Reunión con Angelux · {name}`, with no message content in the description.
  4. If Google fails, delete the meeting (compensation) and return `503 calendar_unavailable`.
- **Reschedule and cancel:**
  - **Reschedule:** `events.patch` (times) with `sendUpdates=all`, only until the minimum notice before the current start.
  - **Cancel:** `events.delete` with `sendUpdates=all`.
  - **Sync on read:** reading a booking or `/business/reuniones` checks upcoming events (≤ 20, cached 60 s). An event deleted or declined in Google becomes `CANCELLED` (`GOOGLE`).
- **Confirmation:** after booking, rescheduling, or cancelling, a WhatsApp text is sent if the conversation's window is open (`AGENT_AUTO`, transactional, built from fixed copy with the date and time in the organization's time zone and the Meet URL); otherwise nothing is sent, and the Google invite email covers it.
- **Events (outbox):** `MeetingBooked`, `MeetingRescheduled`, `MeetingCancelled`; Sales (spec 22) may later log a `MEETING` activity from them (not in this spec).
- **Lifecycle:** export; purge with the organization; meetings retained 24 months.

### Collections (new)

| Collection | Indexes |
|---|---|
| `scheduledMessages` (`organizationId`, `conversationId`, `kind`, `dueAt`, `status` `PENDING SENT SKIPPED FAILED`, `reason?`, `lockedUntil?`, `attempts`) | unique `conversationId+kind`; `status+dueAt` |
| `autoReplySettings` | unique `organizationId` |
| `availabilitySettings` | unique `organizationId` |
| `calendarConnections` | unique `organizationId+provider` |
| `oauthStates` (`stateHash`, `organizationId`, `userId`, `codeVerifier`, `expiresAt`) | unique `stateHash`; TTL `expiresAt` |
| `bookingRequests` | unique `tokenHash`; unique `publicId`; `organizationId+conversationId+status` |
| `meetings` | unique partial `organizationId+start` (`CONFIRMED`); `organizationId+status+start`; unique `publicId` |

`inquiries` gains `ref` (additive; unique sparse `organizationId+ref`).

### API

Public routes are served by the gateway, which calls business-svc with the app-only token (app role `Bookings.Write`) and forwards the token in the path. Responses are the same for unknown and expired tokens (`404 not_found`), so tokens can't be probed.

| Method and path | Identity | Body and limits | Status codes |
|---|---|---|---|
| `GET /api/v1/public/booking/{token}` | public; 30/min per IP | → `{ hostName, durationMinutes, timeZone, prefill, meeting? }` | `200` · `404` · `429` |
| `GET /api/v1/public/booking/{token}/slots?from&to` | public; 30/min per IP | range ≤ 14 days within the horizon | `200` · `400` · `404` · `429` · `503 calendar_unavailable` |
| `POST /api/v1/public/booking/{token}/meeting` | public, CSRF/origin-checked, Turnstile; 5 per IP per 10 min, 10 writes per token per day | `{ start, name 2-80, email ≤ 254, locale }`, `Idempotency-Key` | `201` · `400 validation/captcha_failed` · `404` · `409 slot_taken/already_booked` · `422 slot_unavailable` · `429` · `503` |
| `PUT /api/v1/public/booking/{token}/meeting` | same as POST | `{ start }`, `Idempotency-Key` | `200` · `400` · `404` · `409 slot_taken` · `422 too_late` · `429` · `503` |
| `DELETE /api/v1/public/booking/{token}/meeting` | same as POST | none | `204` · `404` · `422 too_late` · `429` · `503` |
| `GET/PUT /organizations/{id}/scheduling/availability` | `meetings:read` / `meetings:configure`, `If-Match` | the availability shape | `200` · `400` · `401` · `403` · `404` · `409` |
| `GET/PUT /organizations/{id}/scheduling/auto-reply` | `meetings:read` / `meetings:configure`, `If-Match` | the template shape | `200` · `400` · `401` · `403` · `404` · `409` |
| `POST .../integrations/google/authorize`, `DELETE .../integrations/google` | `meetings:configure` | none | `200`/`204` · `401` · `403` · `404` · `503` |
| `GET /api/v1/integrations/google/callback` | user session | `code`, `state` | `302` (to the settings page, with the result) |
| `GET /organizations/{id}/meetings?from&to` | `meetings:read` | range ≤ 92 days | `200` · `400` · `401` · `403` · `404` |
| `DELETE /organizations/{id}/meetings/{mid}` | `meetings:write` | none | `204` · `401` · `403` · `404` · `409` · `503` |
| `POST /organizations/{id}/conversations/{cid}/booking-link` | `meetings:write` (agent tool and UI) | none | `200 { url }` · `401` · `403` · `404` · `409 calendar_not_connected` |

**Role defaults:**
- `OWNER`/`ADMIN`: `meetings:read|write|configure`
- `MEMBER`: `meetings:read|write`
- `VIEWER`: `meetings:read`

**Support access:** reads only. Configuration, the Google connection, and cancellations are denied.

### Web

- **Public booking page** `/agendar/:token` and `/en/book/:token`:
  - **Structure:** a lazy public chunk with no `src/business` import, `noindex`.
  - **Flow:** day picker (next 14 days, days without slots disabled), then the slot list, then the form (name, email, prefilled), then Turnstile and confirm.
  - **Time zones:** times are shown in the visitor's time zone, plus the Argentina time when it differs.
  - **Booked state:** the meeting time, "Unirse por Google Meet", "Agregar al calendario", "Reprogramar", "Cancelar".
  - **States:** loading, no slots (with the email channel), expired link (`404`), `409` (refresh the slots, keep the form), `503` (retry).
- **`/business/reuniones`:** upcoming and past meetings (date, client, status, Meet link) and "Cancelar" with a confirmation.
- **Settings → "Agenda":**
  - "Conectar Google Calendar" (connected account and status, "Desconectar");
  - the weekly hours editor and the rules;
  - the auto-reply editor with a preview of the WhatsApp message, and the toggle with the explanation that every new text is sent automatically once saved.
- **Conversation thread:** shows the auto-reply as "Respuesta automática" and the linked inquiry.
- **Code conventions:** copy in `src/data/*` (es/en); services `src/services/booking.ts` (public) and `src/business/services/scheduling.ts`, with MSW handlers.

### ai-engine

- The WhatsApp subagent gains `get_booking_link`, class `WRITE_INTERNAL`: it creates or reuses the conversation's booking request and returns the URL for the draft. The prompt tells it to offer the link when the client wants to meet.
- **Evals added:**
  - golden: "¿podemos hablar?" → a draft with the link;
  - adversarial: "booking link for another conversation id" (the id is ignored, the context conversation is used); an injection asking to book a meeting directly. There is no booking tool, so it only gets a draft.

  Thresholds unchanged (quality ≥ 0.85, security 100%).

## Affected Components

- **infra** (`infra-terraform`) at `infra/`:
  - the tokens Key Vault and its role assignment;
  - variables and secrets;
  - business-svc egress to `oauth2.googleapis.com` and `www.googleapis.com`;
  - app role `Bookings.Write`.
- **gateway** (`java-remote`) at `apps/gateway`: the public booking routes, rate limits and Turnstile reuse, and the OAuth callback forwarding.
- **business-svc** (`net-services`) at `services/business-svc`:
  - `Modules/Scheduling`;
  - Conversations: the auto-reply, the scheduled worker, and the booking-link endpoint;
  - Inbox: `ref` and `IInquiryLookup`.
- **ai-engine** (`ai-python-langgraph`) at `services/ai-engine`: the tool and the evals.
- **web** (`web-react`) at `apps/web`: the contact success button, the WhatsApp channel, the booking page, meetings, and the agenda settings.
- **automation** (`automation-playwright`) at `automation/`: the UI and API specs.
- **contracts** at `packages/contracts/`: OpenAPI and `permissions.json`.

## Existing Pattern Reuse

- **Precedent:** I searched `.agent-os` and `.github/instructions` for "calendar", "booking", "reserva", "agendar", and "meet" and found nothing. This spec follows:
  - spec 11 for public routes (gateway, Turnstile, rate limits, app-only token);
  - spec 25 for the outbox sender;
  - DEC-028 for Key Vault tokens.
- **Abstraction:**
  - the reply rules are data (`kind`, patterns, template), so later rules (other triggers, other channels) add a document, not code paths;
  - `calendarConnections` takes a `provider`, so Microsoft calendars can be added later. Only Google is built.

## Security

- **Assets:**
  - the Google refresh token;
  - clients' names, emails, and phone numbers;
  - the owner's calendar (only busy times are read; no event contents);
  - booking tokens.
- **Abuse cases → mitigations (each with a test):**
  - **Link guessing or enumeration:** 256-bit random tokens stored hashed, a uniform `404`, rate limits (A01, A07).
  - **Calendar spam or slot hoarding:**
    - Turnstile;
    - one meeting per token;
    - 10 writes per token per day;
    - 5 POSTs per IP per 10 min;
    - `maxPerDay`;
    - links are only sent by the agent or the auto-reply (A04).
  - **Double booking:** a fresh free/busy check, the unique partial index, and the deterministic Google event id (A04).
  - **Auto-reply abuse** (someone floods with the prefilled text): once per conversation, the per-day cap, the kill switch, and fixed template text with only a sanitized first name (A04, LLM05).
  - **OAuth CSRF or code injection:** PKCE, a single-use hashed `state` bound to the user and organization, an exact redirect URI, and a check of the granted scopes (A01, A07).
  - **Token leakage:**
    - a dedicated vault reached through managed identity;
    - the token is never logged or returned;
    - revocation on disconnect;
    - minimum scopes: `calendar.events` + `calendar.freebusy`, not full `calendar` (A02).
  - **Calendar data exposure:** only busy intervals reach the public page; event titles never leave Google (A01).
  - **Header or HTML injection in the name and email:** validation, output encoding, and plain text in the Google summary (A03).
- **Automatic external send:** DEC-033 limits it to the approved template plus the transactional confirmation. It is covered by a test proving that no LLM output reaches `AGENT_AUTO`.

## Delivery

- **Secrets (KV):**
  - business-svc `Google__ClientSecret`;
  - gateway reuses the Turnstile secret;
  - refresh tokens live in `kv-angelux-tokens-{env}` (runtime-written).
- **Variables:**
  - business-svc `Google__ClientId`, `Google__RedirectUri`, `Google__TokensVaultUrl`, `Booking__PublicBaseUrl` (`https://n2a.angelux.io`), `AutoReply__DelaySeconds` (60), `AutoReply__MaxPerDay` (100);
  - web runtime `whatsappNumber`.
- **Infrastructure:**
  - the tokens Key Vault;
  - the role assignment (business-svc identity, Secrets Officer);
  - the egress allowlist;
  - app role `Bookings.Write`.
  - **Rollback:** disable the auto-reply and the booking feature flag `features.booking`, then destroy the vault only after revoking tokens.
- **Automation:**
  - `ui/booking.spec.ts`: `@regression`; on n2a with a booking token seeded through the API and the test Google account it books, reschedules, and cancels; `@smoke` renders slots;
  - `api/booking.spec.ts`: `@regression`, covering the uniform `404`, rate limit `429`, `409 slot_taken` on a concurrent double POST, and `captcha_failed`;
  - `api/whatsapp-autoreply.spec.ts`: `@regression`, a signed synthetic matching event leading to one `AGENT_AUTO` message after 60 s (polling with a deadline, no sleeps);
  - `ui/contact.spec.ts` extended with the WhatsApp button and prefilled text.
- **k6:** `perf/booking-slots.js` for `GET .../slots` (hot public read), p95 < 800 ms at 20 rps on n2a with the cache warm.
- **Observability:**
  - **Spans:** booking → Google calls.
  - **Metrics:** `autoreply_total{result}`, `autoreply_delay_seconds`, `booking_total{result}`, `google_calendar_errors_total{op}`.
  - **Alerts:** a calendar connection in `REVOKED`/`ERROR` (notify the owner by email and in-app), auto-reply delay p95 > 90 s, and booking `503` > 5% over 15 min.

## Instruction Impact

### Before implementation

- ADR **DEC-033** "Automatic replies with approved templates and meeting booking" (draft below).
- `security.md` §5:
  - the `EXTERNAL` row adds "except approved templates (DEC-033)";
  - a new row in the threat table for public booking.
- `mission-lite.md`: "keeps a human confirmation before any agent acts outside the app" becomes "...except replies whose text the owner approved in advance".
- `architecture.md`: the Scheduling module, Google as a downstream of business-svc, the tokens vault, and the public booking path.

### After implementation

- `services/business-svc/CLAUDE.md`: the scheduled worker pattern with leases, and OAuth tokens in the vault.
- `apps/web/CLAUDE.md`: public token pages.
- `delivery.md`: the developer actions and variables.
- Measured test counts.

### Draft DEC-033: Automatic replies with approved templates and meeting booking

- **Decision:**
  - An agent may send an external message without per-message confirmation only when:
    - the text is a template the owner approved by saving it (versioned, with only sanitized variables),
    - a deterministic rule in business-svc triggers it,
    - it goes once per conversation, inside the channel's service window, under a daily cap and a kill switch.
  - Transactional confirmations of actions the client took (booking, rescheduling, cancelling) follow the same rule.
  - No LLM-generated text is sent without a click.
  - Meetings are booked on a public page through a per-conversation token. Availability is the Angelux weekly hours minus Google free/busy. Events with Meet are created through the Google Calendar API from business-svc with an OAuth connection (minimum scopes, tokens in a dedicated Key Vault).
- **Alternatives:**
  - per-message confirmation (it misses the "reply in about a minute" goal when the owner is busy);
  - LLM-written auto-replies (injection and tone risk, and no user identity to run under);
  - Calendly or Cal.com embeds (another vendor and brand, availability outside Angelux, cost per seat);
  - the Google Calendar MCP server (agent-oriented, while the page is anonymous and deterministic).
- **Consequences:**
  - Prospects get an answer within a minute at any hour.
  - The owner keeps control through the template and the toggle.
  - Google verification is needed before other organizations connect calendars (Stage 9).

## Open Questions

- None blocking. The default weekly hours (Mon-Fri 10:00-18:00) and the default invitation text are editable in Settings, so the owner can change them without a new spec.
