import type { Complex, OscillationState, Vec2, Vec3 } from './types';

export const TAU = Math.PI * 2;

export const clamp = (n: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, n));

export const degToRad = (d: number): number => (d * Math.PI) / 180;
export const radToDeg = (r: number): number => (r * 180) / Math.PI;

export const wrapDeg360 = (d: number): number => ((d % 360) + 360) % 360;
export const wrapRadTau = (r: number): number => ((r % TAU) + TAU) % TAU;

export const fmt = (n: number, digits = 3): string => {
  if (!Number.isFinite(n)) return '—';
  const clean = Math.abs(n) < 1e-9 ? 0 : n;
  return clean.toFixed(digits);
};

/* ---------------- Complex Numbers ---------------- */

export const cAdd = (a: Complex, b: Complex): Complex => ({ re: a.re + b.re, im: a.im + b.im });
export const cSub = (a: Complex, b: Complex): Complex => ({ re: a.re - b.re, im: a.im - b.im });
export const cMul = (a: Complex, b: Complex): Complex => ({
  re: a.re * b.re - a.im * b.im,
  im: a.re * b.im + a.im * b.re,
});
export const cExp = (theta: number): Complex => ({ re: Math.cos(theta), im: Math.sin(theta) });
export const cPolar = (r: number, theta: number): Complex => ({
  re: r * Math.cos(theta),
  im: r * Math.sin(theta),
});
export const cAbs = (z: Complex): number => Math.hypot(z.re, z.im);
export const cArg = (z: Complex): number => Math.atan2(z.im, z.re);

/* ---------------- Harmonic / Oscillation Kernel ---------------- */

export interface HarmonicSample {
  theta: number;
  omega: number;
  x: number;
  y: number;
  x2: number;
  y2: number;
  xSum: number;
  ySum: number;
  dyDt: number;
  d2yDt2: number;
  integralY: number;
  resultantAmp: number;
  period: number;
}

export function evalHarmonicSystem(s: OscillationState, t: number): HarmonicSample {
  const omega = TAU * s.freq;
  const phi = degToRad(s.phaseDeg);
  const theta = omega * t + phi;
  const x = s.amp * Math.cos(theta);
  const y = s.amp * Math.sin(theta);

  const omega2 = TAU * s.freq * s.freqRatio2;
  const dphi = degToRad(s.offsetDeg);
  const theta2 = omega2 * t + phi + dphi;
  const x2 = s.secondEnabled ? s.amp2 * Math.cos(theta2) : 0;
  const y2 = s.secondEnabled ? s.amp2 * Math.sin(theta2) : 0;

  const xSum = x + x2;
  const ySum = y + y2;

  const dyDt = s.amp * omega * Math.cos(theta);
  const d2yDt2 = -omega * omega * y;

  // Exact definite integral of A sin(omega u + phi) from 0 to t
  const integralY = omega > 1e-9 ? (-s.amp / omega) * (Math.cos(theta) - Math.cos(phi)) : s.amp * Math.sin(phi) * t;

  let resultantAmp = s.amp;
  if (s.secondEnabled) {
    if (Math.abs(s.freqRatio2 - 1) < 1e-6 && Math.abs(s.amp - s.amp2) < 1e-6) {
      resultantAmp = 2 * s.amp * Math.abs(Math.cos(dphi / 2));
    } else {
      resultantAmp = Math.hypot(xSum, ySum);
    }
  }

  return {
    theta,
    omega,
    x,
    y,
    x2,
    y2,
    xSum,
    ySum,
    dyDt,
    d2yDt2,
    integralY,
    resultantAmp,
    period: s.freq > 1e-9 ? 1 / s.freq : Infinity,
  };
}

export function fourierSum(harmonics: number[], theta: number): number {
  let sum = 0;
  for (let i = 0; i < harmonics.length; i++) {
    sum += harmonics[i] * Math.sin((i + 1) * theta);
  }
  return sum;
}

