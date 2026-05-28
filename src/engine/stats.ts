import type { TypingState } from './typingState';

export interface RunStats {
  wpm: number;
  accuracy: number;
  elapsedMs: number;
  correctKeystrokes: number;
  totalKeystrokes: number;
  mistakes: number;
}

/** Standard WPM: 5 chars = 1 word, computed off correct keystrokes. */
export function computeStats(state: TypingState, now: number = Date.now()): RunStats {
  const endTime = state.finishedAt ?? now;
  const start = state.startedAt ?? endTime;
  // Exclude paused time. The open pause (`pausedAt`) grows in lock-step with
  // `now`, so the clock stays frozen while out of focus.
  const openPause =
    state.pausedAt !== null ? Math.max(0, endTime - state.pausedAt) : 0;
  const elapsedMs = Math.max(0, endTime - start - state.pausedMs - openPause);
  const minutes = elapsedMs / 60000;
  const wpm =
    minutes > 0 ? state.correctKeystrokes / 5 / minutes : 0;
  const accuracy =
    state.totalKeystrokes > 0
      ? state.correctKeystrokes / state.totalKeystrokes
      : 1;
  const mistakes = state.mistakes.reduce((a, b) => a + b, 0);
  return {
    wpm: Math.round(wpm),
    accuracy: Math.round(accuracy * 1000) / 1000,
    elapsedMs,
    correctKeystrokes: state.correctKeystrokes,
    totalKeystrokes: state.totalKeystrokes,
    mistakes,
  };
}
