import { describe, expect, test } from 'bun:test';
import { applyAssist } from './ideAssist';
import type { HighlightedChar, TokenKind } from './highlight';

function chars(s: string, kindOf: (i: number) => TokenKind = () => 'code'): HighlightedChar[] {
  let line = 0;
  let col = 0;
  return Array.from(s).map((c, i) => {
    const ch: HighlightedChar = {
      char: c,
      color: '#fff',
      kind: kindOf(i),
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

describe('ideAssist', () => {
  test('literal mode returns null', () => {
    const cs = chars('()');
    expect(applyAssist(cs, 0, '(', 'literal')).toBeNull();
  });

  test('opener auto-accepts matching closer', () => {
    const cs = chars('()');
    const res = applyAssist(cs, 0, '(', 'assist');
    expect(res).toEqual({ autoAdvance: 1 });
  });

  test('opener does NOT auto-accept when next char is not its closer', () => {
    const cs = chars('(x)');
    const res = applyAssist(cs, 0, '(', 'assist');
    // Next char is `x`, not `)`, so no auto-advance from pairing.
    expect(res?.autoAdvance ?? 0).toBe(0);
  });

  test('brace auto-pair', () => {
    const cs = chars('{}');
    expect(applyAssist(cs, 0, '{', 'assist')).toEqual({ autoAdvance: 1 });
  });

  test('bracket auto-pair', () => {
    const cs = chars('[]');
    expect(applyAssist(cs, 0, '[', 'assist')).toEqual({ autoAdvance: 1 });
  });

  test('double-quote auto-pair outside string', () => {
    // We're typing the opening quote — Shiki tags the opener as 'string' which
    // matches the special-case for self-closing pairs.
    const cs = chars('""', () => 'string');
    expect(applyAssist(cs, 0, '"', 'assist')).toEqual({ autoAdvance: 1 });
  });

  test('quote NOT auto-paired inside an existing string body', () => {
    // Sequence: "a'b" — cursor is on the single-quote in the middle, which
    // sits inside a string token. notIn: ['string'] should suppress pairing.
    const cs = chars(`a'b`, () => 'string');
    const res = applyAssist(cs, 1, "'", 'assist');
    // The next expected char is 'b', not "'", so there's no pairing to do
    // regardless — but the rule must also not invent one.
    expect(res?.autoAdvance ?? 0).toBe(0);
  });

  test("typed char that doesn't match expected returns null", () => {
    const cs = chars('(x)');
    expect(applyAssist(cs, 0, 'x', 'assist')).toBeNull();
  });

  test('typing { followed by \\n auto-consumes the \\n and indent', () => {
    const cs = chars('{\n\t\tx');
    // Cursor 0 (`{`). The snippet has `{\n<indent>` baked in — typing `{`
    // consumes the `\n` and the following two tabs (3 chars total).
    const res = applyAssist(cs, 0, '{', 'assist');
    expect(res).not.toBeNull();
    expect(res?.autoAdvance).toBe(3);
  });

  test('typing Enter consumes leading tabs of next line', () => {
    const cs = chars('\n\t\tx');
    const res = applyAssist(cs, 0, '\n', 'assist');
    expect(res).not.toBeNull();
    expect(res?.autoAdvance).toBe(2);
  });

  test('trailing whitespace before \\n is auto-consumed', () => {
    const cs = chars('a  \nb');
    // Cursor 0 (`a`). After typing `a`, the next chars are two spaces + `\n`.
    // Rule 4 eats the spaces.
    const res = applyAssist(cs, 0, 'a', 'assist');
    expect(res).not.toBeNull();
    expect(res?.autoAdvance).toBe(2);
  });
});
