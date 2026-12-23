import { mFrac, mGroup, mInt, mNum, mOp, mParen, mPow, mSub, mSym, type MathNode } from '../components/MathTypeset';
import type { AppMode, RelationshipFamilyId, TerritoryId } from '../engine/types';

export interface RelationshipFamily {
  id: RelationshipFamilyId;
  title: string;
  ast: MathNode;
  intuitive: string;
  examples: string[];
  overlaps: Array<{ to: RelationshipFamilyId; note: string }>;
  linkedTerritory: TerritoryId;
  linkedMode?: AppMode;
  vocab: string[];
}

export const RELATIONSHIP_FAMILIES: RelationshipFamily[] = [
  {
    id: 'power-laws',
    title: 'Power laws',
    ast: mGroup(mSym('y', { color: '#6ee7c8' }), mOp('='), mSym('k', { symbolId: 'k', color: '#f5c27b' }), mPow(mSym('x', { symbolId: 'x', color: '#7db2ff' }), mSym('n', { symbolId: 'n', color: '#e695c6' }))),
    intuitive: 'Multiply the input by c, and the output always multiplies by cⁿ — scale-free proportionality.',
    examples: ['Gravity F ∝ 1/r²', 'Travel time t = d/v', 'Kinetic energy ½mv²', 'Circular area πr²'],
    overlaps: [
      { to: 'logarithmic', note: 'Taking logs turns y = kxⁿ into a straight line with slope n.' },
      { to: 'differential', note: 'The derivative of kxⁿ is knx^(n−1): still a power law.' },
    ],
    linkedTerritory: 'power-law',
    vocab: ['Proportionality', 'Exponent', 'Coefficient', 'Universality'],
  },
  {
    id: 'exponential',
    title: 'Exponential',
    ast: mGroup(mSym('y', { color: '#6ee7c8' }), mOp('='), mSym('a', { color: '#5de4c7' }), mPow(mSym('e', { color: '#f5c27b', italic: true }), mGroup(mSym('k', { color: '#e695c6' }), mSym('x', { color: '#7db2ff' })))),
    intuitive: 'Equal steps forward multiply the current value by the same fixed factor.',
    examples: ['Paper folding thickness', 'Compound interest', 'Radioactive decay', 'Viral spread'],
    overlaps: [
      { to: 'logarithmic', note: 'Logarithms are the exact inverse of exponentials.' },
      { to: 'oscillatory', note: 'Replacing real k with imaginary iω turns growth into rotation e^(iωt).' },
    ],
    linkedTerritory: 'growth',
    vocab: ['Exponent', 'Self-Similarity', 'Recursion'],
  },
  {
    id: 'logarithmic',
    title: 'Logarithmic',
    ast: mGroup(mSym('y', { color: '#6ee7c8' }), mOp('='), mSym('k', { color: '#f5c27b' }), mOp('ln'), mSym('x', { color: '#7db2ff' })),
    intuitive: 'Counts how many equal multiplications it takes to reach a scale — turns multiplication into addition.',
    examples: ['Musical octaves', 'Decibels & loudness', 'Richter magnitude', 'Shannon entropy bits'],
    overlaps: [
      { to: 'power-laws', note: 'Compresses huge power-law ranges onto straight visual lines.' },
      { to: 'probabilistic', note: 'Surprise −log₂(p) turns multiplied odds into additive bits.' },
    ],
    linkedTerritory: 'magnitude',
    vocab: ['Homomorphism', 'Asymptote', 'Dimensionality'],
  },
  {
    id: 'oscillatory',
    title: 'Oscillatory',
    ast: mGroup(
      mSym('y', { color: '#6ee7c8' }),
      mOp('='),
      mSym('A', { symbolId: 'A', color: '#5de4c7' }),
      mOp('sin'),
      mParen(mGroup(mSym('ω', { symbolId: 'omega', color: '#f5c27b' }), mSym('x', { color: '#7db2ff' }), mOp('+'), mSym('φ', { color: '#e695c6' })))
    ),
    intuitive: 'Repeating back-and-forth motion born from a steady shadow of circular rotation.',
    examples: ['Sound waves', 'AC electricity', 'Pendulums', 'Light & radio'],
    overlaps: [
      { to: 'exponential', note: 'Euler’s identity e^(iθ) = cos θ + i sin θ unites rotation and exponents.' },
      { to: 'superposition', note: 'Adding oscillations creates harmonics, chords, and interference.' },
    ],
    linkedTerritory: 'oscillation',
    vocab: ['Periodicity', 'Quadrature', 'Resonance'],
  },
  {
    id: 'superposition',
    title: 'Superposition',
    ast: mGroup(mSym('y', { color: '#fff3d6' }), mOp('='), mSym('f', { color: '#6ee7c8' }), mParen(mSym('x')), mOp('+'), mSym('g', { color: '#e695c6' }), mParen(mSym('x'))),
    intuitive: 'Independent effects simply add together point by point inside linear systems.',
    examples: ['Water ripple interference', 'Musical chords', 'Fourier synthesis', 'Noise cancellation'],
    overlaps: [
      { to: 'oscillatory', note: 'Harmonic waves sum into arbitrarily complex periodic forms.' },
      { to: 'integral', note: 'Continuous superposition becomes an integral.' },
    ],
    linkedTerritory: 'interaction',
    vocab: ['Superposition', 'Compositionality', 'Emergence'],
  },
  {
    id: 'differential',
    title: 'Differential',
    ast: mFrac(mGroup(mOp('d'), mSym('y', { color: '#6ee7c8' })), mGroup(mOp('d'), mSym('x', { color: '#7db2ff' }))),
    intuitive: 'Measures how fast a quantity is changing at one frozen instant — the local slope.',
    examples: ['Instantaneous velocity', 'Tangent slope', 'Restoring force laws', 'Feedback control'],
    overlaps: [
      { to: 'integral', note: 'Exact inverse operator of integration (Fundamental Theorem).' },
      { to: 'power-laws', note: 'Differentiating shifts exponents down by 1.' },
    ],
    linkedTerritory: 'continuous-change',
    vocab: ['Covariance', 'Eigenfunction', 'Convergence'],
  },
  {
    id: 'integral',
    title: 'Integral',
    ast: mInt(mGroup(mSym('f', { color: '#6ee7c8' }), mParen(mSym('x', { color: '#7db2ff' })), mOp('d'), mSym('x', { color: '#7db2ff' }))),
    intuitive: 'Accumulates infinitely many tiny slices into one total — area, distance, or energy.',
    examples: ['Distance from speed', 'Work from force', 'Total probability', 'Wave energy'],
    overlaps: [
      { to: 'differential', note: 'Undo local rates to recover global totals.' },
      { to: 'superposition', note: 'Integrals are the smooth limit of adding slices together.' },
    ],
    linkedTerritory: 'continuous-change',
    vocab: ['Convergence', 'Emergence', 'Invariance'],
  },
  {
    id: 'recursive',
    title: 'Recursive',
    ast: mGroup(mSub(mSym('x', { color: '#6ee7c8' }), mGroup(mSym('n'), mOp('+'), mNum('1'))), mOp('='), mSym('f', { color: '#f5c27b' }), mParen(mSub(mSym('x', { color: '#7db2ff' }), mSym('n')))),
    intuitive: 'Feeds each result right back into the same rule to grow patterns, rhythms, or chaos.',
    examples: ['Population logistic map', 'Binary trees', 'Fractals', 'Clapping loops'],
    overlaps: [
      { to: 'exponential', note: 'Linear recursion x_(n+1) = r·x_n generates pure exponential growth.' },
      { to: 'probabilistic', note: 'Adding random steps produces Markov chains and random walks.' },
    ],
    linkedTerritory: 'discreteness',
    vocab: ['Recursion', 'Self-Similarity', 'Generativity'],
  },
  {
    id: 'probabilistic',
    title: 'Probabilistic',
    ast: mGroup(mSym('P', { color: '#6ee7c8', italic: true }), mParen(mGroup(mSym('X', { color: '#f5c27b' }), mOp('='), mSym('x', { color: '#7db2ff' })))),
    intuitive: 'Quantifies likelihood across uncertain outcomes, turning chance into predictable curves.',
    examples: ['Coin-flip random walks', 'Bell curve convergence', 'Information entropy', 'Statistical polling'],
    overlaps: [
      { to: 'logarithmic', note: 'Entropy sums −pᵢ log₂(pᵢ) to measure surprise in bits.' },
      { to: 'integral', note: 'Continuous probabilities equal areas under density curves.' },
    ],
    linkedTerritory: 'uncertainty',
    vocab: ['Emergence', 'Convergence', 'Epistemic Integration'],
  },
];

