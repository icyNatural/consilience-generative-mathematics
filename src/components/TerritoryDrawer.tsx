import React from 'react';
import { X, ArrowRight } from 'lucide-react';
import { TERRITORIES, TERRITORY_MAP } from '../data/territories';
import { useConsilience } from '../store/ConsilienceContext';

export const TerritoryDrawer: React.FC = () => {
  const { territoryDrawerOpen, setTerritoryDrawerOpen, activeTerritory, transitionToTerritory } = useConsilience();
  if (!territoryDrawerOpen) return null;

  const current = TERRITORY_MAP[activeTerritory];
  const connectedMap = new Map(current.transitions.map((t) => [t.to, t]));

  return (
    <div className="drawer-backdrop" onClick={() => setTerritoryDrawerOpen(false)}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Generative mathematical territories">
        <div className="drawer-header">
          <div>
            <h2>Generative Mathematical Territories</h2>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
              Twelve interconnected instruments. Highlighted nodes carry live invariants directly from{' '}
              <strong style={{ color: 'var(--c-phase)' }}>{current.title}</strong>.
            </div>
          </div>
          <button onClick={() => setTerritoryDrawerOpen(false)} aria-label="Close territories">
            <X size={15} />
          </button>
        </div>

        <div className="drawer-body">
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
                      {link.label}: {link.bridge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
