import React, { useEffect, useRef } from 'react';
import { Play, Pause, Plus, Trash2 } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { degToRad, TAU } from '../engine/mathKernel';
import { drawCurve, drawHandle, PALETTE, syncCanvasSize } from '../engine/viewport2d';
import { audioEngine } from '../engine/audioEngine';
import { DockSlider } from '../components/CompareBanner';
import type { SandboxOscillator } from '../engine/types';

const LAYER_COLORS = ['#6ee7c8', '#7db2ff', '#f5c27b', '#e695c6', '#fff3d6', '#a8e07c', '#c59cf5', '#f08282'];

const PRESETS: Record<string, SandboxOscillator[]> = {
  'Harmonic Spirograph': [
    { id: 's1', enabled: true, amp: 1.0, freq: 1, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#6ee7c8' },
    { id: 's2', enabled: true, amp: 0.42, freq: 3, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#7db2ff' },
    { id: 's3', enabled: true, amp: 0.24, freq: 5, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#f5c27b' },
  ],
  'Epicycle Square': [
    { id: 'sq1', enabled: true, amp: 1.0, freq: 1, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#6ee7c8' },
    { id: 'sq2', enabled: true, amp: 0.33, freq: 3, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#7db2ff' },
    { id: 'sq3', enabled: true, amp: 0.2, freq: 5, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#f5c27b' },
    { id: 'sq4', enabled: true, amp: 0.14, freq: 7, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#e695c6' },
  ],
  'Counter-Rotating Rose': [
    { id: 'r1', enabled: true, amp: 0.72, freq: 2, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#6ee7c8' },
    { id: 'r2', enabled: true, amp: 0.56, freq: -5, phaseDeg: 0, channel: 'epicycle', fmDepth: 0, fmTarget: null, color: '#e695c6' },
  ],
  'Lissajous Knot': [
    { id: 'l1', enabled: true, amp: 1.0, freq: 3, phaseDeg: 90, channel: 'x', fmDepth: 0, fmTarget: null, color: '#7db2ff' },
    { id: 'l2', enabled: true, amp: 1.0, freq: 4, phaseDeg: 0, channel: 'y', fmDepth: 0, fmTarget: null, color: '#6ee7c8' },
  ],
};

function evalStackAt(oscs: SandboxOscillator[], t: number): { x: number; y: number; chain: Array<{ x: number; y: number }> } {
  let x = 0;
  let y = 0;
  const chain: Array<{ x: number; y: number }> = [{ x: 0, y: 0 }];
  for (const o of oscs) {
    if (!o.enabled) continue;
    const th = TAU * o.freq * t + degToRad(o.phaseDeg);
    if (o.channel === 'x') {
      x += o.amp * Math.cos(th);
    } else if (o.channel === 'y') {
      y += o.amp * Math.sin(th);
    } else {
      x += o.amp * Math.cos(th);
      y += o.amp * Math.sin(th);
      chain.push({ x, y });
    }
  }
  return { x, y, chain };
}

export const SandboxView: React.FC = () => {
  const { sandbox, setSandbox, audioEnabled } = useConsilience();
  const xyRef = useRef<HTMLCanvasElement | null>(null);
  const waveRef = useRef<HTMLCanvasElement | null>(null);
  const specRef = useRef<HTMLCanvasElement | null>(null);
  const tRef = useRef(0);
  const trailRef = useRef<Array<{ x: number; y: number }>>([]);

  useEffect(() => {
    if (!audioEnabled) return;
    audioEngine.updateSandbox(
      sandbox.oscillators.map((o) => ({ amp: o.amp, freq: Math.abs(o.freq), phaseDeg: o.phaseDeg, enabled: o.enabled })),
      110
    );
  }, [audioEnabled, sandbox.oscillators]);

  useEffect(() => {
    trailRef.current = [];
  }, [sandbox.oscillators]);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (sandbox.running) tRef.current += dt * sandbox.speed;

      const t = tRef.current;
      const cur = evalStackAt(sandbox.oscillators, t);
      if (sandbox.running) {
        trailRef.current.push({ x: cur.x, y: cur.y });
        if (trailRef.current.length > sandbox.trailLength) trailRef.current.shift();
      }

      // 1. XY Parametric / Epicycle canvas
      const xyc = xyRef.current;
      if (xyc) {
        const ctx = xyc.getContext('2d');
        if (ctx) {
          const { width: w, height: h } = syncCanvasSize(xyc);
          ctx.clearRect(0, 0, w, h);
          const cx = w / 2;
          const cy = h / 2;
          const maxAmp = Math.max(1.2, sandbox.oscillators.filter((o) => o.enabled).reduce((acc, o) => acc + o.amp, 0));
          const scale = (Math.min(w, h) * 0.4) / maxAmp;

          // Draw epicycle arms
          if (cur.chain.length > 1) {
            for (let i = 0; i < cur.chain.length - 1; i++) {
              const a = cur.chain[i];
              const b = cur.chain[i + 1];
              const r = Math.hypot(b.x - a.x, b.y - a.y) * scale;
              ctx.strokeStyle = 'rgba(141,163,160,0.22)';
              ctx.beginPath();
              ctx.arc(cx + a.x * scale, cy - a.y * scale, r, 0, TAU);
              ctx.stroke();
              drawCurve(
                ctx,
                [
                  { x: cx + a.x * scale, y: cy - a.y * scale },
                  { x: cx + b.x * scale, y: cy - b.y * scale },
                ],
                'rgba(232,239,236,0.5)',
                1.3
              );
            }
          }

          // Full periodic preview trace
          const full = Array.from({ length: 280 }, (_, i) => {
            const p = evalStackAt(sandbox.oscillators, i / 280);
            return { x: cx + p.x * scale, y: cy - p.y * scale };
          });
          drawCurve(ctx, full, 'rgba(110,231,200,0.28)', 1.2);

          // Glowing live phosphor trail
          const tPts = trailRef.current.map((p) => ({ x: cx + p.x * scale, y: cy - p.y * scale }));
          drawCurve(ctx, tPts, PALETTE.sine, 2.2, [], true);
          drawHandle(ctx, cx + cur.x * scale, cy - cur.y * scale, PALETTE.result, 5.5, true);
        }
      }

      // 2. Waveform Y(t) & X(t)
      const wc = waveRef.current;
      if (wc) {
        const ctx = wc.getContext('2d');
        if (ctx) {
          const { width: w, height: h } = syncCanvasSize(wc);
          ctx.clearRect(0, 0, w, h);
          const maxAmp = Math.max(1.2, sandbox.oscillators.filter((o) => o.enabled).reduce((acc, o) => acc + o.amp, 0));
          const yScale = (h * 0.36) / maxAmp;
          const xPts = [];
          const yPts = [];
          for (let i = 0; i <= 200; i++) {
            const u = i / 200;
            const p = evalStackAt(sandbox.oscillators, u);
            xPts.push({ x: 16 + u * (w - 32), y: h / 2 - p.x * yScale });
            yPts.push({ x: 16 + u * (w - 32), y: h / 2 - p.y * yScale });
          }
          drawCurve(ctx, xPts, 'rgba(125,178,255,0.55)', 1.4);
          drawCurve(ctx, yPts, PALETTE.sine, 2.2);
          const headX = 16 + (t % 1) * (w - 32);
          drawCurve(ctx, [{ x: headX, y: 12 }, { x: headX, y: h - 12 }], 'rgba(245,194,123,0.45)', 1, [3, 3]);
        }
      }

      // 3. Harmonic Spectrum Bars
      const sc = specRef.current;
      if (sc) {
        const ctx = sc.getContext('2d');
        if (ctx) {
          const { width: w, height: h } = syncCanvasSize(sc);
          ctx.clearRect(0, 0, w, h);
          const active = sandbox.oscillators.filter((o) => o.enabled);
          const barW = Math.min(48, (w - 40) / Math.max(1, active.length) - 10);
          active.forEach((o, i) => {
            const x = 24 + i * (barW + 12);
            const bh = Math.min(h - 38, o.amp * (h * 0.62));
            ctx.fillStyle = o.color;
            ctx.fillRect(x, h - 22 - bh, barW, bh);
            ctx.font = '10px "JetBrains Mono", monospace';
            ctx.fillStyle = PALETTE.ink;
            ctx.textAlign = 'center';
            ctx.fillText(`${o.freq}×`, x + barW / 2, h - 7);
          });
          ctx.textAlign = 'left';
        }
      }

      if (sandbox.running) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [sandbox]);

  const addOsc = () => {
    if (sandbox.oscillators.length >= 8) return;
    const idx = sandbox.oscillators.length;
    setSandbox((prev) => ({
      ...prev,
      oscillators: [
        ...prev.oscillators,
        {
          id: `o-${Date.now()}`,
          enabled: true,
          amp: 0.35,
          freq: idx + 1,
          phaseDeg: 0,
          channel: 'epicycle',
          fmDepth: 0,
          fmTarget: null,
          color: LAYER_COLORS[idx % LAYER_COLORS.length],
        },
      ],
    }));
  };

  return (
    <div className="full-view">
      <div className="view-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h1 className="serif" style={{ margin: 0, fontSize: 21, fontWeight: 400 }}>Creative Sandbox</h1>
          <div className="toggle-pills">
            {Object.keys(PRESETS).map((name) => (
              <button
                key={name}
                className={sandbox.presetName === name ? 'is-active' : ''}
                onClick={() => setSandbox((prev) => ({ ...prev, presetName: name, oscillators: PRESETS[name] }))}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
        <button className="btn-primary" onClick={() => setSandbox((prev) => ({ ...prev, running: !prev.running }))}>
          {sandbox.running ? <Pause size={12} /> : <Play size={12} />} {sandbox.running ? 'Pause' : 'Play'}
        </button>
      </div>

      <div className="sandbox-layout">
        <div className="sandbox-stage">
          <div className="canvas-frame">
            <span className="canvas-badge">Parametric X-Y / Epicycle Trace</span>
            <canvas ref={xyRef} aria-label="Sandbox parametric trace" />
          </div>
          <div className="canvas-frame">
            <span className="canvas-badge">Synchronized Waveforms (Y mint · X blue)</span>
            <canvas ref={waveRef} aria-label="Sandbox waveforms" />
          </div>
          <div className="canvas-frame span-2">
            <span className="canvas-badge">Active Oscillator Spectrum</span>
            <canvas ref={specRef} aria-label="Sandbox harmonic spectrum" />
          </div>
        </div>

        <aside className="dock" style={{ width: '100%', minWidth: 0 }}>
          <div className="dock-section">
            <div className="dock-heading">
              <span>Oscillator Stack ({sandbox.oscillators.length}/8)</span>
              <button onClick={addOsc} disabled={sandbox.oscillators.length >= 8} style={{ padding: '2px 7px', fontSize: 10.5 }}>
                <Plus size={11} style={{ verticalAlign: '-1px' }} /> Add
              </button>
            </div>
            <DockSlider label="Simulation Speed" value={sandbox.speed} min={0.05} max={1.0} step={0.05} color="var(--c-phase)" format={(v) => `${v.toFixed(2)}×`} onChange={(v) => setSandbox((p) => ({ ...p, speed: v }))} />

            <div style={{ marginTop: 12 }}>
              {sandbox.oscillators.map((o, i) => (
                <div key={o.id} className="osc-layer-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={o.enabled}
                        onChange={(e) =>
                          setSandbox((p) => ({
                            ...p,
                            oscillators: p.oscillators.map((it) => (it.id === o.id ? { ...it, enabled: e.target.checked } : it)),
                          }))
                        }
                      />
                      <span className="control-dot" style={{ background: o.color, marginRight: 0 }} />
                      Osc {i + 1}
                    </label>
                    <div style={{ display: 'flex', gap: 4 }}>
                      <select
                        value={o.channel}
                        onChange={(e) =>
                          setSandbox((p) => ({
                            ...p,
                            oscillators: p.oscillators.map((it) => (it.id === o.id ? { ...it, channel: e.target.value as SandboxOscillator['channel'] } : it)),
                          }))
                        }
                        style={{ background: 'var(--surface)', border: '1px solid var(--line)', borderRadius: 4, fontSize: 10.5, padding: '2px 4px' }}
                      >
                        <option value="epicycle">Epicycle</option>
                        <option value="x">X only</option>
                        <option value="y">Y only</option>
                      </select>
                      <button
                        onClick={() => setSandbox((p) => ({ ...p, oscillators: p.oscillators.filter((it) => it.id !== o.id) }))}
                        style={{ padding: '2px 5px' }}
                        aria-label="Remove oscillator"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                  <DockSlider
                    label="Amp"
                    value={o.amp}
                    min={0}
                    max={1.5}
                    step={0.02}
                    color={o.color}
                    format={(v) => v.toFixed(2)}
                    onChange={(v) =>
                      setSandbox((p) => ({
                        ...p,
                        oscillators: p.oscillators.map((it) => (it.id === o.id ? { ...it, amp: v } : it)),
                      }))
                    }
                  />
                  <DockSlider
                    label="Freq"
                    value={o.freq}
                    min={-8}
                    max={8}
                    step={1}
                    color={o.color}
                    format={(v) => `${v}×`}
                    onChange={(v) =>
                      setSandbox((p) => ({
                        ...p,
                        oscillators: p.oscillators.map((it) => (it.id === o.id ? { ...it, freq: v } : it)),
                      }))
                    }
                  />
                  <DockSlider
                    label="Phase"
                    value={o.phaseDeg}
                    min={0}
                    max={360}
                    step={5}
                    unit="°"
                    color={o.color}
                    onChange={(v) =>
                      setSandbox((p) => ({
                        ...p,
                        oscillators: p.oscillators.map((it) => (it.id === o.id ? { ...it, phaseDeg: v } : it)),
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
