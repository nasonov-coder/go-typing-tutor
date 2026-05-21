import type { RunStats } from '../engine/stats';
import type { StoredRun } from '../storage/localStats';

interface Props {
  stats: RunStats;
  best: StoredRun | null;
  onRetry: () => void;
  onNext: () => void;
}

export function ResultsModal({ stats, best, onRetry, onNext }: Props) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.55)',
        zIndex: 50,
      }}
      role="dialog"
      aria-modal
    >
      <div
        style={{
          background: 'var(--bg-elev)',
          border: '1px solid #30363d',
          borderRadius: 10,
          padding: '1.5rem 2rem',
          minWidth: 360,
          textAlign: 'center',
        }}
      >
        <h2 style={{ margin: 0, marginBottom: '0.75rem' }}>Snippet complete</h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '0.75rem',
            marginBottom: '1rem',
          }}
        >
          <Stat label="WPM" value={stats.wpm.toString()} />
          <Stat label="Accuracy" value={`${Math.round(stats.accuracy * 100)}%`} />
          <Stat label="Time" value={`${(stats.elapsedMs / 1000).toFixed(1)}s`} />
          <Stat label="Mistakes" value={stats.mistakes.toString()} />
        </div>

        <div
          style={{
            color: 'var(--fg-dim)',
            fontSize: 13,
            marginBottom: '1rem',
          }}
        >
          {best
            ? `Personal best: ${best.wpm} WPM @ ${Math.round(best.accuracy * 100)}%`
            : 'First run — this is your new personal best!'}
        </div>

        <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
          <button className="btn" onClick={onRetry}>
            Retry (R)
          </button>
          <button className="btn btn-primary" onClick={onNext}>
            Next (N)
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: 'var(--bg)',
        border: '1px solid #30363d',
        borderRadius: 6,
        padding: '0.6rem 0.4rem',
      }}
    >
      <div style={{ fontSize: 11, color: 'var(--fg-dim)', letterSpacing: 1 }}>
        {label.toUpperCase()}
      </div>
      <div style={{ fontSize: 22, fontWeight: 700, marginTop: 2 }}>{value}</div>
    </div>
  );
}
