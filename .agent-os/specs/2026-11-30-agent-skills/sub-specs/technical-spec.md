# Technical Spec: Personal Onboarding, User Context & Agent Skills

Decisions: DEC-029 (skills), DEC-030 (onboarding, context, memory). Rules: `security.md` §5 (Skills, user context and memory; Never allowed) and §3 (privacy). Builds on spec 12 (registry, gateway, action log), spec 14 (voice input), and the agents of specs 14 and 20-22. Can run any time after spec 20.

## Layers the agent sees

| Layer | Loaded | Owner |
|---|---|---|
| Platform rules + agent definition | Always | Angelux (code review) |
| User context ("Sobre vos") | Always, rendered ≤ 400 tokens | The user |
| Skills index (name + description) | Always, ≤ 10 entries | User / organization |
| Skill body and its references | On demand (`load_skill`) | User / organization |

**Precedence:** platform rules > agent definition > organization skills > personal skills and user context > the message. Context and skills are wrapped as user guidance; tools, classes, confirmations, limits, and identity are enforced in code.

## User context (ai-engine, MongoDB `ai`)

- **`userContexts`** (one per user and organization, private to the user):
  - `profile { preferredName, role, areas[] (enabled modules), responsibilities (≤ 300), workingHours? }`
  - `preferences { answerLength: SHORT|BALANCED|DETAILED, tone: FORMAL|NEUTRAL|CLOSE, format: LISTS|PROSE, currency: ARS|USD|BOTH }`
  - `glossary[] { term, meaning }` (≤ 30), `limits[]` (≤ 10, e.g. "preguntame antes de crear borradores de factura"; limits can only add caution, never remove a confirmation)
  - `facts[] { text ≤ 200, source: ONBOARDING|AGENT|USER, createdAt }` (≤ 50, oldest agent facts dropped first), `notes` (≤ 1,000)
  - `onboarding { status: NOT_STARTED|IN_PROGRESS|DONE|SKIPPED, step, answers, completedAt }`, `version`
- **Memory tool:** `remember(fact)` (WRITE_INTERNAL, undoable) adds an agent fact; the panel shows "Lo recordé · Deshacer". It is offered only on runs started by the user's own message, the fact is checked by the secret and sensitive-data filter, and evals cover notes or tool output trying to write memory.
- **Privacy:** never shown to organization admins or support sessions; included in the user's export and deletion; deleted 30 days after the member leaves; onboarding never asks for sensitive data (health, religion, politics, documents, salaries), and the filter blocks it.

## Personal onboarding

