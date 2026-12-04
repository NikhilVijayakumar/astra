import { renderHook, act } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useFilterState } from './useFilterState';

const init = { q: '', tag: '' };
afterEach(() => { window.localStorage.clear(); vi.restoreAllMocks(); });

describe('useFilterState', () => {
  it('apply copies draft; chips only for non-empty values; describe label/null', () => {
    const { result } = renderHook(() => useFilterState(init, { describe: (k, v) => (k === 'tag' ? null : `${String(k)}=${v}`) }));
    act(() => result.current.setDraft({ q: 'a', tag: 't' }));
    expect(result.current.active).toEqual([]);
    act(() => result.current.apply());
    expect(result.current.applied).toEqual({ q: 'a', tag: 't' });
    expect(result.current.active).toEqual([{ key: 'q', label: 'q=a' }]);
  });

  it('remove clears key in both; clear resets; reset restores draft', () => {
    const { result } = renderHook(() => useFilterState(init));
    act(() => result.current.setDraft({ q: 'a', tag: 't' }));
    act(() => result.current.apply());
    act(() => result.current.remove('q'));
    expect(result.current.applied).toEqual({ q: '', tag: 't' });
    expect(result.current.draft).toEqual({ q: '', tag: 't' });
    act(() => result.current.setDraft({ q: 'zzz' }));
    act(() => result.current.reset());
    expect(result.current.draft).toEqual({ q: '', tag: 't' });
    act(() => result.current.clear());
    expect(result.current.applied).toEqual(init);
  });

  it('save persists and sets saved; reloads stored; edits unset saved', () => {
    const { result } = renderHook(() => useFilterState(init, { storageKey: 'f' }));
    expect(result.current.saved).toBe(false);
    act(() => result.current.setDraft({ q: 'a' }));
    act(() => result.current.apply());
    let r!: { ok: boolean };
    act(() => { r = result.current.save(); });
    expect(r.ok).toBe(true);
    expect(result.current.saved).toBe(true);
    act(() => result.current.setDraft({ q: 'b' }));
    act(() => result.current.apply());
    expect(result.current.saved).toBe(false);
    expect(renderHook(() => useFilterState(init, { storageKey: 'f' })).result.current.applied.q).toBe('a');
  });

  it('storage failure returns ok false and does not throw', () => {
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    const { result } = renderHook(() => useFilterState(init, { storageKey: 'f' }));
    let r!: { ok: boolean };
    act(() => { r = result.current.save(); });
    expect(r.ok).toBe(false);
    expect(result.current.saved).toBe(false);
  });

  it('no storageKey: save not ok', () => {
    const { result } = renderHook(() => useFilterState(init));
    let r!: { ok: boolean };
    act(() => { r = result.current.save(); });
    expect(r.ok).toBe(false);
  });
});
