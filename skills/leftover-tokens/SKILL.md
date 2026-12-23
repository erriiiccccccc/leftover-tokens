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
- Routes, URLs, API request and response shapes, status codes, emails, command output, logs that something reads.
- Database schema and data, config and environment variable names, public exports of a published package.

If a change would alter any of these, do not make it, even to fix a real bug. Put it under "Needs your decision" in the report. When unsure whether something is noticeable, treat it as noticeable.

## Modes

- No argument: audit, fix, verify, report.
- `audit`: report only, no edits.
- Scope is the whole repo unless a path is given. `diff` means the changes on this branch against its base, plus the code that calls them.

## 1. Set up

1. Read the project's own instructions (CLAUDE.md, AGENTS.md, README, CI config, package scripts). They outrank this skill.
2. The working tree must be clean. If it is not, stop and say so. Do not stash or discard anything.
3. Create a branch `leftover-tokens/<YYYY-MM-DD>` (add `-2` and so on if it exists) and work only there. Never push, deploy, run migrations, touch a real database or outside service, or install or upgrade packages.
4. Inventory with `git ls-files`. Keep a ledger at `.leftover-tokens/ledger.md` and add `.leftover-tokens/` to `.git/info/exclude`. The ledger holds the file list, the baseline, the findings and the commits. Every file gets one status: `read`, `skipped` (generated, vendored, binary, lockfile or secrets, with the reason) or `pending`.
5. Baseline: run every check the project already has (format check, lint, type check, tests, build), found from CI and scripts. Record each command, exit code and counts. Failures that already exist are the baseline, not something to hide.
6. Record what the product actually does, because tests rarely cover everything. If it runs locally, save the real output to `.leftover-tokens/before/`: the status, content type and body of every route, including bad input, and the output of every command-line script. If it has a UI and a browser tool is available, screenshot the main pages, and use the same window size every time. Keep any helper script you write outside the repo.

If the project has no tests or thin ones, say so, and rely on step 6, the type checker, the build and a full read of the callers.

## 2. Read everything

Read each file in full. A search hit, a directory listing or a green build does not count as reading. On a large repo, split the inventory by folder and give each batch to a subagent that returns findings with `file:line` and evidence. Check a finding yourself before acting on it. Update the ledger after each batch.

| Look for | Examples |
|---|---|
| Dead | Unused files, exports, imports, dependencies, flags and styles. Unreachable branches. Commented-out code. |
| Half-done | TODOs on live paths, stubs, fake success, hardcoded demo data, swallowed errors, skipped tests, tests that cannot fail, controls wired to nothing. |
| Slop | Comments that restate the code, checks for cases that cannot happen, leftover debug logs, wrappers that add nothing. |
| Bad | Duplicated logic, needless indirection, misleading names, oversized functions and files, unsafe casts, suppressed diagnostics, two patterns for one job. |
| Inefficient | Repeated queries, work redone inside loops, avoidable re-renders, unbounded lists, oversized payloads, listeners and timers never cleaned up. |
| Wrong | Bugs, races, missing validation at a boundary, security holes, data integrity risks, comments and docs that are now false. |

Record each finding with an ID, `file:line`, what is wrong, the evidence, the proposed change and a class:

- `safe`: behaviour stays identical and you can prove it.
- `decision`: it changes behaviour, or you cannot prove it does not. Every bug fix, every piece of half-done code that needs finishing and every test that needs a real assertion is a `decision`.

Do not aim for a number of findings. Drop style preferences and anything without evidence.

**Before calling code dead.** Zero search results is not proof. Check dynamic imports, framework file conventions (routes, pages, migrations), names built from strings, config files, package exports, scripts, CI, scheduled jobs and feature flags. Code that only a bug can reach stays, and is listed with that bug. If still unsure, keep the code and list it. Where files are loaded by a path built at run time, adding a file needs the same check as deleting one.

**Two cases that look safe and are not always.** A debug log may go only when nothing in the repo, CI or docs reads that output. The report must name it, and it is the one difference step 4 allows. An unused dependency is dead code like any other, and may go only when the check above passes and no lockfile has to be regenerated. Otherwise it is a `decision`.

## 3. Fix

Skip this step in `audit` mode. Apply `safe` findings only, in the table's order: dead, slop, bad, inefficient.

- One root cause per commit, small enough to revert alone, with no other edit in the working tree. Follow the project's commit style.
- After each commit run the checks that cover it. After each group run the full baseline, unless that is what you just ran.
- If a check fails, fix the change or undo the commit with `git revert`. Never weaken a test, add a suppression, refresh a snapshot or lower a threshold to get a pass.
- Before refactoring code that no test covers, write a test that passes on the old code and commit it alone, in an existing test file where one fits. Then refactor against it.
- Add no features, dependencies or new abstractions. Do not reformat files you are not otherwise changing. Follow the project's existing patterns over textbook ones.

## 4. Verify

1. Fresh eyes: start a subagent that has not seen your findings or reasoning. Give it the one rule and the starting commit, let it read the repo, and ask it to find any behaviour change or regression in the diff. Treat each claim as real until you have disproved it, and revert what you cannot disprove.
2. Rerun the full baseline and compare with step 1 of set-up. No check may be worse.
3. Record the product's output again to `.leftover-tokens/after/` and compare with `before/`. It must be identical. Retake the screenshots and compare. Revert the commit behind any difference.
4. No file in the ledger may be `pending`.
5. Stop any app you started and close any tab you opened.

## 5. Report

Give the report in your reply and save it to `.leftover-tokens/report.md`. Lead with one line: what state the code is in now. Then:

- **Coverage**: files in total, read and skipped, with reasons for the skips.
- **Changed**: commits by category, including tests added and commits reverted, lines added and removed (`git diff --shortstat` from the starting commit), checks before and after.
- **Needs your decision**: bugs and behaviour-changing fixes, most serious first, each with the proposed fix and `file:line` on the final branch.
- **Not verified**: what could not be checked, and why.
- **Undo**: delete the branch, the `.leftover-tokens/` folder and its line in `.git/info/exclude`.

Never claim the code is perfect, or that everything was reviewed while any file is `pending`. If context runs low, update the ledger and stop with the next step written down. On resume, read the ledger, recheck files that changed since, and continue.
