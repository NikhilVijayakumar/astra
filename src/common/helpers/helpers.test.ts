import { describe, expect, it } from 'vitest';
import { stepState, rollUp } from './stepState';
import { diffFields } from './diffFields';

describe('stepState', () => {
  it.each([
    [0, 0, 'todo'], [5, 0, 'todo'], [0, 3, 'todo'], [1, 3, 'partial'], [3, 3, 'done'], [9, 3, 'done'], [-2, 3, 'todo'], [1, -3, 'todo'],
  ])('(%i,%i) -> %s', (d, t, e) => expect(stepState(d, t)).toBe(e));
});

describe('rollUp', () => {
  it('rolls up', () => {
    expect(rollUp(['done', 'done'])).toBe('done');
    expect(rollUp(['done', 'todo'])).toBe('partial');
    expect(rollUp(['partial'])).toBe('partial');
    expect(rollUp(['todo', 'todo'])).toBe('todo');
    expect(rollUp([])).toBe('todo');
  });
});

describe('diffFields', () => {
  it('all four changes, ordering, nested, undefined', () => {
    const rows = diffFields({ a: 'x', b: 'same', c: 'gone', d: undefined }, { a: 'y', b: 'same', e: { n: 1 }, d: 'now' });
    expect(rows.map((r) => [r.field, r.change])).toEqual([
      ['a', 'changed'], ['c', 'removed'], ['d', 'changed'], ['e', 'added'], ['b', 'same'],
    ]);
    expect(rows.find((r) => r.field === 'e')).toMatchObject({ before: '', after: '{\n "n": 1\n}' });
    expect(rows.find((r) => r.field === 'd')).toMatchObject({ before: '', after: 'now' });
  });
});
