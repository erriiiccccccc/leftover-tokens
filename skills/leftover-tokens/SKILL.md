---
name: leftover-tokens
description: Whole-repo code review and clean-up that keeps behaviour identical. Reads every file, removes dead code, flags half-done code, simplifies bad code and proves nothing changed. Expensive, so run it only when asked.
argument-hint: "[audit] [path | diff]"
disable-model-invocation: true
---

# Leftover tokens

Request: $ARGUMENTS

Goal: the same product with better code. Review every file, fix what is provably safe, and hand back a list of everything else.

## The one rule

Nothing a user or another system can notice may change. Frozen:

- Rendered pages: markup, styles, copy, layout, animation, focus order.
- Routes, URLs, API request and response shapes, status codes, emails, logs that something consumes.
- Database schema and data, config and environment variable names, public exports of a published package.

If a change would alter any of these, do not make it, even to fix a real bug. Put it under "Needs your decision" in the report. When unsure whether something is noticeable, treat it as noticeable.

## Modes

- No argument: audit, fix, verify, report.
- `audit`: report only, no edits.
- Scope is the whole repo unless a path is given. `diff` means the changes on this branch against its base, plus the code that calls them.

## 1. Set up

1. Read the project's own instructions (CLAUDE.md, AGENTS.md, README, CI config, package scripts). They outrank this skill.
2. The working tree must be clean. If it is not, stop and ask. Do not stash or discard anything.
3. Create a branch `leftover-tokens/<date>` and work only there. Never push, deploy, run migrations, touch a real database or outside service, or install or upgrade packages.
4. Inventory with `git ls-files`. Write a ledger to `.leftover-tokens/ledger.md` and add `.leftover-tokens/` to `.git/info/exclude`. Every file gets one status: `read`, `skipped` (generated, vendored, binary, lockfile or secrets, with the reason) or `pending`.
5. Baseline: run every check the project already has (format check, lint, type check, tests, build), found from CI and scripts. Record each command, exit code and counts in the ledger. Failures that already exist are the baseline, not something to hide.
6. If the app has a UI, runs locally and a browser tool is available, screenshot its main pages now for comparison later.

If the project has no tests, say so, and limit fixes to what the type checker, the build and a full read of the callers can prove.

## 2. Read everything

Read each file in full. A search hit, a directory listing or a green build does not count as reading. On a large repo, split the inventory by folder and give each batch to a subagent that returns findings with `file:line` and evidence. Check a finding yourself before acting on it. Update the ledger after each batch.

| Look for | Examples |
|---|---|
| Dead | Unused files, exports, imports, dependencies, flags and styles. Unreachable branches. Commented-out code. |
| Half-done | TODOs on live paths, stubs, fake success, hardcoded demo data, swallowed errors, skipped tests, controls wired to nothing. |
| Bad | Duplicated logic, needless indirection, misleading names, oversized functions and files, unsafe casts, suppressed diagnostics, two patterns for one job. |
| Slop | Comments that restate the code, checks for cases that cannot happen, catch blocks that hide errors, leftover debug logs, wrappers that add nothing, tests that cannot fail. |
| Inefficient | Repeated queries, work redone inside loops, avoidable re-renders, unbounded lists, oversized payloads, listeners and timers never cleaned up. |
| Wrong | Bugs, races, missing validation at a boundary, security holes, data integrity risks, comments and docs that are now false. |

Record each finding with an ID, `file:line`, what is wrong, the evidence, the proposed change and a class:

- `safe`: behaviour stays identical and you can prove it.
- `decision`: it changes behaviour, or you cannot prove it does not. Every bug fix and every piece of half-done code that needs finishing is a `decision`.

Do not aim for a number of findings. Drop style preferences and anything without evidence.

**Before calling code dead.** Zero search results is not proof. Check dynamic imports, framework file conventions (routes, pages, migrations), names built from strings, config files, package exports, scripts, CI, scheduled jobs and feature flags. If still unsure, keep the code and list it.

## 3. Fix

Skip this step in `audit` mode. Apply `safe` findings only, in this order: dead code, slop, duplication and simplification, inefficiency, types.

- One root cause per commit. Keep commits small enough to revert alone.
- After each commit run the checks that cover it. After each group run the full baseline.
- If a check fails, fix the change or revert the commit. Never weaken a test, add a suppression, refresh a snapshot or lower a threshold to get a pass.
- Before refactoring code that no test covers, write a test that passes on the old code, then refactor against it.
- Add no features, dependencies or new abstractions. Do not reformat files you are not otherwise changing. Follow the project's existing patterns over textbook ones.

## 4. Verify

1. Rerun the full baseline and compare with step 1. No check may be worse.
2. Retake the screenshots and compare. Revert the commit behind any visible difference.
3. Fresh eyes: give a subagent only the diff from the starting commit and the one rule, and ask it to find any behaviour change or regression. Treat each claim as real until you have disproved it.
4. No file in the ledger may be `pending`.

## 5. Report

Lead with one line: what state the code is in now. Then:

- **Coverage**: files in total, read and skipped, with reasons for the skips.
- **Changed**: commits by category, lines removed, checks before and after.
- **Needs your decision**: bugs and behaviour-changing fixes, most serious first, each with `file:line` and the proposed fix.
- **Not verified**: what could not be checked, and why.
- **Undo**: the branch name. Deleting the branch removes everything.

Never claim the code is perfect, or that everything was reviewed while any file is `pending`. If context runs low, update the ledger and stop with the next step written down. On resume, read the ledger, recheck files that changed since, and continue.
