// src/common/hooks/usePolledResource.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ServerResponse } from '../repo/ServerResponse';

export interface PolledOptions<T> {
  intervalMs: number;
  /** Keep polling only while this returns true for the latest data. Default: never poll. */
  whilst?: (data: T | null) => boolean;
}

/** Load once, then re-load every `intervalMs` while `whilst(data)`. `load` should be stable. */
export function usePolledResource<T>(load: () => Promise<ServerResponse<T>>, options: PolledOptions<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const opts = useRef(options);
  opts.current = options;
  const mounted = useRef(true);
  const reqId = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const run = useCallback(async () => {
    clearTimeout(timer.current);
    const id = ++reqId.current;
    const live = () => mounted.current && id === reqId.current;
    setLoading(true);
    let next: T | null = null;
    try {
      const res = await load();
      if (!live()) return;
      if (res.isError) setError(res.statusMessage);
      else { next = res.data ?? null; setData(next); setError(null); }
    } catch (e) {
      if (!live()) return;
      setError(e instanceof Error ? e.message : String(e));
    }
    setLoading(false);
    // on error keep polling decision on last good data
    if (opts.current.whilst?.(next ?? dataRef.current)) timer.current = setTimeout(() => void run(), opts.current.intervalMs);
  }, [load]);

  const dataRef = useRef<T | null>(null);
  dataRef.current = data;

  useEffect(() => {
    mounted.current = true;
    void run();
    return () => { mounted.current = false; clearTimeout(timer.current); };
  }, [run]);

  return { data, error, loading, reload: run };
}