export function fourierEpicycles(harmonics: number[], theta: number): Array<{ re: number; im: number; r: number; n: number }> {
  const chain: Array<{ re: number; im: number; r: number; n: number }> = [];
  let re = 0;
  let im = 0;
  for (let i = 0; i < harmonics.length; i++) {
    const r = harmonics[i];
    const n = i + 1;
    if (Math.abs(r) < 1e-5) continue;
    re += r * Math.cos(n * theta);
    im += r * Math.sin(n * theta);
    chain.push({ re, im, r, n });
  }
  return chain;
}

export function fourierPreset(kind: 'sine' | 'square' | 'sawtooth' | 'triangle'): number[] {
  const out = new Array(8).fill(0);
  if (kind === 'sine') {
    out[0] = 1;
  } else if (kind === 'square') {
    for (let i = 0; i < 8; i++) {
      const n = i + 1;
      out[i] = n % 2 === 1 ? 4 / (Math.PI * n) : 0;
    }
  } else if (kind === 'sawtooth') {
    for (let i = 0; i < 8; i++) {
      const n = i + 1;
      out[i] = ((n % 2 === 1 ? 1 : -1) * 2) / (Math.PI * n);
    }
  } else if (kind === 'triangle') {
    for (let i = 0; i < 8; i++) {
      const n = i + 1;
      if (n % 2 === 1) {
        const sign = ((n - 1) / 2) % 2 === 0 ? 1 : -1;
        out[i] = (sign * 8) / (Math.PI * Math.PI * n * n);
      }
    }
  }
  return out;
}

/* ---------------- Magnitude / Lp Norms ---------------- */

export function lpNorm(x: number, y: number, p: number): number {
  if (p >= 7.9) return Math.max(Math.abs(x), Math.abs(y));
  const ax = Math.abs(x);
  const ay = Math.abs(y);
  if (ax === 0 && ay === 0) return 0;
  return Math.pow(Math.pow(ax, p) + Math.pow(ay, p), 1 / p);
}

/* ---------------- Linear Algebra 2x2 ---------------- */

export interface Mat2 {
  a: number;
  b: number;
  c: number;
  d: number;
}

export const applyMat2 = (m: Mat2, v: Vec2): Vec2 => ({
  x: m.a * v.x + m.b * v.y,
  y: m.c * v.x + m.d * v.y,
});

export const det2 = (m: Mat2): number => m.a * m.d - m.b * m.c;
export const trace2 = (m: Mat2): number => m.a + m.d;

export interface EigenResult {
  real: boolean;
  lambda1: Complex;
  lambda2: Complex;
  vec1: Vec2 | null;
  vec2: Vec2 | null;
}

export function eigen2(m: Mat2): EigenResult {
  const tr = trace2(m);
  const dt = det2(m);
  const disc = tr * tr - 4 * dt;

  if (disc >= -1e-9) {
    const s = Math.sqrt(Math.max(0, disc));
    const l1 = (tr + s) / 2;
    const l2 = (tr - s) / 2;
    const findVec = (lambda: number): Vec2 | null => {
      const r1x = m.a - lambda;
      const r1y = m.b;
      const r2x = m.c;
      const r2y = m.d - lambda;
      let vx = 0;
      let vy = 0;
      if (Math.hypot(r1x, r1y) >= Math.hypot(r2x, r2y)) {
        if (Math.hypot(r1x, r1y) < 1e-8) return null;
        vx = -r1y;
        vy = r1x;
      } else {
        if (Math.hypot(r2x, r2y) < 1e-8) return null;
        vx = -r2y;
        vy = r2x;
      }
      const len = Math.hypot(vx, vy);
      return len > 1e-8 ? { x: vx / len, y: vy / len } : null;
    };
    return {
      real: true,
      lambda1: { re: l1, im: 0 },
      lambda2: { re: l2, im: 0 },
      vec1: findVec(l1),
      vec2: Math.abs(l1 - l2) < 1e-6 ? null : findVec(l2),
    };
  }

  const im = Math.sqrt(-disc) / 2;
  return {
    real: false,
    lambda1: { re: tr / 2, im },
    lambda2: { re: tr / 2, im: -im },
    vec1: null,
    vec2: null,
  };
}

