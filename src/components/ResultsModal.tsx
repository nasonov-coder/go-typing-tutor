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
        background: 'rgba(5, 7, 12, 0.65)',
        backdropFilter: 'blur(8px)',
        zIndex: 100,
        padding: '1rem',
      }}
      role="dialog"
      aria-modal
    >
      <div
        className="cyber-card modal-animate"
        style={{
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: 14,
          padding: '2rem 2.25rem',
          minWidth: 380,
          maxWidth: 420,
          textAlign: 'center',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5), 0 0 40px rgba(0, 245, 212, 0.05)',
        }}
      >
        <h2 style={{ 
          margin: 0, 
          fontSize: 24, 
          fontWeight: 800, 
          letterSpacing: '-0.02em',
          color: 'var(--accent)',
          background: 'linear-gradient(to right, var(--accent), var(--accent-purple))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '1rem'
        }}>
          Snippet Completed!
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '0.75rem',
            marginBottom: '1.25rem',
          }}
        >
          <Stat label="WPM" value={stats.wpm.toString()} isPrimary />
          <Stat label="Accuracy" value={`${Math.round(stats.accuracy * 100)}%`} />
          <Stat label="Time" value={`${(stats.elapsedMs / 1000).toFixed(1)}s`} />
          <Stat label="Mistakes" value={stats.mistakes.toString()} isAlert={stats.mistakes > 0} />
        </div>

        <div
          style={{
            color: 'var(--fg-dim)',
            fontSize: 13.5,
            marginBottom: '1.5rem',
            padding: '0.5rem 1rem',
            borderRadius: 8,
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid var(--border)',
            display: 'inline-block'
          }}
        >
          {best
            ? <span>Personal Best WPM: <strong style={{ color: 'var(--accent)' }}>{best.wpm} WPM</strong> @ {Math.round(best.accuracy * 100)}%</span>
            : <span style={{ color: 'var(--accent)', fontWeight: 600 }}>✨ First run — this is your personal best!</span>}
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn" onClick={onRetry} style={{ minWidth: 110 }}>
            Retry (R)
          </button>
          <button className="btn btn-primary" onClick={onNext} style={{ minWidth: 120 }}>
            Next Snippet (N)
          </button>
        </div>
      </div>
    </div>
  );
}

interface StatProps {
  label: string;
  value: string;
  isPrimary?: boolean;
  isAlert?: boolean;
}

function Stat({ label, value, isPrimary, isAlert }: StatProps) {
  let valColor = 'var(--fg)';
  let glow = 'none';
  let border = '1px solid var(--border)';
  let bg = 'rgba(255, 255, 255, 0.01)';

  if (isPrimary) {
    valColor = 'var(--accent)';
    glow = '0 0 10px rgba(0, 245, 212, 0.3)';
    border = '1px solid rgba(0, 245, 212, 0.2)';
    bg = 'rgba(0, 245, 212, 0.02)';
  } else if (isAlert) {
    valColor = 'var(--wrong-fg)';
    border = '1px solid rgba(239, 68, 68, 0.2)';
    bg = 'rgba(239, 68, 68, 0.03)';
  }

  return (
    <div
      className="cyber-card"
      style={{
        background: bg,
        border: border,
        borderRadius: 8,
        padding: '0.65rem 0.5rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div style={{ fontSize: 10, color: 'var(--fg-dim)', letterSpacing: 1.5, fontWeight: 700, textTransform: 'uppercase' }}>
        {label}
      </div>
      <div style={{ 
        fontSize: 22, 
        fontWeight: 800, 
        fontFamily: 'var(--font-mono)', 
        color: valColor, 
        marginTop: 4,
        textShadow: glow 
      }}>{value}</div>
    </div>
  );
}