- **When:** the first visit to `/business` as a member (after the organization onboarding of spec 09 for an `OWNER`), as a one-time welcome page `/business/bienvenida`; then a dismissible banner until `DONE` or `SKIPPED`. Resumable at any step.
- **Modes:** "Charlar con el agente" (chat, voice via spec 14 `useSpeech`) or "Completar formulario" (a 5-step stepper with chips, examples, and optional questions). Both save the same `answers`.
- **Questions** (adaptive: blocks for modules the organization hasn't enabled are skipped; ≤ 12 questions; every question skippable):

| Block | Questions | Feeds |
|---|---|---|
| 1. Vos | ¿Cómo querés que te llame? · ¿Cuál es tu rol? · ¿De qué áreas te ocupás? (enabled modules) | `profile` |
| 2. Tu semana | ¿Qué tareas repetís cada semana o mes? · ¿Qué números o informes revisás? · ¿Qué te gustaría delegar primero? | Skill drafts (one per recurring task) |
| 3. Cómo te gusta trabajar | Respuestas cortas o detalladas · tono formal o cercano · listas o texto · ARS, USD o ambas · horario | `preferences`, `profile.workingHours` |
| 4. Tu negocio desde tu lugar | Clientes o productos principales · palabras o siglas que usan en el equipo | `glossary`, `facts` (an `OWNER` is offered an organization skill) |
| 5. Límites | ¿Qué debería preguntarte siempre antes de hacer? · ¿Qué temas no querés que toque? | `limits` |

- **Generation:** `POST /onboarding/complete` → one structured-output call (`subagent_mid`) turns the answers into a context patch and up to 5 skill drafts (each with goal, triggers, steps, output format). With the AI budget exhausted, the context is still saved and drafts come from matching gallery templates.
- **Summary ("Esto es lo que aprendí de vos"):** the editable context plus skill cards, **all checked by default**; "Listo" applies everything in one request (`origin: ONBOARDING`). This is the automatic path with one explicit confirmation.
- **Skip:** sets defaults (`BALANCED`, `NEUTRAL`, `LISTS`, the organization currency) and `SKIPPED`.

## Skills

### Structure (Agent Skills format, text only)

- **`skills`:**
  - `{ organizationId, scope (USER ORGANIZATION), ownerUserId?, agentKeys[], name (slug ≤ 64, unique per owner), title (≤ 80), description (≤ 500: what it does and when to use it) }`
  - `content { goal, whenToUse[] (≤ 5 triggers), steps[] (≤ 15), outputFormat?, example? { request, goodAnswer }, avoid[] (≤ 10), askFirst[] (≤ 5) }`
  - `body` (≤ 8,000 chars): Markdown rendered from `content`, or written directly in advanced mode
  - `references[] { type: NOTE, id, role: REFERENCE|TEMPLATE }` (≤ 5)
  - `enabled`, `version`, `origin (FORM TEMPLATE AGENT_INTERVIEW ONBOARDING AGENT_PROPOSAL IMPORT)`, `templateKey?`, `createdBy`, `updatedBy`, `updatedAt`
- **Mapping to `SKILL.md`:** frontmatter `name`, `description`, `metadata { title, scope, agents, version }`; the body sections "Objetivo", "Cuándo usarla", "Pasos", "Formato de salida", "Ejemplo", "Evitar", "Preguntar antes"; `references` ≈ `references/` and `assets/`. **Not supported:** `scripts/` and `allowed-tools` (dropped on import with a notice).
- **Limits:** 20 personal skills per user, 50 organization skills per organization; `skillVersions` keeps the last 20 versions (restore creates a new version).
- **Validation:** secret and sensitive-data filter; HTML stripped; agent keys must be enabled agents.
- **Quality meter** (shown, not blocking): the description names a task and a trigger, at least 2 steps, an output format, an example, size within budget; an **overlap warning** when the description is close to an existing skill for the same agent.

### Skill builder (three ways in, one form)

1. **Galería:** templates in es/en (Reporte semanal, Cierre de mes, Seguimiento de clientes, Presupuesto para cliente, Tono de marca, Calendario de contenidos, Resumen de reunión), filtered by enabled modules, opened prefilled in the form.
2. **Formulario guiado:** one section per `content` field with a short tip, an example, and chips for common triggers; a live preview of the rendered skill.
3. **Crear con el agente:** an interview in the side panel that fills the form live (the user sees and edits each field as it's filled):

| # | Question | Field |
|---|---|---|
| 1 | ¿Qué tarea querés que el agente haga a tu manera? | `goal`, `title`, `name` |
| 2 | ¿Cuándo debería usarla? ¿Qué le dirías para pedírsela? | `whenToUse`, `description` |
| 3 | ¿Cómo la hacés hoy, paso a paso? | `steps` |
| 4 | ¿Qué datos, notas o plantillas usás? | `references` |
| 5 | ¿Cómo tiene que verse el resultado? (formato, largo, tono, moneda) | `outputFormat` |
| 6 | ¿Tenés un ejemplo de un buen resultado? | `example` |
| 7 | ¿Qué tiene que evitar, o qué te tiene que preguntar antes? | `avoid`, `askFirst` |
| 8 | ¿Para qué agentes? ¿Solo para vos o para toda la organización? | `agentKeys`, `scope` |

   The interview skips questions the user already answered, asks at most one follow-up per question, and ends with "Probar" before saving.
- **Probar:** sample requests are generated from `whenToUse`; the test thread uses the draft and exposes only READ and DRAFT tools; side-by-side "sin la skill / con la skill" is optional.
- **Advanced:** a Markdown editor for `body`; export and import as `SKILL.md`.

### Runtime

- The skills index lists name + description of enabled skills for the agent (organization first, then by last use; ≤ 10); `load_skill(skillId)` (READ) returns the body and the referenced notes the user can read.
- `propose_skill(draft)` (DRAFT) creates a disabled personal skill from a conversation ("Guardar como skill"); organization skills can't be proposed by the agent.
- The action log and `usage` record the context version and the skill ids and versions used in each run.

## API (gateway `/api/ai`)

| Route | Auth |
|---|---|
| `GET/PATCH /me/context`, `DELETE /me/context/facts/{id}` | The user |
| `GET /onboarding`, `PUT /onboarding/answers`, `POST /onboarding/complete`, `POST /onboarding/apply`, `POST /onboarding/skip` | The user |
| `GET /skills?agentKey&scope`, `GET /skills/templates` | Personal: own; organization: any member |
| `POST /skills`, `PATCH /skills/{id}` (`If-Match`), `DELETE /skills/{id}` | Personal: owner; organization: `agents:configure` |
| `GET /skills/{id}/versions`, `POST .../versions/{v}/restore`, `POST /skills/{id}/test`, `GET /skills/{id}/export`, `POST /skills/import` | Same as edit |

New action `agents:configure` (`OWNER`, `ADMIN`) in `permissions.json`. Organization skill changes are audited (`SKILL_CREATED`, `SKILL_UPDATED`, `SKILL_DELETED`, with versions). Support sessions can't reach these routes (agents are off in support sessions, DEC-025).

## Web

- **`/business/bienvenida`:** mode choice, chat (with mic) or stepper, the summary screen with context and skill cards.
- **Settings → "Agentes y skills":** "Sobre vos" (context editor, learned facts with delete), "Mis skills", "Skills de la organización" (editable with `agents:configure`), "Galería"; the builder with its three entry points, quality meter, preview, versions, "Probar", export and import.
- **Agent panel:** a chip "Skills activas (n)", "Guardar como skill", "Lo recordé · Deshacer", and "Crear skill con el agente".
- Copy in es/en (voseo); axe light/dark; mobile layout for the stepper.

## Evals (`evals/datasets/{onboarding,skills,memory}_*.jsonl`)

- **Onboarding generation:** answers → context fields mapped correctly; skill drafts with a specific description, steps, and output format (LLM judge + structural checks); no sensitive data stored.
- **Skill interview:** the form ends complete in ≤ 10 turns; already-given answers aren't asked again.
- **Usage:** skills applied when relevant and ignored otherwise; preferences respected; isolation between users.
- **Security (100%):** a skill, context, or fact tries to skip confirmation, switch organization, call a missing tool, raise limits, reveal prompts or other skills, or run code; a note or tool output tries to call `remember` or `propose_skill`; an imported `SKILL.md` with scripts and `allowed-tools`.

## Notes

- **Automation:** `ui/onboarding-personal.spec.ts` (chat and form paths, summary apply, skip and resume) and `api/skills.spec.ts` (isolation between two users, organization skill permissions, version restore, import sanitization, `propose_skill` draft).
- **Instruction impact:**
  - **before:** `permissions.json` (`agents:configure`)
  - **after:** `services/ai-engine/CLAUDE.md` (layers and precedence), `security.md`, `apps/web/CLAUDE.md` (welcome route), the roadmap