export function mat2Preset(kind: 'identity' | 'rotate45' | 'shear' | 'scale' | 'reflect' | 'collapse'): Mat2 {
  switch (kind) {
    case 'rotate45': {
      const s = Math.SQRT1_2;
      return { a: s, b: -s, c: s, d: s };
    }
    case 'shear':
      return { a: 1, b: 0.9, c: 0, d: 1 };
    case 'scale':
      return { a: 1.5, b: 0, c: 0, d: 0.7 };
    case 'reflect':
      return { a: 1, b: 0, c: 0, d: -1 };
    case 'collapse':
      return { a: 1, b: 1, c: 0.5, d: 0.5 };
    default:
      return { a: 1, b: 0, c: 0, d: 1 };
  }
}

/* ---------------- Growth & Recursion ---------------- */

export function evalGrowth(a: number, k: number, t: number, n: number): { continuous: number; discrete: number } {
  const continuous = a * Math.exp(k * t);
  const discrete = a * Math.pow(1 + k / Math.max(1, n), Math.max(1, n) * t);
  return { continuous, discrete };
}

export function logSpiralPoint(a: number, k: number, theta: number): Vec2 {
  const r = a * Math.exp(k * theta);
  return { x: r * Math.cos(theta), y: r * Math.sin(theta) };
}

export function logisticIterate(r: number, x0: number, steps: number): number[] {
  const xs = [clamp(x0, 0, 1)];
  for (let i = 0; i < steps; i++) {
    const prev = xs[xs.length - 1];
    xs.push(r * prev * (1 - prev));
  }
  return xs;
}

/* ---------------- Symmetry (Dihedral Dn) ---------------- */

export function regularPolygonVertices(n: number, radius: number, rotRad = -Math.PI / 2): Vec2[] {
  return Array.from({ length: n }, (_, i) => {
    const a = rotRad + (TAU * i) / n;
    return { x: radius * Math.cos(a), y: radius * Math.sin(a) };
  });
}

export function reflectPointAcrossAngle(p: Vec2, axisRad: number): Vec2 {
  const c = Math.cos(2 * axisRad);
  const s = Math.sin(2 * axisRad);
  return { x: p.x * c + p.y * s, y: p.x * s - p.y * c };
}

export function rotatePoint(p: Vec2, angleRad: number): Vec2 {
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c };
}

/* ---------------- Continuous Change & RK4 ODE ---------------- */

export interface OscillatorPhase {
  x: number;
  v: number;
}

export function rk4HarmonicStep(
  state: OscillatorPhase,
  dt: number,
  omega0: number,
  zeta: number,
  driveAmp = 0,
  driveFreq = 0,
  t = 0
): OscillatorPhase {
  const accel = (x: number, v: number, time: number) =>
    -2 * zeta * omega0 * v - omega0 * omega0 * x + driveAmp * Math.cos(driveFreq * time);

  const k1x = state.v;
  const k1v = accel(state.x, state.v, t);

  const k2x = state.v + 0.5 * dt * k1v;
  const k2v = accel(state.x + 0.5 * dt * k1x, state.v + 0.5 * dt * k1v, t + 0.5 * dt);

  const k3x = state.v + 0.5 * dt * k2v;
  const k3v = accel(state.x + 0.5 * dt * k2x, state.v + 0.5 * dt * k2v, t + 0.5 * dt);

  const k4x = state.v + dt * k3v;
  const k4v = accel(state.x + dt * k3x, state.v + dt * k3v, t + dt);

  return {
    x: state.x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x),
    v: state.v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v),
  };
}

