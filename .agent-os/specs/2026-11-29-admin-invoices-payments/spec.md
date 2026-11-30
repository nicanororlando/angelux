# Spec: Invoices & Payments

> Created: 2026-11-29 · Status: Planning · Order: 17 · Roadmap: Stage 4 - Administration

## Overview

The internal register of issued invoices (ARCA electronic invoicing comes later, Stage 9):
- **invoices** with lines, VAT rates, server-computed totals, ARS or USD, and the day's blue rate stored when the invoice is registered
- **payments received** (partial or total), allocated to one or more invoices
- **file attachments** (the official PDF): direct upload to private Blob Storage, validated and malware-scanned before use
- overdue invoices computed in the organization's time zone, and the invoice history on the client contact

## User Stories

- As the owner, I register the invoices I issued, with their lines and VAT, and see what each client owes me.
- As the owner, I register a partial collection and the balance updates; when the balance reaches zero, the invoice is paid.
- As the owner, I attach the official PDF and download it later safely.

## Expected Deliverable

1. n2a: create a USD invoice with two lines (21% and 10.5%) → totals match the shared fixture; register it (`SENT`) → the rate of its issue date is stored; a partial payment leaves a balance; the second payment marks it `PAID`; past the due date with a balance it shows "Vencida".
2. Upload a PDF → it becomes usable only after the scan; a renamed executable or an 11 MB file is rejected; downloads come through the gateway as attachments.
3. Gates pass (unit, integration, axe es/en light/dark, e2e); BOLA and upload security tests; automation `ui/invoices.spec.ts` and `security/uploads.spec.ts`.
