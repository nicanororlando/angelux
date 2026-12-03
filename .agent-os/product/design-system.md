# Design System

> Product doc for `Angelux website`, activated from the `web-react` profile. It is the default visual identity, adapted from the clonify.com reference: the palette, type hierarchy, spacing, components, hover states, and motion are adapted, but clonify's content, logo, and branding are never copied. Change the brand values here during the skeleton spec if the product needs its own identity; keep the structure. **Existing code (brownfield):** replace every table with the values from the existing token sources instead of these defaults.
>
> **Live sources of truth:** `src/styles/tokens.ts` (all values), mirrored by `src/styles/theme.css` (Tailwind `@theme`; parity enforced by `tokens.test.ts`), `src/styles/utilities.css` (signature surfaces), `src/components/ui/**`, and `src/components/shadcn/**`. Once the code exists, the code wins over the tables below.

## Identity (clonify.com reference → default adaptation)

| Aspect | Reference | Default adaptation |
|---|---|---|
| Surfaces | White, subtle `#fafafa`, muted `#f4f4f4`, borders `#e4e4e4` | The same airy neutral base with a faint green tint |
| Ink | `#141414` / `#3f3f3f` / `#636363` | Green-tinted ink `#111a15` / `#3b4540` / `#5e6862` |
| Primary | Forest green `#1b5e3f` | Forest `#165a3c` (hover `#114a31`, soft `#e0eee6`) |
| Brand highlight | Lime `#c8f24f` | Lime `#c4f43f` (hover `#d4fa72`) |
| Secondary accent | Pink `#e6399b` | **Teal** `#0e7268` (soft `#ddf2ef`) |
| Hero / closing panel | Inset dark-green gradient panel, radial glow, dot grid, grain, radius 28px | `GlowPanel`: `#12382a` → `#08190f`, glow `#46be7d`, dot grid + grain, radius 28px |
| Typography | Geist; tight, heavy display titles | Geist + Geist Mono (eyebrows), with the hierarchy below |
| Buttons | Radius 10px, min-height 52px, 17px/600, press `scale(.97)`, lime variant on dark | `Button` variants `primary`, `lime`, `outline`, `ghost`, `glass` (on `GlowPanel`) |
| Cards | Radius 20px, deep soft shadows | `Card` with `shadow-card` and `shadow-card-hover` |
| Tags | Radius 6px, 12.5px/600, tinted background | `Badge` |
| Header | Sticky and white, with a 1px border once the page scrolls | Sticky `Header` with a scroll separator, `wide` container |
| Rhythm | Sections 120px apart (88px on mobile) | `Section` vertical padding 88px → 120px |
| Motion | `cubic-bezier(.23, 1, .32, 1)`, 200 / 350 / 550ms | The `ease-soft` token with the same durations |

## Color tokens

| Token | Value | Use |
|---|---|---|
| `ink` / `ink-muted` / `ink-subtle` | `#111a15` / `#3b4540` / `#5e6862` | Primary, secondary, tertiary text |
| `surface` / `surface-subtle` / `surface-muted` | `#ffffff` / `#f8f9f7` / `#f1f3f0` | Page and cards / alternate background / muted sections |
| `border` / `border-strong` | `#e2e6e1` / `#c9d0ca` | Hairlines / input borders |
| `primary` / `primary-hover` / `primary-soft` | `#165a3c` / `#114a31` / `#e0eee6` | Buttons, links, focus / hover / soft background |
| `lime` / `lime-hover` | `#c4f43f` / `#d4fa72` | Brand highlight, CTA on dark, `::selection` |
| `teal` / `teal-soft` | `#0e7268` / `#ddf2ef` | Secondary accent |
| `lavender-soft` / `amber-soft` / `sky-soft` / `rose-soft` | `#e8eafc` / `#fdf1c8` / `#def0f9` / `#fce6f0` | Pastel tints behind illustrations and highlighted blocks (text on them is `ink`; `amber-soft` also takes `ink-muted` and `ink-subtle`) |
| `deep` / `deep-end` / `glow` | `#12382a` / `#08190f` / `#46be7d` | GlowPanel gradient and radial glow |
| `error` | `#b42318` | Form errors |

