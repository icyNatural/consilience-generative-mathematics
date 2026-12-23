import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { EMBODIED_ACTIVITIES } from '../data/embodiedData';
import { useConsilience } from '../store/ConsilienceContext';
import { MathTypeset } from '../components/MathTypeset';
import { drawCurve, drawHandle, PALETTE, syncCanvasSize } from '../engine/viewport2d';
import { TAU } from '../engine/mathKernel';

export const EmbodiedView: React.FC = () => {
  const { embodied, updateEmbodied, transitionToTerritory, setMode } = useConsilience();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);

  const act = EMBODIED_ACTIVITIES.find((a) => a.id === embodied.activeActivityId) ?? EMBODIED_ACTIVITIES[0];
  const p = embodied.simParam;

  const selectActivity = (id: string) => {
    const next = EMBODIED_ACTIVITIES.find((a) => a.id === id);
    if (!next) return;
    updateEmbodied({ activeActivityId: id, simParam: next.paramDefault });
  };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      tRef.current += dt;
      const t = tRef.current;

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const { width: w, height: h } = syncCanvasSize(canvas);
          ctx.clearRect(0, 0, w, h);
          const cx = w / 2;
          const cy = h / 2;

          if (act.id === 'running') {
            const trackY = cy + 12;
            drawCurve(ctx, [{ x: 36, y: trackY }, { x: w - 36, y: trackY }], PALETTE.axis, 2);
            const prog = ((t * (p / 5)) * 0.28) % 1;
            const rx = 36 + prog * (w - 72);
            drawHandle(ctx, rx, trackY - 12, PALETTE.sine, 9, true, `${p.toFixed(1)} m/s`);
            ctx.font = '11px "JetBrains Mono", monospace';
            ctx.fillStyle = PALETTE.phase;
            ctx.fillText(`Finish time: ${(100 / p).toFixed(2)} s`, 36, 26);
          } else if (act.id === 'basketball') {
            const rad = (p * Math.PI) / 180;
            const g = 9.81;
            const v0 = 9.5;
            const tTotal = (2 * v0 * Math.sin(rad)) / g;
            const pts = Array.from({ length: 80 }, (_, i) => {
              const u = (i / 79) * tTotal;
              const x = v0 * Math.cos(rad) * u;
              const y = v0 * Math.sin(rad) * u - 0.5 * g * u * u;
              return { x: 40 + x * ((w - 80) / 10), y: h - 32 - y * ((h - 64) / 5) };
            });
            drawCurve(ctx, pts, PALETTE.phase, 2, [4, 4]);
            const uNow = (t * 0.8) % tTotal;
            const bx = 40 + v0 * Math.cos(rad) * uNow * ((w - 80) / 10);
            const by = h - 32 - (v0 * Math.sin(rad) * uNow - 0.5 * g * uNow * uNow) * ((h - 64) / 5);
            drawHandle(ctx, bx, by, PALETTE.phase, 8, true);
          } else if (act.id === 'dancing') {
            const n = Math.round(p);
            const r = Math.min(w, h) * 0.35;
            for (let i = 0; i < n; i++) {
              const a = t * 0.6 + (i * TAU) / n;
              const x = cx + Math.cos(a) * r;
              const y = cy + Math.sin(a) * r;
              drawCurve(ctx, [{ x: cx, y: cy }, { x, y }], 'rgba(110,231,200,0.45)', 1.5);
              drawHandle(ctx, x, y, i === 0 ? PALETTE.phase : PALETTE.sine, 6);
            }
          } else if (act.id === 'making-beats') {
            const r = Math.min(w, h) * 0.36;
            ctx.strokeStyle = 'rgba(141,163,160,0.28)';
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, TAU);
            ctx.stroke();
            const hitsA = Math.round(p);
            const drawDots = (count: number, rad: number, col: string) => {
              for (let i = 0; i < count; i++) {
                const a = (i * TAU) / count - Math.PI / 2;
                drawHandle(ctx, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, col, 5.5);
              }
            };
            drawDots(hitsA, r, PALETTE.sine);
            drawDots(2, r * 0.66, PALETTE.phase);
            const handA = (t * 0.85 * TAU) % TAU - Math.PI / 2;
            drawCurve(ctx, [{ x: cx, y: cy }, { x: cx + Math.cos(handA) * r, y: cy + Math.sin(handA) * r }], PALETTE.result, 1.5);
          } else if (act.id === 'sharing-candy') {
            const friends = Math.max(1, Math.round(p));
            const cols = Math.min(friends, 6);
            const rows = Math.ceil(friends / 6);
            for (let i = 0; i < friends; i++) {
              const gx = ((i % cols) + 0.5) / cols * (w - 60) + 30;
              const gy = (Math.floor(i / cols) + 0.5) / rows * (h - 50) + 25;
              const share = 12 / friends;
              ctx.strokeStyle = 'rgba(110,231,200,0.35)';
              ctx.beginPath();
              ctx.arc(gx, gy, 18, 0, TAU);
              ctx.stroke();
              ctx.font = '600 12px "JetBrains Mono", monospace';
              ctx.fillStyle = PALETTE.phase;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(share % 1 === 0 ? String(share) : share.toFixed(1), gx, gy);
            }
            ctx.textAlign = 'left';
          } else if (act.id === 'spinning') {
            const omega = 1.6 / (p * p);
            const armR = p * 54;
            const ang = t * omega;
            const x1 = cx + Math.cos(ang) * armR;
            const y1 = cy + Math.sin(ang) * armR;
            const x2 = cx - Math.cos(ang) * armR;
            const y2 = cy - Math.sin(ang) * armR;
            drawCurve(ctx, [{ x: x1, y: y1 }, { x: x2, y: y2 }], PALETTE.sine, 3);
            drawHandle(ctx, x1, y1, PALETTE.phase, 7);
            drawHandle(ctx, x2, y2, PALETTE.phase, 7);
            drawHandle(ctx, cx, cy, PALETTE.cosine, 5);
          } else if (act.id === 'shadows') {
            const rad = (p * Math.PI) / 180;
            const groundY = h - 38;
            const stickH = 92;
            const len = Math.min(w * 0.45, stickH / Math.tan(rad));
            drawCurve(ctx, [{ x: 30, y: groundY }, { x: w - 30, y: groundY }], PALETTE.axis, 2);
            drawCurve(ctx, [{ x: cx - 40, y: groundY }, { x: cx - 40, y: groundY - stickH }], PALETTE.sine, 4);
            drawCurve(ctx, [{ x: cx - 40, y: groundY }, { x: cx - 40 + len, y: groundY }], PALETTE.phase, 5);
            drawCurve(ctx, [{ x: cx - 40, y: groundY - stickH }, { x: cx - 40 + len, y: groundY }], 'rgba(245,194,123,0.45)', 1.2, [4, 4]);
          } else if (act.id === 'folding-paper') {
            const n = Math.round(p);
            const maxBars = Math.max(1, n);
            const bw = Math.max(6, (w - 80) / Math.max(12, maxBars));
            for (let i = 0; i <= n; i++) {
              const frac = Math.pow(i / Math.max(1, n), 2.6);
              const bh = Math.max(3, frac * (h - 56));
              ctx.fillStyle = i === n ? PALETTE.phase : PALETTE.sine;
              ctx.fillRect(34 + i * (bw * 0.9), h - 26 - bh, Math.max(4, bw * 0.72), bh);
            }
          } else if (act.id === 'water-ripples') {
            const gap = p * 90;
            for (let r = 8; r < 180; r += 22) {
              const rr = ((r + t * 48) % 180) + 6;
              ctx.strokeStyle = `rgba(110,231,200,${1 - rr / 190})`;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.arc(cx - gap, cy, rr, 0, TAU);
              ctx.stroke();
              ctx.strokeStyle = `rgba(230,149,198,${1 - rr / 190})`;
              ctx.beginPath();
              ctx.arc(cx + gap, cy, rr, 0, TAU);
              ctx.stroke();
            }
          } else {
            // Clapping Euclidean rhythm on 12-beat ring
            const k = Math.round(p);
            const r = Math.min(w, h) * 0.36;
            const hits = new Set<number>();
            for (let i = 0; i < k; i++) hits.add(Math.floor((i * 12) / k));
            for (let i = 0; i < 12; i++) {
              const a = (i * TAU) / 12 - Math.PI / 2;
              drawHandle(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, hits.has(i) ? PALETTE.sine : 'rgba(141,163,160,0.28)', hits.has(i) ? 7 : 4);
            }
            const curStep = Math.floor((t * 3.5) % 12);
            const ca = (curStep * TAU) / 12 - Math.PI / 2;
            drawCurve(ctx, [{ x: cx, y: cy }, { x: cx + Math.cos(ca) * r, y: cy + Math.sin(ca) * r }], PALETTE.phase, 2);
          }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [act.id, p]);

  return (
    <div className="full-view">
      <div className="embodied-layout">
        <aside className="embodied-rail" aria-label="Embodied mathematics activities">
          <div className="mono" style={{ fontSize: 9.5, color: 'var(--dim)', letterSpacing: '0.12em', textTransform: 'uppercase', padding: '4px 6px' }}>
            Everyday Math (10)
          </div>
          {EMBODIED_ACTIVITIES.map((item) => (
            <button
              key={item.id}
              className={act.id === item.id ? 'is-active' : ''}
              style={{ textAlign: 'left', padding: '7px 10px', whiteSpace: 'nowrap' }}
              onClick={() => selectActivity(item.id)}
            >
              {item.title}
            </button>
          ))}
        </aside>

        <section className="embodied-stage">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
            <div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--c-phase)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
                Embodied Mathematics · {act.subtitle}
              </div>
              <h1 className="serif" style={{ margin: '2px 0 4px', fontSize: 28, fontWeight: 400 }}>{act.title}</h1>
              <p style={{ margin: 0, fontSize: 13.5, color: 'var(--muted)' }}>{act.discovery}</p>
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button onClick={() => setMode('many-worlds')}>Many Worlds →</button>
              <button className="btn-primary" onClick={() => transitionToTerritory(act.linkedTerritory)}>
                Open Live Instrument <ArrowRight size={12} style={{ verticalAlign: '-2px' }} />
              </button>
            </div>
          </div>

          <div className="canvas-frame" style={{ height: 260, minHeight: 230 }}>
            <span className="canvas-badge">4. Interactive Simulation</span>
            <canvas ref={canvasRef} aria-label={`${act.title} interactive simulation`} />
          </div>

          <div style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 8, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <label className="mono" style={{ fontSize: 12, color: 'var(--ink)', minWidth: 160 }}>
              {act.paramLabel}: <strong style={{ color: 'var(--c-sine)' }}>{p}{act.paramUnit}</strong>
            </label>
            <input
              type="range"
              min={act.paramMin}
              max={act.paramMax}
              step={act.paramStep}
              value={p}
              style={{ flex: 1, minWidth: 160 }}
              onChange={(e) => updateEmbodied({ simParam: Number(e.target.value) })}
            />
          </div>

          <div className="embodied-steps">
            <div className="embodied-step-card">
              <div className="inquiry-axis">1. Physically Perform</div>
              <p style={{ margin: 0, fontSize: 12.5 }}>{act.perform}</p>
            </div>
            <div className="embodied-step-card" style={{ borderLeftColor: 'var(--c-cosine)' }}>
              <div className="inquiry-axis" style={{ color: 'var(--c-cosine)' }}>2. Observe</div>
              <p style={{ margin: 0, fontSize: 12.5 }}>{act.observe}</p>
            </div>
            <div className="embodied-step-card" style={{ borderLeftColor: 'var(--c-phase)' }}>
              <div className="inquiry-axis">3. Predict</div>
              <p style={{ margin: 0, fontSize: 12.5 }}>{act.predict}</p>
            </div>
            <div className="embodied-step-card" style={{ borderLeftColor: 'var(--c-second)' }}>
              <div className="inquiry-axis" style={{ color: 'var(--c-second)' }}>5. Numerical Explanation</div>
              <p style={{ margin: 0, fontSize: 12.5 }}>{act.numericalExplanation(p)}</p>
            </div>
            <div className="embodied-step-card" style={{ borderLeftColor: 'var(--c-result)' }}>
              <div className="inquiry-axis" style={{ color: 'var(--c-result)' }}>6. Mathematical Relationship</div>
              <div style={{ paddingTop: 4 }}>
                <MathTypeset node={act.ast} size="lg" />
              </div>
            </div>
            <div className="embodied-step-card">
              <div className="inquiry-axis">7. Discover Elsewhere</div>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--muted)' }}>{act.relatedWorldNote}</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
