import React, { useState } from 'react';
import { X, Camera, Download, Link2, Trash2, Save, FileText } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { TERRITORY_MAP } from '../data/territories';
import { downloadTextFile, exportCanvasPng, formatObservationsMarkdown } from '../engine/persistence';

export const FieldNotebookModal: React.FC = () => {
  const {
    notebookOpen,
    setNotebookOpen,
    activeTerritory,
    states,
    snapshots,
    saveSnapshot,
    loadSnapshot,
    deleteSnapshot,
    observations,
    addObservation,
    deleteObservation,
    copyShareUrl,
  } = useConsilience();

  const [noteText, setNoteText] = useState('');
  const [snapName, setSnapName] = useState('');
  const [copied, setCopied] = useState(false);

  if (!notebookOpen) return null;

  const terr = TERRITORY_MAP[activeTerritory];
  const currentSummary = JSON.stringify(states[activeTerritory]).slice(0, 140);

  const handleAddNote = () => {
    if (!noteText.trim()) return;
    addObservation(noteText, `${terr.title}: ${currentSummary}`);
    setNoteText('');
  };

  const handleSaveSnap = () => {
    saveSnapshot(snapName);
    setSnapName('');
  };

  const handleCopy = async () => {
    const ok = await copyShareUrl();
    setCopied(ok);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="drawer-backdrop" onClick={() => setNotebookOpen(false)}>
      <div className="drawer-panel" style={{ width: 'min(760px, 95vw)' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Field Monograph Notebook">
        <div className="drawer-header">
          <div>
            <h2>Field Monograph</h2>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              Record observations, pin snapshots, and export your experiments. Stored locally in your browser.
            </div>
          </div>
          <button onClick={() => setNotebookOpen(false)} aria-label="Close notebook">
            <X size={15} />
          </button>
        </div>

        <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Quick Export Actions */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button onClick={handleCopy}>
              <Link2 size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              {copied ? 'Link Copied!' : 'Copy Setup URL'}
            </button>
            <button onClick={() => exportCanvasPng('.canvas-frame canvas', `consilience-${activeTerritory}.png`)}>
              <Camera size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Export Canvas PNG
            </button>
            <button onClick={() => downloadTextFile('consilience-observations.md', formatObservationsMarkdown(observations), 'text/markdown')}>
              <FileText size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Export Markdown
            </button>
            <button
              onClick={() =>
                downloadTextFile(
                  'consilience-workspace.json',
                  JSON.stringify({ activeTerritory, states, snapshots, observations }, null, 2),
                  'application/json'
                )
              }
            >
              <Download size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Export JSON
            </button>
          </div>

          {/* Observation Entry */}
          <div style={{ background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: 10, padding: 12 }}>
            <div className="mono" style={{ fontSize: 10, color: 'var(--c-sine)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>
              New observation · {terr.title}
            </div>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="What changed? What stayed invariant? What did you predict?"
              style={{
                width: '100%',
                minHeight: 74,
                resize: 'vertical',
                background: 'var(--surface)',
                border: '1px solid var(--line-strong)',
                borderRadius: 6,
                padding: 10,
                fontSize: 13,
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
              <button className="btn-primary" onClick={handleAddNote}>
                Record Observation
              </button>
            </div>
          </div>

          {/* Save Snapshot */}
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              value={snapName}
              onChange={(e) => setSnapName(e.target.value)}
              placeholder={`Name snapshot (e.g. "${terr.title} discovery")`}
              style={{
                flex: 1,
                background: 'var(--bg)',
                border: '1px solid var(--line-strong)',
                borderRadius: 6,
                padding: '6px 10px',
                fontSize: 12.5,
              }}
            />
            <button onClick={handleSaveSnap}>
              <Save size={12} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Save Snapshot
            </button>
          </div>

          {/* Saved Snapshots */}
          {snapshots.length > 0 && (
            <div>
              <div className="mono" style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>
                Saved Snapshots ({snapshots.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {snapshots.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      background: 'var(--bg)',
                      border: '1px solid var(--line)',
                      borderRadius: 6,
                      padding: '7px 10px',
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: 12.5 }}>{s.name}</strong>
                      <div className="mono" style={{ fontSize: 10, color: 'var(--dim)' }}>
                        {s.territory} · {s.timestamp}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => loadSnapshot(s)}>Restore</button>
                      <button onClick={() => deleteSnapshot(s.id)} aria-label="Delete snapshot">
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Observation List */}
          <div>
            <div className="mono" style={{ fontSize: 10, color: 'var(--muted)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>
              Recorded Observations ({observations.length})
            </div>
            {observations.length === 0 ? (
              <div style={{ fontSize: 12.5, color: 'var(--dim)', padding: '10px 0' }}>
                No observations recorded yet. Manipulate a phenomenon and capture what stays invariant.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {observations.map((o) => (
                  <div
                    key={o.id}
                    style={{
                      background: 'var(--bg)',
                      border: '1px solid var(--line)',
                      borderLeft: '2px solid var(--c-sine)',
                      borderRadius: 6,
                      padding: '9px 11px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span className="mono" style={{ fontSize: 10, color: 'var(--c-phase)' }}>
                        {o.territory} · {o.timestamp}
                      </span>
                      <button onClick={() => deleteObservation(o.id)} style={{ padding: '2px 5px' }} aria-label="Delete observation">
                        <Trash2 size={11} />
                      </button>
                    </div>
                    <p style={{ margin: 0, fontSize: 13, color: 'var(--ink)', whiteSpace: 'pre-wrap' }}>{o.text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
