# Spec: Public Site Polish

> Created: 2026-12-02 · Status: In progress (tasks 1-3 and 5 approved to run; task 4 waits for the open questions) · Order: 04b · Roadmap: Stage 1 - Public site polish

## Goal

Make the public site ready for prod: a privacy notice and terms in es and en, metadata that search engines and link previews (WhatsApp, LinkedIn) read, a measured performance budget, an accessibility audit with its fixes, and restrained motion that honors `prefers-reduced-motion`.

## Stories

- As a visitor, I want to read how my data is handled before I send a WhatsApp message, so that I trust the site. The footer and the last step of the guided form link to "Aviso de privacidad"; the footer also links to "Términos".
- As the owner, I want a shared link to the site to show a title, description, and image in WhatsApp and LinkedIn, and the pages to be indexable in es and en, so that prospects find and recognize Angelux.
- As a visitor on a slow phone, or one who prefers reduced motion, I want the site to load fast and stay usable without animations, so that nothing gets in the way.

## Scope

1. **Legal pages** - `/privacidad` and `/terminos` (es), `/en/privacy` and `/en/terms` (en), linked from the footer and from step 5 of the guided form.
2. **Metadata and SEO** - per-page title, description, canonical, `hreflang` and Open Graph; static Open Graph and JSON-LD in `index.html` for crawlers that don't run JavaScript; `robots.txt` and `sitemap.xml` generated at build time; the 404 page is `noindex`.
3. **Performance** - self-hosted Geist fonts (removes the Google Fonts dependency) and a budget enforced in e2e: Web Vitals and initial JS size.
4. **Accessibility audit** - axe on every public page in both locales, both themes, and both viewports; a manual pass (keyboard only, 200% zoom, 320px reflow, reduced motion); every finding fixed or recorded as an exception.
5. **Motion** - entrance and scroll-reveal transitions with the motion tokens, no new library, and `motion-reduce` on every animation, including the shadcn overlays.

**Out of scope:**
- A cookie banner: the site sets no cookies. The theme lives in `localStorage` as a strictly necessary preference, and there are no analytics yet.
- Business-area terms: Business needs its own terms before anyone other than the owner is invited (`security.md` §3, spec 09).
- Server-side rendering or prerendering.
- Faro and analytics (spec 05, which updates the privacy notice when it adds them).
- Security headers and the SPA fallback rewrite (spec 05, `vercel.json`).
- Lawyer review (Stage 9).

## Deliverable

1. Local and n2a, at 360-1920px, es and en, light and dark:
   - The footer links to the privacy notice and the terms.
   - Switching the language on a legal page opens the same page in the other language.
   - Step 5 of the guided form links to the privacy notice and keeps the answers.
   - Every page has its own `<title>`, description, canonical, and `hreflang`.
   - `/robots.txt` and `/sitemap.xml` are served; an unknown path renders the 404 page with `noindex`.
2. Pasting the n2a URL in WhatsApp shows the Angelux title, description, and image. The Open Graph tags are in the static HTML, checked by e2e.
3. The web gate passes, including:
   - axe on every public page (both locales, themes, and viewports);
   - the performance budget (LCP < 2.5 s, CLS < 0.1, initial JS within the recorded budget);
   - a reduced-motion run without transitions.

## Technical

- **Components:**
  - web (`web-react`) at `apps/web`: routes, legal pages, metadata, fonts, motion, overlays, e2e.
  - automation (`automation-playwright`) at `automation`: `ui/legal-pages.spec.ts` and the metadata checks.
