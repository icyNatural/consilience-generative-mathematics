import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AllTerritoryStates,
  AppMode,
  BridgeNotice,
  ComprehensionLens,
  DisclosureLevel,
  EmbodiedState,
  ExperimentSnapshot,
  FieldObservation,
  ManyWorldsState,
  SandboxState,
  SymbolHighlightId,
  TerritoryId,
} from '../engine/types';
import { clamp, degToRad, disclosureToLens, fourierPreset, lensToDisclosure, TAU } from '../engine/mathKernel';
import { audioEngine } from '../engine/audioEngine';
import { decodeStateHash, encodeStateHash, loadPersisted, savePersisted } from '../engine/persistence';
import { TERRITORY_MAP } from '../data/territories';

export const DEFAULT_TERRITORY_STATES: AllTerritoryStates = {
  oscillation: {
    time: 0.125,
    amp: 1.0,
    freq: 1.0,
    phaseDeg: 0,
    secondEnabled: false,
    amp2: 1.0,
    freqRatio2: 1.0,
    offsetDeg: 90,
    viewMode: '2d',
    showTriangle: true,
    showVelocity: true,
    showDerivative: false,
    showIntegral: false,
    showAccel: false,
    showComplex: false,
    showCosine: true,
    harmonics: fourierPreset('square'),
    running: false,
    cameraYaw: -0.62,
    cameraPitch: 0.36,
  },
  'power-law': {
    x: 2,
    k: 12,
    n: -1,
    compareThree: true,
    activeCurves: [-2, -1, 1, 2],
    showCustomN: true,
    manifestationId: 'generic',
    travelDistanceM: 100,
    particleSpeedMS: 1e6,
    particleMassKg: 9.1093837e-31,
    stringTensionN: 72,
    stringMuKgM: 0.00084,
    gravityM1Kg: 5.972e24,
    gravityM2Kg: 100,
  },
  magnitude: {
    x: 0.72,
    y: 0.68,
    normP: 2,
    logValue: 2,
    rulerBase: 10,
  },
  proportionality: {
    p: 3,
    q: 2,
    phaseDeg: 90,
    baseFreq: 220,
    showEqualTemp: true,
    running: true,
  },
  transformation: {
    a: 1.0,
    b: 0.4,
    c: 0.15,
    d: 1.0,
    showUnitCircle: true,
    showEigen: true,
    showDet: true,
    showGrid: true,
  },
  growth: {
    mode: 'spiral',
    initialA: 0.18,
    rateK: 0.22,
    compoundsN: 4,
    logisticR: 3.3,
    logisticX0: 0.2,
    horizonT: 4,
  },
  symmetry: {
    n: 6,
    mirrorAngleDeg: 0,
    rotStep: 0,
    motifX: 0.58,
    motifY: 0.22,
    reflected: false,
    showAxes: true,
  },
  interaction: {
    mode: 'field',
    freq1: 3.2,
    freq2: 3.2,
    sep: 0.42,
    src1X: -0.26,
    src1Y: 0.0,
    src2X: 0.26,
    src2Y: 0.0,
    phaseShiftDeg: 0,
    dampingZeta: 0.18,
    driveFreq: 1.0,
    running: true,
  },
  'continuous-change': {
    fnKind: 'sine',
    x: 0.85,
    dx: 0.65,
    riemannN: 10,
    damping: 0.16,
    omega0: 2.0,
    showIntegral: true,
    showTangent: true,
    running: true,
  },
  structure: {
    mode: 'network',
    fScale: 1.4,
    fShift: 0.5,
    gPow: 2,
    gShift: -0.4,
    nodes: [
      { id: 'n1', label: 'A', x: -0.55, y: -0.2 },
      { id: 'n2', label: 'B', x: 0.0, y: -0.58 },
      { id: 'n3', label: 'C', x: 0.55, y: -0.2 },
      { id: 'n4', label: 'D', x: 0.36, y: 0.48 },
      { id: 'n5', label: 'E', x: -0.36, y: 0.48 },
    ],
    edges: [
      { from: 'n1', to: 'n2' },
      { from: 'n2', to: 'n3' },
      { from: 'n3', to: 'n4' },
      { from: 'n4', to: 'n5' },
      { from: 'n5', to: 'n1' },
      { from: 'n2', to: 'n4' },
    ],
  },
  uncertainty: {
    stepsN: 20,
    probP: 0.5,
    walksCount: 36,
    showGaussian: true,
    seed: 137,
    simplex: [0.25, 0.25, 0.25, 0.25],
  },
  space: {
    mode: 'vectors-2d',
    ux: 1.4,
    uy: 0.5,
    uz: 0.4,
    vx: 0.5,
    vy: 1.2,
    vz: -0.6,
    scaleEdge: 2,
    dimension: 4,
    yaw: -0.55,
    pitch: 0.38,
    rot4D: 0,
    running: true,
  },
  discreteness: {
    mode: 'mod-circle',
    modulusM: 120,
    multiplierK: 2,
    pascalRows: 16,
    pascalMod: 2,
    animateK: false,
  },
};

