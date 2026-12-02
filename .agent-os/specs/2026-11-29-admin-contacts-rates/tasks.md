# Tasks: Contacts, Categories & Exchange Rate (Order 16)

- [ ] 1. Prepare: choose and verify the rate provider (DEC-017) `[opus]`
- [ ] 2. Contacts backend: write integration tests (CUIT checksum, kinds ⊆ template, custom fields, people limit, unique taxId, from-inquiry, delete protection, BOLA); implement with `IContactLookup`; verify `[coder]`
- [ ] 3. Finance part 1: write tests (categories seeding, settings, `ExchangeRateJob` success/failure/fallback/flagged/lock with a stubbed provider and a fake clock, overrides audited, `Money` property tests); implement; verify `[opus]`
- [ ] 4. Web: write tests (contacts list, detail, form with CUIT mask, custom fields, from-inquiry; Settings → Finanzas; axe es/en light/dark); implement; verify `[coder]`
- [ ] 5. E2E + automation `ui/contacts.spec.ts`; rate alert rule in infra; deploy and verify on n2a; promote; update instructions `[coder]`