export const PHYSICAL_WORLD_LINKS: Array<{
  title: string;
  domain: string;
  summary: string;
  mode: AppMode;
  territory?: TerritoryId;
}> = [
  { title: 'Sharing 12 Candies', domain: 'Everyday', summary: 'Division & inverse proportionality y = 12/n', mode: 'many-worlds' },
  { title: 'Running 100 m', domain: 'Kinematics', summary: 'Travel time t = d/v', mode: 'instrument', territory: 'power-law' },
  { title: 'Musical Guitar String', domain: 'Music', summary: 'Pitch f = (1/2L)√(T/μ)', mode: 'instrument', territory: 'power-law' },
  { title: 'Quantum Matter Waves', domain: 'Quantum', summary: 'de Broglie wavelength λ = h/(mv)', mode: 'instrument', territory: 'power-law' },
  { title: 'Newtonian Gravity', domain: 'Physics', summary: 'Inverse square law F = Gm₁m₂/r²', mode: 'instrument', territory: 'power-law' },
  { title: 'Basketball Trajectory', domain: 'Embodied', summary: 'Parabolic motion & energy trade-off', mode: 'embodied' },
  { title: 'Folding Paper', domain: 'Embodied', summary: 'Exponential doubling 2ⁿ thickness', mode: 'embodied' },
  { title: 'Water Ripples', domain: 'Embodied', summary: '2D wave superposition & nodes', mode: 'embodied' },
  { title: 'Clapping Rhythms', domain: 'Embodied', summary: 'Modular cycles & recursion', mode: 'embodied' },
  { title: 'AC Circuits & Sound Waves', domain: 'Engineering', summary: 'Rotating complex phasors e^(iωt)', mode: 'instrument', territory: 'oscillation' },
];
