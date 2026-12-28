# Security Audit: {{DELIVERABLE_NAME}}

Phase 3 (sanitize) and Phase 4 (build) audit, {{DATE}}. Every finding, its fix and its status. The gate for Phase 5 is zero open findings. **Open findings: {{OPEN_COUNT}}.**

## Scope

| Destination | Source | Notes |
|---|---|---|
| {{DESTINATION_PATH}} | {{SOURCE}} | {{WHAT_CHANGED}} |

Deliberately **not** included: {{EXCLUDED}}

## Checks run

| Check | Tool | Result |
|---|---|---|
| Canary first | random fake secret planted in a scratch copy | {{CANARY_RESULT}} |
| Secrets, tree and history | gitleaks | {{GITLEAKS_RESULT}} |
| Sensitive-data rules + private denylist | scanner | {{SCANNER_RESULT}} |
| Key prefixes, UUIDs, long hex, home paths, hostname, emails, phones | grep | {{GREP_RESULT}} |
| Images, PDFs (metadata) | find + metadata tool | {{MEDIA_RESULT}} |
| Dependency audit | package manager | {{AUDIT_RESULT}} |

Explain every non-zero count (for example, "4 hex strings: public action pins, each marked scan:allow").

## Findings

| ID | Severity | Finding | Fix | Status |
|---|---|---|---|---|
| F-01 | {{SEVERITY}} | {{FINDING}} | {{FIX_AND_TEST}} | {{STATUS}} |

Severity: High (real data or secret exposed), Medium (exploitable or misleading), Low (hardening), Info (documented behavior). Status: Fixed, Accepted (with the reason), Documented.

## Residual risk

- {{RESIDUAL_RISK}}
