# Contributing

1. `npm install` (also points git at `.githooks/`, so the pre-commit hook runs gitleaks and the scanner).
   Install [gitleaks](https://github.com/gitleaks/gitleaks) 8.x, or set `GITLEAKS_BIN` to its path.
2. Change a pattern with a test; change a template and run `npm run check:templates`.
3. `npm run verify` runs typecheck, lint, tests with the coverage gate, the template check and the scan.
4. Use conventional commits (`feat:`, `fix:`, `test:`, `docs:`, `chore:`).

**Templates stay generic:** no names, companies, paths or tools tied to one person. Use `{{PLACEHOLDERS}}`.
**The case study uses only counts from the repos' own records.** Don't add estimates.
