import { renderHook, act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePolledResource } from './usePolledResource';
import { ServerResponse } from '../repo/ServerResponse';
import { HttpStatusCode } from '../state/HttpStatusCode';

const ok = (data: number) => ServerResponse.success({ status: HttpStatusCode.SUCCESS, statusMessage: '', data });

describe('usePolledResource', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('polls while whilst true, stops when false', async () => {
    let n = 0;
    const load = vi.fn(async () => ok(++n));
    const { result } = renderHook(() => usePolledResource(load, { intervalMs: 100, whilst: (d) => (d ?? 0) < 3 }));
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    expect(result.current.data).toBe(1);
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    expect(result.current.data).toBe(3);
    expect(load).toHaveBeenCalledTimes(3);
  });

  it('does not poll by default; reload works; error surfaces', async () => {
    const load = vi.fn()
      .mockResolvedValueOnce(ok(1))
      .mockResolvedValueOnce(ServerResponse.error({ status: HttpStatusCode.INTERNAL_SERVER_ERROR, statusMessage: 'bad' }));
    const { result } = renderHook(() => usePolledResource<number>(load, { intervalMs: 50 }));
    await act(async () => { await vi.advanceTimersByTimeAsync(500); });
    expect(load).toHaveBeenCalledTimes(1);
    await act(async () => { await result.current.reload(); });
    expect(result.current.error).toBe('bad');
    expect(result.current.data).toBe(1);
  });

  it('clears timer on unmount', async () => {
    const load = vi.fn(async () => ok(1));
    const { unmount } = renderHook(() => usePolledResource(load, { intervalMs: 100, whilst: () => true }));
    await act(async () => { await vi.advanceTimersByTimeAsync(0); });
    unmount();
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
    expect(load).toHaveBeenCalledTimes(1);
  });
});
