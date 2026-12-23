import type { TerritoryId } from '../engine/types';

export interface InquiryPrompt {
  axis:
    | 'What changes?'
    | 'What remains invariant?'
    | 'What determines behavior?'
    | 'Interaction'
    | 'Alternative expression'
    | 'Prediction'
    | 'Cross-domain manifestation'
    | 'Generative horizon';
  prompt: string;
}

export interface TerritoryTransition {
  to: TerritoryId;
  label: string;
  bridge: string;
}

export interface TerritoryDef {
  id: TerritoryId;
  number: string;
  title: string;
  subtitle: string;
  relationships: string;
  group: 'Cycles & Signals' | 'Scale & Form' | 'Dynamics & Structure' | 'Chance & Space';
  principle: string;
  derivation: string;
  vocab: string[];
  transitions: TerritoryTransition[];
  inquiries: InquiryPrompt[];
}

export const TERRITORIES: TerritoryDef[] = [
  {
    id: 'oscillation',
    number: '01',
    title: 'Oscillation',
    subtitle: 'The Generative Circle',
    relationships: 'Rotation, waves, periodicity, harmonics',
    group: 'Cycles & Signals',
    principle: 'Uniform circular motion viewed sideways is a sine wave; viewed from above, cosine; traced in time, a complex helix.',
    derivation: `z(t) = A·e^(i(2πft + φ)) = A cos(θ) + i·A sin(θ)
x² + y² = A²  (invariant under rotation)
dy/dt = 2πfA cos(θ)   [velocity leads by +90°]
d²y/dt² = −(2πf)²·y   [restoring acceleration]
∫₀ᵗ y(u) du = −(A/2πf)[cos(θ) − cos(φ)]
Equal-freq sum: A_res = 2A|cos(Δφ/2)|`,
    vocab: ['Consilience', 'Generativity', 'Invariance', 'Superposition', 'Quadrature', 'Isomorphism'],
    transitions: [
      { to: 'interaction', label: 'Interference Field', bridge: 'Extend dual oscillator f₁, f₂ into 2D spatial wave emitters.' },
      { to: 'continuous-change', label: 'Phase Portrait ODE', bridge: 'Carry ω = 2πf into restoring dynamics d²x/dt² = −ω²x.' },
      { to: 'transformation', label: 'Rotation Matrix', bridge: 'Angle θ becomes a 2×2 rotation matrix acting on every vector.' },
      { to: 'proportionality', label: 'Harmonic Ratio', bridge: 'Frequency ratio f₂/f₁ drives Lissajous curves and musical intervals.' },
      { to: 'growth', label: 'Scaling Spiral', bridge: 'Allow radius A to grow exponentially per turn: r(θ) = A·e^(kθ).' },
      { to: 'discreteness', label: 'Modular Cycle', bridge: 'Sample continuous rotation at discrete integers mod m.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Drag the rotating point around the circle. Notice x and y constantly trade magnitude while the radius stays locked.' },
      { axis: 'What remains invariant?', prompt: 'At every angle θ, compute x² + y². Even when both coordinates cross zero, what never changes?' },
      { axis: 'What determines behavior?', prompt: 'Double frequency f. Why does the period T halve while amplitude A stays untouched?' },
      { axis: 'Interaction', prompt: 'Enable the second oscillator and sweep Δφ through 0°, 90°, and 180°. Where does energy appear to vanish?' },
      { axis: 'Alternative expression', prompt: 'Switch to 3D Helix and align the camera along Time, Re, and Im. Are circle, sine, and cosine separate objects or three shadows?' },
      { axis: 'Prediction', prompt: 'Before pausing at a wave crest, predict the slope of the tangent dy/dt and the direction of acceleration.' },
      { axis: 'Cross-domain manifestation', prompt: 'Toggle Audio on: the same phase offset Δφ that cancels the wave cancels the audible tone.' },
      { axis: 'Generative horizon', prompt: 'Switch to Fourier mode and stack odd harmonics. How can pure smooth circles assemble a sharp square edge?' },
    ],
  },
  {
    id: 'power-law',
    number: '01B',
    title: 'Power Laws',
    subtitle: 'Universal Scaling · y = kxⁿ',
    relationships: 'Direct, inverse, inverse square, roots & cubes',
    group: 'Scale & Form',
    principle: 'One compact formula y = k·xⁿ unifies fair sharing, gravity, acoustics, quantum matter waves, and geometric area/volume.',
    derivation: `y = k · xⁿ    (valid for x > 0 for all real n)
n = 1  → y = k·x        (direct proportionality)
n = −1 → y = k / x      (inverse proportionality; x·y = k)
n = −2 → y = k / x²     (inverse square; spherical flux)
n = 2  → y = k·x²       (quadratic area / kinetic energy)
n = ½  → y = k·√x       (square root scaling)
Double x ⇒ multiply y by 2ⁿ  (scale-invariant signature)`,
    vocab: ['Proportionality', 'Coefficient', 'Exponent', 'Parameter', 'Asymptote', 'Universality'],
    transitions: [
      { to: 'magnitude', label: 'Logarithmic View', bridge: 'Take logs of y = kxⁿ: power laws become straight lines with slope n.' },
      { to: 'proportionality', label: 'Harmonic Ratios', bridge: 'Inverse string law f ∝ 1/L produces musical intervals directly.' },
      { to: 'growth', label: 'Compare to e^(kx)', bridge: 'Contrast polynomial scaling xⁿ with runaway exponential growth e^(kx).' },
      { to: 'continuous-change', label: 'Power Rule dy/dx', bridge: 'Differentiating kxⁿ gives knx^(n−1): exponents shift down by 1.' },
      { to: 'oscillation', label: 'Wave Relationships', bridge: 'Compare λ = c/f inverse scaling with animated wave oscillation.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Switch on 3-Way Comparison at k = 12, x = 2: watch Direct (24), Inverse (6), and Quadratic (48) separate rapidly.' },
      { axis: 'What remains invariant?', prompt: 'In Inverse mode (n = −1), double x from 2 to 4. Notice the product x · y stays locked at k = 12.' },
      { axis: 'What determines behavior?', prompt: 'Sweep exponent n continuously through 0: watch upward curves flatten into y = k and flip into decaying asymptotes.' },
      { axis: 'Interaction', prompt: 'Click any symbol inside the physical equations (like k in λ = h/p or f = ½L⁻¹√(T/μ)) to expand its hidden constants.' },
      { axis: 'Alternative expression', prompt: 'Every power law obeys the scaling law f(cx) = cⁿ · f(x) — doubling x always multiplies y by 2ⁿ.' },
      { axis: 'Prediction', prompt: 'For inverse square gravity (n = −2), if you triple the distance r, what fraction of the force remains?' },
      { axis: 'Cross-domain manifestation', prompt: 'Open Many Worlds to see 8 unrelated physical systems respond identically to one shared multiplier.' },
      { axis: 'Generative horizon', prompt: 'What happens when a fixed constant (like mass m or string tension T) becomes a variable you manipulate?' },
    ],
  },
  {
    id: 'magnitude',
    number: '02',
    title: 'Magnitude',
    subtitle: 'Norms & Logarithmic Scale',
    relationships: 'Quantity, scaling, absolute value',
    group: 'Scale & Form',
    principle: 'What counts as “distance 1” depends on the norm you choose; logarithms turn multiplication into equal spatial steps.',
    derivation: `‖v‖_p = (|x|^p + |y|^p)^(1/p)
p = 1  → |x| + |y|        (Manhattan diamond)
p = 2  → √(x² + y²)       (Euclidean circle)
p → ∞  → max(|x|, |y|)    (Chebyshev square)
log₁₀(a · b) = log₁₀(a) + log₁₀(b)`,
    vocab: ['Invariance', 'Homomorphism', 'Isomorphism', 'Duality'],
    transitions: [
      { to: 'space', label: 'Vector Geometry', bridge: 'Carry vector (x, y) into dot products and orthogonal projections.' },
      { to: 'growth', label: 'Exponential Inverse', bridge: 'Exponentiation undoes the logarithmic ruler directly.' },
      { to: 'proportionality', label: 'Equal Ratios', bridge: 'Equal steps on the log axis represent constant multiplicative ratios.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Sweep p from 1 → 2 → 8. Watch the exact same “unit distance” morph from diamond to circle to square.' },
      { axis: 'What remains invariant?', prompt: 'Along the axes (x=0 or y=0), does changing p alter the distance from the origin?' },
      { axis: 'What determines behavior?', prompt: 'Drag point P onto the 45° diagonal. Which norm reports the smallest magnitude for the same point?' },
      { axis: 'Interaction', prompt: 'Compare linear vs logarithmic rulers as the exponent climbs by +1. Why do decades stay equally spaced?' },
      { axis: 'Alternative expression', prompt: 'A logarithm is a homomorphism turning multiplication (ℝ⁺, ×) into addition (ℝ, +).' },
      { axis: 'Prediction', prompt: 'If ‖(3, 4)‖₂ = 5, what will ‖(3, 4)‖₁ and ‖(3, 4)‖_∞ be?' },
      { axis: 'Cross-domain manifestation', prompt: 'Decibels, Richter magnitude, pH, and musical octaves all compress multiplicative worlds onto linear rulers.' },
      { axis: 'Generative horizon', prompt: 'Drop p below 1 (e.g. 0.5). Why does the unit ball become non-convex and break the triangle inequality?' },
    ],
  },
  {
    id: 'proportionality',
    number: '03',
    title: 'Proportionality',
    subtitle: 'Ratios, Harmony & Lissajous',
    relationships: 'Ratios, fractions, similarity',
    group: 'Scale & Form',
    principle: 'Simple integer ratios close cleanly in space (Lissajous knots), divide strings symmetrically, and fuse aurally as consonance.',
    derivation: `x(t) = sin(p·ωt + δ),  y(t) = sin(q·ωt)
Closure period: T_total = lcm(T_p, T_q) = T / gcd(p, q)
Monochord bridge at L_1 / L_2 = p / q
Just vs Equal Temp: Δcents = 1200 · log₂(r / 2^(n/12))`,
    vocab: ['Consilience', 'Isomorphism', 'Resonance', 'Invariance'],
    transitions: [
      { to: 'oscillation', label: 'Base Oscillator', bridge: 'Inspect the fundamental frequency ratio p:q on the Generative Circle.' },
      { to: 'discreteness', label: 'Modular Arithmetic', bridge: 'Ratio closure echoes gcd(k, m) symmetry on the modular circle.' },
      { to: 'magnitude', label: 'Log Pitch Ruler', bridge: 'Equal temperament divides the factor of 2 logarithmically into 12 steps.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Step the ratio from 1:1 to 3:2 (perfect fifth) and 4:3 (perfect fourth). Count the loops touching top vs side.' },
      { axis: 'What remains invariant?', prompt: 'Why do 2:4 and 1:2 trace the exact same shape?' },
      { axis: 'What determines behavior?', prompt: 'Slowly sweep relative phase δ on a 3:2 curve. Notice how the ribbon turns as if rotating in 3D.' },
      { axis: 'Interaction', prompt: 'Enable Audio and toggle Just vs Equal Temperament on 5:4 (major third). Listen for the subtle beat.' },
      { axis: 'Alternative expression', prompt: 'The monochord length split, the Lissajous lobe count, and the acoustic interval all encode the same fraction p/q.' },
      { axis: 'Prediction', prompt: 'For an irreducible ratio p:q, how many tangencies occur on the vertical vs horizontal edges?' },
      { axis: 'Cross-domain manifestation', prompt: 'Jupiter’s moons Io, Europa, and Ganymede orbit in a 4:2:1 Laplace orbital resonance.' },
      { axis: 'Generative horizon', prompt: 'Move to irrational-like ratios (e.g. 8:5, 13:8 Fibonacci). The curve nearly fills the entire square.' },
    ],
  },
  {
    id: 'transformation',
    number: '04',
    title: 'Transformation',
    subtitle: 'Matrices, Shear & Eigenvectors',
    relationships: 'Functions, matrices, mappings',
    group: 'Scale & Form',
    principle: 'A linear map is completely determined by where it sends the two basis arrows î and ĵ; determinant measures signed area scaling.',
    derivation: `A = [ a  b ; c  d ]   î → (a, c),  ĵ → (b, d)
det(A) = a·d − b·c    (signed area factor)
A·v = λ·v             (eigenvector stays on its span)
λ² − tr(A)λ + det(A) = 0`,
    vocab: ['Equivariance', 'Invariance', 'Compositionality', 'Isomorphism'],
    transitions: [
      { to: 'symmetry', label: 'Preserve Shape', bridge: 'Restrict matrices to rotations/reflections where |det| = 1.' },
      { to: 'space', label: 'Vectors & Span', bridge: 'Explore the basis arrows î, ĵ via dot and cross products.' },
      { to: 'oscillation', label: 'Complex Eigenvalues', bridge: 'When tr²−4det < 0, the matrix induces pure rotation/oscillation.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Drag î and ĵ directly on the plane. Notice every grid line remains parallel and evenly spaced.' },
      { axis: 'What remains invariant?', prompt: 'Find the gold eigenvector lines: points on these rays stretch without rotating off their line.' },
      { axis: 'What determines behavior?', prompt: 'Apply a Shear matrix. Why does the whole grid slant dramatically while det(A) stays exactly 1?' },
      { axis: 'Interaction', prompt: 'Drag î across ĵ so the determinant flips negative. Notice the orientation of the shaded parallelogram inverts.' },
      { axis: 'Alternative expression', prompt: 'Try Rotate 45°: the eigenvectors vanish from the real plane because they live in complex numbers!' },
      { axis: 'Prediction', prompt: 'What happens to the 2D plane when you drag î and ĵ onto the same line (det = 0)?' },
      { axis: 'Cross-domain manifestation', prompt: '3D graphics, quantum gates, robot kinematics, and neural linear layers are all matrix transformations.' },
      { axis: 'Generative horizon', prompt: 'Compose transformations mentally: is Rotating then Shearing equal to Shearing then Rotating?' },
    ],
  },
  {
    id: 'growth',
    number: '05',
    title: 'Growth',
    subtitle: 'Spirals, Compounding & Chaos',
    relationships: 'Exponents, logarithms, recursion',
    group: 'Dynamics & Structure',
    principle: 'When rate of change is proportional to current size, discrete compounding converges to e^(kt), spirals stay self-similar, and feedback births chaos.',
    derivation: `Continuous:  y(t) = A·e^(k·t)
Compound:    y_n(t) = A·(1 + k/n)^(n·t)  →  A·e^(k·t)
Log spiral:  r(θ) = A·e^(k·θ)
Logistic:    x_(n+1) = r·x_n·(1 − x_n)`,
    vocab: ['Recursion', 'Generativity', 'Emergence', 'Attractor', 'Invariance'],
    transitions: [
      { to: 'oscillation', label: 'Imaginary Exponent', bridge: 'Rotate k from real (growth) to imaginary iω (pure oscillation).' },
      { to: 'magnitude', label: 'Logarithmic View', bridge: 'Log scaling straightens exponential curves into constant-slope lines.' },
      { to: 'continuous-change', label: 'Differential Law', bridge: 'Exponential growth is the exact solution of dy/dt = k·y.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Switch to Compound mode and raise compounding steps n from 1 → 4 → 50. Watch the curve hug e^(kt).' },
      { axis: 'What remains invariant?', prompt: 'On the logarithmic spiral, magnifying by any constant factor produces the exact same curve rotated.' },
      { axis: 'What determines behavior?', prompt: 'In Logistic mode, slowly drag r past 3.0, 3.45, and 3.57. Watch one fixed point split into 2, 4, then chaos.' },
      { axis: 'Interaction', prompt: 'Set growth rate k negative on the spiral. Watch exponential growth invert into inward decay toward zero.' },
      { axis: 'Alternative expression', prompt: 'Real exponent e^(kt) scales radius; imaginary exponent e^(iωt) rotates angle. Complex exponents do both.' },
      { axis: 'Prediction', prompt: 'If r = 2.8 in the logistic map, does x_n oscillate forever or settle onto a single equilibrium?' },
      { axis: 'Cross-domain manifestation', prompt: 'Nautilus shells, compound interest, radioactive decay, viral spread, and neural activations share this core law.' },
      { axis: 'Generative horizon', prompt: 'Explore the razor boundary r ≈ 3.83 where a stable 3-cycle suddenly emerges inside apparent chaos.' },
    ],
  },
  {
    id: 'symmetry',
    number: '06',
    title: 'Symmetry',
    subtitle: 'Dihedral Group Dₙ & Invariance',
    relationships: 'Invariance, reflection, rotation',
    group: 'Scale & Form',
    principle: 'A symmetry is a transformation you can perform that leaves the structure indistinguishable — the bedrock of conservation laws.',
    derivation: `|D_n| = 2n  (n rotations + n reflections)
r^n = e,   s² = e,   s·r·s = r^(−1)
Order matters: r·s ≠ s·r  (non-abelian for n ≥ 3)
Noether echo: symmetry ↔ conserved invariant`,
    vocab: ['Invariance', 'Equivariance', 'Isomorphism', 'Compositionality'],
    transitions: [
      { to: 'transformation', label: 'Orthogonal Matrices', bridge: 'Every rotation and reflection in Dₙ is a 2×2 matrix with det = ±1.' },
      { to: 'discreteness', label: 'Cyclic Subgroups', bridge: 'The rotations of Dₙ are isomorphic to integer addition mod n.' },
      { to: 'oscillation', label: 'Continuous Limit', bridge: 'As n → ∞, the polygon symmetry group becomes the circle SO(2).' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Drag the colored motif vertex inside the polygon. Watch every symmetry copy respond simultaneously.' },
      { axis: 'What remains invariant?', prompt: 'Toggle Reflect and step Rotation. Which geometric quantities never change?' },
      { axis: 'What determines behavior?', prompt: 'Notice the handedness (orientation) of the motif: rotations preserve it, reflections flip it.' },
      { axis: 'Interaction', prompt: 'Two reflections across axes separated by angle α equal one pure rotation of angle 2α!' },
      { axis: 'Alternative expression', prompt: 'Every dihedral group Dₙ is generated by just two moves: one step rotation r and one flip s.' },
      { axis: 'Prediction', prompt: 'For a regular pentagon (n = 5), how many distinct symmetry operations exist in total?' },
      { axis: 'Cross-domain manifestation', prompt: 'Crystal lattices, molecular chirality, Noether’s theorem in physics, and musical canon inversion.' },
      { axis: 'Generative horizon', prompt: 'Raise n up toward 12 to feel discrete polygon symmetry approaching smooth rotational symmetry.' },
    ],
  },
  {
    id: 'interaction',
    number: '07',
    title: 'Interaction',
    subtitle: '2D Interference & Resonance',
    relationships: 'Superposition, interference, resonance',
    group: 'Cycles & Signals',
    principle: 'When two fields overlap in linear space, their amplitudes simply add — creating stationary nodal canyons and dramatic resonance peaks.',
    derivation: `ψ(x, y, t) = sin(k₁·r₁ − ω₁t) + sin(k₂·r₂ − ω₂t + Δφ)
Constructive: k·(r₁ − r₂) = 2πm
Destructive:  k·(r₁ − r₂) = (2m + 1)π
Resonance:    A(ω_d) = 1 / √((1 − (ω_d/ω₀)²)² + (2ζ·ω_d/ω₀)²)`,
    vocab: ['Superposition', 'Emergence', 'Resonance', 'Consilience'],
    transitions: [
      { to: 'oscillation', label: 'Single Source', bridge: 'Inspect the 1D wave cross-section and phasor sum on the circle.' },
      { to: 'continuous-change', label: 'Damped ODE', bridge: 'View the exact phase-space orbit behind the resonance peak.' },
      { to: 'proportionality', label: 'Beat Ratios', bridge: 'Compare harmonic frequency ratios f₁ : f₂ audibly and visually.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Drag either wave emitter directly inside the field. Watch the calm nodal hyperbolas pivot immediately.' },
      { axis: 'What remains invariant?', prompt: 'Along each dark nodal line, what stays equal to zero even as bright crests rush past beside it?' },
      { axis: 'What determines behavior?', prompt: 'Bring the emitters closer together vs farther apart. How does separation control the number of nodal bands?' },
      { axis: 'Interaction', prompt: 'Shift relative phase Δφ to 180°: the center line flips from peak reinforcement to total cancellation.' },
      { axis: 'Alternative expression', prompt: 'Switch to Resonance view and lower damping ζ. Watch energy accumulate sharply when ω_d matches ω₀.' },
      { axis: 'Prediction', prompt: 'If you double both frequencies f₁ and f₂, does the nodal fringe spacing double or halve?' },
      { axis: 'Cross-domain manifestation', prompt: 'Acoustic room modes, double-slit quantum interference, noise-canceling headphones, and radio tuning.' },
      { axis: 'Generative horizon', prompt: 'Slightly detune f₁ and f₂ to create slow moving beat envelopes — and turn on Audio to hear them.' },
    ],
  },
  {
    id: 'continuous-change',
    number: '08',
    title: 'Continuous Change',
    subtitle: 'Calculus & Phase Portraits',
    relationships: 'Derivatives, integrals, dynamics',
    group: 'Dynamics & Structure',
    principle: 'Calculus bridges local rate (slope of a shrinking secant) with global accumulation (area of shrinking slices), steering motion across phase space.',
    derivation: `f′(x) = lim_(Δx→0) [f(x + Δx) − f(x)] / Δx
∫_a^b f(x) dx = lim_(n→∞) Σ f(x_i)·Δx
Harmonic ODE: dx/dt = v,   dv/dt = −2ζω₀·v − ω₀²·x`,
    vocab: ['Attractor', 'Invariance', 'Generativity', 'Noesis'],
    transitions: [
      { to: 'oscillation', label: 'Exact Sine Solution', bridge: 'When damping ζ = 0, phase-space circles project directly into sine waves.' },
      { to: 'growth', label: 'Exponential Law', bridge: 'Switch function to e^(kx) where slope equals value everywhere.' },
      { to: 'interaction', label: 'Driven Resonance', bridge: 'Add periodic forcing to drive the damped oscillator into resonance.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Shrink Δx toward 0 while watching the gold secant rotate smoothly into the white tangent line.' },
      { axis: 'What remains invariant?', prompt: 'In the phase portrait with damping ζ = 0, every orbit stays a closed loop of constant total energy.' },
      { axis: 'What determines behavior?', prompt: 'Click anywhere in the right Phase Portrait to drop a new initial condition (x₀, v₀) and trace its future.' },
      { axis: 'Interaction', prompt: 'Increase damping ζ above 0. watch closed energy loops collapse into inward spirals toward equilibrium.' },
      { axis: 'Alternative expression', prompt: 'Increase Riemann slices n: watch jagged rectangles dissolve into the exact signed integral area.' },
      { axis: 'Prediction', prompt: 'In the phase portrait, where is horizontal motion dx/dt = 0?' },
      { axis: 'Cross-domain manifestation', prompt: 'Planetary orbits, electrical RLC circuits, neural membrane models, and spring suspension design.' },
      { axis: 'Generative horizon', prompt: 'Compare Sine, Quadratic, and Exponential: which function is proportional to its own derivative?' },
    ],
  },
  {
    id: 'structure',
    number: '09',
    title: 'Structure',
    subtitle: 'Composition & Graph Paths',
    relationships: 'Networks, logic, composition',
    group: 'Dynamics & Structure',
    principle: 'Complex systems arise by composing simple rules — and the algebra of adjacency matrices counts paths inside any network.',
    derivation: `(g ∘ f)(x) = g(f(x))   vs   (f ∘ g)(x) = f(g(x))
Non-commutativity defect: Δ(x) = g(f(x)) − f(g(x))
Adjacency A: (A²)_ij = number of 2-step walks i → j`,
    vocab: ['Compositionality', 'Homomorphism', 'Emergence', 'Isomorphism'],
    transitions: [
      { to: 'transformation', label: 'Matrix Algebra', bridge: 'Adjacency powers A² use the same matrix multiplication as 2D maps.' },
      { to: 'discreteness', label: 'Finite Combinatorics', bridge: 'Counting paths and edges connects directly to discrete modular structure.' },
      { to: 'uncertainty', label: 'Random Walks', bridge: 'Normalizing rows of A turns a network into a Markov transition matrix.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'In Composition mode, adjust f and g parameters and compare g(f(x)) vs f(g(x)) — order changes the result.' },
      { axis: 'What remains invariant?', prompt: 'In Network mode, drag nodes around freely: the drawing moves, yet adjacency matrix A stays identical!' },
      { axis: 'What determines behavior?', prompt: 'Click two nodes in Network mode to toggle an edge and watch A² update every 2-step walk count live.' },
      { axis: 'Interaction', prompt: 'What appears on the main diagonal (A²)_ii? It equals the degree (number of connections) of node i.' },
      { axis: 'Alternative expression', prompt: 'A visual web of links and a grid of 0s and 1s are isomorphic descriptions of the same graph.' },
      { axis: 'Prediction', prompt: 'Adding one edge between two disconnected clusters multiplies 2-step paths across the whole graph.' },
      { axis: 'Cross-domain manifestation', prompt: 'Software pipelines, metabolic pathways, neural networks, social graphs, and language syntax.' },
      { axis: 'Generative horizon', prompt: 'Click empty canvas space to add new nodes and build a ring, star, or complete clique.' },
    ],
  },
  {
    id: 'uncertainty',
    number: '10',
    title: 'Uncertainty',
    subtitle: 'Random Walks & Shannon Entropy',
    relationships: 'Probability, statistics, entropy',
    group: 'Chance & Space',
    principle: 'Individual paths are unpredictable, yet ensembles converge to universal Gaussian geometry — and entropy measures exact surprise.',
    derivation: `P(X = k) = C(n, k) · p^k · (1 − p)^(n − k)
μ = n·p,   σ = √(n·p·(1 − p))
H(P) = −Σ p_i · log₂(p_i)   [bits of uncertainty]`,
    vocab: ['Emergence', 'Consilience', 'Epistemic Integration', 'Invariance'],
    transitions: [
      { to: 'discreteness', label: 'Pascal Counts', bridge: 'Binomial counts C(n, k) come straight from Pascal’s triangle.' },
      { to: 'growth', label: 'Multiplicative Odds', bridge: 'Entropy turns tiny multiplied probabilities back into additive bits.' },
      { to: 'magnitude', label: 'Log Information', bridge: 'Information content −log₂(p) sits on the same logarithmic ruler.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Click Reseed to draw a fresh batch of random walks. Individual paths jitter wildly; the sum stays predictable.' },
      { axis: 'What remains invariant?', prompt: 'Regardless of seed, the empirical distribution gathers around mean μ = n·p with spread √(np(1−p)).' },
      { axis: 'What determines behavior?', prompt: 'Slide bias p toward 0 or 1. Watch both the binomial peak drift and Shannon entropy drop toward zero bits.' },
      { axis: 'Interaction', prompt: 'Drag the 4 probability weights in the Entropy Simplex. Maximum entropy occurs only when all 4 are equal (2.00 bits).' },
      { axis: 'Alternative expression', prompt: 'Toggle the Gaussian envelope on: a discrete coin-flip count approaches the smooth bell curve.' },
      { axis: 'Prediction', prompt: 'To double the standard deviation σ of a symmetric random walk, how many times more steps n do you need?' },
      { axis: 'Cross-domain manifestation', prompt: 'Brownian motion, data compression, thermodynamic entropy, and statistical polling.' },
      { axis: 'Generative horizon', prompt: 'Increase n to 48 and observe how tightly the bell curve locks onto the exact binomial bars.' },
    ],
  },
  {
    id: 'space',
    number: '11',
    title: 'Space',
    subtitle: 'Vectors & Higher Dimensions',
    relationships: 'Geometry, vectors, dimensionality',
    group: 'Chance & Space',
    principle: 'Projections reveal directional alignment via the dot product, areas via cross product, and hypercubes scale geometrically as 2^d.',
    derivation: `u · v = ‖u‖ ‖v‖ cos θ    (projection alignment)
‖u × v‖ = ‖u‖ ‖v‖ sin θ  (parallelogram area)
d-cube vertices = 2^d,   edges = d · 2^(d−1)
d-cube volume = s^d`,
    vocab: ['Duality', 'Invariance', 'Equivariance', 'Isomorphism'],
    transitions: [
      { to: 'transformation', label: 'Linear Maps', bridge: 'Matrices treat vectors u and v as inputs to bend the entire coordinate space.' },
      { to: 'magnitude', label: 'Vector Norm', bridge: 'Switch norms to measure vector length in L₁, L₂, or L_∞ metrics.' },
      { to: 'oscillation', label: '3D Complex Helix', bridge: 'Apply 3D perspective orbiting to a time-varying complex phasor.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Drag vectors u and v in 2D mode. Watch the gold projection shadow lengthen, shrink, and flip sign.' },
      { axis: 'What remains invariant?', prompt: 'When u ⊥ v (orthogonal), the dot product u·v hits exactly zero regardless of either vector’s length.' },
      { axis: 'What determines behavior?', prompt: 'Switch to 4D Tesseract mode and drag to orbit. Notice every vertex still connects to exactly 4 perpendicular edges.' },
      { axis: 'Interaction', prompt: 'Compare dot product (cosine) and cross-area (sine): when one maximizes, the other vanishes!' },
      { axis: 'Alternative expression', prompt: 'The 4D tesseract projection looks like a cube nested inside a cube breathing inside out.' },
      { axis: 'Prediction', prompt: 'How many corners does a 5-dimensional hypercube have, regardless of its side length?' },
      { axis: 'Cross-domain manifestation', prompt: 'Embeddings in AI, physics force decomposition, computer graphics shading, and crystal geometry.' },
      { axis: 'Generative horizon', prompt: 'Raise Dimension d from 1 → 8 to compare how volume s^d explodes faster than linear intuition expects.' },
    ],
  },
  {
    id: 'discreteness',
    number: '12',
    title: 'Discreteness',
    subtitle: 'Modular Cycles & Pascal Fractals',
    relationships: 'Integers, modular arithmetic, combinatorics',
    group: 'Chance & Space',
    principle: 'Simple integer remainder rules create breathtaking continuous envelopes — cardioids from multiplication tables and Sierpiński fractals from Pascal’s triangle.',
    derivation: `f(i) = (k · i) mod m   [cardioid at k = 2, nephroid at k = 3]
C(r, c) mod p          [self-similar fractal when p is prime]
Bijection ⟺ gcd(k, m) = 1`,
    vocab: ['Emergence', 'Generativity', 'Homomorphism', 'Recursion'],
    transitions: [
      { to: 'oscillation', label: 'Continuous Circle', bridge: 'Smoothly dissolve discrete clock points m → ∞ into continuous rotation.' },
      { to: 'symmetry', label: 'Cyclic Group Cₘ', bridge: 'Stepping around mod m echoes polygon rotation symmetries.' },
      { to: 'uncertainty', label: 'Binomial Counts', bridge: 'Switch to Pascal mod p and connect row entries straight to coin-flip odds.' },
    ],
    inquiries: [
      { axis: 'What changes?', prompt: 'Set multiplier k = 2 (cardioid), k = 3 (nephroid), k = 4. Count the bright glowing cusps on the envelope.' },
      { axis: 'What remains invariant?', prompt: 'Animate k smoothly across fractional values: watch straight chords weave continuously curving caustics.' },
      { axis: 'What determines behavior?', prompt: 'In Pascal mod p mode, compare prime moduli (2, 3, 5) against composite moduli (4, 6).' },
      { axis: 'Interaction', prompt: 'Look for the exact cusp count: multiplier k creates (k − 1) inward cusps!' },
      { axis: 'Alternative expression', prompt: 'Every modular clock is a discrete shadow of the unit circle under integer wrapping.' },
      { axis: 'Prediction', prompt: 'What famous fractal emerges from Pascal’s triangle when you color only odd numbers (mod 2)?' },
      { axis: 'Cross-domain manifestation', prompt: 'Public-key cryptography, musical Euclidean rhythms, error-correcting codes, and optical coffee-cup caustics.' },
      { axis: 'Generative horizon', prompt: 'Increase modulus m to 240 with k = 2 to see straight discrete lines form a razor-sharp curve.' },
    ],
  },
];

export const TERRITORY_MAP: Record<TerritoryId, TerritoryDef> = Object.fromEntries(
  TERRITORIES.map((t) => [t.id, t])
) as Record<TerritoryId, TerritoryDef>;
