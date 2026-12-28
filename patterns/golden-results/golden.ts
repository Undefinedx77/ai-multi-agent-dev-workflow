// The golden-results pattern: a file of expected outputs, produced once by a trusted reference
// implementation (or computed by hand), that a port or rewrite must reproduce exactly.
//
// Two guards make it trustworthy:
//  1. The file is pinned by SHA-256, so nobody "fixes" a failing test by editing the expected values.
//  2. The file is validated with zod, so a malformed file fails loudly instead of comparing nothing.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { z } from 'zod';

export class GoldenFileError extends Error {
  override readonly name = 'GoldenFileError';
}

export function sha256(bytes: Uint8Array | string): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/** Read a golden file, check its hash, then parse it. Throws GoldenFileError on any mismatch. */
export function loadGolden<S extends z.ZodType>(path: string | URL, expectedSha256: string, schema: S): z.infer<S> {
  const bytes = readFileSync(path);
  const actual = sha256(bytes);
  if (actual !== expectedSha256.toLowerCase()) {
    throw new GoldenFileError(
      `golden file changed: expected SHA-256 ${expectedSha256.slice(0, 12)}…, got ${actual.slice(0, 12)}…. If the change is intended, update the pin in the same commit and say why.`,
    );
  }
  let json: unknown;
  try {
    json = JSON.parse(bytes.toString('utf8'));
  } catch {
    throw new GoldenFileError('golden file is not valid JSON');
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    throw new GoldenFileError(`golden file does not match its schema: ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  }
  return parsed.data;
}

export interface Mismatch {
  readonly id: string;
  readonly field: string;
  readonly expected: unknown;
  readonly actual: unknown;
}

/**
 * Compare each case's actual output with the expected one, field by field, and list every
 * difference, plus missing and extra cases. Reporting everything at once (not stopping at the
 * first) makes a port's failures readable. `fields` limits the comparison to what the file pins.
 */
export function compareGolden<E extends { id: string }>(
  expected: readonly E[],
  actual: ReadonlyMap<string, Partial<Record<keyof E, unknown>>>,
  fields: readonly (keyof E & string)[],
): Mismatch[] {
  const out: Mismatch[] = [];
  for (const e of expected) {
    const a = actual.get(e.id);
    if (!a) {
      out.push({ id: e.id, field: '(case)', expected: 'present', actual: 'missing' });
      continue;
    }
    for (const f of fields) {
      if (JSON.stringify(a[f]) !== JSON.stringify(e[f])) out.push({ id: e.id, field: f, expected: e[f], actual: a[f] });
    }
  }
  const known = new Set(expected.map((e) => e.id));
  for (const id of actual.keys()) if (!known.has(id)) out.push({ id, field: '(case)', expected: 'absent', actual: 'extra' });
  return out;
}
