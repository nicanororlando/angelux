# Technical Spec: Hero WhatsApp

## Requirements

### Order and placement

- Run after spec 10 task 1 (the `Hero` component). If it isn't built yet, wire the CTA in the stand-in `IntroPanel` of `apps/web/src/pages/HomePage.tsx`, and spec 10 moves it.
- The hero's primary CTA becomes "Contanos qué necesitás" / "Tell us what you need" and opens the form; it replaces "Hablemos" (`primaryCta` in `src/data/{es,en}/site.ts`). "Ver servicios" stays.

### WhatsApp link

- `src/data/contact.ts` exports `WHATSAPP_NUMBER = '5493435074655'` (digits only, no `+`). One constant, the same in every environment, so no runtime config entry.
- `src/lib/whatsapp.ts`: `buildWhatsAppUrl(number, message)` returns `https://wa.me/${number}?text=${encodeURIComponent(message)}`; it throws unless the number matches `^\d{8,15}$` (caught by tests and the build, never at runtime for visitors).
- Every WhatsApp link is an `a` with `target="_blank" rel="noopener noreferrer"` and an accessible name saying it opens WhatsApp in a new tab. It is never `window.open` (popup blockers).
- `contactChannels` `whatsapp` gets `href = buildWhatsAppUrl(WHATSAPP_NUMBER, directMessage)`.

### Guided form

- Location: `src/components/sections/hero/inquiry/`: `InquiryDialog.tsx`, the step components, `inquiryReducer.ts` (pure state machine), `buildInquiryMessage.ts` (pure).
- Container: shadcn `dialog` (add it; fix the `cn` import as noted in the web overview). Full screen below `sm`. Closing keeps the answers until reload; "Empezar de nuevo" on the last step resets them.
- **Steps** (ids in English, labels from copy):

| # | Question (es) | Input | Options (id: es label) |
|---|---|---|---|
| 1 | ¿En qué te podemos ayudar? | single choice, advances on activation | `automate` Automatizar procesos · `improve` Mejorar mi negocio · `sell-online` Una página para vender · `custom-software` Un sistema a medida · `ai-assistant` Un asistente con IA · `unsure` Todavía no sé |
| 2 | depends on step 1 | multiple choice, at least one, "Continuar" | `automate` ¿Qué querés automatizar?: Ventas y seguimiento, Facturación y cobros, Atención por WhatsApp, Reportes, Stock e inventario, Otra tarea repetitiva · `improve` ¿Qué querés mejorar?: Ordenar la administración, Vender más, Ahorrar tiempo, Decidir con datos · `sell-online` ¿Qué tipo de página?: Catálogo con pedido por WhatsApp, Tienda online con pagos, Página de presentación, Reservas o turnos · `custom-software` ¿Para qué lo necesitás?: Uso interno del equipo, App para mis clientes, Conectar mis herramientas · `ai-assistant` ¿Qué haría el asistente?: Atender a mis clientes, Responder consultas del equipo, Crear contenido · `unsure`: step skipped |
| 3 | ¿Cuántas personas trabajan en tu negocio? | single choice, advances | Solo yo · 2 a 10 personas · 11 a 50 personas · Más de 50 |
| 4 | ¿Cuándo te gustaría empezar? | single choice, advances | Lo antes posible · En 1 a 3 meses · Estoy explorando |
| 5 | Último paso | optional `name` (≤ 60), optional `note` (≤ 280), live message preview, "Enviar por WhatsApp" link | — |

- Step 1 also shows "Prefiero escribir directo", the direct WhatsApp link.
- **Reducer:** `select`, `toggle`, `next`, `back`, `reset`. Back from step 3 goes to step 1 when step 2 was skipped. Changing the step 1 answer clears step 2. `next` on step 2 with nothing chosen sets an error and doesn't advance.
- **Message** (`buildInquiryMessage(answers, copy)`), es template:
  ```
  Hola Angelux[, soy {name}].
  Necesito: {need}[ ({details joined by ", "})].
  Equipo: {size}. Plazo: {timeline}.
  [{note}]
  ```
  Trimmed; whitespace and line breaks inside `name` and `note` are collapsed to single spaces; empty optional parts are omitted. en mirrors it.
- **Accessibility:** step heading focused on every step change; a polite live region announces "Paso N de 5"; single-choice options are buttons with `aria-pressed`; multiple choice uses checkboxes styled as cards; the error is `role="alert"` and linked with `aria-describedby`; Escape closes the dialog and focus returns to the CTA; 44px minimum targets.
- **Visuals:** option cards reuse `Card` tokens and `lucide-react` icons (`Bot`, `TrendingUp`, `ShoppingCart`, `Code`, `Sparkles`, `HelpCircle`, `Users`, `Calendar`); progress bar and selected state from existing tokens; no new tokens (design ladder in `design-system.md`).