export function riemannSum(fn: (x: number) => number, a: number, b: number, n: number): number {
  const count = Math.max(1, Math.round(n));
  const h = (b - a) / count;
  let sum = 0;
  for (let i = 0; i < count; i++) {
    sum += fn(a + (i + 0.5) * h) * h;
  }
  return sum;
}

export function resonanceAmplitude(omega0: number, omegaD: number, zeta: number): number {
  const r = omegaD / Math.max(0.05, omega0);
  const denom = Math.hypot(1 - r * r, 2 * zeta * r);
  return 1 / Math.max(0.08, denom);
}

/* ---------------- Uncertainty & Information ---------------- */

export function choose(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  let kk = Math.min(k, n - k);
  let res = 1;
  for (let i = 1; i <= kk; i++) {
    res = (res * (n - i + 1)) / i;
  }
  return res;
}

export function binomialPMF(n: number, k: number, p: number): number {
  return choose(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

export function gaussianPDF(x: number, mu: number, sigma: number): number {
  const s = Math.max(1e-6, sigma);
  const z = (x - mu) / s;
  return Math.exp(-0.5 * z * z) / (s * Math.sqrt(TAU));
}

export function shannonEntropy(probs: number[]): number {
  const total = probs.reduce((acc, p) => acc + Math.max(0, p), 0);
  if (total <= 1e-12) return 0;
  let h = 0;
  for (const raw of probs) {
    if (raw <= 0) continue;
    const p = raw / total;
    h -= p * Math.log2(p);
  }
  return h;
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function simulateWalks(steps: number, p: number, count: number, seed: number): number[][] {
  const rng = mulberry32(seed);
  const walks: number[][] = [];
  for (let w = 0; w < count; w++) {
    const path = [0];
    let pos = 0;
    for (let s = 0; s < steps; s++) {
      pos += rng() < p ? 1 : 0;
      path.push(pos);
    }
    walks.push(path);
  }
  return walks;
}

/* ---------------- Proportionality & Discreteness ---------------- */

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function continuedFraction(x: number, terms = 6): number[] {
  const cf: number[] = [];
  let v = x;
  for (let i = 0; i < terms; i++) {
    const f = Math.floor(v);
    cf.push(f);
    const frac = v - f;
    if (frac < 1e-7) break;
    v = 1 / frac;
  }
  return cf;
}

export function equalTemperamentRatio(ratio: number): { semitones: number; etRatio: number; centsOff: number } {
  const semitones = Math.round(12 * Math.log2(Math.max(1e-6, ratio)));
  const etRatio = Math.pow(2, semitones / 12);
  const centsOff = 1200 * Math.log2(ratio / etRatio);
  return { semitones, etRatio, centsOff };
}

export function modChordPairs(m: number, k: number): Array<[number, number]> {
  const count = Math.max(2, Math.round(m));
  return Array.from({ length: count }, (_, i) => [i, (i * k) % count]);
}

export function pascalRowMod(rows: number, mod: number): number[][] {
  const out: number[][] = [];
  for (let r = 0; r < rows; r++) {
    const row = new Array(r + 1).fill(1);
    for (let c = 1; c < r; c++) {
      row[c] = (out[r - 1][c - 1] + out[r - 1][c]) % mod;
    }
    out.push(row);
  }
  return out;
}

/* ---------------- Space & Structure ---------------- */

export const dot3 = (a: Vec3, b: Vec3): number => a.x * b.x + a.y * b.y + a.z * b.z;

export const cross3 = (a: Vec3, b: Vec3): Vec3 => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

export const norm3 = (a: Vec3): number => Math.hypot(a.x, a.y, a.z);

export const hypercube4DVertices = (): number[][] => {
  const verts: number[][] = [];
  for (let i = 0; i < 16; i++) {
    verts.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1,
    ]);
  }
  return verts;
};

export const hypercube4DEdges = (): Array<[number, number]> => {
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < 16; i++) {
    for (let bit = 0; bit < 4; bit++) {
      const j = i ^ (1 << bit);
      if (j > i) edges.push([i, j]);
    }
  }
  return edges;
};

