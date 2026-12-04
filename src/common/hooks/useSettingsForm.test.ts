import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useSettingsForm } from './useSettingsForm';

const make = (over: Partial<Parameters<typeof useSettingsForm<string, string>>[0]> = {}) => {
  const api = { get: vi.fn(async () => 'stored'), check: vi.fn(async (v: string) => `ok:${v}`), save: vi.fn(async () => {}), ...over };
  return { api, ...renderHook(() => useSettingsForm<string, string>(api)) };
};

describe('useSettingsForm', () => {
  it('loads stored value', async () => {
    const { result } = make();
    await waitFor(() => expect(result.current.value).toBe('stored'));
  });

  it('edit invalidates prior check; canSave only for verified value', async () => {
    const { result } = make();
    await waitFor(() => expect(result.current.value).toBe('stored'));
    expect(result.current.canSave).toBe(false);
    await act(() => result.current.verify());
    expect(result.current.canSave).toBe(true);
    act(() => result.current.setValue('other'));
    expect(result.current.canSave).toBe(false);
    expect(result.current.result).toBeNull();
  });

  it('failed check sets error, canSave false', async () => {
    const { result } = make({ check: vi.fn().mockRejectedValue(new Error('bad')) });
    await waitFor(() => expect(result.current.value).toBe('stored'));
    await act(() => result.current.verify());
    expect(result.current.error).toBe('bad');
    expect(result.current.canSave).toBe(false);
  });

  it('save success sets saved; save without check is a no-op', async () => {
    const { result, api } = make();
    await waitFor(() => expect(result.current.value).toBe('stored'));
    await act(() => result.current.save());
    expect(api.save).not.toHaveBeenCalled();
    await act(() => result.current.verify());
    await act(() => result.current.save());
    expect(api.save).toHaveBeenCalledWith('stored');
    expect(result.current.saved).toBe(true);
  });

  it('trims before check and compares trimmed', async () => {
    const { result, api } = make();
    await waitFor(() => expect(result.current.value).toBe('stored'));
    act(() => result.current.setValue('  x  '));
    await act(() => result.current.verify());
    expect(api.check).toHaveBeenCalledWith('x');
    expect(result.current.canSave).toBe(true);
  });
});
