You are reviewing the repository in the current directory as a senior security engineer for {{INDUSTRY}}. It is at commit {{COMMIT}}. Do not modify any file.

Report, with file and line for each:

1. Anything that looks like a real secret, key, token, password, private URL or account id, including in tests, fixtures, docs and CI files. Say why you think it is real or fake.
2. Personal data: real names, emails, phone numbers, addresses, or anything identifying a real business or person. The project says all sample data is synthetic; check that claim.
3. External input that reaches the code without validation: files, HTTP bodies, environment variables, model output, CLI arguments. For each, what happens with an oversized, malformed or hostile value?
4. Injection paths: shell, SQL, regex (ReDoS), spreadsheet formulas in CSV, HTML, prototype keys such as `__proto__` and `constructor`, path traversal.
5. Unsafe defaults: things that call the network, send data or spend money without being asked; secrets with fallback values; errors or logs that could include secrets or personal data.
6. CI and dependency risks: unpinned actions, scripts piped to a shell, unused dependencies.

For each finding give: severity (High, Medium, Low, Info), a concrete failing input or scenario, and the smallest fix. Say "none found" for any category with nothing. Do not pad the list.
