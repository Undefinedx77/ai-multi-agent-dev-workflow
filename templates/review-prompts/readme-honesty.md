You are checking the README of the repository in the current directory against the code. It is at commit {{COMMIT}}. Do not modify any file.

For every statement in the README that describes behavior, a command, a guarantee or a result:

1. Find the code or test that backs it. Cite file and line.
2. If you can, run the command it shows (install, test, demo) and compare the output with what the README says.
3. Mark each statement: **verified** (cite the evidence), **wrong** (say what is actually true), or **unverifiable** (say what evidence is missing).

Check especially:

- the quickstart works on a clean clone with no `.env` and no keys;
- the results section uses only numbers the repo produces, labeled as sample data where they are;
- the "How this was built" line matches the review records in `REVIEW-REPORT.md`;
- the roadmap marks unbuilt features as not built;
- limitations are stated (for example, adapters tested only against stubs).

List only wrong and unverifiable statements in your summary, most important first.
