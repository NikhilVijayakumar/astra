import { describe, expect, it, vi } from 'vitest';
import { createIpcRepository } from './createIpcRepository';
import type { IpcService } from './IpcService';

describe('createIpcRepository', () => {
  it('prefixes channels, passes args, uses injected transport', async () => {
    const invoke = vi.fn(async () => 'resp');
    const repo = createIpcRepository('cast', { faces: ['faces'], add: ['face-add'], bare: 'x' }, { invoke } as unknown as IpcService);
    await repo.faces();
    await repo.add({ n: 1 }, 2);
    await repo.bare();
    expect(invoke).toHaveBeenNthCalledWith(1, 'cast:faces');
    expect(invoke).toHaveBeenNthCalledWith(2, 'cast:face-add', { n: 1 }, 2);
    expect(invoke).toHaveBeenNthCalledWith(3, 'cast:x');
  });
});
