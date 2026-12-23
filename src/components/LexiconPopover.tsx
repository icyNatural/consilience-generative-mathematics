import React from 'react';
import { Volume2, X, ArrowRight } from 'lucide-react';
import { LEXICON_MAP } from '../data/lexiconData';
import { TERRITORY_MAP } from '../data/territories';
import { useConsilience } from '../store/ConsilienceContext';
import { LexiconMiniCanvas } from './LexiconMiniCanvas';

export function speakTerm(term: string): void {
  if (!('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(term);
    u.lang = 'en-US';
    u.rate = 0.82;
    window.speechSynthesis.speak(u);
  } catch {
    // ignore speech errors
  }
}

export const LexiconPopover: React.FC = () => {
  const { activeLexiconTerm, openLexiconTerm, transitionToTerritory } = useConsilience();
  if (!activeLexiconTerm) return null;

  const entry = LEXICON_MAP[activeLexiconTerm.toLowerCase()];
  if (!entry) return null;

  const terr = TERRITORY_MAP[entry.linkedTerritory];

  return (
    <aside className="lexicon-popover" role="dialog" aria-label={entry.term}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div>
          <div className="mono" style={{ fontSize: 10, color: 'var(--c-cosine)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            Legendary Vocabulary
          </div>
          <h3 className="serif" style={{ margin: '2px 0', fontSize: 26, fontWeight: 400 }}>
            {entry.term}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--muted)', fontSize: 12 }}>
            <span className="mono">{entry.ipa}</span>
            <span>· {entry.phonetic}</span>
            <button onClick={() => speakTerm(entry.term)} title="Pronounce term" style={{ padding: '2px 6px' }}>
              <Volume2 size={12} />
            </button>
          </div>
        </div>
        <button onClick={() => openLexiconTerm(null)} aria-label="Close definition">
          <X size={14} />
        </button>
      </div>

      <div className="lexicon-canvas-wrap">
        <LexiconMiniCanvas type={entry.visualType} />
      </div>

      <p style={{ margin: 0, fontSize: 13.5, color: 'var(--ink)', lineHeight: 1.5 }}>{entry.definition}</p>

      {entry.everyday && (
        <div style={{ background: 'var(--bg)', border: '1px solid var(--line)', borderLeft: '2px solid var(--c-sine)', borderRadius: 6, padding: '8px 10px' }}>
          <div className="mono" style={{ fontSize: 9.5, color: 'var(--c-sine)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Everyday Understanding</div>
          <p style={{ margin: '3px 0 0', fontSize: 12.5 }}>{entry.everyday}</p>
        </div>
      )}

      {entry.childDemo && (
        <div style={{ background: 'var(--bg)', border: '1px solid var(--line)', borderLeft: '2px solid var(--c-phase)', borderRadius: 6, padding: '8px 10px' }}>
          <div className="mono" style={{ fontSize: 9.5, color: 'var(--c-phase)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Hands-On Demo</div>
          <p style={{ margin: '3px 0 0', fontSize: 12.5 }}>{entry.childDemo}</p>
        </div>
      )}

      {entry.formal && (
        <div className="mono" style={{ fontSize: 12, color: 'var(--c-cosine)', background: 'var(--bg)', border: '1px solid var(--line-strong)', borderRadius: 6, padding: '7px 10px' }}>
          {entry.formal}
        </div>
      )}

      {entry.advanced && (
        <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>
          <strong style={{ color: 'var(--ink)' }}>Advanced:</strong> {entry.advanced}
        </p>
      )}

      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
        <div className="mono" style={{ fontSize: 10, color: 'var(--dim)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>
          Etymology
        </div>
        <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>{entry.etymology}</p>
      </div>

      <div>
        <div className="mono" style={{ fontSize: 10, color: 'var(--dim)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 5 }}>
          Related Structures
        </div>
        <div className="vocab-chips">
          {entry.related.map((rel) => (
            <button key={rel} className="vocab-chip" onClick={() => openLexiconTerm(rel)}>
              {rel}
            </button>
          ))}
        </div>
      </div>

      <button
        className="btn-primary"
        style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '8px 12px' }}
        onClick={() => {
          openLexiconTerm(null);
          transitionToTerritory(entry.linkedTerritory, `Opened ${terr.title} to experience ${entry.term}.`);
        }}
      >
        Experience in {terr.title} <ArrowRight size={13} />
      </button>
    </aside>
  );
};
