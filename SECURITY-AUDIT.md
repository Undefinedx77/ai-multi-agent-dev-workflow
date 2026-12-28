# Security Audit: ai-multi-agent-dev-workflow

Phase 3 (sanitize) and Phase 4 (build) audit, 2026-12-27. Every finding, its fix and its status. The gate for Phase 5 is zero open findings. **Open findings: 0.**

## Scope

| Destination | Source | Notes |
|---|---|---|
| `templates/MASTER-PROMPT.template.md` | the structure of the private master prompt used to build this portfolio | Rewritten as a generic template. Only the section structure, phases and gates were kept: no names, paths, accounts, repo list, decisions or private rules |
| other `templates/` | new | Generic |
| `patterns/scan-sensitive/` | `local-service-site-template`'s scanner and its test | Header rewritten to describe the pattern |
| `patterns/golden-results/`, `patterns/workflow-checker/`, `scripts/check-templates.ts` | new | Synthetic examples only |
| `docs/CASE-STUDY.md` | counts from repos 1–5's `SECURITY-AUDIT.md` and `REVIEW-REPORT.md` | Finding IDs and counts only; no private details from those repos' sources |
| configs, `.githooks/`, CI | `ai-content-pipeline` | Shared tooling |

Deliberately **not** included: the private master prompt itself, the private plan and decision files, the inventory, the denylist, session transcripts, any account or machine detail.

## Checks run

| Check | Tool | Result |
|---|---|---|
| Canary first | random fake GitHub token planted in a scratch copy outside the repo | Caught by gitleaks, the scanner and `/usr/bin/grep`; the copy was deleted |
| Secrets, whole tree and then git history | gitleaks 8.30.1 `dir --redact`, `git --redact` | No leaks found |
| Sensitive-data rules + private denylist (13 terms) | `patterns/scan-sensitive/scan-sensitive.ts` | 0 findings |
| Personal names, account names, machine username, private project names | `/usr/bin/grep -i` | Only the owner's name in `LICENSE` and the "How this was built" line, and the GitHub account in README links |
| Key prefixes | grep | 3 files: the scanner's rules, the master prompt's list of prefixes to grep for, and a `Bearer not-a-real-token` fixture in the checker test (too short for the token rule) |
| n8n hosts, UUIDs, Drive URLs, IP addresses, home paths, phone numbers, ZIP codes, scraping terms | grep | 0 |
| 32+ character hex | grep | 5: public pins in CI and the example golden file's hash, each `scan:allow` |
| Emails | grep | 2, in the scanner test, on reserved `example.*` domains |
| Images, PDFs | `find` | None |

## Findings

| ID | Severity | Finding | Fix | Status |
|---|---|---|---|---|
| F-01 | Medium | **The master prompt template could carry private details** from the prompt it was based on. | Written from scratch as a generic template; a test runs the scanner over every template, and a grep for personal and project names found none in `templates/`. | Fixed |
| F-02 | Low | **The case study could overstate.** | Counts come only from the five repos' records, each claim cites a finding ID, and a section lists what isn't claimed (no external review results, no time saved, no users). | Fixed |
| F-03 | Low | **The quickstart's canary step writes a fake token to disk.** | It is random, deleted in the next step, and lives in the user's own scratch project. The template's `.gitignore` lines don't cover it, so the step says to delete it. | Accepted |
| F-04 | Info | **The workflow checker finds inline secrets by key name only.** A secret under an unexpected key passes. | Documented in the checker; key list configurable. Running the scanner over exports catches known token formats as well. | Documented |

## Residual risk

- The templates guide an agent; they can't force one. The gates (scans, tests, review records) are what catch mistakes.
