import React, { useEffect, useMemo, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import {
  clamp,
  evalDeBroglie,
  evalGravity,
  evalPowerLaw,
  evalStringFreq,
  evalThreeWayComparison,
  evalTravelTime,
  fmt,
  fmtSci,
  G_NEWTON,
  H_PLANCK,
  POWER_LAW_PRESETS,
} from '../engine/mathKernel';
import { drawCurve, drawGrid, drawHandle, getPointerPos, PALETTE, syncCanvasSize, WorldTransform } from '../engine/viewport2d';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { MathTypeset, mFrac, mGroup, mNum, mOp, mPow, mSqrt, mSub, mSym, type MathNode } from '../components/MathTypeset';
import { LensContextBar } from '../components/LensContextBar';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';
import type { PowerLawManifestationId } from '../engine/types';

export const PowerLawInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, lens, highlightedSymbol, dockOpen, openSymbolInspector } = useConsilience();
  const s = states['power-law'];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragging = useRef(false);

  const threeWay = useMemo(() => evalThreeWayComparison(s.k, s.x), [s.k, s.x]);
  const customY = useMemo(() => evalPowerLaw(s.k, s.x, s.n), [s.k, s.x, s.n]);

  const maxX = 5;
  const maxY = useMemo(() => {
    if (s.compareThree) return Math.max(60, s.k * 6);
    const sample = Math.abs(evalPowerLaw(s.k, s.x, s.n) ?? 12);
    return Math.max(30, Math.min(200, Math.max(s.k * 4.5, sample * 1.6)));
  }, [s.compareThree, s.k, s.x, s.n]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);

    const padL = 44;
    const padB = 34;
    const plotW = w - padL - 22;
    const plotH = h - padB - 22;
    const xf = new WorldTransform(padL, h - padB, plotW / maxX, plotH / maxY);

    drawGrid(ctx, w, h, xf, 1, lens === 'numerical' || lens === 'symbolic' || lens === 'analytical' || lens === 'research');

    // Vertical asymptote hint at x = 0 for negative exponents
    if (s.n < 0 || s.compareThree || s.activeCurves.some((e) => e < 0)) {
      ctx.save();
      ctx.strokeStyle = 'rgba(240,130,130,0.45)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(padL, 12);
      ctx.lineTo(padL, h - padB);
      ctx.stroke();
      ctx.restore();
    }

    const plotCurve = (exp: number, color: string, lw = 2, dash: number[] = [], glow = false) => {
      const pts: Array<{ x: number; y: number }> = [];
      let started = false;
      const steps = 220;
      for (let i = 0; i <= steps; i++) {
        const xv = 0.04 + (i / steps) * (maxX - 0.04);
        const yv = evalPowerLaw(s.k, xv, exp);
        if (yv === null || yv > maxY * 1.18 || yv < -maxY * 0.2) {
          if (pts.length > 1) drawCurve(ctx, pts, color, lw, dash, glow);
          pts.length = 0;
          started = false;
          continue;
        }
        pts.push(xf.toScreen(xv, yv));
        started = true;
      }
      if (started && pts.length > 1) drawCurve(ctx, pts, color, lw, dash, glow);
    };

    if (s.compareThree) {
      plotCurve(1, PALETTE.sine, 2.5, [], highlightedSymbol === 'powerY');
      plotCurve(-1, PALETTE.phase, 2.5, [], highlightedSymbol === 'powerN');
      plotCurve(2, PALETTE.cosine, 2.5);
    } else {
      for (const exp of s.activeCurves) {
        const preset = POWER_LAW_PRESETS.find((p) => p.n === exp);
        const isCurrent = Math.abs(exp - s.n) < 0.01;
        plotCurve(exp, preset?.color ?? PALETTE.muted, isCurrent ? 2.8 : 1.5, isCurrent ? [] : [4, 4], isCurrent);
      }
      if (s.showCustomN && !s.activeCurves.some((e) => Math.abs(e - s.n) < 0.01)) {
        plotCurve(s.n, PALETTE.result, 2.8, [], true);
      }
    }

    // Highlight universal anchor point (1, k) where all power laws meet!
    const anchor = xf.toScreen(1, Math.min(maxY * 1.05, s.k));
    drawHandle(ctx, anchor.x, anchor.y, PALETTE.result, 4.5, highlightedSymbol === 'powerK', `(1, k=${fmt(s.k, 1)})`);

    // Vertical guide at current x
    const xLine = xf.toScreen(s.x, 0);
    drawCurve(ctx, [{ x: xLine.x, y: 18 }, { x: xLine.x, y: h - padB }], 'rgba(232,239,236,0.45)', 1.2, [3, 3]);

    const drawSmartHandle = (sx: number, sy: number, color: string, label: string) => {
      drawHandle(ctx, sx, sy, color, 6, true);
      ctx.save();
      ctx.font = '500 10.5px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = color;
      const nearRight = sx > w - 108;
      ctx.textAlign = nearRight ? 'right' : 'left';
      ctx.fillText(label, nearRight ? sx - 10 : sx + 10, Math.max(16, sy + 4));
      ctx.restore();
    };

    if (s.compareThree) {
      const pDir = xf.toScreen(s.x, Math.min(maxY * 1.02, threeWay.direct));
      drawSmartHandle(pDir.x, pDir.y, PALETTE.sine, `Direct ${fmt(threeWay.direct, 1)}`);
      if (threeWay.inverse !== null) {
        const pInv = xf.toScreen(s.x, Math.min(maxY * 1.02, threeWay.inverse));
        drawSmartHandle(pInv.x, pInv.y, PALETTE.phase, `Inverse ${fmt(threeWay.inverse, 1)}`);
      }
      const pQuad = xf.toScreen(s.x, Math.min(maxY * 1.02, threeWay.quadratic));
      drawSmartHandle(pQuad.x, pQuad.y, PALETTE.cosine, `Quad ${fmt(threeWay.quadratic, 1)}`);
    } else if (customY !== null) {
      const py = xf.toScreen(s.x, clamp(customY, 0, maxY * 1.02));
      drawSmartHandle(py.x, py.y, PALETTE.sine, `(${fmt(s.x, 2)}, ${fmt(customY, 2)})`);
    }

    // Axis captions
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('x (input) →', w - 76, h - 10);
    ctx.fillText('y (output) ↑', 8, 16);
  }, [s, maxY, threeWay, customY, lens, highlightedSymbol]);

  const setManifestation = (m: PowerLawManifestationId) => {
    const patch: Partial<typeof s> = { manifestationId: m, compareThree: false };
    if (m === 'travel' || m === 'debroglie' || m === 'string') patch.n = -1;
    if (m === 'gravity') patch.n = -2;
    updateTerritory('power-law', patch);
  };

  const equationAst: MathNode = useMemo(() => {
    switch (s.manifestationId) {
      case 'travel':
        return mGroup(
          mSym('t', { symbolId: 'd', color: '#6ee7c8' }),
          mOp('='),
          mFrac(mSym('d', { symbolId: 'k_travel', color: '#f5c27b' }), mSym('v', { symbolId: 'v', color: '#7db2ff' }))
        );
      case 'debroglie':
        return mGroup(
          mSym('λ', { symbolId: 'k_debroglie', color: '#6ee7c8' }),
          mOp('='),
          mFrac(mSym('h', { symbolId: 'h_planck', color: '#e695c6' }), mSym('p', { symbolId: 'p_momentum', color: '#7db2ff' })),
          mOp('≈'),
          mFrac(
            mSym('h', { symbolId: 'h_planck', color: '#e695c6' }),
            mGroup(mSym('m', { symbolId: 'm_electron', color: '#6ee7c8' }), mSym('v', { symbolId: 'v', color: '#7db2ff' }))
          )
        );
      case 'string':
        return mGroup(
          mSym('f', { symbolId: 'k_string', color: '#6ee7c8' }),
          mOp('='),
          mFrac(mNum('1'), mGroup(mNum('2'), mSym('L', { symbolId: 'x', color: '#7db2ff' }))),
          mSqrt(mFrac(mSym('T', { symbolId: 'T_tension', color: '#e695c6' }), mSym('μ', { symbolId: 'mu_density', color: '#f5c27b' })))
        );
      case 'gravity':
        return mGroup(
          mSym('F', { symbolId: 'k_gravity', color: '#6ee7c8' }),
          mOp('='),
          mFrac(
            mGroup(
              mSym('G', { symbolId: 'G_newton', color: '#e695c6' }),
              mSub(mSym('m', { symbolId: 'm1_mass', color: '#6ee7c8' }), mNum('1')),
              mSub(mSym('m', { symbolId: 'm2_mass', color: '#7db2ff' }), mNum('2'))
            ),
            mPow(mSym('r', { symbolId: 'x', color: '#f5c27b' }), mNum('2'))
          )
        );
      default:
        return s.n === -1
          ? mGroup(mSym('y', { symbolId: 'y', color: '#6ee7c8' }), mOp('='), mFrac(mSym('k', { symbolId: 'k', color: '#f5c27b' }), mSym('x', { symbolId: 'x', color: '#7db2ff' })))
          : mGroup(mSym('y', { symbolId: 'y', color: '#6ee7c8' }), mOp('='), mSym('k', { symbolId: 'k', color: '#f5c27b' }), mPow(mSym('x', { symbolId: 'x', color: '#7db2ff' }), mSym('n', { symbolId: 'n', color: '#e695c6' })));
    }
  }, [s.manifestationId, s.n]);

  const substitutedAst: MathNode | undefined = useMemo(() => {
    if (s.manifestationId !== 'generic') return undefined;
    const val = customY === null ? 'undef' : fmt(customY, 2);
    return s.n === -1
      ? mGroup(mNum(val, '#6ee7c8'), mOp('='), mFrac(mNum(fmt(s.k, 1), '#f5c27b'), mNum(fmt(s.x, 2), '#7db2ff')))
      : mGroup(mNum(val, '#6ee7c8'), mOp('='), mNum(fmt(s.k, 1), '#f5c27b'), mOp('·'), mPow(mNum(fmt(s.x, 2), '#7db2ff'), mNum(fmt(s.n, 2), '#e695c6')));
  }, [s.manifestationId, s.k, s.x, s.n, customY]);

  const physicalReadout = useMemo(() => {
    switch (s.manifestationId) {
      case 'travel':
        return { label: 'Travel time t', val: `${fmt(evalTravelTime(s.travelDistanceM, s.x * 2.5) ?? 0, 2)} s`, note: `d = ${s.travelDistanceM} m, v = ${(s.x * 2.5).toFixed(2)} m/s` };
      case 'debroglie':
        return { label: 'Matter wave λ', val: `${fmtSci(evalDeBroglie(s.particleMassKg, s.particleSpeedMS * (s.x / 2)) ?? 0, 3)} m`, note: `k = h/m = ${fmtSci(H_PLANCK / s.particleMassKg, 2)} m²/s` };
      case 'string':
        return { label: 'Pitch frequency f', val: `${fmt(evalStringFreq(Math.max(0.15, s.x * 0.325), s.stringTensionN, s.stringMuKgM) ?? 0, 1)} Hz`, note: `L = ${(s.x * 0.325).toFixed(2)} m, k = ½√(T/μ)` };
      case 'gravity':
        return { label: 'Force F', val: `${fmtSci(evalGravity(s.gravityM1Kg, s.gravityM2Kg, s.x * 6.37e6) ?? 0, 3)} N`, note: `r = ${s.x.toFixed(2)} R⊕, k = Gm₁m₂ = ${fmtSci(G_NEWTON * s.gravityM1Kg * s.gravityM2Kg, 2)}` };
      default:
        return null;
    }
  }, [s]);

  const toggleCurve = (exp: number) => {
    const exists = s.activeCurves.includes(exp);
    updateTerritory('power-law', {
      compareThree: false,
      activeCurves: exists ? s.activeCurves.filter((v) => v !== exp) : [...s.activeCurves, exp],
    });
  };

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <LensContextBar territoryId="power-law" />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Universal Power Laws</h1>
            <span className="stage-subtitle">One family y = kxⁿ · direct, inverse, gravity, strings & quantum waves</span>
          </div>
          <div className="toggle-pills">
            <button className={s.compareThree ? 'is-active' : ''} onClick={() => updateTerritory('power-law', { compareThree: !s.compareThree, manifestationId: 'generic' })}>
              3-Way Compare
            </button>
            <button className={s.manifestationId === 'travel' ? 'is-active' : ''} onClick={() => setManifestation('travel')}>Travel t=d/v</button>
            <button className={s.manifestationId === 'debroglie' ? 'is-active' : ''} onClick={() => setManifestation('debroglie')}>Matter λ=h/p</button>
            <button className={s.manifestationId === 'string' ? 'is-active' : ''} onClick={() => setManifestation('string')}>String f∝1/L</button>
            <button className={s.manifestationId === 'gravity' ? 'is-active' : ''} onClick={() => setManifestation('gravity')}>Gravity 1/r²</button>
          </div>
        </div>

        <div className="canvas-region">
          {s.compareThree && (
            <div className="three-way-grid">
              <div className="three-way-card" style={{ borderColor: 'rgba(110,231,200,0.4)' }}>
                <span className="mono" style={{ fontSize: 10, color: PALETTE.sine }}>DIRECT (n = 1)</span>
                <MathTypeset size="sm" interactive={false} node={mGroup(mSym('y', { color: PALETTE.sine }), mOp('='), mNum(fmt(s.k, 0)), mOp('×'), mNum(fmt(s.x, 1)), mOp('='), mNum(fmt(threeWay.direct, 1), PALETTE.sine))} />
              </div>
              <div className="three-way-card" style={{ borderColor: 'rgba(245,194,123,0.4)' }}>
                <span className="mono" style={{ fontSize: 10, color: PALETTE.phase }}>INVERSE (n = −1)</span>
                <MathTypeset size="sm" interactive={false} node={mGroup(mSym('y', { color: PALETTE.phase }), mOp('='), mFrac(mNum(fmt(s.k, 0)), mNum(fmt(s.x, 1))), mOp('='), mNum(threeWay.inverse === null ? '∞' : fmt(threeWay.inverse, 2), PALETTE.phase))} />
              </div>
              <div className="three-way-card" style={{ borderColor: 'rgba(125,178,255,0.4)' }}>
                <span className="mono" style={{ fontSize: 10, color: PALETTE.cosine }}>QUADRATIC (n = 2)</span>
                <MathTypeset size="sm" interactive={false} node={mGroup(mSym('y', { color: PALETTE.cosine }), mOp('='), mNum(fmt(s.k, 0)), mOp('×'), mPow(mNum(fmt(s.x, 1)), mNum('2')), mOp('='), mNum(fmt(threeWay.quadratic, 1), PALETTE.cosine))} />
              </div>
            </div>
          )}

          <div className="canvas-frame">
            <span className="canvas-badge">
              {s.compareThree ? 'Direct · Inverse · Quadratic synchronized' : `y = ${fmt(s.k, 1)} · x^(${fmt(s.n, 2)}) · domain x > 0`}
            </span>
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                dragging.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                const rect = e.currentTarget.getBoundingClientRect();
                const p = getPointerPos(e.currentTarget, e.nativeEvent);
                const nextX = clamp(((p.x - 44) / Math.max(1, rect.width - 66)) * maxX, 0.2, 4.9);
                updateTerritory('power-law', { x: Number(nextX.toFixed(2)) });
              }}
              onPointerMove={(e) => {
                if (!dragging.current) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const p = getPointerPos(e.currentTarget, e.nativeEvent);
                const nextX = clamp(((p.x - 44) / Math.max(1, rect.width - 66)) * maxX, 0.2, 4.9);
                updateTerritory('power-law', { x: Number(nextX.toFixed(2)) });
              }}
              onPointerUp={() => (dragging.current = null as unknown as boolean)}
              aria-label="Universal power-law interactive graph"
            />
            <span className="canvas-hint">Drag horizontally to sweep x · all curves meet at (1, k)</span>
          </div>
        </div>

        <InteractiveEquation ast={equationAst} substitutedAst={substitutedAst} label="Power-law equation" />
        <TransitionRail territoryId="power-law" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading">
              <span>Parameters</span>
              <button onClick={() => resetTerritory('power-law')} style={{ padding: '2px 7px', fontSize: 10 }}>
                <RotateCcw size={10} /> Reset
              </button>
            </div>
            <DockSlider label="Input x" value={s.x} min={0.2} max={4.8} step={0.1} color="var(--c-cosine)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('power-law', { x: v })} />
            <DockSlider label="Constant k" value={s.k} min={1} max={24} step={0.5} color="var(--c-phase)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('power-law', { k: v })} />
            {!s.compareThree && (
              <DockSlider label="Exponent n" value={s.n} min={-3} max={3} step={0.1} color="var(--c-second)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('power-law', { n: v, showCustomN: true })} />
            )}
            <div className="toggle-pills" style={{ marginTop: 8 }}>
              <button onClick={() => updateTerritory('power-law', { x: clamp(Number((s.x * 2).toFixed(2)), 0.2, 4.8) })}>Double x (×2)</button>
              <button onClick={() => updateTerritory('power-law', { x: clamp(Number((s.x / 2).toFixed(2)), 0.2, 4.8) })}>Halve x (÷2)</button>
              <button onClick={() => updateTerritory('power-law', { k: 12, x: 2, compareThree: true, manifestationId: 'generic' })}>k=12, x=2</button>
            </div>
          </div>

          <div className="dock-section">
            <div className="dock-heading"><span>Named Curves (overlay)</span></div>
            <div className="toggle-pills">
              {POWER_LAW_PRESETS.map((p) => (
                <button
                  key={p.n}
                  className={!s.compareThree && s.activeCurves.includes(p.n) ? 'is-active' : ''}
                  style={{ borderColor: s.activeCurves.includes(p.n) ? p.color : undefined }}
                  onClick={() => toggleCurve(p.n)}
                  title={`${p.label}: y = k·x^(${p.n})`}
                >
                  {p.short}
                </button>
              ))}
            </div>
          </div>

          {physicalReadout && (
            <div className="dock-section">
              <div className="dock-heading">
                <span>Physical Readout</span>
                <button
                  style={{ padding: '2px 7px', fontSize: 10 }}
                  onClick={() =>
                    openSymbolInspector(
                      s.manifestationId === 'travel'
                        ? 'k_travel'
                        : s.manifestationId === 'debroglie'
                          ? 'k_debroglie'
                          : s.manifestationId === 'string'
                            ? 'k_string'
                            : 'k_gravity'
                    )
                  }
                >
                  Expand k →
                </button>
              </div>
              <div className="telemetry-cell">
                <span className="t-label">{physicalReadout.label}</span>
                <span className="t-value" style={{ color: 'var(--c-sine)' }}>{physicalReadout.val}</span>
                <span className="mono" style={{ fontSize: 10, color: 'var(--dim)' }}>{physicalReadout.note}</span>
              </div>
            </div>
          )}

          <div className="dock-section">
            <div className="dock-heading"><span>Scaling Signature</span></div>
            <div className="telemetry-grid">
              <div className="telemetry-cell">
                <span className="t-label">Double x ⇒ y ×</span>
                <span className="t-value">{fmt(Math.pow(2, s.n), 2)}×</span>
              </div>
              <div className="telemetry-cell">
                <span className="t-label">Invariant x·y (n=−1)</span>
                <span className="t-value">{fmt(s.k, 1)}</span>
              </div>
            </div>
          </div>

          {(lens === 'analytical' || lens === 'research') && (
            <div className="dock-section">
              <div className="dock-heading"><span>Derivation</span></div>
              <div className="derivation-box">{TERRITORY_MAP['power-law'].derivation}</div>
            </div>
          )}

          <InquirySection territoryId="power-law" liveNote={`At x = ${fmt(s.x, 2)}, k = ${fmt(s.k, 1)}, y = ${customY === null ? 'undefined' : fmt(customY, 2)}.`} />
        </aside>
      )}
    </>
  );
};
