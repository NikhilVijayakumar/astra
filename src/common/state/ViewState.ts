// src/common/state/ViewState.ts
// Plain view shapes, declared locally on purpose (audit/DECISIONS.md D9): no import from any UI library.
import { StateType } from './AppState';
import type { AppState } from './AppState';

export type ViewStatus = 'idle' | 'loading' | 'error' | 'ready';
export interface ViewError { code?: string; message: string }
export interface ViewState<T> { status: ViewStatus; data?: T | null; error?: ViewError | null }
export interface Snack { open: boolean; message: string; severity?: 'success' | 'info' | 'warning' | 'error' }

const ELECTRON_PREFIX = /^Error invoking remote method '[^']*':\s*(?:Error:\s*)?/;
const CODE_PATTERN = /^([a-z][a-z0-9_]*):\s*([\s\S]*)$/;

/**
 * Split an error text into `{ code?, message }`.
 * Accepts the Electron-wrapped form (`Error invoking remote method 'x': Error: code: msg`),
 * a bare `code: msg`, or plain text. Codes are app-defined, so any lowercase snake_case
 * token before the first colon counts. No code found => `code` is undefined (never 'unknown').
 * An object `{code, message}` (already split) passes through.
 */
export function parseError(input: string | { code?: string; message: string }): ViewError {
  if (typeof input !== 'string') return { code: input.code, message: input.message };
  const text = input.replace(ELECTRON_PREFIX, '');
  const m = CODE_PATTERN.exec(text);
  return m ? { code: m[1], message: m[2] } : { code: undefined, message: text };
}

// A structured code from the transport wins; string parsing is the fallback.
const withCode = (e: ViewError, code?: string): ViewError => (code ? { code, message: e.message } : e);

/** Map an AppState to the plain view shape. Data is kept while loading. */
export function toViewState<T>(state: AppState<T>): ViewState<T> {
  if (state.state === StateType.INIT) return { status: 'idle', data: state.data };
  if (state.state === StateType.LOADING) return { status: 'loading', data: state.data };
  if (state.isError) return { status: 'error', data: null, error: withCode(parseError(state.statusMessage), state.errorCode) };
  return { status: 'ready', data: state.data };
}
