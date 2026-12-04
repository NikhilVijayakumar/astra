import { describe, expect, it } from 'vitest';
import { parseError, toViewState } from './ViewState';
import { StateType, StateCode } from './AppState';
import type { AppState } from './AppState';
import { HttpStatusCode } from './HttpStatusCode';

const base: AppState<number> = { state: StateType.INIT, isError: false, isSuccess: false, status: StateCode.IDLE, statusMessage: '', data: null };

describe('parseError', () => {
  it.each([
    ["Error invoking remote method 'x': Error: not_found: no such row", 'not_found', 'no such row'],
    ['bad_input: name required', 'bad_input', 'name required'],
    ['something broke', undefined, 'something broke'],
    ['', undefined, ''],
    ['e_1: line1\nline2', 'e_1', 'line1\nline2'],
  ])('%s', (input, code, message) => {
    expect(parseError(input)).toEqual({ code, message });
  });
  it('passes objects through', () => {
    expect(parseError({ code: 'x', message: 'y' })).toEqual({ code: 'x', message: 'y' });
  });
});

describe('toViewState', () => {
  it('idle', () => expect(toViewState(base).status).toBe('idle'));
  it('loading keeps data', () => {
    expect(toViewState({ ...base, state: StateType.LOADING, data: 5 })).toEqual({ status: 'loading', data: 5 });
  });
  it('error', () => {
    const v = toViewState({ ...base, state: StateType.COMPLETED, isError: true, status: HttpStatusCode.NOT_FOUND, statusMessage: 'nf: gone', data: 5 });
    expect(v).toEqual({ status: 'error', data: null, error: { code: 'nf', message: 'gone' } });
  });
  it('error without code keeps message', () => {
    const v = toViewState({ ...base, state: StateType.COMPLETED, isError: true, statusMessage: 'Boom' });
    expect(v.error).toEqual({ code: undefined, message: 'Boom' });
  });
  it('ready', () => {
    expect(toViewState({ ...base, state: StateType.COMPLETED, isSuccess: true, data: 7 })).toEqual({ status: 'ready', data: 7 });
  });
});

describe('toViewState errorCode (B1)', () => {
  it('prefers structured errorCode over parsed text', () => {
    const v = toViewState({ ...base, state: StateType.COMPLETED, isError: true, statusMessage: 'plain text', errorCode: 'conflict' });
    expect(v.error).toEqual({ code: 'conflict', message: 'plain text' });
  });
});
