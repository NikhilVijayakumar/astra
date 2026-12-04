import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useJobs } from './useJobs';
import type { RawJob, JobSource } from './useJobs';

const job = (id: string, state: RawJob['state'], created_at: number, extra: Partial<RawJob> = {}): RawJob => ({ id, name: id, state, created_at, ...extra });
const source = (initial: RawJob[]) => {
  let push!: (j: RawJob) => void;
  const stop = vi.fn(async () => {});
  const src: JobSource = { list: async () => initial, stop, onUpdate: (l) => { push = l; return () => {}; } };
  return { src, stop, push: (j: RawJob) => push(j) };
};

describe('useJobs', () => {
  it('maps states, caps lines, orders newest first', async () => {
    const lines = Array.from({ length: 100 }, (_, i) => `l${i}`);
    const s = source([
      job('q', 'queued', 1), job('ok', 'succeeded', 2, { finished_at: 3 }), job('f', 'failed', 3), job('i', 'interrupted', 4),
      job('c', 'cancelled', 5, { lines }),
    ]);
    const { result } = renderHook(() => useJobs(s.src));
    await waitFor(() => expect(result.current.jobs).toHaveLength(5));
    expect(result.current.jobs.map((j) => [j.id, j.state])).toEqual([
      ['c', 'stopped'], ['i', 'failed'], ['f', 'failed'], ['ok', 'done'], ['q', 'running'],
    ]);
    expect(result.current.jobs[0].lines).toHaveLength(60);
    expect(result.current.jobs[0].lines![59]).toBe('l99');
    expect(result.current.jobs[3]).toMatchObject({ started: '1970-01-01T00:00:02.000Z', ended: '1970-01-01T00:00:03.000Z' });
    expect(result.current.running.map((j) => j.id)).toEqual(['q']);
  });

  it('finished increments once per job reaching an end state; initial finished jobs do not count', async () => {
    const s = source([job('old', 'succeeded', 1), job('r', 'running', 2)]);
    const { result } = renderHook(() => useJobs(s.src, (j) => `L:${j.name}`));
    await waitFor(() => expect(result.current.jobs).toHaveLength(2));
    expect(result.current.finished).toBe(0);
    expect(result.current.jobs[0].label).toBe('L:r');
    act(() => s.push(job('r', 'succeeded', 2)));
    act(() => s.push(job('r', 'succeeded', 2, { exit: 0 })));
    expect(result.current.finished).toBe(1);
  });

  it('stop passes through', async () => {
    const s = source([]);
    const { result } = renderHook(() => useJobs(s.src));
    await act(() => result.current.stop('x'));
    expect(s.stop).toHaveBeenCalledWith('x');
  });
});
