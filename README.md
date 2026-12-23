# leftover-tokens

Got tokens left before your limit resets? Spend them on this.

`/leftover-tokens` is a Claude Code skill that reviews every file in a repo and cleans up what it can prove is safe. Your product must behave exactly the same afterwards. Anything that would change behaviour, including real bugs, is reported for you to decide and not touched.

It is one Markdown file of about 90 lines: [skills/leftover-tokens/SKILL.md](skills/leftover-tokens/SKILL.md).

## What it does

1. Creates its own branch. It never pushes, deploys, installs packages or touches a database.
2. Runs the checks your project already has, and records what the app actually returns: every route, every script, screenshots of the main pages.
3. Reads every file and keeps a ledger, so no file is skipped without a reason.
4. Fixes only what keeps behaviour identical, one small commit at a time: dead code, slop, duplication, wasted work.
5. Has a fresh subagent attack the diff, reruns every check and compares the app's output with the recording.
6. Reports what changed, what needs your decision, and what it could not verify.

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

Restart Claude Code.

## Use

```
/leftover-tokens              review and clean the whole repo
/leftover-tokens audit        report only, no edits
/leftover-tokens src/api      one folder
/leftover-tokens diff         only the changes on this branch
```

Start from a clean working tree. To undo a run, delete the `leftover-tokens/<date>` branch.

## Tested on planted defects

[eval/tiny-shop](eval/tiny-shop) is a small app with defects planted on purpose. [eval/answer-key.md](eval/answer-key.md) lists them. [eval/probe.mjs](eval/probe.mjs) records everything the app serves, so a run can be compared byte for byte.

A fresh agent that had not seen the answer key ran the skill twice, once on the first draft and once on the revised version.

| | Run 1 | Run 2 |
|---|---|---|
| Safe defects fixed (9 planted) | 9 | 8, and 1 kept with a reason |
| Bugs reported and left alone (7 planted) | 7 | 7 |
| Traps that survived (5 planted) | 5 | 5 |
| App output before and after (19 requests, 1 script) | identical | identical |
| Extra real problems found | 6 | 6 |
| Tokens | about 108,000 | about 133,000 |
| Time | 7 minutes | 9 minutes |

Two things the runs taught, both now in the skill. The wording changes made after run 2 have not had a run of their own yet.

- One file was planted as plain dead code. Run 1 kept it, because a security hole elsewhere in the app could load it, and deleting it would have changed what one request returns. The answer key was wrong and the skill was right.
- In run 2 the skill removed an unused dependency and added a test file. Its own fresh-eyes review showed that both could change a response through the same hole, and it reverted them.

This is one 17-file JavaScript app. It shows the method works on a small repo. It does not show how the skill behaves on a large one.

To repeat the test:

```bash
cp -r eval/tiny-shop /tmp/tiny-shop && cd /tmp/tiny-shop && git init && git add -A && git commit -m "Initial commit"
node <repo>/eval/probe.mjs /tmp/tiny-shop before.json
# run /leftover-tokens inside /tmp/tiny-shop
node <repo>/eval/probe.mjs /tmp/tiny-shop after.json
cmp before.json after.json
```

## Limits

- It costs a lot of tokens. The small test app took over 100,000. A real repo will take far more.
- Its proof is only as good as what it can run. With thin tests and an app it cannot start locally, it fixes less and says so.
- It does not fix bugs. That is deliberate: a bug fix changes behaviour, and that is your call.
- It can still be wrong. Read the diff before you merge.

## Licence

MIT
