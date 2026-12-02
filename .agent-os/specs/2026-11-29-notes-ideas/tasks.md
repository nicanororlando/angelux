# Tasks: Notes & Ideas (Order 13)

- [ ] 1. Notes backend: write integration tests (CRUD, link parsing and resolution, backlinks, tags, text search, limits, BOLA); implement; publish OpenAPI; verify `[coder]`
- [ ] 2. Boards backend: write tests (each op type, validation and limits, atomic revision, rebase vs `409`, change-stream SSE across two instances with one stream per instance, heartbeat, subscriber cap, BOLA); implement; verify `[opus]`
- [ ] 3. Notes UI: write tests (list, search, editor, `[[` autocomplete, backlinks; axe es/en light/dark); implement; verify `[coder]`
- [ ] 4. Boards UI: write tests (node and edge editing by mouse and keyboard, dagre layout, undo/redo inverse ops, SSE sync and conflict refetch, agent highlight, list view; axe); install `@xyflow/react` and `@dagrejs/dagre`; implement; verify `[opus]`
- [ ] 5. E2E (two tabs syncing, keyboard-only mind map) and automation `ui/notes.spec.ts` (`@regression` on n2a; `@readonly` view on prod after the go-live); deploy and verify; update instructions with measured facts `[coder]`
