import React, { useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { clamp, degToRad, fmt, reflectPointAcrossAngle, regularPolygonVertices, rotatePoint, TAU } from '../engine/mathKernel';
import { drawCurve, drawHandle, getPointerPos, PALETTE, syncCanvasSize, WorldTransform } from '../engine/viewport2d';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';

export const SymmetryInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, dockOpen } = useConsilience();
  const s = states.symmetry;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);
    const scale = Math.min(w, h) * 0.35;
    const xf = new WorldTransform(w / 2, h / 2, scale);

    // Mirror axes of Dn
    if (s.showAxes) {
      for (let i = 0; i < s.n; i++) {
        const ang = degToRad(s.mirrorAngleDeg) + (Math.PI * i) / s.n;
        const p1 = xf.toScreen(-Math.cos(ang) * 1.25, -Math.sin(ang) * 1.25);
        const p2 = xf.toScreen(Math.cos(ang) * 1.25, Math.sin(ang) * 1.25);
        drawCurve(ctx, [p1, p2], i === 0 ? 'rgba(245,194,123,0.75)' : 'rgba(141,163,160,0.18)', i === 0 ? 1.8 : 1, i === 0 ? [5, 4] : [3, 4]);
      }
    }

    // Polygon boundary
    const verts = regularPolygonVertices(s.n, 1.0, degToRad(s.mirrorAngleDeg) + (s.rotStep * TAU) / s.n);
    const polyPts = verts.map((v) => xf.toScreen(v.x, v.y));
    polyPts.push(polyPts[0]);
    ctx.save();
    ctx.fillStyle = 'rgba(110,231,200,0.05)';
    ctx.beginPath();
    polyPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    drawCurve(ctx, polyPts, 'rgba(110,231,200,0.55)', 1.8);

    // Orbit of motif point under Dn group
    const baseMotif = { x: s.motifX, y: s.motifY };
    const mirrorRad = degToRad(s.mirrorAngleDeg);
    for (let k = 0; k < s.n; k++) {
      const rot = (k * TAU) / s.n;
      const rPt = rotatePoint(baseMotif, rot);
      const rsPt = reflectPointAcrossAngle(rPt, mirrorRad);
      const sR = xf.toScreen(rPt.x, rPt.y);
      const sRS = xf.toScreen(rsPt.x, rsPt.y);

      drawCurve(ctx, [xf.toScreen(0, 0), sR], 'rgba(110,231,200,0.22)', 1);
      drawHandle(ctx, sR.x, sR.y, k === 0 ? PALETTE.phase : PALETTE.sine, k === 0 ? 6.5 : 4.2, k === 0);
      if (s.reflected) {
        drawHandle(ctx, sRS.x, sRS.y, PALETTE.second, 4.2, false);
      }
    }

    // Vertex labels tracking rotation/reflection
    if (disclosure !== 'phenomenon') {
      verts.forEach((v, i) => {
        const lblIdx = s.reflected ? (s.n - i) % s.n : i;
        const sv = xf.toScreen(v.x * 1.12, v.y * 1.12);
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillStyle = PALETTE.ink;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(lblIdx + 1), sv.x, sv.y);
      });
    }
  }, [s, disclosure]);

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Symmetry</h1>
            <span className="stage-subtitle">Dihedral group Dₙ — rotations, reflections & invariants</span>
          </div>
          <div className="toggle-pills">
            {[3, 4, 5, 6, 8, 12].map((n) => (
              <button key={n} className={s.n === n ? 'is-active' : ''} onClick={() => updateTerritory('symmetry', { n, rotStep: s.rotStep % n })}>
                D{n}
              </button>
            ))}
          </div>
        </div>

        <div className="canvas-region">
          <div className="canvas-frame">
            <span className="canvas-badge">Dihedral Group D_{s.n} · |D_{s.n}| = {2 * s.n} symmetries</span>
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                dragging.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragging.current) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const sc = Math.min(rect.width, rect.height) * 0.35;
                const p = getPointerPos(e.currentTarget, e.nativeEvent);
                updateTerritory('symmetry', {
                  motifX: clamp((p.x - rect.width / 2) / sc, -0.95, 0.95),
                  motifY: clamp((rect.height / 2 - p.y) / sc, -0.95, 0.95),
                });
              }}
              onPointerUp={() => (dragging.current = false)}
              aria-label="Interactive dihedral symmetry group polygon"
            />
            <span className="canvas-hint">Drag the gold motif dot — every symmetry copy updates together</span>
          </div>
        </div>

        <InteractiveEquation
          tokens={[
            { text: `|D_${s.n}| = 2 × ${s.n} = ${2 * s.n}`, color: 'var(--c-sine)' },
            { text: ' | ' },
            { text: `r^${s.rotStep}`, color: 'var(--c-phase)' },
            { text: s.reflected ? '· s' : '', color: 'var(--c-second)' },
            { text: ' |  s·r·s = r⁻¹' },
          ]}
        />
        <TransitionRail territoryId="symmetry" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading">
              <span>Group Controls</span>
              <button onClick={() => resetTerritory('symmetry')} style={{ padding: '2px 7px', fontSize: 10 }}><RotateCcw size={10} /> Reset</button>
            </div>
            <DockSlider label="Sides n" value={s.n} min={3} max={12} step={1} color="var(--c-sine)" onChange={(v) => updateTerritory('symmetry', { n: v, rotStep: s.rotStep % v })} />
            <DockSlider label="Rotation step rᵏ" value={s.rotStep} min={0} max={s.n - 1} step={1} color="var(--c-phase)" onChange={(v) => updateTerritory('symmetry', { rotStep: v })} />
            <DockSlider label="Mirror axis angle" value={s.mirrorAngleDeg} min={0} max={180} step={1} unit="°" color="var(--c-second)" onChange={(v) => updateTerritory('symmetry', { mirrorAngleDeg: v })} />
            <div className="toggle-pills" style={{ marginTop: 8 }}>
              <button className={s.reflected ? 'is-active' : ''} onClick={() => updateTerritory('symmetry', { reflected: !s.reflected })}>Reflect (s)</button>
              <button className={s.showAxes ? 'is-active' : ''} onClick={() => updateTerritory('symmetry', { showAxes: !s.showAxes })}>Mirror Axes</button>
            </div>
          </div>

          <div className="dock-section">
            <div className="dock-heading"><span>Invariance Check</span></div>
            <div className="telemetry-grid">
              <div className="telemetry-cell"><span className="t-label">Group Order</span><span className="t-value">{2 * s.n}</span></div>
              <div className="telemetry-cell"><span className="t-label">Handedness</span><span className="t-value">{s.reflected ? 'Flipped (−1)' : 'Same (+1)'}</span></div>
              <div className="telemetry-cell"><span className="t-label">Radius ‖m‖</span><span className="t-value">{fmt(Math.hypot(s.motifX, s.motifY), 3)}</span></div>
              <div className="telemetry-cell"><span className="t-label">Step Angle</span><span className="t-value">{fmt(360 / s.n, 1)}°</span></div>
            </div>
          </div>

          {disclosure === 'derivation' && (
            <div className="dock-section"><div className="dock-heading"><span>Derivation</span></div><div className="derivation-box">{TERRITORY_MAP.symmetry.derivation}</div></div>
          )}
          <InquirySection territoryId="symmetry" />
        </aside>
      )}
    </>
  );
};
