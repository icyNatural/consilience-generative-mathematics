import React from 'react';
import { useConsilience } from '../store/ConsilienceContext';
import type { ComprehensionLens, TerritoryId } from '../engine/types';

const LENS_COPY: Record<ComprehensionLens, { label: string; generic: string }> = {
  play: {
    label: 'Play',
    generic: 'Drag directly on the canvas — no formulas required. Notice what bends, speeds up, or stays still.',
  },
  intuitive: {
    label: 'Intuitive',
    generic: 'Connect what you see to everyday motion, sound, sharing, or shadows before naming the symbols.',
  },
  visual: {
    label: 'Visual',
    generic: 'Watch matching colors link geometry, graphs, and motion simultaneously.',
  },
  numerical: {
    label: 'Numerical',
    generic: 'Test concrete values (like doubling an input) and watch exact substituted numbers update together.',
  },
  symbolic: {
    label: 'Symbolic',
    generic: 'Read the compact mathematical expression — tap any symbol to inspect its role and expand hidden constants.',
  },
  analytical: {
    label: 'Analytical',
    generic: 'Examine the underlying invariant, limiting case, or derivation proving why the relationship holds.',
  },
  research: {
    label: 'Research',
    generic: 'Probe boundaries, regime transitions, approximations, and generalizations to higher dimensions or domains.',
  },
};

const TERRITORY_LENS_NOTES: Partial<Record<TerritoryId, Partial<Record<ComprehensionLens, string>>>> = {
  'power-law': {
    play: 'Drag the glowing dot or switch on 3-Way Comparison — watch Direct, Inverse, and Quadratic pull apart.',
    intuitive: 'Same idea whether sharing 12 candies, running a race, or plucking a shorter guitar string: double the input, halve the share.',
    visual: 'Every power law passes through (1, k). Curves with n < 0 dive down toward an asymptote; n > 1 accelerate upward.',
    numerical: 'Try k = 12, x = 2: Direct = 24, Inverse = 6, Quadratic = 48. Double x to 4 and check 48, 3, 192.',
    symbolic: 'Tap k in any physical law (t = d/v, λ = h/p, f = ½L⁻¹√(T/μ), F = Gm₁m₂/r²) to recursively unpack hidden constants.',
    analytical: 'Power laws satisfy f(c·x) = cⁿ·f(x) — the unique continuous solutions to scale invariance.',
    research: 'When do empirical power laws hold only across finite decades, and how does log-log regression expose breakpoints?',
  },
  oscillation: {
    play: 'Grab the dot on the circle and spin it. Watch the wave chase its height in real time.',
    intuitive: 'A Ferris wheel seen from the side traces a smooth up-and-down sine wave.',
    visual: 'Mint tracks vertical height (sine), blue tracks horizontal width (cosine), gold shows angular speed.',
    numerical: 'Check the invariant: x² + y² always equals A² even while both coordinates swing through zero.',
    symbolic: 'Switch to Argand ℂ to read circular motion as z(t) = A·e^(i(ωt+φ)).',
    analytical: 'Differentiating shifts phase by +90° (quadrature), turning sine into cosine scaled by ω = 2πf.',
    research: 'Open Fourier Epicycles: how does orthogonal projection onto e^(inωt) converge in L² despite Gibbs overshoot?',
  },
};

export const LensContextBar: React.FC<{ territoryId: TerritoryId }> = ({ territoryId }) => {
  const { lens } = useConsilience();
  const info = LENS_COPY[lens];
  const note = TERRITORY_LENS_NOTES[territoryId]?.[lens] ?? info.generic;

  return (
    <div className="lens-bar" role="status" aria-live="polite">
      <span className="lens-pill">{info.label} Lens</span>
      <span>{note}</span>
    </div>
  );
};