- **Requirements:**
  - **Site URL:** `src/config/site.ts` exports `PUBLIC_SITE_URL = 'https://angelux.io'`. It is the only place the domain appears (provisional, DEC-008). Canonical, `og:url`, sitemap, and robots always point at prod, because the same artifact is promoted from n2a (DEC-021) and n2a is `noindex` by header (spec 05).
  - **Routes** (`src/app/routes.tsx`):
    - Each locale gets `privacy` and `terms` children. The path segments live in `src/data/{es,en}/routes.ts` (`privacidad`/`terminos`, `privacy`/`terms`).
    - A `pageKey → path` map per locale (`src/app/locale/paths.ts`, new `pagePath(locale, key)`) lets `LanguageSwitcher` keep the current page; it already keeps the anchor on home.
    - No `React.lazy`: the pages are small text and the rule reserves lazy loading for heavy conditional UI.
  - **Legal pages:**
    - `src/pages/LegalPage.tsx` renders a typed document from `src/data/{es,en}/legal.ts`: title, "Última actualización" date, sections made of a heading, paragraphs, and lists. React text only, no HTML strings.
    - `Container` and `Section` primitives with a readable measure.
    - Same keys in both locales (parity test).
  - **Privacy notice content:**
    - Who is responsible, and the contact for data requests.
    - What the site handles:
      - The guided form keeps its answers only in the browser and sends them only when the visitor opens WhatsApp; Meta processes the message under its own terms.
      - The theme preference is stored in `localStorage`; there are no cookies.
      - The hosting provider (Vercel) keeps technical logs (IP address, browser) for operation and security.
      - There are no analytics.
    - Transfer outside Argentina: Vercel and Meta.
    - Rights under Ley 25.326 (access, rectification, update, deletion), how to exercise them, and the AAIP legend as the control body.
    - Changes to the notice.
    - Spec 05 adds a Faro section when it ships, and the whatsapp-channel spec (order 25) adds its own section when it ships.
  - **Terms content:**
    - Use of the site.
    - Informational content; use cases are illustrative (DEC-007); nothing is a binding offer.
    - Intellectual property.
    - External links, including WhatsApp.
    - Limitation of liability.
    - Argentine law and jurisdiction.
    - Contact.
  - **Footer:** a legal links row (`legalNavigation` in `src/data/{es,en}/navigation.ts`) next to the copyright line in `src/components/layout/Footer.tsx`.
  - **Guided form, step 5:** one line under the "Enviar por WhatsApp" link. Text is in `inquiry.ts`, for example "Tu mensaje lo procesa WhatsApp (Meta). Ver aviso de privacidad". The link is a same-tab router `Link`; the answers survive because `InquiryProvider` sits above the locale routes.
  - **Metadata:**
    - `src/components/seo/PageMeta.tsx` uses React 19's native `<title>`, `<meta>`, and `<link>` hoisting; no head library.
    - Each page sets: title (`{page} | Angelux`; the home keeps the current title), description, `link rel=canonical`, `hreflang` es-AR/en/x-default, `og:title`, `og:description`, `og:url`, and `og:locale`.
    - Copy lives in `src/data/{es,en}/seo.ts`.
    - `NotFoundPage` adds `<meta name="robots" content="noindex">`.
  - **Static head** (`index.html`, for crawlers without JavaScript and for link previews), with es defaults:
    - `og:type`, `og:site_name`, `og:title`, `og:description`, `og:image`, `og:url`, and `twitter:card=summary_large_image`;
    - `apple-touch-icon`;
    - a JSON-LD `Organization` + `WebSite` block (`application/ld+json`, a non-executed data block, compatible with `script-src 'self'`): name, url, logo. No reviews or ratings (DEC-007).
    - The URLs are injected from `PUBLIC_SITE_URL` by the Vite plugin below.
  - **Build plugin:**
    - `vite.config.ts` gets an `seoFiles` plugin from `build/seoFiles.ts`.
    - It emits `robots.txt` (`Allow: /` and `Sitemap: {PUBLIC_SITE_URL}/sitemap.xml`) and `sitemap.xml` (home, privacy, and terms per locale, with `xhtml:link` alternates).
    - It injects the absolute URLs into `index.html` (`transformIndexHtml`).
    - It has unit tests.
  - **Open Graph image:**
    - `public/og-image.png`, 1200×630.
    - Generated by `scripts/og-image.mjs`, which uses the installed Playwright to screenshot `scripts/og-image.html`: the logo and the tagline "Hacemos simple lo complejo." on the brand tokens, in the light theme.
    - Run manually; the PNG is committed and under 300 KB. `apple-touch-icon.png` (180×180) comes from the same script.
  - **Fonts:**
    - Replace the Google Fonts links in `index.html` with `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`, imported in `src/styles/index.css` (latin subset, `font-display: swap`).
    - Preload the Geist latin woff2 with the Vite asset URL.
    - `--font-sans` and `--font-mono` keep their names.
  - **Performance budget:**
    - `e2e/performance.spec.ts` runs on the production build with Chromium, desktop and mobile (with 4× CPU throttling on mobile through CDP). It reads LCP and CLS with `PerformanceObserver` and asserts LCP < 2.5 s and CLS < 0.1 (`.agent-os/playbooks/testing.md`).
    - `build/checkBundleSize.ts` runs after `vite build` in `npm run build`. It fails when the gzipped initial JS or CSS exceeds `build/budget.json`. The budget is the size measured in task 3 plus 10%, recorded with the date.
  - **Motion:**
    - `src/components/ui/Reveal.tsx` uses an `IntersectionObserver`, once. It fades and translates by 8–16px with `--ease-soft` and the 350/550 ms tokens, adding a `data-revealed` attribute.
    - Content is visible without JavaScript-driven state when `motion-reduce` is set, and when `IntersectionObserver` is missing (jsdom).
    - Applied to `SectionHeader` and the card grids, staggered with a `--reveal-delay` capped at 4 items. The hero has a one-time entrance.
    - No parallax, no scroll-linked animation, no motion over 550 ms.
    - Add the `motion-reduce:animate-none` / `motion-reduce:transition-none` variants to `src/components/shadcn/{dialog,sheet,dropdown-menu}.tsx` (allowed: an accessibility fix).
  - **Accessibility audit:**
    - Extend `e2e/accessibility.spec.ts` to every public route × es/en × light/dark × desktop/mobile, plus the open inquiry dialog per step (already covered by the hero-inquiry spec; keep it).
    - Manual pass, by the agent in the browser: keyboard only, 200% zoom, 320px reflow, reduced motion. Results go in the spec's Implementation notes.
    - A screen reader pass (NVDA) is a developer call-out.
