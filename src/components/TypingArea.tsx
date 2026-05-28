import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react';
import type { HighlightedChar } from '../engine/highlight';
import {
  initialState,
  reduce,
  type TypingState,
} from '../engine/typingState';
import { applyAssist, type AssistMode } from '../engine/ideAssist';
import { computeStats, type RunStats } from '../engine/stats';

export interface ProgressUpdate {
  stats: RunStats;
  nextChar: string | null;
  cursor: number;
  total: number;
}

interface Props {
  chars: HighlightedChar[];
  mode: AssistMode;
  snippetKey: string;
  onComplete?: (stats: RunStats) => void;
  onProgress?: (update: ProgressUpdate) => void;
  showWhitespaceMarkers: boolean;
}

function reducer(state: TypingState, action: Parameters<typeof reduce>[1]) {
  return reduce(state, action);
}

function nextCharOf(state: TypingState): string | null {
  if (state.cursor >= state.chars.length) return null;
  return state.chars[state.cursor].char;
}

export function TypingArea({
  chars,
  mode,
  snippetKey,
  onComplete,
  onProgress,
  showWhitespaceMarkers,
}: Props) {
  const [state, dispatch] = useReducer(reducer, chars, initialState);

  // Reset when the snippet (or its char array) changes.
  useEffect(() => {
    dispatch({ type: 'reset' });
  }, [snippetKey]);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [focused, setFocused] = useState(false);

  // Keep a ref to the latest state so the tick interval doesn't need to be
  // torn down on every keystroke.
  const stateRef = useRef(state);
  const progressRef = useRef(onProgress);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    progressRef.current = onProgress;
  }, [onProgress]);

  // Push progress on every state change.
  useEffect(() => {
    progressRef.current?.({
      stats: computeStats(state),
      nextChar: nextCharOf(state),
      cursor: state.cursor,
      total: state.chars.length,
    });
  }, [state]);

  // Freeze the timer while out of focus: pause on blur, resume on focus.
  useEffect(() => {
    dispatch({ type: focused ? 'resume' : 'pause' });
  }, [focused]);

  // Tick while a run is active AND focused, so elapsed time / WPM keep moving
  // between keystrokes. While blurred the clock is frozen, so don't tick.
  useEffect(() => {
    if (state.startedAt === null || state.finishedAt !== null || !focused) return;
    const id = window.setInterval(() => {
      const s = stateRef.current;
      progressRef.current?.({
        stats: computeStats(s),
        nextChar: nextCharOf(s),
        cursor: s.cursor,
        total: s.chars.length,
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [state.startedAt, state.finishedAt, focused]);

  // Fire onComplete exactly once per run.
  const completedRef = useRef(false);
  useEffect(() => {
    if (state.finishedAt !== null && !completedRef.current) {
      completedRef.current = true;
      onComplete?.(computeStats(state));
    }
    if (state.finishedAt === null) completedRef.current = false;
  }, [state, onComplete]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'Backspace') {
        e.preventDefault();
        dispatch({ type: 'backspace' });
        return;
      }

      let typed: string | null = null;
      if (e.key === 'Enter') typed = '\n';
      else if (e.key === 'Tab') typed = '\t';
      else if (e.key.length === 1) typed = e.key;

      if (typed === null) return;
      e.preventDefault();

      const assist = applyAssist(chars, state.cursor, typed, mode);
      dispatch({
        type: 'type',
        char: typed,
        assist: assist ?? undefined,
      });
    },
    [chars, mode, state.cursor],
  );

  const handleFocus = useCallback(() => {
    setFocused(true);
    inputRef.current?.focus();
  }, []);
  const handleBlur = useCallback(() => setFocused(false), []);

  const charRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [caretStyle, setCaretStyle] = useState<React.CSSProperties>({
    display: 'none',
  });
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const el = charRefs.current[state.cursor];
    if (!el) {
      setCaretStyle({ display: 'none' });
      return;
    }
    const elRect = el.getBoundingClientRect();
    const rootRect = root.getBoundingClientRect();
    setCaretStyle({
      left: `${elRect.left - rootRect.left}px`,
      top: `${elRect.top - rootRect.top}px`,
      height: `${elRect.height}px`,
    });
    // Keep the current line in view as the caret moves down a long snippet,
    // and lead-scroll so ~2 lines past the caret stay visible (read-ahead).
    const scroller = root.closest<HTMLElement>('.cyber-scroll');
    if (scroller) {
      const scRect = scroller.getBoundingClientRect();
      const margin = elRect.height * 2; // ≈ two lines of read-ahead
      const belowBottom = elRect.bottom + margin - scRect.bottom;
      const aboveTop = elRect.top - margin - scRect.top;
      if (belowBottom > 0) scroller.scrollTop += belowBottom;
      else if (aboveTop < 0) scroller.scrollTop += aboveTop;
    }
  }, [state.cursor, chars]);

  return (
    <div
      ref={rootRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={() => inputRef.current?.focus()}
      className="typing-snippet"
      role="textbox"
      aria-label="Go typing tutor"
    >
      <input
        ref={inputRef}
        className="typing-input"
        autoFocus
        aria-hidden
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={() => {
          /* keystrokes handled via keydown on the root */
        }}
      />

      {chars.map((ch, i) => {
        const status = state.status[i];
        return (
          <span
            key={i}
            ref={(el) => {
              charRefs.current[i] = el;
            }}
            className={`tok state-${status}`}
            style={{ color: ch.color }}
          >
            {renderChar(ch.char, showWhitespaceMarkers)}
          </span>
        );
      })}

      <span className="caret" style={caretStyle} aria-hidden />

      {!focused && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(7, 9, 14, 0.45)',
            backdropFilter: 'blur(5px)',
            borderRadius: 12,
            pointerEvents: 'none',
            zIndex: 10,
            transition: 'all 0.3s ease',
          }}
        >
          <span 
            className="cyber-card"
            style={{ 
              color: 'var(--accent)', 
              fontSize: 14, 
              fontWeight: 600,
              padding: '0.6rem 1.2rem',
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              background: 'rgba(7, 9, 14, 0.85)',
              border: '1px solid rgba(0, 245, 212, 0.3)',
              boxShadow: '0 4px 20px rgba(0, 245, 212, 0.15)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', animation: 'blink-glow 1.1s infinite' }} />
            {state.startedAt !== null && state.finishedAt === null
              ? 'Paused — click to resume'
              : 'Click or press any key to start typing'}
          </span>
        </div>
      )}
    </div>
  );
}

function renderChar(ch: string, showWs: boolean): React.ReactNode {
  if (ch === '\n') {
    return (
      <>
        {showWs && <span className="ws-marker">↵</span>}
        {'\n'}
      </>
    );
  }
  if (ch === '\t') {
    return (
      <>
        {showWs && <span className="ws-marker">→</span>}
        {'\t'}
      </>
    );
  }
  return ch;
}
