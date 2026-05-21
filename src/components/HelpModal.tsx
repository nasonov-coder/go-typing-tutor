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
        background: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 60,
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--bg-elev)',
          border: '1px solid #30363d',
          borderRadius: 10,
          padding: '1.5rem 1.75rem',
          maxWidth: 640,
          width: '100%',
          maxHeight: '85vh',
          overflow: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
          }}
        >
          <h2 style={{ margin: 0, fontSize: 20 }}>How to touch-type</h2>
          <button className="btn" onClick={onClose} aria-label="Close help">
            Close (Esc)
          </button>
        </div>

        <p style={{ color: 'var(--fg-dim)', fontSize: 13, marginTop: 0 }}>
          Touch typing means pressing keys without looking. The on-screen
          keyboard below the snippet shows which finger to use for the next
          character — let it train your muscle memory.
        </p>

        <ol style={{ paddingLeft: '1.2rem', lineHeight: 1.55 }}>
          {TOUCH_TYPING_RULES.map((rule) => (
            <li key={rule.title} style={{ marginBottom: '0.85rem' }}>
              <strong style={{ color: 'var(--fg)' }}>{rule.title}.</strong>{' '}
              <span style={{ color: 'var(--fg-dim)' }}>{rule.body}</span>
            </li>
          ))}
        </ol>

        <div
          style={{
            marginTop: '1rem',
            paddingTop: '0.85rem',
            borderTop: '1px solid #30363d',
            fontSize: 12,
            color: 'var(--fg-dim)',
          }}
        >
          Press <kbd>?</kbd> or <kbd>Esc</kbd> to close this dialog.
        </div>
      </div>
    </div>
  );
}
