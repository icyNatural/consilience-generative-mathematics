import React from 'react';
import { ArrowRight } from 'lucide-react';
import { TERRITORY_MAP } from '../data/territories';
import { useConsilience } from '../store/ConsilienceContext';
import type { TerritoryId } from '../engine/types';

export const TransitionRail: React.FC<{ territoryId: TerritoryId }> = ({ territoryId }) => {
  const { transitionToTerritory } = useConsilience();
  const terr = TERRITORY_MAP[territoryId];

  return (
    <div className="transition-rail" role="navigation" aria-label="Connected mathematical territories">
      <span className="transition-label">Evolve into</span>
      {terr.transitions.map((tr) => (
        <button
          key={tr.to}
          className="transition-chip"
          onClick={() => transitionToTerritory(tr.to)}
          title={tr.bridge}
        >
          <span>{tr.label}</span>
          <ArrowRight size={10} />
        </button>
      ))}
    </div>
  );
};
