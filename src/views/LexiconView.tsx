import React, { useMemo, useState } from 'react';
import { Volume2, ArrowRight } from 'lucide-react';
import { LEXICON_ENTRIES } from '../data/lexiconData';
import { TERRITORY_MAP } from '../data/territories';
import { LexiconMiniCanvas } from '../components/LexiconMiniCanvas';
import { speakTerm } from '../components/LexiconPopover';
import { useConsilience } from '../store/ConsilienceContext';

export const LexiconView: React.FC = () => {
  const { transitionToTerritory } = useConsilience();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return LEXICON_ENTRIES;
    return LEXICON_ENTRIES.filter((e) =>
      [e.term, e.definition, e.etymology, ...e.disciplines, ...e.related].join(' ').toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="full-view">
      <div className="view-toolbar">
        <div>
          <h1 className="serif" style={{ margin: 0, fontSize: 22, fontWeight: 400 }}>Legendary Vocabulary</h1>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            Structural concepts for recognizing identical patterns across mathematics, physics, music, and epistemology.
          </div>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search concepts, etymology, disciplines…"
          style={{
            width: 260,
            maxWidth: '100%',
            background: 'var(--bg)',
            border: '1px solid var(--line-strong)',
            borderRadius: 6,
            padding: '6px 10px',
            fontSize: 12.5,
          }}
        />
      </div>

      <div className="lexicon-scroll">
        <div className="lexicon-grid">
          {filtered.map((entry) => {
            const terr = TERRITORY_MAP[entry.linkedTerritory];
            return (
              <article key={entry.term} className="lexicon-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                  <div>
                    <h2 className="serif" style={{ margin: 0, fontSize: 21, fontWeight: 400 }}>{entry.term}</h2>
                    <div className="mono" style={{ fontSize: 10.5, color: 'var(--muted)' }}>
                      {entry.ipa} · {entry.phonetic}
                    </div>
                  </div>
                  <button onClick={() => speakTerm(entry.term)} title={`Pronounce ${entry.term}`}>
                    <Volume2 size={13} />
                  </button>
                </div>

                <div className="lexicon-canvas-wrap">
                  <LexiconMiniCanvas type={entry.visualType} />
                </div>

                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink)' }}>{entry.definition}</p>
                {entry.everyday && (
                  <p style={{ margin: 0, fontSize: 11.5, color: 'var(--c-sine)' }}>
                    <strong>Everyday:</strong> {entry.everyday}
                  </p>
                )}
                {entry.formal && (
                  <div className="mono" style={{ fontSize: 11, color: 'var(--c-phase)', background: 'var(--bg)', padding: '5px 8px', borderRadius: 5, border: '1px solid var(--line)' }}>
                    {entry.formal}
                  </div>
                )}
                <p style={{ margin: 0, fontSize: 11.5, color: 'var(--dim)' }}>{entry.etymology}</p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {entry.disciplines.map((d) => (
                    <span key={d} className="mono" style={{ fontSize: 9.5, padding: '2px 6px', borderRadius: 4, background: 'var(--bg)', border: '1px solid var(--line)', color: 'var(--muted)' }}>
                      {d}
                    </span>
                  ))}
                </div>

                <button
                  style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                  onClick={() => transitionToTerritory(entry.linkedTerritory, `Opened ${terr.title} to explore ${entry.term}.`)}
                >
                  <span>Experience in {terr.title}</span>
                  <ArrowRight size={12} />
                </button>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
