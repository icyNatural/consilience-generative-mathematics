import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ATLAS_EDGES, ATLAS_NODES, DOMAIN_COLORS, EPISTEMIC_LABELS, type AtlasDomain, type AtlasEdge, type AtlasNode } from '../data/atlasData';
import type { EpistemicType } from '../engine/types';
import { getPointerPos, syncCanvasSize } from '../engine/viewport2d';
import { useConsilience } from '../store/ConsilienceContext';
import { TERRITORY_MAP } from '../data/territories';

const EP_COLORS: Record<EpistemicType, string> = {
  equivalence: '#6ee7c8',
  approximation: '#7db2ff',
  analogy: '#f5c27b',
  speculation: '#c59cf5',
};

export const AtlasView: React.FC = () => {
  const { transitionToTerritory } = useConsilience();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [domainFilter, setDomainFilter] = useState<AtlasDomain | 'All'>('All');
  const [epFilter, setEpFilter] = useState<EpistemicType | 'all'>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('unit-circle');
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const [nodePos, setNodePos] = useState<Record<string, { x: number; y: number }>>(() =>
    Object.fromEntries(ATLAS_NODES.map((n) => [n.id, { x: n.x, y: n.y }]))
  );
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const dragRef = useRef<{ type: 'node' | 'pan'; id?: string; lastX: number; lastY: number } | null>(null);

  const visibleNodes = useMemo(
    () => ATLAS_NODES.filter((n) => domainFilter === 'All' || n.domain === domainFilter),
    [domainFilter]
  );
  const visibleNodeSet = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);

  const visibleEdges = useMemo(
    () =>
      ATLAS_EDGES.filter(
        (e) =>
          (epFilter === 'all' || e.type === epFilter) &&
          (domainFilter === 'All' || visibleNodeSet.has(e.source) || visibleNodeSet.has(e.target))
      ),
    [epFilter, domainFilter, visibleNodeSet]
  );

  const activeFocusId = hoveredId ?? selectedNodeId;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);

    const toS = (nx: number, ny: number) => ({
      x: w / 2 + pan.x + nx * w * 0.42 * zoom,
      y: h / 2 + pan.y + ny * h * 0.42 * zoom,
    });

    // Draw edges
    for (const e of visibleEdges) {
      const a = nodePos[e.source];
      const b = nodePos[e.target];
      if (!a || !b) continue;
      const pa = toS(a.x, a.y);
      const pb = toS(b.x, b.y);
      const isSelected = selectedEdgeId === e.id;
      const isConnected = e.source === activeFocusId || e.target === activeFocusId;
      ctx.save();
      ctx.strokeStyle = EP_COLORS[e.type];
      ctx.globalAlpha = isSelected ? 1 : isConnected ? 0.78 : 0.18;
      ctx.lineWidth = isSelected ? 3 : isConnected ? 1.8 : 1;
      if (e.type === 'approximation') ctx.setLineDash([5, 3]);
      else if (e.type === 'analogy') ctx.setLineDash([2, 3]);
      else if (e.type === 'speculation') ctx.setLineDash([8, 4, 2, 4]);
      ctx.beginPath();
      ctx.moveTo(pa.x, pa.y);
      ctx.lineTo(pb.x, pb.y);
      ctx.stroke();
      ctx.restore();
    }

    // Draw nodes
    for (const n of ATLAS_NODES) {
      const p = nodePos[n.id];
      if (!p) continue;
      const sp = toS(p.x, p.y);
      const inDomain = visibleNodeSet.has(n.id);
      const isSel = selectedNodeId === n.id;
      const isNbr = visibleEdges.some(
        (e) => (e.source === activeFocusId && e.target === n.id) || (e.target === activeFocusId && e.source === n.id)
      );
      ctx.save();
      ctx.globalAlpha = inDomain || isNbr || isSel ? 1 : 0.2;
      const r = isSel ? 10 : n.id === 'unit-circle' || n.id === 'consilience-node' ? 9 : 6.5;
      if (isSel) {
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, r + 6, 0, Math.PI * 2);
        ctx.fillStyle = DOMAIN_COLORS[n.domain];
        ctx.globalAlpha = 0.22;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, r, 0, Math.PI * 2);
      ctx.fillStyle = DOMAIN_COLORS[n.domain];
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#090e11';
      ctx.stroke();

      ctx.font = isSel ? '600 11.5px Inter, sans-serif' : '500 10.5px Inter, sans-serif';
      ctx.fillStyle = isSel ? '#fff' : '#d2dedb';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, sp.x, sp.y + r + 13);
      ctx.restore();
    }
  }, [visibleEdges, visibleNodeSet, nodePos, selectedNodeId, selectedEdgeId, activeFocusId, pan, zoom]);

  const hitNode = (canvas: HTMLCanvasElement, px: number, py: number): AtlasNode | null => {
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = rect.height;
    let best: AtlasNode | null = null;
    let bestD = 20;
    for (const n of ATLAS_NODES) {
      const p = nodePos[n.id];
      const sx = w / 2 + pan.x + p.x * w * 0.42 * zoom;
      const sy = h / 2 + pan.y + p.y * h * 0.42 * zoom;
      const d = Math.hypot(px - sx, py - sy);
      if (d < bestD) {
        best = n;
        bestD = d;
      }
    }
    return best;
  };

  const selectedNode = ATLAS_NODES.find((n) => n.id === selectedNodeId) ?? ATLAS_NODES[0];
  const selectedEdge: AtlasEdge | null = selectedEdgeId ? ATLAS_EDGES.find((e) => e.id === selectedEdgeId) ?? null : null;
  const connectedEdges = visibleEdges.filter((e) => e.source === selectedNode.id || e.target === selectedNode.id);

  return (
    <div className="full-view">
      <div className="view-toolbar">
        <div className="toggle-pills">
          {(['All', 'Mathematics', 'Physics', 'Music', 'Computation', 'Engineering', 'Biology', 'Epistemology'] as const).map((dom) => (
            <button key={dom} className={domainFilter === dom ? 'is-active' : ''} onClick={() => setDomainFilter(dom)}>
              {dom}
            </button>
          ))}
        </div>
        <div className="toggle-pills">
          {(['all', 'equivalence', 'approximation', 'analogy', 'speculation'] as const).map((ep) => (
            <button
              key={ep}
              className={epFilter === ep ? 'is-active' : ''}
              style={ep !== 'all' ? { color: EP_COLORS[ep] } : undefined}
              onClick={() => setEpFilter(ep)}
            >
              {ep === 'all' ? 'All Links' : EPISTEMIC_LABELS[ep].label}
            </button>
          ))}
        </div>
      </div>

      <div className="atlas-layout">
        <div className="canvas-frame" style={{ borderRadius: 0, border: 'none' }}>
          <span className="canvas-badge">Consilience Atlas · {ATLAS_NODES.length} Concepts · {ATLAS_EDGES.length} Epistemic Links</span>
          <canvas
            ref={canvasRef}
            onPointerDown={(e) => {
              const p = getPointerPos(e.currentTarget, e.nativeEvent);
              const hit = hitNode(e.currentTarget, p.x, p.y);
              if (hit) {
                setSelectedNodeId(hit.id);
                setSelectedEdgeId(null);
                dragRef.current = { type: 'node', id: hit.id, lastX: p.x, lastY: p.y };
              } else {
                dragRef.current = { type: 'pan', lastX: p.x, lastY: p.y };
              }
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const p = getPointerPos(e.currentTarget, e.nativeEvent);
              if (!dragRef.current) {
                const hit = hitNode(e.currentTarget, p.x, p.y);
                setHoveredId(hit?.id ?? null);
                return;
              }
              const rect = e.currentTarget.getBoundingClientRect();
              const dx = p.x - dragRef.current.lastX;
              const dy = p.y - dragRef.current.lastY;
              dragRef.current.lastX = p.x;
              dragRef.current.lastY = p.y;
              if (dragRef.current.type === 'node' && dragRef.current.id) {
                const id = dragRef.current.id;
                setNodePos((prev) => ({
                  ...prev,
                  [id]: {
                    x: prev[id].x + dx / (rect.width * 0.42 * zoom),
                    y: prev[id].y + dy / (rect.height * 0.42 * zoom),
                  },
                }));
              } else {
                setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
              }
            }}
            onPointerUp={() => (dragRef.current = null)}
            onWheel={(e) => {
              e.preventDefault();
              setZoom((z) => Math.max(0.55, Math.min(2.2, z * (e.deltaY > 0 ? 0.92 : 1.08))));
            }}
            aria-label="Interactive Consilience knowledge graph"
          />
          <span className="canvas-hint">Drag nodes to rearrange · drag empty space to pan · scroll to zoom</span>
        </div>

        <aside className="atlas-inspector">
          <div>
            <div className="mono" style={{ fontSize: 10, color: DOMAIN_COLORS[selectedNode.domain], letterSpacing: '0.14em', textTransform: 'uppercase' }}>
              {selectedNode.domain}
            </div>
            <h2 className="serif" style={{ margin: '2px 0 6px', fontSize: 24, fontWeight: 400 }}>{selectedNode.label}</h2>
            {selectedNode.formula && (
              <div className="mono" style={{ fontSize: 12.5, color: 'var(--c-sine)', background: 'var(--bg)', padding: '6px 9px', borderRadius: 6, border: '1px solid var(--line)', marginBottom: 8 }}>
                {selectedNode.formula}
              </div>
            )}
            <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-soft)' }}>{selectedNode.summary}</p>
            <button
              className="btn-primary"
              style={{ marginTop: 10, width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}
              onClick={() => transitionToTerritory(selectedNode.territory, `Launched ${TERRITORY_MAP[selectedNode.territory].title} from Atlas node "${selectedNode.label}".`)}
            >
              Open in {TERRITORY_MAP[selectedNode.territory].title} <ArrowRight size={12} />
            </button>
          </div>

          {selectedEdge && (
            <div style={{ background: 'var(--bg)', border: `1px solid ${EP_COLORS[selectedEdge.type]}`, borderRadius: 8, padding: 11 }}>
              <span className={`ep-badge ${selectedEdge.type}`}>{EPISTEMIC_LABELS[selectedEdge.type].label}</span>
              <h4 style={{ margin: '6px 0 4px', fontSize: 13.5 }}>{selectedEdge.title}</h4>
              <p style={{ margin: 0, fontSize: 12, color: 'var(--ink-soft)' }}>{selectedEdge.sharedMath}</p>
              {selectedEdge.caveat && (
                <p style={{ margin: '6px 0 0', fontSize: 11.5, color: 'var(--c-phase)' }}>Caveat: {selectedEdge.caveat}</p>
              )}
            </div>
          )}

          <div style={{ borderTop: '1px solid var(--line)', paddingTop: 10 }}>
            <div className="dock-heading"><span>Shared-Math Connections ({connectedEdges.length})</span></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              {connectedEdges.map((e) => {
                const otherId = e.source === selectedNode.id ? e.target : e.source;
                const other = ATLAS_NODES.find((n) => n.id === otherId);
                return (
                  <button
                    key={e.id}
                    style={{
                      textAlign: 'left',
                      padding: '8px 10px',
                      background: selectedEdgeId === e.id ? 'var(--surface-hover)' : 'var(--bg)',
                      borderColor: selectedEdgeId === e.id ? EP_COLORS[e.type] : 'var(--line)',
                    }}
                    onClick={() => setSelectedEdgeId(e.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <strong style={{ fontSize: 12 }}>{other?.label}</strong>
                      <span className={`ep-badge ${e.type}`} style={{ fontSize: 9, padding: '1px 6px' }}>{e.type}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--muted)' }}>{e.title}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
