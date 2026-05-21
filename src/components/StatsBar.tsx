import type { RunStats } from '../engine/stats';

interface Props {
  stats: RunStats;
  best?: { wpm: number } | null;
}

export function StatsBar({ stats, best }: Props) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '1.5rem',
        fontFamily: 'var(--mono, monospace)',
        fontSize: 14,
        color: 'var(--fg-dim)',
      }}
    >
      <Stat label="WPM" value={stats.wpm.toString()} />
      <Stat label="ACC" value={`${Math.round(stats.accuracy * 100)}%`} />
      <Stat label="TIME" value={`${(stats.elapsedMs / 1000).toFixed(1)}s`} />
      <Stat label="MISS" value={stats.mistakes.toString()} />
      {best ? (
        <Stat label="BEST" value={`${best.wpm}`} />
      ) : null}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <span style={{ fontSize: 10, letterSpacing: 1, opacity: 0.7 }}>
        {label}
      </span>
      <span style={{ color: 'var(--fg)', fontSize: 18, fontWeight: 600 }}>
        {value}
      </span>
    </div>
  );
}
