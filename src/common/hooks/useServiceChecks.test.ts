import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useServiceChecks } from './useServiceChecks';
import type { ServiceCheck } from './useServiceChecks';

describe('useServiceChecks', () => {
  it('checks on mount; throw maps to disconnected with detail', async () => {
    const checks: ServiceCheck[] = [
      { id: 'a', label: 'A', run: async () => ({ state: 'connected' }) },
      { id: 'b', label: 'B', run: async () => { throw new Error('refused'); } },
    ];
    const { result } = renderHook(() => useServiceChecks(checks));
    expect(result.current.services.map((s) => s.state)).toEqual(['checking', 'checking']);
    await waitFor(() => expect(result.current.services.map((s) => s.state)).toEqual(['connected', 'disconnected']));
    expect(result.current.services[1].detail).toBe('refused');
  });

  it('checkOnMount false starts disconnected; per-id recheck', async () => {
    const run = vi.fn(async () => ({ state: 'unhealthy' as const, detail: 'slow' }));
    const checks = [{ id: 'a', label: 'A', run }];
    const { result } = renderHook(() => useServiceChecks(checks, { checkOnMount: false }));
    expect(result.current.services[0].state).toBe('disconnected');
    expect(run).not.toHaveBeenCalled();
    await act(() => result.current.check('a'));
    expect(result.current.services[0]).toMatchObject({ state: 'unhealthy', detail: 'slow' });
  });

  it('drops superseded result for same id', async () => {
    const rs: Array<(v: { state: 'connected' | 'disconnected' }) => void> = [];
    const run = vi.fn(() => new Promise<{ state: 'connected' | 'disconnected' }>((r) => { rs.push(r); }));
    const checks = [{ id: 'a', label: 'A', run }];
    const { result } = renderHook(() => useServiceChecks(checks, { checkOnMount: false }));
    act(() => { void result.current.check('a'); void result.current.check('a'); });
    await act(async () => rs[1]({ state: 'connected' }));
    await act(async () => rs[0]({ state: 'disconnected' }));
    expect(result.current.services[0].state).toBe('connected');
  });
});