- **Reuse:**
  - Found `footerNavigation` and `toLocaleHref` (`src/data/{es,en}/navigation.ts`, `src/app/locale/paths.ts`): extending them.
  - Found `makeAxeBuilder` (`e2e/fixtures.ts`) and `renderWithProviders` (`src/test/render.tsx`): reusing them.
  - Found `startWebVitals` (`src/lib/telemetry.ts`): the e2e reads metrics directly and leaves telemetry to spec 05.
  - Searched `apps/web/src` for privacy, privacidad, terms, términos, helmet, `document.title`, `lazy(`, and framer/motion: none.
  - No generic CMS: the two legal documents share one typed renderer.
- **Security:**
  - Assets: the accuracy of the legal text.
  - Entry points: none. These are static pages with no input, and copy is rendered as React text.
  - JSON-LD is static, written at build time from constants (no user data, A03).
  - Removing Google Fonts cuts a third party that received visitors' IP addresses (privacy) and narrows the CSP.
  - Abuse cases: none new.
- **Delivery:**
  - No variables or secrets.
  - Spec 05 must:
    - serve `/robots.txt`, `/sitemap.xml`, and `/og-image.png` as static files, before the SPA fallback;
    - rewrite `/privacidad`, `/terminos`, and `/en/*` to `index.html`;
    - drop `fonts.googleapis.com` and `fonts.gstatic.com` from the CSP.
  - Automation:
    - `ui/legal-pages.spec.ts` (`@regression @readonly`): footer links, the language switch keeps the page, the form's privacy link.
    - `ui/home-metadata.spec.ts` (`@smoke`): canonical, `og:image` reachable, `robots.txt`, and `sitemap.xml` with 200.
- **Dependencies:** `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`: self-hosted fonts · OFL-1.1 (fonts) and MIT (package) · maintained by Fontsource · check `npm audit` in task 3.
- **Instruction impact:**
  - **After implementation:**
    - Roadmap: check "Public site polish".
    - `apps/web/CLAUDE.md`: test counts and durations, and the `build/` folder in Layout.
    - Spec 05's technical spec: the CSP font sources, the rewrites, `robots.txt`, and the Faro note for the privacy notice.
    - Spec 11's technical spec: replace "privacy notice ('próximamente')" with the link.
    - The whatsapp-channel spec (order 25): its notice section goes into `legal.ts`.
- **Open questions:**
  1. Who is named as responsible for the data? A natural person's full name or a company name, and whether a CUIT and a postal address (city/province) are shown.
  2. Which email takes privacy requests? The `email` contact channel has no address yet; an `@angelux.io` address only exists after the domain is bought.
  3. Jurisdiction for the terms: which province's ordinary courts, for example Paraná, Entre Ríos?

## Implementation notes

- **Static head defaults:** React 19 doesn't de-duplicate against tags already in `index.html`, so the static title, description, `og:title`, `og:description` and `og:url` carry `data-seo-default` and `PageMeta` removes them once a page sets its own.
- **Fonts:** Fontsource names its family `Geist Variable`; `src/styles/index.css` declares its own `@font-face` (`Geist`, `Geist Mono`) on the package's latin woff2 files, so the tokens didn't change.
- **Measured (production build, 2026-12-03):** initial JS 166,186 B gzip (budget 182,805 B), CSS 11,056 B (budget 12,162 B); LCP ~300 ms desktop, ~1.27 s mobile with 4× CPU; CLS 0 desktop, 0.0003 mobile.
- **CSS budget raised (2026-12-03):** the owner asked for more interaction and color on the public page (interactive use cases, pointer glow, service illustrations on four pastel tints, numbered process steps, reading progress, hero entrance and scroll effects). All of it is CSS and markup with no new dependency, so the initial CSS grew to 12,899 B gzip; the budget is that plus 10% (14,188 B). The JS budget is unchanged (168,471 B measured, under 182,805 B).
- **Motion and axe:** while a section is mid-reveal, axe measures blended text colors and reports false contrast failures. Every axe scan (web e2e, automation `ui/home.spec.ts`, `explore/crawl.ts`) runs with reduced motion, which shows the final state.
- **Manual pass (agent, in-app browser):** 320px in es and en has no horizontal scroll; fonts load from the site itself; head tags switch per locale. Keyboard-only and 200% zoom could not be driven reliably from the browser pane; they're covered by the existing keyboard e2e (hero inquiry, mobile menu, skip link) and the 320px reflow check. A screen reader pass (NVDA) is a developer call-out.
- **Fixed in passing:** automation `ui/home-navigation.spec.ts` used the link's `href` (`/#services`) as a CSS selector; it now uses the hash.
- **Dev server:** `seoFiles` also serves `/robots.txt` and `/sitemap.xml` in `npm run dev`, so local automation sees the same files as a deployment.
