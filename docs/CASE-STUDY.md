# Case study: building a portfolio of eight repositories with this process

This process was used to build the repositories in this portfolio. Every number below comes from those repositories' own `SECURITY-AUDIT.md` and `REVIEW-REPORT.md` files, as of 2026-12-27. There are no time-saved or productivity figures, because none were measured.

## What was built

Eight repositories were planned: four TypeScript tools, an n8n workflow library and a site template (all rebuilt from private projects), this repo, and a GitHub profile README. The rule was that nothing private leaves: every repo gets fresh git history, synthetic data, and a security audit with zero open findings before verification.

At the time of writing, repositories 1–5 had passed the automated gate and been pushed as private repositories. None was public. The independent reviews (the repo owner's, and a separate Claude session's) were pending for all of them.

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
| 1. re-deal-intelligence | 199 | 12 | 2 |
| 2. b2b-lead-scoring-engine | 191 | 6 | 2 |
| 3. n8n-automation-library | 95 | 7 | 3 |
| 4. ai-content-pipeline | 133 | 8 | 3 |
| 5. local-service-site-template | 62 | 6 | 5 |
| **Total** | **680** | **39** | **15** |

**Security findings by severity:** 1 High, 10 Medium, 18 Low, 7 Info, 2 Policy, 1 Process.
**By status:** 33 fixed, 4 accepted with a written reason, 2 documented as known behavior, **0 open**.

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

## What the process caught about itself

- **Overclaiming in a README.** Repo 3's README first said the logic tests covered golden parity for briefs; only the workflow checker did (R-03). Repo 5's README gave the wrong dev-server port until it was run (R-01). The README-honesty pass exists for these.
- **Scanner false positives**, fixed with narrow, explained allowances rather than by weakening rules: npm lockfile integrity hashes (repo 1, F-12) and color-conversion constants that looked like phone numbers (repo 5, R-02).
- **A missed hook.** The pre-commit hook wasn't enabled for the first two commits of repo 5; the full-history scan in the gate covered them (R-03).
- **A review layer that couldn't run.** The planned second-model review was blocked. Repo 1's report records its gate as not passed for that reason. From repo 2 on, the plan was changed on the record: the second review is a separate Claude session, the "How this was built" line says exactly that, and both it and the owner's review are marked pending until done.

## What this case study doesn't claim

- No external review results: they were pending when this was written.
- No measure of time or effort saved.
- No users or production use of any repository.
