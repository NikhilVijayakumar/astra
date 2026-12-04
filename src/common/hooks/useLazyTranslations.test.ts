import { renderHook, act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useLazyTranslations } from './useLazyTranslations';

describe('useLazyTranslations', () => {
  it('caches, dedupes concurrent loads, skips initial', async () => {
    const fr = vi.fn(async () => ({ hi: 'salut' }));
    const { result } = renderHook(() => useLazyTranslations({ fr }, { en: { hi: 'hi' } }));
    await act(async () => { await Promise.all([result.current.load('fr'), result.current.load('fr')]); });
    await act(() => result.current.load('fr'));
    await act(() => result.current.load('en'));
    expect(fr).toHaveBeenCalledTimes(1);
    expect(result.current.translations).toEqual({ en: { hi: 'hi' }, fr: { hi: 'salut' } });
  });

  it('failure leaves state unchanged and retry succeeds; unknown rejects', async () => {
    const de = vi.fn().mockRejectedValueOnce(new Error('net')).mockResolvedValueOnce({ hi: 'hallo' });
    const { result } = renderHook(() => useLazyTranslations({ de }, { en: {} }));
    await act(async () => { await expect(result.current.load('de')).rejects.toThrow('net'); });
    expect(Object.keys(result.current.translations)).toEqual(['en']);
    await act(() => result.current.load('de'));
    expect(result.current.translations.de).toEqual({ hi: 'hallo' });
    await expect(result.current.load('zz')).rejects.toThrow();
  });
});
