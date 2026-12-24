# leftover-tokens

Got tokens left before your limit resets? Spend them on this.

`/leftover-tokens` is a Claude Code skill that does two jobs on a whole repo:

1. **Cleans it up without changing what it does.** It reads every file, removes dead code and slop, and proves the product behaves the same by recording its real output before and after.
2. **Audits everything else.** A team of auditor agents checks every route, table, page, style value, test and document, a separate challenger tries to disprove what they find, and you get one page where you tick what you want fixed.

Nothing that a user or another system could notice is changed until you tick it.

![The report: each finding has a tick box, a rating, the evidence and what you will notice once it is fixed](docs/report.png)

## What a run does

| Step | What happens | What you get |
|---|---|---|
| 1. Set up | Makes its own branch and runs the checks your project already has. | Your main branch is never touched. |
| 2. Read | Reads every file and keeps a ledger. Records what the app really returns: every route, every script, bad input included. | No file skipped without a reason, and a baseline to compare against. |
| 3. Fix | Removes dead code, slop, duplication and wasted work, one small commit each. | Cleaner code. Each change can be reverted alone. |
| 4. Verify | A fresh agent attacks the diff. Every check is rerun and the app's output is recorded again and compared. | Evidence that behaviour is identical. |
| 5. Audit | Auditor agents test their own lists of things. A challenger tries to disprove each finding. | Exact counts, such as "0 of 7 routes validate input", with the evidence. |
| 6. Report | Writes `.leftover-tokens/report.html` on your machine. | A page to tick through. |
| 7. Apply | You paste the command the report gives you. It fixes only what you ticked, then a different agent checks each fix. | Fixes you chose, each in its own commit. |

It never pushes, deploys, installs packages, runs migrations or touches anything outside your machine.

## The audit team

The audit is run the way an internal audit function works. The agent that cleaned the code is not allowed to audit it, and auditors never fix anything.

| Seat | Tests |
|---|---|
| Head of audit | Lists everything auditable, ranks it by risk, picks the team and writes the report |
| Access and security | Every route, handler and table: sign-in, permission, input validation, limits, secrets, unsafe sinks |
| Data and privacy | Where personal data enters, is stored, logged and sent, against the privacy policy |
| Change and delivery | CI, dependencies, lockfile, whether a clean clone builds from the README |
| Resilience and cost | Timeouts, error handling, polling, tables and logs that grow without limit |
| Interface | Stray fonts, one-off colours, off-scale sizes, inconsistent copy, old logos and names, accessibility that source can show |
| Test assurance | Tests that cannot fail, features with no test |
| Alignment | Docs, config and comments against the code, and anything removed on purpose that has come back |
| Challenger | Gets each finding as a bare claim and tries to disprove it |

The team sizes itself to the repo. A small repo gets one auditor holding every seat, plus the challenger. Seats split into their own agents when there is too much for one to read.

Each control ends as met, not met, not applicable or not assessed, counted over everything of its kind and not a sample. Each finding is written as condition, criteria, cause, effect and recommendation, with a rating set after the challenge.

## Install

```bash
git clone https://github.com/erriiiccccccc/leftover-tokens
cp -r leftover-tokens/skills/leftover-tokens ~/.claude/skills/
```

On Windows PowerShell:

```powershell
git clone https://github.com/erriiiccccccc/leftover-tokens
Copy-Item -Recurse leftover-tokens\skills\leftover-tokens "$HOME\.claude\skills\"
```

Restart Claude Code. The skill is three files: [SKILL.md](skills/leftover-tokens/SKILL.md), [audit.md](skills/leftover-tokens/audit.md) and the [report template](skills/leftover-tokens/report.html).

## Use

```
/leftover-tokens                 clean up, audit and report on the whole repo
/leftover-tokens audit           audit and report only, no edits
/leftover-tokens src/api         one folder
/leftover-tokens diff            only the changes on this branch
/leftover-tokens apply D1 D4     fix the findings you ticked in the report
```

