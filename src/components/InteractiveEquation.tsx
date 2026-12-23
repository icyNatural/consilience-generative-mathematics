import React from 'react';
import { Maximize2, X } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import type { SymbolHighlightId } from '../engine/types';
import { MathTypeset, type MathNode } from './MathTypeset';

export interface EquationToken {
  text: string;
  symbol?: Exclude<SymbolHighlightId, null>;
  color?: string;
  meaning?: string;
}

interface Props {
  tokens?: EquationToken[];
  ast?: MathNode;
  substitutedAst?: MathNode;
  label?: string;
}

export const InteractiveEquation: React.FC<Props> = ({ tokens, ast, substitutedAst, label }) => {
  const { highlightedSymbol, setHighlightedSymbol, lens, equationFullscreen, setEquationFullscreen } = useConsilience();
  const [localExpanded, setLocalExpanded] = React.useState(false);

  if (lens === 'play') {
    return null;
  }

  const activeToken = tokens?.find((t) => t.symbol && t.symbol === highlightedSymbol);
  const showExpand = Boolean(ast || tokens?.length);

  return (
    <>
      <div className="equation-strip" onMouseLeave={() => setHighlightedSymbol(null)}>
        {ast ? (
          <div className="eq-group" role="group" aria-label={label ?? 'Typeset equation'}>
            <MathTypeset node={ast} size="md" />
            {substitutedAst && lens === 'numerical' && (
              <span style={{ marginLeft: 12, paddingLeft: 12, borderLeft: '1px solid var(--line-strong)' }}>
                <MathTypeset node={substitutedAst} size="sm" interactive={false} />
              </span>
            )}
          </div>
        ) : (
          <div className="eq-group" role="group" aria-label={label ?? 'Interactive equation'}>
            {tokens?.map((tok, i) => {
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
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
          {activeToken?.meaning ? (
            <div className="eq-tooltip" style={{ borderColor: activeToken.color }}>
              {activeToken.meaning}
            </div>
          ) : (
            <div className="eq-hint-text">
              {ast ? 'Tap any symbol to expand constants' : 'Hover or tap a symbol to illuminate geometry'}
            </div>
          )}
          {showExpand && (
            <button
              onClick={() => {
                setLocalExpanded(true);
                setEquationFullscreen(true);
              }}
              title="Expand equation full screen"
              style={{ padding: '3px 7px', flexShrink: 0 }}
              aria-label="Expand equation"
            >
              <Maximize2 size={12} />
            </button>
          )}
        </div>
      </div>

      {localExpanded && equationFullscreen && (
        <div
          className="drawer-backdrop"
          onClick={() => {
            setLocalExpanded(false);
            setEquationFullscreen(false);
          }}
        >
          <div className="drawer-panel eq-fullscreen-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Full screen equation inspector">
            <div className="drawer-header">
              <div>
                <div className="mono" style={{ fontSize: 10, color: 'var(--c-sine)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
                  Equation Monograph
                </div>
                <h2 style={{ margin: 0 }}>{label ?? 'Mathematical Expression'}</h2>
              </div>
              <button
                onClick={() => {
                  setLocalExpanded(false);
                  setEquationFullscreen(false);
                }}
                aria-label="Close full-screen equation"
              >
                <X size={16} />
              </button>
            </div>
            <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, padding: '34px 22px' }}>
              {ast ? (
                <>
                  <MathTypeset node={ast} size="xl" />
                  {substitutedAst && (
                    <div style={{ paddingTop: 18, borderTop: '1px solid var(--line)', width: '100%', display: 'flex', justifyContent: 'center' }}>
                      <MathTypeset node={substitutedAst} size="lg" interactive={false} />
                    </div>
                  )}
                </>
              ) : (
                <div className="eq-group" style={{ fontSize: 24, justifyContent: 'center' }}>
                  {tokens?.map((t, i) => (
                    <span key={i} style={{ color: t.color ?? 'var(--ink)', padding: '0 4px' }}>{t.text}</span>
                  ))}
                </div>
              )}
              <div style={{ fontSize: 12.5, color: 'var(--muted)', textAlign: 'center', maxWidth: 520 }}>
                Tap any highlighted symbol to inspect its physical meaning, SI units, recursive expansion, assumptions, and connected phenomena.
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