### Copy

- `src/data/{es,en}/inquiry.ts` (identical keys, es voseo, en written natively): questions, hints, option labels, buttons, error, template parts, `directMessage` ("Hola Angelux, quiero consultar por una solución para mi negocio." / "Hi Angelux, I'd like to ask about a solution for my business.").

### Tests

- `whatsapp.test.ts`: URL shape; encoding of accents, `?`, `&`, `#`, line breaks, emoji; invalid numbers throw.
- `inquiryReducer.test.ts`: every branch, the `unsure` skip and back, clearing step 2, the step 2 error.
- `buildInquiryMessage.test.ts`: es and en, with and without optional parts, trimming, collapsed line breaks, length within bounds.
- Data tests: es/en parity, every `need` except `unsure` has 3-6 details, unique ids, `WHATSAPP_NUMBER` valid.
- `InquiryDialog` RTL: full keyboard flow, focus on each step heading, error state, final `href`/`target`/`rel`, axe on every step in both themes and locales.
- e2e `e2e/hero-inquiry.spec.ts`: desktop and mobile, es and en, one full path and the `unsure` path; assert the final link's `href` without following it; no request to `wa.me` on load; no console errors.

## Affected Components

- web (`web-react`) at `apps/web`: `data/contact.ts`, `data/{es,en}/{site,inquiry,contactChannels}.ts`, `lib/whatsapp.ts`, `components/sections/hero/inquiry/*`, shadcn `dialog`, the hero (or `pages/HomePage.tsx`), e2e.
- automation (`automation-playwright`) at `automation`: not built yet; list `ui/hero-inquiry.spec.ts` (`@smoke`: the form opens and the final link has a valid `wa.me` href; never follows it) for its skeleton.

## Existing Pattern Reuse

- Searched `apps/web/src` for `whatsapp`: found in `data/{es,en}/contactChannels.ts` (entry without `href`, rendered once set) and `data/types.ts` (`ContactChannelKind`); following that pattern.
- Searched for `dialog|wizard|step`: none; `sheet.tsx` (Radix Dialog) shows the shadcn pattern to follow.
- Spec 11 lists WhatsApp as a non-link "Próximamente"; this spec supersedes that for WhatsApp only.
- No generic wizard abstraction: the roadmap has no second public multi-step form; Business onboarding (spec 09) is server-backed and owns its own flow.

## Security

- Assets: the owner's number (public by intent); the visitor's optional name and note. Entry points: the two text fields. Trust boundary: the link leaves the site; nothing reaches our servers.
- Abuse cases → mitigations, each tested:
  - Injection through `name` or `note` into the URL → `encodeURIComponent`, values never rendered as HTML (React text only), lengths bounded (A03, A05)
  - Reverse tabnabbing → `rel="noopener noreferrer"` (A05)
  - Link tampering → number from a constant, validated (A08)
  - Spam to the number → accepted (WhatsApp blocking)
- Privacy: no answers stored, logged, or sent to telemetry; WhatsApp (Meta) processes what the visitor sends. The privacy notice in the public polish item must say so.
- CSP: links need no change; the e2e asserts no request to `wa.me` on load.

## Delivery

- No variables, secrets, migrations, or infrastructure. Changing the number is a code change through the pipeline.

## Instruction Impact

### After implementation

- Roadmap: add and check "Public hero guided WhatsApp form".
- `2026-11-29-public-sections`: the hero primary CTA opens the guided form.
- `2026-11-29-public-contact`: WhatsApp is a live link, not "Próximamente".
- `2026-11-27-delivery-pipeline`: add the `trackEvent` follow-up (wizard steps and WhatsApp clicks, no personal data) with Faro.
- `apps/web/CLAUDE.md` test counts.

## Decided Values

- **WhatsApp number:** `5493435074655` (developer, 2026-12-01).
- **Options and copy:** the table above, from the prototype the developer approved on 2026-12-01; English copy is confirmed during implementation review.

## Implementation notes

- `site.primaryCta` is unchanged because the header and mobile menu also use it; the hero label is `inquiry.openLabel`.
- The answers live in `InquiryProvider`, in a pathless route above the locale routes, so a language switch keeps them (developer, 2026-12-02).
- The reducer also has an `edit` action for the optional name and note.
- The automation skeleton was already built, so `automation/ui/hero-inquiry.spec.ts` (`@smoke @readonly`) is written, not only listed.
