import type { EpistemicType, TerritoryId } from '../engine/types';

export type AtlasDomain =
  | 'Mathematics'
  | 'Physics'
  | 'Music'
  | 'Computation'
  | 'Engineering'
  | 'Biology'
  | 'Epistemology';

export interface AtlasNode {
  id: string;
  label: string;
  domain: AtlasDomain;
  x: number; // initial normalized layout -1..1
  y: number;
  summary: string;
  territory: TerritoryId;
  formula?: string;
}

export interface AtlasEdge {
  id: string;
  source: string;
  target: string;
  type: EpistemicType;
  title: string;
  sharedMath: string;
  caveat?: string;
  territory: TerritoryId;
}

export const DOMAIN_COLORS: Record<AtlasDomain, string> = {
  Mathematics: '#6ee7c8',
  Physics: '#7db2ff',
  Music: '#f5c27b',
  Computation: '#e695c6',
  Engineering: '#7ce0a8',
  Biology: '#a8e07c',
  Epistemology: '#c59cf5',
};

export const EPISTEMIC_LABELS: Record<EpistemicType, { label: string; desc: string }> = {
  equivalence: {
    label: 'Equivalence',
    desc: 'Rigorous mathematical isomorphism or exact identity.',
  },
  approximation: {
    label: 'Approximation',
    desc: 'Accurate mathematical model within specified bounds or regimes.',
  },
  analogy: {
    label: 'Analogy',
    desc: 'Shared qualitative pattern without strict structural identity.',
  },
  speculation: {
    label: 'Speculation',
    desc: 'Provocative cross-domain hypothesis awaiting rigorous proof.',
  },
};

