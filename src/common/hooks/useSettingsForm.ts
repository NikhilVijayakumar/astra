// src/common/hooks/useSettingsForm.ts
import { useCallback, useEffect, useRef, useState } from 'react';

export interface SettingsFormOptions<TValue, TCheck> {
  get: () => Promise<TValue | null>;
  check: (value: TValue) => Promise<TCheck>;
  save: (value: TValue) => Promise<void>;
  /** Optional: list individual check results from a check result. */
  checksOf?: (result: TCheck) => Array<{ id: string; ok: boolean; message: string }>;
  /** Optional: one-line summary of a check result. */
  summaryOf?: (result: TCheck) => string;
}

const trimmed = <V,>(v: V): V => (typeof v === 'string' ? (v.trim() as V) : v);
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Save is allowed only after a successful check of exactly the current (trimmed) value. */
export function useSettingsForm<TValue, TCheck>(opts: SettingsFormOptions<TValue, TCheck>) {
  const [value, setValueState] = useState<TValue | ''>('');
  const [result, setResult] = useState<TCheck | null>(null);
  const [checked, setChecked] = useState<TValue | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const o = useRef(opts);
  o.current = opts;
  const mounted = useRef(true);
  const edit = useRef(0); // bumped on every edit; drops results for an older value

  useEffect(() => {
    mounted.current = true;
    const at = edit.current;
    o.current.get().then(
      (v) => { if (mounted.current && at === edit.current && v !== null) setValueState(v); },
      (e) => { if (mounted.current) setError(msg(e)); },
    );
    return () => { mounted.current = false; };
  }, []);

  const setValue = useCallback((v: TValue) => {
    edit.current++;
    setValueState(v); setResult(null); setChecked(null); setSaved(false); setError(null);
  }, []);

  const verify = useCallback(async () => {
    const at = edit.current;
    const v = trimmed(value as TValue);
    setError(null);
    try {
      const r = await o.current.check(v);
      if (!mounted.current || at !== edit.current) return;
      setResult(r); setChecked(v);
    } catch (e) {
      if (!mounted.current || at !== edit.current) return;
      setResult(null); setChecked(null); setError(msg(e));
    }
  }, [value]);

  const canSave = result !== null && checked !== null && checked === trimmed(value as TValue);

  const save = useCallback(async () => {
    if (!canSave) return;
    const at = edit.current;
    try {
      await o.current.save(checked as TValue);
      if (mounted.current && at === edit.current) setSaved(true);
    } catch (e) {
      if (mounted.current && at === edit.current) setError(msg(e));
    }
  }, [canSave, checked]);

  const checks = result !== null ? opts.checksOf?.(result) : undefined;
  const summary = result !== null ? opts.summaryOf?.(result) : undefined;
  return { value, setValue, result, error, saved, canSave, verify, save, checks, summary };
}
