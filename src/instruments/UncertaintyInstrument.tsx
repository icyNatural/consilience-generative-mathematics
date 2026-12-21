import React, { useEffect, useMemo, useRef } from 'react';
import { RefreshCw, RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { binomialPMF, fmt, gaussianPDF, shannonEntropy, simulateWalks } from '../engine/mathKernel';
import { drawCurve, PALETTE, syncCanvasSize } from '../engine/viewport2d';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';

export const UncertaintyInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, dockOpen } = useConsilience();
  const s = states.uncertainty;
  const walkRef = useRef<HTMLCanvasElement | null>(null);
  const entRef = useRef<HTMLCanvasElement | null>(null);

  const walks = useMemo(() => simulateWalks(s.stepsN, s.probP, s.walksCount, s.seed), [s.stepsN, s.probP, s.walksCount, s.seed]);
  const entropyBits = shannonEntropy(s.simplex);

  useEffect(() => {
    const wc = walkRef.current;
    if (wc) {
      const ctx = wc.getContext('2d');
      if (ctx) {
        const { width: w, height: h } = syncCanvasSize(wc);
        ctx.clearRect(0, 0, w, h);
        const padL = 24;
        const histW = 104;
        const plotW = w - padL - histW - 20;
        const padY = 26;
        const plotH = h - padY * 2;

        // Draw stochastic walk paths
        ctx.save();
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = PALETTE.cosine;
        ctx.lineWidth = 1;
        for (const path of walks) {
          ctx.beginPath();
          path.forEach((pos, step) => {
            const x = padL + (step / s.stepsN) * plotW;
            const y = h - padY - (pos / s.stepsN) * plotH;
            if (step === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
        }
        ctx.restore();

        // Empirical histogram vs exact Binomial PMF
        const counts = new Array(s.stepsN + 1).fill(0);
        for (const p of walks) counts[p[p.length - 1]]++;
        const maxProb = Math.max(
          ...Array.from({ length: s.stepsN + 1 }, (_, k) => binomialPMF(s.stepsN, k, s.probP)),
          Math.max(...counts) / walks.length,
          0.08
        );
        const hx0 = padL + plotW + 10;
        const rowH = plotH / (s.stepsN + 1);
        for (let k = 0; k <= s.stepsN; k++) {
          const y = h - padY - (k + 0.5) * rowH;
          const empW = (counts[k] / walks.length / maxProb) * histW;
          const theoW = (binomialPMF(s.stepsN, k, s.probP) / maxProb) * histW;
          ctx.fillStyle = 'rgba(110,231,200,0.42)';
          ctx.fillRect(hx0, y - rowH * 0.36, empW, rowH * 0.72);
          ctx.strokeStyle = PALETTE.phase;
          ctx.beginPath();
          ctx.moveTo(hx0 + theoW, y - rowH * 0.42);
          ctx.lineTo(hx0 + theoW, y + rowH * 0.42);
          ctx.stroke();
        }

        // Gaussian CLT envelope
        if (s.showGaussian) {
          const mu = s.stepsN * s.probP;
          const sigma = Math.max(0.4, Math.sqrt(s.stepsN * s.probP * (1 - s.probP)));
          const gPts = Array.from({ length: 120 }, (_, i) => {
            const k = (i / 119) * s.stepsN;
            const g = gaussianPDF(k, mu, sigma);
            return { x: hx0 + (g / maxProb) * histW, y: h - padY - (k / s.stepsN) * plotH };
          });
          drawCurve(ctx, gPts, PALETTE.result, 1.8);
        }
      }
    }

    // Entropy curve H(p) = -p log2 p - (1-p) log2(1-p)
    const ec = entRef.current;
    if (ec) {
      const ctx = ec.getContext('2d');
      if (ctx) {
        const { width: w, height: h } = syncCanvasSize(ec);
        ctx.clearRect(0, 0, w, h);
        const padX = 28;
        const padY = 26;
        const pw = w - padX * 2;
        const ph = h - padY * 2;

        // 4-outcome simplex bars (top half)
        const total = s.simplex.reduce((a, b) => a + b, 0) || 1;
        const barW = pw / 4 - 12;
        s.simplex.forEach((raw, i) => {
          const p = raw / total;
          const bx = padX + i * (pw / 4) + 6;
          const bh = p * (ph * 0.55);
          ctx.fillStyle = [PALETTE.sine, PALETTE.cosine, PALETTE.phase, PALETTE.second][i];
          ctx.fillRect(bx, h - padY - bh, barW, bh);
          ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillStyle = PALETTE.ink;
          ctx.textAlign = 'center';
          ctx.fillText(`p${i + 1}=${(p * 100).toFixed(0)}%`, bx + barW / 2, h - 10);
        });
        ctx.textAlign = 'left';
        ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillStyle = PALETTE.result;
        ctx.fillText(`H(P) = ${fmt(entropyBits, 3)} / 2.000 bits`, padX, 28);
      }
    }
  }, [s, walks, entropyBits]);

  const mu = s.stepsN * s.probP;
  const sigma = Math.sqrt(s.stepsN * s.probP * (1 - s.probP));

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Uncertainty</h1>
            <span className="stage-subtitle">Random walk ensembles, Binomial→Gaussian CLT & Shannon Entropy</span>
          </div>
          <button onClick={() => updateTerritory('uncertainty', { seed: s.seed + 17 })}>
            <RefreshCw size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
            Reseed Ensemble
          </button>
        </div>

        <div className="canvas-region">
          <div className="canvas-split even">
            <div className="canvas-frame">
              <span className="canvas-badge">{s.walksCount} Walks · Binomial vs Gaussian</span>
              <canvas ref={walkRef} aria-label="Random walks and binomial histogram" />
            </div>
            <div className="canvas-frame">
              <span className="canvas-badge">Shannon Entropy H(P) = −Σ pᵢ log₂ pᵢ</span>
              <canvas ref={entRef} aria-label="Shannon entropy distribution bars" />
            </div>
          </div>
        </div>

        <InteractiveEquation
          tokens={[
            { text: `μ = np = ${fmt(mu, 1)}`, color: 'var(--c-sine)' },
            { text: ' | ' },
            { text: `σ = √(np(1−p)) = ${fmt(sigma, 2)}`, color: 'var(--c-phase)' },
            { text: ' | ' },
            { text: `H(P) = ${fmt(entropyBits, 3)} bits`, symbol: 'entropy', color: 'var(--c-result)' },
          ]}
        />
        <TransitionRail territoryId="uncertainty" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading">
              <span>Ensemble Controls</span>
              <button onClick={() => resetTerritory('uncertainty')} style={{ padding: '2px 7px', fontSize: 10 }}><RotateCcw size={10} /> Reset</button>
            </div>
            <DockSlider label="Steps n" value={s.stepsN} min={6} max={44} step={2} color="var(--c-sine)" onChange={(v) => updateTerritory('uncertainty', { stepsN: v })} />
            <DockSlider label="Step bias p" value={s.probP} min={0.05} max={0.95} step={0.01} color="var(--c-phase)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('uncertainty', { probP: v })} />
            <DockSlider label="Walk count" value={s.walksCount} min={10} max={80} step={2} color="var(--c-cosine)" onChange={(v) => updateTerritory('uncertainty', { walksCount: v })} />
            <div className="toggle-pills" style={{ marginTop: 6 }}>
              <button className={s.showGaussian ? 'is-active' : ''} onClick={() => updateTerritory('uncertainty', { showGaussian: !s.showGaussian })}>Gaussian CLT</button>
            </div>
          </div>
          <div className="dock-section">
            <div className="dock-heading"><span>Entropy Weights</span></div>
            {s.simplex.map((val, i) => (
              <DockSlider
                key={i}
                label={`Outcome ${i + 1}`}
                value={val}
                min={0}
                max={1}
                step={0.02}
                color={['var(--c-sine)', 'var(--c-cosine)', 'var(--c-phase)', 'var(--c-second)'][i]}
                format={(v) => v.toFixed(2)}
                onChange={(v) => {
                  const next = [...s.simplex] as [number, number, number, number];
                  next[i] = v;
                  updateTerritory('uncertainty', { simplex: next });
                }}
              />
            ))}
          </div>
          {disclosure === 'derivation' && (
            <div className="dock-section"><div className="dock-heading"><span>Derivation</span></div><div className="derivation-box">{TERRITORY_MAP.uncertainty.derivation}</div></div>
          )}
          <InquirySection territoryId="uncertainty" liveNote={`Max possible entropy for 4 outcomes = 2.000 bits.`} />
        </aside>
      )}
    </>
  );
};
