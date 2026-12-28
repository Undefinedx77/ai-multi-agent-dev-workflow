# ai-multi-agent-dev-workflow

[![ci](https://github.com/Undefinedx77/ai-multi-agent-dev-workflow/actions/workflows/ci.yml/badge.svg)](https://github.com/Undefinedx77/ai-multi-agent-dev-workflow/actions/workflows/ci.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**A reusable, phase-gated process for building software with AI agents: one builds, one reviews, a person verifies, and scanners gate every step.**

## The problem and who it's for

An AI coding agent can write a lot of code quickly. The risks come with it: a secret or a customer's name copied into a public repo, a README that claims more than the code does, a test that passes because it can't fail, a scan that reports "clean" because the scanner was broken. This repo is for developers and small teams who want to use agents and still ship work a careful reviewer would sign off on.

It packages the process used to build the other repositories in this portfolio: templates for the prompts and records, review prompts for a second model, and three tested code patterns that do the gating.

## What's inside

| Path | What it is |
|---|---|
| [`templates/MASTER-PROMPT.template.md`](templates/MASTER-PROMPT.template.md) | The phase-gated build plan: ground rules, status, decisions, deliverables, and the sanitize, build, verify and hand-back phases with their stop points |
| [`templates/CLAUDE.template.md`](templates/CLAUDE.template.md), [`HANDOFF`](templates/HANDOFF.template.md), [`STATUS`](templates/STATUS.template.md) | Agent rules for the repo; the end-of-session handoff; the status table |
| [`templates/SECURITY-AUDIT.template.md`](templates/SECURITY-AUDIT.template.md), [`REVIEW-REPORT`](templates/REVIEW-REPORT.template.md) | Per-deliverable records: every check, finding and fix; which reviews are done and which are pending |
| [`templates/review-prompts/`](templates/review-prompts/) | Four focused prompts for the reviewing model: security, code quality, fabrication and filler, README honesty |
| [`patterns/scan-sensitive/`](patterns/scan-sensitive/) | A zero-dependency scanner for secrets and personal data, with a private denylist passed at run time and a `scan:allow` marker |
| [`patterns/golden-results/`](patterns/golden-results/) | Load an expected-results file pinned by SHA-256 and validated by zod; compare every case and field at once |
| [`patterns/workflow-checker/`](patterns/workflow-checker/) | Check a workflow export as a graph: dangling edges, unreachable nodes, missing credentials, inline secrets, external calls enabled by default |
| [`scripts/check-templates.ts`](scripts/check-templates.ts) | Checks the templates keep their gates; in your project, lists placeholders still unfilled |
| [`docs/THREE-LAYER-LOOP.md`](docs/THREE-LAYER-LOOP.md) · [`CASE-STUDY.md`](docs/CASE-STUDY.md) · [`QUICKSTART.md`](docs/QUICKSTART.md) | The loop, how it went on this portfolio, how to start |

## How it works

```mermaid
flowchart LR
  B[1. Build<br/>AI coding agent] -->|gates pass| R[2. Review<br/>different model,<br/>one named commit]
  R -->|valid findings| B
  R --> V[3. Verify<br/>a person]
  V -->|changes| B
  V -->|go| S[Ship]
```

1. **Build.** The agent works from the master prompt, not from chat memory, and stops at defined points with evidence. Every scan starts with a planted canary it must catch, because a scanner that silently finds nothing looks the same as a clean repo.
2. **Review.** A different model or a fresh session reviews a `git archive` of one commit with the four prompts. Findings are claims to check, not instructions.
3. **Verify.** A person reads the audit and review records and decides. Pushing and publishing wait for them.

More in [docs/THREE-LAYER-LOOP.md](docs/THREE-LAYER-LOOP.md).

## Quickstart

Use the process in a new project: [docs/QUICKSTART.md](docs/QUICKSTART.md). It was tested by following it step by step in an empty folder.

Work on this repo:

```bash
git clone https://github.com/Undefinedx77/ai-multi-agent-dev-workflow.git
cd ai-multi-agent-dev-workflow
npm install
npm test
npm run check:templates
```

Node 22.13 or newer. No keys or accounts.

## Results

From this repo's own test run:

- **52 tests** in 4 files, all passing: the scanner, the golden-results loader and its example, the workflow checker, and the template checks (including the quickstart's copy-and-fill flow in a temp folder).
- **Coverage of `patterns/` and `scripts/`: 94.8% of lines, 90.7% of branches** (CI fails under 80% for `patterns/`).

From the seven code repositories built with this process (counts from their `SECURITY-AUDIT.md` and `REVIEW-REPORT.md` files; details in [docs/CASE-STUDY.md](docs/CASE-STUDY.md)):

- **895 tests** across the seven repos.
- **59 security findings**: 49 fixed, 5 accepted with a written reason, 5 documented, **0 open** in the files (one fix's old wording is still in a repository's git history; see the case study). 6 of them were found by the independent review.
- **29 findings from the builder's own review**, recorded the same way.

No time-saved or productivity figures: none were measured.

## Security and privacy

- Private terms are never stored in a repo: the scanner takes them from `SCAN_DENYLIST` or a gitignored `.scan-denylist`, and reports a finding by term number, never by the term.
- The templates contain no personal data, and a test runs the scanner over them.
- gitleaks and the scanner run in a pre-commit hook and in CI. See [SECURITY.md](SECURITY.md) and [SECURITY-AUDIT.md](SECURITY-AUDIT.md).

## Roadmap (not built)

- Adapters from n8n and Make exports to the workflow checker's neutral shape.
- A script that runs the four review prompts against an archive and collects the findings into a `REVIEW-REPORT.md` draft.

## How this was built

Built with Claude Code. Independently reviewed in a separate Claude session. Details in REVIEW-REPORT.md.

## License and contact

MIT. See [LICENSE](LICENSE).

Questions or project inquiries: see my GitHub profile.
