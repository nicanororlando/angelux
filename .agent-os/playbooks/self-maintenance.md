# Playbook: Self-Maintenance (keeping the instructions true)

Instructions that no longer match the code are worse than none, because agents trust them. Skills follow this playbook whenever they change instructions.

## Who may change what

| Area | Changed by | How |
|---|---|---|
| `agent-os:managed` sections of the project `CLAUDE.md` | `/agent-os:init`, `/agent-os:sync` | Only the content between `<!-- agent-os:managed:begin X -->` and `<!-- agent-os:managed:end X -->` |
| Component `CLAUDE.md`, `.claude/rules/<component>-*`, `.agent-os/stacks/<component>/` | `/agent-os:init`, `/agent-os:sync` | Activation from the plugin's stack profiles, or project facts (commands, layout, durations, issues, known deviations) |
| `.agent-os/product/*` | Init, spec skills, `/agent-os:advisor`, `/agent-os:sync` | Only with the developer's approval of the exact change (init writes them from the approved discovery). Follow each file's template; decisions are appended, never rewritten |
| `.agent-os/playbooks/` | `/agent-os:sync upgrade` | Refreshed from the plugin after an update, shown as a diff |
| `.agent-os/agent-os.yml` | `/agent-os:init`, `/agent-os:sync` | Plugin version, environment mode, and components with their profile versions, values, and options |
| `.claude/settings.json` | `/agent-os:init`, `/agent-os:sync` | Permissions for the stacks in use; never weaken a `deny` rule |
| Core rules and unmanaged sections of `CLAUDE.md` | An explicit developer request | Never as a side effect of other work |
| The plugin itself (skills, stacks, playbooks, templates, hooks) | The plugin repository | Changed there and versioned; projects pick it up with `/agent-os:sync upgrade` |

## Drift triggers

A component, module, stack, data store, or environment is added, removed, renamed, or moved; a command, script, port, tool version, or gate step changes; a folder convention changes; a CI workflow is added or changed; a recurring problem gets a workaround (Common issues); measured durations or test counts drift.

## Procedure

1. **Detect:** compare the instructions with reality (manifests, scripts, folders, workflows, `architecture.md`, `delivery.md`)
2. **Propose:** a grouped diff (file → section → before/after), with a reason per change
3. **Approve:** apply only approved changes. Instruction impact listed in an approved spec counts as approved: *before* items run as the spec's first parent task, *after* items as its last. Drift found during execution goes into the completion summary
4. **Validate:** `node <plugin>/scripts/validate.mjs project` (placeholders, `_Set by`, markers, `paths:` globs, links, line endings)
5. **Commit:** `docs: sync agent instructions` (or inside the spec's parent-task commit), staged by path, then push

## Keep context small

- The project `CLAUDE.md` stays under ~1,500 words and a component `CLAUDE.md` under ~1,000: move detail to `.claude/rules/` (path-scoped) or `.agent-os/` (on demand)
- Never add a rule that a tool can enforce (linter, formatter, compiler, hook, settings): configure the tool instead
- Prefer one precise fact ("gate takes 40 s, 212 tests") over prose

## Never

- Delete or rename a managed marker, or edit outside managed sections during a sync
- Weaken a rule to make a change pass; raise the conflict instead
- Write rules for code that doesn't exist yet
- Copy secrets, credentialed URLs, or personal data into instructions
