import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useSequenceRunner } from './useSequenceRunner';
import type { SequenceStep } from './useSequenceRunner';

const step = (id: string, run: SequenceStep['run']): SequenceStep => ({ id, title: id, run });
const statuses = (r: { current: { stages: { status: string }[] } }) => r.current.stages.map((s) => s.status);

describe('useSequenceRunner', () => {
  it('all success with detail; onComplete once', async () => {
    const onComplete = vi.fn();
    const steps = [step('a', async () => 'ok-a'), step('b', async () => {})];
    const { result, rerender } = renderHook(() => useSequenceRunner(steps, { onComplete }));
    await waitFor(() => expect(result.current.done).toBe(true));
    expect(result.current.stages[0]).toMatchObject({ status: 'success', detailMessage: 'ok-a' });
    rerender();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('skip continues', async () => {
    const steps = [step('a', async () => ({ skipped: true as const, detail: 'n/a' })), step('b', async () => 'x')];
    const { result } = renderHook(() => useSequenceRunner(steps));
    await waitFor(() => expect(result.current.done).toBe(true));
    expect(statuses(result)).toEqual(['skipped', 'success']);
  });

  it('failure stops, later pending; retry resumes at failed step', async () => {
    let fail = true;
    const first = vi.fn(async () => 'one');
    const onComplete = vi.fn();
    const steps = [step('a', first), step('b', async () => { if (fail) throw new Error('nope'); }), step('c', async () => 'three')];
    const { result } = renderHook(() => useSequenceRunner(steps, { onComplete }));
    await waitFor(() => expect(result.current.canRetry).toBe(true));
    expect(statuses(result)).toEqual(['success', 'error', 'pending']);
    expect(result.current.stages[1].errorMessage).toBe('nope');
    expect(onComplete).not.toHaveBeenCalled();
    fail = false;
    await act(() => result.current.retry());
    expect(result.current.done).toBe(true);
    expect(first).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it('ignores second run while running', async () => {
    let release!: () => void;
    const run = vi.fn(() => new Promise<void>((r) => { release = r; }));
    const steps = [step('a', run)];
    const { result } = renderHook(() => useSequenceRunner(steps, { autoStart: false }));
    act(() => { void result.current.retry(); void result.current.retry(); });
    expect(run).toHaveBeenCalledTimes(1);
    await act(async () => release());
    expect(result.current.done).toBe(true);
  });

  it('aborts and stays quiet after unmount', async () => {
    let sig!: AbortSignal;
    let release!: () => void;
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onComplete = vi.fn();
    const steps = [step('a', (s) => { sig = s; return new Promise<void>((r) => { release = r; }); })];
    const { unmount } = renderHook(() => useSequenceRunner(steps, { onComplete }));
    unmount();
    expect(sig.aborted).toBe(true);
    await act(async () => release());
    expect(onComplete).not.toHaveBeenCalled();
    expect(err).not.toHaveBeenCalled();
    err.mockRestore();
  });
});
