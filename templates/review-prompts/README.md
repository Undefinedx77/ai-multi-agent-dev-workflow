# Review prompts

Four prompts for the review layer. Use a different model or at least a fresh session from the one that built the code, so the reviewer doesn't share the builder's assumptions.

**Review a fixed commit, not a moving tree.** Make an archive and record its commit in `REVIEW-REPORT.md`:

```bash
git archive --format=zip -o review-$(git rev-parse --short HEAD).zip HEAD
```

Then either:

- run a CLI reviewer inside the unpacked archive, for example `gemini -p "$(cat path/to/security.md)"`, or
- attach the archive to a separate chat session and paste the prompt.

Fill in the `{{PLACEHOLDERS}}` first. Run the four prompts separately: one focused pass finds more than one combined pass.

| Prompt | Looks for |
|---|---|
| [security.md](security.md) | leaked secrets or personal data, unsafe input handling, injection, unsafe defaults |
| [code-quality.md](code-quality.md) | bugs, untested paths, weak error handling, needless complexity |
| [fabrication-filler.md](fabrication-filler.md) | invented numbers, fake users or reviews, claims the code doesn't back up, AI filler prose |
| [readme-honesty.md](readme-honesty.md) | every README statement checked against the code and the test output |

Treat findings as claims to verify, not instructions. Record each one in `REVIEW-REPORT.md`, valid or not, with what you did.
