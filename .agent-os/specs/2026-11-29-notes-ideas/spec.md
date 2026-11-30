# Spec: Notes & Ideas

> Created: 2026-11-29 · Status: Planning · Order: 13 · Roadmap: Stage 2 - Notes & ideas

## Overview

The first module: linkable notes with tags, and visual boards (canvases of boxes and arrows, mind maps, concept maps), stored by business-svc (`Notes` module). Boards update in **realtime** for everyone viewing them (and, from spec 14, as the Ideas agent edits them).

## User Stories

- As a user, I write notes, tag them, link them with `[[...]]`, and see backlinks.
- As a user, I draw boxes and arrows, or build a mind map that lays itself out, move and connect nodes by hand or keyboard, and undo mistakes.
- As a user with the board open in two tabs, changes appear in both instantly.

## Scope

1. `Notes` module: notes, tags, links/backlinks, boards with an operations API and a change stream → SSE
2. Web: notes list/editor, tags, backlinks, search; board editor with React Flow (canvas, mind map with auto layout, concept map with labeled edges); realtime; undo/redo
3. Navigation: `notes` available

## Expected Deliverable

1. n2a (desktop and mobile, es/en, light/dark): create notes with tags and `[[links]]`; backlinks appear; search finds by text and tag.
2. Create a mind map, add and connect nodes by mouse and keyboard, auto-layout it; a second tab sees each change within 1 s; a concurrent edit conflict resolves without losing either change.
3. Gates pass (unit, integration, axe, e2e); BOLA tests for notes and boards.