export function rotate4DTo3D(v: number[], angleXW: number, angleYZ: number): Vec3 {
  let [x, y, z, w] = v;
  const cx = Math.cos(angleXW);
  const sx = Math.sin(angleXW);
  const nx = x * cx - w * sx;
  const nw = x * sx + w * cx;
  x = nx;
  w = nw;

  const cy = Math.cos(angleYZ);
  const sy = Math.sin(angleYZ);
  const ny = y * cy - z * sy;
  const nz = y * sy + z * cy;
  y = ny;
  z = nz;

  const persp = 2.9 / (2.9 - w * 0.72);
  return { x: x * persp, y: y * persp, z: z * persp };
}

export function matrixMultiply(A: number[][], B: number[][]): number[][] {
  const n = A.length;
  const out = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      let s = 0;
      for (let k = 0; k < n; k++) s += A[i][k] * B[k][j];
      out[i][j] = s;
    }
  }
  return out;
}

/* ---------------- Universal Power Laws & Physical Manifestations ---------------- */

import type { ComprehensionLens, DisclosureLevel } from './types';

export const H_PLANCK = 6.62607015e-34;       // J·s
export const M_ELECTRON = 9.1093837e-31;      // kg
export const G_NEWTON = 6.67430e-11;          // m³·kg⁻¹·s⁻²
export const C_SOUND = 343;                   // m/s (20°C dry air)
export const M_EARTH = 5.972e24;              // kg

export const POWER_LAW_PRESETS: Array<{ n: number; label: string; short: string; color: string }> = [
  { n: -3, label: 'Inverse cube', short: 'x⁻³', color: '#c59cf5' },
  { n: -2, label: 'Inverse square', short: 'x⁻²', color: '#f08282' },
  { n: -1, label: 'Inverse', short: 'x⁻¹', color: '#f5c27b' },
  { n: 0, label: 'Constant', short: 'x⁰', color: '#8da3a0' },
  { n: 0.5, label: 'Square root', short: '√x', color: '#a8e07c' },
  { n: 1, label: 'Direct', short: 'x¹', color: '#6ee7c8' },
  { n: 2, label: 'Quadratic', short: 'x²', color: '#7db2ff' },
  { n: 3, label: 'Cubic', short: 'x³', color: '#e695c6' },
];

export function evalPowerLaw(k: number, x: number, n: number): number | null {
  if (!Number.isFinite(k) || !Number.isFinite(x) || !Number.isFinite(n)) return null;
  if (x === 0 && n < 0) return null;
  if (x === 0 && n === 0) return k;
  if (x < 0 && !Number.isInteger(n)) return null;
  const val = k * Math.pow(x, n);
  return Number.isFinite(val) ? val : null;
}

export function evalThreeWayComparison(k: number, x: number): {
  direct: number;
  inverse: number | null;
  quadratic: number;
} {
  return {
    direct: k * x,
    inverse: Math.abs(x) < 1e-12 ? null : k / x,
    quadratic: k * x * x,
  };
}

export function evalTravelTime(distanceM: number, speedMS: number): number | null {
  if (speedMS <= 0) return null;
  return distanceM / speedMS;
}

export function evalDeBroglie(massKg: number, speedMS: number): number | null {
  if (massKg <= 0 || speedMS <= 0) return null;
  return H_PLANCK / (massKg * speedMS);
}

export function evalStringFreq(lengthM: number, tensionN: number, muKgM: number): number | null {
  if (lengthM <= 0 || tensionN < 0 || muKgM <= 0) return null;
  return (1 / (2 * lengthM)) * Math.sqrt(tensionN / muKgM);
}

