# Security policy

## Reporting a vulnerability

Please report it privately through GitHub: on this repository's **Security** tab, choose **Report a vulnerability**. Don't open a public issue for a security problem.

I aim to acknowledge reports within 7 days.

## In scope

- The scanner missing a class of secret or personal data it claims to find, or leaking a denylist term in its output
- The golden loader accepting a changed file, or the workflow checker missing an inline secret
- Templates that would lead an agent to expose data (for example, a missing rule)

## Design notes

- The scanner reads files only; it never sends anything anywhere. Denylist terms are reported by number.
- The patterns have no network code.
