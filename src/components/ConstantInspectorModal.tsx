import React, { useEffect, useState } from 'react';
import { Volume2, X, ArrowLeft, ArrowRight } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { SYMBOL_REGISTRY } from '../data/symbolRegistry';
import { MathTypeset } from './MathTypeset';
import { speakTerm } from './LexiconPopover';

export const ConstantInspectorModal: React.FC = () => {
  const { activeSymbolId, openSymbolInspector, states, manyWorlds, transitionToTerritory } = useConsilience();
  const [trail, setTrail] = useState<string[]>([]);

  useEffect(() => {
    if (!activeSymbolId) {
      setTrail([]);
      return;
    }
    setTrail((prev) => (prev[prev.length - 1] === activeSymbolId ? prev : [...prev, activeSymbolId]));
  }, [activeSymbolId]);

  if (!activeSymbolId) return null;
  const def = SYMBOL_REGISTRY[activeSymbolId];
  if (!def) return null;

  const liveValue = def.getValue ? def.getValue(states, manyWorlds.multiplier) : '—';

  const handleBack = () => {
    if (trail.length > 1) {
      const next = trail.slice(0, -1);
      setTrail(next);
      openSymbolInspector(next[next.length - 1]);
    }
  };

  return (
    <aside className="lexicon-popover" role="dialog" aria-label={`Constant inspector for ${def.name}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <div>
          <div className="mono" style={{ fontSize: 10, color: 'var(--c-phase)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
            Expand Every Constant
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4 }}>
            <span className="serif" style={{ fontSize: 34, fontStyle: 'italic', color: def.color, lineHeight: 1 }}>
              {def.symbol}
            </span>
            <h3 className="serif" style={{ margin: 0, fontSize: 21, fontWeight: 400 }}>{def.name}</h3>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, color: 'var(--muted)', fontSize: 11.5, marginTop: 3 }}>
            <span className="mono">{def.ipa}</span>
            <span>· {def.phonetic}</span>
            <button onClick={() => speakTerm(def.name)} style={{ padding: '2px 6px' }} title="Pronounce name">
              <Volume2 size={11} />
            </button>
          </div>
        </div>
        <button onClick={() => openSymbolInspector(null)} aria-label="Close inspector">
          <X size={14} />
        </button>
      </div>

      {/* Breadcrumb trail for recursive constant exploration */}
      {trail.length > 1 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 11 }}>
          <button onClick={handleBack} style={{ padding: '2px 7px', fontSize: 10.5 }}>
            <ArrowLeft size={10} style={{ verticalAlign: '-1px', marginRight: 3 }} /> Back
          </button>
          {trail.map((id, i) => (
            <span key={`${id}-${i}`} className="mono" style={{ color: i === trail.length - 1 ? 'var(--c-sine)' : 'var(--dim)' }}>
              {i > 0 ? '→ ' : ''}
              {SYMBOL_REGISTRY[id]?.symbol ?? id}
            </span>
          ))}
        </div>
      )}

      {/* Live numerical readout + role */}
      <div className="telemetry-grid">
        <div className="telemetry-cell">
          <span className="t-label">Live Value</span>
          <span className="t-value" style={{ color: def.color, fontSize: 12.5 }}>{liveValue}</span>
        </div>
        <div className="telemetry-cell">
          <span className="t-label">Units</span>
          <span className="t-value" style={{ fontSize: 11.5 }}>{def.units}</span>
        </div>
        <div className="telemetry-cell">
          <span className="t-label">Status</span>
          <span className="t-value" style={{ fontSize: 11.5, color: def.adjustable ? 'var(--c-sine)' : 'var(--c-phase)' }}>
            {def.adjustable ? 'Adjustable' : 'Fixed Constant'}
          </span>
        </div>
        <div className="telemetry-cell">
          <span className="t-label">Role</span>
          <span className="t-value" style={{ fontSize: 11 }}>{def.role}</span>
        </div>
      </div>

      <p style={{ margin: 0, fontSize: 13, color: 'var(--ink)', lineHeight: 1.5 }}>{def.meaning}</p>

      {/* Recursive expanded expression */}
      {def.expandedAst && (
        <div style={{ background: 'var(--bg)', border: '1px solid var(--line-strong)', borderRadius: 8, padding: '12px 14px' }}>
          <div className="mono" style={{ fontSize: 9.5, color: 'var(--c-sine)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 8 }}>
            Expanded Expression (click any symbol to recurse)
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', padding: '6px 0' }}>
            <MathTypeset node={def.expandedAst} size="lg" />
          </div>
          {def.expandedCaption && (
            <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8 }}>{def.expandedCaption}</div>
          )}
        </div>
      )}

      {/* Quick recursive child pills */}
      {def.childIds && def.childIds.length > 0 && (
        <div>
          <div className="mono" style={{ fontSize: 9.5, color: 'var(--dim)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 5 }}>
            Explore Inside
          </div>
          <div className="vocab-chips">
            {def.childIds.map((cid) => {
              const child = SYMBOL_REGISTRY[cid];
              if (!child) return null;
              return (
                <button key={cid} className="vocab-chip" onClick={() => openSymbolInspector(cid)}>
                  {child.symbol} · {child.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
        <div className="mono" style={{ fontSize: 9.5, color: 'var(--dim)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>
          Assumptions & Limitations
        </div>
        <p style={{ margin: 0, fontSize: 12, color: 'var(--muted)' }}>{def.assumptions}</p>
        <p style={{ margin: '6px 0 0', fontSize: 11.5, color: 'var(--dim)' }}>{def.adjustableNote}</p>
      </div>

      <div>
        <div className="mono" style={{ fontSize: 9.5, color: 'var(--dim)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 5 }}>
          Related Phenomena
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
          {def.relatedPhenomena.map((rel) => (
            <button
              key={rel.label}
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              onClick={() => {
                openSymbolInspector(null);
                transitionToTerritory(rel.territory);
              }}
            >
              <span>{rel.label}</span>
              <ArrowRight size={11} />
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
