import { mFrac, mGroup, mNum, mOp, mPow, mSqrt, mSym, type MathNode } from '../components/MathTypeset';
import type { TerritoryId } from '../engine/types';

export interface EmbodiedActivity {
  id: string;
  title: string;
  subtitle: string;
  discovery: string;
  perform: string;
  observe: string;
  predict: string;
  paramLabel: string;
  paramMin: number;
  paramMax: number;
  paramStep: number;
  paramDefault: number;
  paramUnit: string;
  numericalExplanation: (p: number) => string;
  ast: MathNode;
  linkedTerritory: TerritoryId;
  relatedWorldNote: string;
}

export const EMBODIED_ACTIVITIES: EmbodiedActivity[] = [
  {
    id: 'running',
    title: 'Running',
    subtitle: 'Velocity & inverse proportionality',
    discovery: 'Constant distance trades speed directly for time.',
    perform: 'Walk across a room at a comfortable pace, counting seconds. Then jog the exact same path twice as fast.',
    observe: 'Your elapsed time drops neatly in half when your speed doubles — distance stayed fixed.',
    predict: 'If you jogged 3× faster than your walk, what fraction of the time would you take?',
    paramLabel: 'Running speed v',
    paramMin: 2,
    paramMax: 12,
    paramStep: 0.5,
    paramDefault: 5,
    paramUnit: ' m/s',
    numericalExplanation: (v) => `Covering 100 m at ${v.toFixed(1)} m/s takes ${(100 / v).toFixed(2)} s. Check: speed × time = ${(v * (100 / v)).toFixed(0)} m invariant.`,
    ast: mGroup(mSym('t', { color: '#6ee7c8' }), mOp('='), mFrac(mSym('d', { symbolId: 'k_travel', color: '#f5c27b' }), mSym('v', { symbolId: 'v', color: '#7db2ff' }))),
    linkedTerritory: 'power-law',
    relatedWorldNote: 'Same x·y = k pattern as sharing candies and Ohm’s law.',
  },
  {
    id: 'basketball',
    title: 'Basketball',
    subtitle: 'Trajectories, energy & periodicity',
    discovery: 'Gravity curves every shot into a symmetric parabola.',
    perform: 'Toss a soft ball straight up and catch it. Then arc it forward gently into a hoop or laundry basket.',
    observe: 'At the peak height, vertical speed briefly hits zero while gravity pulls it steadily back down.',
    predict: 'If you launch twice as high, does the ball stay in the air twice as long or √2× as long?',
    paramLabel: 'Launch angle θ',
    paramMin: 20,
    paramMax: 75,
    paramStep: 1,
    paramDefault: 48,
    paramUnit: '°',
    numericalExplanation: (deg) => {
      const rad = (deg * Math.PI) / 180;
      const v0 = 9.5;
      const range = (v0 * v0 * Math.sin(2 * rad)) / 9.81;
      const hMax = Math.pow(v0 * Math.sin(rad), 2) / (2 * 9.81);
      return `At ${deg}°, max height = ${hMax.toFixed(2)} m and horizontal range = ${range.toFixed(2)} m (peaks near 45°).`;
    },
    ast: mGroup(mSym('y', { color: '#6ee7c8' }), mOp('='), mSym('v₀t'), mOp('−'), mFrac(mNum('1'), mNum('2')), mSym('g', { color: '#f5c27b' }), mPow(mSym('t', { color: '#7db2ff' }), mNum('2'))),
    linkedTerritory: 'continuous-change',
    relatedWorldNote: 'Quadratic scaling links free fall, kinetic energy, and circular area.',
  },
  {
    id: 'dancing',
    title: 'Dancing',
    subtitle: 'Rotation, symmetry & phase',
    discovery: 'Bodies trace circles, mirror reflections, and quarter-turn phase offsets.',
    perform: 'Stand facing north, turn 90° four times, then try mirroring your left arm’s motion with your right.',
    observe: 'Turning 90° preserves your shape and distances; mirroring flips left/right handedness.',
    predict: 'Does turning 90° then mirroring match mirroring first and turning 90°?',
    paramLabel: 'Symmetry fold n',
    paramMin: 2,
    paramMax: 8,
    paramStep: 1,
    paramDefault: 4,
    paramUnit: '-fold',
    numericalExplanation: (n) => `${n}-fold choreography uses turns of ${(360 / n).toFixed(1)}° per step — ${2 * n} total dihedral symmetries.`,
    ast: mGroup(mSym('θ', { color: '#f5c27b' }), mOp('='), mFrac(mNum('360°'), mSym('n', { color: '#6ee7c8' }))),
    linkedTerritory: 'symmetry',
    relatedWorldNote: 'Matches polygon group Dₙ and crystal lattice symmetries.',
  },
  {
    id: 'making-beats',
    title: 'Making Beats',
    subtitle: 'Ratios, frequency & interference',
    discovery: 'Simple integer ratios feel steady and groovy; nearby frequencies pulse.',
    perform: 'Tap your left hand steadily (1-2-3) while your right taps twice as fast (1-&-2-&-3-&) or 3 against 2.',
    observe: 'The accents line up at exact shared beats: every 2nd or 3rd strike.',
    predict: 'If one hand taps 4 beats and the other taps 3 beats per bar, how many sub-steps show every hit?',
    paramLabel: 'Polyrhythm ratio p',
    paramMin: 2,
    paramMax: 7,
    paramStep: 1,
    paramDefault: 3,
    paramUnit: ' : 2',
    numericalExplanation: (p) => `${p}:2 polyrhythm aligns every ${p * 2} sub-pulses — identical geometry to a ${p}:2 Lissajous knot.`,
    ast: mGroup(mFrac(mSym('f₁', { color: '#6ee7c8' }), mSym('f₂', { color: '#e695c6' })), mOp('='), mFrac(mSym('p', { color: '#7db2ff' }), mSym('q', { color: '#f5c27b' }))),
    linkedTerritory: 'proportionality',
    relatedWorldNote: 'Direct twin of musical intervals (3:2 perfect fifth) and Lissajous curves.',
  },
  {
    id: 'sharing-candy',
    title: 'Sharing Candy',
    subtitle: 'Division & inverse relationships',
    discovery: 'Splitting a fixed pile equally is the most intuitive inverse power law.',
    perform: 'Take 12 small objects (coins, candies, blocks) and divide them evenly between 2, 3, 4, and 6 piles.',
    observe: 'Every time you double the number of friends, each friend’s share shrinks in half.',
    predict: 'If 6 friends each get 2 candies, how many would 1 friend get? What invariant never changes?',
    paramLabel: 'Friends n',
    paramMin: 1,
    paramMax: 12,
    paramStep: 1,
    paramDefault: 3,
    paramUnit: ' friends',
    numericalExplanation: (n) => `12 ÷ ${n} = ${(12 / n).toFixed(2)} candies per person. Product n × share = ${(n * (12 / n)).toFixed(0)} candies always.`,
    ast: mGroup(mSym('s', { color: '#6ee7c8' }), mOp('='), mFrac(mNum('12', '#f5c27b'), mSym('n', { color: '#7db2ff' }))),
    linkedTerritory: 'power-law',
    relatedWorldNote: 'Opens directly into Many Worlds alongside gravity, pitch & quantum waves.',
  },
  {
    id: 'spinning',
    title: 'Spinning Objects',
    subtitle: 'Angular momentum',
    discovery: 'Pulling mass closer to the spin axis forces rotation speed to surge.',
    perform: 'Safely spin gently on a swivel chair with arms stretched wide, then pull your arms tightly toward your chest.',
    observe: 'You speed up immediately without pushing off the floor again.',
    predict: 'If pulling your arms in halves your rotational inertia I, what happens to your spin rate ω?',
    paramLabel: 'Arm extension r',
    paramMin: 0.4,
    paramMax: 1.5,
    paramStep: 0.05,
    paramDefault: 1.0,
    paramUnit: '×',
    numericalExplanation: (r) => `Inertia I ∝ r² = ${(r * r).toFixed(2)}, so conserved spin ω = L/I scales to ${(1 / (r * r)).toFixed(2)}×!`,
    ast: mGroup(mSym('ω', { symbolId: 'omega', color: '#6ee7c8' }), mOp('='), mFrac(mSym('L', { color: '#f5c27b' }), mSym('I', { color: '#7db2ff' }))),
    linkedTerritory: 'power-law',
    relatedWorldNote: 'Same conservation principle speeds up collapsing neutron stars.',
  },
  {
    id: 'shadows',
    title: 'Shadows',
    subtitle: 'Projection & trigonometry',
    discovery: 'One solid stick casts completely different lengths as light angle rotates.',
    perform: 'Shine a phone flashlight at an upright pencil and rotate the light smoothly from low to overhead.',
    observe: 'Low angle stretches the shadow long; directly overhead collapses the shadow to a dot.',
    predict: 'At what elevation angle does a pencil’s shadow equal the pencil’s own height?',
    paramLabel: 'Sun angle θ',
    paramMin: 10,
    paramMax: 85,
    paramStep: 1,
    paramDefault: 45,
    paramUnit: '°',
    numericalExplanation: (deg) => `Stick height 1.00 m casts shadow cos/sin = ${(1 / Math.tan((deg * Math.PI) / 180)).toFixed(2)} m (equals height at 45°!).`,
    ast: mGroup(mSym('s', { color: '#f5c27b' }), mOp('='), mSym('h'), mOp('·'), mFrac(mGroup(mOp('cos'), mSym('θ', { color: '#7db2ff' })), mGroup(mOp('sin'), mSym('θ', { color: '#6ee7c8' })))),
    linkedTerritory: 'oscillation',
    relatedWorldNote: 'Exactly the horizontal and vertical projections inside the Generative Circle.',
  },
  {
    id: 'folding-paper',
    title: 'Folding Paper',
    subtitle: 'Exponential growth',
    discovery: 'Doubling repeatedly outpaces human intuition astonishingly fast.',
    perform: 'Fold a sheet of paper in half again and again — feel how quickly thickness resists around fold 6 or 7.',
    observe: 'Each single fold doubles the total layer count (2, 4, 8, 16, 32, 64…).',
    predict: 'Starting from 0.1 mm thickness, how thick is a paper folded 20 times?',
    paramLabel: 'Number of folds n',
    paramMin: 0,
    paramMax: 24,
    paramStep: 1,
    paramDefault: 7,
    paramUnit: ' folds',
    numericalExplanation: (n) => {
      const layers = Math.pow(2, n);
      const mm = layers * 0.1;
      return `${n} folds = ${layers.toLocaleString()} layers ≈ ${mm >= 1000 ? `${(mm / 1000).toFixed(2)} m` : `${mm.toFixed(1)} mm`} thick!`;
    },
    ast: mGroup(mSym('h', { color: '#6ee7c8' }), mOp('='), mSym('h₀'), mOp('·'), mPow(mNum('2', '#f5c27b'), mSym('n', { color: '#e695c6' }))),
    linkedTerritory: 'growth',
    relatedWorldNote: 'Exponential growth explodes far faster than any polynomial power law.',
  },
  {
    id: 'water-ripples',
    title: 'Water Ripples',
    subtitle: 'Wave propagation & superposition',
    discovery: 'Overlapping circular waves pass straight through each other and add.',
    perform: 'Dip two fingers lightly in a sink or bowl of water at the same instant, a few inches apart.',
    observe: 'Calm diamond-like lanes appear where one wave crest meets another wave trough.',
    predict: 'What happens to those calm lanes when you move your two fingers farther apart?',
    paramLabel: 'Source gap d',
    paramMin: 0.2,
    paramMax: 1.0,
    paramStep: 0.05,
    paramDefault: 0.5,
    paramUnit: '×',
    numericalExplanation: (d) => `Wider gap d = ${d.toFixed(2)} packs more alternating constructive/destructive fringes between sources.`,
    ast: mGroup(mSym('ψ', { color: '#fff3d6' }), mOp('='), mSym('ψ₁', { color: '#6ee7c8' }), mOp('+'), mSym('ψ₂', { color: '#e695c6' })),
    linkedTerritory: 'interaction',
    relatedWorldNote: 'Same superposition equation creates acoustic beats and double-slit fringes.',
  },
  {
    id: 'clapping',
    title: 'Clapping',
    subtitle: 'Rhythm, recursion & synchronization',
    discovery: 'Simple modular counting rules generate rich cyclical rhythms.',
    perform: 'Count aloud 1–2–3–4–5–6–7–8 and clap only on 1, 4, and 7 (evenly spaced around an 8-beat loop).',
    observe: 'The loop feels balanced and self-repeating — every beat sits at a modular remainder.',
    predict: 'How many distinct ways can you space 3 claps evenly across an 8-beat circle?',
    paramLabel: 'Claps k in 12 beats',
    paramMin: 2,
    paramMax: 11,
    paramStep: 1,
    paramDefault: 5,
    paramUnit: ' claps',
    numericalExplanation: (k) => `Euclidean rhythm E(${k}, 12) places ${k} hits maximally evenly around a 12-beat modular clock.`,
    ast: mGroup(mSym('t', { color: '#6ee7c8' }), mOp('≡'), mSym('k·i', { color: '#f5c27b' }), mOp('(mod 12)')),
    linkedTerritory: 'discreteness',
    relatedWorldNote: 'Modular arithmetic connects world rhythms, clocks, and cryptography.',
  },
];
