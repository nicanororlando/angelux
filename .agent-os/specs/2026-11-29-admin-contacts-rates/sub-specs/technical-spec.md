# Technical Spec: Contacts, Categories & Exchange Rate

## business-svc `Modules/Contacts`

- **`contacts`:**
  - `kinds[]` (⊆ `configuration.contactKinds`: `CLIENT SUPPLIER PROSPECT`); `legalType` (`COMPANY PERSON`); `name` 1-160
  - `taxId?` (CUIT/CUIL: 11 digits, mod-11 checksum, stored without dashes, shown `XX-XXXXXXXX-X`); `vatStatus?` (`RESPONSABLE_INSCRIPTO MONOTRIBUTISTA EXENTO CONSUMIDOR_FINAL NO_RESPONSABLE`)
  - `email?`, `phone?`, `address? { street, city, province, postalCode }`, `website?`, `notes?` (≤ 4,000, plain text), `tags[]`
  - `people[] { id, name, role?, email?, phone? }` (≤ 20), `customFields` (validated, `appliesTo: CONTACT`), `source?` (`INQUIRY MANUAL IMPORT`), `inquiryId?`
  - indexes `organizationId+kinds+name`, `organizationId+taxId` (unique when present), text on `name`
- **Endpoints:**
  - CRUD + list (filters `kind`, `legalType`, `vatStatus`, `tag`, `search`)
  - `POST contacts/from-inquiry/{inquiryId}` (prospect, marks the inquiry `HANDLED`)
  - delete blocked when invoices, expenses, or payments reference the contact (`409 has_linked_records`, spec 17-18 extend the counts)
- **`Public/IContactLookup`** for Finance, Marketing, and Sales (Sales extends it with `EnsureKind` in spec 22).

## business-svc `Modules/Finance` (part 1)

- **`categories`:** `type` (`INCOME EXPENSE`), `name` `{ es, en }`, `color` (a `chart-*` alias), `archived`; seeded from the template on configuration; unique `organizationId+type+name.es`.
- **`financeSettings`** (one per organization): `defaultCurrency` (`ARS USD`, mirrors the organization), `displayCurrency` (`ARS USD BOTH`).
- **`exchangeRates`** (global, not per organization): `{ date (YYYY-MM-DD, America/Argentina/Buenos_Aires), pair: USD_ARS_BLUE, buy, sell, average, source, fetchedAt, status: OK|FLAGGED|MANUAL }`, unique `date+pair`. Organization overrides go to `exchangeRateOverrides { organizationId, date, average, by, reason }`.
- **`ExchangeRateJob`** (`BackgroundService`):
  - daily at 18:00 local + retries at 19:00/20:00; also on startup if today is missing
  - typed client: 5 s timeout, resilience handler, host allowlist (`ExchangeRates__ProviderUrl`)
  - validates the schema and bounds (0 < buy ≤ sell; change ≤ 30% vs the last `OK`, else `FLAGGED` + alert)
  - single-instance lock (a MongoDB lease document)
- **`IExchangeRates.GetAverage(date, organizationId)`:** override → that day's `OK`/`MANUAL` → the last earlier `OK` (fallback; logged).
- **Endpoints:** `GET exchange-rates?from&to`, `GET exchange-rates/today`, `PUT organizations/{id}/exchange-rate-overrides/{date}` (`OWNER`, audited); categories CRUD; finance settings `GET/PATCH`.
- **Money:** `Money { amount: decimal (string on the wire, 2 decimals), currency }`; conversion helpers in `Common/Money` (round half-even); a property test that ARS → USD → ARS round-trips within 0.01.

## Web

- **`/business/contactos`:** list (kind tabs, filters, search), detail (data, people, custom fields; history sections for invoices and expenses appear in specs 17-18), form with CUIT mask and validation, VAT status select. The Consultas page gets "Crear contacto".
- **Settings → Finanzas:** categories (by type, archive), default and display currency, today's rate (source, time, status) and the override form (`OWNER`).
- **Formatting:** `Intl.NumberFormat(locale, { style: 'currency', currency })`; ARS shown as `$`, USD as `US$`.

## Open question (task 1)

Choose the rate provider: DolarApi (`/v1/dolares/blue`) or Bluelytics (`/v2/latest`). Verify the terms of use, uptime, and response shape; record it in DEC-017.

## Notes

- The rate client follows `services/business-svc/CLAUDE.md` §6 (typed client, resilience, response validation).
- **Instruction impact (after):** the roadmap.
