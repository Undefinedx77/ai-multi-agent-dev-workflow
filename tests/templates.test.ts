import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkTemplate, checkTemplatesDir, placeholders, REQUIRED_SECTIONS, unfilled } from '../scripts/check-templates.js';
import { scanDirectory } from '../patterns/scan-sensitive/scan-sensitive.js';

const TEMPLATES = new URL('../templates/', import.meta.url).pathname;

describe('the templates in this repo', () => {
  it('have well-formed placeholders and every required section', () => {
    const { files, issues } = checkTemplatesDir(TEMPLATES);
    expect(issues).toEqual([]);
    expect(files).toBe(11);
  });
  it('contain nothing the sensitive-data scanner flags', () => {
    expect(scanDirectory(TEMPLATES, []).findings).toEqual([]);
  });
  it('the master prompt keeps the canary rule and the zero-open-findings gate', () => {
    const text = readFileSync(join(TEMPLATES, 'MASTER-PROMPT.template.md'), 'utf8');
    expect(text).toContain('A scan that can\'t catch a canary doesn\'t count');
    expect(text).toContain('Zero open findings before Phase 5');
    expect(text).toContain('Never invent anything');
  });
});

describe('checkTemplate', () => {
  it.each([
    ['{{lower}}', 'malformed placeholder "{{lower}}" (use {{UPPER_SNAKE_CASE}})'],
    ['{{ SPACED }}', 'malformed placeholder "{{ SPACED }}" (use {{UPPER_SNAKE_CASE}})'],
    ['{{OPEN', 'malformed placeholder "{{" (use {{UPPER_SNAKE_CASE}})'],
    ['{{1ST}}', 'malformed placeholder "{{1ST}}" (use {{UPPER_SNAKE_CASE}})'],
  ])('flags %j', (text, problem) => {
    expect(checkTemplate('other.md', text)).toEqual([problem]);
  });
  it('accepts UPPER_SNAKE placeholders and reports missing sections', () => {
    expect(checkTemplate('other.md', '{{NAME}} and {{NAME_2}}')).toEqual([]);
    expect(checkTemplate('CLAUDE.template.md', '## Hard rules')).toEqual(['missing required section "## How to work"']);
  });
  it('placeholders() lists each name once, in order', () => {
    expect(placeholders('{{B}} {{A}} {{B}} {{bad}}')).toEqual(['B', 'A']);
  });
});

describe('a copied project (the quickstart flow)', () => {
  let dir = '';
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'tpl-'));
    cpSync(TEMPLATES, dir, { recursive: true });
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('lists unfilled placeholders, and nothing once they are filled', () => {
    expect(unfilled(dir).get('HANDOFF.template.md')).toContain('NEXT_STEP');
    for (const name of Object.keys(REQUIRED_SECTIONS)) {
      const path = join(dir, name);
      writeFileSync(path, readFileSync(path, 'utf8').replace(/\{\{[A-Z][A-Z0-9_]*\}\}/g, 'filled'));
    }
    for (const name of ['README.md', 'security.md', 'code-quality.md', 'fabrication-filler.md', 'readme-honesty.md']) {
      const path = join(dir, 'review-prompts', name);
      writeFileSync(path, readFileSync(path, 'utf8').replace(/\{\{[A-Z][A-Z0-9_]*\}\}/g, 'filled'));
    }
    expect([...unfilled(dir).keys()]).toEqual([]);
  });
  it('a deleted gate section or template is caught', () => {
    const path = join(dir, 'SECURITY-AUDIT.template.md');
    writeFileSync(path, readFileSync(path, 'utf8').replace('## Checks run', '## Checks'));
    rmSync(join(dir, 'STATUS.template.md'));
    expect(checkTemplatesDir(dir).issues).toEqual([
      { file: 'SECURITY-AUDIT.template.md', problem: 'missing required section "## Checks run"' },
      { file: 'STATUS.template.md', problem: 'template file is missing' },
    ]);
  });
});
