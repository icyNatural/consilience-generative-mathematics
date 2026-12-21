import React, { useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { evalGrowth, fmt, logisticIterate, logSpiralPoint, TAU } from '../engine/mathKernel';
import { drawCurve, drawGrid, PALETTE, syncCanvasSize, WorldTransform } from '../engine/viewport2d';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';

export const GrowthInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, dockOpen } = useConsilience();
  const s = states.growth;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);

    if (s.mode === 'spiral') {
      const xf = new WorldTransform(w / 2, h / 2, Math.min(w, h) * 0.22);
      drawGrid(ctx, w, h, xf, 0.5, disclosure === 'notation' || disclosure === 'derivation');
      const pts = [];
      for (let i = 0; i <= 420; i++) {
        const th = (i / 420) * TAU * 3.2;
        const p = logSpiralPoint(s.initialA, s.rateK, th);
        pts.push(xf.toScreen(p.x, p.y));
      }
      drawCurve(ctx, pts, PALETTE.sine, 2.3, [], true);
      // Mark equal angle spokes
      for (let k = 0; k < 8; k++) {
        const th = (TAU * k) / 8;
        const sp = xf.toScreen(Math.cos(th) * 2.2, Math.sin(th) * 2.2);
        drawCurve(ctx, [xf.toScreen(0, 0), sp], 'rgba(245,194,123,0.16)', 1, [3, 3]);
      }
    } else if (s.mode === 'compound') {
      const padL = 44;
      const padB = 34;
      const pw = w - padL - 24;
      const ph = h - padB - 28;
      const maxY = Math.max(2, s.initialA * 5 * Math.exp(Math.max(0.2, s.rateK) * s.horizonT));
      const toPt = (t: number, y: number) => ({
        x: padL + (t / s.horizonT) * pw,
        y: h - padB - Math.min(1.05, y / maxY) * ph,
      });

      // Continuous e^(kt)
      const contPts = Array.from({ length: 160 }, (_, i) => {
        const t = (i / 159) * s.horizonT;
        return toPt(t, evalGrowth(s.initialA * 5, s.rateK, t, s.compoundsN).continuous);
      });
      drawCurve(ctx, contPts, PALETTE.sine, 2.4, [], true);

      // Discrete step compounding
      const discPts = [];
      const steps = Math.max(1, Math.round(s.compoundsN * s.horizonT));
      for (let i = 0; i <= steps; i++) {
        const t = i / s.compoundsN;
        const y = s.initialA * 5 * Math.pow(1 + s.rateK / s.compoundsN, i);
        discPts.push(toPt(t, y));
        if (i < steps) discPts.push(toPt((i + 1) / s.compoundsN, y));
      }
      drawCurve(ctx, discPts, PALETTE.phase, 1.8);
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = PALETTE.sine;
      ctx.fillText('Continuous: A·e^(kt)', padL + 12, 24);
      ctx.fillStyle = PALETTE.phase;
      ctx.fillText(`Discrete (${s.compoundsN}/unit): A·(1 + k/n)^(nt)`, padL + 12, 42);
    } else {
      // Logistic cobweb diagram
      const size = Math.min(w, h) * 0.78;
      const ox = (w - size) / 2;
      const oy = (h + size) / 2;
      const toS = (x: number, y: number) => ({ x: ox + x * size, y: oy - y * size });

      ctx.strokeStyle = 'rgba(196,210,207,0.28)';
      ctx.strokeRect(ox, oy - size, size, size);
      drawCurve(ctx, [toS(0, 0), toS(1, 1)], 'rgba(232,239,236,0.35)', 1.2, [4, 4]);

      const parab = Array.from({ length: 120 }, (_, i) => {
        const x = i / 119;
        return toS(x, s.logisticR * x * (1 - x));
      });
      drawCurve(ctx, parab, PALETTE.sine, 2.3);

      const seq = logisticIterate(s.logisticR, s.logisticX0, 48);
      const cob = [toS(seq[0], 0)];
      for (let i = 0; i < seq.length - 1; i++) {
        cob.push(toS(seq[i], seq[i + 1]));
        cob.push(toS(seq[i + 1], seq[i + 1]));
      }
      drawCurve(ctx, cob, PALETTE.phase, 1.3);
    }
  }, [s, disclosure]);

  const endSample = evalGrowth(s.initialA * 5, s.rateK, s.horizonT, s.compoundsN);

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Growth</h1>
            <span className="stage-subtitle">Self-similar spirals, compounding limits & logistic chaos</span>
          </div>
          <div className="segmented">
            <button className={s.mode === 'spiral' ? 'is-active' : ''} onClick={() => updateTerritory('growth', { mode: 'spiral' })}>Log Spiral</button>
            <button className={s.mode === 'compound' ? 'is-active' : ''} onClick={() => updateTerritory('growth', { mode: 'compound' })}>e^(kt) Limit</button>
            <button className={s.mode === 'logistic' ? 'is-active' : ''} onClick={() => updateTerritory('growth', { mode: 'logistic' })}>Logistic Cobweb</button>
          </div>
        </div>

        <div className="canvas-region">
          <div className="canvas-frame">
            <span className="canvas-badge">
              {s.mode === 'spiral' ? 'r(θ) = A · e^(kθ)' : s.mode === 'compound' ? 'Discrete → Continuous e^(kt)' : 'x_(n+1) = r · x_n (1 − x_n)'}
            </span>
            <canvas ref={canvasRef} aria-label="Growth and recursion canvas" />
          </div>
        </div>

        <InteractiveEquation
          tokens={
            s.mode === 'logistic'
              ? [
                  { text: 'x_(n+1) =' },
                  { text: `${s.logisticR.toFixed(2)}`, symbol: 'growthK', color: 'var(--c-phase)', meaning: 'Growth parameter r controls equilibrium → period-doubling → chaos.' },
                  { text: '· x_n (1 − x_n)' },
                ]
              : [
                  { text: s.mode === 'spiral' ? 'r(θ) =' : 'y(t) =' },
                  { text: 'A', symbol: 'A', color: 'var(--c-scale)' },
                  { text: '· e^(' },
                  { text: `${s.rateK.toFixed(2)}`, symbol: 'growthK', color: 'var(--c-sine)', meaning: 'Continuous growth/decay rate k.' },
                  { text: s.mode === 'spiral' ? 'θ)' : 't)' },
                ]
          }
        />
        <TransitionRail territoryId="growth" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading">
              <span>Parameters</span>
              <button onClick={() => resetTerritory('growth')} style={{ padding: '2px 7px', fontSize: 10 }}><RotateCcw size={10} /> Reset</button>
            </div>
            {s.mode !== 'logistic' ? (
              <>
                <DockSlider label="Initial scale A" value={s.initialA} min={0.05} max={0.5} step={0.01} color="var(--c-scale)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('growth', { initialA: v })} />
                <DockSlider label="Growth rate k" value={s.rateK} min={-0.4} max={0.5} step={0.01} color="var(--c-sine)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('growth', { rateK: v })} />
                {s.mode === 'compound' && (
                  <DockSlider label="Compounding n" value={s.compoundsN} min={1} max={32} step={1} color="var(--c-phase)" onChange={(v) => updateTerritory('growth', { compoundsN: v })} />
                )}
              </>
            ) : (
              <>
                <DockSlider label="Feedback rate r" value={s.logisticR} min={1.0} max={4.0} step={0.01} color="var(--c-phase)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('growth', { logisticR: v })} />
                <DockSlider label="Start x₀" value={s.logisticX0} min={0.02} max={0.98} step={0.01} color="var(--c-sine)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('growth', { logisticX0: v })} />
              </>
            )}
          </div>

          <div className="dock-section">
            <div className="dock-heading"><span>Telemetry</span></div>
            <div className="telemetry-grid">
              <div className="telemetry-cell"><span className="t-label">Continuous</span><span className="t-value">{fmt(endSample.continuous, 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">Discrete (n={s.compoundsN})</span><span className="t-value">{fmt(endSample.discrete, 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">Regime</span><span className="t-value">{s.mode === 'logistic' ? (s.logisticR < 3 ? 'Fixed' : s.logisticR < 3.57 ? 'Periodic' : 'Chaotic') : s.rateK >= 0 ? 'Growth' : 'Decay'}</span></div>
              <div className="telemetry-cell"><span className="t-label">Gap Error</span><span className="t-value">{fmt(Math.abs(endSample.continuous - endSample.discrete), 3)}</span></div>
            </div>
          </div>

          {disclosure === 'derivation' && (
            <div className="dock-section"><div className="dock-heading"><span>Derivation</span></div><div className="derivation-box">{TERRITORY_MAP.growth.derivation}</div></div>
          )}
          <InquirySection territoryId="growth" />
        </aside>
      )}
    </>
  );
};
