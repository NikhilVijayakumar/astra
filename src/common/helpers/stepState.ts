// src/common/helpers/stepState.ts
export type StepState = 'todo' | 'partial' | 'done';

/** Progress of one step. Negatives count as 0; total 0 is 'todo'. */
export function stepState(done: number, total: number): StepState {
  const d = Math.max(0, done);
  const t = Math.max(0, total);
  if (t === 0) return 'todo';
  if (d >= t) return 'done';
  return d > 0 ? 'partial' : 'todo';
}

/** Group state: all done -> done; any done or partial -> partial; else todo (empty -> todo). */
export function rollUp(items: StepState[]): StepState {
  if (items.length && items.every((s) => s === 'done')) return 'done';
  return items.some((s) => s !== 'todo') ? 'partial' : 'todo';
}
