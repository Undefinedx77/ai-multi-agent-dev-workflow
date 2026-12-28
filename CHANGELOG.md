# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/).

## [0.1.0] - 2026-12-27

### Added

- Templates: master prompt, CLAUDE.md, handoff, status, security audit, review report.
- Four review prompts: security, code quality, fabrication and filler, README honesty.
- Patterns: sensitive-data scanner, golden-results loader with SHA-256 pin, workflow graph checker; each with tests and an example.
- `check-templates` script: placeholder syntax, required sections, and a `--filled` mode for your project.
- Docs: the three-layer loop, a case study from five repositories, a tested quickstart.

### Requirements

- Node 22.13 or newer. CI tests Node 22 and 24.
