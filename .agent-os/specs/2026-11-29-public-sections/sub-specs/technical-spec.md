# Technical Spec: Public Sections

All copy lives in `src/data/{es,en}/*` (es-AR voseo; English written natively, not machine-literal), and components in `src/components/sections/{hero,services,how-we-work,use-cases,about,faq}`. Values come from the design ladder; no new tokens.

| Section | Data | Component notes |
|---|---|---|
| Hero (`#inicio`) | `hero`: message, slogan, description, CTAs "Hablemos" → `#contacto`, "Ver servicios" → `#servicios` | `GlowPanel`; `Heading level=1 size=display`; `Button lime` + `glass`; `HeroVisual` inline SVG ≤ 4 KB, `aria-hidden`, hidden below `md` if it pushes the CTAs below the fold |
| Servicios (`#servicios`) | `services`: 4 × `{ id, icon: code\|sparkles\|workflow\|compass, title, outcome, offerings[3-5] }` | `ServiceCard` with an icon chip, `Heading level=3 size=card`, `ul` of offerings; grid `md:2 xl:4`; CTA "Contanos tu caso" |
| Cómo trabajamos (`#como-trabajamos`) | `process`: Descubrir, Analizar, Construir, Optimizar, each `{ description, deliverable }` | `ol` element, `lg:grid-cols-4`, mono step numbers (visual only), `aria-hidden` connectors, `tone=muted` |
| Casos de uso (`#casos-de-uso`) | `useCases`: 6 × `{ serviceId, title, problem, solution, benefit }` (admin data copied by hand; disconnected tools; manual reports; requests lost in email; follow-ups from memory; an idea without a tech team) | `Badge neutral` "Ejemplo ilustrativo", a "Hoy" / "Con Angelux" `dl`, the section note "Ejemplos ilustrativos; no representan clientes reales" |
| Nosotros (`#nosotros`) | `about`: philosophy, approach, values Simplicidad, Practicidad, Adaptabilidad, Valor medible | two columns from `lg` |
| FAQ (`#preguntas-frecuentes`) | `faq`: how a project starts; how long it takes; is my company too small; do I need to know tech; what is Angelux Business ("our management platform with AI agents, in internal use; it will open to businesses by invitation"); how pricing works (by scope, no figures); do you work outside Argentina; what happens after delivery | shadcn `accordion` (`type=multiple`), `Heading level=3` triggers; a `footerLinks` entry; header nav unchanged |

- **Data tests:**
  - es/en parity
  - 4 services with 3-5 offerings and unique ids
  - 4 steps
  - 6 use cases with valid `serviceId`s and no digit followed by `%`, `x`, `horas`, `$`, `US$`, or `€`
  - no currency symbol or number + currency word in the FAQ
  - every section id has an intro
- **E2E:** hero CTAs, nav links, the footer FAQ link, and accordion keyboard use, in both locales and both themes, with axe.
- **Open question:** the drafted copy is confirmed in review, especially the FAQ about markets outside Argentina.
- **Instruction impact (after):** the roadmap.

## Later changes

- `2026-12-01-hero-whatsapp`: the hero's primary CTA is now "Contanos qué necesitás" / "Tell us what you need" and opens the guided WhatsApp form. The header keeps "Hablemos" → contact.
