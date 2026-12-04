import { describe, expect, it } from 'vitest';
import { groupBy, topN, byDay, compact, usd } from './figures';
import { evaluateRules } from './healthRules';
import type { Rule } from './healthRules';

describe('figures', () => {
  it('groupBy counts and sums in first-seen order', () => {
    const rows = [{ m: 'b', t: 1 }, { m: 'a', t: 2 }, { m: 'b', t: 3 }];
    expect(groupBy(rows, (r) => r.m, ['t'])).toEqual([{ key: 'b', count: 2, t: 4 }, { key: 'a', count: 1, t: 2 }]);
  });
  it('topN descending, limits, does not mutate', () => {
    const items = [{ value: 1 }, { value: 5 }, { value: 3 }];
    expect(topN(items, 2).map((i) => i.value)).toEqual([5, 3]);
    expect(items[0].value).toBe(1);
    expect(topN(items, 0)).toEqual([]);
  });
  it('byDay buckets several rows per day ascending', () => {
    const rows = [{ date: '2026-01-02T10:00', v: 2 }, { date: '2026-01-01T23:59', v: 1 }, { date: '2026-01-02', v: 3 }];
    expect(byDay(rows, (r) => r.v)).toEqual([{ label: '2026-01-01', value: 1 }, { label: '2026-01-02', value: 5 }]);
  });
  it('compact and usd edge cases', () => {
    expect(compact(1200, 'en-US')).toBe('1.2K');
    expect(compact(0, 'en-US')).toBe('0');
    expect(compact(2_500_000, 'en-US')).toBe('2.5M');
    expect(usd(null)).toBe('n/a');
    expect(usd(0)).toBe('$0.00');
    expect(usd(1234.5)).toBe('$1,234.50');
  });
});

describe('evaluateRules', () => {
  type Row = { id: string; a: number };
  const rule = (id: string, severity: Rule<Row, null>['severity'], f: (r: Row) => 'pass' | 'fail' | 'unknown' | 'na'): Rule<Row, null> =>
    ({ id, title: id, severity, evaluate: f, why: (r, _c, v) => `${r.id}:${id}:${v}` });
  const rows: Row[] = [{ id: 'x', a: 1 }, { id: 'y', a: 0 }, { id: 'z', a: -1 }];
  const rules = [
    rule('pos', 'action', (r) => (r.a > 0 ? 'pass' : r.a === 0 ? 'fail' : 'unknown')),
    rule('nz', 'attention', (r) => (r.a !== 0 ? 'pass' : 'fail')),
    rule('note', 'info', () => 'fail'),
  ];
  const out = evaluateRules(rows, rules, null);

  it('verdicts recorded', () => expect(out.results.get('z')).toEqual({ pos: 'unknown', nz: 'pass', note: 'fail' }));
  it('score ignores unknown and info; null when nothing known', () => {
    expect(out.scores.get('x')).toBe(100);
    expect(out.scores.get('y')).toBe(0);
    expect(out.scores.get('z')).toBe(100);
    const none = evaluateRules([{ id: 'q', a: 0 }], [rule('u', 'action', () => 'unknown')], null);
    expect(none.scores.get('q')).toBeNull();
  });
  it('failing and why', () => {
    expect(out.failing('pos')).toEqual(['y']);
    expect(out.why('y', 'pos')).toBe('y:pos:fail');
    expect(out.why('nope', 'pos')).toBe('');
  });
});
