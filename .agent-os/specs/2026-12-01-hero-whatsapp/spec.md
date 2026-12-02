# Spec: Hero WhatsApp

> Created: 2026-12-01 · Status: Implemented · Roadmap: Stage 1 - Public site (new item, after spec 10)

## Overview

A short guided form, opened from the public hero, asks a visitor what they need in five quick steps and then opens WhatsApp with the owner's number and a message built from the answers. No backend.

## User Stories

### Tell Angelux what I need in under a minute

As a business owner visiting the site (es or en), I want to pick what I need from a few large options and send it by WhatsApp, so that I get help without writing a long message. I tap "Contanos qué necesitás", choose a service, its details, my team size, and when I want to start, optionally add my name and one line, check the message preview, and press "Enviar por WhatsApp". On a phone it opens the WhatsApp app; on desktop, WhatsApp Web or Desktop.

### Write directly

As a visitor who already knows what to say, I want a direct WhatsApp link, so that I can skip the form. It is in the form's first step, the contact section, and the footer.

## Scope

1. **Guided form** - a five-step dialog (full screen on mobile) with branching on the first answer, progress, back, and a message preview, in es and en, light and dark.
2. **Hero CTA** - the primary hero button opens the guided form.
3. **WhatsApp link** - one number constant and one link builder feed the form, the contact channels, and the footer.
4. **WhatsApp channel goes live** - the `whatsapp` entry of `contactChannels` gets its link.

## Out of Scope

- Sending the answers to our servers or the Business inbox (possible after spec 11, through its own spec).
- Click or step analytics: `src/lib/telemetry.ts` has no event API yet; add it with Faro in spec 05.
- A chat widget, floating button, or the WhatsApp Business API (Stage 8, ADR first).

## Expected Deliverable

1. Local and n2a at 360-1920px, es and en, light and dark: the hero CTA opens the form; it can be completed with the mouse, touch, and keyboard alone; every path (including "Todavía no sé") ends in a preview and an "Enviar por WhatsApp" link to `https://wa.me/5493435074655?text=<message built from the answers in the active language>` opening in a new tab; axe passes on every step.
2. The contact section and footer show the WhatsApp channel as a working link in both locales.
3. The gate passes.
