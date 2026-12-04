// src/common/hooks/useFilterState.ts
import { useCallback, useRef, useState } from 'react';

export interface FilterOptions<F> {
  storageKey?: string;
  /** Chip label for a filter value; return null to hide the chip. Default: the value. */
  describe?: (key: keyof F, value: string) => string | null;
}

const same = <F extends Record<string, string>>(a: F, b: F | null) => b !== null && Object.keys({ ...a, ...b }).every((k) => (a[k] ?? '') === (b[k] ?? ''));

function read<F extends Record<string, string>>(key: string | undefined, initial: F): F | null {
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === 'object' ? { ...initial, ...parsed } : null;
  } catch { return null; } // SSR, private mode, bad JSON
}

/**
 * Draft/applied filters with optional persistence. A stored value (if any) is the starting
 * applied and draft state. Storage failures never throw.
 */
export function useFilterState<F extends Record<string, string>>(initial: F, options: FilterOptions<F> = {}) {
  const initialRef = useRef(initial);
  const opts = useRef(options);
  opts.current = options;
  const [stored, setStored] = useState<F | null>(() => read(options.storageKey, initial));
  const [applied, setApplied] = useState<F>(() => stored ?? initial);
  const [draft, setDraftState] = useState<F>(applied);

  const setDraft = useCallback((patch: Partial<F>) => setDraftState((d) => ({ ...d, ...patch })), []);
  const apply = useCallback(() => setApplied(draft), [draft]);
  const reset = useCallback(() => setDraftState(applied), [applied]);
  const clear = useCallback(() => { setApplied(initialRef.current); setDraftState(initialRef.current); }, []);
  const remove = useCallback((key: keyof F) => {
    const next = { ...applied, [key]: '' };
    setApplied(next);
    setDraftState((d) => ({ ...d, [key]: '' }));
  }, [applied]);

  const save = useCallback((): { ok: boolean } => {
    const key = opts.current.storageKey;
    if (!key) return { ok: false };
    try {
      window.localStorage.setItem(key, JSON.stringify(applied));
      setStored(applied);
      return { ok: true };
    } catch { return { ok: false }; }
  }, [applied]);

  const active = Object.entries(applied).flatMap(([key, value]) => {
    if (!value) return [];
    const label = options.describe ? options.describe(key as keyof F, value) : value;
    return label === null ? [] : [{ key, label }];
  });

  return { draft, setDraft, reset, applied, apply, clear, remove, save, active, saved: same(applied, stored) };
}
