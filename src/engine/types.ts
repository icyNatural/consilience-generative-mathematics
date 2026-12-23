export type TerritoryId =
  | 'oscillation'
  | 'power-law'
  | 'magnitude'
  | 'proportionality'
  | 'transformation'
  | 'growth'
  | 'symmetry'
  | 'interaction'
  | 'continuous-change'
  | 'structure'
  | 'uncertainty'
  | 'space'
  | 'discreteness';

export type ComprehensionLens =
  | 'play'
  | 'intuitive'
  | 'visual'
  | 'numerical'
  | 'symbolic'
  | 'analytical'
  | 'research';

export type DisclosureLevel = 'phenomenon' | 'geometry' | 'notation' | 'derivation';

export type AppMode = 'instrument' | 'many-worlds' | 'embodied' | 'atlas' | 'lexicon' | 'sandbox';

export type RelationshipFamilyId =
  | 'power-laws'
  | 'exponential'
  | 'logarithmic'
  | 'oscillatory'
  | 'superposition'
  | 'differential'
  | 'integral'
  | 'recursive'
  | 'probabilistic';

export type EpistemicType = 'equivalence' | 'approximation' | 'analogy' | 'speculation';

export type SymbolHighlightId =
  | 'A'
  | 'f'
  | 'omega'
  | 'phi'
  | 'theta'
  | 'sin'
  | 'cos'
  | 'second'
  | 'dphi'
  | 'sum'
  | 'deriv'
  | 'accel'
  | 'integral'
  | 'complex'
  | 'lp'
  | 'ratio'
  | 'det'
  | 'eigen'
  | 'basisI'
  | 'basisJ'
  | 'growthK'
  | 'entropy'
  | 'modK'
  | 'powerK'
  | 'powerX'
  | 'powerN'
  | 'powerY'
  | null;

export interface Vec2 {
  x: number;
  y: number;
}

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Complex {
  re: number;
  im: number;
}

export interface DragHandle {
  id: string;
  sx: number;
  sy: number;
  radius?: number;
  cursor?: string;
}

export interface OscillationState {
  time: number;
  amp: number;
  freq: number;
  phaseDeg: number;
  secondEnabled: boolean;
  amp2: number;
  freqRatio2: number;
  offsetDeg: number;
  viewMode: '2d' | '3d-helix' | 'fourier';
  showTriangle: boolean;
  showVelocity: boolean;
  showDerivative: boolean;
  showIntegral: boolean;
  showAccel: boolean;
  showComplex: boolean;
  showCosine: boolean;
  harmonics: number[]; // amplitudes for partials 1..8
  running: boolean;
  cameraYaw: number;
  cameraPitch: number;
}

export interface MagnitudeState {
  x: number;
  y: number;
  normP: number; // 0.5..8, >=7.9 treated as infinity norm
  logValue: number; // exponent in 10^logValue
  rulerBase: number;
}

export interface ProportionalityState {
  p: number; // ratio numerator
  q: number; // ratio denominator
  phaseDeg: number;
  baseFreq: number;
  showEqualTemp: boolean;
  running: boolean;
}

export interface TransformationState {
  a: number;
  b: number;
  c: number;
  d: number;
  showUnitCircle: boolean;
  showEigen: boolean;
  showDet: boolean;
  showGrid: boolean;
}

export interface GrowthState {
  mode: 'spiral' | 'compound' | 'logistic';
  initialA: number;
  rateK: number;
  compoundsN: number;
  logisticR: number;
  logisticX0: number;
  horizonT: number;
}

export interface SymmetryState {
  n: number;
  mirrorAngleDeg: number;
  rotStep: number;
  motifX: number;
  motifY: number;
  reflected: boolean;
  showAxes: boolean;
}

export interface InteractionState {
  mode: 'field' | 'resonance';
  freq1: number;
  freq2: number;
  sep: number; // emitter separation
  src1X: number;
  src1Y: number;
  src2X: number;
  src2Y: number;
  phaseShiftDeg: number;
  dampingZeta: number;
  driveFreq: number;
  running: boolean;
}

export interface ContinuousChangeState {
  fnKind: 'sine' | 'quadratic' | 'exp';
  x: number;
  dx: number;
  riemannN: number;
  damping: number;
  omega0: number;
  showIntegral: boolean;
  showTangent: boolean;
  running: boolean;
}

export interface StructureNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface StructureEdge {
  from: string;
  to: string;
}

export interface StructureState {
  mode: 'composition' | 'network';
  fScale: number;
  fShift: number;
  gPow: number;
  gShift: number;
  nodes: StructureNode[];
  edges: StructureEdge[];
}

export interface UncertaintyState {
  stepsN: number;
  probP: number;
  walksCount: number;
  showGaussian: boolean;
  seed: number;
  simplex: [number, number, number, number];
}

export interface SpaceState {
  mode: 'vectors-2d' | 'vectors-3d' | 'tesseract';
  ux: number;
  uy: number;
  uz: number;
  vx: number;
  vy: number;
  vz: number;
  scaleEdge: number;
  dimension: number;
  yaw: number;
  pitch: number;
  rot4D: number;
  running: boolean;
}

export interface DiscretenessState {
  mode: 'mod-circle' | 'pascal';
  modulusM: number;
  multiplierK: number;
  pascalRows: number;
  pascalMod: number;
  animateK: boolean;
}

export interface SandboxOscillator {
  id: string;
  enabled: boolean;
  amp: number;
  freq: number;
  phaseDeg: number;
  channel: 'epicycle' | 'xy' | 'x' | 'y';
  fmDepth: number;
  fmTarget: string | null;
  color: string;
}

export interface SandboxState {
  oscillators: SandboxOscillator[];
  trailLength: number;
  speed: number;
  running: boolean;
  presetName: string;
}

export type PowerLawManifestationId = 'generic' | 'travel' | 'debroglie' | 'string' | 'gravity';

export interface PowerLawState {
  x: number;
  k: number;
  n: number;
  compareThree: boolean;
  activeCurves: number[];
  showCustomN: boolean;
  manifestationId: PowerLawManifestationId;
  // Physical manifestation adjustable parameters
  travelDistanceM: number;
  particleSpeedMS: number;
  particleMassKg: number;
  stringTensionN: number;
  stringMuKgM: number;
  gravityM1Kg: number;
  gravityM2Kg: number;
}

export interface ManyWorldsState {
  multiplier: number;
  lawMode: 'inverse' | 'inverse-square' | 'direct';
  selectedWorldId: string;
}

export interface EmbodiedState {
  activeActivityId: string;
  simParam: number;
  running: boolean;
}

export interface AllTerritoryStates {
  oscillation: OscillationState;
  'power-law': PowerLawState;
  magnitude: MagnitudeState;
  proportionality: ProportionalityState;
  transformation: TransformationState;
  growth: GrowthState;
  symmetry: SymmetryState;
  interaction: InteractionState;
  'continuous-change': ContinuousChangeState;
  structure: StructureState;
  uncertainty: UncertaintyState;
  space: SpaceState;
  discreteness: DiscretenessState;
}

export interface ExperimentSnapshot {
  id: string;
  name: string;
  timestamp: string;
  territory: TerritoryId;
  state: unknown;
}

export interface FieldObservation {
  id: string;
  timestamp: string;
  territory: TerritoryId;
  text: string;
  snapshotSummary: string;
  state?: unknown;
}

export interface BridgeNotice {
  from: TerritoryId;
  to: TerritoryId;
  message: string;
}
