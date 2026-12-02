# Tasks: Expenses & Budgets (Order 18)

- [ ] 1. Expenses backend: write tests (validation, supplier kind, rate snapshot, "Ya pagado" transaction, `DRAFT` excluded from totals, `record`, `409 has_payments`, receipts ownership, audit, BOLA); implement; verify `[opus]`
- [ ] 2. Outgoing payments: write tests (`OUT` allocations, cross-currency, balance and `paymentStatus`, statement); implement; verify `[opus]`
- [ ] 3. Budgets: write tests (summary with mixed currencies and stored rates, month boundaries in the organization time zone, states, copy from the previous month); implement; verify `[opus]`
- [ ] 4. Web: write tests (quick form, receipt upload, tabs, drafts banner, payments `OUT`, budgets table and states; axe es/en light/dark; mobile layout); implement; verify `[coder]`
- [ ] 5. E2E + automation `ui/expenses.spec.ts`; deploy and verify on n2a; promote; update instructions `[coder]`
