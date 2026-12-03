// src/common/repo/createIpcRepository.ts
import { IpcService } from './IpcService';
import type { ServerResponse } from './ServerResponse';

type Methods = Record<string, string | [string]>;
type Repo<M extends Methods> = {
  [K in keyof M]: <T = unknown>(...args: unknown[]) => Promise<ServerResponse<T>>;
};

let shared: IpcService | undefined;

/**
 * `createIpcRepository('cast', { faces: ['faces'], add: ['face-add'] })` ->
 * `repo.faces()` calls `invoke('cast:faces')`. Pass `ipc` to inject a transport (tests).
 * A bare string value is the same as the one-element tuple.
 */
// ponytail: only the channel-map form; add a function-map form when an app needs custom arg shaping
export function createIpcRepository<M extends Methods>(prefix: string, methods: M, ipc?: IpcService): Repo<M> {
  const out = {} as Repo<M>;
  for (const name of Object.keys(methods) as Array<keyof M>) {
    const channel = Array.isArray(methods[name]) ? methods[name][0] : (methods[name] as string);
    out[name] = (<T,>(...args: unknown[]) =>
      (ipc ?? (shared ??= new IpcService())).invoke<T>(`${prefix}:${channel}`, ...args)) as Repo<M>[keyof M];
  }
  return out;
}
