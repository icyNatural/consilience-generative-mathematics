import React, { useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import { clamp, degToRad, fmt, resonanceAmplitude, TAU } from '../engine/mathKernel';
import { drawCurve, drawHandle, getPointerPos, PALETTE, syncCanvasSize } from '../engine/viewport2d';
import { audioEngine } from '../engine/audioEngine';
import { InteractiveEquation } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';

export const InteractionInstrument: React.FC = () => {
  const { states, updateTerritory, resetTerritory, disclosure, audioEnabled, dockOpen } = useConsilience();
  const s = states.interaction;
  const fieldRef = useRef<HTMLCanvasElement | null>(null);
  const resRef = useRef<HTMLCanvasElement | null>(null);
  const phaseRef = useRef(0);
  const dragSrc = useRef<'s1' | 's2' | null>(null);
  const imgDataCanvas = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!audioEnabled) return;
    audioEngine.updateDualTone({ freq1: 110 * (s.freq1 / 2), freq2: 110 * (s.freq2 / 2), gain: 0.22 });
  }, [audioEnabled, s.freq1, s.freq2]);

  // 2D spatial interference field rendered on compact offscreen buffer for smooth 60fps
  useEffect(() => {
    if (s.mode !== 'field') return;
    if (!imgDataCanvas.current) {
      imgDataCanvas.current = document.createElement('canvas');
      imgDataCanvas.current.width = 160;
      imgDataCanvas.current.height = 120;
    }
    let raf = 0;
    let last = performance.now();

    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (s.running) phaseRef.current += dt * 4.2;

      const canvas = fieldRef.current;
      const off = imgDataCanvas.current;
      if (canvas && off) {
        const ctx = canvas.getContext('2d');
        const oCtx = off.getContext('2d');
        if (ctx && oCtx) {
          const { width: w, height: h } = syncCanvasSize(canvas);
          const ow = off.width;
          const oh = off.height;
          const img = oCtx.createImageData(ow, oh);
          const d = img.data;
          const k1 = s.freq1 * TAU * 0.9;
          const k2 = s.freq2 * TAU * 0.9;
          const dphi = degToRad(s.phaseShiftDeg);
          const ph = phaseRef.current;

          for (let py = 0; py < oh; py++) {
            const wy = (0.5 - py / oh) * 2;
            for (let px = 0; px < ow; px++) {
              const wx = (px / ow - 0.5) * 2.6;
              const r1 = Math.hypot(wx - s.src1X, wy - s.src1Y);
              const r2 = Math.hypot(wx - s.src2X, wy - s.src2Y);
              const v = 0.5 * (Math.sin(k1 * r1 - ph) + Math.sin(k2 * r2 - ph + dphi));
              const idx = (py * ow + px) * 4;
              if (v >= 0) {
                d[idx] = Math.round(14 + v * 96);
                d[idx + 1] = Math.round(28 + v * 203);
                d[idx + 2] = Math.round(32 + v * 168);
              } else {
                const av = -v;
                d[idx] = Math.round(12 + av * 110);
                d[idx + 1] = Math.round(22 + av * 88);
                d[idx + 2] = Math.round(34 + av * 185);
              }
              d[idx + 3] = 255;
            }
          }
          oCtx.putImageData(img, 0, 0);
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(off, 0, 0, w, h);

          // Draw draggable source handles
          const toS = (wx: number, wy: number) => ({
            x: (wx / 2.6 + 0.5) * w,
            y: (0.5 - wy / 2) * h,
          });
          const p1 = toS(s.src1X, s.src1Y);
          const p2 = toS(s.src2X, s.src2Y);
          drawHandle(ctx, p1.x, p1.y, PALETTE.sine, 7, true, 'S₁');
          drawHandle(ctx, p2.x, p2.y, PALETTE.second, 7, true, 'S₂');
        }
      }

      if (s.running) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [s]);

  // Resonance curve view
  useEffect(() => {
    if (s.mode !== 'resonance') return;
    const canvas = resRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = syncCanvasSize(canvas);
    ctx.clearRect(0, 0, w, h);
    const padL = 44;
    const padB = 34;
    const pw = w - padL - 24;
    const ph = h - padB - 28;
    const maxR = 2.4;
    const maxA = 6.0;

    // Grid
    ctx.strokeStyle = 'rgba(141,163,160,0.16)';
    ctx.strokeRect(padL, 20, pw, ph);

    const pts = [];
    for (let i = 0; i <= 180; i++) {
      const r = (i / 180) * maxR;
      const amp = Math.min(maxA, resonanceAmplitude(1.0, r, s.dampingZeta));
      pts.push({
        x: padL + (r / maxR) * pw,
        y: h - padB - (amp / maxA) * ph,
      });
    }
    drawCurve(ctx, pts, PALETTE.sine, 2.5, [], true);

    // ω₀ resonance marker
    const resX = padL + (1 / maxR) * pw;
    drawCurve(ctx, [{ x: resX, y: 20 }, { x: resX, y: h - padB }], 'rgba(245,194,123,0.45)', 1.2, [4, 4]);

    // Current drive frequency marker
    const curAmp = Math.min(maxA, resonanceAmplitude(1.0, s.driveFreq, s.dampingZeta));
    const cx = padL + (s.driveFreq / maxR) * pw;
    const cy = h - padB - (curAmp / maxA) * ph;
    drawHandle(ctx, cx, cy, PALETTE.phase, 6.5, true, `A = ${fmt(curAmp, 2)}`);

    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Drive Ratio ω_d / ω₀', w / 2 - 50, h - 10);
    ctx.fillStyle = PALETTE.phase;
    ctx.fillText('Natural Peak ω_d = ω₀', resX + 6, 36);
  }, [s]);

  const toWorld = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const p = getPointerPos(e.currentTarget, e.nativeEvent);
    return {
      wx: clamp((p.x / rect.width - 0.5) * 2.6, -1.15, 1.15),
      wy: clamp((0.5 - p.y / rect.height) * 2, -0.85, 0.85),
    };
  };

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <div className="stage-subbar">
          <div className="stage-title-row">
            <h1 className="stage-title">Interaction</h1>
            <span className="stage-subtitle">2D spatial wave superposition & driven resonance</span>
          </div>
          <div className="segmented">
            <button className={s.mode === 'field' ? 'is-active' : ''} onClick={() => updateTerritory('interaction', { mode: 'field' })}>2D Interference Field</button>
            <button className={s.mode === 'resonance' ? 'is-active' : ''} onClick={() => updateTerritory('interaction', { mode: 'resonance' })}>Resonance Peak</button>
          </div>
        </div>

        <div className="canvas-region">
          <div className="canvas-frame">
            <span className="canvas-badge">
              {s.mode === 'field' ? 'ψ(x,y,t) = sin(kr₁ − ω₁t) + sin(kr₂ − ω₂t + Δφ)' : 'Driven Damped Amplitude A(ω_d / ω₀)'}
            </span>
            {s.mode === 'field' ? (
              <canvas
                ref={fieldRef}
                onPointerDown={(e) => {
                  const { wx, wy } = toWorld(e);
                  const d1 = Math.hypot(wx - s.src1X, wy - s.src1Y);
                  const d2 = Math.hypot(wx - s.src2X, wy - s.src2Y);
                  dragSrc.current = d1 <= d2 ? 's1' : 's2';
                  e.currentTarget.setPointerCapture(e.pointerId);
                  if (dragSrc.current === 's1') updateTerritory('interaction', { src1X: wx, src1Y: wy });
                  else updateTerritory('interaction', { src2X: wx, src2Y: wy });
                }}
                onPointerMove={(e) => {
                  if (!dragSrc.current) return;
                  const { wx, wy } = toWorld(e);
                  if (dragSrc.current === 's1') updateTerritory('interaction', { src1X: wx, src1Y: wy });
                  else updateTerritory('interaction', { src2X: wx, src2Y: wy });
                }}
                onPointerUp={() => (dragSrc.current = null)}
                aria-label="Interactive 2D two-source wave interference field"
              />
            ) : (
              <canvas ref={resRef} aria-label="Resonance amplitude curve" />
            )}
            <span className="canvas-hint">
              {s.mode === 'field' ? 'Drag S₁ or S₂ emitters directly to pivot nodal hyperbolas' : 'Lower damping ζ to sharpen the resonance peak at ω_d = ω₀'}
            </span>
          </div>
        </div>

        <InteractiveEquation
          tokens={[
            { text: 'ψ = sin(k₁r₁) + sin(k₂r₂ + Δφ)', color: 'var(--c-sine)' },
            { text: ' | ' },
            { text: `Δφ = ${Math.round(s.phaseShiftDeg)}°`, symbol: 'dphi', color: 'var(--c-second)' },
            { text: ' | ' },
            { text: `f_beat = ${fmt(Math.abs(s.freq2 - s.freq1), 2)}`, color: 'var(--c-phase)' },
          ]}
        />
        <TransitionRail territoryId="interaction" />
      </div>

      {dockOpen && (
        <aside className="dock">
          <div className="dock-section">
            <div className="dock-heading"><span>Transport</span></div>
            <div className="transport-row">
              <button className="btn-primary" onClick={() => updateTerritory('interaction', { running: !s.running })}>
                {s.running ? <Pause size={12} /> : <Play size={12} />} {s.running ? 'Pause' : 'Play'}
              </button>
              <button onClick={() => resetTerritory('interaction')}><RotateCcw size={12} /> Reset</button>
            </div>
          </div>
          <div className="dock-section">
            <div className="dock-heading"><span>{s.mode === 'field' ? 'Emitter Parameters' : 'Resonance Parameters'}</span></div>
            {s.mode === 'field' ? (
              <>
                <DockSlider label="Frequency f₁" value={s.freq1} min={1.2} max={6} step={0.1} color="var(--c-sine)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('interaction', { freq1: v })} />
                <DockSlider label="Frequency f₂" value={s.freq2} min={1.2} max={6} step={0.1} color="var(--c-second)" format={(v) => v.toFixed(1)} onChange={(v) => updateTerritory('interaction', { freq2: v })} />
                <DockSlider label="Phase offset Δφ" value={s.phaseShiftDeg} min={0} max={360} step={1} unit="°" color="var(--c-phase)" onChange={(v) => updateTerritory('interaction', { phaseShiftDeg: v })} />
                <div className="toggle-pills">
                  {[0, 90, 180].map((deg) => (
                    <button key={deg} onClick={() => updateTerritory('interaction', { phaseShiftDeg: deg })}>{deg}°</button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <DockSlider label="Damping ζ" value={s.dampingZeta} min={0.05} max={1.0} step={0.01} color="var(--c-second)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('interaction', { dampingZeta: v })} />
                <DockSlider label="Drive Ratio ω_d/ω₀" value={s.driveFreq} min={0.1} max={2.3} step={0.02} color="var(--c-phase)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('interaction', { driveFreq: v })} />
              </>
            )}
          </div>
          <div className="dock-section">
            <div className="dock-heading"><span>Telemetry</span></div>
            <div className="telemetry-grid">
              <div className="telemetry-cell"><span className="t-label">Separation |S₁−S₂|</span><span className="t-value">{fmt(Math.hypot(s.src2X - s.src1X, s.src2Y - s.src1Y), 2)}</span></div>
              <div className="telemetry-cell"><span className="t-label">Peak Gain A(ω_d)</span><span className="t-value">{fmt(resonanceAmplitude(1, s.driveFreq, s.dampingZeta), 2)}×</span></div>
            </div>
          </div>
          {disclosure === 'derivation' && (
            <div className="dock-section"><div className="dock-heading"><span>Derivation</span></div><div className="derivation-box">{TERRITORY_MAP.interaction.derivation}</div></div>
          )}
          <InquirySection territoryId="interaction" />
        </aside>
      )}
    </>
  );
};