**Required WCAG AA pairs (≥ 4.5:1):** `ink`, `ink-muted`, and `ink-subtle` on `surface`; `ink-subtle` on `surface-muted`; `primary-foreground` on `primary` and on `primary-hover`; `lime-foreground` on `lime`; `primary` on `primary-soft`; `teal` on `teal-soft`; `white` on `deep`; `error` on `surface`. Text over the GlowPanel gradient is checked by hand, because axe reports it as incomplete.

## Typography

| Role | Size | Weight | Line height | Tracking |
|---|---|---|---|---|
| Display (h1) | `clamp(2.5rem, 5vw, 4rem)` | 600 | 1 | -0.045em |
| Title (h2) | `clamp(2rem, 3.6vw, 3rem)` | 600 | 1.05 | -0.035em |
| Subtitle (h3) | 1.5rem | 600 | 1.2 | -0.02em |
| Card title (h4) | 1.125rem | 600 | 1.3 | -0.01em |
| Lead | `clamp(1.08rem, 1.4vw, 1.22rem)` | 400 | 1.45 | 0 |
| Body | 1rem | 400 | 1.6 | 0 |
| Eyebrow (Geist Mono, uppercase) | 0.8125rem | 500 | 1.2 | 0.08em |

Fonts: `'Geist', ui-sans-serif, system-ui, sans-serif` and `'Geist Mono', ui-monospace, monospace`. Headings use `text-wrap: balance`.

## Shape, depth, motion, layout

| Token | Value |
|---|---|
| Radius `chip` / `control` / `card` / `panel` | 6px / 10px / 20px / 28px |
| `shadow-card` | `0 1px 2px rgb(17 26 21 / 0.04), 0 8px 24px -12px rgb(17 26 21 / 0.12)` |
| `shadow-card-hover` | `0 2px 4px rgb(17 26 21 / 0.04), 0 24px 48px -24px rgb(17 26 21 / 0.22)` |
| `shadow-panel` | `0 32px 64px -24px rgb(0 0 0 / 0.45)` |
| `ease-soft` and durations | `cubic-bezier(0.23, 1, 0.32, 1)`; fast 200ms, base 350ms, slow 550ms |
| Containers | `site` 1200px, `wide` 1400px; gutters 24px → 40px from `lg` |
| Header height | 72px (`--header-height`, which is also the `scroll-margin-top` for anchors) |
| Breakpoints | sm 640, md 768, lg 1024, xl 1280 (Tailwind and MUI aligned) |

## Signature surfaces (`src/styles/utilities.css`)

```css
@utility bg-glow-panel {
  background-image:
    radial-gradient(70% 55% at 50% -12%, color-mix(in srgb, var(--color-glow) 28%, transparent), transparent 70%),
    linear-gradient(180deg, var(--color-deep), var(--color-deep-end));
}
@utility bg-dot-grid {
  background-image: radial-gradient(rgb(255 255 255 / 0.07) 1px, transparent 1.3px);
  background-size: 22px 22px;
  mask-image: radial-gradient(60% 50% at 50% 66%, #000 25%, transparent 80%);
}
@utility bg-grain { /* inline SVG feTurbulence noise (baseFrequency .85, 2 octaves) */ }
```

`GlowPanel` = `bg-glow-panel` plus `bg-dot-grid` and `bg-grain` overlays, `rounded-panel`, `shadow-panel`, and a 12px side margin on mobile.

## Resolution ladder (for every visual value from a mockup, screenshot, or reference)

1. **Token:** an existing token, used through its Tailwind utility (or `tokens.*` in TS/MUI)
2. **Utility or primitive:** `utilities.css`, or `Container`, `Section`, `SectionHeader`, `Card`, `Badge`, `Button` variants, `GlowPanel`
3. **Sibling component:** the same folder first, then a repo-wide grep for the visual keyword (`card`, `panel`, `glow`, `badge`, `hero`, `cta`, ...)
4. **Ask:** record it as an open question in the spec. Never substitute the "closest" value

