import { useEffect } from 'react';
import { TOUCH_TYPING_RULES } from '../data/touchTyping';

interface Props {
  onClose: () => void;
}

export function HelpModal({ onClose }: Props) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' || e.key === '?') {
        e.preventDefault();
        onClose();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 7, 12, 0.65)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100,
        padding: '1rem',
      }}
    >
      <div
        className="cyber-card modal-animate cyber-scroll"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'rgba(15, 23, 42, 0.9)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: 14,
          padding: '1.75rem 2rem',
          maxWidth: 640,
          width: '100%',
          maxHeight: '85vh',
          overflow: 'auto',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1.25rem',
            borderBottom: '1px solid var(--border)',
            paddingBottom: '0.75rem',
          }}
        >
          <h2 style={{ 
            margin: 0, 
            fontSize: 22, 
            fontWeight: 800, 
            letterSpacing: '-0.02em',
            color: 'var(--accent)',
            background: 'linear-gradient(to right, var(--accent), var(--accent-purple))',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            How to touch-type
          </h2>
          <button className="btn" onClick={onClose} aria-label="Close help">
            Close (Esc)
          </button>
        </div>

        <p style={{ color: 'var(--fg-dim)', fontSize: 13.5, lineHeight: 1.5, marginTop: 0 }}>
          Touch typing means pressing keys without looking. The on-screen
          keyboard below the snippet shows which finger to use for the next
          character — let it train your muscle memory.
        </p>

        <ol style={{ paddingLeft: '1.2rem', lineHeight: 1.6, fontSize: 14 }}>
          {TOUCH_TYPING_RULES.map((rule) => (
            <li key={rule.title} style={{ marginBottom: '0.85rem' }}>
              <strong style={{ color: 'var(--fg)', fontWeight: 600 }}>{rule.title}.</strong>{' '}
              <span style={{ color: 'var(--fg-dim)' }}>{rule.body}</span>
            </li>
          ))}
        </ol>

        <div
          style={{
            marginTop: '1.25rem',
            paddingTop: '0.85rem',
            borderTop: '1px solid var(--border)',
            fontSize: 12,
            color: 'var(--fg-dim)',
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }}
        >
          Press <kbd style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', padding: '2px 6px', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 10 }}>?</kbd> or <kbd style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', padding: '2px 6px', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 10 }}>Esc</kbd> to close this dialog.
        </div>
      </div>
    </div>
  );
}
