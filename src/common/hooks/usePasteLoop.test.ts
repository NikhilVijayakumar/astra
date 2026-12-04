import { renderHook, act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { usePasteLoop } from './usePasteLoop';

describe('usePasteLoop', () => {
  it('refusal keeps text, sets error; carried findings kept', async () => {
    const f = [{ severity: 'error' as const, message: 'bad' }];
    const submit = vi.fn().mockRejectedValue(Object.assign(new Error('refused'), { details: { findings: f } }));
    const { result } = renderHook(() => usePasteLoop({ submit }));
    act(() => result.current.onReplyChange('hello'));
    await act(async () => result.current.onSubmit());
    expect(result.current.reply).toBe('hello');
    expect(result.current.error).toBe('refused');
    expect(result.current.findings).toEqual(f);
  });

  it('check returns findings; onCheck absent without check', async () => {
    const check = vi.fn(async () => ({ findings: [{ severity: 'warning' as const, message: 'w' }] }));
    const { result } = renderHook(() => usePasteLoop({ check, submit: async () => ({}) }));
    await act(async () => result.current.onCheck!());
    expect(result.current.findings).toHaveLength(1);
    expect(renderHook(() => usePasteLoop({ submit: async () => ({}) })).result.current.onCheck).toBeUndefined();
  });

  it('submit success sets done and keeps reply; edit clears feedback', async () => {
    const { result } = renderHook(() => usePasteLoop({ submit: async () => ({ message: 'saved' }) }));
    act(() => result.current.onReplyChange('r'));
    await act(async () => result.current.onSubmit());
    expect(result.current.done).toBe('saved');
    expect(result.current.reply).toBe('r');
    act(() => result.current.onReplyChange('r2'));
    expect(result.current.done).toBeUndefined();
  });

  it('busy guard and unmount safety', async () => {
    let release!: () => void;
    const submit = vi.fn(() => new Promise<object>((r) => { release = () => r({}); }));
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { result, unmount } = renderHook(() => usePasteLoop({ submit }));
    act(() => { result.current.onSubmit(); result.current.onSubmit(); });
    expect(submit).toHaveBeenCalledTimes(1);
    expect(result.current.busy).toBe(true);
    unmount();
    await act(async () => release());
    expect(err).not.toHaveBeenCalled();
    err.mockRestore();
  });
});
