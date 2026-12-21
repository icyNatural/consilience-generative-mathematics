import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { clamp, fmt, riemannSum, rk4HarmonicStep } from '../engine/mathKernel';
import { drawArrow, drawCurve, drawGrid, drawHandle, getPointerPos, PALETTE, syncCanvasSize, WorldTransform } from '../engine/viewport2d';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';

export const ContinuousChangeInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, dockOpen } = useConsilience();
  const s = states['continuous-change'];
  const calcRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef<HTMLCanvasElement | null>(null);
  const [seedPoint, setSeedPoint] = useState<{ x: number; v: number }>({ x: 1.4, v: 0.2 });

  const evalFn = (x: number): number => {
    if (s.fnKind === 'quadratic') return 0.45 * x * x - 0.8;
    if (s.fnKind === 'exp') return 0.35 * Math.exp(x * 0.65);
    return Math.sin(x * 1.4);
  };
  const evalDeriv = (x: number): number => {
    if (s.fnKind === 'quadratic') return 0.9 * x;
    if (s.fnKind === 'exp') return 0.35 * 0.65 * Math.exp(x * 0.65);
    return 1.4 * Math.cos(x * 1.4);
  };

  // Left: Calculus Secant/Tangent + Riemann Integral
  useEffect(() => {
    const canvas = calcRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);
    const xf = new WorldTransform(w / 2, h * 0.56, w / 6.2, h / 4.2);
    drawGrid(ctx, w, h, xf, 1, disclosure === 'notation' || disclosure === 'derivation');

    // Riemann rectangles from 0 -> x (or x -> 0)
    if (s.showIntegral) {
      const a = Math.min(0, s.x);
      const b = Math.max(0, s.x);
      const n = Math.max(1, Math.round(s.riemannN));
      const step = (b - a) / n;
      ctx.save();
      for (let i = 0; i < n; i++) {
        const mid = a + (i + 0.5) * step;
        const val = evalFn(mid);
        const p1 = xf.toScreen(a + i * step, Math.max(0, val));
        const p2 = xf.toScreen(a + (i + 1) * step, Math.min(0, val));
        ctx.fillStyle = val >= 0 ? 'rgba(110,231,200,0.22)' : 'rgba(230,149,198,0.22)';
        ctx.strokeStyle = val >= 0 ? 'rgba(110,231,200,0.45)' : 'rgba(230,149,198,0.45)';
        ctx.lineWidth = 1;
        ctx.fillRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
        ctx.strokeRect(p1.x, p1.y, p2.x - p1.x, p2.y - p1.y);
      }
      ctx.restore();
    }

    // Function curve
    const pts = Array.from({ length: 200 }, (_, i) => {
      const x = -3 + (i / 199) * 6;
      return xf.toScreen(x, evalFn(x));
    });
    drawCurve(ctx, pts, PALETTE.sine, 2.4);

    // Secant line and true tangent
    const fx = evalFn(s.x);
    const fx2 = evalFn(s.x + s.dx);
    const secSlope = (fx2 - fx) / Math.max(0.01, s.dx);
    const tanSlope = evalDeriv(s.x);

    if (s.showTangent) {
      drawCurve(
        ctx,
        [xf.toScreen(s.x - 1.2, fx - tanSlope * 1.2), xf.toScreen(s.x + 1.2, fx + tanSlope * 1.2)],
        PALETTE.result,
        1.8,
        [5, 4]
      );
      drawCurve(
        ctx,
        [xf.toScreen(s.x - 0.8, fx - secSlope * 0.8), xf.toScreen(s.x + s.dx + 0.6, fx + secSlope * (s.dx + 0.6))],
        PALETTE.phase,
        2
      );
    }

    drawHandle(ctx, xf.toScreen(s.x, fx).x, xf.toScreen(s.x, fx).y, PALETTE.sine, 6, true, 'x');
    drawHandle(ctx, xf.toScreen(s.x + s.dx, fx2).x, xf.toScreen(s.x + s.dx, fx2).y, PALETTE.phase, 5.2, false, 'x+Δx');
  }, [s, disclosure]);

  // Right: RK4 Phase Portrait (x, dx/dt)
  useEffect(() => {
    const canvas = phaseRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);
    const scale = Math.min(w, h) * 0.2;
    const xf = new WorldTransform(w / 2, h / 2, scale, scale * 0.62);
    drawGrid(ctx, w, h, xf, 1, false);

    // Vector field arrows
    for (let gx = -2.2; gx <= 2.21; gx += 0.55) {
      for (let gv = -2.8; gv <= 2.81; gv += 0.7) {
        const dx = gv;
        const dv = -2 * s.damping * s.omega0 * gv - s.omega0 * s.omega0 * gx;
        const mag = Math.max(0.01, Math.hypot(dx, dv));
        const p1 = xf.toScreen(gx, gv);
        const len = Math.min(14, 5 + mag * 1.4);
        const ang = Math.atan2(-dv * 0.62, dx);
        drawArrow(ctx, p1.x, p1.y, p1.x + Math.cos(ang) * len, p1.y + Math.sin(ang) * len, 'rgba(141,163,160,0.35)', 1, 4);
      }
    }

    // RK4 Trajectory from seedPoint
    let cur = { x: seedPoint.x, v: seedPoint.v };
    const traj = [xf.toScreen(cur.x, cur.v)];
    for (let i = 0; i < 420; i++) {
      cur = rk4HarmonicStep(cur, 0.025, s.omega0, s.damping);
      traj.push(xf.toScreen(cur.x, cur.v));
    }
    drawCurve(ctx, traj, PALETTE.phase, 2.2, [], true);
    const startP = xf.toScreen(seedPoint.x, seedPoint.v);
    drawHandle(ctx, startP.x, startP.y, PALETTE.sine, 6, true, 'x₀,v₀');

    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('position x →', w - 82, h / 2 - 8);
    ctx.fillText('velocity dx/dt ↑', w / 2 + 8, 18);
  }, [s.damping, s.omega0, seedPoint]);

  const secant = (evalFn(s.x + s.dx) - evalFn(s.x)) / Math.max(0.001, s.dx);
  const tangent = evalDeriv(s.x);
  const area = riemannSum(evalFn, 0, s.x, s.riemannN);

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Continuous Change</h1>
            <span className="stage-subtitle">Secant→tangent, Riemann integral & RK4 phase portrait</span>
          </div>
          <div className="toggle-pills">
            {(['sine', 'quadratic', 'exp'] as const).map((fn) => (
              <button key={fn} className={s.fnKind === fn ? 'is-active' : ''} onClick={() => updateTerritory('continuous-change', { fnKind: fn })}>
                {fn === 'sine' ? 'sin(1.4x)' : fn === 'quadratic' ? '0.45x²−0.8' : '0.35e^(0.65x)'}
              </button>
            ))}
          </div>
        </div>

        <div className="canvas-region">
          <div className="canvas-split even">
            <div className="canvas-frame">
              <span className="canvas-badge">Derivative & Riemann Integral</span>
              <canvas ref={calcRef} aria-label="Secant, tangent, and Riemann sum calculus view" />
              <span className="canvas-hint">Shrink Δx to merge gold secant into dashed tangent</span>
            </div>
            <div className="canvas-frame">
              <span className="canvas-badge">Phase Portrait · (x, dx/dt)</span>
              <canvas
                ref={phaseRef}
                onPointerDown={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const p = getPointerPos(e.currentTarget, e.nativeEvent);
                  const sc = Math.min(rect.width, rect.height) * 0.2;
                  setSeedPoint({
                    x: clamp((p.x - rect.width / 2) / sc, -2.3, 2.3),
                    v: clamp((rect.height / 2 - p.y) / (sc * 0.62), -3.2, 3.2),
                  });
                }}
                aria-label="Interactive RK4 oscillator phase portrait"
              />
              <span className="canvas-hint">Click anywhere to spawn a new RK4 trajectory</span>
            </div>
          </div>
        </div>

        <InteractiveEquation
          tokens={[
            { text: 'Δy/Δx =' },
            { text: fmt(secant, 3), symbol: 'deriv', color: 'var(--c-phase)' },
            { text: ' → f′(x) =' },
            { text: fmt(tangent, 3), color: 'var(--c-result)' },
            { text: ' | ∫₀ˣ f ≈' },
            { text: fmt(area, 3), symbol: 'integral', color: 'var(--c-sine)' },
          ]}
        />
        <TransitionRail territoryId="continuous-change" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading">
              <span>Calculus & ODE</span>
              <button onClick={() => resetTerritory('continuous-change')} style={{ padding: '2px 7px', fontSize: 10 }}><RotateCcw size={10} /> Reset</button>
            </div>
            <DockSlider label="Position x" value={s.x} min={-2.2} max={2.2} step={0.05} color="var(--c-sine)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('continuous-change', { x: v })} />
            <DockSlider label="Secant step Δx" value={s.dx} min={0.02} max={1.2} step={0.02} color="var(--c-phase)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('continuous-change', { dx: v })} />
            <DockSlider label="Riemann slices n" value={s.riemannN} min={1} max={48} step={1} color="var(--c-second)" onChange={(v) => updateTerritory('continuous-change', { riemannN: v })} />
            <DockSlider label="ODE damping ζ" value={s.damping} min={0} max={0.9} step={0.02} color="var(--c-second)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('continuous-change', { damping: v })} />
            <DockSlider label="Natural ω₀" value={s.omega0} min={0.8} max={4.0} step={0.1} color="var(--c-cosine)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('continuous-change', { omega0: v })} />
          </div>
          <div className="dock-section">
            <div className="dock-heading"><span>Telemetry</span></div>
            <div className="telemetry-grid">
              <div className="telemetry-cell"><span className="t-label">Secant Slope</span><span className="t-value">{fmt(secant, 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">Exact f′(x)</span><span className="t-value">{fmt(tangent, 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">Integral Est.</span><span className="t-value">{fmt(area, 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">Energy Mode</span><span className="t-value">{s.damping === 0 ? 'Conserved' : 'Damped'}</span></div>
            </div>
          </div>
          {disclosure === 'derivation' && (
            <div className="dock-section"><div className="dock-heading"><span>Derivation</span></div><div className="derivation-box">{TERRITORY_MAP['continuous-change'].derivation}</div></div>
          )}
          <InquirySection territoryId="continuous-change" />
        </aside>
      )}
    </>
  );
};
