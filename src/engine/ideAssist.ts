import goConfig from '../data/go-language-configuration.json';
import type { HighlightedChar } from './highlight';

export type AssistMode = 'literal' | 'assist';

interface AutoClosingPair {
  open: string;
  close: string;
  notIn?: string[];
}

const PAIRS: AutoClosingPair[] = goConfig.autoClosingPairs;
const OPEN_TO_PAIR = new Map(PAIRS.map((p) => [p.open, p]));
const CLOSERS = new Set(PAIRS.map((p) => p.close));

/**
 * Decide how a keystroke should affect the cursor.
 *
 * Returns `null` if the key should NOT be auto-accepted — the caller types it
 * literally (which may match or mismatch the expected char).
 *
 * Returns `{ autoAdvance }` if the keystroke is accepted as the expected char
 * AND we should skip `autoAdvance` additional chars after it (auto-pair close,
 * trailing whitespace, leading indent on a new line, etc.).
 */
export function applyAssist(
  chars: HighlightedChar[],
  cursor: number,
  typed: string,
  mode: AssistMode,
): { autoAdvance: number } | null {
  if (mode === 'literal') return null;
  if (cursor >= chars.length) return null;

  const expected = chars[cursor];
  if (typed !== expected.char) return null;

  let autoAdvance = 0;
  let pos = cursor + 1;

  // === Rule 1: auto-skip-close ===
  // If the user just typed a closer and the *next* expected char is the same
  // closer, VSCode silently skips it. We model this as autoAdvance=1.
  // (We don't implement this fully here because in our model the *expected*
  // sequence already contains the closer — instead we keep the literal type
  // and let pairing handle the closer below.)

  // === Rule 2: auto-pair opener ===
  // If we typed an opener AND the very next expected char is its matching
  // closer, consume the closer too. Respect `notIn` for quote-like pairs by
  // checking the token kind at the cursor position.
  const pair = OPEN_TO_PAIR.get(typed);
  if (pair && pos < chars.length && chars[pos].char === pair.close) {
    const notIn = pair.notIn ?? [];
    const okHere =
      notIn.length === 0 ||
      (expected.kind !== 'string' && expected.kind !== 'comment') ||
      // For quote openers themselves the cursor is *on* the opening quote,
      // which Shiki tags as 'string' — so allow the pair if we're starting
      // a string literal (the closer is also tagged 'string' but typed by us).
      pair.close === pair.open;
    if (okHere) {
      autoAdvance += 1;
      pos += 1;
    }
  }

  // === Rule 3: auto-indent after Enter ===
  // If the user just typed `\n` (Enter), VSCode auto-indents the next line.
  // We consume the immediately-following run of `\t` characters so the user
  // doesn't have to type the indent.
  // We also support `{` followed by `\n`: VSCode pairs+breaks, but in our
  // model the snippet already has `{\n<indent>` baked in, so typing `{` lets
  // us consume the `\n` and the indent together.
  if (typed === '\n') {
    while (pos < chars.length && chars[pos].char === '\t') {
      autoAdvance += 1;
      pos += 1;
    }
  } else if (typed === '{' && pos < chars.length && chars[pos].char === '\n') {
    autoAdvance += 1;
    pos += 1;
    while (pos < chars.length && chars[pos].char === '\t') {
      autoAdvance += 1;
      pos += 1;
    }
  }

  // === Rule 4: trailing whitespace before \n ===
  // If we're about to land on trailing spaces/tabs before a newline, eat them.
  if (pos < chars.length) {
    let scan = pos;
    let onlyWs = true;
    while (scan < chars.length && chars[scan].char !== '\n') {
      if (chars[scan].char !== ' ' && chars[scan].char !== '\t') {
        onlyWs = false;
        break;
      }
      scan += 1;
    }
    if (onlyWs && scan > pos && scan < chars.length) {
      autoAdvance += scan - pos;
      pos = scan;
    }
  }

  return { autoAdvance };
}

/** Whether a character is a closer in the Go pair config (used for tests). */
export function isCloser(ch: string): boolean {
  return CLOSERS.has(ch);
}
