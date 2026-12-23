import React, { useMemo } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { evalManyWorlds, fmt } from '../engine/mathKernel';
import { audioEngine } from '../engine/audioEngine';
import { MathTypeset, mFrac, mGroup, mNum, mOp, mSym } from '../components/MathTypeset';

export const ManyWorldsView: React.FC = () => {
  const {
    manyWorlds,
    updateManyWorlds,
    openSymbolInspector,
    transitionToTerritory,
    updateTerritory,
    audioEnabled,
    toggleAudio,
  } = useConsilience();

  const m = manyWorlds.multiplier;
  const worlds = useMemo(() => evalManyWorlds(m), [m]);
  const stringWorld = worlds.find((w) => w.id === 'string');

  // If audio enabled, play the live guitar string frequency
  React.useEffect(() => {
    if (!audioEnabled || !stringWorld) return;
    audioEngine.updateDualTone({ freq1: stringWorld.outputValue, freq2: stringWorld.outputValue, gain: 0.22 });
  }, [audioEnabled, stringWorld]);

  const normPct = Math.min(100, Math.max(4, (1 / m / 4) * 100));

  return (
    <div className="full-view">
      <div className="view-toolbar">
        <div>
          <h1 className="serif" style={{ margin: 0, fontSize: 22, fontWeight: 400 }}>One Relationship, Many Worlds</h1>
          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
            Eight unrelated phenomena sharing one exact mathematical law: <strong style={{ color: 'var(--c-sine)' }}>x · y = k</strong>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 210 }}>
            <span className="mono" style={{ fontSize: 11, color: 'var(--c-phase)' }}>Input ×{fmt(m, 2)}</span>
            <input
              type="range"
              min={0.25}
              max={4}
              step={0.05}
              value={m}
              style={{ '--slider-color': 'var(--c-phase)' } as React.CSSProperties}
              onChange={(e) => updateManyWorlds({ multiplier: Number(e.target.value) })}
              aria-label="Shared dimensionless multiplier"
            />
          </div>
          <div className="toggle-pills">
            {[0.5, 1, 2, 3, 4].map((v) => (
              <button
                key={v}
                className={Math.abs(m - v) < 0.03 ? 'is-active' : ''}
                onClick={() => updateManyWorlds({ multiplier: v })}
              >
                ×{v}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="epistemic-banner">
        <strong className="mono" style={{ color: 'var(--ep-speculation)', marginRight: 6 }}>EPISTEMIC DISTINCTION</strong>
        Shared mathematical structure (<MathTypeset size="sm" interactive={false} node={mGroup(mSym('y'), mOp('='), mFrac(mSym('k'), mSym('x')))} />) does <strong>not</strong> imply the same physical mechanism — discrete sharing, acoustic standing waves, gas collisions, and quantum wave-particle duality obey completely different physics with identical scaling ratios.
      </div>

      <div className="mw-scroll">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, background: 'var(--surface)', border: '1px solid var(--line-strong)', borderRadius: 10, padding: '12px 16px' }}>
          <MathTypeset
            size="lg"
            node={mGroup(
              mSym('y', { color: '#6ee7c8' }),
              mOp('='),
              mFrac(mSym('k', { symbolId: 'k', color: '#f5c27b' }), mSym('x', { symbolId: 'x', color: '#7db2ff' })),
              mOp('⇒'),
              mFrac(mSym('y', { color: '#6ee7c8' }), mNum('y₀')),
              mOp('='),
              mFrac(mNum('1'), mNum(fmt(m, 2), '#f5c27b')),
              mOp('='),
              mNum(`${fmt(1 / m, 2)}×`, '#6ee7c8')
            )}
          />
          <button
            className="btn-primary"
            onClick={() => {
              updateTerritory('power-law', { k: 12, x: Number((2 * m).toFixed(2)), n: -1, compareThree: false, manifestationId: 'generic' });
              transitionToTerritory('power-law', `Carried shared multiplier ×${fmt(m, 2)} directly into Universal Power Laws.`);
            }}
          >
            Open in Power-Law Instrument <ArrowRight size={12} style={{ verticalAlign: '-2px' }} />
          </button>
        </div>

        <div className="mw-grid">
          {worlds.map((w) => (
            <article key={w.id} className="mw-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 6 }}>
                <span className="mono" style={{ fontSize: 9.5, color: 'var(--c-phase)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                  {w.domain}
                </span>
                <span className="mono" style={{ fontSize: 10.5, color: 'var(--dim)' }}>{w.constantLabel}</span>
              </div>

              <h3 className="serif" style={{ margin: 0, fontSize: 19, fontWeight: 400 }}>{w.title}</h3>

              {/* Compact normalized visual bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--muted)', marginBottom: 4 }}>
                  <span>Normalized output: <strong className="mono" style={{ color: 'var(--c-sine)' }}>{fmt(w.normalized, 2)}×</strong></span>
                  <span className="mono">×{fmt(m, 2)} in</span>
                </div>
                <div className="mw-bar-track">
                  <div className="mw-bar-fill" style={{ width: `${normPct}%` }} />
                </div>
              </div>

              <div className="telemetry-grid">
                <div className="telemetry-cell">
                  <span className="t-label">{w.inputLabel}</span>
                  <span className="t-value" style={{ fontSize: 12.5, color: 'var(--c-cosine)' }}>
                    {w.formatValue(w.inputValue)} {w.inputUnit}
                  </span>
                </div>
                <div className="telemetry-cell">
                  <span className="t-label">{w.outputLabel}</span>
                  <span className="t-value" style={{ fontSize: 12.5, color: 'var(--c-sine)' }}>
                    {w.formatValue(w.outputValue)} {w.outputUnit}
                  </span>
                </div>
              </div>

              <p style={{ margin: 0, fontSize: 11.5, color: 'var(--muted)', lineHeight: 1.4 }}>{w.mechanismNote}</p>

              <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
                <button style={{ flex: 1, fontSize: 11 }} onClick={() => openSymbolInspector(w.symbolId)}>
                  Expand k →
                </button>
                {w.id === 'string' && (
                  <button
                    className={audioEnabled ? 'is-active' : ''}
                    onClick={toggleAudio}
                    title="Hear live musical string pitch"
                    style={{ fontSize: 11 }}
                  >
                    <Volume2 size={12} style={{ verticalAlign: '-2px' }} />
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
