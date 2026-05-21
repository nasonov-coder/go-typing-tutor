import { useMemo, useState } from 'react';
import type { SnippetIndexEntry } from '../snippets';

interface Props {
  index: SnippetIndexEntry[];
  selectedId: string | null;
  onPick: (id: string) => void;
}

export function SnippetPicker({ index, selectedId, onPick }: Props) {
  const [category, setCategory] = useState<string>('all');
  const [maxLines, setMaxLines] = useState<number>(60);

  const categories = useMemo(() => {
    const cats = new Set(index.map((e) => e.category));
    return ['all', ...Array.from(cats).sort()];
  }, [index]);

  const filtered = useMemo(() => {
    return index.filter((e) => {
      if (category !== 'all' && e.category !== category) return false;
      if (e.lines > maxLines) return false;
      return true;
    });
  }, [index, category, maxLines]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        minWidth: 240,
        maxWidth: 280,
        padding: '0.75rem',
        background: 'var(--bg-elev)',
        border: '1px solid #30363d',
        borderRadius: 8,
        maxHeight: '70vh',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', gap: 8 }}>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="btn"
          style={{ flex: 1 }}
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          type="number"
          min={1}
          max={200}
          value={maxLines}
          onChange={(e) => setMaxLines(Number(e.target.value))}
          className="btn"
          style={{ width: 70 }}
          title="Max lines"
        />
      </div>

      <div style={{ overflow: 'auto', flex: 1 }}>
        {filtered.map((e) => (
          <button
            key={e.id}
            onClick={() => onPick(e.id)}
            className="btn"
            style={{
              width: '100%',
              justifyContent: 'flex-start',
              marginBottom: 4,
              borderColor:
                e.id === selectedId ? 'var(--accent)' : '#30363d',
              background:
                e.id === selectedId ? 'rgba(88,166,255,0.08)' : undefined,
              textAlign: 'left',
            }}
            title={`${e.source.repo} • ${e.lines} lines`}
          >
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                width: '100%',
              }}
            >
              <span style={{ fontWeight: 600 }}>{e.title ?? e.id}</span>
              <span
                style={{
                  color: 'var(--fg-dim)',
                  fontSize: 11,
                }}
              >
                {e.category} · {e.lines} lines · {e.source.repo}
              </span>
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div style={{ color: 'var(--fg-dim)', fontSize: 13 }}>
            No snippets match the current filters.
          </div>
        )}
      </div>
    </div>
  );
}