export const DEFAULT_SANDBOX_STATE: SandboxState = {
  oscillators: [
    { id: 'o1', enabled: true, amp: 1.0, freq: 1, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#6ee7c8' },
    { id: 'o2', enabled: true, amp: 0.42, freq: 3, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#7db2ff' },
    { id: 'o3', enabled: true, amp: 0.24, freq: 5, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#f5c27b' },
  ],
  trailLength: 260,
  speed: 0.32,
  running: true,
  presetName: 'Harmonic Spirograph',
};

export const DEFAULT_MANY_WORLDS_STATE: ManyWorldsState = {
  multiplier: 1.0,
  lawMode: 'inverse',
  selectedWorldId: 'candy',
};

export const DEFAULT_EMBODIED_STATE: EmbodiedState = {
  activeActivityId: 'running',
  simParam: 1.0,
  running: true,
};

interface ConsilienceContextValue {
  activeTerritory: TerritoryId;
  mode: AppMode;
  setMode: (m: AppMode) => void;
  lens: ComprehensionLens;
  setLens: (l: ComprehensionLens) => void;
  disclosure: DisclosureLevel;
  setDisclosure: (d: DisclosureLevel) => void;
  states: AllTerritoryStates;
  updateTerritory: <K extends TerritoryId>(id: K, patch: Partial<AllTerritoryStates[K]>) => void;
  resetTerritory: (id: TerritoryId) => void;
  transitionToTerritory: (to: TerritoryId, customNotice?: string) => void;
  bridgeNotice: BridgeNotice | null;
  dismissBridgeNotice: () => void;

  // Symbol highlight synchronization & recursive constant inspector
  highlightedSymbol: SymbolHighlightId;
  setHighlightedSymbol: (s: SymbolHighlightId) => void;
  activeSymbolId: string | null;
  openSymbolInspector: (id: string | null) => void;
  equationFullscreen: boolean;
  setEquationFullscreen: (open: boolean) => void;

  // Many Worlds & Embodied
  manyWorlds: ManyWorldsState;
  updateManyWorlds: (patch: Partial<ManyWorldsState>) => void;
  embodied: EmbodiedState;
  updateEmbodied: (patch: Partial<EmbodiedState>) => void;

  // Comparison A/B
  comparisonA: { territory: TerritoryId; state: unknown; label: string } | null;
  pinComparisonA: () => void;
  clearComparisonA: () => void;

  // Audio
  audioEnabled: boolean;
  audioLevel: number;
  toggleAudio: () => Promise<void>;

  // Lexicon popover
  activeLexiconTerm: string | null;
  openLexiconTerm: (term: string | null) => void;

  // UI drawers
  territoryDrawerOpen: boolean;
  setTerritoryDrawerOpen: (open: boolean) => void;
  notebookOpen: boolean;
  setNotebookOpen: (open: boolean) => void;
  dockOpen: boolean;
  setDockOpen: (open: boolean) => void;

  // Sandbox
  sandbox: SandboxState;
  setSandbox: React.Dispatch<React.SetStateAction<SandboxState>>;

  // Snapshots & Observations
  snapshots: ExperimentSnapshot[];
  saveSnapshot: (name: string) => void;
  loadSnapshot: (snap: ExperimentSnapshot) => void;
  deleteSnapshot: (id: string) => void;
  observations: FieldObservation[];
  addObservation: (text: string, snapshotSummary: string) => void;
  deleteObservation: (id: string) => void;
  copyShareUrl: () => Promise<boolean>;
}

const ConsilienceContext = createContext<ConsilienceContextValue | null>(null);

function mergeInitialStates(): {
  territory: TerritoryId;
  lens: ComprehensionLens;
  states: AllTerritoryStates;
  manyWorlds: ManyWorldsState;
  embodied: EmbodiedState;
  sandbox: SandboxState;
  snapshots: ExperimentSnapshot[];
  observations: FieldObservation[];
} {
  const persisted = loadPersisted();
  const base: AllTerritoryStates = structuredClone(DEFAULT_TERRITORY_STATES);
  if (persisted?.states) {
    (Object.keys(base) as TerritoryId[]).forEach((key) => {
      const saved = persisted.states[key];
      if (saved && typeof saved === 'object') {
        Object.assign(base[key], saved);
      }
    });
  }

  let territory: TerritoryId = persisted?.activeTerritory && TERRITORY_MAP[persisted.activeTerritory]
    ? persisted.activeTerritory
    : 'oscillation';

  // Apply URL hash overrides if present
  const decoded = decodeStateHash(window.location.hash);
  if (decoded.territory && TERRITORY_MAP[decoded.territory]) {
    territory = decoded.territory;
    if (territory === 'oscillation') {
      const osc = base.oscillation;
      if (decoded.params.amp) osc.amp = clamp(Number(decoded.params.amp) || osc.amp, 0.1, 2);
      if (decoded.params.freq) osc.freq = clamp(Number(decoded.params.freq) || osc.freq, 0.25, 8);
      if (decoded.params.phase) osc.phaseDeg = clamp(Number(decoded.params.phase) || 0, 0, 360);
      if (decoded.params.offset) osc.offsetDeg = clamp(Number(decoded.params.offset) || 0, 0, 360);
      if (decoded.params.second === 'true') osc.secondEnabled = true;
    }
  }

  const lens: ComprehensionLens = persisted?.lens ?? disclosureToLens(persisted?.disclosure);

  return {
    territory,
    lens,
    states: base,
    manyWorlds: persisted?.manyWorlds ? { ...DEFAULT_MANY_WORLDS_STATE, ...persisted.manyWorlds } : structuredClone(DEFAULT_MANY_WORLDS_STATE),
    embodied: persisted?.embodied ? { ...DEFAULT_EMBODIED_STATE, ...persisted.embodied } : structuredClone(DEFAULT_EMBODIED_STATE),
    sandbox: persisted?.sandbox ?? structuredClone(DEFAULT_SANDBOX_STATE),
    snapshots: persisted?.snapshots ?? [],
    observations: persisted?.observations ?? [],
  };
}

export const ConsilienceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const init = useMemo(() => mergeInitialStates(), []);
  const [activeTerritory, setActiveTerritory] = useState<TerritoryId>(init.territory);
  const [mode, setMode] = useState<AppMode>('instrument');
  const [lens, setLensState] = useState<ComprehensionLens>(init.lens);
  const disclosure = lensToDisclosure(lens);
  const setLens = useCallback((l: ComprehensionLens) => setLensState(l), []);
  const setDisclosure = useCallback((d: DisclosureLevel) => setLensState(disclosureToLens(d)), []);

  const [states, setStates] = useState<AllTerritoryStates>(init.states);
  const [manyWorlds, setManyWorlds] = useState<ManyWorldsState>(init.manyWorlds);
  const [embodied, setEmbodied] = useState<EmbodiedState>(init.embodied);
  const [sandbox, setSandbox] = useState<SandboxState>(init.sandbox);
  const [snapshots, setSnapshots] = useState<ExperimentSnapshot[]>(init.snapshots);
  const [observations, setObservations] = useState<FieldObservation[]>(init.observations);

  const [bridgeNotice, setBridgeNotice] = useState<BridgeNotice | null>(null);
  const [highlightedSymbol, setHighlightedSymbol] = useState<SymbolHighlightId>(null);
  const [activeSymbolId, setActiveSymbolId] = useState<string | null>(null);
  const [equationFullscreen, setEquationFullscreen] = useState(false);
  const [comparisonA, setComparisonA] = useState<{ territory: TerritoryId; state: unknown; label: string } | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);
  const [activeLexiconTerm, setActiveLexiconTerm] = useState<string | null>(null);
  const [territoryDrawerOpen, setTerritoryDrawerOpen] = useState(false);
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);

  const statesRef = useRef(states);
  statesRef.current = states;

  // Persist to localStorage (debounced slightly)
  useEffect(() => {
    const id = window.setTimeout(() => {
      savePersisted({
        version: 1,
        activeTerritory,
        disclosure,
        lens,
        states,
        manyWorlds,
        embodied,
        sandbox,
        snapshots,
        observations,
      });
    }, 180);
    return () => window.clearTimeout(id);
  }, [activeTerritory, disclosure, lens, states, manyWorlds, embodied, sandbox, snapshots, observations]);

  // Meter polling while audio enabled
  useEffect(() => {
    if (!audioEnabled) {
      setAudioLevel(0);
      return;
    }
    const id = window.setInterval(() => {
      setAudioLevel(audioEngine.getRmsLevel());
    }, 70);
    return () => window.clearInterval(id);
  }, [audioEnabled]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      audioEngine.disable();
    };
  }, []);

  // Sync audio with active view/territory when not directly driven by instrument
  useEffect(() => {
    if (!audioEnabled) return;
    if (mode === 'atlas' || mode === 'lexicon') {
      audioEngine.silenceVoices();
      return;
    }
    if (mode === 'instrument' && !['oscillation', 'proportionality', 'interaction', 'discreteness'].includes(activeTerritory)) {
      audioEngine.silenceVoices();
    }
  }, [audioEnabled, mode, activeTerritory]);

  const updateTerritory = useCallback(<K extends TerritoryId>(id: K, patch: Partial<AllTerritoryStates[K]>) => {
    setStates((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  }, []);

  const resetTerritory = useCallback((id: TerritoryId) => {
    setStates((prev) => ({
      ...prev,
      [id]: structuredClone(DEFAULT_TERRITORY_STATES[id]),
    }));
  }, []);

  const transitionToTerritory = useCallback((to: TerritoryId, customNotice?: string) => {
    const from = activeTerritory;
    const prev = statesRef.current;
    let message = customNotice ?? `Moved to ${TERRITORY_MAP[to].title} while preserving your previous experiment.`;

    if (from === 'oscillation' && to === 'transformation') {
      const theta = degToRad(prev.oscillation.phaseDeg) + TAU * prev.oscillation.freq * prev.oscillation.time;
      const c = Number(Math.cos(theta).toFixed(3));
      const s = Number(Math.sin(theta).toFixed(3));
      setStates((st) => ({
        ...st,
        transformation: { ...st.transformation, a: c, b: -s, c: s, d: c },
      }));
      message = `Carried rotation angle θ = ${((theta * 180) / Math.PI % 360 + 360).toFixed(1) === '360.0' ? '0.0' : (((theta * 180) / Math.PI) % 360 + 360) % 360 | 0}° into the 2×2 rotation matrix [cos −sin; sin cos].`;
    } else if (from === 'oscillation' && to === 'interaction') {
      const f = clamp(prev.oscillation.freq * 2.2, 1.5, 6.0);
      setStates((st) => ({
        ...st,
        interaction: {
          ...st.interaction,
          freq1: f,
          freq2: clamp(f * prev.oscillation.freqRatio2, 1.5, 6.0),
          phaseShiftDeg: prev.oscillation.offsetDeg,
        },
      }));
      message = `Carried dual-oscillator frequency ratio (${prev.oscillation.freqRatio2.toFixed(2)}×) and Δφ = ${Math.round(prev.oscillation.offsetDeg)}° into the 2D interference field.`;
    } else if (from === 'oscillation' && to === 'continuous-change') {
      setStates((st) => ({
        ...st,
        'continuous-change': {
          ...st['continuous-change'],
          omega0: clamp(prev.oscillation.freq * 2, 0.8, 4.5),
          fnKind: 'sine',
        },
      }));
      message = `Carried angular frequency ω₀ = ${(prev.oscillation.freq * 2).toFixed(2)} into the harmonic phase portrait.`;
    } else if (from === 'oscillation' && to === 'proportionality') {
      const p = clamp(Math.round(prev.oscillation.freq * 2), 1, 9);
      const q = clamp(Math.round(prev.oscillation.freq * prev.oscillation.freqRatio2 * 2), 1, 9);
      setStates((st) => ({
        ...st,
        proportionality: {
          ...st.proportionality,
          p: p === q ? 3 : p,
          q: p === q ? 2 : q,
          phaseDeg: prev.oscillation.offsetDeg,
        },
      }));
      message = `Carried phase δ = ${Math.round(prev.oscillation.offsetDeg)}° into the Lissajous ratio explorer.`;
    } else if (from === 'oscillation' && to === 'growth') {
      setStates((st) => ({
        ...st,
        growth: { ...st.growth, initialA: clamp(prev.oscillation.amp * 0.22, 0.08, 0.5), mode: 'spiral' },
      }));
      message = `Carried base radius A = ${prev.oscillation.amp.toFixed(2)} into the logarithmic spiral.`;
    } else if (from === 'transformation' && to === 'symmetry') {
      message = `From general matrices (any det), enter Dₙ where every transformation preserves |det| = 1.`;
    } else if (from === 'uncertainty' && to === 'discreteness') {
      setStates((st) => ({
        ...st,
        discreteness: { ...st.discreteness, mode: 'pascal', pascalRows: clamp(prev.uncertainty.stepsN, 6, 28) },
      }));
      message = `Carried step count n = ${prev.uncertainty.stepsN} into Pascal’s triangle modulo p.`;
    } else if (from === 'magnitude' && to === 'space') {
      setStates((st) => ({
        ...st,
        space: { ...st.space, ux: clamp(prev.magnitude.x * 1.5, -2.5, 2.5), uy: clamp(prev.magnitude.y * 1.5, -2.5, 2.5) },
      }));
      message = `Carried point (${prev.magnitude.x.toFixed(2)}, ${prev.magnitude.y.toFixed(2)}) into vector u.`;
    }

    setHighlightedSymbol(null);
    setActiveTerritory(to);
    setMode('instrument');
    setTerritoryDrawerOpen(false);
    setBridgeNotice(from === to ? null : { from, to, message });
  }, [activeTerritory]);

  const pinComparisonA = useCallback(() => {
    const t = activeTerritory;
    const st = structuredClone(statesRef.current[t]);
    const label = `${TERRITORY_MAP[t].title} · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
    setComparisonA({ territory: t, state: st, label });
  }, [activeTerritory]);

  const clearComparisonA = useCallback(() => setComparisonA(null), []);

  const toggleAudio = useCallback(async () => {
    if (audioEnabled) {
      audioEngine.disable();
      setAudioEnabled(false);
    } else {
      const ok = await audioEngine.enable();
      setAudioEnabled(ok);
    }
  }, [audioEnabled]);

  const saveSnapshot = useCallback((name: string) => {
    const snap: ExperimentSnapshot = {
      id: `snap-${Date.now()}`,
      name: name.trim() || `${TERRITORY_MAP[activeTerritory].title} capture`,
      timestamp: new Date().toLocaleString(),
      territory: activeTerritory,
      state: structuredClone(mode === 'sandbox' ? sandbox : statesRef.current[activeTerritory]),
    };
    setSnapshots((prev) => [snap, ...prev].slice(0, 40));
  }, [activeTerritory, mode, sandbox]);

  const loadSnapshot = useCallback((snap: ExperimentSnapshot) => {
    if (!TERRITORY_MAP[snap.territory]) return;
    setStates((prev) => ({
      ...prev,
      [snap.territory]: { ...prev[snap.territory], ...(snap.state as object) },
    }));
    setActiveTerritory(snap.territory);
    setMode('instrument');
    setNotebookOpen(false);
  }, []);

  const deleteSnapshot = useCallback((id: string) => {
    setSnapshots((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const addObservation = useCallback((text: string, snapshotSummary: string) => {
    const obs: FieldObservation = {
      id: `obs-${Date.now()}`,
      timestamp: new Date().toLocaleString(),
      territory: activeTerritory,
      text: text.trim(),
      snapshotSummary,
      state: structuredClone(statesRef.current[activeTerritory]),
    };
    setObservations((prev) => [obs, ...prev].slice(0, 80));
  }, [activeTerritory]);

  const deleteObservation = useCallback((id: string) => {
    setObservations((prev) => prev.filter((o) => o.id !== id));
  }, []);

  const copyShareUrl = useCallback(async (): Promise<boolean> => {
    const osc = statesRef.current.oscillation;
    const params: Record<string, number | boolean | string> =
      activeTerritory === 'oscillation'
        ? { amp: osc.amp, freq: osc.freq, phase: osc.phaseDeg, offset: osc.offsetDeg, second: osc.secondEnabled }
        : {};
    const hash = encodeStateHash(activeTerritory, params);
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
    try {
      window.history.replaceState(null, '', hash);
      await navigator.clipboard.writeText(url);
      return true;
    } catch {
      return false;
    }
  }, [activeTerritory]);

  const updateManyWorlds = useCallback((patch: Partial<ManyWorldsState>) => {
    setManyWorlds((prev) => ({ ...prev, ...patch }));
  }, []);

  const updateEmbodied = useCallback((patch: Partial<EmbodiedState>) => {
    setEmbodied((prev) => ({ ...prev, ...patch }));
  }, []);

  const value: ConsilienceContextValue = {
    activeTerritory,
    mode,
    setMode,
    lens,
    setLens,
    disclosure,
    setDisclosure,
    states,
    updateTerritory,
    resetTerritory,
    transitionToTerritory,
    bridgeNotice,
    dismissBridgeNotice: () => setBridgeNotice(null),
    highlightedSymbol,
    setHighlightedSymbol,
    activeSymbolId,
    openSymbolInspector: setActiveSymbolId,
    equationFullscreen,
    setEquationFullscreen,
    manyWorlds,
    updateManyWorlds,
    embodied,
    updateEmbodied,
    comparisonA,
    pinComparisonA,
    clearComparisonA,
    audioEnabled,
    audioLevel,
    toggleAudio,
    activeLexiconTerm,
    openLexiconTerm: setActiveLexiconTerm,
    territoryDrawerOpen,
    setTerritoryDrawerOpen,
    notebookOpen,
    setNotebookOpen,
    dockOpen,
    setDockOpen,
    sandbox,
    setSandbox,
    snapshots,
    saveSnapshot,
    loadSnapshot,
    deleteSnapshot,
    observations,
    addObservation,
    deleteObservation,
    copyShareUrl,
  };

  return <ConsilienceContext.Provider value={value}>{children}</ConsilienceContext.Provider>;
};

export function useConsilience(): ConsilienceContextValue {
  const ctx = useContext(ConsilienceContext);
  if (!ctx) throw new Error('useConsilience must be used within ConsilienceProvider');
  return ctx;
}
