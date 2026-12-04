// src/common/hooks/useJobs.ts
import { useCallback, useEffect, useRef, useState } from 'react';

export type RawJob = {
  id: string; name: string;
  state: 'queued' | 'running' | 'succeeded' | 'failed' | 'cancelled' | 'interrupted';
  created_at: number; finished_at?: number | null; result?: unknown; lines?: string[]; exit?: number | null;
};
export interface JobSource {
  list(): Promise<RawJob[]>;
  stop(id: string): Promise<void>;
  onUpdate(listener: (job: RawJob) => void): () => void;
}
export interface JobItem {
  id: string; label: string; state: 'running' | 'done' | 'failed' | 'stopped';
  started: string; ended?: string; exit?: number | null; lines?: string[];
}

const MAX_LINES = 60;
const STATE: Record<RawJob['state'], JobItem['state']> = {
  queued: 'running', running: 'running', succeeded: 'done', failed: 'failed', interrupted: 'failed', cancelled: 'stopped',
};
const iso = (sec: number) => new Date(sec * 1000).toISOString();

/** Jobs newest first. `finished` counts jobs seen reaching an end state after the first list. */
export function useJobs(source: JobSource, labelOf?: (job: RawJob) => string) {
  const [raw, setRaw] = useState<Record<string, RawJob>>({});
  const [finished, setFinished] = useState(0);
  const ref = useRef({ source, labelOf });
  ref.current = { source, labelOf };
  const ended = useRef(new Set<string>());
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const upsert = (job: RawJob, initial: boolean) => {
      if (STATE[job.state] !== 'running' && !ended.current.has(job.id)) {
        ended.current.add(job.id);
        if (!initial) setFinished((n) => n + 1);
      }
      setRaw((r) => ({ ...r, [job.id]: job }));
    };
    const off = ref.current.source.onUpdate((j) => { if (mounted.current) upsert(j, false); });
    ref.current.source.list().then(
      (jobs) => { if (mounted.current) jobs.forEach((j) => upsert(j, true)); },
      () => { /* list failure: updates still arrive */ },
    );
    return () => { mounted.current = false; try { off(); } catch { /* cleanup must not throw */ } };
  }, []);

  const jobs: JobItem[] = Object.values(raw)
    .sort((a, b) => b.created_at - a.created_at)
    .map((j) => ({
      id: j.id,
      label: labelOf ? labelOf(j) : j.name,
      state: STATE[j.state],
      started: iso(j.created_at),
      ended: j.finished_at ? iso(j.finished_at) : undefined,
      exit: j.exit,
      lines: j.lines?.slice(-MAX_LINES),
    }));
  const stop = useCallback((id: string) => ref.current.source.stop(id), []);
  return { jobs, running: jobs.filter((j) => j.state === 'running'), finished, stop };
}
