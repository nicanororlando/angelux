# Tasks: Invoices & Payments (Order 17)

- [ ] 1. Prepare: choose the malware-scanning mechanism (ADR, next DEC number); create `invoice-totals.json`; extend the OpenAPI document `[opus]`
- [ ] 2. Invoices backend: write tests (totals vs the fixture, client totals ignored, transitions and locks, unique number, rate snapshot on send, `OVERDUE` with a fake clock and the organization time zone, audit, BOLA, `If-Match`); implement with `IInvoiceDrafts`; verify `[opus]`
- [ ] 3. Payments backend: write tests (partial and full allocation, cross-currency with `appliedRate`, over-allocation `422`, concurrent payments `409`, delete reverts, `PAID` ↔ `SENT`, statement); implement; verify `[opus]`
- [ ] 4. Files module + infra: write tests (SAS scope and expiry, type and size limits, magic bytes, polyglot, scan result handling, cleanup job, download headers, other organization `404`); implement the module, the gateway streaming route, and the Terraform resources; verify `[opus]`
- [ ] 5. Web: write tests (invoices list, form with the totals fixture, detail actions, payment dialog, `FileUploader` states, statement; axe es/en light/dark); implement; verify `[coder]`
- [ ] 6. E2E + automation `ui/invoices.spec.ts` and `security/uploads.spec.ts`; deploy and verify on n2a; promote; update instructions `[coder]`
