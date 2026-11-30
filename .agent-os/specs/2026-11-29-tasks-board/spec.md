# Spec: Tasks Board

> Created: 2026-11-29 · Status: Planning · Order: 15 · Roadmap: Stage 3 - Tasks

## Overview

`Tasks` module: tasks with a board (To do / In progress / Done) and a list view, filters, details, custom fields from the template, and conversion of notes or board nodes into tasks, by hand or by the **Ideas agent** (new task tools).

## User Stories

- As a user, I create tasks with priority, due date, tags, and an assignee, and move them across the board by mouse or keyboard.
- As a user, I turn an idea (note or node) into a task that keeps a link back to it.
- As the owner, I tell the agent "convertí estas ideas en tareas para esta semana" and it creates them (logged, undoable).

## Expected Deliverable

1. n2a (desktop/mobile, es/en, light/dark): create, edit, and move tasks (drag and "Mover a…"); filters (status, priority, assignee, tag, overdue) survive a reload; a node converted into a task links both ways.
2. The agent creates tasks from a selected branch; "Deshacer" removes them; evals pass.
3. Gates pass; BOLA tests; automation `ui/tasks.spec.ts`.
