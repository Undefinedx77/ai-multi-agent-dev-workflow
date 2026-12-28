# The three-layer loop

One agent builds, a different one reviews, a person verifies, and scanners gate each step. No layer trusts the one before it.

```mermaid
flowchart TB
  subgraph L1 ["Layer 1: build (an AI coding agent in the repo)"]
    P[Master prompt + decisions] --> B[Build in small commits]
    B --> G1{Gates: canary-checked scans,<br/>tests, coverage, golden parity}
    G1 -- fail --> B
  end
  subgraph L2 ["Layer 2: review (a different model or a fresh session)"]
    A[git archive of one named commit] --> R[Four focused review prompts]
    R --> F[Findings, each verified before fixing]
  end
  subgraph L3 ["Layer 3: verify (a person)"]
    H[Reads the diff, the audit and the review report]
    H --> D{Decision}
  end
  G1 -- pass --> A
  F -- valid findings --> B
  F --> H
  D -- changes --> B
  D -- approve --> S[Ship: private first, public on an explicit go]
```

## Layer 1: build

The builder works only from the master prompt (`templates/MASTER-PROMPT.template.md`) and the decision list in it, not from memory of chat. It stops at defined points (after the plan, after each sanitize pass, after each deliverable) and reports with evidence: commands run and their output.

Gates the builder must pass before anything moves on:

- **Canary-checked scans.** A random fake secret is planted in a scratch copy and every scanner must catch it before a "clean" result counts. This exists because a scan can fail silently: in the build this repo describes, the shell's `grep` was a wrapper that returned no matches for any pattern, so an early "0 findings" meant nothing.
- gitleaks on the tree and the full history; the sensitive-data scanner with a private denylist passed at run time; a grep table for keys, ids, paths, emails and phone numbers.
- Tests, a coverage floor on the core, and golden parity when porting from a reference implementation.
- A fresh clone in a scratch folder: install, dependency audit, typecheck, lint, tests three times, demo with an empty environment.

## Layer 2: review

A different model, or at least a fresh session with no shared context, reviews an archive of one named commit with the four prompts in `templates/review-prompts/` (security, code quality, fabrication and filler, README honesty). The builder's own review doesn't count here: it shares the builder's blind spots.

Findings are claims, not instructions. Each one is checked, fixed with a test if valid, and recorded in `REVIEW-REPORT.md` either way.

## Layer 3: verify

A person reads the audit, the review report and the diff, and decides. Outward actions (pushing, publishing, anything that spends money or sends data) wait for that person's explicit go-ahead.

## When a layer can't run

Say so, don't substitute silently. If the planned reviewer isn't available, record it as not done in `REVIEW-REPORT.md`, name the review that replaces it, and change the README's "How this was built" line to match what actually happened. Reviews that haven't happened yet are marked **pending**.
