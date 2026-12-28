import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { compareGolden, GoldenFileError, loadGolden, sha256 } from './golden.js';
import { shippingQuote } from './example/shipping.js';

const FILE = new URL('./example/expected-results.json', import.meta.url);
const PIN = 'f809045d524e3e59e7e77754eb2438c25e699333b47fc0f5c04aa240d37a39e9'; // scan:allow (hash of the example file)
const Case = z.object({ id: z.string(), weight_kg: z.number().positive(), zone: z.enum(['local', 'national']), quote_cents: z.number().int(), tier: z.enum(['letter', 'parcel', 'freight']) });
const Golden = z.object({ cases: z.array(Case).min(1) });

describe('golden-results pattern: the example', () => {
  const golden = loadGolden(FILE, PIN, Golden);
  const actual = new Map(golden.cases.map((c) => [c.id, shippingQuote(c.weight_kg, c.zone)]));

  it('every case matches the hand-computed golden values', () => {
    expect(compareGolden(golden.cases, actual, ['quote_cents', 'tier'])).toEqual([]);
  });
  it.each(golden.cases)('$id: $quote_cents cents, $tier', (c) => {
    expect(shippingQuote(c.weight_kg, c.zone)).toEqual({ quote_cents: c.quote_cents, tier: c.tier });
  });
  it('rejects a non-positive weight', () => {
    expect(() => shippingQuote(0, 'local')).toThrow(RangeError);
    expect(() => shippingQuote(Number.NaN, 'local')).toThrow(RangeError);
  });
});

describe('loadGolden guards', () => {
  let dir = '';
  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'golden-'));
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('refuses a file whose bytes changed, even by one character', () => {
    const copy = join(dir, 'g.json');
    writeFileSync(copy, readFileSync(FILE, 'utf8').replace('"quote_cents": 900', '"quote_cents": 901'));
    expect(() => loadGolden(copy, PIN, Golden)).toThrow(GoldenFileError);
    expect(() => loadGolden(copy, PIN, Golden)).toThrow(/golden file changed: expected SHA-256 f809045d524e…/);
  });
  it('accepts an unchanged copy, and an upper-case pin', () => {
    const copy = join(dir, 'g.json');
    copyFileSync(FILE, copy);
    expect(loadGolden(copy, PIN.toUpperCase(), Golden).cases).toHaveLength(3);
  });
  it('refuses invalid JSON and a file that does not match the schema, even with a correct pin', () => {
    const bad = join(dir, 'bad.json');
    writeFileSync(bad, '{ not json');
    expect(() => loadGolden(bad, sha256('{ not json'), Golden)).toThrow('golden file is not valid JSON');
    const empty = '{"cases": []}';
    writeFileSync(bad, empty);
    expect(() => loadGolden(bad, sha256(empty), Golden)).toThrow(/does not match its schema: cases:/);
  });
});

describe('compareGolden', () => {
  const expected = [
    { id: 'a', x: 1, y: [1, 2] },
    { id: 'b', x: 2, y: [] },
  ];
  it('lists every mismatching field, missing case and extra case', () => {
    const actual = new Map<string, { x?: unknown; y?: unknown }>([
      ['a', { x: 1, y: [2, 1] }],
      ['c', { x: 3 }],
    ]);
    expect(compareGolden(expected, actual, ['x', 'y'])).toEqual([
      { id: 'a', field: 'y', expected: [1, 2], actual: [2, 1] },
      { id: 'b', field: '(case)', expected: 'present', actual: 'missing' },
      { id: 'c', field: '(case)', expected: 'absent', actual: 'extra' },
    ]);
  });
  it('compares only the pinned fields', () => {
    expect(compareGolden(expected, new Map([['a', { x: 1, y: 'ignored' }], ['b', { x: 2 }]]), ['x'])).toEqual([]);
  });
});
