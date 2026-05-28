import { useCallback, useEffect, useMemo, useState } from 'react';
import { TypingArea, type ProgressUpdate } from './components/TypingArea';
import { StatsBar } from './components/StatsBar';
import { ResultsModal } from './components/ResultsModal';
import { SnippetPicker } from './components/SnippetPicker';
import { Keyboard } from './components/Keyboard';
import { HelpModal } from './components/HelpModal';
import {
  tokenizeSnippet,
  type HighlightedChar,
} from './engine/highlight';
import type { AssistMode } from './engine/ideAssist';
import { type RunStats } from './engine/stats';
import { bestForSnippet, saveRun, type StoredRun } from './storage/localStats';
import {
  loadIndex,
  loadSnippet,
  type Snippet,
  type SnippetIndexEntry,
} from './snippets';

const EMPTY_STATS: RunStats = {
  wpm: 0,
  accuracy: 1,
  elapsedMs: 0,
  correctKeystrokes: 0,
  totalKeystrokes: 0,
  mistakes: 0,
};

export default function App() {
  const [index, setIndex] = useState<SnippetIndexEntry[]>([]);
  const [snippet, setSnippet] = useState<Snippet | null>(null);
  const [chars, setChars] = useState<HighlightedChar[] | null>(null);
  const [mode, setMode] = useState<AssistMode>('assist');
  const [showWs, setShowWs] = useState(true);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [progress, setProgress] = useState<ProgressUpdate>({
    stats: EMPTY_STATS,
    nextChar: null,
    cursor: 0,
    total: 0,
  });
  const [lastRun, setLastRun] = useState<RunStats | null>(null);
  const [best, setBest] = useState<StoredRun | null>(null);
  const [showResults, setShowResults] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingSnippet, setLoadingSnippet] = useState(false);

  const pickSnippet = useCallback(async (entry: SnippetIndexEntry) => {
    setLoadingSnippet(true);
    setError(null);
    setShowResults(false);
    setLastRun(null);
    setProgress({ stats: EMPTY_STATS, nextChar: null, cursor: 0, total: 0 });
    try {
      const full = await loadSnippet(entry);
      setSnippet(full);
      const tokens = await tokenizeSnippet(full.code);
      setChars(tokens);
      setBest(bestForSnippet(full.id));
      setProgress({
        stats: EMPTY_STATS,
        nextChar: tokens[0]?.char ?? null,
        cursor: 0,
        total: tokens.length,
      });
    } catch (e) {
      setError(String(e));
    } finally {
      setLoadingSnippet(false);
    }
  }, []);

  useEffect(() => {
    loadIndex()
      .then((entries) => {
        setIndex(entries);
        if (entries.length > 0) void pickSnippet(entries[0]);
      })
      .catch((e) => setError(String(e)));
  }, [pickSnippet]);

  const handleComplete = useCallback(
    (stats: RunStats) => {
      if (!snippet) return;
      saveRun(snippet.id, stats);
      setLastRun(stats);
      setBest(bestForSnippet(snippet.id));
      setShowResults(true);
    },
    [snippet],
  );

  const handleRetry = useCallback(() => {
    if (!snippet) return;
    setShowResults(false);
    setLastRun(null);
    setProgress({
      stats: EMPTY_STATS,
      nextChar: chars?.[0]?.char ?? null,
      cursor: 0,
      total: chars?.length ?? 0,
    });
    setChars((c) => (c ? [...c] : c));
  }, [snippet, chars]);

  const handleNext = useCallback(() => {
    if (!snippet || index.length === 0) return;
    const idx = index.findIndex((e) => e.id === snippet.id);
    const next = index[(idx + 1) % index.length];
    void pickSnippet(next);
  }, [snippet, index, pickSnippet]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (showResults) {
        if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          handleRetry();
        } else if (e.key === 'n' || e.key === 'N') {
          e.preventDefault();
          handleNext();
        }
      }
      if (!showHelp && e.key === '?') {
        // Don't intercept if the user is currently typing in the snippet —
        // shift+/ inside a snippet should still be treated as input. We only
        // open Help when the focus is outside the typing area.
        const tag = (document.activeElement?.tagName ?? '').toLowerCase();
        const inTyping = document.activeElement?.classList.contains('typing-input');
        if (tag !== 'input' && tag !== 'textarea' && !inTyping) {
          e.preventDefault();
          setShowHelp(true);
        }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showResults, handleRetry, handleNext, showHelp]);

  const snippetKey = useMemo(
    () => (snippet ? `${snippet.id}:${chars?.length ?? 0}` : 'none'),
    [snippet, chars],
  );

  const displayStats = progress.stats;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: '1.5rem',
        gap: '1.5rem',
        maxWidth: 1280,
        margin: '0 auto',
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          borderBottom: '1px solid var(--border)',
          paddingBottom: '1rem',
        }}
      >
        <div>
          <h1
            style={{
              margin: 0,
              fontSize: 26,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              color: 'var(--accent)',
              background: 'linear-gradient(90deg, var(--accent) 0%, var(--accent-purple) 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            Go Typing Tutor
          </h1>
          <p
            style={{
              margin: '2px 0 0 0',
              fontSize: 13,
              color: 'var(--fg-dim)',
              letterSpacing: '0.01em',
            }}
          >
            Practice typing real Go code with VSCode-style assist
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            className="btn"
            onClick={() => setMode((m) => (m === 'assist' ? 'literal' : 'assist'))}
            title="Toggle IDE assist (auto-pair, auto-indent)"
          >
            Mode: <span style={{ color: mode === 'assist' ? 'var(--accent)' : 'inherit', fontWeight: 600 }}>{mode === 'assist' ? 'IDE-assist' : 'Literal'}</span>
          </button>
          <button
            className="btn"
            onClick={() => setShowWs((s) => !s)}
            title="Toggle whitespace markers"
          >
            Whitespace: <span style={{ color: showWs ? 'var(--accent)' : 'inherit', fontWeight: 600 }}>{showWs ? 'on' : 'off'}</span>
          </button>
          <button
            className="btn"
            onClick={() => setShowKeyboard((s) => !s)}
            title="Toggle on-screen keyboard"
          >
            Keyboard: <span style={{ color: showKeyboard ? 'var(--accent)' : 'inherit', fontWeight: 600 }}>{showKeyboard ? 'on' : 'off'}</span>
          </button>
          <button className="btn" onClick={handleRetry} title="Restart snippet">
            Retry
          </button>
          <button className="btn btn-primary" onClick={handleNext} title="Next snippet">
            Next →
          </button>
          <button
            className="btn"
            onClick={() => setShowHelp(true)}
            title="Touch-typing help"
            aria-label="Open touch-typing help"
            style={{ fontWeight: 700 }}
          >
            ?
          </button>
        </div>
      </header>

      <div style={{ display: 'flex', gap: 20, flex: 1, minHeight: 0 }}>
        <SnippetPicker
          index={index}
          selectedId={snippet?.id ?? null}
          onPick={(id) => {
            const entry = index.find((e) => e.id === id);
            if (entry) void pickSnippet(entry);
          }}
        />

        <main
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            minWidth: 0,
          }}
        >
          {snippet && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.01em', color: 'var(--fg)' }}>
                  {snippet.title ?? snippet.id}
                </div>
                <a
                  href={snippet.source.url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    color: 'var(--fg-dim)',
                    fontSize: 12,
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--accent)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--fg-dim)'; }}
                >
                  {snippet.source.repo}/{snippet.source.path} ·{' '}
                  <span style={{ opacity: 0.8 }}>{snippet.source.license}</span>
                </a>
              </div>
              <StatsBar stats={displayStats} best={best} />
            </div>
          )}

          <div
            className="cyber-card cyber-scroll"
            style={{
              padding: '1.5rem',
              overflow: 'auto',
              position: 'relative',
              minHeight: 220,
              display: 'flex',
              flexDirection: 'column',
              // `safe center` keeps short placeholders centered but falls back
              // to top-alignment when the snippet is taller than the box —
              // plain `center` clips the top in a scrollable flex container.
              justifyContent: 'safe center',
            }}
          >
            {error && <div style={{ color: 'var(--wrong-fg)', fontWeight: 500 }}>Error: {error}</div>}
            {!error && loadingSnippet && (
              <div style={{ color: 'var(--fg-dim)', textAlign: 'center', fontSize: 15 }}>
                <span className="caret" style={{ position: 'relative', display: 'inline-block', width: 2, height: 15, marginRight: 8, verticalAlign: 'middle' }} />
                Loading snippet files…
              </div>
            )}
            {!error && !loadingSnippet && chars && snippet && (
              <TypingArea
                chars={chars}
                mode={mode}
                snippetKey={snippetKey}
                onComplete={handleComplete}
                onProgress={setProgress}
                showWhitespaceMarkers={showWs}
              />
            )}
            {!error && !loadingSnippet && !snippet && index.length === 0 && (
              <div style={{ color: 'var(--fg-dim)', textAlign: 'center' }}>
                No snippets found. Add JSON files under
                <code> public/snippets/ </code>
                following <code>docs/ADDING_SNIPPETS.md</code>.
              </div>
            )}
          </div>

          {showKeyboard && chars && (
            <Keyboard nextChar={progress.nextChar} />
          )}
        </main>
      </div>

      {showResults && lastRun && (
        <ResultsModal
          stats={lastRun}
          best={best}
          onRetry={handleRetry}
          onNext={handleNext}
        />
      )}

      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}
    </div>
  );
}