**Hard rules:** no raw hex or arbitrary values when a token exists. A new token goes into `tokens.ts` and `theme.css` (as an alias for shadcn/ui if it needs one) in the same change, with its contrast pairs checked. A state variant (color, icon, border) is a single lookup. Icons come from `lucide-react` with the same meaning as their siblings; decorative icons get `aria-hidden="true"`. Customize a primitive through its variant prop, then by a new variant, then with `className` (layout only). Motion uses `ease-soft` plus the durations and always has a `prefers-reduced-motion` fallback.

## Dark theme (DEC-018)

Same token names; values switch under `.dark` on `html` (`tokens.ts` holds `light` and `dark` maps; `theme.css` declares both; parity tests cover both). Derived from the reference's dark variant (`#0a0a0c` observed on clonify.com) and **confirmed in spec 01**: every required pair passes in both themes. In code, `theme.css` declares only the values that differ under `:root.dark` (inside `@layer theme`), with `color-scheme` set per theme.

| Token | Light | Dark |
|---|---|---|
| `surface` / `surface-subtle` / `surface-muted` | `#ffffff` / `#f8f9f7` / `#f1f3f0` | `#0a0a0c` / `#111413` / `#181c1a` |
| `ink` / `ink-muted` / `ink-subtle` | `#111a15` / `#3b4540` / `#5e6862` | `#f2f5f3` / `#c3cbc6` / `#9aa49e` |
| `border` / `border-strong` | `#e2e6e1` / `#c9d0ca` | `#262b28` / `#3a413c` |
| `primary` / `primary-hover` / `primary-soft` | `#165a3c` / `#114a31` / `#e0eee6` | `#5fd394` / `#7ae0a8` / `#12382a` |
| `primary-foreground` (text on primary) | `#ffffff` | `#08190f` |
| `lime` / `lime-hover` | `#c4f43f` / `#d4fa72` | unchanged |
| `lime-foreground` (text on lime) | `#111a15` | `#111a15` (unchanged) |
| `teal` / `teal-soft` | `#0e7268` / `#ddf2ef` | `#4fd1c5` / `#0f2d2a` |
| `lavender-soft` / `amber-soft` / `sky-soft` / `rose-soft` | `#e8eafc` / `#fdf1c8` / `#def0f9` / `#fce6f0` | `#1d2040` / `#33290b` / `#0f2936` / `#371a28` |
| `error` | `#b42318` | `#f97066` |
| `deep` / `deep-end` / `glow` | unchanged (GlowPanel looks the same in both themes) | |

**Required AA pairs in dark:** `ink`, `ink-muted`, and `ink-subtle` on `surface` and `surface-muted`; `primary-foreground` on `primary`; `primary` on `primary-soft`; `teal` on `teal-soft`; `error` on `surface`. Charts: the `chart-*` aliases point to the theme's `primary`, `teal`, and `ink-subtle`, at ≥ 3:1 on `surface`.

**Theme and language switchers:** two icon buttons, side by side, in the public header (and mobile sheet) and in the Business top bar: theme (`Sun`/`Moon`, `aria-pressed`) and language (`ES`/`EN`, a menu with the language names). Both are keyboard-accessible and persisted.
## shadcn/ui alias tokens (DEC-011)

shadcn/ui components use semantic names. They are **aliases of existing Angelux values** (no new colors), declared in `tokens.ts` and mirrored in `theme.css`, so copied components work without edits:

| Alias | Points to | Alias | Points to |
|---|---|---|---|
| `background` / `foreground` | `surface` / `ink` | `card`, `popover` / `*-foreground` | `surface` / `ink` |
| `muted` / `muted-foreground` | `surface-muted` / `ink-subtle` | `accent` / `accent-foreground` | `surface-subtle` / `ink` |
| `secondary` / `secondary-foreground` | `surface-muted` / `ink` | `primary-foreground` | its own token (see Dark theme) |
| `destructive` | `error` | `input` / `ring` | `border-strong` / `primary` |
| `--radius` | `control` (10px) | | |

