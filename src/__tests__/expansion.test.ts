import { describe, expect, it } from 'vitest';
import {
  disclosureToLens,
  evalDeBroglie,
  evalGravity,
  evalManyWorlds,
  evalPowerLaw,
  evalStringFreq,
  evalThreeWayComparison,
  evalTravelTime,
  G_NEWTON,
  H_PLANCK,
  lensAtLeast,
  M_EARTH,
  M_ELECTRON,
} from '../engine/mathKernel';
import { RELATIONSHIP_FAMILIES } from '../data/families';
import { EMBODIED_ACTIVITIES } from '../data/embodiedData';
import { LEXICON_ENTRIES } from '../data/lexiconData';
import { SYMBOL_REGISTRY } from '../data/symbolRegistry';

describe('Universal Expansion Mathematical Rigor', () => {
  it('computes exact 3-way comparison at k = 12, x = 2', () => {
    const res = evalThreeWayComparison(12, 2);
    expect(res.direct).toBe(24);
    expect(res.inverse).toBe(6);
    expect(res.quadratic).toBe(48);
  });

  it('guards power-law domain at x = 0 for negative exponents and negative x for fractional exponents', () => {
    expect(evalPowerLaw(12, 0, -1)).toBeNull();
    expect(evalPowerLaw(12, 0, -2)).toBeNull();
    expect(evalPowerLaw(12, -2, 0.5)).toBeNull();
    expect(evalPowerLaw(12, 0, 0)).toBe(12);
    expect(evalPowerLaw(5, 4, 0.5)).toBeCloseTo(10, 10);
    expect(evalPowerLaw(2, 3, 3)).toBe(54);
  });

  it('validates physical manifestations: travel time, de Broglie, string pitch, gravity', () => {
    expect(evalTravelTime(100, 5)).toBe(20);
    expect(evalTravelTime(100, 10)).toBe(10);
    expect(evalTravelTime(100, 0)).toBeNull();

    const lam1 = evalDeBroglie(M_ELECTRON, 1e6)!;
    const lam2 = evalDeBroglie(M_ELECTRON, 2e6)!;
    expect(lam1).toBeCloseTo(H_PLANCK / (M_ELECTRON * 1e6), 20);
    expect(lam2).toBeCloseTo(lam1 / 2, 20);

    const f1 = evalStringFreq(0.65, 72, 0.00084)!;
    const f2 = evalStringFreq(0.325, 72, 0.00084)!;
    expect(f2).toBeCloseTo(f1 * 2, 8);

    const g1 = evalGravity(M_EARTH, 100, 6.37e6)!;
    const g2 = evalGravity(M_EARTH, 100, 2 * 6.37e6)!;
    expect(g1).toBeCloseTo((G_NEWTON * M_EARTH * 100) / (6.37e6 * 6.37e6), 6);
    expect(g2).toBeCloseTo(g1 / 4, 8);
  });

  it('halves all 8 Many Worlds outputs simultaneously when multiplier doubles', () => {
    const w1 = evalManyWorlds(1.0);
    const w2 = evalManyWorlds(2.0);
    expect(w1.length).toBe(8);
    expect(w2.length).toBe(8);
    for (let i = 0; i < w1.length; i++) {
      expect(w2[i].outputValue).toBeCloseTo(w1[i].outputValue / 2, 6);
      expect(w2[i].normalized).toBeCloseTo(0.5, 10);
    }
  });

  it('verifies comprehension lens ordering and disclosure migration', () => {
    expect(disclosureToLens('phenomenon')).toBe('play');
    expect(disclosureToLens('geometry')).toBe('visual');
    expect(disclosureToLens('notation')).toBe('symbolic');
    expect(disclosureToLens('derivation')).toBe('analytical');
    expect(lensAtLeast('research', 'symbolic')).toBe(true);
    expect(lensAtLeast('play', 'numerical')).toBe(false);
  });

  it('contains all 9 relationship families, 10 embodied activities, 30 lexicon terms, and recursive symbols', () => {
    expect(RELATIONSHIP_FAMILIES.length).toBe(9);
    expect(EMBODIED_ACTIVITIES.length).toBe(10);
    expect(LEXICON_ENTRIES.length).toBe(30);
    expect(SYMBOL_REGISTRY.k.childIds).toContain('k_debroglie');
    expect(SYMBOL_REGISTRY.k_debroglie.childIds).toContain('h_planck');
    expect(SYMBOL_REGISTRY.k_string.childIds).toContain('T_tension');
    expect(SYMBOL_REGISTRY.k_gravity.childIds).toContain('G_newton');
  });
});
