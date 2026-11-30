# Spec: Business Foundation

> Created: 2026-11-29 · Status: Planning · Order: 09 · Roadmap: Stage 1 - Business foundation

## Overview

The private area of `apps/web` on the real backend:
- session-based guard and sign-in redirect, and the "pending approval" page
- layout (sidebar, sheet, top bar with organization, theme and language switchers, agent button, user menu), with navigation driven by the organization's configuration
- the **onboarding** that applies a business template (DEC-019)
- **settings**: profile and preferences, organization, members and invitations, template editor
- the generic HTTP data layer and custom-fields renderer reused by every module

## User Stories

- As the owner, after my first sign-in I answer a short form about my business, review the recommended setup (modules, contact types, stages, fields), adjust it, and confirm.
- As a user, I only see the modules my organization uses, in my language and theme.
- As an owner, I invite people by email with a role and change roles later.

## Scope

1. `/business/*` lazy area, `RequireAuth` (session), `/business/pendiente`, logout
2. `BusinessLayout`, navigation registry filtered by `configuration.modules`, organization switcher (when there are several)
3. Onboarding wizard (form; the agent option appears in spec 14)
4. Settings: profile and preferences (server-side), organization, members and invitations, template editor
5. Data layer: `HttpRepository`, TanStack Query, MSW from OpenAPI, `CustomFieldsForm`, `can()`

## Expected Deliverable

1. n2a (1440/390px, es and en, light and dark): an invited user signs in, completes onboarding, and sees only the chosen modules ("Próximamente" for unbuilt ones); a non-invited user lands on "pendiente de aprobación".
2. The owner invites a member, who signs in into the same organization with the given role; a `VIEWER` can't edit settings.
3. The gate passes with unit, axe (every state, both themes), and e2e (MSW/`page.route`); automation `ui/business.spec.ts` (`@smoke @readonly`) passes on n2a (and on prod after the go-live, DEC-027).
