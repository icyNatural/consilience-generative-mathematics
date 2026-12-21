import React, { useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { clamp, degToRad, equalTemperamentRatio, fmt, gcd, TAU } from '../engine/mathKernel';
import { drawCurve, drawHandle, getPointerPos, PALETTE, syncCanvasSize } from '../engine/viewport2d';
import { audioEngine } from '../engine/audioEngine';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';

export const ProportionalityInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, audioEnabled, dockOpen } = useConsilience();
  const s = states.proportionality;
  const lissRef = useRef<HTMLCanvasElement | null>(null);
  const monoRef = useRef<HTMLCanvasElement | null>(null);
  const timeRef = useRef(0);
  const draggingMono = useRef(false);

  const ratio = s.p / s.q;
  const g = gcd(s.p, s.q);
  const et = equalTemperamentRatio(ratio);

  useEffect(() => {
    if (!audioEnabled) return;
    const secondFreq = s.showEqualTemp ? s.baseFreq * et.etRatio : s.baseFreq * ratio;
    audioEngine.updateDualTone({ freq1: s.baseFreq, freq2: secondFreq, gain: 0.25 });
  }, [audioEnabled, s.baseFreq, s.showEqualTemp, et.etRatio, ratio]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (s.running) timeRef.current += dt;

      // Lissajous canvas
      const lc = lissRef.current;
      if (lc) {
        const ctx = lc.getContext('2d');
        if (ctx) {
          const { width: w, height: h } = syncCanvasSize(lc);
          ctx.clearRect(0, 0, w, h);
          const cx = w / 2;
          const cy = h / 2;
          const r = Math.min(w, h) * 0.36;
          const delta = degToRad(s.phaseDeg) + (s.running ? timeRef.current * 0.35 : 0);

          // Bounding frame
          ctx.strokeStyle = 'rgba(141,163,160,0.16)';
          ctx.strokeRect(cx - r, cy - r, r * 2, r * 2);

          const pts = [];
          const N = 420;
          for (let i = 0; i <= N; i++) {
            const u = (TAU * i) / N;
            pts.push({
              x: cx + Math.sin(s.p * u + delta) * r,
              y: cy - Math.sin(s.q * u) * r,
            });
          }
          drawCurve(ctx, pts, PALETTE.sine, 2.2, [], true);

          const headT = (timeRef.current * 0.38) % TAU;
          const hx = cx + Math.sin(s.p * headT + delta) * r;
          const hy = cy - Math.sin(s.q * headT) * r;
          drawHandle(ctx, hx, hy, PALETTE.phase, 5.5, true);
          drawHandle(ctx, hx, cy + r + 14, PALETTE.cosine, 3.5);
          drawHandle(ctx, cx - r - 14, hy, PALETTE.sine, 3.5);
        }
      }

      // Monochord string canvas
      const mc = monoRef.current;
      if (mc) {
        const ctx = mc.getContext('2d');
        if (ctx) {
          const { width: w, height: h } = syncCanvasSize(mc);
          ctx.clearRect(0, 0, w, h);
          const pad = 28;
          const sw = w - pad * 2;
          const sy = h * 0.45;
          const bridgeFrac = clamp(s.p / (s.p + s.q), 0.12, 0.88);
          const bx = pad + sw * bridgeFrac;

          // Base soundboard
          ctx.strokeStyle = 'rgba(196,210,207,0.28)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(pad, sy + 36);
          ctx.lineTo(w - pad, sy + 36);
          ctx.stroke();

          // Left vibrating string segment
          const drawVib = (x1: number, x2: number, color: string, freqMul: number) => {
            const pts = [];
            for (let i = 0; i <= 60; i++) {
              const u = i / 60;
              const env = Math.sin(Math.PI * u);
              const vib = Math.sin(timeRef.current * 14 * freqMul) * 18 * env;
              pts.push({ x: x1 + u * (x2 - x1), y: sy + vib });
            }
            drawCurve(ctx, pts, color, 2.2);
          };
          drawVib(pad, bx, PALETTE.cosine, s.q / s.p);
          drawVib(bx, w - pad, PALETTE.sine, 1);

          // Bridge wedge
          ctx.fillStyle = PALETTE.phase;
          ctx.beginPath();
          ctx.moveTo(bx, sy);
          ctx.lineTo(bx - 7, sy + 36);
          ctx.lineTo(bx + 7, sy + 36);
          ctx.closePath();
          ctx.fill();

          ctx.font = '11px "JetBrains Mono", monospace';
          ctx.fillStyle = PALETTE.cosine;
          ctx.textAlign = 'center';
          ctx.fillText(`L₁ = ${s.p} parts`, (pad + bx) / 2, sy + 56);
          ctx.fillStyle = PALETTE.sine;
          ctx.fillText(`L₂ = ${s.q} parts`, (bx + w - pad) / 2, sy + 56);
          ctx.fillStyle = PALETTE.phase;
          ctx.fillText(`Ratio ${s.p / g}:${s.q / g} (${fmt(ratio, 3)})`, w / 2, h - 18);
          ctx.textAlign = 'left';
        }
      }

      if (s.running) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [s, g, ratio]);

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Proportionality</h1>
            <span className="stage-subtitle">Integer ratios in space (Lissajous), strings & harmony</span>
          </div>
          <div className="toggle-pills">
            {[
              { label: 'Unison 1:1', p: 1, q: 1 },
              { label: 'Octave 2:1', p: 2, q: 1 },
              { label: 'Fifth 3:2', p: 3, q: 2 },
              { label: 'Fourth 4:3', p: 4, q: 3 },
              { label: 'Maj 3rd 5:4', p: 5, q: 4 },
            ].map((it) => (
              <button key={it.label} className={s.p === it.p && s.q === it.q ? 'is-active' : ''} onClick={() => updateTerritory('proportionality', { p: it.p, q: it.q })}>
                {it.label}
              </button>
            ))}
          </div>
        </div>

        <div className="canvas-region">
          <div className="canvas-split even">
            <div className="canvas-frame">
              <span className="canvas-badge">Lissajous Curve · {s.p / g}:{s.q / g}</span>
              <canvas ref={lissRef} aria-label="Lissajous harmonic ratio curve" />
              <span className="canvas-hint">Horizontal p={s.p} cycles vs vertical q={s.q} cycles</span>
            </div>
            <div className="canvas-frame">
              <span className="canvas-badge">Vibrating Monochord Split</span>
              <canvas
                ref={monoRef}
                onPointerDown={(e) => {
                  draggingMono.current = true;
                  e.currentTarget.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (!draggingMono.current) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const p = getPointerPos(e.currentTarget, e.nativeEvent);
                  const frac = clamp((p.x - 28) / Math.max(1, rect.width - 56), 0.12, 0.88);
                  const np = Math.max(1, Math.min(9, Math.round(frac * 10)));
                  const nq = Math.max(1, Math.min(9, 10 - np));
                  updateTerritory('proportionality', { p: np, q: nq });
                }}
                onPointerUp={() => (draggingMono.current = false)}
                aria-label="Interactive monochord bridge divider"
              />
              <span className="canvas-hint">Drag the gold bridge to divide the string</span>
            </div>
          </div>
        </div>

        <InteractiveEquation
          tokens={[
            { text: 'x = sin(' },
            { text: `${s.p}`, symbol: 'ratio', color: 'var(--c-cosine)', meaning: `Horizontal frequency multiplier p = ${s.p}.` },
            { text: 't + δ),  y = sin(' },
            { text: `${s.q}`, symbol: 'ratio', color: 'var(--c-sine)', meaning: `Vertical frequency multiplier q = ${s.q}.` },
            { text: 't)  |  p/q =' },
            { text: fmt(ratio, 3), color: 'var(--c-phase)' },
          ]}
        />
        <TransitionRail territoryId="proportionality" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading"><span>Transport</span></div>
            <div className="transport-row">
              <button className="btn-primary" onClick={() => updateTerritory('proportionality', { running: !s.running })}>
                {s.running ? <Pause size={12} /> : <Play size={12} />} {s.running ? 'Pause' : 'Play'}
              </button>
              <button onClick={() => resetTerritory('proportionality')}><RotateCcw size={12} /> Reset</button>
            </div>
          </div>

          <div className="dock-section">
            <div className="dock-heading"><span>Ratio Controls</span></div>
            <DockSlider label="Numerator p" value={s.p} min={1} max={9} step={1} color="var(--c-cosine)" onChange={(v) => updateTerritory('proportionality', { p: v })} />
            <DockSlider label="Denominator q" value={s.q} min={1} max={9} step={1} color="var(--c-sine)" onChange={(v) => updateTerritory('proportionality', { q: v })} />
            <DockSlider label="Phase offset δ" value={s.phaseDeg} min={0} max={360} step={1} unit="°" color="var(--c-phase)" onChange={(v) => updateTerritory('proportionality', { phaseDeg: v })} />
            <DockSlider label="Audio Base Hz" value={s.baseFreq} min={110} max={440} step={1} unit=" Hz" color="var(--c-scale)" onChange={(v) => updateTerritory('proportionality', { baseFreq: v })} />
            <div className="toggle-pills" style={{ marginTop: 8 }}>
              <button className={!s.showEqualTemp ? 'is-active' : ''} onClick={() => updateTerritory('proportionality', { showEqualTemp: false })}>Just Intonation</button>
              <button className={s.showEqualTemp ? 'is-active' : ''} onClick={() => updateTerritory('proportionality', { showEqualTemp: true })}>Equal Temperament</button>
            </div>
          </div>

          <div className="dock-section">
            <div className="dock-heading"><span>Interval Telemetry</span></div>
            <div className="telemetry-grid">
              <div className="telemetry-cell"><span className="t-label">Reduced Ratio</span><span className="t-value">{s.p / g} : {s.q / g}</span></div>
              <div className="telemetry-cell"><span className="t-label">Nearest Semitones</span><span className="t-value">{et.semitones} st</span></div>
              <div className="telemetry-cell"><span className="t-label">Just vs ET Error</span><span className="t-value">{fmt(et.centsOff, 2)}¢</span></div>
              <div className="telemetry-cell"><span className="t-label">Decimal Ratio</span><span className="t-value">{fmt(ratio, 4)}</span></div>
            </div>
          </div>

          {disclosure === 'derivation' && (
            <div className="dock-section"><div className="dock-heading"><span>Derivation</span></div><div className="derivation-box">{TERRITORY_MAP.proportionality.derivation}</div></div>
          )}
          <InquirySection territoryId="proportionality" liveNote={`ET offset from pure ${s.p / g}:${s.q / g} is ${fmt(et.centsOff, 1)} cents.`} />
        </aside>
      )}
    </>
  );
};
