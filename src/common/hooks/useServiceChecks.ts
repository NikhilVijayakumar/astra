// src/common/hooks/useServiceChecks.ts
import { useCallback, useEffect, useRef, useState } from 'react';

export type CheckResult = { state: 'connected' | 'unhealthy' | 'disconnected'; detail?: string };
export interface ServiceCheck { id: string; label: string; run(): Promise<CheckResult> }
export interface ServiceStatus {
  id: string; label: string; state: 'checking' | 'connected' | 'unhealthy' | 'disconnected'; detail?: string; checking?: boolean;
}

type Slot = { state: ServiceStatus['state']; detail?: string };

/** One-shot checks (no polling; combine with `usePolledResource` if needed). Superseded results per id are dropped. */
export function useServiceChecks(checks: ServiceCheck[], options: { checkOnMount?: boolean } = {}) {
  const onMount = options.checkOnMount !== false;
  const [slots, setSlots] = useState<Record<string, Slot>>(() =>
    Object.fromEntries(checks.map((c) => [c.id, { state: onMount ? 'checking' : 'disconnected' } as Slot])));
  const ref = useRef(checks);
  ref.current = checks;
  const mounted = useRef(true);
  const seq = useRef(new Map<string, number>());

  const check = useCallback(async (id: string) => {
    const c = ref.current.find((x) => x.id === id);
    if (!c) return;
    const n = (seq.current.get(id) ?? 0) + 1;
    seq.current.set(id, n);
    setSlots((s) => ({ ...s, [id]: { state: 'checking' } }));
    let slot: Slot;
    try {
      const r = await c.run();
      slot = { state: r.state, detail: r.detail };
    } catch (e) {
      slot = { state: 'disconnected', detail: e instanceof Error ? e.message : String(e) };
    }
    if (mounted.current && seq.current.get(id) === n) setSlots((s) => ({ ...s, [id]: slot }));
  }, []);

  const checkAll = useCallback(async () => { await Promise.all(ref.current.map((c) => check(c.id))); }, [check]);

  useEffect(() => {
    mounted.current = true;
    if (onMount) void checkAll();
    return () => { mounted.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount only
  }, []);

  const services: ServiceStatus[] = checks.map((c) => {
    const s = slots[c.id] ?? { state: onMount ? 'checking' : 'disconnected' };
    return { id: c.id, label: c.label, state: s.state, detail: s.detail, checking: s.state === 'checking' };
  });
  return { services, check, checkAll };
}