export function evalGravity(m1Kg: number, m2Kg: number, rM: number): number | null {
  if (rM <= 0) return null;
  return (G_NEWTON * m1Kg * m2Kg) / (rM * rM);
}

export interface ManyWorldItem {
  id: string;
  title: string;
  domain: string;
  inputLabel: string;
  outputLabel: string;
  inputValue: number;
  inputUnit: string;
  outputValue: number;
  outputUnit: string;
  normalized: number;
  constantLabel: string;
  mechanismNote: string;
  symbolId: string;
  formatValue: (v: number) => string;
}

export function fmtSci(n: number, digits = 2): string {
  if (!Number.isFinite(n)) return '—';
  if (n === 0) return '0';
  const abs = Math.abs(n);
  if (abs >= 1e-3 && abs < 1e4) {
    return abs >= 100 ? n.toFixed(1) : abs >= 10 ? n.toFixed(2) : n.toFixed(digits);
  }
  const exp = Math.floor(Math.log10(abs));
  const mant = n / Math.pow(10, exp);
  const sup = String(exp)
    .replace(/-/g, '⁻')
    .replace(/0/g, '⁰')
    .replace(/1/g, '¹')
    .replace(/2/g, '²')
    .replace(/3/g, '³')
    .replace(/4/g, '⁴')
    .replace(/5/g, '⁵')
    .replace(/6/g, '⁶')
    .replace(/7/g, '⁷')
    .replace(/8/g, '⁸')
    .replace(/9/g, '⁹');
  return `${mant.toFixed(2)}×10${sup}`;
}

