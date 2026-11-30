# Technical Spec: Tasks Board

## business-svc `Modules/Tasks`

- **`tasks`:**
  - `title` 1-200, `description?` (Markdown ≤ 10 KB), `status` (`TODO IN_PROGRESS DONE`), `priority` (`LOW MEDIUM HIGH`), `dueDate?` (`YYYY-MM-DD`)
  - `tags[]`, `assigneeId?` (must be a member), `order` (float, within a status), `customFields` (validated against `configuration.customFields` with `appliesTo: TASK`)
  - `source? { type: NOTE|BOARD_NODE, noteId?, boardId?, nodeId? }`, `completedAt?`, `origin` (`USER|AGENT`)
  - indexes `organizationId+status+order`, `organizationId+assigneeId+status`, `organizationId+dueDate`
- **Endpoints:** CRUD + list (filters `status`, `priority`, `assigneeId`, `tag`, `due=OVERDUE|THIS_WEEK`, `search`); `POST tasks/{tid}/move` `{ status, beforeId?, afterId? }`; `POST tasks/from-source` `{ source, title? }`. Overdue is computed in the organization time zone.
- **Notes link:** the Notes `Public/` interface validates the source, and the task id is stored on the node (`data.taskId`) through a board op.

## Web (`src/business/features/tasks`)

- **Board:** three columns; `@dnd-kit/core` with keyboard sensor and Spanish/English announcements, plus a "Mover a…" menu; cards show title, priority badge, due date (overdue = `error` text + icon), and assignee initials.
- **List view:** `DataTable`; the view toggle in the URL; filters in the URL.
- **Detail sheet:** fields, `CustomFieldsForm`, source link.
- **"Convertir en tarea":** an action on notes and board nodes.

## Ideas agent tools (ai-engine)

| Tool | Class |
|---|---|
| `list_tasks(filters)` | READ |
| `create_task(...)` | WRITE_INTERNAL |
| `create_tasks_from_nodes(boardId, nodeIds, dueDate?)` | WRITE_INTERNAL, max 20 per call |
| `update_task_status(taskId, status)` | WRITE_INTERNAL |
| `delete_task` | DESTRUCTIVE → confirmation |

Evals add task-creation and wrong-assignee cases.

## Notes

- **Navigation:** `tasks` available.
- **Instruction impact (after):** the roadmap.
