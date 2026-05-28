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
      className="cyber-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        minWidth: 260,
        maxWidth: 300,
        padding: '1rem',
        maxHeight: '75vh',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', gap: 8 }}>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="btn"
          style={{ 
            flex: 1, 
            background: 'rgba(0,0,0,0.2)', 
            paddingRight: '1rem',
            border: '1px solid var(--border)'
          }}
        >
          {categories.map((c) => (
            <option key={c} value={c} style={{ background: '#090d16', color: 'var(--fg)' }}>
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
          style={{ 
            width: 70, 
            background: 'rgba(0,0,0,0.2)', 
            border: '1px solid var(--border)',
            textAlign: 'center'
          }}
          title="Max lines"
        />
      </div>

      <div className="cyber-scroll" style={{ overflowY: 'auto', flex: 1, paddingRight: 4 }}>
        {filtered.map((e) => {
          const isSelected = e.id === selectedId;
          return (
            <button
              key={e.id}
              onClick={() => onPick(e.id)}
              className="btn"
              style={{
                width: '100%',
                justifyContent: 'flex-start',
                marginBottom: 6,
                borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                background: isSelected ? 'rgba(0, 245, 212, 0.08)' : 'rgba(255, 255, 255, 0.01)',
                boxShadow: isSelected ? '0 0 12px rgba(0, 245, 212, 0.15)' : 'none',
                textAlign: 'left',
                padding: '0.6rem 0.8rem',
                transition: 'all 0.2s ease',
              }}
              title={`${e.source.repo} • ${e.lines} lines`}
            >
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                  width: '100%',
                }}
              >
                <span style={{ fontWeight: 600, color: isSelected ? 'var(--fg)' : 'rgba(243, 244, 246, 0.9)' }}>
                  {e.title ?? e.id}
                </span>
                <span
                  style={{
                    color: isSelected ? 'var(--accent)' : 'var(--fg-dim)',
                    fontSize: 11,
                    opacity: isSelected ? 1 : 0.8,
                    letterSpacing: '0.01em',
                  }}
                >
                  {e.category} · {e.lines} lines
                </span>
              </div>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div style={{ color: 'var(--fg-dim)', fontSize: 13, textAlign: 'center', marginTop: '2rem' }}>
            No snippets match filters.
          </div>
        )}
      </div>
    </div>
  );
}
