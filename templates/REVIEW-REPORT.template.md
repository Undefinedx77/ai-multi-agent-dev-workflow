# Review Report: {{DELIVERABLE_NAME}}

## Status

| Review | Status |
|---|---|
| Self-review during the build | {{SELF_REVIEW_STATUS}} |
| Second model or separate session, on commit `{{REVIEWED_COMMIT}}` | {{SECOND_REVIEW_STATUS}} |
| {{OWNER}} | {{HUMAN_REVIEW_STATUS}} |

The README's "How this was built" line must name only reviews marked done here.

## Phase 5 results (fresh clone, commit `{{COMMIT}}`)

| Check | Result |
|---|---|
| install, dependency audit | {{INSTALL_RESULT}} |
| typecheck, lint | {{STATIC_RESULT}} |
| tests (three runs) | {{TEST_RESULT}} |
| coverage | {{COVERAGE_RESULT}} |
| golden parity | {{GOLDEN_RESULT}} |
| demo with an empty environment | {{DEMO_RESULT}} |
| secrets and sensitive-data scans (canary-checked) | {{SCAN_RESULT}} |

## Findings

| ID | Source | Finding | Fix | Status |
|---|---|---|---|---|
| R-01 | {{WHO_FOUND_IT}} | {{FINDING}} | {{FIX_AND_TEST}} | {{STATUS}} |

Findings a reviewer raised that were not valid go here too, with the reason.

## Open items

- {{OPEN_ITEM}}
