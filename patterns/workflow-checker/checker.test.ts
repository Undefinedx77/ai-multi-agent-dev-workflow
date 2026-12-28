import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { checkWorkflow, formatChecks, type Check } from './checker.js';

const example = JSON.parse(readFileSync(new URL('./example/lead-intake.workflow.json', import.meta.url), 'utf8')) as Record<string, unknown>;
const opts = { requiresCredential: ['http.request'] };
const failed = (checks: Check[]) => checks.filter((c) => !c.ok).map((c) => `${c.name}: ${c.detail ?? ''}`);
const clone = () => structuredClone(example) as { nodes: Record<string, unknown>[]; edges: { from: string; to: string }[]; entry: string[] };

describe('workflow checker', () => {
  it('the example passes all 7 checks', () => {
    const checks = checkWorkflow(example, opts);
    expect(checks).toHaveLength(7);
    expect(failed(checks)).toEqual([]);
  });

  it('a malformed export fails one shape check, with the reason', () => {
    expect(checkWorkflow({ name: 'x', nodes: [], edges: [], entry: [] })).toEqual([
      { ok: false, name: 'valid workflow shape', detail: 'nodes: Too small: expected array to have >=1 items; entry: Too small: expected array to have >=1 items' },
    ]);
  });

  it('finds duplicate ids, dangling edges, a missing entry node and unreachable nodes', () => {
    const wf = clone();
    wf.nodes.push({ id: 'score', type: 'code' }, { id: 'orphan', type: 'code' });
    wf.edges.push({ from: 'score', to: 'ghost' });
    wf.entry.push('nope');
    expect(failed(checkWorkflow(wf, opts))).toEqual([
      'node ids are unique: duplicates: score',
      'every edge connects existing nodes: score → ghost',
      'every entry node exists: nope',
      'every node is reachable from an entry node: orphan',
    ]);
  });

  it('a node that needs a credential must reference one', () => {
    const wf = clone();
    delete wf.nodes[3]?.['credential'];
    expect(failed(checkWorkflow(wf, opts))).toEqual(['nodes that need a credential reference one: notify']);
  });

  it('finds an inline secret at any depth, by key, case-insensitively', () => {
    const wf = clone();
    (wf.nodes[3] as { params: { headers: Record<string, string> } }).params.headers['Authorization'] = 'Bearer not-a-real-token';
    (wf.nodes[1] as { params: Record<string, unknown> }).params['apiKey'] = 'inline-value';
    expect(failed(checkWorkflow(wf, opts))).toEqual(['no secrets inline in node parameters: validate.apiKey, notify.headers.Authorization']);
  });

  it('empty secret fields and custom key lists are handled', () => {
    expect(failed(checkWorkflow(example, { ...opts, secretKeys: ['url'] }))).toEqual(['no secrets inline in node parameters: notify.url']);
  });

  it('an external node that ships enabled fails', () => {
    const wf = clone();
    (wf.nodes[3] as Record<string, unknown>)['disabled'] = false;
    expect(failed(checkWorkflow(wf, opts))).toEqual(['external nodes ship disabled: enabled: notify']);
  });

  it('formats a readable report', () => {
    const wf = clone();
    (wf.nodes[3] as Record<string, unknown>)['disabled'] = false;
    const report = formatChecks(checkWorkflow(wf, opts)).split('\n');
    expect(report[0]).toBe('ok   node ids are unique');
    expect(report.at(-1)).toBe('FAIL external nodes ship disabled: enabled: notify');
  });
});
