// src/common/hooks/useSequenceRunner.ts
import { useCallback, useEffect, useRef, useState } from 'react';

export type StageStatus = 'pending' | 'loading' | 'success' | 'error' | 'skipped';
export interface Stage { id: string; title: string; status: StageStatus; detailMessage?: string; errorMessage?: string }
export interface SequenceStep {
  id: string;
  title: string;
  /** Resolve with a detail text, or { skipped: true, detail }; throw to fail the step. */
  run(signal: AbortSignal): Promise<string | { skipped: true; detail?: string } | void>;
}
export interface SequenceOptions { onComplete?(): void; autoStart?: boolean }

type Slot = Pick<Stage, 'status' | 'detailMessage' | 'errorMessage'>;
const PENDING: Slot = { status: 'pending' };
const finished = (s: Slot) => s.status === 'success' || s.status === 'skipped';

export function useSequenceRunner(steps: SequenceStep[], options: SequenceOptions = {}) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [running, setRunning] = useState(false);
  const live = useRef({ steps, options, slots });
  live.current = { steps, options, slots };
  const mounted = useRef(true);
  const runId = useRef(0);
  const busy = useRef(false);
  const ctrl = useRef<AbortController | undefined>(undefined);
  const completed = useRef(false);

  const set = (i: number, slot: Slot) =>
    setSlots((prev) => { const n = live.current.steps.map((_, k) => prev[k] ?? PENDING); n[i] = slot; return n; });

  const runFrom = useCallback(async (start: number) => {
    if (busy.current) return; // second run while running is ignored
    busy.current = true;
    const id = ++runId.current;
    const controller = (ctrl.current = new AbortController());
    const alive = () => mounted.current && id === runId.current;
    setRunning(true);
    const all = live.current.steps;
    let ok = true;
    for (let i = start; i < all.length; i++) {
      set(i, { status: 'loading' });
      try {
        const r = await all[i].run(controller.signal);
        if (!alive()) return;
        if (r && typeof r === 'object') set(i, { status: 'skipped', detailMessage: r.detail });
        else set(i, { status: 'success', detailMessage: r || undefined });
      } catch (e) {
        if (!alive()) return;
        set(i, { status: 'error', errorMessage: e instanceof Error ? e.message : String(e) });
        ok = false;
        break;
      }
    }
    busy.current = false;
    setRunning(false);
    if (ok && !completed.current) { completed.current = true; live.current.options.onComplete?.(); }
  }, []); // steps/options are read through `live`

  useEffect(() => {
    mounted.current = true;
    if (live.current.options.autoStart !== false) void runFrom(0);
    return () => {
      mounted.current = false;
      runId.current++; // eslint-disable-line react-hooks/exhaustive-deps -- intentional: invalidate the in-flight run
      ctrl.current?.abort();
      busy.current = false;
    };
  }, [runFrom]);

  const retry = useCallback(async () => {
    const cur = live.current;
    const idx = cur.steps.findIndex((_, i) => !finished(cur.slots[i] ?? PENDING));
    if (idx >= 0) await runFrom(idx);
  }, [runFrom]);

  const stages: Stage[] = steps.map((s, i) => ({ id: s.id, title: s.title, ...(slots[i] ?? PENDING) }));
  const done = stages.every(finished);
  return { stages, canRetry: stages.some((s) => s.status === 'error'), retry, running, done };
}
