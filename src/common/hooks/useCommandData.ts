// src/common/hooks/useCommandData.ts
import { useCallback, useEffect, useRef, useState } from 'react';
import { useDataState } from './useDataState';
import { StateType } from '../state/AppState';
import { toViewState } from '../state/ViewState';
import type { ViewState } from '../state/ViewState';
import type { ServerResponse } from '../repo/ServerResponse';

/**
 * Load `fn(params)` on mount and whenever `fn` identity or JSON of `params` changes.
 * `fn` must be referentially stable (module-level or useCallback): a new identity
 * each render reloads each render. `fn === null` means idle. `reload()` forces a refetch. Stale and post-unmount
 * responses are dropped by `useDataState`.
 */
export function useCommandData<T, P = void>(
  fn: ((params: P) => Promise<ServerResponse<T>>) | null,
  params?: P
) {
  const [appState, execute, setAppState] = useDataState<T>();
  const [nonce, setNonce] = useState(0);
  const paramsRef = useRef(params);
  paramsRef.current = params;
  const key = JSON.stringify(params ?? null);

  useEffect(() => {
    if (fn) void execute(() => fn(paramsRef.current as P));
    else setAppState((prev) => (prev.state === StateType.INIT ? prev : { ...prev, state: StateType.INIT, data: null, isError: false, isSuccess: false, statusMessage: '' }));
    // execute is recreated each render; fn/key/nonce are the real triggers
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fn, key, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return [toViewState(appState) as ViewState<T>, reload] as const;
}
