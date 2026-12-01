# Angelux: Claude Code bridge

The project rules live in `.github/` (Agent OS, written for GitHub Copilot). This file only connects Claude Code to them. Change rules there, never copy them here.

@.github/copilot-instructions.md
@.github/instructions/core.instructions.md
@.github/instructions/workflow.instructions.md

## Component rules

Copilot applies these by path (`applyTo`); Claude Code does not. Before planning, editing, creating or reviewing files of a component, read `.github/instructions/<component>.overview.instructions.md`, then every other `.github/instructions/<component>.*.instructions.md` whose `applyTo` glob matches the files you touch.

| Path | `<component>` |
|---|---|
| `apps/web/` | `web` |
| `apps/gateway/` | `gateway` |
| `services/business-svc/` | `business-svc` |
| `services/ai-engine/` | `ai-engine` |
| `automation/` | `automation` |
| `infra/` | `infra` |

## Translating Copilot references

- `/agent <name>` and `/<prompt>` in those files mean the commands in `.claude/commands/`: `/tasks-execute`, `/spec-create`, `/spec-and-execute`, `/product-advisor`, `/sync-instructions`, `/upgrade-framework`, and `/angelux-security-review` (for `security-review`).
- "Scoped files load automatically" is not true here: follow **Component rules** above.
- A `model:` field in `.github/agents/` does not apply. The developer picks the model; `.github/README.md` lists the specs that need a stronger one.

## Attribution

The project rule wins over Claude Code's default: no `Co-Authored-By` trailers, no "Generated with" lines in commits or pull requests, and no AI-generation header comments.
