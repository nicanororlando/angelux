# Spec: WhatsApp Channel

> Created: 2026-12-02 · Status: Approved · Order: 25 · Roadmap: Stage 8 - WhatsApp subagent

## Overview

Angelux's WhatsApp Business number connected end to end (WhatsApp Cloud API): incoming messages land in a **Conversations** module, the owner reads and answers them in Angelux Business, and the **WhatsApp subagent** drafts replies the owner edits and sends. Every sent reply is kept as an example, so the agent learns the owner's way of answering (DEC-032).

## User Stories

- As the owner, I see every WhatsApp conversation in `/business/whatsapp` and answer from there while the 24-hour window is open.
- As the owner, I press "Sugerir respuesta", edit the agent's draft, and send it; nothing leaves without my click.
- As the owner, my sent replies become examples (which I can review and delete), so later drafts sound like me.

## Scope

1. **Webhook intake** - signed Meta webhook through the gateway into business-svc, idempotent by message id, with delivery statuses.
2. **Conversations module** - conversations and messages per organization, the 24-hour window, human sending through the Cloud API.
3. **WhatsApp inbox UI** - list, thread, composer, unread counts, es/en, light/dark.
4. **WhatsApp subagent** - closed tools (read the conversation, search examples, draft), evals.
5. **Reply examples** - every sent reply stored as an example for few-shot drafting and for the eval datasets; reviewable and deletable.

## Out of Scope

- Automatic replies and meeting booking (spec 26)
- Media (images, audio, documents): stored as "adjunto no soportado"; Meta message templates and messages outside the 24-hour window; other organizations' numbers (Stage 9); fine-tuning models

## Expected Deliverable

1. n2a with Meta's test number: a message sent from a test phone appears in `/business/whatsapp` within 10 s; the owner's reply arrives on the phone and its status moves to delivered/read; a replayed webhook stores nothing twice; a bad signature gets `401`.
2. "Sugerir respuesta" returns a draft in es/en; sending it stores an example visible in Settings → "Ejemplos de respuesta"; the subagent has no send tool; evals pass (quality ≥ 0.85, security 100%).
3. Gates pass; automation `ui/whatsapp.spec.ts` and `api/whatsapp-webhook.spec.ts` pass on local and n2a; desktop and mobile widths checked.
