// The workflow-checker pattern: before a workflow export (n8n, Make, Zapier, an agent graph or your
// own JSON) is committed or shared, check it as a graph, so a broken or unsafe workflow fails in CI
// instead of after import.
//
// The input is a neutral shape; write a small adapter from your tool's export format to it.

import { z } from 'zod';

export const WorkflowSchema = z.object({
  name: z.string().min(1),
  nodes: z
    .array(
      z.object({
        id: z.string().min(1),
        type: z.string().min(1),
        /** True for a node that calls something outside the workflow (HTTP, email, a model API). */
        external: z.boolean().default(false),
        disabled: z.boolean().default(false),
        /** A reference to a credential stored in the tool, by name. Never the secret itself. */
        credential: z.string().min(1).optional(),
        /** Parameters as exported. Scanned for inline secrets. */
        params: z.record(z.string(), z.unknown()).default({}),
      }),
    )
    .min(1),
  edges: z.array(z.object({ from: z.string(), to: z.string() })),
  /** Ids of trigger nodes. Every other node must be reachable from one of them. */
  entry: z.array(z.string()).min(1),
});
export type Workflow = z.output<typeof WorkflowSchema>;

export interface CheckOptions {
  /** Node types that need a credential reference to work. */
  readonly requiresCredential?: readonly string[];
  /** Parameter keys whose values must never be inline (they belong in a stored credential). */
  readonly secretKeys?: readonly string[];
}

export interface Check {
  readonly ok: boolean;
  readonly name: string;
  readonly detail?: string;
}

// Inline secrets are found by parameter key name only: a secret stored under an unexpected key
// passes this check. Run the sensitive-data scanner over the export too, which knows token formats.
const DEFAULT_SECRET_KEYS = ['apikey', 'api_key', 'token', 'password', 'secret', 'authorization'];

function* paramEntries(value: unknown, path: string): Generator<[string, unknown]> {
  if (value !== null && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      yield [`${path}.${k}`, v];
      yield* paramEntries(v, `${path}.${k}`);
    }
  }
}

export function checkWorkflow(input: unknown, options: CheckOptions = {}): Check[] {
  const parsed = WorkflowSchema.safeParse(input);
  if (!parsed.success) return [{ ok: false, name: 'valid workflow shape', detail: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ') }];
  const wf = parsed.data;
  const checks: Check[] = [];
  const add = (ok: boolean, name: string, detail?: string) => checks.push(detail === undefined ? { ok, name } : { ok, name, detail });

  const ids = wf.nodes.map((n) => n.id);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  add(dupes.length === 0, 'node ids are unique', dupes.length ? `duplicates: ${[...new Set(dupes)].join(', ')}` : undefined);

  const known = new Set(ids);
  const dangling = wf.edges.filter((e) => !known.has(e.from) || !known.has(e.to)).map((e) => `${e.from} → ${e.to}`);
  add(dangling.length === 0, 'every edge connects existing nodes', dangling.length ? dangling.join(', ') : undefined);

  const badEntry = wf.entry.filter((id) => !known.has(id));
  add(badEntry.length === 0, 'every entry node exists', badEntry.length ? badEntry.join(', ') : undefined);

  // Breadth-first from the entry nodes.
  const next = new Map<string, string[]>();
  for (const e of wf.edges) next.set(e.from, [...(next.get(e.from) ?? []), e.to]);
  const seen = new Set(wf.entry.filter((id) => known.has(id)));
  const queue = [...seen];
  while (queue.length) {
    const id = queue.shift() as string;
    for (const to of next.get(id) ?? []) {
      if (known.has(to) && !seen.has(to)) {
        seen.add(to);
        queue.push(to);
      }
    }
  }
  const unreachable = ids.filter((id) => !seen.has(id));
  add(unreachable.length === 0, 'every node is reachable from an entry node', unreachable.length ? unreachable.join(', ') : undefined);

  const needCred = new Set(options.requiresCredential ?? []);
  const missingCred = wf.nodes.filter((n) => needCred.has(n.type) && !n.credential).map((n) => n.id);
  add(missingCred.length === 0, 'nodes that need a credential reference one', missingCred.length ? missingCred.join(', ') : undefined);

  const secretKeys = new Set((options.secretKeys ?? DEFAULT_SECRET_KEYS).map((k) => k.toLowerCase()));
  const inline: string[] = [];
  for (const n of wf.nodes) {
    for (const [path, v] of paramEntries(n.params, n.id)) {
      const key = path.slice(path.lastIndexOf('.') + 1).toLowerCase();
      if (secretKeys.has(key) && typeof v === 'string' && v.trim() !== '') inline.push(path);
    }
  }
  add(inline.length === 0, 'no secrets inline in node parameters', inline.length ? inline.join(', ') : undefined);

  const liveExternal = wf.nodes.filter((n) => n.external && !n.disabled).map((n) => n.id);
  add(liveExternal.length === 0, 'external nodes ship disabled', liveExternal.length ? `enabled: ${liveExternal.join(', ')}` : undefined);

  return checks;
}

export function formatChecks(checks: readonly Check[]): string {
  return checks.map((c) => `${c.ok ? 'ok  ' : 'FAIL'} ${c.name}${c.detail ? `: ${c.detail}` : ''}`).join('\n');
}
