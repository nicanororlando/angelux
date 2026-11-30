# Spec: Contacts, Categories & Exchange Rate

> Created: 2026-11-29 · Status: Planning · Order: 16 · Roadmap: Stage 4 - Administration

## Overview

The base of Administration:
- **configurable contacts:** one `Contact` for clients, suppliers, and prospects (company or person; CUIT/CUIL, VAT status, people, custom fields), shared later by Marketing and Sales
- **income/expense categories** seeded by the template
- **finance settings**
- the **daily blue-dollar rate** (average of buy and sell; fetched once a day, last value as fallback, manual override)

## User Stories

- As the owner, I keep clients and suppliers with their CUIT and VAT status, and the fields my template defines.
- As the owner, I see today's blue rate in settings, and every amount converts with the rate of its own day.
- As the owner, I turn a public inquiry into a prospect contact.

## Expected Deliverable

1. n2a: create a company client with a valid CUIT (an invalid checksum is rejected) and a supplier person; filter by kind; custom fields render and validate per the template; "Crear contacto" from an inquiry prefills it.
2. The daily job stores `{ date, buy, sell, average, source }`; on provider failure the last rate stays current and an alert fires; an `OWNER` override is audited; a rate that changes > 30% day over day is flagged and not applied.
3. Gates pass (unit, integration, axe es/en light/dark, e2e); BOLA tests; automation `ui/contacts.spec.ts`.
