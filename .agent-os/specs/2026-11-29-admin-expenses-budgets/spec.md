# Spec: Expenses & Budgets

> Created: 2026-11-29 · Status: Planning · Order: 18 · Roadmap: Stage 4 - Administration

## Overview

The spending side of Administration:
- **expenses** with category, supplier, payment method, ARS or USD with the day's blue rate, and an optional receipt (photo or PDF, via the spec 17 Files module)
- **payments made**, allocated to expenses (the spec 17 payments with `direction: OUT`)
- **monthly budgets per category** compared with actual spending

## User Stories

- As the owner, I load an expense from my phone with a photo of the receipt in under a minute.
- As the owner, I see which expenses are still unpaid and register their payment.
- As the owner, I set a monthly budget per category and see at a glance where I'm over.

## Expected Deliverable

1. n2a: register an ARS expense "pagado" with a receipt photo → it stores the day's rate, the payment, and a `CLEAN` file; an unpaid USD expense with a due date appears in "Pendientes".
2. Budgets: set Marketing = ARS 500,000 for the month; two expenses totaling ARS 450,000 show 90% with a warning, a third goes over 100%; "Copiar del mes anterior" works; USD expenses count with their stored rate.
3. Gates pass (unit, integration, axe es/en light/dark, e2e at mobile width); BOLA tests; automation `ui/expenses.spec.ts`.
