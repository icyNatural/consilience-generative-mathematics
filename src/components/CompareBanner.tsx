import React from 'react';
import { X, ArrowRight } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { TERRITORY_MAP } from '../data/territories';

export const StatusBanners: React.FC = () => {
  const { bridgeNotice, dismissBridgeNotice, comparisonA, clearComparisonA, activeTerritory } = useConsilience();

  return (
    <>
      {bridgeNotice && bridgeNotice.to === activeTerritory && (
        <div className="bridge-banner">
          <span>
            <strong className="mono" style={{ fontSize: 10.5, color: 'var(--c-sine)', marginRight: 6 }}>
              {TERRITORY_MAP[bridgeNotice.from].title} <ArrowRight size={10} style={{ verticalAlign: '-1px' }} /> {TERRITORY_MAP[bridgeNotice.to].title}
            </strong>
            {bridgeNotice.message}
          </span>
          <button onClick={dismissBridgeNotice} style={{ padding: '2px 6px' }} aria-label="Dismiss bridge notice">
            <X size={12} />
          </button>
        </div>
      )}

      {comparisonA && comparisonA.territory === activeTerritory && (
        <div className="compare-banner">
          <span>
            <strong className="mono" style={{ fontSize: 10.5, color: 'var(--c-phase)', marginRight: 6 }}>
              REF A PINNED
            </strong>
            Comparing live state against dashed ghost ({comparisonA.label}).
          </span>
          <button onClick={clearComparisonA} style={{ padding: '2px 8px', fontSize: 11 }}>
            Clear A
          </button>
        </div>
      )}
    </>
  );
};

export const DockSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  color?: string;
  unit?: string;
  format?: (n: number) => string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step, color = 'var(--c-sine)', unit = '', format, onChange }) => (
  <div className="control-row">
    <div className="control-meta">
      <span>
        <span className="control-dot" style={{ background: color }} />
        {label}
      </span>
      <span className="control-value">
        {format ? format(value) : value.toFixed(step < 0.1 ? 2 : step < 1 ? 1 : 0)}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      style={{ '--slider-color': color } as React.CSSProperties}
      onChange={(e) => onChange(Number(e.target.value))}
      aria-label={label}
    />
  </div>
);

const UNIVERSAL_PROMPTS = [
  'What happens if you double this?',
  'What remains unchanged?',
  'Can you reverse the transformation?',
  'Where have you experienced this before?',
  'Can you generate the same behavior using something completely different?',
  'What would happen if this constant became a variable?',
];

export const InquirySection: React.FC<{
  territoryId: keyof typeof TERRITORY_MAP;
  liveNote?: string;
}> = ({ territoryId, liveNote }) => {
  const { openLexiconTerm, addObservation, transitionToTerritory } = useConsilience();
  const [idx, setIdx] = React.useState(0);
  const [savedFlag, setSavedFlag] = React.useState(false);
  const terr = TERRITORY_MAP[territoryId];
  const prompt = terr.inquiries[idx % terr.inquiries.length];
  const universal = UNIVERSAL_PROMPTS[idx % UNIVERSAL_PROMPTS.length];

  React.useEffect(() => {
    setIdx(0);
    setSavedFlag(false);
  }, [territoryId]);

  return (
    <>
      <div className="dock-section">
        <div className="dock-heading">
          <span>Generative Discovery ({(idx % terr.inquiries.length) + 1}/{terr.inquiries.length})</span>
          <button
            onClick={() => {
              setIdx((i) => (i + 1) % terr.inquiries.length);
              setSavedFlag(false);
            }}
            style={{ padding: '2px 7px', fontSize: 10 }}
          >
            Next →
          </button>
        </div>
        <div className="inquiry-card">
          <div className="inquiry-axis">{prompt.axis}</div>
          <p className="inquiry-prompt">{prompt.prompt}</p>
          <p style={{ margin: '0 0 6px', fontSize: 11.5, color: 'var(--c-sine)', fontStyle: 'italic' }}>
            “{universal}”
          </p>
          {liveNote && <p className="inquiry-live">{liveNote}</p>}
          <div style={{ display: 'flex', gap: 5, marginTop: 8, flexWrap: 'wrap' }}>
            <button
              style={{ padding: '3px 7px', fontSize: 10 }}
              onClick={() => {
                addObservation(`${prompt.prompt} — ${universal}`, liveNote ?? terr.title);
                setSavedFlag(true);
              }}
            >
              {savedFlag ? 'Saved ✓' : 'Save Discovery'}
            </button>
            {terr.transitions[0] && (
              <button
                style={{ padding: '3px 7px', fontSize: 10 }}
                onClick={() => transitionToTerritory(terr.transitions[0].to, `Branched discovery from ${terr.title}.`)}
              >
                Branch → {terr.transitions[0].label}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="dock-section">
        <div className="dock-heading">
          <span>Vocabulary</span>
        </div>
        <div className="vocab-chips">
          {terr.vocab.map((term) => (
            <button key={term} className="vocab-chip" onClick={() => openLexiconTerm(term)}>
              {term}
            </button>
          ))}
        </div>
      </div>
    </>
  );
};
