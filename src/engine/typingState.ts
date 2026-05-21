import type { HighlightedChar } from './highlight';

export type CharStatus = 'untyped' | 'correct' | 'wrong';

export interface TypingState {
  chars: HighlightedChar[];
  status: CharStatus[];
  cursor: number;
  totalKeystrokes: number;
  correctKeystrokes: number;
  /** Mistake counts per char index, useful for a heatmap. */
  mistakes: number[];
  startedAt: number | null;
  finishedAt: number | null;
}

export function initialState(chars: HighlightedChar[]): TypingState {
  return {
    chars,
    status: chars.map(() => 'untyped'),
    cursor: 0,
    totalKeystrokes: 0,
    correctKeystrokes: 0,
    mistakes: chars.map(() => 0),
    startedAt: null,
    finishedAt: null,
  };
}

export type Action =
  | { type: 'type'; char: string; assist?: AssistResult }
  | { type: 'backspace' }
  | { type: 'reset' };

export interface AssistResult {
  /** Number of chars to auto-advance after the typed char is accepted. */
  autoAdvance: number;
}

export function reduce(state: TypingState, action: Action): TypingState {
  if (state.finishedAt !== null && action.type !== 'reset') return state;

  switch (action.type) {
    case 'reset':
      return initialState(state.chars);

    case 'backspace': {
      // If the cursor sits on a char marked 'wrong' (mismatched keystroke that
      // didn't advance the cursor), clear it without moving the cursor.
      if (state.cursor < state.chars.length && state.status[state.cursor] === 'wrong') {
        const status = state.status.slice();
        status[state.cursor] = 'untyped';
        return { ...state, status };
      }
      if (state.cursor === 0) return state;
      const idx = state.cursor - 1;
      const status = state.status.slice();
      status[idx] = 'untyped';
      return { ...state, status, cursor: idx };
    }

    case 'type': {
      const idx = state.cursor;
      if (idx >= state.chars.length) return state;
      const expected = state.chars[idx].char;
      const status = state.status.slice();
      const mistakes = state.mistakes.slice();
      const totalKeystrokes = state.totalKeystrokes + 1;
      const startedAt = state.startedAt ?? Date.now();

      if (action.char === expected) {
        status[idx] = 'correct';
        let cursor = idx + 1;

        // Auto-advance from IDE-assist (e.g. consume leading tabs, auto-skip).
        const auto = action.assist?.autoAdvance ?? 0;
        for (let i = 0; i < auto && cursor < state.chars.length; i++) {
          status[cursor] = 'correct';
          cursor += 1;
        }

        const finishedAt =
          cursor >= state.chars.length ? Date.now() : state.finishedAt;

        return {
          ...state,
          status,
          cursor,
          totalKeystrokes,
          correctKeystrokes: state.correctKeystrokes + 1,
          startedAt,
          finishedAt,
        };
      }

      status[idx] = 'wrong';
      mistakes[idx] += 1;
      return {
        ...state,
        status,
        mistakes,
        totalKeystrokes,
        startedAt,
      };
    }

    default:
      return state;
  }
}

export function isFinished(state: TypingState): boolean {
  return state.finishedAt !== null;
}
