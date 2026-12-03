# Tasks: Public Site Polish

Parent tasks 1-2 share `index.html`, `vite.config.ts` and `package.json` (run in order); task 3 touches only components and can run in parallel; task 4 waits for the spec's open questions.

- [x] 1. Metadata and SEO (web) `[coder]`
  - [x] 1.1 Write tests: `seoFiles` plugin (robots, sitemap with alternates, URL injection), `PageMeta` (title, description, canonical, hreflang es-AR/en/x-default, og tags per locale), `NotFoundPage` noindex, es/en parity of `seo.ts`
  - [x] 1.2 Add `src/config/site.ts` (`PUBLIC_SITE_URL`) and `src/data/{es,en}/seo.ts`
  - [x] 1.3 Implement `src/components/seo/PageMeta.tsx` (React 19 head hoisting) and use it in `HomePage` and `NotFoundPage`
  - [x] 1.4 Implement `build/seoFiles.ts` and register it in `vite.config.ts`; static Open Graph, Twitter card, apple-touch-icon and JSON-LD in `index.html`
  - [x] 1.5 Add `scripts/og-image.mjs` + `scripts/og-image.html`; generate `public/og-image.png` (1200×630, < 300 KB) and `public/apple-touch-icon.png`
  - [x] 1.6 e2e: static head tags present in the served HTML, `/robots.txt` and `/sitemap.xml` 200, `og:image` reachable
  - [x] 1.7 Verify: web gate

- [x] 2. Self-hosted fonts and performance budget (web) `[coder]`
  - [x] 2.1 Record the baseline (initial JS/CSS gzip size, LCP/CLS on the production build) and write `e2e/performance.spec.ts` and `build/checkBundleSize.ts` tests
  - [x] 2.2 Replace Google Fonts with `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` (latin, swap), preload the Geist woff2; `npm audit` clean for high/critical
  - [x] 2.3 Add `build/budget.json` (measured + 10%, dated) and run the size check after `vite build` in `npm run build`
  - [x] 2.4 Verify: web gate, no request to `fonts.googleapis.com` or `fonts.gstatic.com`

- [x] 3. Motion (web) `[coder]`
  - [x] 3.1 Write tests: `Reveal` (visible without `IntersectionObserver`, reveals once, no motion classes under reduced motion), axe on revealed sections
  - [x] 3.2 Implement `src/components/ui/Reveal.tsx` with the motion tokens; apply to `SectionHeader`, card grids (stagger capped at 4) and the hero entrance
  - [x] 3.3 Add `motion-reduce` variants to `src/components/shadcn/{dialog,sheet,dropdown-menu}.tsx`
  - [x] 3.4 e2e: with `reducedMotion: 'reduce'` every section is visible without waiting; no layout shift from reveals (CLS)
  - [x] 3.5 Verify: web gate

- [ ] 4. Legal pages (web) `[coder]` — blocked by the spec's open questions
  - [ ] 4.1 Write tests: routes and `pagePath` per locale, language switch keeps the page, `legal.ts` parity, footer legal links, inquiry step 5 privacy link keeps the answers, axe per page and theme
  - [ ] 4.2 Add `src/data/{es,en}/{routes,legal}.ts`, `pagePath()` and the `privacy`/`terms` routes; `LanguageSwitcher` keeps the page
  - [ ] 4.3 Implement `src/pages/LegalPage.tsx` with `PageMeta`; add the pages to the sitemap
  - [ ] 4.4 Footer `legalNavigation` row and the inquiry step 5 note
  - [ ] 4.5 e2e `e2e/legal-pages.spec.ts` (desktop and mobile, es and en) and automation `ui/legal-pages.spec.ts` (`@regression @readonly`)
  - [ ] 4.6 Verify: web and automation gates

- [ ] 5. Accessibility audit and measured facts `[opus]` (5.1-5.3 done; 5.4 legal notes and 5.5 wait for task 4)
  - [x] 5.1 Extend `e2e/accessibility.spec.ts` to every public route × es/en × light/dark × desktop/mobile
  - [x] 5.2 Manual pass in the browser: keyboard only, 200% zoom, 320px reflow, reduced motion; fix findings or record exceptions in the spec
  - [x] 5.3 Automation `ui/home-metadata.spec.ts` (`@smoke`): canonical, `og:image`, robots and sitemap
  - [ ] 5.4 Instruction impact: roadmap, `apps/web/CLAUDE.md` (counts, durations, `build/`), specs 05, 11 and 25 notes
  - [ ] 5.5 Verify: web and automation gates

- [x] 6. Interactive sections and color (web, automation) `[opus]` — owner request on 2026-12-03, after the motion task
  - [x] 6.1 Use cases become an explorer: tabs (selection follows focus, arrows/Home/End) and a before → after panel with its service; unit, axe and e2e tests
  - [x] 6.2 Pointer glow on interactive cards and the hero panel (mouse only, compositor-only); hero line drawing with pulses that stop
  - [x] 6.3 Service illustrations on four pastel tints (`lavender-soft`, `amber-soft`, `sky-soft`, `rose-soft`, light and dark, AA pairs tested); numbered process steps centered over their cards with a running connector
  - [x] 6.4 Reading progress under the header and a receding hero (scroll-driven, no JavaScript); CSS budget raised with its reason in spec.md
  - [x] 6.5 Automation `ui/home-sections.spec.ts` (`@regression @readonly`) and `specs/home.md` 1.3
  - [x] 6.6 Verify: web and automation gates
