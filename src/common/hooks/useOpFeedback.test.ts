import { renderHook, act } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useOpFeedback } from './useOpFeedback';

describe('useOpFeedback', () => {
  it('show/close keeps message, severity per call', () => {
    const { result } = renderHook(() => useOpFeedback<{ id: number }>());
    act(() => result.current.showSuccess('ok'));
    expect(result.current.snack).toEqual({ open: true, message: 'ok', severity: 'success' });
    act(() => result.current.showError('bad'));
    expect(result.current.snack.severity).toBe('error');
    act(() => result.current.showInfo('hi'));
    expect(result.current.snack.severity).toBe('info');
    act(() => result.current.closeSnack());
    expect(result.current.snack).toEqual({ open: false, message: 'hi', severity: 'info' });
  });
  it('confirm target set and cleared; busy toggles', () => {
    const { result } = renderHook(() => useOpFeedback<{ id: number }>());
    act(() => result.current.requestConfirm({ id: 1 }));
    expect(result.current.confirmTarget).toEqual({ id: 1 });
    act(() => result.current.cancelConfirm());
    expect(result.current.confirmTarget).toBeNull();
    act(() => result.current.setBusy(true));
    expect(result.current.busy).toBe(true);
  });
});
