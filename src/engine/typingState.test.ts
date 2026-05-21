import { describe, expect, test } from 'bun:test';
import { initialState, reduce } from './typingState';
import type { HighlightedChar } from './highlight';

function toChars(s: string): HighlightedChar[] {
  let line = 0;
  let col = 0;
  return Array.from(s).map((c) => {
    const ch: HighlightedChar = {
      char: c,
      color: '#fff',
      kind: 'code',
      line,
      col,
    };
    if (c === '\n') {
      line += 1;
      col = 0;
    } else {
      col += 1;
    }
    return ch;
  });
}

describe('typingState', () => {
  test('correct keystroke advances cursor and marks correct', () => {
    let s = initialState(toChars('hi'));
    s = reduce(s, { type: 'type', char: 'h' });
    expect(s.cursor).toBe(1);
    expect(s.status[0]).toBe('correct');
    expect(s.correctKeystrokes).toBe(1);
    expect(s.totalKeystrokes).toBe(1);
  });

  test('wrong keystroke does not advance', () => {
    let s = initialState(toChars('hi'));
    s = reduce(s, { type: 'type', char: 'x' });
    expect(s.cursor).toBe(0);
    expect(s.status[0]).toBe('wrong');
    expect(s.correctKeystrokes).toBe(0);
    expect(s.totalKeystrokes).toBe(1);
    expect(s.mistakes[0]).toBe(1);
  });

  test('backspace from wrong state clears it', () => {
    let s = initialState(toChars('hi'));
    s = reduce(s, { type: 'type', char: 'x' });
    expect(s.status[0]).toBe('wrong');
    s = reduce(s, { type: 'backspace' });
    expect(s.status[0]).toBe('untyped');
    expect(s.cursor).toBe(0);
  });

  test('backspace after correct walks back one', () => {
    let s = initialState(toChars('hi'));
    s = reduce(s, { type: 'type', char: 'h' });
    expect(s.cursor).toBe(1);
    s = reduce(s, { type: 'backspace' });
    expect(s.cursor).toBe(0);
    expect(s.status[0]).toBe('untyped');
  });

  test('finishing the snippet sets finishedAt', () => {
    let s = initialState(toChars('ab'));
    s = reduce(s, { type: 'type', char: 'a' });
    s = reduce(s, { type: 'type', char: 'b' });
    expect(s.cursor).toBe(2);
    expect(s.finishedAt).not.toBeNull();
  });

  test('autoAdvance from assist skips additional chars', () => {
    let s = initialState(toChars('a)'));
    s = reduce(s, { type: 'type', char: 'a', assist: { autoAdvance: 1 } });
    expect(s.cursor).toBe(2);
    expect(s.status[0]).toBe('correct');
    expect(s.status[1]).toBe('correct');
  });

  test('reset returns to initial', () => {
    let s = initialState(toChars('hi'));
    s = reduce(s, { type: 'type', char: 'h' });
    s = reduce(s, { type: 'reset' });
    expect(s.cursor).toBe(0);
    expect(s.totalKeystrokes).toBe(0);
    expect(s.status[0]).toBe('untyped');
  });
});
