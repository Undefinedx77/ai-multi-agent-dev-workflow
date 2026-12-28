# Case study: building a portfolio of eight repositories with this process

This process was used to build the repositories in this portfolio. Every number below comes from those repositories' own `SECURITY-AUDIT.md` and `REVIEW-REPORT.md` files, as of 2026-12-27. There are no time-saved or productivity figures, because none were measured.

## What was built

Eight repositories were planned: four TypeScript tools, an n8n workflow library and a site template (all rebuilt from private projects), this repo, and a GitHub profile README. The rule was that nothing private leaves: every repo gets fresh git history, synthetic data, and a security audit with zero open findings before verification.

At the time of writing, all eight had passed the automated gate and been pushed as private repositories. None was public. A separate Claude session had reviewed all eight on pinned commits, and its findings were fixed or recorded (below). The repo owner's own review was still in progress.

## The phases

| Phase | What happens | Stop point |
|---|---|---|
| 1. Inventory | List every source folder, its contents and risk, without changing anything | Owner confirms the list |
| 2. Plan | Architecture per repo, open questions, decisions | Owner answers the open questions; answers are recorded as numbered decisions |
| 3. Sanitize | Copy sources, scan (canary first), remove private data, write `SECURITY-AUDIT.md` | Zero open findings |
| 4. Build | Port or build to the quality bar, with tests and docs | Owner reviews |
| 5. Verify | Fresh-clone gate, independent review, `REVIEW-REPORT.md` | Reviews recorded |
| 6. Hand back | Summary table, manual actions for the owner | Owner decides what goes public |

## Results by repository

| Repo | Tests | Security findings | Self-review findings |
|---|---|---|---|
| 1. re-deal-intelligence | 200 | 12 | 3 |
| 2. b2b-lead-scoring-engine | 191 | 6 | 2 |
| 3. n8n-automation-library | 95 | 7 | 3 |
| 4. ai-content-pipeline | 133 | 8 | 3 |
| 5. local-service-site-template | 62 | 7 | 5 |
| 6. ai-multi-agent-dev-workflow (this repo) | 52 | 4 | 3 |
| 7. aegis-terminal-operator | 162 | 15 | 10 |
| **Total** | **895** | **59** | **29** |

**Security findings by severity:** 4 High, 16 Medium, 24 Low, 10 Info, 3 Policy, 2 Process.
**By status:** 49 fixed, 5 accepted with a written reason, 5 documented as known behavior, **0 open in the files**. (One fix, repo 5's F-07, still has its old wording in that repository's git history; see its REVIEW-REPORT.md.)
**Found by the independent review:** 6 of the 59 (repo 7: F-11 to F-15; repo 5: F-07).

## What the gates caught

Real examples, each traceable to a finding ID in that repo's files.

- **A scanner that silently found nothing** (repo 1, F-10). The shell's `grep` was a wrapper that returned zero hits for every pattern. This is why every scan now starts with a canary it must catch.
- **Real business and personal data** (repo 5, F-01, the one High finding). The source page for the site template had a real business's name, phone and city, and customer reviews naming private people. All of it was replaced or removed, logged line by line, and checked by a denylist test that also runs against the built HTML.
- **Bugs in the reference code, found by porting with golden parity:**
  - prototype keys accepted as data: `"constructor"` as a rubric id crashed a workflow node, and passed as a caption platform (repo 3, F-02 and F-03; repo 4, F-03);
  - a caption that could exceed its platform limit, because a zero-character budget was treated as "no limit" (repo 4, F-02);
  - JSON extraction that took everything up to the last `}`, so prose after the JSON broke parsing (repo 4, F-04).
- **Untrusted input** made safe: rubric files turned from executable code into zod-validated data with a ReDoS check (repo 2, F-01 and F-02), and replayed signed webhooks rejected (repo 1, F-05).
- **A gap in a security check, found in self-review**: the first ReDoS check let `(a|aa)+` and `((a+))+` through (repo 2, R-01).

## What the independent review caught

A separate Claude session reviewed all eight repositories from `git archive`s of pinned commits. It saw only the committed files, never the build conversation. It reported 8 findings: 5 in repo 7, and 1 each in repos 5, 6 and 8. All were fixed and recorded as findings in those repositories.

- **Two High bypasses in repo 7 that its own red-team suite had passed** (F-11, F-12):
  - a later ripgrep glob could re-include `.env` files, because in rg the last matching glob wins;
  - a repository folder received with its `.git` directory could make "read-only" `git log` and `git diff` run programs, through signature checking and filter drivers.

  The reviewer reproduced both against the exact argv the agent builds, with the real binaries. The fixes are a deny rule for file-selection flags, and a refusal to run git where the local config defines programs. Each comes with red-team tests that use the real `git`.
- **Narrow patterns** (repo 7, F-13 to F-15): npm confirmations that showed a script's name but not what it runs; secret-file and protected-folder lists that missed `.envrc`, `.npmrc`, keys and other tools' credentials; loopback fetch open on every port.
- **Identifying detail in an audit** (repo 5, F-07): the record of what was removed quoted enough specifics to find the real business. The record itself had become the leak.
- **Smaller items:** this case study stopped at repo 5 (fixed here), and the profile README needed cleanup.

The lesson recorded here is that self-review found three security gaps in repo 7 (F-01 to F-03), and the independent review then found two High ones that self-review had missed. Both layers were needed.

## What the process caught about itself

- **Overclaiming in a README.** Repo 3's README first said the logic tests covered golden parity for briefs; only the workflow checker did (R-03). Repo 5's README gave the wrong dev-server port until it was run (R-01). The README-honesty pass exists for these.
- **Scanner false positives**, fixed with narrow, explained allowances rather than by weakening rules: npm lockfile integrity hashes (repo 1, F-12) and color-conversion constants that looked like phone numbers (repo 5, R-02).
- **A missed hook.** The pre-commit hook wasn't enabled for the first two commits of repo 5; the full-history scan in the gate covered them (R-03).
- **A review layer that couldn't run.** The planned second-model review was blocked. Repo 1's first report recorded its gate as not passed for that reason. From repo 2 on, the plan was changed on the record: the second review is a separate Claude session, the "How this was built" line says exactly that, and both it and the owner's review are marked pending until done.

## What this case study doesn't claim

- No result from the owner's review: it was in progress when this was written.
- No measure of time or effort saved.
- No users or production use of any repository.