export const ATLAS_NODES: AtlasNode[] = [
  // Mathematics
  { id: 'unit-circle', label: 'Unit Circle', domain: 'Mathematics', x: -0.05, y: 0.0, summary: 'The geometric home of sin θ, cos θ, and uniform rotation.', territory: 'oscillation', formula: 'x² + y² = 1' },
  { id: 'euler', label: 'Euler’s Formula', domain: 'Mathematics', x: 0.22, y: -0.18, summary: 'Unifies exponential growth and trigonometric oscillation in ℂ.', territory: 'oscillation', formula: 'e^(iθ) = cos θ + i sin θ' },
  { id: 'fourier', label: 'Fourier Decomposition', domain: 'Mathematics', x: -0.18, y: -0.36, summary: 'Any periodic signal decomposes into orthogonal circular harmonics.', territory: 'oscillation', formula: 'f(t) = Σ c_n e^(inωt)' },
  { id: 'derivatives', label: 'Derivatives & Integrals', domain: 'Mathematics', x: 0.08, y: 0.34, summary: 'Local rate of change and accumulated area as inverse operators.', territory: 'continuous-change', formula: 'd/dt sin(ωt) = ω cos(ωt)' },
  { id: 'matrices', label: 'Linear Matrices', domain: 'Mathematics', x: 0.56, y: 0.05, summary: 'Space-bending maps preserving parallelism and origin.', territory: 'transformation', formula: 'det(A) = ad − bc' },
  { id: 'symmetry-grp', label: 'Symmetry Groups', domain: 'Mathematics', x: 0.72, y: 0.36, summary: 'Algebra of transformations that leave structure invariant.', territory: 'symmetry', formula: 's·r·s = r⁻¹' },
  { id: 'log-exp', label: 'Logarithm / Exp', domain: 'Mathematics', x: 0.42, y: -0.48, summary: 'Homomorphism translating multiplication into addition.', territory: 'growth', formula: 'log(ab) = log a + log b' },
  { id: 'entropy', label: 'Shannon Entropy', domain: 'Mathematics', x: 0.76, y: -0.44, summary: 'Expected surprise of a probability distribution in bits.', territory: 'uncertainty', formula: 'H = −Σ p_i log₂ p_i' },
  { id: 'modular', label: 'Modular Arithmetic', domain: 'Mathematics', x: -0.58, y: 0.42, summary: 'Integer arithmetic wrapped around a finite discrete clock.', territory: 'discreteness', formula: 'a ≡ b (mod m)' },
  { id: 'lp-norms', label: 'Lp Norms', domain: 'Mathematics', x: 0.32, y: 0.52, summary: 'Parameterized definitions of distance and unit balls.', territory: 'magnitude', formula: '‖x‖_p = (Σ|x_i|^p)^(1/p)' },
  { id: 'graph-adj', label: 'Graph Adjacency', domain: 'Mathematics', x: 0.85, y: 0.08, summary: 'Networks encoded as matrices whose powers count walks.', territory: 'structure', formula: '(Aᵏ)_ij = walks' },
  { id: 'clt', label: 'Central Limit', domain: 'Mathematics', x: 0.52, y: -0.72, summary: 'Sums of independent fluctuations converge to a Gaussian.', territory: 'uncertainty', formula: 'σ = √(np(1−p))' },

  // Physics
  { id: 'shm', label: 'Simple Harmonic Motion', domain: 'Physics', x: -0.28, y: 0.22, summary: 'Mass-spring and small-angle pendulum dynamics.', territory: 'continuous-change', formula: 'ẍ = −ω₀²x' },
  { id: 'interference', label: 'Wave Interference', domain: 'Physics', x: -0.58, y: -0.1, summary: 'Constructive and destructive overlap of coherent fields.', territory: 'interaction', formula: 'A = 2A₀|cos(Δφ/2)|' },
  { id: 'noether', label: 'Noether’s Theorem', domain: 'Physics', x: 0.46, y: 0.72, summary: 'Continuous symmetries guarantee physical conservation laws.', territory: 'symmetry', formula: '∂L/∂q = 0 ⇒ dp/dt = 0' },
  { id: 'quantum-amp', label: 'Quantum Amplitudes', domain: 'Physics', x: -0.52, y: -0.48, summary: 'Complex probability amplitudes evolving by e^(−iEt/ħ).', territory: 'oscillation', formula: '|ψ₁ + ψ₂|²' },
  { id: 'thermo-entropy', label: 'Boltzmann Entropy', domain: 'Physics', x: 0.82, y: -0.72, summary: 'Logarithm of accessible microstates in a thermodynamic system.', territory: 'uncertainty', formula: 'S = k_B ln Ω' },
  { id: 'resonance-phys', label: 'Mechanical Resonance', domain: 'Physics', x: -0.66, y: 0.14, summary: 'Large oscillation buildup when drive matches natural frequency.', territory: 'interaction', formula: 'ω_d ≈ ω₀' },

  // Music
  { id: 'harmonic-series', label: 'Harmonic Series', domain: 'Music', x: -0.50, y: -0.19, summary: 'Integer-multiple overtones giving every instrument its timbre.', territory: 'proportionality', formula: 'f_n = n · f₁' },
  { id: 'equal-temp', label: 'Equal Temperament', domain: 'Music', x: 0.16, y: -0.66, summary: 'Twelve logarithmically equal steps partitioning one octave.', territory: 'proportionality', formula: 'r = 2^(k/12)' },
  { id: 'beats', label: 'Acoustic Beats', domain: 'Music', x: -0.78, y: -0.26, summary: 'Periodic volume pulsing between close frequencies.', territory: 'interaction', formula: 'f_beat = |f₂ − f₁|' },
  { id: 'euclid-rhythm', label: 'Euclidean Rhythms', domain: 'Music', x: -0.82, y: 0.46, summary: 'Maximally even beat distributions on a modular clock.', territory: 'discreteness', formula: 'E(k, n)' },

  // Computation
  { id: 'fft', label: 'Fast Fourier Transform', domain: 'Computation', x: -0.18, y: -0.64, summary: 'O(n log n) algorithm turning signals into complex spectra.', territory: 'oscillation', formula: 'O(n log n)' },
  { id: 'neural-linear', label: 'Vector Embeddings', domain: 'Computation', x: 0.68, y: -0.16, summary: 'Meaning represented as directions and matrices in ℝ^d.', territory: 'space', formula: 'cos θ = (u·v)/(‖u‖‖v‖)' },
  { id: 'crypto-mod', label: 'Modular Cryptography', domain: 'Computation', x: -0.46, y: 0.72, summary: 'One-way exponentiation in finite modular groups.', territory: 'discreteness', formula: 'g^x mod p' },
  { id: 'compression', label: 'Data Compression', domain: 'Computation', x: 0.24, y: -0.82, summary: 'Shannon limit sets minimum average bits per symbol.', territory: 'uncertainty', formula: 'L ≥ H(X)' },

  // Engineering
  { id: 'ac-phasors', label: 'AC Phasor Circuits', domain: 'Engineering', x: 0.08, y: -0.42, summary: 'Sinusoidal voltages and impedances modeled as rotating vectors.', territory: 'oscillation', formula: 'Z = R + j(ωL − 1/ωC)' },
  { id: 'dsp-filter', label: 'DSP Filters', domain: 'Engineering', x: -0.42, y: -0.72, summary: 'Shaping frequency content via complex z-plane poles/zeros.', territory: 'interaction', formula: 'H(e^(iω))' },
  { id: 'control-fb', label: 'Feedback Control', domain: 'Engineering', x: -0.1, y: 0.62, summary: 'Damping and stability governed by complex eigenvalues.', territory: 'continuous-change', formula: 'ζ < 1 ⇒ underdamped' },

  // Biology
  { id: 'circadian', label: 'Circadian Oscillators', domain: 'Biology', x: -0.86, y: -0.02, summary: 'Biochemical feedback loops synchronized to planetary cycles.', territory: 'growth', formula: 'limit cycle ≈ 24 h' },
  { id: 'phyllotaxis', label: 'Phyllotaxis Spirals', domain: 'Biology', x: 0.14, y: 0.76, summary: 'Golden-angle leaf/seed packing optimizing sunlight exposure.', territory: 'growth', formula: 'θ_n = n · 137.5°' },

  // Epistemology
  { id: 'consilience-node', label: 'Epistemic Consilience', domain: 'Epistemology', x: 0.0, y: 0.18, summary: 'Independent representations converging on one invariant structure.', territory: 'oscillation', formula: 'multiple lenses → 1 invariant' },
];

