// src/common/hooks/usePasteLoop.ts
import { useCallback, useEffect, useRef, useState } from 'react';

export interface Finding { severity: 'error' | 'warning'; message: string; detail?: string }
export interface PasteLoopOptions {
  /** Dry run; may throw a refusal. */
  check?: (reply: string) => Promise<{ findings: Finding[] }>;
  /** Save; may throw a refusal. */
  submit: (reply: string) => Promise<{ message?: string }>;
  initialReply?: string;
}

const findingsOf = (e: unknown): Finding[] => {
  const x = e as { findings?: unknown; details?: { findings?: unknown } } | null;
  const f = x?.findings ?? x?.details?.findings;
  return Array.isArray(f) ? (f as Finding[]) : [];
};

/** The reply text is never cleared by the hook; the app clears it with `onReplyChange('')`. */
export function usePasteLoop({ check, submit, initialReply = '' }: PasteLoopOptions) {
  const [reply, setReply] = useState(initialReply);
  const [busy, setBusy] = useState(false);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [error, setError] = useState<string | undefined>();
  const [done, setDone] = useState<string | undefined>();
  const live = useRef({ check, submit, reply });
  live.current = { check, submit, reply };
  const mounted = useRef(true);
  const busyRef = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const onReplyChange = useCallback((text: string) => {
    setReply(text); setFindings([]); setError(undefined); setDone(undefined);
  }, []);

  const run = useCallback(async (kind: 'check' | 'submit') => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true); setError(undefined); setDone(undefined);
    try {
      if (kind === 'check') {
        const r = await live.current.check!(live.current.reply);
        if (mounted.current) setFindings(r.findings);
      } else {
        const r = await live.current.submit(live.current.reply);
        if (mounted.current) { setFindings([]); setDone(r.message ?? ''); }
      }
    } catch (e) {
      if (mounted.current) { setFindings(findingsOf(e)); setError(e instanceof Error ? e.message : String(e)); }
    } finally {
      busyRef.current = false;
      if (mounted.current) setBusy(false);
    }
  }, []);

  const onCheck = check ? () => void run('check') : undefined;
  const onSubmit = () => void run('submit');
  return { reply, onReplyChange, onCheck, onSubmit, busy, findings, error, done };
}