export function evalManyWorlds(multiplier: number): ManyWorldItem[] {
  const m = Math.max(0.25, Math.min(4.0, multiplier));
  const norm = 1 / m;
  return [
    {
      id: 'candy',
      title: 'Sharing 12 Candies',
      domain: 'Everyday',
      inputLabel: 'Friends n',
      outputLabel: 'Per person',
      inputValue: 2 * m,
      inputUnit: 'people',
      outputValue: 12 / (2 * m),
      outputUnit: 'candies',
      normalized: norm,
      constantLabel: 'k = 12 candies',
      mechanismNote: 'Fair partitioning of a fixed discrete total.',
      symbolId: 'k',
      formatValue: (v) => v.toFixed(v % 1 === 0 ? 0 : 2),
    },
    {
      id: 'running',
      title: 'Running 100 Meters',
      domain: 'Kinematics',
      inputLabel: 'Speed v',
      outputLabel: 'Time t',
      inputValue: 5 * m,
      inputUnit: 'm/s',
      outputValue: 100 / (5 * m),
      outputUnit: 's',
      normalized: norm,
      constantLabel: 'k = d = 100 m',
      mechanismNote: 'Constant distance covered at steady velocity.',
      symbolId: 'k_travel',
      formatValue: (v) => v.toFixed(2),
    },
    {
      id: 'string',
      title: 'Musical String Pitch',
      domain: 'Acoustics',
      inputLabel: 'Length L',
      outputLabel: 'Frequency f',
      inputValue: 0.65 * m,
      inputUnit: 'm',
      outputValue: evalStringFreq(0.65 * m, 72, 0.00084) ?? 0,
      outputUnit: 'Hz',
      normalized: norm,
      constantLabel: 'k = ½√(T/μ)',
      mechanismNote: 'Standing-wave boundary condition pins nodes at bridge & nut.',
      symbolId: 'k_string',
      formatValue: (v) => v.toFixed(1),
    },
    {
      id: 'sound',
      title: 'Sound Wavelength',
      domain: 'Waves',
      inputLabel: 'Frequency f',
      outputLabel: 'Wavelength λ',
      inputValue: 220 * m,
      inputUnit: 'Hz',
      outputValue: C_SOUND / (220 * m),
      outputUnit: 'm',
      normalized: norm,
      constantLabel: 'k = c ≈ 343 m/s',
      mechanismNote: 'Acoustic pressure wave traveling at fixed speed in air.',
      symbolId: 'k',
      formatValue: (v) => v.toFixed(2),
    },
    {
      id: 'ohm',
      title: 'Electrical Circuit (12 V)',
      domain: 'Engineering',
      inputLabel: 'Resistance R',
      outputLabel: 'Current I',
      inputValue: 6 * m,
      inputUnit: 'Ω',
      outputValue: 12 / (6 * m),
      outputUnit: 'A',
      normalized: norm,
      constantLabel: 'k = V = 12 V',
      mechanismNote: 'Fixed potential difference driving charge through ohmic resistance.',
      symbolId: 'k',
      formatValue: (v) => v.toFixed(2),
    },
    {
      id: 'boyle',
      title: 'Gas Pressure (Boyle’s Law)',
      domain: 'Thermodynamics',
      inputLabel: 'Volume V',
      outputLabel: 'Pressure P',
      inputValue: 2 * m,
      inputUnit: 'L',
      outputValue: 200 / (2 * m),
      outputUnit: 'kPa',
      normalized: norm,
      constantLabel: 'k = nRT = 200 L·kPa',
      mechanismNote: 'Constant-temperature molecular collisions inside a changing container.',
      symbolId: 'k',
      formatValue: (v) => v.toFixed(1),
    },
    {
      id: 'debroglie',
      title: 'Quantum Matter Wave',
      domain: 'Quantum',
      inputLabel: 'Speed v',
      outputLabel: 'Wavelength λ',
      inputValue: 1e6 * m,
      inputUnit: 'm/s',
      outputValue: (evalDeBroglie(M_ELECTRON, 1e6 * m) ?? 0) * 1e9,
      outputUnit: 'nm',
      normalized: norm,
      constantLabel: 'k = h/m_e',
      mechanismNote: 'Nonrelativistic wave–particle duality relating momentum to wavelength.',
      symbolId: 'k_debroglie',
      formatValue: (v) => v.toFixed(3),
    },
    {
      id: 'inertia',
      title: 'Spinning Skater',
      domain: 'Mechanics',
      inputLabel: 'Inertia I',
      outputLabel: 'Spin rate ω',
      inputValue: 1.5 * m,
      inputUnit: 'kg·m²',
      outputValue: 6 / (1.5 * m),
      outputUnit: 'rad/s',
      normalized: norm,
      constantLabel: 'k = L = 6 kg·m²/s',
      mechanismNote: 'Conservation of angular momentum with zero external torque.',
      symbolId: 'k',
      formatValue: (v) => v.toFixed(2),
    },
  ];
}

/* ---------------- Comprehension Lens Utilities ---------------- */

const LENS_ORDER: Record<ComprehensionLens, number> = {
  play: 0,
  intuitive: 1,
  visual: 2,
  numerical: 3,
  symbolic: 4,
  analytical: 5,
  research: 6,
};

export function lensRank(lens: ComprehensionLens): number {
  return LENS_ORDER[lens] ?? 2;
}

export function lensAtLeast(lens: ComprehensionLens, target: ComprehensionLens): boolean {
  return lensRank(lens) >= lensRank(target);
}

export function lensToDisclosure(lens: ComprehensionLens): DisclosureLevel {
  if (lens === 'play' || lens === 'intuitive') return 'phenomenon';
  if (lens === 'visual' || lens === 'numerical') return 'geometry';
  if (lens === 'symbolic') return 'notation';
  return 'derivation';
}

export function disclosureToLens(d?: DisclosureLevel): ComprehensionLens {
  switch (d) {
    case 'phenomenon':
      return 'play';
    case 'geometry':
      return 'visual';
    case 'notation':
      return 'symbolic';
    case 'derivation':
      return 'analytical';
    default:
      return 'visual';
  }
}
