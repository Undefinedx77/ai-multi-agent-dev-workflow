You are reviewing the repository in the current directory as a senior engineer hiring for {{ROLE}}. It is at commit {{COMMIT}}. Do not modify any file.

Report, with file and line for each:

1. Bugs: logic that gives a wrong result for some input. Give the input and the wrong output.
2. Untested paths: important branches or error cases no test reaches. Name the test you would add.
3. Tests that don't test anything: assertions that can't fail, snapshots of whatever the code does, mocks that replace the thing under test.
4. Error handling: swallowed errors, unclear messages, crashes on bad input, exit codes that don't distinguish failure kinds.
5. Design: IO mixed into logic that should be pure, duplicated code, dependencies that aren't needed, complexity that buys nothing.
6. Docs that disagree with the code (commands that don't exist, options that behave differently).

Rank the findings by how much they matter. Skip style preferences unless they hide a bug.
