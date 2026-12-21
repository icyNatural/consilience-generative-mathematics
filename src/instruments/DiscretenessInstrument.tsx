import React, { useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { fmt, gcd, modChordPairs, pascalRowMod, TAU } from '../engine/mathKernel';
import { PALETTE, syncCanvasSize } from '../engine/viewport2d';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';

export const DiscretenessInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, dockOpen } = useConsilience();
  const s = states.discreteness;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!s.animateK || s.mode !== 'mod-circle') return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      updateTerritory('discreteness', { multiplierK: Number(((s.multiplierK + dt * 0.35) % 10).toFixed(3)) });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [s.animateK, s.mode, s.multiplierK, updateTerritory]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);

    if (s.mode === 'mod-circle') {
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) * 0.41;

      ctx.strokeStyle = 'rgba(141,163,160,0.32)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, TAU);
      ctx.stroke();

      const pairs = modChordPairs(s.modulusM, s.multiplierK);
      ctx.save();
      ctx.lineWidth = s.modulusM > 160 ? 0.75 : 1.05;
      for (const [i, j] of pairs) {
        const a1 = (TAU * i) / s.modulusM - Math.PI / 2;
        const a2 = (TAU * j) / s.modulusM - Math.PI / 2;
        const hue = 158 + (i / s.modulusM) * 65;
        ctx.strokeStyle = `hsla(${hue}, 74%, 70%, 0.48)`;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
        ctx.lineTo(cx + Math.cos(a2) * r, cy + Math.sin(a2) * r);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Pascal's Triangle mod p
      const rows = pascalRowMod(s.pascalRows, s.pascalMod);
      const cell = Math.min((w - 40) / s.pascalRows, (h - 40) / s.pascalRows);
      const topY = (h - s.pascalRows * cell) / 2 + cell * 0.5;
      rows.forEach((row, r) => {
        const rowX0 = w / 2 - (row.length * cell) / 2;
        row.forEach((val, c) => {
          const x = rowX0 + c * cell + cell * 0.5;
          const y = topY + r * cell;
          const nonzero = val !== 0;
          ctx.fillStyle = nonzero
            ? val === 1
              ? PALETTE.sine
              : val === 2
                ? PALETTE.phase
                : PALETTE.second
            : 'rgba(255,255,255,0.06)';
          ctx.beginPath();
          ctx.arc(x, y, Math.max(2, cell * 0.36), 0, TAU);
          ctx.fill();
        });
      });
    }
  }, [s]);

  const isIntK = Math.abs(s.multiplierK - Math.round(s.multiplierK)) < 0.01;
  const gVal = isIntK ? gcd(Math.round(s.multiplierK), s.modulusM) : null;

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Discreteness</h1>
            <span className="stage-subtitle">Modular multiplication envelopes & Pascal’s triangle mod p</span>
          </div>
          <div className="segmented">
            <button className={s.mode === 'mod-circle' ? 'is-active' : ''} onClick={() => updateTerritory('discreteness', { mode: 'mod-circle' })}>Modular Circle</button>
            <button className={s.mode === 'pascal' ? 'is-active' : ''} onClick={() => updateTerritory('discreteness', { mode: 'pascal' })}>Pascal mod p</button>
          </div>
        </div>

        <div className="canvas-region">
          <div className="canvas-frame">
            <span className="canvas-badge">
              {s.mode === 'mod-circle' ? `i ↦ (${fmt(s.multiplierK, 2)}·i) mod ${s.modulusM}` : `Pascal C(r, c) mod ${s.pascalMod}`}
            </span>
            <canvas ref={canvasRef} aria-label="Modular multiplication circle and Pascal fractal" />
            <span className="canvas-hint">
              {s.mode === 'mod-circle' ? 'k=2 cardioid · k=3 nephroid · straight discrete lines weave smooth caustics' : 'Prime moduli (2, 3, 5) reveal self-similar Sierpiński structure'}
            </span>
          </div>
        </div>

        <InteractiveEquation
          tokens={
            s.mode === 'mod-circle'
              ? [
                  { text: 'f(i) = (' },
                  { text: fmt(s.multiplierK, 2), symbol: 'modK', color: 'var(--c-phase)' },
                  { text: `· i) mod ${s.modulusM}` },
                  { text: gVal !== null ? ` | gcd = ${gVal} (${gVal === 1 ? 'bijection' : 'many-to-one'})` : '', color: 'var(--c-sine)' },
                ]
              : [{ text: `C(r, c) mod ${s.pascalMod}`, color: 'var(--c-sine)' }, { text: ` | ${s.pascalRows} rows` }]
          }
        />
        <TransitionRail territoryId="discreteness" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading">
              <span>Parameters</span>
              <button onClick={() => resetTerritory('discreteness')} style={{ padding: '2px 7px', fontSize: 10 }}><RotateCcw size={10} /> Reset</button>
            </div>
            {s.mode === 'mod-circle' ? (
              <>
                <button className="btn-primary" style={{ marginBottom: 10 }} onClick={() => updateTerritory('discreteness', { animateK: !s.animateK })}>
                  {s.animateK ? <Pause size={12} /> : <Play size={12} />} {s.animateK ? 'Pause Sweep' : 'Sweep k'}
                </button>
                <DockSlider label="Multiplier k" value={s.multiplierK} min={1} max={10} step={0.01} color="var(--c-phase)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('discreteness', { multiplierK: v, animateK: false })} />
                <DockSlider label="Modulus m" value={s.modulusM} min={16} max={240} step={4} color="var(--c-sine)" onChange={(v) => updateTerritory('discreteness', { modulusM: v })} />
                <div className="toggle-pills">
                  {[2, 3, 4, 5, 6].map((k) => (
                    <button key={k} onClick={() => updateTerritory('discreteness', { multiplierK: k, animateK: false })}>k={k}</button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <DockSlider label="Rows" value={s.pascalRows} min={6} max={32} step={1} color="var(--c-sine)" onChange={(v) => updateTerritory('discreteness', { pascalRows: v })} />
                <DockSlider label="Modulus p" value={s.pascalMod} min={2} max={7} step={1} color="var(--c-phase)" onChange={(v) => updateTerritory('discreteness', { pascalMod: v })} />
                <div className="toggle-pills">
                  {[2, 3, 4, 5, 6].map((m) => (
                    <button key={m} className={s.pascalMod === m ? 'is-active' : ''} onClick={() => updateTerritory('discreteness', { pascalMod: m })}>mod {m}</button>
                  ))}
                </div>
              </>
            )}
          </div>
          {disclosure === 'derivation' && (
            <div className="dock-section"><div className="dock-heading"><span>Derivation</span></div><div className="derivation-box">{TERRITORY_MAP.discreteness.derivation}</div></div>
          )}
          <InquirySection territoryId="discreteness" />
        </aside>
      )}
    </>
  );
};
