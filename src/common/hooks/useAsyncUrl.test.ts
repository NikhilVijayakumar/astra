import { renderHook, waitFor, act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAsyncUrl, useAsyncUrls } from './useAsyncUrl';

describe('useAsyncUrl', () => {
  it("'' until loaded; key change reloads; stale dropped", async () => {
    let r1!: (v: string) => void;
    const load = vi.fn((): Promise<string> => new Promise((r) => { r1 = r; }));
    const { result, rerender } = renderHook(({ k }) => useAsyncUrl(load, k), { initialProps: { k: 'a' } });
    expect(result.current).toBe('');
    const first = r1;
    rerender({ k: 'b' });
    await act(async () => r1('url-b'));
    await waitFor(() => expect(result.current).toBe('url-b'));
    await act(async () => first('url-a'));
    expect(result.current).toBe('url-b');
  });
});

describe('useAsyncUrls', () => {
  it('failure leaves placeholder, others fine, cached per id', async () => {
    const load = vi.fn(async (i: { id: string }) => { if (i.id === 'bad') throw new Error('x'); return `u-${i.id}`; });
    const items = [{ id: 'a' }, { id: 'bad' }];
    const { result, rerender } = renderHook(({ it }) => useAsyncUrls(it, load), { initialProps: { it: items } });
    await waitFor(() => expect(result.current[0].src).toBe('u-a'));
    expect(result.current[1].src).toBeUndefined();
    rerender({ it: [...items, { id: 'c' }] });
    await waitFor(() => expect(result.current[2].src).toBe('u-c'));
    expect(load).toHaveBeenCalledTimes(3);
  });
});