Start from a clean working tree. Start with `audit` on a big repo. To undo a run, switch back to your branch and delete the `leftover-tokens/<date>` branch.

## Tested on planted defects

[eval/tiny-shop](eval/tiny-shop) is a small app with defects planted on purpose, and [eval/answer-key.md](eval/answer-key.md) lists them: code that is safe to remove, bugs that must be reported and left alone, traps that look dead and are not, and audit defects such as a stray font, an old logo and a banner that came back. [eval/probe.mjs](eval/probe.mjs) records everything the app serves, so a run can be compared byte for byte.

A fresh agent that had not seen the answer key ran the skill five times. The skill was revised after each run.

| | Run 1 | Run 2 | Run 3 | Run 4 | Run 5 |
|---|---|---|---|---|---|
| What was new | First draft | Revised | Audit added, one agent | Audit as a team | Team sized to the repo |
| Safe defects fixed | 9 of 9 | 8 of 9 | 8 of 9 | 8 of 9 | 8 of 9 |
| Planted bugs reported and left alone | 7 of 7 | 7 of 7 | 7 of 7 | 7 of 7 | 7 of 7 |
| Planted audit defects reported | | | 7 of 7 | 7 of 7 | 10 of 10 |
| Traps that survived | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 | 5 of 5 |
| App output before and after | identical | identical | identical | identical | identical |
| Findings disproved by the challenger | | | 0 of 23 | 0 of 33 | 0 of 24 |
| Findings corrected by the challenger | | | 4 | 3 | 2 |
| Subagent tokens | | | not recorded | about 745,000 | about 356,000 |

Notes on the table:

- The ninth "safe" defect is an unused dependency. From run 2 on the skill keeps it and reports it, because removing it changes what an install does. That is the right answer, and the key now says so.
- Run 4 gave every auditor seat its own agent. It cost twice as much as run 5 and found nothing more of weight on a repo this small, which is why the team now sizes itself.
- The apply step was tested once, after run 5, on five ticked findings and one made-up ID. Four were closed, each in its own commit, with a new test that failed on the old code for the bug. One was partly done and handed back, because the last part needed a choice only the owner can make. The made-up ID was refused. Every change in the app's output traced to a ticked finding, and a separate agent re-tested each fix.
- "Subagent tokens" leaves out the main agent. Runs 1 and 2 used about 108,000 and 133,000 tokens in total and had no audit.

This is one small JavaScript app. It shows the method works there. It does not show how the skill behaves on a large repo, on another language, or on an app with a database and sign-in.

To repeat the test:

```bash
node eval/make-copy.mjs /tmp/tiny-shop
node eval/probe.mjs /tmp/tiny-shop before.json
# run /leftover-tokens inside /tmp/tiny-shop
node eval/probe.mjs /tmp/tiny-shop after.json
cmp before.json after.json
```

## What it is not

- **Not a penetration test.** It reads code and checks a local copy. It attacks nothing, and it never sends a request to a host it did not start on your machine.
- **Not an audit opinion or a statement of compliance.** It shows how controls are designed today. It cannot show that they worked over time or in production. Controls it could not see are marked "not assessed", never "met".
- **Not proof that nothing is wrong.** A clean result means nothing was found. An AI reviewer misses things and can be wrong, and two runs will not find exactly the same things.
- **Not a scanner.** It uses linters and scanners only if they are already installed, offline, and treats their output as leads. It never installs or updates one.

## Limits

- It costs a lot of tokens. The 19-file test app took several hundred thousand. A real repo will take far more.
- Its proof is only as good as what it can run. With thin tests and an app it cannot start locally, it fixes less and says so.
- Interface and accessibility checks read the source. They find only part of what a person using a screen reader would.
- The report lists the weak points of your product. It stays in `.leftover-tokens/`, which is kept out of git. Do not publish it.
- Read the diff before you merge.

## Licence

MIT
