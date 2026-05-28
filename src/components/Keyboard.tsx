import { useMemo } from 'react';
import {
  FINGER_COLOR,
  FINGER_LABEL,
  targetForChar,
  type Finger,
  type KeyTarget,
} from '../data/touchTyping';

interface KeyDef {
  /** Lower-case label of the unshifted key, or a special name. */
  id: string;
  /** Label rendered on the key. */
  label: string;
  /** Optional shifted label rendered above the main label. */
  upper?: string;
  /** Width in "units" — 1u is a standard key. */
  width: number;
  /** Finger that owns this key. */
  finger: Finger;
}

// Standard 60% US QWERTY layout, simplified.
const ROWS: KeyDef[][] = [
  [
    { id: '`', label: '`', upper: '~', width: 1, finger: 'Lp' },
    { id: '1', label: '1', upper: '!', width: 1, finger: 'Lp' },
    { id: '2', label: '2', upper: '@', width: 1, finger: 'Lr' },
    { id: '3', label: '3', upper: '#', width: 1, finger: 'Lm' },
    { id: '4', label: '4', upper: '$', width: 1, finger: 'Li' },
    { id: '5', label: '5', upper: '%', width: 1, finger: 'Li' },
    { id: '6', label: '6', upper: '^', width: 1, finger: 'Ri' },
    { id: '7', label: '7', upper: '&', width: 1, finger: 'Ri' },
    { id: '8', label: '8', upper: '*', width: 1, finger: 'Rm' },
    { id: '9', label: '9', upper: '(', width: 1, finger: 'Rr' },
    { id: '0', label: '0', upper: ')', width: 1, finger: 'Rp' },
    { id: '-', label: '-', upper: '_', width: 1, finger: 'Rp' },
    { id: '=', label: '=', upper: '+', width: 1, finger: 'Rp' },
    { id: 'Backspace', label: '⌫', width: 2, finger: 'Rp' },
  ],
  [
    { id: 'Tab', label: 'Tab', width: 1.5, finger: 'Lp' },
    { id: 'q', label: 'q', width: 1, finger: 'Lp' },
    { id: 'w', label: 'w', width: 1, finger: 'Lr' },
    { id: 'e', label: 'e', width: 1, finger: 'Lm' },
    { id: 'r', label: 'r', width: 1, finger: 'Li' },
    { id: 't', label: 't', width: 1, finger: 'Li' },
    { id: 'y', label: 'y', width: 1, finger: 'Ri' },
    { id: 'u', label: 'u', width: 1, finger: 'Ri' },
    { id: 'i', label: 'i', width: 1, finger: 'Rm' },
    { id: 'o', label: 'o', width: 1, finger: 'Rr' },
    { id: 'p', label: 'p', width: 1, finger: 'Rp' },
    { id: '[', label: '[', upper: '{', width: 1, finger: 'Rp' },
    { id: ']', label: ']', upper: '}', width: 1, finger: 'Rp' },
    { id: '\\', label: '\\', upper: '|', width: 1.5, finger: 'Rp' },
  ],
  [
    { id: 'Caps', label: 'Caps', width: 1.75, finger: 'Lp' },
    { id: 'a', label: 'a', width: 1, finger: 'Lp' },
    { id: 's', label: 's', width: 1, finger: 'Lr' },
    { id: 'd', label: 'd', width: 1, finger: 'Lm' },
    { id: 'f', label: 'f', width: 1, finger: 'Li' },
    { id: 'g', label: 'g', width: 1, finger: 'Li' },
    { id: 'h', label: 'h', width: 1, finger: 'Ri' },
    { id: 'j', label: 'j', width: 1, finger: 'Ri' },
    { id: 'k', label: 'k', width: 1, finger: 'Rm' },
    { id: 'l', label: 'l', width: 1, finger: 'Rr' },
    { id: ';', label: ';', upper: ':', width: 1, finger: 'Rp' },
    { id: "'", label: "'", upper: '"', width: 1, finger: 'Rp' },
    { id: 'Enter', label: '↵ Enter', width: 2.25, finger: 'Rp' },
  ],
  [
    { id: 'LShift', label: '⇧ Shift', width: 2.25, finger: 'Lp' },
    { id: 'z', label: 'z', width: 1, finger: 'Lp' },
    { id: 'x', label: 'x', width: 1, finger: 'Lr' },
    { id: 'c', label: 'c', width: 1, finger: 'Lm' },
    { id: 'v', label: 'v', width: 1, finger: 'Li' },
    { id: 'b', label: 'b', width: 1, finger: 'Li' },
    { id: 'n', label: 'n', width: 1, finger: 'Ri' },
    { id: 'm', label: 'm', width: 1, finger: 'Ri' },
    { id: ',', label: ',', upper: '<', width: 1, finger: 'Rm' },
    { id: '.', label: '.', upper: '>', width: 1, finger: 'Rr' },
    { id: '/', label: '/', upper: '?', width: 1, finger: 'Rp' },
    { id: 'RShift', label: '⇧ Shift', width: 2.75, finger: 'Rp' },
  ],
  [
    { id: 'Space', label: '', width: 12.5, finger: 'T' },
  ],
];

