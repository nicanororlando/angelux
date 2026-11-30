---
name: tasks-execute
description: "Executes an existing spec's tasks with TDD, runs each touched component's validation gate, and commits and pushes each completed parent task."
argument-hint: "A spec folder under .agent-os/specs/ and optional parent task numbers; blank = newest spec."
model: ['claude-sonnet-5.5', 'Claude Sonnet 5.5 (copilot)']
---

# Execute Tasks

Read `.github/prompts/execute-tasks.prompt.md` and follow it step by step. Input:

```
$ARGUMENTS
```