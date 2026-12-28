# Quickstart: use this process in a new project

About 15 minutes to set up. You need Node 22.13 or newer and git; [gitleaks](https://github.com/gitleaks/gitleaks) 8.x for the pre-commit hook.

## 1. Copy the templates and patterns

```bash
mkdir my-project && cd my-project && git init
WORKFLOW=../ai-multi-agent-dev-workflow          # where you cloned this repo

mkdir -p process scripts
cp $WORKFLOW/templates/*.template.md process/
cp -R $WORKFLOW/templates/review-prompts process/
cp $WORKFLOW/patterns/scan-sensitive/scan-sensitive.ts scripts/
cp $WORKFLOW/scripts/check-templates.ts scripts/

# Rename the templates you'll fill in
for f in process/*.template.md; do mv "$f" "${f%.template.md}.md"; done
mv process/CLAUDE.md ./CLAUDE.md
```

## 2. Keep private terms out of the repo

```bash
printf '.env\n.env.*\n!.env.example\n.scan-denylist\nnode_modules/\n' >> .gitignore
# One private term per line (real names, places, old ids). Never commit this file.
touch .scan-denylist
```

## 3. Fill in the master prompt

Open `process/MASTER-PROMPT.md` and replace every `{{PLACEHOLDER}}`: what you're building, who it's for, the folders the agent may open, what must stay private, your deliverables and their "done when" checks. Then fill in `CLAUDE.md` with your commands.

See what's left:

```bash
npx --yes tsx scripts/check-templates.ts --filled .
```

It lists each file with unfilled placeholders and exits 1 until there are none. `SECURITY-AUDIT.md`, `REVIEW-REPORT.md`, `HANDOFF.md` and `STATUS.md` are filled in as you go, one copy per deliverable for the first two.

## 4. Run the scanner, canary first

```bash
npx --yes tsx scripts/scan-sensitive.ts .                              # should print OK

# Canary: a fake token must be caught before a clean result counts
echo "token = ghp_$(openssl rand -hex 18)" > canary.txt
npx --yes tsx scripts/scan-sensitive.ts . ; echo "exit $?"              # must FAIL with [github-token]
rm canary.txt
```

## 5. Start phase 1

Give your coding agent the master prompt and ask it to do Phase 1 (inventory) and stop. Review its report, answer its questions in the decision list, and continue phase by phase. At Phase 5, archive the commit and run the prompts in `process/review-prompts/` with a different model or a fresh session.
