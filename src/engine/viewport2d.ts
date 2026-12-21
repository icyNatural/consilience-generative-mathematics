import type { DragHandle, Vec2 } from './types';

export const PALETTE = {
  bg: '#090e11',
  bgDeep: '#060a0c',
  gridMinor: 'rgba(141, 163, 160, 0.08)',
  gridMajor: 'rgba(141, 163, 160, 0.16)',
  axis: 'rgba(196, 210, 207, 0.34)',
  ink: '#e8efec',
  muted: '#8da3a0',
  dim: '#5e7472',
  sine: '#6ee7c8',
  cosine: '#7db2ff',
  phase: '#f5c27b',
  second: '#e695c6',
  result: '#fff3d6',
  scale: '#5de4c7',
  danger: '#f08282',
  ghost: 'rgba(232, 239, 236, 0.36)',
} as const;

export interface ViewportSize {
  width: number;
  height: number;
  dpr: number;
}

export function syncCanvasSize(canvas: HTMLCanvasElement): ViewportSize {
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const targetW = Math.round(width * dpr);
  const targetH = Math.round(height * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  return { width, height, dpr };
}

export class WorldTransform {
  cx: number;
  cy: number;
  scaleX: number;
  scaleY: number;

  constructor(cx: number, cy: number, scaleX: number, scaleY = scaleX) {
    this.cx = cx;
    this.cy = cy;
    this.scaleX = scaleX;
    this.scaleY = scaleY;
  }

  toScreen(wx: number, wy: number): Vec2 {
    return { x: this.cx + wx * this.scaleX, y: this.cy - wy * this.scaleY };
  }

  toWorld(sx: number, sy: number): Vec2 {
    return { x: (sx - this.cx) / this.scaleX, y: (this.cy - sy) / this.scaleY };
  }
}

export class HandleRegistry {
  handles: DragHandle[] = [];

  clear(): void {
    this.handles = [];
  }

  add(handle: DragHandle): void {
    this.handles.push(handle);
  }

  hitTest(sx: number, sy: number, touchMargin = 20): DragHandle | null {
    let best: DragHandle | null = null;
    let bestDist = Infinity;
    for (const h of this.handles) {
      const r = h.radius ?? touchMargin;
      const d = Math.hypot(sx - h.sx, sy - h.sy);
      if (d <= r && d < bestDist) {
        best = h;
        bestDist = d;
      }
    }
    return best;
  }
}

export function drawGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  xf: WorldTransform,
  step = 1,
  showLabels = false
): void {
  const minW = xf.toWorld(0, h);
  const maxW = xf.toWorld(w, 0);

  ctx.save();
  ctx.lineWidth = 1;
  ctx.strokeStyle = PALETTE.gridMinor;

  const startX = Math.floor(minW.x / step) * step;
  for (let x = startX; x <= maxW.x + step; x += step) {
    const p = xf.toScreen(x, 0);
    ctx.beginPath();
    ctx.moveTo(p.x, 0);
    ctx.lineTo(p.x, h);
    ctx.stroke();
  }

  const startY = Math.floor(minW.y / step) * step;
  for (let y = startY; y <= maxW.y + step; y += step) {
    const p = xf.toScreen(0, y);
    ctx.beginPath();
    ctx.moveTo(0, p.y);
    ctx.lineTo(w, p.y);
    ctx.stroke();
  }

  // Primary axes
  ctx.strokeStyle = PALETTE.axis;
  ctx.lineWidth = 1.25;
  if (xf.cy >= 0 && xf.cy <= h) {
    ctx.beginPath();
    ctx.moveTo(0, xf.cy);
    ctx.lineTo(w, xf.cy);
    ctx.stroke();
  }
  if (xf.cx >= 0 && xf.cx <= w) {
    ctx.beginPath();
    ctx.moveTo(xf.cx, 0);
    ctx.lineTo(xf.cx, h);
    ctx.stroke();
  }

  if (showLabels) {
    ctx.font = '10px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = PALETTE.dim;
    ctx.textAlign = 'center';
    for (let x = startX; x <= maxW.x; x += step) {
      if (Math.abs(x) < 1e-6) continue;
      const p = xf.toScreen(x, 0);
      if (p.x > 16 && p.x < w - 16) {
        ctx.fillText(Number(x.toFixed(1)).toString(), p.x, Math.min(h - 6, Math.max(12, xf.cy + 13)));
      }
    }
    ctx.textAlign = 'right';
    for (let y = startY; y <= maxW.y; y += step) {
      if (Math.abs(y) < 1e-6) continue;
      const p = xf.toScreen(0, y);
      if (p.y > 14 && p.y < h - 14) {
        ctx.fillText(Number(y.toFixed(1)).toString(), Math.min(w - 6, Math.max(24, xf.cx - 6)), p.y + 3);
      }
    }
  }
  ctx.restore();
}

export function drawArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  lineWidth = 2,
  headSize = 8,
  glow = false
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) return;
  const angle = Math.atan2(dy, dx);

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
  }
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  const hs = Math.min(headSize, len * 0.6);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - hs * Math.cos(angle - 0.42), y2 - hs * Math.sin(angle - 0.42));
  ctx.lineTo(x2 - hs * Math.cos(angle + 0.42), y2 - hs * Math.sin(angle + 0.42));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHandle(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  color: string,
  radius = 6,
  active = false,
  label?: string
): void {
  ctx.save();
  if (active) {
    ctx.beginPath();
    ctx.arc(sx, sy, radius + 7, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.22;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.beginPath();
  ctx.arc(sx, sy, radius + 2.5, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(9, 14, 17, 0.85)';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(sx, sy, radius, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = PALETTE.bg;
  ctx.stroke();

  if (label) {
    ctx.font = '500 10.5px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillStyle = color;
    ctx.fillText(label, sx + radius + 6, sy + 4);
  }
  ctx.restore();
}

export function drawCurve(
  ctx: CanvasRenderingContext2D,
  samples: Vec2[],
  color: string,
  lineWidth = 2,
  dash: number[] = [],
  glow = false
): void {
  if (samples.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.setLineDash(dash);
  if (glow) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 12;
  }
  ctx.beginPath();
  for (let i = 0; i < samples.length; i++) {
    if (i === 0) ctx.moveTo(samples[i].x, samples[i].y);
    else ctx.lineTo(samples[i].x, samples[i].y);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawPillLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  align: CanvasTextAlign = 'left'
): void {
  ctx.save();
  ctx.font = '500 10.5px "JetBrains Mono", ui-monospace, monospace';
  const metrics = ctx.measureText(text);
  const padX = 5;
  const h = 16;
  const w = metrics.width + padX * 2;
  const bx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
  const by = y - h / 2;

  ctx.fillStyle = 'rgba(9, 14, 17, 0.84)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bx, by, w, h, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, bx + padX, y + 0.5);
  ctx.restore();
}

export function getPointerPos(canvas: HTMLCanvasElement, e: PointerEvent | MouseEvent): Vec2 {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}
