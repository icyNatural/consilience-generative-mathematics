import React from 'react';
import { BookMarked, Compass, GitCompare, Volume2, VolumeX, PanelRightClose, PanelRightOpen } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { TERRITORY_MAP } from '../data/territories';
import type { AppMode, DisclosureLevel } from '../engine/types';

const DISCLOSURE_OPTIONS: Array<{ id: DisclosureLevel; label: string }> = [
  { id: 'phenomenon', label: 'Phenomenon' },
  { id: 'geometry', label: 'Geometry' },
  { id: 'notation', label: 'Notation' },
  { id: 'derivation', label: 'Derivation' },
];

const MODE_OPTIONS: Array<{ id: AppMode; label: string }> = [
  { id: 'instrument', label: 'Instrument' },
  { id: 'atlas', label: 'Atlas' },
  { id: 'lexicon', label: 'Lexicon' },
  { id: 'sandbox', label: 'Sandbox' },
];

export const TopBar: React.FC = () => {
  const {
    activeTerritory,
    mode,
    setMode,
    disclosure,
    setDisclosure,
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
          title="Explore all 12 interconnected mathematical territories"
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
          <div className="segmented disclosure" role="group" aria-label="Progressive disclosure level">
            {DISCLOSURE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                className={disclosure === opt.id ? 'is-active' : ''}
                onClick={() => setDisclosure(opt.id)}
                aria-pressed={disclosure === opt.id}
              >
                {opt.label}
              </button>
            ))}
          </div>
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
            {comparisonA?.territory === activeTerritory ? 'A Pinned' : 'Compare A/B'}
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
          <BookMarked size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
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
