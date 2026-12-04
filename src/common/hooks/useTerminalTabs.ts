// src/common/hooks/useTerminalTabs.ts
import { useCallback, useEffect, useRef, useState } from 'react';

export interface TerminalTransport {
  start(request: Record<string, unknown>): Promise<{ id: string; title: string }>;
  input(id: string, data: string): Promise<void>;
  resize(id: string, cols: number, rows: number): Promise<void>;
  close(id: string): Promise<void>;
  onData(listener: (m: { id: string; data: string }) => void): () => void;
  onExit(listener: (m: { id: string; exitCode: number | null }) => void): () => void;
}
export interface TerminalTab { id: string; title: string; subtitle?: string; exited?: number | null }

const quiet = (p: Promise<unknown>) => { p.catch(() => {}); };

/** Tabs over a TerminalTransport. Output arriving before a view subscribes is buffered and replayed. */
export function useTerminalTabs(transport: TerminalTransport) {
  const [tabs, setTabs] = useState<TerminalTab[]>([]);
  const [activeId, setActiveId] = useState('');
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const tr = useRef(transport);
  tr.current = transport;
  const live = useRef({ tabs, activeId });
  live.current = { tabs, activeId };
  const mounted = useRef(true);
  const buffers = useRef(new Map<string, string[]>());
  const writers = useRef(new Map<string, (data: string) => void>());
  const pendingExit = useRef(new Map<string, number | null>());
  const closed = useRef(new Set<string>());

  useEffect(() => {
    mounted.current = true;
    const offData = tr.current.onData(({ id, data }) => {
      if (closed.current.has(id)) return;
      const w = writers.current.get(id);
      if (w) w(data);
      else buffers.current.set(id, [...(buffers.current.get(id) ?? []), data]);
    });
    const offExit = tr.current.onExit(({ id, exitCode }) => {
      if (closed.current.has(id) || !mounted.current) return;
      if (live.current.tabs.some((t) => t.id === id)) setTabs((ts) => ts.map((t) => (t.id === id ? { ...t, exited: exitCode } : t)));
      else pendingExit.current.set(id, exitCode); // exit raced ahead of start()
    });
    return () => {
      mounted.current = false;
      for (const off of [offData, offExit]) { try { off(); } catch { /* cleanup must not throw */ } }
    };
  }, []);

  const start = useCallback(async (request: Record<string, unknown> & { subtitle?: string }) => {
    setBusy(true); setError(undefined);
    try {
      const { id, title } = await tr.current.start(request);
      if (!mounted.current) return;
      const tab: TerminalTab = { id, title, subtitle: request.subtitle };
      if (pendingExit.current.has(id)) { tab.exited = pendingExit.current.get(id); pendingExit.current.delete(id); }
      setTabs((ts) => [...ts, tab]);
      setActiveId(id);
    } catch (e) {
      if (mounted.current) setError(e instanceof Error ? e.message : String(e));
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, []);

  const onClose = useCallback((id: string) => {
    const { tabs: ts, activeId: active } = live.current;
    const i = ts.findIndex((t) => t.id === id);
    if (i < 0) return;
    closed.current.add(id);
    buffers.current.delete(id);
    writers.current.delete(id);
    try { quiet(tr.current.close(id)); } catch { /* transport already gone */ }
    const rest = ts.filter((t) => t.id !== id);
    setTabs(rest);
    if (active === id) setActiveId(rest[Math.min(i, rest.length - 1)]?.id ?? '');
  }, []);

  const subscribeFor = useCallback((id: string) => (write: (data: string) => void) => {
    for (const chunk of buffers.current.get(id) ?? []) write(chunk);
    buffers.current.delete(id);
    writers.current.set(id, write);
    return () => { if (writers.current.get(id) === write) writers.current.delete(id); };
  }, []);

  const onInput = useCallback((id: string, data: string) => { try { quiet(tr.current.input(id, data)); } catch { /* ignore */ } }, []);
  const onResize = useCallback((id: string, c: number, r: number) => { try { quiet(tr.current.resize(id, c, r)); } catch { /* ignore */ } }, []);

  return { tabs, activeId, onSelect: setActiveId, onClose, start, error, busy, subscribeFor, onInput, onResize };
}
