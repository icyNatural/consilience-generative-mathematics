import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { fmt, matrixMultiply } from '../engine/mathKernel';
import { drawCurve, drawGrid, drawHandle, getPointerPos, PALETTE, syncCanvasSize, WorldTransform } from '../engine/viewport2d';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';

export const StructureInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, dockOpen } = useConsilience();
  const s = states.structure;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const draggingId = useRef<string | null>(null);
  const movedRef = useRef(false);

  const adjMatrix = useMemo(() => {
    const n = s.nodes.length;
    const mat = Array.from({ length: n }, () => new Array(n).fill(0));
    const idxMap = new Map(s.nodes.map((nd, i) => [nd.id, i]));
    for (const e of s.edges) {
      const a = idxMap.get(e.from);
      const b = idxMap.get(e.to);
      if (a !== undefined && b !== undefined) {
        mat[a][b] = 1;
        mat[b][a] = 1;
      }
    }
    return mat;
  }, [s.nodes, s.edges]);

  const adj2 = useMemo(() => matrixMultiply(adjMatrix, adjMatrix), [adjMatrix]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);

    if (s.mode === 'composition') {
      const xf = new WorldTransform(w / 2, h / 2, w / 6, h / 6);
      drawGrid(ctx, w, h, xf, 1, disclosure === 'notation' || disclosure === 'derivation');
      const f = (x: number) => s.fScale * x + s.fShift;
      const g = (x: number) => Math.pow(Math.abs(x), s.gPow) * (x >= 0 ? 1 : s.gPow % 2 === 0 ? 1 : -1) * 0.4 + s.gShift;

      const gfPts = [];
      const fgPts = [];
      for (let i = 0; i <= 180; i++) {
        const x = -2.4 + (i / 180) * 4.8;
        gfPts.push(xf.toScreen(x, g(f(x))));
        fgPts.push(xf.toScreen(x, f(g(x))));
      }
      drawCurve(ctx, gfPts, PALETTE.sine, 2.4);
      drawCurve(ctx, fgPts, PALETTE.second, 2.2, [5, 4]);
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = PALETTE.sine;
      ctx.fillText('g(f(x))', 18, 42);
      ctx.fillStyle = PALETTE.second;
      ctx.fillText('f(g(x))', 18, 60);
    } else {
      const toS = (x: number, y: number) => ({ x: w / 2 + x * w * 0.42, y: h / 2 + y * h * 0.42 });
      const nodeMap = new Map(s.nodes.map((nd) => [nd.id, nd]));

      // Draw edges
      for (const e of s.edges) {
        const a = nodeMap.get(e.from);
        const b = nodeMap.get(e.to);
        if (!a || !b) continue;
        drawCurve(ctx, [toS(a.x, a.y), toS(b.x, b.y)], 'rgba(110,231,200,0.52)', 1.8);
      }

      // Draw nodes
      for (const nd of s.nodes) {
        const pt = toS(nd.x, nd.y);
        const isSel = selectedNodeId === nd.id;
        drawHandle(ctx, pt.x, pt.y, isSel ? PALETTE.phase : PALETTE.cosine, isSel ? 12 : 10, isSel);
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillStyle = '#090e11';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(nd.label, pt.x, pt.y + 0.5);
      }
      ctx.textAlign = 'left';
    }
  }, [s, selectedNodeId, disclosure]);

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Structure</h1>
            <span className="stage-subtitle">Function composition & graph adjacency path algebra</span>
          </div>
          <div className="segmented">
            <button className={s.mode === 'network' ? 'is-active' : ''} onClick={() => updateTerritory('structure', { mode: 'network' })}>Graph & A²</button>
            <button className={s.mode === 'composition' ? 'is-active' : ''} onClick={() => updateTerritory('structure', { mode: 'composition' })}>g(f(x)) vs f(g(x))</button>
          </div>
        </div>

        <div className="canvas-region">
          <div className="canvas-frame">
            <span className="canvas-badge">
              {s.mode === 'network' ? `${s.nodes.length} nodes · ${s.edges.length} edges` : 'Non-commutativity of Composition'}
            </span>
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                if (s.mode !== 'network') return;
                const rect = e.currentTarget.getBoundingClientRect();
                const p = getPointerPos(e.currentTarget, e.nativeEvent);
                const hit = s.nodes.find((nd) => {
                  const sx = rect.width / 2 + nd.x * rect.width * 0.42;
                  const sy = rect.height / 2 + nd.y * rect.height * 0.42;
                  return Math.hypot(p.x - sx, p.y - sy) < 20;
                });
                movedRef.current = false;
                if (hit) {
                  draggingId.current = hit.id;
                  e.currentTarget.setPointerCapture(e.pointerId);
                } else if (s.nodes.length < 9) {
                  const nx = (p.x - rect.width / 2) / (rect.width * 0.42);
                  const ny = (p.y - rect.height / 2) / (rect.height * 0.42);
                  const id = `n${Date.now()}`;
                  const label = String.fromCharCode(65 + s.nodes.length);
                  updateTerritory('structure', { nodes: [...s.nodes, { id, label, x: nx, y: ny }] });
                }
              }}
              onPointerMove={(e) => {
                if (s.mode !== 'network' || !draggingId.current) return;
                movedRef.current = true;
                const rect = e.currentTarget.getBoundingClientRect();
                const p = getPointerPos(e.currentTarget, e.nativeEvent);
                const nx = (p.x - rect.width / 2) / (rect.width * 0.42);
                const ny = (p.y - rect.height / 2) / (rect.height * 0.42);
                updateTerritory('structure', {
                  nodes: s.nodes.map((nd) => (nd.id === draggingId.current ? { ...nd, x: nx, y: ny } : nd)),
                });
              }}
              onPointerUp={() => {
                if (draggingId.current && !movedRef.current) {
                  const id = draggingId.current;
                  if (selectedNodeId && selectedNodeId !== id) {
                    const exists = s.edges.find(
                      (ed) => (ed.from === selectedNodeId && ed.to === id) || (ed.from === id && ed.to === selectedNodeId)
                    );
                    const nextEdges = exists
                      ? s.edges.filter((ed) => ed !== exists)
                      : [...s.edges, { from: selectedNodeId, to: id }];
                    updateTerritory('structure', { edges: nextEdges });
                    setSelectedNodeId(null);
                  } else {
                    setSelectedNodeId(selectedNodeId === id ? null : id);
                  }
                }
                draggingId.current = null;
              }}
              aria-label="Interactive structure graph and composition canvas"
            />
            <span className="canvas-hint">
              {s.mode === 'network' ? 'Click empty space to add node · drag to move · click two nodes to toggle edge' : 'Compare solid g(f(x)) with dashed f(g(x))'}
            </span>
          </div>
        </div>

        <InteractiveEquation
          tokens={
            s.mode === 'network'
              ? [{ text: '(A²)ᵢⱼ = # of 2-step walks i → j', color: 'var(--c-sine)' }, { text: ' | diagonal (A²)ᵢᵢ = degree(i)', color: 'var(--c-phase)' }]
              : [{ text: 'g(f(x)) ≠ f(g(x))', color: 'var(--c-phase)' }, { text: ` | f(x)=${fmt(s.fScale, 1)}x+${fmt(s.fShift, 1)}` }]
          }
        />
        <TransitionRail territoryId="structure" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading">
              <span>{s.mode === 'network' ? '2-Step Walks Matrix A²' : 'Composition Controls'}</span>
              <button onClick={() => resetTerritory('structure')} style={{ padding: '2px 7px', fontSize: 10 }}><RotateCcw size={10} /> Reset</button>
            </div>
            {s.mode === 'network' ? (
              <div style={{ overflowX: 'auto' }}>
                <table className="mono" style={{ width: '100%', fontSize: 11, borderCollapse: 'collapse', textAlign: 'center' }}>
                  <thead>
                    <tr>
                      <th />
                      {s.nodes.map((nd) => (
                        <th key={nd.id} style={{ color: 'var(--c-cosine)', padding: 3 }}>{nd.label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {adj2.map((row, i) => (
                      <tr key={i}>
                        <td style={{ color: 'var(--c-cosine)', fontWeight: 600 }}>{s.nodes[i]?.label}</td>
                        {row.map((val, j) => (
                          <td
                            key={j}
                            style={{
                              padding: 3,
                              color: i === j ? 'var(--c-phase)' : val > 0 ? 'var(--c-sine)' : 'var(--dim)',
                              background: i === j ? 'rgba(245,194,123,0.08)' : undefined,
                            }}
                          >
                            {val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <>
                <DockSlider label="f scale" value={s.fScale} min={-2} max={2} step={0.1} color="var(--c-sine)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('structure', { fScale: v })} />
                <DockSlider label="f shift" value={s.fShift} min={-1.5} max={1.5} step={0.1} color="var(--c-sine)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('structure', { fShift: v })} />
                <DockSlider label="g power" value={s.gPow} min={1} max={3} step={1} color="var(--c-second)" onChange={(v) => updateTerritory('structure', { gPow: v })} />
                <DockSlider label="g shift" value={s.gShift} min={-1.5} max={1.5} step={0.1} color="var(--c-second)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('structure', { gShift: v })} />
              </>
            )}
          </div>
          {disclosure === 'derivation' && (
            <div className="dock-section"><div className="dock-heading"><span>Derivation</span></div><div className="derivation-box">{TERRITORY_MAP.structure.derivation}</div></div>
          )}
          <InquirySection territoryId="structure" />
        </aside>
      )}
    </>
  );
};
