# Review Report: ai-multi-agent-dev-workflow

## Status

| Review | Status |
|---|---|
| Self-review during the build (Claude Code) | Done, below |
| Independent review | Separate Claude session on commit `3eb0ca4`, 2026-12-27. Findings: 1, all fixed or recorded (see "Independent review findings"). |
| Owner review (Joey Al) | Not yet recorded |
| Gemini review | Not done: the CLI's free sign-in no longer supports this client. Not claimed anywhere |

The README's "How this was built" line is: "Built with Claude Code. Independently reviewed in a separate Claude session. Details in REVIEW-REPORT.md." The owner review is added to it, and to this table, once Joey Al confirms he has read the README on GitHub.

## Phase 5 results (fresh clone, commit `c28307a`)

| Check | Result |
|---|---|
| `npm ci`, `npm audit` | OK, 0 vulnerabilities |
| typecheck (strict), lint | OK |
| tests | 52 passed in 4 files, three runs, no flakes |
| coverage (`patterns/`, `scripts/`) | 94.8% lines (94.5% statements) / 90.7% branches |
| `npm run check:templates` | OK: 11 template files |
| canary, gitleaks (git history), scanner with denylist, greps | CLEAN |

## "Done when": the quickstart, followed in an empty folder

Done on 2026-12-27 in a scratch folder, with a copy of this repo next to an empty `my-project`, running the commands in `docs/QUICKSTART.md` as written:

1. `git init`; copy the templates, review prompts, scanner and template checker; rename the templates; move `CLAUDE.md` to the root. Result: `CLAUDE.md`, `process/` (5 records + 5 review-prompt files), `scripts/` (2 files).
2. `.gitignore` lines and an empty `.scan-denylist`.
3. `npx --yes tsx scripts/check-templates.ts --filled .` listed the unfilled placeholders by file and exited 1. After every placeholder was filled, it printed "All placeholders are filled." and exited 0.
4. `npx --yes tsx scripts/scan-sensitive.ts .` printed `OK: 14 files scanned` and exited 0. With the canary file it printed `FAIL: 1 finding(s)`, `canary.txt:1 [github-token]`, and exited 1. The canary was deleted.

The scratch folder was deleted afterwards. Step 5 (handing the master prompt to an agent) was not run end to end in the test.

## Self-review findings

| ID | Finding | Fix | Status |
|---|---|---|---|
| R-01 | The case study first said "five TypeScript libraries" among the eight repos; there are four, plus the profile README. | Corrected. | Fixed |
| R-02 | The quickstart used `npx tsx`, which asks for confirmation before downloading `tsx` in a new project. | `npx --yes tsx`. | Fixed |
| R-03 | The golden example's first draft had a hand calculation that didn't match its own rule. | Rewritten with one clear rule and the arithmetic for each case in the comment; tests check all three. | Fixed |

## Open items

- The owner review (Joey Al), not yet recorded.
- The case-study counts are as of 2026-12-27; update them if the five repos' records change after review.

## Fix pass (2026-12-27)

One pass of fixes before the owner's review, pushed as one push.

- Case study totals updated for repo 1's new test and self-review finding: 681 tests, 16 self-review findings.
- Coverage label corrected: the figure reported as lines (94.5%) was statements. Lines are 94.8%.
- Dependabot: the `actions/checkout` and `actions/setup-node` updates were merged after CI passed on each; the TypeScript 7 group PR was closed, and TypeScript major updates are now ignored in `.github/dependabot.yml` (see `docs/DECISIONS.md`).
- Gate re-run in a fresh clone at `10273a1`: canary caught by all three tools, gitleaks on full history clean, scanner with the private denylist 0 findings, 52 tests passed, two repeat runs green.

## Independent review findings

From the separate Claude session's review of commit `3eb0ca4` (2026-12-27).

| ID | Severity | Finding | Fix |
|---|---|---|---|
| CR-08 | Low | The case study counted repos 1–5 only. | Extended to repos 1–7 from the records, with a section "What the independent review caught". README totals updated. |