In code, each alias is a raw variable on `:root` (`--background: var(--color-surface)`), because shadcn components also read `var(--secondary)` directly, plus a Tailwind color in `@theme inline` (`--color-background: var(--background)`). The shadcn radius scale (`rounded-sm` … `rounded-4xl`) derives from `--radius`. `cn()` knows the custom `text-*`, `rounded-*`, and `shadow-*` token classes, read from `tokens.ts`.

## Data visualization

| Token | Points to | Use |
|---|---|---|
| `chart-1` | `primary` | Main series (leads over time, pipeline value) |
| `chart-2` | `teal` | Comparison series |
| `chart-3` | `ink-subtle` | Neutral series, gridline labels |

All three have ≥ 3:1 contrast against `surface` (WCAG 1.4.11 for graphical objects). `lime` and `glow` are never used for lines or bars on white. Charts never rely on color alone: they have labels or a legend, an accessible name, and a table alternative. A categorical palette for more series (for example one color per pipeline stage) is **not defined**: specs that need one record it as an open question instead of inventing colors.

## Angelux Business patterns

Same tokens, type, radii, and focus styles as the public site, tuned for productivity:

| Pattern | Rule |
|---|---|
| App shell | Left sidebar (240px, `surface-subtle`, `border` right) from `lg`; below `lg` a top bar with a menu button that opens the sidebar in a shadcn `Sheet`. Top bar: organization name, theme + language switchers, agent button, user menu |
| Navigation | Lucide icon + label per module enabled by the organization template; the active item gets `primary-soft` background and `primary` text; modules not built yet are disabled with a "Próximamente" `Badge` (`neutral`) and `aria-disabled` |
| Agent panel | A right-side `Sheet` (desktop: resizable panel) with the conversation, streaming answer, sources, "Generado por IA" label, a confirm card for actions that need approval, and "Deshacer" for the agent's last internal changes; voice button (mic) where voice is enabled |
| Canvas and maps | React Flow on `surface-subtle` with a `bg-dot-grid`-like background, nodes as `Card` (radius `control`), edges in `border-strong`, selected in `primary`; keyboard: arrows move the selection, Enter edits, Delete removes (with undo) |
| Page header | `Heading` size `subtitle`, one-line description in `ink-muted`, primary action `Button` (`primary`, `md`) on the right |
| Density | Body `text-sm` in tables, lists, and forms; 8px spacing rhythm; `Card` (`default`) for panels with 20px radius |
| Tables | shadcn `Table` with a sticky header, `border` row separators, row hover `surface-subtle`, keyboard-focusable rows that open the detail |
| KPI cards | `Card` with an `Eyebrow`-style label, a `title`-size value, and a caption with the period; values come from selectors |
| Kanban | One column per stage on `surface-muted`; cards are `Card` (`interactive`) with title, company, value, priority `Badge`, and next follow-up date; moving works by drag and by a keyboard-accessible "Mover a…" menu |
| Forms | shadcn `Dialog` or `Sheet` with `Input`/`Label`/`Select`, inline errors in `error`, required markers, and Spanish validation messages from `src/data/business` |
| Empty and loading | Every list has an empty state with a call to action and a skeleton loading state |
| Auth pages | Centered `Card` on `surface-subtle`, the Angelux `Logo`, and a `GlowPanel` aside on `lg` and up |

## Reference observations (clonify.com, fetched 2026-11-27)

UX observations only (no copy, assets, or brand reused): the public header has a separate sign-in link ("Iniciar sesión" → its own route) next to the main CTA; there is an FAQ block ("Lo que nos suelen preguntar"); a "Míralo por dentro" section previews the private panel from the public site; the assistant lives inside the panel; and actions proposed by the AI stay as drafts until the user confirms them. Angelux applies these as: an "Acceso" link in the header, an FAQ section, a future product preview of Angelux Business, and draft-then-confirm for future agent actions (DEC-015).