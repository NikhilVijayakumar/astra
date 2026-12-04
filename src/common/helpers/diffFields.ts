// src/common/helpers/diffFields.ts
export interface FieldDiffRow { field: string; before: string; after: string; change: 'changed' | 'added' | 'removed' | 'same' }

const text = (v: unknown): string =>
  v === undefined ? '' : typeof v === 'string' ? v : JSON.stringify(v, null, 1);

/** Field-level diff. Keys in first-seen order (before, then after-only); changed rows first, `same` last. */
export function diffFields(before: Record<string, unknown>, after: Record<string, unknown>): FieldDiffRow[] {
  const keys = [...Object.keys(before), ...Object.keys(after).filter((k) => !(k in before))];
  const rows = keys.map((field): FieldDiffRow => {
    const b = text(before[field]);
    const a = text(after[field]);
    const change = !(field in before) ? 'added' : !(field in after) ? 'removed' : a === b ? 'same' : 'changed';
    return { field, before: b, after: a, change };
  });
  return [...rows.filter((r) => r.change !== 'same'), ...rows.filter((r) => r.change === 'same')];
}
