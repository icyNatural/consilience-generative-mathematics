import React, { useState } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { TERRITORIES, TERRITORY_MAP } from '../data/territories';
import { PHYSICAL_WORLD_LINKS, RELATIONSHIP_FAMILIES } from '../data/families';
import { LEXICON_ENTRIES } from '../data/lexiconData';
import { useConsilience } from '../store/ConsilienceContext';
import { MathTypeset } from './MathTypeset';

type NavTab = 'territories' | 'families' | 'worlds' | 'vocabulary';

export const TerritoryDrawer: React.FC = () => {
  const {
    territoryDrawerOpen,
    setTerritoryDrawerOpen,
    activeTerritory,
    transitionToTerritory,
    setMode,
    openLexiconTerm,
  } = useConsilience();
  const [tab, setTab] = useState<NavTab>('territories');
  const [vocabQuery, setVocabQuery] = useState('');

  if (!territoryDrawerOpen) return null;

  const current = TERRITORY_MAP[activeTerritory];
  const connectedMap = new Map(current.transitions.map((t) => [t.to, t]));
  const filteredLexicon = LEXICON_ENTRIES.filter((e) =>
    !vocabQuery.trim() || [e.term, e.definition].join(' ').toLowerCase().includes(vocabQuery.toLowerCase())
  );

  return (
    <div className="drawer-backdrop" onClick={() => setTerritoryDrawerOpen(false)}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Universal mathematical navigator">
        <div className="drawer-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2>Universal Navigator</h2>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
              Enter by phenomenon, mathematical structure, physical world, or vocabulary.
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <div className="segmented">
              <button className={tab === 'territories' ? 'is-active' : ''} onClick={() => setTab('territories')}>Territories (13)</button>
              <button className={tab === 'families' ? 'is-active' : ''} onClick={() => setTab('families')}>Families (9)</button>
              <button className={tab === 'worlds' ? 'is-active' : ''} onClick={() => setTab('worlds')}>Physical Worlds</button>
              <button className={tab === 'vocabulary' ? 'is-active' : ''} onClick={() => setTab('vocabulary')}>Vocabulary ({LEXICON_ENTRIES.length})</button>
            </div>
            <button onClick={() => setTerritoryDrawerOpen(false)} aria-label="Close navigator">
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {tab === 'territories' && (
            <div className="territory-grid">
              {TERRITORIES.map((t) => {
                const isCurrent = t.id === activeTerritory;
                const link = connectedMap.get(t.id);
                return (
                  <button
                    key={t.id}
                    className={`territory-card ${isCurrent ? 'is-current' : ''} ${link ? 'is-connected' : ''}`}
                    onClick={() => transitionToTerritory(t.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="t-num">
                        {t.number} · {t.group}
                      </span>
                      {isCurrent && <span style={{ fontSize: 10, color: 'var(--c-sine)' }}>ACTIVE</span>}
                    </div>
                    <span className="t-name">{t.title}</span>
                    <span className="t-rel">{t.relationships}</span>
                    {link && (
                      <span className="t-bridge">
                        <ArrowRight size={10} style={{ verticalAlign: '-1px', marginRight: 3 }} />
                        {link.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {tab === 'families' && (
            <div className="territory-grid">
              {RELATIONSHIP_FAMILIES.map((fam) => (
                <button
                  key={fam.id}
                  className="territory-card"
                  onClick={() => {
                    transitionToTerritory(fam.linkedTerritory, `Entered ${fam.title} relationship family.`);
                  }}
                >
                  <span className="t-num">RELATIONSHIP FAMILY</span>
                  <span className="t-name">{fam.title}</span>
                  <div style={{ padding: '6px 0' }}>
                    <MathTypeset node={fam.ast} size="md" interactive={false} />
                  </div>
                  <span className="t-rel">{fam.intuitive}</span>
                  <span className="t-bridge">
                    {fam.examples.slice(0, 2).join(' · ')}
                  </span>
                </button>
              ))}
            </div>
          )}

          {tab === 'worlds' && (
            <div className="territory-grid">
              {PHYSICAL_WORLD_LINKS.map((w) => (
                <button
                  key={w.title}
                  className="territory-card"
                  onClick={() => {
                    setTerritoryDrawerOpen(false);
                    if (w.territory) transitionToTerritory(w.territory, `Opened ${w.title}.`);
                    else setMode(w.mode);
                  }}
                >
                  <span className="t-num">{w.domain}</span>
                  <span className="t-name">{w.title}</span>
                  <span className="t-rel">{w.summary}</span>
                  <span className="t-bridge">
                    Open in {w.mode === 'many-worlds' ? 'Many Worlds' : w.mode === 'embodied' ? 'Embodied Math' : 'Live Instrument'} <ArrowRight size={10} style={{ verticalAlign: '-1px' }} />
                  </span>
                </button>
              ))}
            </div>
          )}

          {tab === 'vocabulary' && (
            <div>
              <input
                type="search"
                value={vocabQuery}
                onChange={(e) => setVocabQuery(e.target.value)}
                placeholder="Search mathematical vocabulary…"
                style={{
                  width: '100%',
                  marginBottom: 12,
                  background: 'var(--bg)',
                  border: '1px solid var(--line-strong)',
                  borderRadius: 6,
                  padding: '8px 11px',
                  fontSize: 13,
                }}
              />
              <div className="territory-grid">
                {filteredLexicon.map((entry) => (
                  <button
                    key={entry.term}
                    className="territory-card"
                    onClick={() => {
                      setTerritoryDrawerOpen(false);
                      openLexiconTerm(entry.term);
                    }}
                  >
                    <span className="t-num">{entry.phonetic}</span>
                    <span className="t-name">{entry.term}</span>
                    <span className="t-rel">{entry.definition}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
