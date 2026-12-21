import React, { useEffect, useRef } from 'react';
import type { LexiconVisualType } from '../data/lexiconData';
import { PALETTE, syncCanvasSize } from '../engine/viewport2d';
import { TAU } from '../engine/mathKernel';

interface Props {
  type: LexiconVisualType;
}

export const LexiconMiniCanvas: React.FC<Props> = ({ type }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const { width: w, height: h } = syncCanvasSize(canvas);
      const t = (now - start) * 0.001;
      const cx = w / 2;
      const cy = h / 2;
      const r = Math.min(w, h) * 0.34;

      ctx.clearRect(0, 0, w, h);

      // Subtle guide ring/axis
      ctx.strokeStyle = 'rgba(141,163,160,0.14)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(10, cy);
      ctx.lineTo(w - 10, cy);
      ctx.stroke();

      switch (type) {
        case 'consilience': {
          const pts = [-1, 0, 1].map((i) => ({ x: cx + i * w * 0.28, y: cy + Math.sin(t + i) * 6 }));
          const hub = { x: cx, y: cy };
          pts.forEach((p, idx) => {
            ctx.strokeStyle = [PALETTE.cosine, PALETTE.phase, PALETTE.second][idx];
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y - 24);
            ctx.quadraticCurveTo((p.x + hub.x) / 2, cy - 30, hub.x, hub.y);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(p.x, p.y + 24);
            ctx.quadraticCurveTo((p.x + hub.x) / 2, cy + 30, hub.x, hub.y);
            ctx.stroke();
          });
          ctx.fillStyle = PALETTE.sine;
          ctx.beginPath();
          ctx.arc(hub.x, hub.y, 5 + Math.sin(t * 2.5) * 1.5, 0, TAU);
          ctx.fill();
          break;
        }
        case 'generativity': {
          const m = 48;
          const k = 2 + Math.sin(t * 0.45) * 0.5;
          ctx.strokeStyle = 'rgba(110,231,200,0.35)';
          ctx.lineWidth = 0.8;
          for (let i = 0; i < m; i++) {
            const a1 = (TAU * i) / m;
            const a2 = (TAU * ((i * k) % m)) / m;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(a1) * r * 1.1, cy + Math.sin(a1) * r * 1.1);
            ctx.lineTo(cx + Math.cos(a2) * r * 1.1, cy + Math.sin(a2) * r * 1.1);
            ctx.stroke();
          }
          break;
        }
        case 'isomorphism': {
          const a = t * 1.3;
          const lx = cx - w * 0.24;
          const rx = cx + w * 0.24;
          ctx.strokeStyle = PALETTE.cosine;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(lx, cy, r * 0.85, 0, TAU);
          ctx.stroke();
          const px = lx + Math.cos(a) * r * 0.85;
          const py = cy - Math.sin(a) * r * 0.85;
          ctx.fillStyle = PALETTE.sine;
          ctx.beginPath();
          ctx.arc(px, py, 4, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgba(245,194,123,0.45)';
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(rx - 22, py);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.strokeStyle = PALETTE.sine;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let i = 0; i <= 40; i++) {
            const u = i / 40;
            const sx = rx - 22 + u * 54;
            const sy = cy - Math.sin(a - u * TAU) * r * 0.85;
            if (i === 0) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.stroke();
          break;
        }
        case 'invariance': {
          const ang = t * 0.8;
          ctx.strokeStyle = 'rgba(110,231,200,0.4)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, TAU);
          ctx.stroke();
          const x = Math.cos(ang) * r;
          const y = Math.sin(ang) * r;
          ctx.strokeStyle = PALETTE.cosine;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + x, cy);
          ctx.stroke();
          ctx.strokeStyle = PALETTE.sine;
          ctx.beginPath();
          ctx.moveTo(cx + x, cy);
          ctx.lineTo(cx + x, cy - y);
          ctx.stroke();
          ctx.strokeStyle = PALETTE.result;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + x, cy - y);
          ctx.stroke();
          break;
        }
        case 'equivariance': {
          const a = Math.sin(t) * 0.45;
          const drawShape = (ox: number, col: string) => {
            ctx.save();
            ctx.translate(ox, cy);
            ctx.rotate(a);
            ctx.strokeStyle = col;
            ctx.lineWidth = 1.6;
            ctx.strokeRect(-14, -14, 28, 28);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(14, -14);
            ctx.stroke();
            ctx.restore();
          };
          drawShape(cx - 52, PALETTE.cosine);
          ctx.strokeStyle = PALETTE.phase;
          ctx.beginPath();
          ctx.moveTo(cx - 22, cy);
          ctx.lineTo(cx + 22, cy);
          ctx.stroke();
          drawShape(cx + 52, PALETTE.sine);
          break;
        }
        case 'compositionality': {
          const drawBlock = (x: number, label: string, col: string) => {
            ctx.strokeStyle = col;
            ctx.fillStyle = 'rgba(14,21,25,0.9)';
            ctx.lineWidth = 1.4;
            ctx.fillRect(x - 18, cy - 15, 36, 30);
            ctx.strokeRect(x - 18, cy - 15, 36, 30);
            ctx.fillStyle = col;
            ctx.font = '600 12px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(label, x, cy);
          };
          const pulse = ((t * 0.7) % 1) * 160 - 80;
          ctx.fillStyle = PALETTE.result;
          ctx.beginPath();
          ctx.arc(cx + pulse, cy, 4, 0, TAU);
          ctx.fill();
          ctx.strokeStyle = 'rgba(141,163,160,0.45)';
          ctx.beginPath();
          ctx.moveTo(cx - 80, cy);
          ctx.lineTo(cx + 80, cy);
          ctx.stroke();
          drawBlock(cx - 38, 'f', PALETTE.cosine);
          drawBlock(cx + 38, 'g', PALETTE.sine);
          break;
        }
        case 'superposition': {
          const plot = (fn: (u: number) => number, col: string, lw = 1.5) => {
            ctx.strokeStyle = col;
            ctx.lineWidth = lw;
            ctx.beginPath();
            for (let i = 0; i <= 80; i++) {
              const u = i / 80;
              const x = 16 + u * (w - 32);
              const y = cy - fn(u) * r * 0.55;
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          };
          plot((u) => Math.sin(u * TAU * 2 + t * 2), PALETTE.sine, 1.2);
          plot((u) => 0.7 * Math.sin(u * TAU * 3 - t * 1.4), PALETTE.second, 1.2);
          plot((u) => Math.sin(u * TAU * 2 + t * 2) + 0.7 * Math.sin(u * TAU * 3 - t * 1.4), PALETTE.result, 2);
          break;
        }
        case 'emergence': {
          ctx.fillStyle = PALETTE.sine;
          for (let i = 0; i < 16; i++) {
            const p = i / 15;
            const n = Math.exp(-Math.pow((p - 0.5) * 4.5, 2));
            const jitter = Math.sin(t * 2 + i * 1.7) * 2;
            const bh = n * (h * 0.7) + jitter;
            ctx.globalAlpha = 0.25 + n * 0.7;
            ctx.fillRect(24 + p * (w - 58), h - 14 - Math.max(4, bh), (w - 58) / 22, Math.max(4, bh));
          }
          ctx.globalAlpha = 1;
          break;
        }
        case 'homomorphism': {
          ctx.strokeStyle = PALETTE.cosine;
          for (let i = 0; i < 5; i++) {
            const lx = 26 + i * 24;
            const rx = cx + (i % 2 === 0 ? -18 : 18) + Math.sin(t) * 4;
            ctx.beginPath();
            ctx.moveTo(lx, 20);
            ctx.quadraticCurveTo((lx + rx) / 2, cy, rx, h - 22);
            ctx.stroke();
            ctx.fillStyle = PALETTE.sine;
            ctx.beginPath();
            ctx.arc(lx, 20, 3, 0, TAU);
            ctx.fill();
          }
          [cx - 18, cx + 18].forEach((rx) => {
            ctx.fillStyle = PALETTE.phase;
            ctx.beginPath();
            ctx.arc(rx + Math.sin(t) * 4, h - 22, 5, 0, TAU);
            ctx.fill();
          });
          break;
        }
        case 'recursion': {
          const branch = (x: number, y: number, len: number, ang: number, depth: number) => {
            if (depth === 0) return;
            const x2 = x + Math.cos(ang) * len;
            const y2 = y + Math.sin(ang) * len;
            ctx.strokeStyle = depth === 1 ? PALETTE.phase : PALETTE.sine;
            ctx.lineWidth = Math.max(0.8, depth * 0.55);
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x2, y2);
            ctx.stroke();
            const sway = 0.42 + Math.sin(t * 1.1) * 0.08;
            branch(x2, y2, len * 0.68, ang - sway, depth - 1);
            branch(x2, y2, len * 0.68, ang + sway, depth - 1);
          };
          branch(cx, h - 10, h * 0.28, -Math.PI / 2, 5);
          break;
        }
        case 'noesis':
        case 'epistemic-integration': {
          for (let i = 0; i < 3; i++) {
            const a = t * 0.5 + (i * TAU) / 3;
            ctx.strokeStyle = [PALETTE.sine, PALETTE.cosine, PALETTE.phase][i];
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(cx + Math.cos(a) * 14, cy + Math.sin(a) * 10, r * 0.72, 0, TAU);
            ctx.stroke();
          }
          ctx.fillStyle = PALETTE.result;
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, TAU);
          ctx.fill();
          break;
        }
        case 'quadrature': {
          const a = t * 1.3;
          ctx.strokeStyle = PALETTE.sine;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * r, cy - Math.sin(a) * r);
          ctx.stroke();
          ctx.strokeStyle = PALETTE.cosine;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a + Math.PI / 2) * r, cy - Math.sin(a + Math.PI / 2) * r);
          ctx.stroke();
          ctx.strokeStyle = PALETTE.phase;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(cx, cy, 12, -a - Math.PI / 2, -a);
          ctx.stroke();
          break;
        }
        case 'resonance': {
          ctx.strokeStyle = PALETTE.sine;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          for (let i = 0; i <= 80; i++) {
            const u = (i / 80) * 2.2;
            const amp = 1 / Math.hypot(1 - u * u, 0.25 * u);
            const x = 16 + (i / 80) * (w - 32);
            const y = h - 16 - Math.min(amp * 18, h - 30);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          const pulseX = 16 + (1 / 2.2) * (w - 32);
          ctx.fillStyle = PALETTE.phase;
          ctx.beginPath();
          ctx.arc(pulseX, 24 + Math.sin(t * 5) * 4, 4, 0, TAU);
          ctx.fill();
          break;
        }
        case 'duality': {
          const rot = t * 0.6;
          ctx.strokeStyle = PALETTE.cosine;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(cx - 28, cy, r * 0.55, r * 0.9, rot, 0, TAU);
          ctx.stroke();
          ctx.strokeStyle = PALETTE.phase;
          ctx.beginPath();
          ctx.ellipse(cx + 28, cy, r * 0.9, r * 0.55, -rot, 0, TAU);
          ctx.stroke();
          break;
        }
        case 'attractor': {
          ctx.strokeStyle = PALETTE.phase;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          for (let i = 0; i <= 140; i++) {
            const a = i * 0.14 + t * 0.8;
            const rr = r * 1.25 * Math.exp(-i * 0.025);
            const x = cx + Math.cos(a) * rr;
            const y = cy + Math.sin(a) * rr;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.fillStyle = PALETTE.sine;
          ctx.beginPath();
          ctx.arc(cx, cy, 4, 0, TAU);
          ctx.fill();
          break;
        }
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [type]);

  return <canvas ref={ref} style={{ width: '100%', height: '100%', display: 'block' }} />;
};
