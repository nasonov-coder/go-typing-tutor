import type { RunStats } from '../engine/stats';

const KEY = 'goTypingTutor.runs.v1';

export interface StoredRun extends RunStats {
  snippetId: string;
  dateIso: string;
}

interface Store {
  runs: StoredRun[];
}

function read(): Store {
  if (typeof localStorage === 'undefined') return { runs: [] };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { runs: [] };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.runs)) return { runs: [] };
    return parsed as Store;
  } catch {
    return { runs: [] };
  }
}

function write(store: Store): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(KEY, JSON.stringify(store));
}

export function saveRun(snippetId: string, stats: RunStats): StoredRun {
  const store = read();
  const run: StoredRun = {
    ...stats,
    snippetId,
    dateIso: new Date().toISOString(),
  };
  store.runs.push(run);
  // Keep at most 500 runs to avoid unbounded growth.
  if (store.runs.length > 500) store.runs = store.runs.slice(-500);
  write(store);
  return run;
}

export function bestForSnippet(snippetId: string): StoredRun | null {
  const runs = read().runs.filter((r) => r.snippetId === snippetId);
  if (runs.length === 0) return null;
  return runs.reduce((best, cur) => (cur.wpm > best.wpm ? cur : best));
}

export function allRuns(): StoredRun[] {
  return read().runs;
}

export function clearAll(): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.removeItem(KEY);
}
