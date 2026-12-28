# Decisions

## ADR-001: Templates are Markdown with `{{UPPER_SNAKE}}` placeholders

**Why.** Every agent and every person can read Markdown. One placeholder syntax means a script can list what's left to fill, and a check can stop a malformed one from shipping.
**Cost.** No conditionals or loops; repeat a section by copying it.

## ADR-002: Patterns are copied, not installed

**Decision.** The scanner, golden loader and workflow checker are single files you copy into a project. They aren't an npm package.
**Why.** A security tool you can read in one sitting is easier to trust and adapt than a dependency. The scanner has no dependencies at all.
**Cost.** Fixes don't flow to copies automatically.

## ADR-003: The reviewer is a different model or a fresh session

**Why.** A model reviewing its own work in the same session shares its assumptions. A different model, or a session with no shared context reviewing an archive of one commit, finds different things. Which model doesn't matter; independence does.
**Cost.** Another tool or session to run, and findings to verify.

## ADR-004: Canary before every scan

**Why.** A scanner that is broken, misconfigured or pointed at the wrong folder reports nothing, which looks exactly like a clean repo. This happened during the build this repo describes.
**Cost.** One extra step per scan.

## ADR-005: Golden files are hash-pinned

**Why.** When a port fails a golden test, the easy wrong fix is to edit the expected values. A SHA-256 pin makes that a visible, deliberate change in the same commit.

## ADR-006: The workflow checker takes a neutral shape

**Why.** n8n, Make, Zapier and agent graphs all export different JSON. The checks (reachability, credentials, inline secrets, external calls) are the same. A small adapter per tool keeps the checker simple.

## ADR-007: Node 22.13 or newer, Vitest 5, TypeScript 6, zod 4

Same tooling floor as the other repos.

## ADR-008: TypeScript major updates wait for typescript-eslint

Dependabot ignores TypeScript major versions (`.github/dependabot.yml`): the TypeScript 7 update failed `npm ci` because typescript-eslint 8.77 doesn't support it yet, so a major moves only by hand, once the linter does.

## ADR-009: @types/node follows the lowest supported Node

Dependabot ignores major `@types/node` updates, so the types match Node 22 (the `engines` floor) and code can't use APIs that Node 22 lacks.
