import { renderHook, act, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useCrudResource } from './useCrudResource';
import type { CrudRepo, CrudOptions } from './useCrudResource';

interface Row { id: number; name: string }
const msgs = { created: 'c', updated: 'u', deleted: 'd', createFailed: 'cf', updateFailed: 'uf', deleteFailed: 'df' };
const opts = (over: Partial<CrudOptions<Row>> = {}): CrudOptions<Row> => ({
  keyField: 'id', emptyValues: { name: '' }, toValues: (r) => ({ name: r.name }), messages: msgs, ...over,
});
const fakeRepo = (over: Partial<CrudRepo<Row>> = {}): CrudRepo<Row> => ({
  list: vi.fn(async () => [{ id: 1, name: 'a' }]),
  create: vi.fn(async () => ({})), update: vi.fn(async () => ({})), remove: vi.fn(async () => ({})), ...over,
});
const setup = async (repo = fakeRepo(), o = opts()) => {
  const h = renderHook(() => useCrudResource(repo, o));
  await waitFor(() => expect(h.result.current.rows).toHaveLength(1));
  return { ...h, repo };
};

describe('useCrudResource', () => {
  it('add happy path', async () => {
    const { result, repo } = await setup();
    act(() => result.current.onAdd());
    expect(result.current.dialogOpen).toBe(true);
    expect(result.current.editing).toBe(false);
    act(() => result.current.onFieldChange('name', 'x'));
    await act(() => result.current.onSave());
    expect(repo.create).toHaveBeenCalledWith({ name: 'x' });
    expect(result.current.dialogOpen).toBe(false);
    expect(result.current.snack).toMatchObject({ open: true, message: 'c', severity: 'success' });
    expect(repo.list).toHaveBeenCalledTimes(2);
  });

  it('validation blocks save; field change clears that error', async () => {
    const { result, repo } = await setup(fakeRepo(), opts({ validate: (v) => (v.name ? {} : { name: 'req' }) }));
    act(() => result.current.onAdd());
    await act(() => result.current.onSave());
    expect(result.current.errors).toEqual({ name: 'req' });
    expect(result.current.dialogOpen).toBe(true);
    expect(repo.create).not.toHaveBeenCalled();
    act(() => result.current.onFieldChange('name', 'z'));
    expect(result.current.errors).toEqual({});
  });

  it('edit uses row key', async () => {
    const { result, repo } = await setup();
    act(() => result.current.onEdit({ id: 1, name: 'a' }));
    expect(result.current.editing).toBe(true);
    expect(result.current.values).toEqual({ name: 'a' });
    await act(() => result.current.onSave());
    expect(repo.update).toHaveBeenCalledWith(1, { name: 'a' });
    expect(result.current.snack.message).toBe('u');
  });

  it('save failure keeps dialog and shows error', async () => {
    const { result } = await setup(fakeRepo({ create: vi.fn().mockRejectedValue(new Error('boom')) }));
    act(() => result.current.onAdd());
    await act(() => result.current.onSave());
    expect(result.current.dialogOpen).toBe(true);
    expect(result.current.saveError).toBe('boom');
    expect(result.current.snack).toMatchObject({ message: 'cf', severity: 'error' });
    expect(result.current.saving).toBe(false);
  });

  it('server field errors map into errors, no saveError', async () => {
    const err = Object.assign(new Error('x'), { details: { fields: { name: 'dup' } } });
    const { result } = await setup(fakeRepo({ create: vi.fn().mockRejectedValue(err) }));
    act(() => result.current.onAdd());
    await act(() => result.current.onSave());
    expect(result.current.errors).toEqual({ name: 'dup' });
    expect(result.current.saveError).toBeUndefined();
  });

  it('delete confirm success and failure', async () => {
    const { result, repo } = await setup();
    act(() => result.current.onDelete({ id: 1, name: 'a' }));
    await act(() => result.current.onConfirmDelete());
    expect(repo.remove).toHaveBeenCalledWith(1);
    expect(result.current.deleteTarget).toBeNull();
    expect(result.current.snack.message).toBe('d');

    const bad = await setup(fakeRepo({ remove: vi.fn().mockRejectedValue(new Error('no')) }));
    act(() => bad.result.current.onDelete({ id: 1, name: 'a' }));
    await act(() => bad.result.current.onConfirmDelete());
    expect(bad.result.current.deleteTarget).toBeNull();
    expect(bad.result.current.snack).toMatchObject({ message: 'df', severity: 'error' });
  });

  it('reloads on event and unsubscribes on unmount', async () => {
    let fire = () => {};
    const unsub = vi.fn();
    const sub = (cb: () => void) => { fire = cb; return unsub; };
    const repo = fakeRepo();
    const { unmount } = await setup(repo, opts({ reloadOn: [sub] }));
    await act(async () => fire());
    await waitFor(() => expect(repo.list).toHaveBeenCalledTimes(2));
    unmount();
    expect(unsub).toHaveBeenCalled();
  });

  it('drops stale list responses', async () => {
    let r1!: (v: Row[]) => void;
    const list = vi.fn()
      .mockImplementationOnce(() => new Promise<Row[]>((r) => { r1 = r; }))
      .mockResolvedValueOnce([{ id: 2, name: 'new' }]);
    const { result } = renderHook(() => useCrudResource(fakeRepo({ list }), opts()));
    await act(() => result.current.reload());
    await waitFor(() => expect(result.current.rows[0]?.id).toBe(2));
    await act(async () => { r1([{ id: 1, name: 'old' }]); });
    expect(result.current.rows[0].id).toBe(2);
  });

  it('no state update after unmount', async () => {
    let res!: (v: Row[]) => void;
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const repo = fakeRepo({ list: () => new Promise<Row[]>((r) => { res = r; }) });
    const { unmount } = renderHook(() => useCrudResource(repo, opts()));
    unmount();
    await act(async () => { res([]); });
    expect(err).not.toHaveBeenCalled();
    err.mockRestore();
  });
});
