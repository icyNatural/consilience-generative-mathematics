import React, { useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { applyMat2, clamp, det2, eigen2, fmt, mat2Preset, TAU, trace2 } from '../engine/mathKernel';
import { drawArrow, drawCurve, drawGrid, drawHandle, getPointerPos, HandleRegistry, PALETTE, syncCanvasSize, WorldTransform } from '../engine/viewport2d';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';
import type { TransformationState } from '../engine/types';

export const TransformationInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, highlightedSymbol, comparisonA, dockOpen } = useConsilience();
  const s = states.transformation;
  const refA = comparisonA?.territory === 'transformation' ? (comparisonA.state as TransformationState) : null;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handlesRef = useRef(new HandleRegistry());
  const dragRef = useRef<'i' | 'j' | null>(null);

  const mat = { a: s.a, b: s.b, c: s.c, d: s.d };
  const det = det2(mat);
  const tr = trace2(mat);
  const eig = eigen2(mat);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);
    const scale = Math.min(w, h) * 0.16;
    const xf = new WorldTransform(w / 2, h / 2, scale);
    drawGrid(ctx, w, h, xf, 1, disclosure === 'notation' || disclosure === 'derivation');

    // Warped grid
    if (s.showGrid) {
      ctx.save();
      ctx.lineWidth = 1;
      for (let k = -4; k <= 4; k++) {
        const p1 = applyMat2(mat, { x: k, y: -4 });
        const p2 = applyMat2(mat, { x: k, y: 4 });
        ctx.strokeStyle = k === 0 ? 'rgba(110,231,200,0.45)' : 'rgba(110,231,200,0.16)';
        drawCurve(ctx, [xf.toScreen(p1.x, p1.y), xf.toScreen(p2.x, p2.y)], ctx.strokeStyle, k === 0 ? 1.5 : 1);

        const q1 = applyMat2(mat, { x: -4, y: k });
        const q2 = applyMat2(mat, { x: 4, y: k });
        ctx.strokeStyle = k === 0 ? 'rgba(125,178,255,0.45)' : 'rgba(125,178,255,0.16)';
        drawCurve(ctx, [xf.toScreen(q1.x, q1.y), xf.toScreen(q2.x, q2.y)], ctx.strokeStyle, k === 0 ? 1.5 : 1);
      }
      ctx.restore();
    }

    // Ghost A parallelogram
    if (refA) {
      const mA = { a: refA.a, b: refA.b, c: refA.c, d: refA.d };
      const g0 = xf.toScreen(0, 0);
      const gi = xf.toScreen(mA.a, mA.c);
      const gj = xf.toScreen(mA.b, mA.d);
      const gij = xf.toScreen(mA.a + mA.b, mA.c + mA.d);
      drawCurve(ctx, [g0, gi, gij, gj, g0], PALETTE.ghost, 1.3, [4, 4]);
    }

    // Shaded signed determinant parallelogram
    if (s.showDet) {
      const o = xf.toScreen(0, 0);
      const pi = xf.toScreen(s.a, s.c);
      const pj = xf.toScreen(s.b, s.d);
      const pij = xf.toScreen(s.a + s.b, s.c + s.d);
      ctx.save();
      ctx.fillStyle = det >= 0 ? 'rgba(245,194,123,0.16)' : 'rgba(240,130,130,0.20)';
      if (highlightedSymbol === 'det') ctx.globalAlpha = 1.6;
      ctx.strokeStyle = det >= 0 ? PALETTE.phase : PALETTE.danger;
      ctx.lineWidth = highlightedSymbol === 'det' ? 2.6 : 1.2;
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(pi.x, pi.y);
      ctx.lineTo(pij.x, pij.y);
      ctx.lineTo(pj.x, pj.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Unit circle → Ellipse image
    if (s.showUnitCircle) {
      const orig = [];
      const warped = [];
      for (let i = 0; i <= 120; i++) {
        const th = (TAU * i) / 120;
        const v = { x: Math.cos(th), y: Math.sin(th) };
        orig.push(xf.toScreen(v.x, v.y));
        const wv = applyMat2(mat, v);
        warped.push(xf.toScreen(wv.x, wv.y));
      }
      drawCurve(ctx, orig, 'rgba(232,239,236,0.22)', 1, [4, 4]);
      drawCurve(ctx, warped, PALETTE.result, 2);
    }

    // Eigenvector invariant spans
    if (s.showEigen && eig.real) {
      [eig.vec1, eig.vec2].forEach((ev, idx) => {
        if (!ev) return;
        const p1 = xf.toScreen(-ev.x * 5, -ev.y * 5);
        const p2 = xf.toScreen(ev.x * 5, ev.y * 5);
        drawCurve(ctx, [p1, p2], PALETTE.phase, highlightedSymbol === 'eigen' ? 2.8 : 1.4, [6, 5], highlightedSymbol === 'eigen');
        const lam = idx === 0 ? eig.lambda1.re : eig.lambda2.re;
        const tip = xf.toScreen(ev.x * lam, ev.y * lam);
        drawHandle(ctx, tip.x, tip.y, PALETTE.phase, 3.8, false, `λ=${fmt(lam, 2)}`);
      });
    }

    // Draggable Basis Arrows î and ĵ
    const o = xf.toScreen(0, 0);
    const pi = xf.toScreen(s.a, s.c);
    const pj = xf.toScreen(s.b, s.d);

    drawArrow(ctx, o.x, o.y, pi.x, pi.y, PALETTE.cosine, highlightedSymbol === 'basisI' ? 4 : 2.6, 9, highlightedSymbol === 'basisI');
    drawArrow(ctx, o.x, o.y, pj.x, pj.y, PALETTE.sine, highlightedSymbol === 'basisJ' ? 4 : 2.6, 9, highlightedSymbol === 'basisJ');

    drawHandle(ctx, pi.x, pi.y, PALETTE.cosine, 6.5, true, `î (${fmt(s.a, 1)}, ${fmt(s.c, 1)})`);
    drawHandle(ctx, pj.x, pj.y, PALETTE.sine, 6.5, true, `ĵ (${fmt(s.b, 1)}, ${fmt(s.d, 1)})`);

    handlesRef.current.clear();
    handlesRef.current.add({ id: 'i', sx: pi.x, sy: pi.y, radius: 26 });
    handlesRef.current.add({ id: 'j', sx: pj.x, sy: pj.y, radius: 26 });
  }, [s, det, eig, disclosure, highlightedSymbol, refA]);

  const applyPreset = (kind: 'identity' | 'rotate45' | 'shear' | 'scale' | 'reflect' | 'collapse') => {
    const m = mat2Preset(kind);
    updateTerritory('transformation', { a: Number(m.a.toFixed(2)), b: Number(m.b.toFixed(2)), c: Number(m.c.toFixed(2)), d: Number(m.d.toFixed(2)) });
  };

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Transformation</h1>
            <span className="stage-subtitle">Drag basis vectors î and ĵ to warp the entire plane</span>
          </div>
          <div className="toggle-pills">
            {(['identity', 'rotate45', 'shear', 'scale', 'reflect', 'collapse'] as const).map((k) => (
              <button key={k} onClick={() => applyPreset(k)}>{k}</button>
            ))}
          </div>
        </div>

        <div className="canvas-region">
          <div className="canvas-frame">
            <span className="canvas-badge">Linear Map A : ℝ² → ℝ² · det(A) = {fmt(det, 2)}</span>
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                const p = getPointerPos(e.currentTarget, e.nativeEvent);
                const hit = handlesRef.current.hitTest(p.x, p.y, 28);
                if (!hit) return;
                dragRef.current = hit.id as 'i' | 'j';
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragRef.current) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const sc = Math.min(rect.width, rect.height) * 0.16;
                const p = getPointerPos(e.currentTarget, e.nativeEvent);
                let wx = clamp((p.x - rect.width / 2) / sc, -2.5, 2.5);
                let wy = clamp((rect.height / 2 - p.y) / sc, -2.5, 2.5);
                if (e.shiftKey) {
                  wx = Math.round(wx * 2) / 2;
                  wy = Math.round(wy * 2) / 2;
                }
                if (dragRef.current === 'i') updateTerritory('transformation', { a: Number(wx.toFixed(2)), c: Number(wy.toFixed(2)) });
                else updateTerritory('transformation', { b: Number(wx.toFixed(2)), d: Number(wy.toFixed(2)) });
              }}
              onPointerUp={() => (dragRef.current = null)}
              aria-label="Interactive 2x2 matrix transformation plane"
            />
            <span className="canvas-hint">Drag blue î or mint ĵ tips (Shift snaps to 0.5 grid)</span>
          </div>
        </div>

        <InteractiveEquation
          tokens={[
            { text: 'det' },
            { text: `[${fmt(s.a, 1)} ${fmt(s.b, 1)}; ${fmt(s.c, 1)} ${fmt(s.d, 1)}]`, symbol: 'det', color: det >= 0 ? 'var(--c-phase)' : 'var(--c-danger)', meaning: 'Signed area scale of the transformed unit square.' },
            { text: '=' },
            { text: fmt(det, 2), symbol: 'det', color: det >= 0 ? 'var(--c-result)' : 'var(--c-danger)' },
            { text: ' | ' },
            { text: 'î', symbol: 'basisI', color: 'var(--c-cosine)', meaning: `First column (${fmt(s.a, 2)}, ${fmt(s.c, 2)}).` },
            { text: 'ĵ', symbol: 'basisJ', color: 'var(--c-sine)', meaning: `Second column (${fmt(s.b, 2)}, ${fmt(s.d, 2)}).` },
            { text: eig.real ? ' | Real λ' : ' | Complex λ', symbol: 'eigen', color: 'var(--c-phase)', meaning: eig.real ? `Eigenvalues ${fmt(eig.lambda1.re, 2)}, ${fmt(eig.lambda2.re, 2)} stay on their invariant rays.` : `Complex conjugate pair ${fmt(eig.lambda1.re, 2)} ± ${fmt(eig.lambda1.im, 2)}i induces rotation.` },
          ]}
        />
        <TransitionRail territoryId="transformation" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading">
              <span>Matrix Entries</span>
              <button onClick={() => resetTerritory('transformation')} style={{ padding: '2px 7px', fontSize: 10 }}>
                <RotateCcw size={10} /> Reset
              </button>
            </div>
            <DockSlider label="a (î.x)" value={s.a} min={-2.5} max={2.5} step={0.05} color="var(--c-cosine)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('transformation', { a: v })} />
            <DockSlider label="c (î.y)" value={s.c} min={-2.5} max={2.5} step={0.05} color="var(--c-cosine)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('transformation', { c: v })} />
            <DockSlider label="b (ĵ.x)" value={s.b} min={-2.5} max={2.5} step={0.05} color="var(--c-sine)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('transformation', { b: v })} />
            <DockSlider label="d (ĵ.y)" value={s.d} min={-2.5} max={2.5} step={0.05} color="var(--c-sine)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('transformation', { d: v })} />
            <div className="toggle-pills" style={{ marginTop: 8 }}>
              <button className={s.showGrid ? 'is-active' : ''} onClick={() => updateTerritory('transformation', { showGrid: !s.showGrid })}>Warped Grid</button>
              <button className={s.showUnitCircle ? 'is-active' : ''} onClick={() => updateTerritory('transformation', { showUnitCircle: !s.showUnitCircle })}>Circle→Ellipse</button>
              <button className={s.showDet ? 'is-active' : ''} onClick={() => updateTerritory('transformation', { showDet: !s.showDet })}>Det Area</button>
              <button className={s.showEigen ? 'is-active' : ''} onClick={() => updateTerritory('transformation', { showEigen: !s.showEigen })}>Eigenvectors</button>
            </div>
          </div>

          <div className="dock-section">
            <div className="dock-heading"><span>Invariants</span></div>
            <div className="telemetry-grid">
              <div className="telemetry-cell"><span className="t-label">Determinant</span><span className="t-value" style={{ color: det < 0 ? 'var(--c-danger)' : undefined }}>{fmt(det, 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">Trace tr(A)</span><span className="t-value">{fmt(tr, 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">Orientation</span><span className="t-value">{Math.abs(det) < 0.02 ? 'Collapsed' : det > 0 ? 'Preserved' : 'Flipped'}</span></div>
              <div className="telemetry-cell"><span className="t-label">Spectrum</span><span className="t-value">{eig.real ? 'Real' : 'Complex'}</span></div>
            </div>
          </div>

          {disclosure === 'derivation' && (
            <div className="dock-section"><div className="dock-heading"><span>Derivation</span></div><div className="derivation-box">{TERRITORY_MAP.transformation.derivation}</div></div>
          )}
          <InquirySection territoryId="transformation" liveNote={eig.real ? `Real eigenvalues: ${fmt(eig.lambda1.re, 2)}, ${fmt(eig.lambda2.re, 2)}` : `Complex eigenvalues → rotational motion!`} />
        </aside>
      )}
    </>
  );
};
