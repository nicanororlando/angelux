# Tasks: Hero WhatsApp

- [x] 1. WhatsApp link and copy (web)
  - [x] 1.1 Write tests: `whatsapp.test.ts`; data tests (es/en parity of `inquiry`, detail counts, unique ids, `WHATSAPP_NUMBER` valid, the `whatsapp` channel has a `wa.me` href in both locales)
  - [x] 1.2 Add `src/data/contact.ts` (`WHATSAPP_NUMBER`) and `src/lib/whatsapp.ts` (`buildWhatsAppUrl`)
  - [x] 1.3 Add `src/data/{es,en}/inquiry.ts` and its types; change `primaryCta` in `site.ts`
  - [x] 1.4 Set the `whatsapp` channel `href` in `contactChannels.ts`
  - [x] 1.5 Verify all tests pass

- [x] 2. Form logic (web)
  - [x] 2.1 Write `inquiryReducer.test.ts` and `buildInquiryMessage.test.ts`
  - [x] 2.2 Implement `inquiryReducer.ts`
  - [x] 2.3 Implement `buildInquiryMessage.ts`
  - [x] 2.4 Verify all tests pass

- [x] 3. Guided form UI and hero CTA (web)
  - [x] 3.1 Write `InquiryDialog` tests: keyboard flow, focus per step, error, final link attributes, axe on every step in both themes and locales
  - [x] 3.2 Add shadcn `dialog` (fix the `cn` import)
  - [x] 3.3 Implement `InquiryDialog` and the step components (option cards, progress, live region, preview, direct link)
  - [x] 3.4 Open it from the hero primary CTA (or `IntroPanel` if spec 10 hasn't run)
  - [x] 3.5 Verify all tests pass

- [x] 4. End-to-end check (web)
  - [x] 4.1 Write `e2e/hero-inquiry.spec.ts` (desktop and mobile, es and en, a full path and the `unsure` path, no `wa.me` request on load, no console errors; copy imported from `src/data`)
  - [x] 4.2 Check 360, 390, 1440, and 1920px in light and dark, with touch emulation and the keyboard
  - [x] 4.3 Verify the web gate passes

- [ ] 5. Update instructions with measured facts
  - [ ] 5.1 Record the baseline: test counts and durations from the gate
  - [ ] 5.2 Roadmap: add and check "Public hero guided WhatsApp form" (Stage 1, after spec 10)
  - [ ] 5.3 Specs 10, 11, and 05: the notes listed in the technical spec's Instruction Impact, and `automation/ui/hero-inquiry.spec.ts` (`@smoke`) for the automation skeleton
  - [ ] 5.4 `web.overview.instructions.md`: measured test counts
  - [ ] 5.5 Verify the docs match the code
