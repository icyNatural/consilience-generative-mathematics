import React, { useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { clamp, cross3, dot3, fmt, hypercube4DEdges, hypercube4DVertices, norm3, rotate4DTo3D } from '../engine/mathKernel';
import { drawArrow, drawCurve, drawGrid, drawHandle, getPointerPos, HandleRegistry, PALETTE, syncCanvasSize, WorldTransform } from '../engine/viewport2d';
import { project3D } from '../engine/projection3d';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';

const TESS_VERTS = hypercube4DVertices();
const TESS_EDGES = hypercube4DEdges();

export const SpaceInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, dockOpen } = useConsilience();
  const s = states.space;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handlesRef = useRef(new HandleRegistry());
  const dragRef = useRef<{ id: string; lastX: number; lastY: number } | null>(null);

  const u = { x: s.ux, y: s.uy, z: s.mode === 'vectors-2d' ? 0 : s.uz };
  const v = { x: s.vx, y: s.vy, z: s.mode === 'vectors-2d' ? 0 : s.vz };
  const dp = dot3(u, v);
  const cp = cross3(u, v);
  const area = norm3(cp);
  const angDeg = (Math.acos(clamp(dp / Math.max(1e-6, norm3(u) * norm3(v)), -1, 1)) * 180) / Math.PI;

  useEffect(() => {
    if (s.mode !== 'tesseract' || !s.running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      updateTerritory('space', { rot4D: s.rot4D + dt * 0.55 });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [s.mode, s.running, s.rot4D, updateTerritory]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);

    if (s.mode === 'vectors-2d') {
      const scale = Math.min(w, h) * 0.18;
      const xf = new WorldTransform(w / 2, h / 2, scale);
      drawGrid(ctx, w, h, xf, 0.5, disclosure === 'notation' || disclosure === 'derivation');

      // Parallelogram area (|u × v|)
      const o = xf.toScreen(0, 0);
      const pu = xf.toScreen(s.ux, s.uy);
      const pv = xf.toScreen(s.vx, s.vy);
      const puv = xf.toScreen(s.ux + s.vx, s.uy + s.vy);
      ctx.save();
      ctx.fillStyle = 'rgba(230,149,198,0.12)';
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(pu.x, pu.y);
      ctx.lineTo(puv.x, puv.y);
      ctx.lineTo(pv.x, pv.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Orthogonal projection of u onto v
      const vLen2 = Math.max(1e-6, s.vx * s.vx + s.vy * s.vy);
      const projScale = (s.ux * s.vx + s.uy * s.vy) / vLen2;
      const pp = xf.toScreen(projScale * s.vx, projScale * s.vy);
      drawCurve(ctx, [pu, pp], 'rgba(245,194,123,0.5)', 1.3, [4, 4]);
      drawCurve(ctx, [o, pp], PALETTE.phase, 3.2);

      drawArrow(ctx, o.x, o.y, pu.x, pu.y, PALETTE.sine, 2.6, 8);
      drawArrow(ctx, o.x, o.y, pv.x, pv.y, PALETTE.cosine, 2.6, 8);
      drawHandle(ctx, pu.x, pu.y, PALETTE.sine, 6.5, true, `u`);
      drawHandle(ctx, pv.x, pv.y, PALETTE.cosine, 6.5, true, `v`);

      handlesRef.current.clear();
      handlesRef.current.add({ id: 'u', sx: pu.x, sy: pu.y, radius: 26 });
      handlesRef.current.add({ id: 'v', sx: pv.x, sy: pv.y, radius: 26 });
    } else if (s.mode === 'vectors-3d') {
      const cam = { yaw: s.yaw, pitch: s.pitch, distance: 5.2, fovScale: Math.min(w, h) * 1.1 };
      const pr = (x: number, y: number, z: number) => project3D({ x, y, z }, cam, w / 2, h / 2);
      const o = pr(0, 0, 0);
      drawCurve(ctx, [pr(-1.6, 0, 0), pr(1.6, 0, 0)], 'rgba(125,178,255,0.28)', 1);
      drawCurve(ctx, [pr(0, -1.6, 0), pr(0, 1.6, 0)], 'rgba(110,231,200,0.28)', 1);
      drawCurve(ctx, [pr(0, 0, -1.6), pr(0, 0, 1.6)], 'rgba(245,194,123,0.28)', 1);
      const pu = pr(u.x, u.y, u.z);
      const pv = pr(v.x, v.y, v.z);
      const pc = pr(cp.x * 0.5, cp.y * 0.5, cp.z * 0.5);
      drawArrow(ctx, o.x, o.y, pu.x, pu.y, PALETTE.sine, 2.5, 8);
      drawArrow(ctx, o.x, o.y, pv.x, pv.y, PALETTE.cosine, 2.5, 8);
      drawArrow(ctx, o.x, o.y, pc.x, pc.y, PALETTE.second, 2.2, 8);
      drawHandle(ctx, pu.x, pu.y, PALETTE.sine, 5, false, 'u');
      drawHandle(ctx, pv.x, pv.y, PALETTE.cosine, 5, false, 'v');
      drawHandle(ctx, pc.x, pc.y, PALETTE.second, 5, false, 'u×v');
    } else {
      // 4D Tesseract rotating projection
      const cam = { yaw: s.yaw, pitch: s.pitch, distance: 4.8, fovScale: Math.min(w, h) * 1.1 };
      const projected = TESS_VERTS.map((vert) => {
        const p3 = rotate4DTo3D(vert, s.rot4D, s.rot4D * 0.37);
        return project3D(p3, cam, w / 2, h / 2);
      });
      for (const [i, j] of TESS_EDGES) {
        const isW = (i ^ j) === 8;
        drawCurve(ctx, [projected[i], projected[j]], isW ? 'rgba(245,194,123,0.72)' : 'rgba(110,231,200,0.62)', isW ? 1.8 : 1.3);
      }
      projected.forEach((p, idx) => {
        drawHandle(ctx, p.x, p.y, idx >= 8 ? PALETTE.phase : PALETTE.sine, 3.6);
      });
    }
  }, [s, u, v, cp, disclosure]);

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Space</h1>
            <span className="stage-subtitle">Dot/cross geometry & higher-dimensional hypercubes</span>
          </div>
          <div className="segmented">
            <button className={s.mode === 'vectors-2d' ? 'is-active' : ''} onClick={() => updateTerritory('space', { mode: 'vectors-2d' })}>2D Vectors</button>
            <button className={s.mode === 'vectors-3d' ? 'is-active' : ''} onClick={() => updateTerritory('space', { mode: 'vectors-3d' })}>3D Cross</button>
            <button className={s.mode === 'tesseract' ? 'is-active' : ''} onClick={() => updateTerritory('space', { mode: 'tesseract' })}>4D Tesseract</button>
          </div>
        </div>

        <div className="canvas-region">
          <div className="canvas-frame">
            <span className="canvas-badge">
              {s.mode === 'tesseract' ? '4D Hypercube · 16 Vertices · 32 Edges' : s.mode === 'vectors-3d' ? '3D Vector Space ℝ³' : 'Projection & Signed Area'}
            </span>
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                if (s.mode === 'vectors-2d') {
                  const p = getPointerPos(e.currentTarget, e.nativeEvent);
                  const hit = handlesRef.current.hitTest(p.x, p.y, 28);
                  if (!hit) return;
                  dragRef.current = { id: hit.id, lastX: e.clientX, lastY: e.clientY };
                } else {
                  dragRef.current = { id: 'orbit', lastX: e.clientX, lastY: e.clientY };
                }
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragRef.current) return;
                if (dragRef.current.id === 'orbit') {
                  const dx = e.clientX - dragRef.current.lastX;
                  const dy = e.clientY - dragRef.current.lastY;
                  dragRef.current.lastX = e.clientX;
                  dragRef.current.lastY = e.clientY;
                  updateTerritory('space', { yaw: s.yaw + dx * 0.009, pitch: clamp(s.pitch + dy * 0.009, -1.4, 1.4) });
                } else {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const sc = Math.min(rect.width, rect.height) * 0.18;
                  const p = getPointerPos(e.currentTarget, e.nativeEvent);
                  const wx = clamp((p.x - rect.width / 2) / sc, -2.2, 2.2);
                  const wy = clamp((rect.height / 2 - p.y) / sc, -2.2, 2.2);
                  if (dragRef.current.id === 'u') updateTerritory('space', { ux: wx, uy: wy });
                  else updateTerritory('space', { vx: wx, vy: wy });
                }
              }}
              onPointerUp={() => (dragRef.current = null)}
              aria-label="Interactive space vectors and 4D tesseract"
            />
            <span className="canvas-hint">{s.mode === 'vectors-2d' ? 'Drag u or v tips to inspect dot projection' : 'Drag anywhere to orbit 3D/4D space'}</span>
          </div>
        </div>

        <InteractiveEquation
          tokens={
            s.mode === 'tesseract'
              ? [{ text: `d=${s.dimension}: vertices = 2^d = ${Math.pow(2, s.dimension)}`, color: 'var(--c-sine)' }, { text: ` | volume = ${s.scaleEdge}^${s.dimension} = ${Math.pow(s.scaleEdge, s.dimension).toLocaleString()}`, color: 'var(--c-phase)' }]
              : [{ text: `u·v = ${fmt(dp, 2)}`, color: 'var(--c-phase)' }, { text: ` | ‖u×v‖ = ${fmt(area, 2)}`, color: 'var(--c-second)' }, { text: ` | θ = ${angDeg.toFixed(1)}°`, color: 'var(--c-result)' }]
          }
        />
        <TransitionRail territoryId="space" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading">
              <span>Controls</span>
              <button onClick={() => resetTerritory('space')} style={{ padding: '2px 7px', fontSize: 10 }}><RotateCcw size={10} /> Reset</button>
            </div>
            {s.mode === 'tesseract' ? (
              <>
                <button className="btn-primary" style={{ marginBottom: 10 }} onClick={() => updateTerritory('space', { running: !s.running })}>
                  {s.running ? <Pause size={12} /> : <Play size={12} />} {s.running ? 'Pause 4D Spin' : 'Play 4D Spin'}
                </button>
                <DockSlider label="Dimension d" value={s.dimension} min={1} max={10} step={1} color="var(--c-sine)" onChange={(v) => updateTerritory('space', { dimension: v })} />
                <DockSlider label="Edge length s" value={s.scaleEdge} min={1} max={5} step={1} color="var(--c-phase)" onChange={(v) => updateTerritory('space', { scaleEdge: v })} />
              </>
            ) : (
              <>
                <DockSlider label="u.x" value={s.ux} min={-2.2} max={2.2} step={0.1} color="var(--c-sine)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('space', { ux: v })} />
                <DockSlider label="u.y" value={s.uy} min={-2.2} max={2.2} step={0.1} color="var(--c-sine)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('space', { uy: v })} />
                <DockSlider label="v.x" value={s.vx} min={-2.2} max={2.2} step={0.1} color="var(--c-cosine)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('space', { vx: v })} />
                <DockSlider label="v.y" value={s.vy} min={-2.2} max={2.2} step={0.1} color="var(--c-cosine)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('space', { vy: v })} />
              </>
            )}
          </div>
          {disclosure === 'derivation' && (
            <div className="dock-section"><div className="dock-heading"><span>Derivation</span></div><div className="derivation-box">{TERRITORY_MAP.space.derivation}</div></div>
          )}
          <InquirySection territoryId="space" />
        </aside>
      )}
    </>
  );
};
