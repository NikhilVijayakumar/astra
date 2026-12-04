import { renderHook, act } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useTerminalTabs } from './useTerminalTabs';
import type { TerminalTransport } from './useTerminalTabs';

const fake = () => {
  let data!: (m: { id: string; data: string }) => void;
  let exit!: (m: { id: string; exitCode: number | null }) => void;
  const offs = { data: vi.fn(), exit: vi.fn() };
  let n = 0;
  const t = {
    start: vi.fn(async () => ({ id: `t${++n}`, title: `T${n}` })),
    input: vi.fn(async () => {}), resize: vi.fn(async () => {}), close: vi.fn(async () => {}),
    onData: (l) => { data = l; return offs.data; },
    onExit: (l) => { exit = l; return offs.exit; },
  } as TerminalTransport;
  return { t, offs, emit: (id: string, d: string) => data({ id, data: d }), exit: (id: string, c: number | null) => exit({ id, exitCode: c }) };
};

describe('useTerminalTabs', () => {
  it('buffers output before subscribe, replays, then streams', async () => {
    const f = fake();
    const { result } = renderHook(() => useTerminalTabs(f.t));
    await act(() => result.current.start({ cmd: 'x', subtitle: 'sub' }));
    expect(result.current.tabs[0]).toMatchObject({ id: 't1', title: 'T1', subtitle: 'sub' });
    expect(result.current.activeId).toBe('t1');
    act(() => { f.emit('t1', 'a'); f.emit('t1', 'b'); });
    const got: string[] = [];
    const un = result.current.subscribeFor('t1')((d) => got.push(d));
    expect(got).toEqual(['a', 'b']);
    act(() => f.emit('t1', 'c'));
    expect(got).toEqual(['a', 'b', 'c']);
    un();
    act(() => f.emit('t1', 'd'));
    const again: string[] = [];
    result.current.subscribeFor('t1')((d) => again.push(d));
    expect(again).toEqual(['d']);
  });

  it('drops data after close; neighbor becomes active', async () => {
    const f = fake();
    const { result } = renderHook(() => useTerminalTabs(f.t));
    for (let i = 0; i < 3; i++) await act(() => result.current.start({}));
    act(() => result.current.onSelect('t2'));
    act(() => result.current.onClose('t2'));
    expect(f.t.close).toHaveBeenCalledWith('t2');
    expect(result.current.tabs.map((t) => t.id)).toEqual(['t1', 't3']);
    expect(result.current.activeId).toBe('t3');
    act(() => f.emit('t2', 'late'));
    const got: string[] = [];
    result.current.subscribeFor('t2')((d) => got.push(d));
    expect(got).toEqual([]);
    act(() => result.current.onClose('t3'));
    expect(result.current.activeId).toBe('t1');
  });

  it('exit marks tab but keeps it', async () => {
    const f = fake();
    const { result } = renderHook(() => useTerminalTabs(f.t));
    await act(() => result.current.start({}));
    act(() => f.exit('t1', 2));
    expect(result.current.tabs[0].exited).toBe(2);
  });

  it('start failure sets error, no tab', async () => {
    const f = fake();
    (f.t.start as ReturnType<typeof vi.fn>).mockRejectedValueOnce(new Error('nope'));
    const { result } = renderHook(() => useTerminalTabs(f.t));
    await act(() => result.current.start({}));
    expect(result.current.error).toBe('nope');
    expect(result.current.tabs).toEqual([]);
    expect(result.current.busy).toBe(false);
  });

  it('input/resize pass through; unmount unsubscribes', async () => {
    const f = fake();
    const { result, unmount } = renderHook(() => useTerminalTabs(f.t));
    result.current.onInput('t1', 'ls');
    result.current.onResize('t1', 80, 24);
    expect(f.t.input).toHaveBeenCalledWith('t1', 'ls');
    expect(f.t.resize).toHaveBeenCalledWith('t1', 80, 24);
    unmount();
    expect(f.offs.data).toHaveBeenCalled();
    expect(f.offs.exit).toHaveBeenCalled();
  });
});
