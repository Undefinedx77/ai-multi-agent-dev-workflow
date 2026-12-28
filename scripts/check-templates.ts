// Two jobs:
//   npm run check:templates                 check this repo's templates: placeholder syntax and required sections
//   npm run check:templates -- --filled DIR  in your project: list every {{PLACEHOLDER}} still unfilled under DIR

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const PLACEHOLDER = /\{\{([A-Z][A-Z0-9_]*)\}\}/g;
const ANY_BRACES = /\{\{[^}]*\}\}|\{\{|\}\}/g;

/** Headings each template must keep, so a copied template still has its gates. */
export const REQUIRED_SECTIONS: Readonly<Record<string, readonly string[]>> = {
  'MASTER-PROMPT.template.md': ['## 0. Objective and ground rules', '## 5. Phase 3: Sanitize', '## 6. Phase 4: Build to the quality bar', '## 7. Phase 5: Verification gate', '## 8. Phase 6: Hand back'],
  'CLAUDE.template.md': ['## Hard rules', '## How to work'],
  'HANDOFF.template.md': ['## Where we are', '## In progress (exact next step)', '## Open questions for'],
  'STATUS.template.md': ['| # | Deliverable |'],
  'SECURITY-AUDIT.template.md': ['## Checks run', '## Findings', 'Canary first'],
  'REVIEW-REPORT.template.md': ['## Status', '## Phase 5 results', '## Findings'],
};

export interface TemplateIssue {
  readonly file: string;
  readonly problem: string;
}

/** Problems in one template's text: malformed placeholders and missing required sections. */
export function checkTemplate(name: string, text: string): string[] {
  const problems: string[] = [];
  for (const m of text.matchAll(ANY_BRACES)) {
    if (!/^\{\{[A-Z][A-Z0-9_]*\}\}$/.test(m[0])) problems.push(`malformed placeholder ${JSON.stringify(m[0])} (use {{UPPER_SNAKE_CASE}})`);
  }
  for (const section of REQUIRED_SECTIONS[name] ?? []) {
    if (!text.includes(section)) problems.push(`missing required section "${section}"`);
  }
  return problems;
}

export function placeholders(text: string): string[] {
  return [...new Set([...text.matchAll(PLACEHOLDER)].map((m) => m[1] as string))];
}

function* markdownFiles(dir: string): Generator<string> {
  for (const entry of readdirSync(dir).sort()) {
    if (entry === 'node_modules' || entry === '.git') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) yield* markdownFiles(full);
    else if (extname(entry) === '.md') yield full;
  }
}

export function checkTemplatesDir(dir: string): { files: number; issues: TemplateIssue[] } {
  const issues: TemplateIssue[] = [];
  const all = [...markdownFiles(dir)];
  for (const file of all) {
    const name = file.slice(file.lastIndexOf('/') + 1);
    for (const problem of checkTemplate(name, readFileSync(file, 'utf8'))) issues.push({ file: relative(dir, file), problem });
  }
  for (const name of Object.keys(REQUIRED_SECTIONS)) {
    if (!all.some((f) => f.endsWith(`/${name}`))) issues.push({ file: name, problem: 'template file is missing' });
  }
  return { files: all.length, issues };
}

/** Every unfilled placeholder under `dir`, by file. */
export function unfilled(dir: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const file of markdownFiles(dir)) {
    const names = placeholders(readFileSync(file, 'utf8'));
    if (names.length) out.set(relative(dir, file), names);
  }
  return out;
}

/* c8 ignore start */
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args[0] === '--filled') {
    const dir = resolve(args[1] ?? '.');
    const left = unfilled(dir);
    if (left.size === 0) {
      console.log('All placeholders are filled.');
    } else {
      for (const [file, names] of left) console.log(`${file}: ${names.join(', ')}`);
      process.exitCode = 1;
    }
  } else {
    const dir = resolve(args[0] ?? 'templates');
    const { files, issues } = checkTemplatesDir(dir);
    for (const i of issues) console.error(`${i.file}: ${i.problem}`);
    if (issues.length) process.exitCode = 1;
    else console.log(`OK: ${files} template files, placeholders well-formed, required sections present`);
  }
}
/* c8 ignore stop */
