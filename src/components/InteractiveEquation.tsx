import React from 'react';
import { useConsilience } from '../store/ConsilienceContext';
import type { SymbolHighlightId } from '../engine/types';

export interface EquationToken {
  text: string;
  symbol?: Exclude<SymbolHighlightId, null>;
  color?: string;
  meaning?: string;
}

interface Props {
  tokens: EquationToken[];
  label?: string;
}

export const InteractiveEquation: React.FC<Props> = ({ tokens, label }) => {
  const { highlightedSymbol, setHighlightedSymbol, disclosure } = useConsilience();

  if (disclosure === 'phenomenon') {
    return null;
  }

  const activeToken = tokens.find((t) => t.symbol && t.symbol === highlightedSymbol);

  return (
    <div className="equation-strip" onMouseLeave={() => setHighlightedSymbol(null)}>
      <div className="eq-group" role="group" aria-label={label ?? 'Interactive equation'}>
        {tokens.map((tok, i) => {
          if (!tok.symbol) {
            return (
              <span key={i} className="eq-op" style={tok.color ? { color: tok.color } : undefined}>
                {tok.text}
              </span>
            );
          }
          const isActive = highlightedSymbol === tok.symbol;
          return (
            <button
              key={i}
              type="button"
              className={`eq-token ${isActive ? 'is-highlighted' : ''}`}
              style={{ '--token-color': tok.color ?? 'var(--c-sine)' } as React.CSSProperties}
              onMouseEnter={() => setHighlightedSymbol(tok.symbol!)}
              onFocus={() => setHighlightedSymbol(tok.symbol!)}
              onClick={() => setHighlightedSymbol(isActive ? null : tok.symbol!)}
              title={tok.meaning}
            >
              {tok.text}
            </button>
          );
        })}
      </div>

      {activeToken?.meaning ? (
        <div className="eq-tooltip" style={{ borderColor: activeToken.color }}>
          {activeToken.meaning}
        </div>
      ) : (
        <div style={{ fontSize: 11, color: 'var(--dim)' }}>
          Hover or tap a symbol to illuminate its geometry
        </div>
      )}
    </div>
  );
};
