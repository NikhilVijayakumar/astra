import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useCommandData } from './useCommandData';
import { ServerResponse } from '../repo/ServerResponse';
import { HttpStatusCode } from '../state/HttpStatusCode';

const ok = <T,>(data: T) => ServerResponse.success({ status: HttpStatusCode.SUCCESS, statusMessage: 'OK', data });
const defer = <T,>() => { let res!: (v: T) => void; const p = new Promise<T>((r) => { res = r; }); return { p, res }; };

describe('useCommandData', () => {
  it('idle when fn null', () => {
    const { result } = renderHook(() => useCommandData<number>(null));
    expect(result.current[0].status).toBe('idle');
  });

  it('loading then ready; param change reloads; reload forces', async () => {
    const fn = vi.fn(async (p: { id: number }) => ok(p.id));
    const { result, rerender } = renderHook(({ id }) => useCommandData(fn, { id }), { initialProps: { id: 1 } });
    expect(result.current[0].status).toBe('loading');
    await waitFor(() => expect(result.current[0]).toEqual({ status: 'ready', data: 1 }));
    rerender({ id: 2 });
    await waitFor(() => expect(result.current[0].data).toBe(2));
    act(() => result.current[1]());
    await waitFor(() => expect(fn).toHaveBeenCalledTimes(3));
  });

  it('slow first response never overwrites second', async () => {
    const d1 = defer<ServerResponse<number>>();
    const fn = vi.fn((p: { id: number }) => (p.id === 1 ? d1.p : Promise.resolve(ok(2))));
    const { result, rerender } = renderHook(({ id }) => useCommandData(fn, { id }), { initialProps: { id: 1 } });
    rerender({ id: 2 });
    await waitFor(() => expect(result.current[0].data).toBe(2));
    await act(async () => { d1.res(ok(1)); await d1.p; });
    expect(result.current[0].data).toBe(2);
  });

  it('no update after unmount', async () => {
    const d = defer<ServerResponse<number>>();
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const fn = () => d.p; // must be stable: fn identity triggers a reload
    const { unmount } = renderHook(() => useCommandData(fn));
    unmount();
    await act(async () => { d.res(ok(1)); await d.p; });
    expect(err).not.toHaveBeenCalled();
    err.mockRestore();
  });
});
