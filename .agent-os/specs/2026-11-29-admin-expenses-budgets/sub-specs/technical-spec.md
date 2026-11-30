# Technical Spec: Expenses & Budgets

Builds on specs 16 (contacts, categories, rates, `Money`) and 17 (payments, Files).

## business-svc `Modules/Finance` (part 3)

- **`expenses`:**
  - `date`, `description` 1-300, `amount` + `currency` (`ARS USD`), `vatAmount?`, `categoryId` (`EXPENSE`), `supplierId?` (a contact with kind `SUPPLIER`), `paymentMethod` (`CASH TRANSFER CARD MERCADO_PAGO CHECK OTHER`), `dueDate?`, `notes?` (≤ 2,000)
  - `state`: `DRAFT RECORDED` (`DRAFT` is created only by the Administration agent in spec 20 and is excluded from every total until a human records it)
  - `exchangeRate { date, average, source }` snapshot taken when recorded; `paidAmount`, `balance`, `paymentStatus` (`UNPAID PARTIAL PAID`, server-computed)
  - `receiptFileIds[]` (≤ 5, Files `ownerType: EXPENSE`), `campaignId?` (reserved for spec 21), `createdBy` (`USER AGENT`)
  - indexes `organizationId+date`, `organizationId+categoryId+date`, `organizationId+paymentStatus+dueDate`
- **"Ya pagado"** on create: records the expense and an `OUT` payment for the full amount in one transaction.
- **Payments:** spec 17 payments accept `direction: OUT` with `allocations[].documentType: EXPENSE` (same rules: balance, `appliedRate`, transaction, `version`). Changing the amount or currency of a `RECORDED` expense with payments → `409 has_payments`.
- **`budgets`:** `{ month (YYYY-MM), categoryId, amount, currency, warnAtPercent (default 80) }`, unique `organizationId+month+categoryId`.
- **`GET budgets/{month}/summary`** → per category `{ budget, actual, remaining, percent, state: OK|WARNING|OVER }`; `actual` sums the month's `RECORDED` expenses (organization time zone), converted to the budget currency with each expense's **stored** rate. `POST budgets/{month}/copy-from/{previousMonth}`.
- **Endpoints:** `expenses` CRUD + list (filters `categoryId`, `supplierId`, `paymentStatus`, `state`, `from`, `to`, `currency`; totals per currency), `POST expenses/{id}/record` (`DRAFT → RECORDED`), `budgets` CRUD. Audit entries for recording, amount changes, and deletions.
- **Contact delete protection** and the contact statement include expenses and `OUT` payments.

## Web

- **`/business/gastos`:**
  - list with tabs (`Todos`, `Pendientes`, `Borradores`), filters, and totals per currency
  - quick form (mobile first): amount, currency, category, date (default today), method, "Ya pagado", supplier, receipt (`FileUploader` with `accept` for images and PDF plus camera capture on mobile)
  - detail with payments and receipts; "Registrar pago" reuses the spec 17 payment dialog with `OUT`
  - drafts from the agent show a "Revisar y registrar" banner
- **`/business/presupuestos`:** month picker, a table per category (budget, actual, remaining, a progress bar with the `warning`/`error` tokens plus a text state), inline edit, "Copiar del mes anterior".
- **`/business/pagos`:** adds the `OUT` direction filter.
- The supplier contact detail shows expenses.

## Notes

- **Automation:** `ui/expenses.spec.ts` (quick expense with receipt, unpaid → paid, budget warning and over).
- **Instruction impact (after):** the roadmap.
