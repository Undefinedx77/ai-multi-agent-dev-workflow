# CLAUDE.md: {{PROJECT_NAME}}

Rules for the AI coding agent working in this repository. Keep this file short; link to the master prompt for the full plan.

## What this repo is

{{ONE_PARAGRAPH_DESCRIPTION}}

## Commands

| Task | Command |
|---|---|
| Install | `{{INSTALL_COMMAND}}` |
| Typecheck, lint, test, scan | `{{VERIFY_COMMAND}}` |
| Demo (no keys) | `{{DEMO_COMMAND}}` |

## Hard rules

- Never read or print secret values, `.env` contents, keys or credentials. Variable names only.
- Never commit private terms. The denylist is passed at run time and never quoted.
- Never invent numbers, users, reviews or dates. If a README needs a number, it comes from a command you ran.
- Never push, publish or change anything outside this repo without an explicit, current instruction.
- Stay inside {{ALLOWED_PATHS}}.
- When unsure whether something is private, stop and ask.

## How to work

- Read `{{WORKSPACE}}/STATUS.md` and `HANDOFF.md` at the start of every session.
- Keep the core pure; put IO in adapters; validate every external input.
- Every behavior change comes with a test. Prefer hand-computed expectations.
- Run `{{VERIFY_COMMAND}}` before saying a step is done, and report failures with their output.
- Record each decision as an ADR in `docs/DECISIONS.md`, and each security finding in `SECURITY-AUDIT.md`.
- Update `STATUS.md` when a phase finishes; write `HANDOFF.md` before a session ends.

## Known traps in this environment

{{KNOWN_TRAPS}}
