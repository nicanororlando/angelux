# Technical Spec: Notes & Ideas

## business-svc `Modules/Notes`

### Collections

| Collection | Fields | Indexes |
|---|---|---|
| `notes` | `title` 1-200, `content` (Markdown ≤ 50 KB), `tags[]` (normalized, ≤ 20), `links[]` (note ids parsed from `[[Title]]` or `[[id]]`, resolved server-side), `origin` (`USER\|AGENT`), `agentActionId?` | `organizationId+updatedAt`, `organizationId+tags`, text index on `title`+`content` |
| `boards` | `title`, `kind` (`CANVAS MIND_MAP CONCEPT_MAP`), `nodes[] { id, type: BOX\|NOTE_REF\|TEXT, label ≤ 500, noteId?, position {x,y}, size?, parentId? }` (≤ 2,000), `edges[] { id, source, target, label? ≤ 200 }` (≤ 4,000), `revision` (int), `layout` (`MANUAL\|TREE\|RADIAL`) | `organizationId+updatedAt` |
| `boardOps` | `{ boardId, revision, ops[], actorType: USER\|AGENT, actorId, agentActionId?, at }` | TTL 30 days (history for undo and sync) |

### Endpoints (`/api/v1/organizations/{id}/...`)

- **Notes:** CRUD + list (`search`, `tag`, `sort`); `GET notes/{nid}/backlinks`; `GET tags`.
- **Boards:** CRUD; `POST boards/{bid}/ops` `{ baseRevision, ops[] }`.
  - op types: `addNode`, `updateNode`, `moveNodes`, `removeNodes` (also removes their edges), `addEdge`, `updateEdge`, `removeEdge`
  - validated (ids exist, limits), applied atomically with `revision+1`
  - if `baseRevision` < current, ops are rebased server-side when they don't touch the same ids, otherwise `409 revision_conflict` with the current revision
- **Realtime:** `GET boards/{bid}/events` (SSE): `snapshot` on connect, then `ops { revision, ops, actorType }`; fed by **one MongoDB change stream per instance** on `boardOps` (works across instances), fanned out in memory to the local subscribers of each board (never one change stream per subscriber); heartbeat every 20 s; max 50 subscribers per board.
- **Permissions:** area `notes` (`notes:read`, `notes:write`, `notes:delete`).

## Web (`src/business/features/notes`, `.../boards`)

- **Notes:**
  - list with search and a tag filter
  - editor: textarea + live Markdown preview (sanitized), `[[` autocomplete, tag input; a backlinks panel
  - copy in es/en
- **Boards:**
  - React Flow (`@xyflow/react`): node types Box / NoteRef (opens the note) / Text; edges with optional labels
  - mind map: tree layout with `@dagrejs/dagre` (auto on add, or manual)
  - concept map: free layout with labeled edges
  - keyboard: Tab/arrows select, Enter edits, `N` adds a child, Delete removes; undo/redo (local stack of own ops, sending inverse ops)
  - minimap and zoom controls
- **Sync:**
  - `useBoardSync(boardId)`: SSE events apply remote ops; local ops are applied optimistically, then confirmed by revision; on `409` re-fetch and reapply
  - agent ops are highlighted for 2 s and show an "Agente" chip
- **Accessibility:** a list view of the board (outline of nodes and connections) is available as the text alternative; axe on both views.

## Notes

- **Dependencies:** `@xyflow/react`, `@dagrejs/dagre`, `react-markdown` (+ `remark-gfm`), already sanitized as in spec 12.
- **Streaming:** depends on SSE through the edge (spec 08 open question 4).
- **Instruction impact (after):** `design-system.md` › Canvas and maps as built; the roadmap.
