import React, { useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { clamp, fmt, lpNorm, TAU } from '../engine/mathKernel';
import { drawArrow, drawCurve, drawGrid, drawHandle, getPointerPos, PALETTE, syncCanvasSize, WorldTransform } from '../engine/viewport2d';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';
import type { MagnitudeState } from '../engine/types';

export const MagnitudeInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, highlightedSymbol, comparisonA, dockOpen } = useConsilience();
  const s = states.magnitude;
  const refA = comparisonA?.territory === 'magnitude' ? (comparisonA.state as MagnitudeState) : null;
  const normCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rulerCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<'norm' | 'ruler' | null>(null);

  useEffect(() => {
    const nc = normCanvasRef.current;
    const rc = rulerCanvasRef.current;
    if (!nc || !rc) return;
    const nCtx = nc.getContext('2d');
    const rCtx = rc.getContext('2d');
    if (!nCtx || !rCtx) return;

    // 1. Lp Unit Ball
    const nw = syncCanvasSize(nc);
    nCtx.clearRect(0, 0, nw.width, nw.height);
    const scale = Math.min(nw.width, nw.height) * 0.28;
    const xf = new WorldTransform(nw.width / 2, nw.height / 2, scale);
    drawGrid(nCtx, nw.width, nw.height, xf, 0.5, disclosure === 'notation' || disclosure === 'derivation');

    // Reference Euclidean circle
    nCtx.save();
    nCtx.strokeStyle = 'rgba(125,178,255,0.28)';
    nCtx.setLineDash([4, 4]);
    nCtx.lineWidth = 1.2;
    nCtx.beginPath();
    nCtx.arc(xf.cx, xf.cy, scale, 0, TAU);
    nCtx.stroke();
    nCtx.restore();

    // Unit ball for norm p
    const drawUnitBall = (p: number, color: string, fillAlpha: number, dash: number[] = []) => {
      const pts = [];
      const steps = 180;
      for (let i = 0; i <= steps; i++) {
        const a = (TAU * i) / steps;
        const cx = Math.cos(a);
        const cy = Math.sin(a);
        const d = Math.max(1e-6, lpNorm(cx, cy, p));
        pts.push(xf.toScreen(cx / d, cy / d));
      }
      if (fillAlpha > 0) {
        nCtx.save();
        nCtx.fillStyle = color;
        nCtx.globalAlpha = fillAlpha;
        nCtx.beginPath();
        pts.forEach((pt, idx) => (idx === 0 ? nCtx.moveTo(pt.x, pt.y) : nCtx.lineTo(pt.x, pt.y)));
        nCtx.closePath();
        nCtx.fill();
        nCtx.restore();
      }
      drawCurve(nCtx, pts, color, highlightedSymbol === 'lp' ? 3 : 2, dash, highlightedSymbol === 'lp');
    };

    if (refA) drawUnitBall(refA.normP, PALETTE.ghost, 0, [4, 4]);
    drawUnitBall(s.normP, PALETTE.sine, 0.08);

    const pVal = lpNorm(s.x, s.y, s.normP);
    if (pVal > 0.01) {
      // Scaled ball touching P
      const scaledPts = [];
      for (let i = 0; i <= 140; i++) {
        const a = (TAU * i) / 140;
        const cx = Math.cos(a);
        const cy = Math.sin(a);
        const d = Math.max(1e-6, lpNorm(cx, cy, s.normP));
        scaledPts.push(xf.toScreen((cx / d) * pVal, (cy / d) * pVal));
      }
      drawCurve(nCtx, scaledPts, 'rgba(245,194,123,0.45)', 1.2, [3, 3]);
    }

    const ptP = xf.toScreen(s.x, s.y);
    drawArrow(nCtx, xf.cx, xf.cy, ptP.x, ptP.y, PALETTE.result, 2, 7);
    drawHandle(nCtx, ptP.x, ptP.y, PALETTE.phase, 6.5, true, `(${fmt(s.x, 2)}, ${fmt(s.y, 2)})`);

    // 2. Linear vs Logarithmic Ruler
    const rw = syncCanvasSize(rc);
    rCtx.clearRect(0, 0, rw.width, rw.height);
    const padX = 28;
    const lineW = rw.width - padX * 2;
    const maxExp = 4;
    const logY = rw.height * 0.34;
    const linY = rw.height * 0.72;
    const currentVal = Math.pow(10, s.logValue);

    const drawAxis = (y: number, label: string) => {
      rCtx.strokeStyle = PALETTE.axis;
      rCtx.lineWidth = 1.5;
      rCtx.beginPath();
      rCtx.moveTo(padX, y);
      rCtx.lineTo(rw.width - padX, y);
      rCtx.stroke();
      rCtx.font = '10px "JetBrains Mono", monospace';
      rCtx.fillStyle = PALETTE.muted;
      rCtx.fillText(label, padX, y - 22);
    };
    drawAxis(logY, 'LOGARITHMIC RULER (equal gaps = 10× ratio)');
    drawAxis(linY, 'LINEAR RULER (equal gaps = constant sum)');

    for (let e = 0; e <= maxExp; e++) {
      const u = e / maxExp;
      const xLog = padX + u * lineW;
      rCtx.strokeStyle = PALETTE.sine;
      rCtx.beginPath();
      rCtx.moveTo(xLog, logY - 6);
      rCtx.lineTo(xLog, logY + 6);
      rCtx.stroke();
      rCtx.fillStyle = PALETTE.ink;
      rCtx.font = '10px "JetBrains Mono", monospace';
      rCtx.textAlign = 'center';
      rCtx.fillText(`10^${e}`, xLog, logY + 18);

      const xLin = padX + (Math.pow(10, e) / Math.pow(10, maxExp)) * lineW;
      rCtx.strokeStyle = PALETTE.cosine;
      rCtx.beginPath();
      rCtx.moveTo(xLin, linY - 6);
      rCtx.lineTo(xLin, linY + 6);
      rCtx.stroke();
      if (e >= 2 || e === 0) {
        rCtx.fillStyle = PALETTE.muted;
        rCtx.fillText(String(Math.round(Math.pow(10, e))), xLin, linY + 18);
      }
    }
    rCtx.textAlign = 'left';

    const markerLogX = padX + (s.logValue / maxExp) * lineW;
    const markerLinX = padX + (currentVal / Math.pow(10, maxExp)) * lineW;

    // Connecting line revealing compression
    rCtx.save();
    rCtx.strokeStyle = 'rgba(245,194,123,0.45)';
    rCtx.setLineDash([4, 4]);
    rCtx.beginPath();
    rCtx.moveTo(markerLogX, logY);
    rCtx.lineTo(markerLinX, linY);
    rCtx.stroke();
    rCtx.restore();

    drawHandle(rCtx, markerLogX, logY, PALETTE.phase, 6.5, true, `10^${s.logValue.toFixed(2)}`);
    drawHandle(rCtx, markerLinX, linY, PALETTE.cosine, 5.5, false, Math.round(currentVal).toLocaleString());
  }, [s, disclosure, highlightedSymbol, refA]);

  const l1 = lpNorm(s.x, s.y, 1);
  const l2 = lpNorm(s.x, s.y, 2);
  const lInf = lpNorm(s.x, s.y, 8);
  const lCur = lpNorm(s.x, s.y, s.normP);

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Magnitude</h1>
            <span className="stage-subtitle">L_p distance geometry & logarithmic compression</span>
          </div>
          <div className="toggle-pills">
            {[
              { label: 'L₁ Diamond', p: 1 },
              { label: 'L₂ Circle', p: 2 },
              { label: 'L₄', p: 4 },
              { label: 'L∞ Square', p: 8 },
            ].map((opt) => (
              <button key={opt.label} className={Math.abs(s.normP - opt.p) < 0.05 ? 'is-active' : ''} onClick={() => updateTerritory('magnitude', { normP: opt.p })}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="canvas-region">
          <div className="canvas-split even">
            <div className="canvas-frame">
              <span className="canvas-badge">Unit Ball · ‖v‖_p = 1</span>
              <canvas
                ref={normCanvasRef}
                onPointerDown={(e) => {
                  dragRef.current = 'norm';
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const rect = e.currentTarget.getBoundingClientRect();
                  const p = getPointerPos(e.currentTarget, e.nativeEvent);
                  const sc = Math.min(rect.width, rect.height) * 0.28;
                  updateTerritory('magnitude', {
                    x: clamp((p.x - rect.width / 2) / sc, -1.5, 1.5),
                    y: clamp((rect.height / 2 - p.y) / sc, -1.5, 1.5),
                  });
                }}
                onPointerMove={(e) => {
                  if (dragRef.current !== 'norm') return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const p = getPointerPos(e.currentTarget, e.nativeEvent);
                  const sc = Math.min(rect.width, rect.height) * 0.28;
                  updateTerritory('magnitude', {
                    x: clamp((p.x - rect.width / 2) / sc, -1.5, 1.5),
                    y: clamp((rect.height / 2 - p.y) / sc, -1.5, 1.5),
                  });
                }}
                onPointerUp={() => (dragRef.current = null)}
                aria-label="Interactive Lp norm unit ball"
              />
              <span className="canvas-hint">Drag vector tip P anywhere on the plane</span>
            </div>

            <div className="canvas-frame">
              <span className="canvas-badge">Logarithmic vs Linear Scale</span>
              <canvas
                ref={rulerCanvasRef}
                onPointerDown={(e) => {
                  dragRef.current = 'ruler';
                  e.currentTarget.setPointerCapture(e.pointerId);
                  const rect = e.currentTarget.getBoundingClientRect();
                  const p = getPointerPos(e.currentTarget, e.nativeEvent);
                  const u = clamp((p.x - 28) / Math.max(1, rect.width - 56), 0, 1);
                  updateTerritory('magnitude', { logValue: u * 4 });
                }}
                onPointerMove={(e) => {
                  if (dragRef.current !== 'ruler') return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const p = getPointerPos(e.currentTarget, e.nativeEvent);
                  const u = clamp((p.x - 28) / Math.max(1, rect.width - 56), 0, 1);
                  updateTerritory('magnitude', { logValue: u * 4 });
                }}
                onPointerUp={() => (dragRef.current = null)}
                aria-label="Interactive logarithmic versus linear magnitude ruler"
              />
              <span className="canvas-hint">Drag horizontally across the logarithmic ruler</span>
            </div>
          </div>
        </div>

        <InteractiveEquation
          tokens={[
            { text: '‖v‖_p =', symbol: 'lp', color: 'var(--c-sine)', meaning: 'Distance from origin defined by exponent p.' },
            { text: `(|${fmt(s.x, 2)}|^${s.normP >= 7.9 ? '∞' : s.normP.toFixed(1)} + |${fmt(s.y, 2)}|^${s.normP >= 7.9 ? '∞' : s.normP.toFixed(1)})^(1/p)` },
            { text: '=' },
            { text: fmt(lCur, 3), color: 'var(--c-result)' },
          ]}
        />
        <TransitionRail territoryId="magnitude" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading">
              <span>Parameters</span>
              <button onClick={() => resetTerritory('magnitude')} style={{ padding: '2px 7px', fontSize: 10 }}>
                <RotateCcw size={10} style={{ verticalAlign: '-1px', marginRight: 3 }} /> Reset
              </button>
            </div>
            <DockSlider label="Norm exponent p" value={s.normP} min={0.5} max={8} step={0.1} color="var(--c-sine)" format={(v) => (v >= 7.9 ? '∞' : v.toFixed(1))} onChange={(v) => updateTerritory('magnitude', { normP: v })} />
            <DockSlider label="x coordinate" value={s.x} min={-1.5} max={1.5} step={0.02} color="var(--c-cosine)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('magnitude', { x: v })} />
            <DockSlider label="y coordinate" value={s.y} min={-1.5} max={1.5} step={0.02} color="var(--c-sine)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('magnitude', { y: v })} />
            <DockSlider label="Log exponent log₁₀(V)" value={s.logValue} min={0} max={4} step={0.02} color="var(--c-phase)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('magnitude', { logValue: v })} />
          </div>

          <div className="dock-section">
            <div className="dock-heading"><span>Norm Comparison</span></div>
            <div className="telemetry-grid">
              <div className="telemetry-cell"><span className="t-label">L₁ (Manhattan)</span><span className="t-value">{fmt(l1, 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">L₂ (Euclidean)</span><span className="t-value">{fmt(l2, 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">L∞ (Chebyshev)</span><span className="t-value">{fmt(lInf, 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">10^({s.logValue.toFixed(2)})</span><span className="t-value">{Math.round(Math.pow(10, s.logValue)).toLocaleString()}</span></div>
            </div>
          </div>

          {disclosure === 'derivation' && (
            <div className="dock-section">
              <div className="dock-heading"><span>Derivation</span></div>
              <div className="derivation-box">{TERRITORY_MAP.magnitude.derivation}</div>
            </div>
          )}

          <InquirySection territoryId="magnitude" liveNote={`Inequality check: L∞(${fmt(lInf, 2)}) ≤ L₂(${fmt(l2, 2)}) ≤ L₁(${fmt(l1, 2)})`} />
        </aside>
      )}
    </>
  );
};
