// src/common/helpers/healthRules.ts
export type Verdict = 'pass' | 'fail' | 'unknown' | 'na';
export interface Rule<Row, Ctx> {
  id: string; title: string; severity: 'action' | 'attention' | 'info';
  evaluate(row: Row, ctx: Ctx): Verdict;
  why(row: Row, ctx: Ctx, verdict: Verdict): string;
}

/**
 * Evaluate rules per row. `unknown` and `na` are neither pass nor fail; the score is
 * passes / (passes + fails) as a percent, null when nothing is known. `info` rules do not count.
 */
export function evaluateRules<Row, Ctx>(rows: Array<Row & { id: string }>, rules: Rule<Row, Ctx>[], ctx: Ctx) {
  const results = new Map<string, Record<string, Verdict>>();
  const scores = new Map<string, number | null>();
  for (const row of rows) {
    const verdicts: Record<string, Verdict> = {};
    let pass = 0;
    let fail = 0;
    for (const rule of rules) {
      const v = rule.evaluate(row, ctx);
      verdicts[rule.id] = v;
      if (rule.severity === 'info') continue;
      if (v === 'pass') pass++;
      else if (v === 'fail') fail++;
    }
    results.set(row.id, verdicts);
    scores.set(row.id, pass + fail === 0 ? null : (pass / (pass + fail)) * 100);
  }
  const rowById = new Map(rows.map((r) => [r.id, r]));
  const ruleById = new Map(rules.map((r) => [r.id, r]));
  return {
    results,
    scores,
    failing: (ruleId: string): string[] => rows.filter((r) => results.get(r.id)?.[ruleId] === 'fail').map((r) => r.id),
    why: (rowId: string, ruleId: string): string => {
      const row = rowById.get(rowId);
      const rule = ruleById.get(ruleId);
      const verdict = results.get(rowId)?.[ruleId];
      return row && rule && verdict ? rule.why(row, ctx, verdict) : '';
    },
  };
}
