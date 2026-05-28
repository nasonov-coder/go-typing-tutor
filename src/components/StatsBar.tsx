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
        gap: '1rem',
        alignItems: 'center',
        flexWrap: 'wrap',
      }}
    >
      <Stat label="WPM" value={stats.wpm.toString()} isHighlight />
      <Stat label="ACC" value={`${Math.round(stats.accuracy * 100)}%`} />
      <Stat label="TIME" value={`${(stats.elapsedMs / 1000).toFixed(1)}s`} />
      <Stat label="MISS" value={stats.mistakes.toString()} isMuted={stats.mistakes === 0} />
      {best ? (
        <Stat label="BEST" value={`${best.wpm}`} isPurple />
      ) : null}
    </div>
  );
}

interface StatProps {
  label: string;
  value: string;
  isHighlight?: boolean;
  isPurple?: boolean;
  isMuted?: boolean;
}

function Stat({ label, value, isHighlight, isPurple, isMuted }: StatProps) {
  let valColor = 'var(--fg)';
  let glowStyle: React.CSSProperties = {};

  if (isHighlight) {
    valColor = 'var(--accent)';
    glowStyle = { textShadow: '0 0 10px rgba(0, 245, 212, 0.4)' };
  } else if (isPurple) {
    valColor = 'var(--accent-purple)';
    glowStyle = { textShadow: '0 0 10px rgba(181, 124, 255, 0.4)' };
  } else if (isMuted) {
    valColor = 'var(--fg-dim)';
  }

  return (
    <div 
      className="cyber-card"
      style={{ 
        display: 'flex', 
        flexDirection: 'column',
        padding: '0.4rem 0.8rem',
        borderRadius: 8,
        minWidth: 64,
        alignItems: 'center',
        background: 'rgba(15, 23, 42, 0.4)',
        boxShadow: isHighlight ? '0 0 15px rgba(0, 245, 212, 0.05)' : 'none',
        border: isHighlight ? '1px solid rgba(0, 245, 212, 0.2)' : '1px solid var(--border)',
      }}
    >
      <span style={{ fontSize: 9, letterSpacing: 1.5, opacity: 0.6, fontWeight: 700, color: 'var(--fg-dim)', textTransform: 'uppercase' }}>
        {label}
      </span>
      <span style={{ 
        color: valColor, 
        fontSize: 16, 
        fontWeight: 700,
        fontFamily: 'var(--font-mono)',
        marginTop: 2,
        ...glowStyle
      }}>
        {value}
      </span>
    </div>
  );
}
