# {{PROJECT_NAME}}: Master Prompt (v{{VERSION}}, {{DATE}})

> Save as `{{WORKSPACE}}/MASTER-PROMPT.md`. This file is the single source of truth for the build. If it disagrees with anything said in chat, this file wins; update it instead of relying on chat.
> Companion files in `{{WORKSPACE}}/`: `STATUS.md` (live status), `HANDOFF.md` (what the next session needs), and one `SECURITY-AUDIT.md` and `REVIEW-REPORT.md` per deliverable.

---

## 0. Objective and ground rules

You are building {{WHAT_IS_BEING_BUILT}} for {{AUDIENCE}}. Each deliverable is built to a bar a senior engineer recognizes: typed, tested, documented, secure and honest.

**Never break these rules:**

1. **Originals are read-only.** Work only on copies inside `{{WORKSPACE}}/`.
2. **Never read, print, copy or commit** SSH and GPG keys, the OS keychain, browser profiles, password-manager data, financial data, or the *values* in any `.env` file. Variable names only.
3. **Fresh history.** Every deliverable that will be shared starts with `git init`. Never carry over history from a private project.
4. **Never invent anything.** No made-up metrics, users, clients, testimonials, reviews or dates. Results use only numbers the repo itself produces (test counts, check counts) or that {{OWNER}} confirms.
5. **Outward actions need approval.** {{PUSH_POLICY}}
6. **Be honest about how it was built.** Every README has a "How this was built" line that matches what actually happened, including which reviews were done.
7. **Scope.** Open only {{ALLOWED_PATHS}}. Nothing else on the machine.
8. **When unsure whether something is private, stop and ask.**

---

## 1. Current status (check each item against disk before continuing)

| Item | Status |
|---|---|
| {{STATUS_ITEM}} | {{STATUS_VALUE}} |

## 2. Decisions already made

Numbered, dated, and never re-argued without {{OWNER}}. Add to this list; don't edit old entries, supersede them.

1. {{DECISION}}

## 3. Deliverables, in build order

| # | Name | What it is | Source |
|---|---|---|---|
| 1 | {{DELIVERABLE_NAME}} | {{DELIVERABLE_PITCH}} | {{DELIVERABLE_SOURCE}} |

**Not in scope:** {{OUT_OF_SCOPE}}

## 4. Per-deliverable specs

### 1. {{DELIVERABLE_NAME}}

- **What it is:** {{DELIVERABLE_PITCH}}
- **Must include:** {{MUST_INCLUDE}}
- **Done when:** {{DONE_WHEN}} (a check someone else can run, not a feeling)

---

## 5. Phase 3: Sanitize (the security gate, per deliverable)

- **Canary first.** Plant a randomly generated fake secret in a scratch copy and confirm every scanner below catches it. A scan that can't catch a canary doesn't count. Delete the canary afterwards.
- Run gitleaks on the tree, then on the git history.
- Run the sensitive-data scanner with the private denylist passed at run time (`SCAN_DENYLIST` or a gitignored `.scan-denylist`). Never write those terms into a repo; report findings by term number only.
- Grep for: key prefixes (`sk-`, `ghp_`, `github_pat_`, `xox`, `AKIA`, `AIza`, `Bearer `, `eyJ`), UUIDs, long hex strings, home-folder paths, the machine's hostname and username, emails, phone numbers, real business names and addresses. {{EXTRA_GREPS}}
- Secrets go only through a validated config module that fails fast. No fallback values. `.env.example` holds names only.
- Real data goes out completely. Synthetic fixtures only (fictional names, `555-01xx` numbers, `example.com` emails), and each README says the data is synthetic.
- **Keep private:** {{KEEP_PRIVATE}}
- **Prevent future leaks:** a gitleaks pre-commit hook and CI job; `.gitignore` covering `.env*` (except the example), data, logs, `node_modules/`, `.DS_Store` and `.scan-denylist`; image and PDF metadata stripped.
- Each deliverable gets a `SECURITY-AUDIT.md` (template provided) listing every finding and its fix. **Zero open findings before Phase 5.**

**Stop and report.**

## 6. Phase 4: Build to the quality bar

- **Structure:** a pure core with no IO, adapters at the edges, config validated at startup, `tests/`, synthetic `examples/`, `docs/ARCHITECTURE.md` (mermaid) and `docs/DECISIONS.md` (ADRs).
- **Code:** {{LANGUAGE_AND_RUNTIME}}, strict types, schema validation for config and every external input, few dependencies (each justified in an ADR).
- **Reliability, where it applies:** redacted structured logs, retries with backoff and jitter, idempotent writes, signed webhooks with a replay window, rate limits on every HTTP endpoint.
- **Tests:** {{COVERAGE_TARGET}} coverage on the core, no vanity tests, hand-computed cases over snapshots, golden parity with any reference implementation.
- **README sections:** value proposition, problem and audience, demo placeholder, architecture, quickstart with no keys, configuration, how it works, results (real numbers only, labeled as sample data where they are), security and privacy, roadmap (marked not built), how this was built, license and contact.
- **Writing:** plain words, no filler.
- **Commits:** logical conventional commits, dated today. Never backdate.

**Stop and report after each deliverable.**

## 7. Phase 5: Verification gate (every deliverable)

- gitleaks across the full history and the denylist scan: zero findings (both canary-checked).
- Fresh clone into a scratch folder → install → test → demo, green with no `.env`.
- Golden parity where it applies. Re-check every number in the README's results section against this run.
- Independent review by a different model or session, using `review-prompts/` on an archive of a named commit. Fix every valid finding. A human reviews last.
- Write `REVIEW-REPORT.md` (template provided). Reviews not yet done are marked **pending**, and the "How this was built" line isn't final until they are.

## 8. Phase 6: Hand back

- A table: deliverable | status | tests | findings fixed | open items | commit.
- The list of manual actions only {{OWNER}} can do (accounts, keys, publishing).
