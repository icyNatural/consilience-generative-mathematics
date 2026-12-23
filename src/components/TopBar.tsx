import React from 'react';
import { BookMarked, Compass, GitCompare, Volume2, VolumeX, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { TERRITORY_MAP } from '../data/territories';
import type { AppMode, ComprehensionLens } from '../engine/types';

const LENS_OPTIONS: Array<{ id: ComprehensionLens; label: string }> = [
  { id: 'play', label: 'Play' },
  { id: 'intuitive', label: 'Intuitive' },
  { id: 'visual', label: 'Visual' },
  { id: 'numerical', label: 'Numerical' },
  { id: 'symbolic', label: 'Symbolic' },
  { id: 'analytical', label: 'Analytical' },
  { id: 'research', label: 'Research' },
];

const MODE_OPTIONS: Array<{ id: AppMode; label: string }> = [
  { id: 'instrument', label: 'Instrument' },
  { id: 'many-worlds', label: 'Many Worlds' },
  { id: 'embodied', label: 'Embodied' },
  { id: 'atlas', label: 'Atlas' },
  { id: 'lexicon', label: 'Lexicon' },
  { id: 'sandbox', label: 'Sandbox' },
];

export const TopBar: React.FC = () => {
  const {
    activeTerritory,
    mode,
    setMode,
    lens,
    setLens,
    setTerritoryDrawerOpen,
    comparisonA,
    pinComparisonA,
    clearComparisonA,
    audioEnabled,
    audioLevel,
    toggleAudio,
    setNotebookOpen,
    observations,
    dockOpen,
    setDockOpen,
  } = useConsilience();

  const territory = TERRITORY_MAP[activeTerritory];

  return (
    <header className="topbar">
      <div className="topbar-group">
        <button className="brand" onClick={() => setMode('instrument')} title="CONSILIENCE — Generative Mathematics">
          <span className="brand-mark">◎</span>
          <span className="brand-text">CONSILIENCE</span>
        </button>

        <button
          className="territory-pill"
          onClick={() => setTerritoryDrawerOpen(true)}
          title="Navigate territories, relationship families, physical worlds & vocabulary"
        >
          <Compass size={13} />
          <span className="idx">{territory.number}</span>
          <span>{territory.title}</span>
        </button>
      </div>

      <div className="topbar-group">
        <nav className="segmented" aria-label="Primary view mode">
          {MODE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              className={mode === opt.id ? 'is-active' : ''}
              onClick={() => setMode(opt.id)}
              aria-pressed={mode === opt.id}
            >
              {opt.label}
            </button>
          ))}
        </nav>

        {mode === 'instrument' && (
          <>
            <div className="segmented disclosure" role="group" aria-label="Universal comprehension lens">
              {LENS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  className={lens === opt.id ? 'is-active' : ''}
                  onClick={() => setLens(opt.id)}
                  aria-pressed={lens === opt.id}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <select
              className="lens-mobile-select"
              value={lens}
              onChange={(e) => setLens(e.target.value as ComprehensionLens)}
              aria-label="Comprehension lens"
            >
              {LENS_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  Lens: {opt.label}
                </option>
              ))}
            </select>
          </>
        )}
      </div>

      <div className="topbar-group">
        {mode === 'instrument' && (
          <button
            className={comparisonA?.territory === activeTerritory ? 'is-active' : ''}
            onClick={() => (comparisonA?.territory === activeTerritory ? clearComparisonA() : pinComparisonA())}
            title="Pin current state as Reference A for live overlay comparison"
          >
            <GitCompare size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            {comparisonA?.territory === activeTerritory ? 'A Pinned' : 'A/B'}
          </button>
        )}

        <button
          className={`audio-btn ${audioEnabled ? 'is-active' : ''}`}
          onClick={toggleAudio}
          aria-pressed={audioEnabled}
          title="Toggle peak-limited audible synthesis"
        >
          {audioEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
          <span className="audio-meter" aria-hidden="true">
            <span className="audio-meter-fill" style={{ width: `${Math.round(audioLevel * 100)}%` }} />
          </span>
        </button>

        <button onClick={() => setNotebookOpen(true)} title="Field Monograph Notebook & Export">
          <BookMarked size={13} style={{ verticalAlign: '-2px', marginRight: observations.length > 0 ? 4 : 0 }} />
          {observations.length > 0 ? observations.length : ''}
        </button>

        {mode === 'instrument' && (
          <button
            onClick={() => setDockOpen(!dockOpen)}
            title={dockOpen ? 'Collapse control dock' : 'Open control dock'}
            aria-label="Toggle control dock"
          >
            {dockOpen ? <PanelRightClose size={13} /> : <PanelRightOpen size={13} />}
          </button>
        )}
      </div>
    </header>
  );
};