interface Props {
  nextChar: string | null;
  /** Optional visibility toggle so it's easy to hide. */
  visible?: boolean;
}

export function Keyboard({ nextChar, visible = true }: Props) {
  const target: KeyTarget | null = useMemo(
    () => (nextChar !== null ? targetForChar(nextChar) : null),
    [nextChar],
  );

  if (!visible) return null;

  const unit = 36; // px per key-width unit
  const gap = 4;

  return (
    <div
      className="cyber-card"
      style={{
        background: 'rgba(13, 18, 30, 0.4)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        userSelect: 'none',
      }}
      aria-label="On-screen keyboard with finger zones"
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap,
          alignItems: 'center',
          width: '100%',
          overflowX: 'auto',
        }}
      >
        {ROWS.map((row, rowIdx) => (
          <div key={rowIdx} style={{ display: 'flex', gap }}>
            {row.map((k) => {
              const isPrimary = target?.key === k.id;
              const isShift =
                (k.id === 'LShift' && target?.shift === 'LShift') ||
                (k.id === 'RShift' && target?.shift === 'RShift');
              const highlight = isPrimary || isShift;
              const baseColor = FINGER_COLOR[k.finger];

              const hasBump = k.id === 'f' || k.id === 'j';
              return (
                <div
                  key={k.id}
                  title={
                    `${k.label || 'Space'} — ${FINGER_LABEL[k.finger]}` +
                    (hasBump ? ' (home-row bump)' : '')
                  }
                  style={{
                    position: 'relative',
                    width: k.width * unit,
                    height: 38,
                    borderRadius: 6,
                    border: `1px solid ${highlight ? baseColor : 'rgba(255, 255, 255, 0.08)'}`,
                    background: highlight
                      ? baseColor
                      : `color-mix(in srgb, ${baseColor} 9%, rgba(13, 18, 30, 0.95))`,
                    boxShadow: highlight
                      ? `0 0 16px ${baseColor}77, inset 0 1px 0 rgba(255,255,255,0.4)`
                      : 'inset 0 1px 0 rgba(255,255,255,0.02), inset 0 -2px 0 rgba(0,0,0,0.5)',
                    color: highlight ? '#07090e' : 'rgba(243, 244, 246, 0.8)',
                    fontSize: 11,
                    fontFamily: 'var(--font-mono)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1.1,
                    cursor: 'default',
                    transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                  }}
                >
                  {k.upper && (
                    <span style={{ opacity: highlight ? 0.9 : 0.45, fontSize: 9, fontWeight: highlight ? 700 : 500 }}>
                      {k.upper}
                    </span>
                  )}
                  <span style={{ fontWeight: highlight ? 800 : 600 }}>
                    {k.label}
                  </span>
                  {hasBump && (
                    <span
                      aria-hidden
                      style={{
                        position: 'absolute',
                        bottom: 5,
                        left: '50%',
                        transform: 'translateX(-50%)',
                        width: 8,
                        height: 2,
                        borderRadius: 1,
                        background: highlight ? '#07090e' : 'rgba(243, 244, 246, 0.5)',
                        opacity: highlight ? 0.9 : 0.7,
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <Legend />
    </div>
  );
}

function Legend() {
  const items: Finger[] = ['Lp', 'Lr', 'Lm', 'Li', 'T', 'Ri', 'Rm', 'Rr', 'Rp'];
  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.75rem',
        justifyContent: 'center',
        fontSize: 11,
        color: 'var(--fg-dim)',
        marginTop: 4,
        paddingTop: 8,
        borderTop: '1px solid var(--border)'
      }}
    >
      {items.map((f) => (
        <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: FINGER_COLOR[f],
              display: 'inline-block',
              boxShadow: `0 0 6px ${FINGER_COLOR[f]}66`
            }}
          />
          {FINGER_LABEL[f]}
        </div>
      ))}
    </div>
  );
}
