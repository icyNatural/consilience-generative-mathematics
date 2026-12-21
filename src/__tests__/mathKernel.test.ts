import { describe, expect, it } from 'vitest';
import {
  binomialPMF,
  cAbs,
  cExp,
  det2,
  eigen2,
  equalTemperamentRatio,
  evalGrowth,
  evalHarmonicSystem,
  fourierPreset,
  fourierSum,
  gcd,
  hypercube4DEdges,
  hypercube4DVertices,
  lpNorm,
  mat2Preset,
  matrixMultiply,
  modChordPairs,
  riemannSum,
  rk4HarmonicStep,
  shannonEntropy,
  TAU,
} from '../engine/mathKernel';
import { DEFAULT_TERRITORY_STATES } from '../store/ConsilienceContext';

describe('CONSILIENCE Math Kernel Rigor', () => {
  it('preserves Pythagorean identity and Euler unit modulus across angles', () => {
    for (let deg = 0; deg <= 360; deg += 15) {
      const th = (deg * Math.PI) / 180;
      const z = cExp(th);
      expect(z.re * z.re + z.im * z.im).toBeCloseTo(1, 10);
      expect(cAbs(z)).toBeCloseTo(1, 10);
    }
  });

  it('matches exact harmonic derivative against central finite difference', () => {
    const s = { ...DEFAULT_TERRITORY_STATES.oscillation, amp: 1.4, freq: 2.0, phaseDeg: 35 };
    const t = 0.21;
    const h = 1e-6;
    const ev = evalHarmonicSystem(s, t);
    const numDeriv = (evalHarmonicSystem(s, t + h).y - evalHarmonicSystem(s, t - h).y) / (2 * h);
    expect(ev.dyDt).toBeCloseTo(numDeriv, 5);
  });

  it('matches exact definite integral of sine against Riemann sum', () => {
    const s = { ...DEFAULT_TERRITORY_STATES.oscillation, amp: 1.2, freq: 1.5, phaseDeg: 20 };
    const t = 0.43;
    const exact = evalHarmonicSystem(s, t).integralY;
    const numeric = riemannSum((u) => evalHarmonicSystem(s, u).y, 0, t, 500);
    expect(exact).toBeCloseTo(numeric, 5);
  });

  it('computes equal-amplitude interference amplitude 2A|cos(Δφ/2)|', () => {
    const base = { ...DEFAULT_TERRITORY_STATES.oscillation, amp: 1.25, amp2: 1.25, freqRatio2: 1, secondEnabled: true };
    expect(evalHarmonicSystem({ ...base, offsetDeg: 0 }, 0.1).resultantAmp).toBeCloseTo(2.5, 6);
    expect(evalHarmonicSystem({ ...base, offsetDeg: 90 }, 0.1).resultantAmp).toBeCloseTo(2.5 * Math.SQRT1_2, 6);
    expect(evalHarmonicSystem({ ...base, offsetDeg: 180 }, 0.1).resultantAmp).toBeCloseTo(0, 6);
  });

  it('evaluates truncated Fourier square wave partial sum exactly at π/2', () => {
    const sq = fourierPreset('square');
    const exact4 = (4 / Math.PI) * (1 - 1 / 3 + 1 / 5 - 1 / 7);
    expect(fourierSum(sq, Math.PI / 2)).toBeCloseTo(exact4, 10);
  });

  it('validates Lp norm ordering L_inf <= L_2 <= L_1', () => {
    const l1 = lpNorm(3, 4, 1);
    const l2 = lpNorm(3, 4, 2);
    const linf = lpNorm(3, 4, 8);
    expect(linf).toBe(4);
    expect(l2).toBeCloseTo(5, 8);
    expect(l1).toBe(7);
    expect(linf <= l2 && l2 <= l1).toBe(true);
  });

  it('computes determinant and eigenvalues for rotation, shear, and reflection matrices', () => {
    const rot = mat2Preset('rotate45');
    expect(det2(rot)).toBeCloseTo(1, 8);
    expect(eigen2(rot).real).toBe(false);

    const shear = mat2Preset('shear');
    expect(det2(shear)).toBeCloseTo(1, 8);
    expect(eigen2(shear).real).toBe(true);
    expect(eigen2(shear).lambda1.re).toBeCloseTo(1, 6);

    const refl = mat2Preset('reflect');
    expect(det2(refl)).toBeCloseTo(-1, 8);
  });

  it('converges discrete compounding toward continuous e^(kt)', () => {
    const res = evalGrowth(1, 0.5, 2, 10000);
    expect(res.discrete).toBeCloseTo(Math.E, 3);
    expect(res.continuous).toBeCloseTo(Math.E, 8);
  });

  it('conserves mechanical energy with RK4 when damping zeta = 0', () => {
    const omega0 = 2;
    let st = { x: 1.0, v: 0.0 };
    const e0 = 0.5 * (st.v * st.v + omega0 * omega0 * st.x * st.x);
    for (let i = 0; i < 400; i++) {
      st = rk4HarmonicStep(st, 0.02, omega0, 0);
    }
    const eEnd = 0.5 * (st.v * st.v + omega0 * omega0 * st.x * st.x);
    expect(eEnd).toBeCloseTo(e0, 5);
  });

  it('sums binomial PMF to 1 and maximizes Shannon entropy at uniform distribution', () => {
    let sum = 0;
    for (let k = 0; k <= 12; k++) sum += binomialPMF(12, k, 0.37);
    expect(sum).toBeCloseTo(1, 10);

    const hMax = shannonEntropy([0.25, 0.25, 0.25, 0.25]);
    const hSkew = shannonEntropy([0.7, 0.1, 0.1, 0.1]);
    expect(hMax).toBeCloseTo(2, 10);
    expect(hSkew).toBeLessThan(hMax);
  });

  it('confirms modular chord bijection when gcd(k, m) = 1 and tesseract geometry', () => {
    expect(gcd(7, 12)).toBe(1);
    const targets = new Set(modChordPairs(12, 7).map(([, j]) => j));
    expect(targets.size).toBe(12);

    expect(hypercube4DVertices().length).toBe(16);
    expect(hypercube4DEdges().length).toBe(32);
    expect(Math.abs(equalTemperamentRatio(3 / 2).centsOff)).toBeLessThan(2.5);
    expect(TAU).toBeCloseTo(2 * Math.PI, 10);
  });

  it('counts 2-step walks accurately via adjacency matrix squaring', () => {
    // Simple path A - B - C
    const A = [
      [0, 1, 0],
      [1, 0, 1],
      [0, 1, 0],
    ];
    const A2 = matrixMultiply(A, A);
    expect(A2[0][2]).toBe(1); // A -> B -> C
    expect(A2[1][1]).toBe(2); // degree of B
  });
});
