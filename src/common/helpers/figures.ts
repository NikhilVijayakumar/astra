// src/common/helpers/figures.ts
type Group = { key: string; count: number; [field: string]: number | string };

/** Group rows by key (first-seen order), counting rows and summing the listed numeric fields. */
export function groupBy<T>(rows: T[], keyOf: (r: T) => string, sum: (keyof T & string)[] = []): Array<{ key: string; count: number } & Record<string, number>> {
  const out = new Map<string, Group>();
  for (const r of rows) {
    const k = keyOf(r);
    let g = out.get(k);
    if (!g) {
      g = { key: k, count: 0, ...Object.fromEntries(sum.map((f) => [f, 0])) };
      out.set(k, g);
    }
    g.count++;
    for (const f of sum) g[f] = (g[f] as number) + (Number(r[f]) || 0);
  }
  return [...out.values()] as Array<{ key: string; count: number } & Record<string, number>>;
}

/** Largest `n` by value, descending (stable for ties). */
export function topN<T extends { value: number }>(items: T[], n: number): T[] {
  return [...items].sort((a, b) => b.value - a.value).slice(0, Math.max(0, n));
}

/** Sum per calendar day; label is the first 10 chars (YYYY-MM-DD) of `date`, ascending. */
export function byDay<R extends { date: string }>(rows: R[], valueOf: (r: R) => number): Array<{ label: string; value: number }> {
  const m = new Map<string, number>();
  for (const r of rows) {
    const label = r.date.slice(0, 10);
    m.set(label, (m.get(label) ?? 0) + valueOf(r));
  }
  return [...m.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([label, value]) => ({ label, value }));
}

/** 1200 -> "1.2K". */
export function compact(n: number, locale?: string): string {
  return new Intl.NumberFormat(locale, { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

/** Currency in USD; null -> "n/a". */
export function usd(n: number | null, locale?: string): string {
  if (n === null) return 'n/a';
  return new Intl.NumberFormat(locale ?? 'en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(n);
}
