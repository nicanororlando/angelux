# Playbook: Code review

Read when reviewing a diff: the `coder` agent's work in `/agent-os:execute`, your own `[opus]` task before committing, or a pull request. The checklist is not here: it is the spec, the component `CLAUDE.md` (critical rules, "don't use" table, `## Done`), and the `.claude/rules/` that match the changed files. This playbook is the method, so the review finds real defects and nothing else.

## Order

1. **Scope:** `git diff` (and `git diff --staged`); list the changed files and the spec subtasks they serve. A file outside the brief is a finding by itself
2. **Context:** read the surrounding code of each change (callers, imports, the test that covers it). Most apparent problems are already handled one frame up or by a type
3. **Behavior first:** does the diff do what the spec says, including its error and empty cases? Then the component rules, then security, then everything else
4. **Evidence:** run the task's tests and the gate yourself; never trust a reported result

## Pre-report gate

Before keeping a finding, answer all four. Any "no" or "unsure": lower the severity or drop it.

1. Can I cite the file and line?
2. Can I name the trigger: the input or state, and the bad outcome?
3. Did I read the context that might already handle it?
4. Would a senior engineer on this team change it in review?

**High and Critical need proof:** the line, the failure scenario, and why existing guards (types, validation, framework defaults, middleware) don't catch it. Without all three, it is Medium at most.

A review with zero findings is a valid result. Never manufacture findings to look thorough.

## Severity

| Severity | Meaning | In `execute` |
|---|---|---|
| Critical | Security hole, data loss or corruption, money wrong, tenant isolation broken | Fix now (as `[opus]`) |
| High | Spec behavior missing or wrong, unhandled error path that users hit, missing test for a rule | Fix now, or one corrective brief to the coder |
| Medium | Maintainability or performance issue with a concrete cost | Fix if small; otherwise list it in the summary |
| Low | Naming, minor duplication | Fix while there, or skip |

## Usual false positives: skip them

- "Add error handling" where the caller, the error middleware, or an error boundary already handles it
- "Missing validation" on internal functions whose callers validate at the boundary (trace one caller first)
- "Magic number" for HTTP codes, obvious units (`1000` ms, `60`, `24`, `1024`), indexes `0`/`-1`, and test expectations
- "Function too long" for exhaustive `switch`, config objects, test tables, generated code
- "Possible null" when a guard or type narrowing is in scope
- "N+1" on fixed, small loops or batched paths
- "Missing await" on calls deliberately detached (`void` prefix or comment)
- Style the formatter or linter already enforces, and stack changes ("use TypeScript", "use another library") the profile did not choose
- Security theater: non-cryptographic `Math.random()`, `eval` in a deliberate plugin loader

## What generated code gets wrong

Look hardest here; these slip past tests that the same agent wrote:

- **Tests that prove nothing:** asserting the mock, snapshotting without checking values, catching the error the test should expect, a test that passes before the implementation existed
- **Scope creep:** refactors, renames, or "improvements" outside the task; new dependencies the brief didn't name
- **Silenced tools:** `eslint-disable`, `@ts-ignore`, `# type: ignore`, `# noqa`, `#pragma warning disable`, `.skip`/`.only`, lowered coverage thresholds, loosened lint config (the guard blocks config edits; inline suppressions it does not)
- **Invented APIs:** library functions or options that don't exist in the installed version (check `package.json`/lockfile version, then the docs)
- **Trust boundaries:** user input reaching queries, file paths, URLs, shell, or prompts; authorization checked on the list route but not on the single-resource route
- **Swallowed errors:** empty `catch`, catch-and-log-and-continue on a write path, default values that hide a failed read
- **Drift:** a second way of doing something the component already does (another HTTP client, date helper, error type)

## What tools don't catch, by stack

| Profile | Check by reading |
|---|---|
| `web-react` | Effect dependencies that are complete but wrong (refetch loops); state derived and stored instead of computed; list keys from indexes on reorderable lists; loading, empty, and error states all present; accessible names on new controls |
| `node-api`, `net-services` | Ownership check on every resource route (BOLA); transaction boundaries around multi-row writes; unbounded queries; timeouts on outbound calls; error details leaking into responses |
| `java-remote` | Blocking calls inside reactive chains; `WebClient` calls without timeout and resilience; tokens forwarded to the right audience only |
| `ai-python-langgraph` | Tool calls that act without checking the caller; prompt text built from untrusted input without delimiting; missing cost or step limits; evals updated with the behavior change |
| `automation-playwright` | Waits on fixed timeouts; specs that write data without the prod-safe guard; tags matching what the spec really does |
| `infra-terraform` | Wider IAM than the resource needs; public exposure; values that belong in a variable or secret; destructive changes in the plan |

## Output

In `execute`, act on findings directly (fix, brief the coder, or list). When asked for a written review:

```markdown
## Review: [scope]
| Severity | File:line | Problem (trigger → outcome) | Fix |
|---|---|---|---|
Verdict: approve | approve with fixes listed | block (any Critical, or High not fixed)
```