export const ATLAS_EDGES: AtlasEdge[] = [
  { id: 'e1', source: 'unit-circle', target: 'euler', type: 'equivalence', title: 'Complex Exponential Identity', sharedMath: 'e^(iθ) = cos θ + i sin θ exactly maps angle θ to unit-circle coordinates.', territory: 'oscillation' },
  { id: 'e2', source: 'unit-circle', target: 'shm', type: 'equivalence', title: 'Vertical Projection Law', sharedMath: 'If z(t) = Ae^(iωt), its imaginary part y(t) solves d²y/dt² = −ω²y identically.', territory: 'oscillation' },
  { id: 'e3', source: 'unit-circle', target: 'derivatives', type: 'equivalence', title: 'Quadrature Differentiation', sharedMath: 'd/dt sin(ωt) = ω sin(ωt + π/2): differentiating rotates the phasor by +90°.', territory: 'continuous-change' },
  { id: 'e4', source: 'unit-circle', target: 'fourier', type: 'equivalence', title: 'Orthogonal Harmonic Basis', sharedMath: '∫₀ᵀ e^(inωt)e^(−imωt)dt = T·δ_nm makes rotating circles an orthogonal basis.', territory: 'oscillation' },
  { id: 'e5', source: 'euler', target: 'ac-phasors', type: 'equivalence', title: 'Impedance Phasor Algebra', sharedMath: 'Differential circuit equations become algebraic ratios V/I = Z in ℂ.', territory: 'oscillation' },
  { id: 'e6', source: 'euler', target: 'log-exp', type: 'equivalence', title: 'Analytic Continuation', sharedMath: 'Pure real k scales magnitude; pure imaginary iω rotates phase. Same series.', territory: 'growth' },
  { id: 'e7', source: 'fourier', target: 'harmonic-series', type: 'equivalence', title: 'Overtone Spectrum', sharedMath: 'A vibrating string’s standing modes are integer-indexed sine harmonics.', territory: 'proportionality' },
  { id: 'e8', source: 'fourier', target: 'fft', type: 'equivalence', title: 'Discrete Butterfly Factorization', sharedMath: 'FFT computes the exact Discrete Fourier Transform using roots of unity e^(−2πik/N).', territory: 'oscillation' },
  { id: 'e9', source: 'shm', target: 'interference', type: 'equivalence', title: 'Linear Superposition', sharedMath: 'The wave equation is linear, so sums of solutions remain exact solutions.', territory: 'interaction' },
  { id: 'e10', source: 'interference', target: 'beats', type: 'equivalence', title: 'Trigonometric Sum-to-Product', sharedMath: 'sin(ω₁t)+sin(ω₂t) = 2cos((ω₁−ω₂)t/2)·sin((ω₁+ω₂)t/2).', territory: 'interaction' },
  { id: 'e11', source: 'interference', target: 'quantum-amp', type: 'equivalence', title: 'Complex Amplitude Addition', sharedMath: 'Double-slit probability |ψ₁+ψ₂|² = |ψ₁|²+|ψ₂|²+2|ψ₁||ψ₂|cos(Δφ).', caveat: 'Wave interference is mathematically exact; physical interpretation of measurement remains distinct.', territory: 'interaction' },
  { id: 'e12', source: 'shm', target: 'resonance-phys', type: 'approximation', title: 'Linearized Small-Angle Regime', sharedMath: 'sin θ ≈ θ yields exact resonance peaks for small amplitudes.', caveat: 'Breaks down at large amplitude where nonlinearity shifts the natural period.', territory: 'interaction' },
  { id: 'e13', source: 'log-exp', target: 'equal-temp', type: 'equivalence', title: 'Logarithmic Octave Partition', sharedMath: 'r_k = 2^(k/12) makes every semitone ratio identical across registers.', territory: 'proportionality' },
  { id: 'e14', source: 'equal-temp', target: 'harmonic-series', type: 'approximation', title: 'Rational Interval Compromise', sharedMath: '2^(7/12) ≈ 1.4983 closely approximates the pure fifth 3/2 = 1.5000 (−1.96¢).', caveat: 'No equal-temperament step hits exact 3:2 or 5:4 ratios.', territory: 'proportionality' },
  { id: 'e15', source: 'entropy', target: 'thermo-entropy', type: 'equivalence', title: 'Logarithmic State Counting', sharedMath: 'When microstates are equiprobable (p_i = 1/Ω), −Σp_i ln p_i = ln Ω.', territory: 'uncertainty' },
  { id: 'e16', source: 'entropy', target: 'compression', type: 'equivalence', title: 'Source Coding Theorem', sharedMath: 'Optimal prefix codes achieve average length bounded below by H(X) bits.', territory: 'uncertainty' },
  { id: 'e17', source: 'log-exp', target: 'entropy', type: 'equivalence', title: 'Additive Surprise Measure', sharedMath: 'Independent events multiply probabilities; −log₂(p₁p₂) = −log₂p₁ − log₂p₂.', territory: 'uncertainty' },
  { id: 'e18', source: 'clt', target: 'entropy', type: 'equivalence', title: 'Maximum Entropy Under Variance', sharedMath: 'The Gaussian maximizes differential entropy for a fixed mean and variance.', territory: 'uncertainty' },
  { id: 'e19', source: 'matrices', target: 'symmetry-grp', type: 'equivalence', title: 'Orthogonal Group Representation', sharedMath: 'Every Dₙ symmetry acts as an orthogonal 2×2 matrix with det(A) = ±1.', territory: 'symmetry' },
  { id: 'e20', source: 'matrices', target: 'neural-linear', type: 'equivalence', title: 'Linear Embedding Maps', sharedMath: 'Transformer projections and rotations are compositions of matrix multiplications.', territory: 'transformation' },
  { id: 'e21', source: 'matrices', target: 'graph-adj', type: 'equivalence', title: 'Algebraic Walk Counting', sharedMath: '(A²)_ij = Σ_k A_ik A_kj counts all 2-step walks between nodes i and j.', territory: 'structure' },
  { id: 'e22', source: 'symmetry-grp', target: 'noether', type: 'equivalence', title: 'Symmetry → Conservation', sharedMath: 'Continuous invariance of the Lagrangian implies a conserved Noether current.', territory: 'symmetry' },
  { id: 'e23', source: 'symmetry-grp', target: 'modular', type: 'equivalence', title: 'Cyclic Rotation Subgroups', sharedMath: 'n-fold polygon rotations form a group isomorphic to (ℤ/nℤ, +).', territory: 'discreteness' },
  { id: 'e24', source: 'modular', target: 'euclid-rhythm', type: 'equivalence', title: 'Bjorklund / Remainder Spacing', sharedMath: 'Spreading k pulses across n clock slots uses the Euclidean gcd algorithm.', territory: 'discreteness' },
  { id: 'e25', source: 'modular', target: 'crypto-mod', type: 'equivalence', title: 'Finite Field Exponentiation', sharedMath: 'Modular arithmetic modulo prime p forms a cyclic multiplicative group.', territory: 'discreteness' },
  { id: 'e26', source: 'lp-norms', target: 'neural-linear', type: 'approximation', title: 'Similarity Metrics in ℝ^d', sharedMath: 'L₂ distance and cosine similarity agree on unit-normalized vectors.', territory: 'magnitude' },
  { id: 'e27', source: 'derivatives', target: 'control-fb', type: 'equivalence', title: 'Damped State-Space Flow', sharedMath: 'Eigenvalues of the Jacobian determine stability, overshoot, and damping ζ.', territory: 'continuous-change' },
  { id: 'e28', source: 'fft', target: 'dsp-filter', type: 'equivalence', title: 'Convolution Theorem', sharedMath: 'Time-domain filtering equals pointwise multiplication in frequency space.', territory: 'interaction' },
  { id: 'e29', source: 'resonance-phys', target: 'circadian', type: 'analogy', title: 'Entrainment of Oscillators', sharedMath: 'Biological clocks phase-lock to the 24-hour light cycle like driven oscillators.', caveat: 'Living clocks are strongly nonlinear limit cycles, not pure linear springs.', territory: 'growth' },
  { id: 'e30', source: 'log-exp', target: 'phyllotaxis', type: 'approximation', title: 'Optimal Packing Spiral', sharedMath: 'Successive golden-angle turns (2π/φ²) avoid radial overlap.', caveat: 'Driven by auxin hormone dynamics; mathematical rule approximates botany.', territory: 'growth' },
  { id: 'e31', source: 'unit-circle', target: 'consilience-node', type: 'analogy', title: 'One Phenomenon, Many Lenses', sharedMath: 'Geometry, algebra, calculus, complex analysis, and acoustics all observe one rotation.', territory: 'oscillation' },
  { id: 'e32', source: 'noether', target: 'consilience-node', type: 'speculation', title: 'Invariance as Universal Epistemic Guide', sharedMath: 'Hypothesis: cross-domain understanding accelerates most when tracking preserved invariants.', caveat: 'Methodological principle rather than a formal theorem.', territory: 'symmetry' },
  { id: 'e33', source: 'quantum-amp', target: 'entropy', type: 'speculation', title: 'Information-Theoretic Foundations', sharedMath: 'Exploring whether physical dynamics emerge primarily from information constraints.', caveat: 'Active theoretical research area with competing interpretations.', territory: 'uncertainty' },
  { id: 'e34', source: 'neural-linear', target: 'consilience-node', type: 'analogy', title: 'Semantic Geometry', sharedMath: 'Embedding spaces mirror geometric relations between concepts in high dimension.', caveat: 'Empirical statistical representation, not exact logical deduction.', territory: 'space' },
];
