import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { useConsilience } from '../store/ConsilienceContext';
import {
  clamp,
  degToRad,
  evalHarmonicSystem,
  fmt,
  fourierEpicycles,
  fourierPreset,
  fourierSum,
  radToDeg,
  TAU,
  wrapDeg360,
} from '../engine/mathKernel';
import {
  drawArrow,
  drawCurve,
  drawGrid,
  drawHandle,
  drawPillLabel,
  getPointerPos,
  HandleRegistry,
  PALETTE,
  syncCanvasSize,
  WorldTransform,
} from '../engine/viewport2d';
import { CANONICAL_CAMERAS, project3D } from '../engine/projection3d';
import { audioEngine } from '../engine/audioEngine';
import { InteractiveEquation, type EquationToken } from '../components/InteractiveEquation';
import { DockSlider, InquirySection, StatusBanners } from '../components/CompareBanner';
import { LensContextBar } from '../components/LensContextBar';
import { TransitionRail } from '../components/TransitionRail';
import { TERRITORY_MAP } from '../data/territories';
import type { OscillationState } from '../engine/types';

export const OscillationInstrument: React.FC = () => {
  const {
    states,
    updateTerritory,
    resetTerritory,
    disclosure,
    highlightedSymbol,
    comparisonA,
    audioEnabled,
    dockOpen,
  } = useConsilience();

  const s = states.oscillation;
  const refA = comparisonA?.territory === 'oscillation' ? (comparisonA.state as OscillationState) : null;

  const circleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const helixCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const circleHandles = useRef(new HandleRegistry());
  const waveHandles = useRef(new HandleRegistry());
  const dragRef = useRef<{ target: 'circle' | 'wave' | 'helix'; id: string; lastX: number; lastY: number } | null>(null);

  const stateRef = useRef(s);
  stateRef.current = s;
  const highlightRef = useRef(highlightedSymbol);
  highlightRef.current = highlightedSymbol;
  const disclosureRef = useRef(disclosure);
  disclosureRef.current = disclosure;
  const refARef = useRef(refA);
  refARef.current = refA;

  // Smooth camera animation target for 3D helix
  const camTargetRef = useRef<{ yaw: number; pitch: number } | null>(null);
  const [hoverHandle, setHoverHandle] = useState<string | null>(null);

  // Sync audio continuously when enabled
  useEffect(() => {
    if (!audioEnabled) return;
    audioEngine.updateOscillation({
      amp: s.amp,
      freq: s.freq,
      secondEnabled: s.secondEnabled,
      amp2: s.amp2,
      freqRatio2: s.freqRatio2,
      offsetDeg: s.offsetDeg,
      viewMode: s.viewMode,
      harmonics: s.harmonics,
    });
  }, [audioEnabled, s.amp, s.freq, s.secondEnabled, s.amp2, s.freqRatio2, s.offsetDeg, s.viewMode, s.harmonics]);

  // Animation loop
  useEffect(() => {
    if (!s.running) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const cur = stateRef.current;
      updateTerritory('oscillation', { time: (cur.time + dt * 0.45) % 1 });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [s.running, updateTerritory]);

  // Draw 2D Circle + Wave OR Fourier Epicycles
  useEffect(() => {
    if (s.viewMode === '3d-helix') return;
    const cCanvas = circleCanvasRef.current;
    const wCanvas = waveCanvasRef.current;
    if (!cCanvas || !wCanvas) return;
    const cCtx = cCanvas.getContext('2d');
    const wCtx = wCanvas.getContext('2d');
    if (!cCtx || !wCtx) return;

    const st = stateRef.current;
    const hl = highlightRef.current;
    const disc = disclosureRef.current;
    const ghostA = refARef.current;
    const showGeo = disc !== 'phenomenon';
    const showLabels = disc === 'notation' || disc === 'derivation';

    const evalS = evalHarmonicSystem(st, st.time);
    const cw = syncCanvasSize(cCanvas);
    const ww = syncCanvasSize(wCanvas);

    cCtx.clearRect(0, 0, cw.width, cw.height);
    wCtx.clearRect(0, 0, ww.width, ww.height);

    // ----- CIRCLE STAGE -----
    const cRadius = Math.min(cw.width, cw.height) * 0.34;
    const maxAmp = Math.max(2.0, st.secondEnabled ? st.amp + st.amp2 : st.amp, 2.0);
    const cScale = (cRadius * 1.15) / maxAmp;
    const cXf = new WorldTransform(cw.width / 2, cw.height / 2, cScale);
    drawGrid(cCtx, cw.width, cw.height, cXf, 0.5, showLabels);

    circleHandles.current.clear();

    // Ghost A circle
    if (ghostA) {
      cCtx.save();
      cCtx.strokeStyle = PALETTE.ghost;
      cCtx.setLineDash([4, 4]);
      cCtx.lineWidth = 1.2;
      cCtx.beginPath();
      cCtx.arc(cXf.cx, cXf.cy, ghostA.amp * cScale, 0, TAU);
      cCtx.stroke();
      cCtx.restore();
    }

    if (st.viewMode === 'fourier') {
      // Tip-to-tail rotating epicycles
      const chain = fourierEpicycles(st.harmonics, evalS.theta);
      let prev = cXf.toScreen(0, 0);
      chain.forEach((step, idx) => {
        const end = cXf.toScreen(step.re, step.im);
        const rPx = Math.abs(step.r) * cScale;
        cCtx.save();
        cCtx.strokeStyle = idx === 0 ? 'rgba(110,231,200,0.42)' : 'rgba(125,178,255,0.28)';
        cCtx.lineWidth = 1.1;
        cCtx.beginPath();
        cCtx.arc(prev.x, prev.y, rPx, 0, TAU);
        cCtx.stroke();
        cCtx.strokeStyle = idx % 2 === 0 ? PALETTE.sine : PALETTE.cosine;
        cCtx.lineWidth = idx === 0 ? 2 : 1.5;
        cCtx.beginPath();
        cCtx.moveTo(prev.x, prev.y);
        cCtx.lineTo(end.x, end.y);
        cCtx.stroke();
        cCtx.restore();
        prev = end;
      });
      drawHandle(cCtx, prev.x, prev.y, PALETTE.result, 6, true, showLabels ? `Σ ${fmt(fourierSum(st.harmonics, evalS.theta), 2)}` : undefined);
      circleHandles.current.add({ id: 'point', sx: prev.x, sy: prev.y, radius: 22, cursor: 'grab' });
    } else {
      // Primary circle
      cCtx.save();
      cCtx.strokeStyle = hl === 'A' ? PALETTE.scale : 'rgba(196, 210, 207, 0.35)';
      cCtx.lineWidth = hl === 'A' ? 2.5 : 1.4;
      if (hl === 'A') {
        cCtx.shadowColor = PALETTE.scale;
        cCtx.shadowBlur = 12;
      }
      cCtx.beginPath();
      cCtx.arc(cXf.cx, cXf.cy, st.amp * cScale, 0, TAU);
      cCtx.stroke();
      cCtx.restore();

      const pO = cXf.toScreen(0, 0);
      const pX = cXf.toScreen(evalS.x, 0);
      const pP = cXf.toScreen(evalS.x, evalS.y);
      const pY = cXf.toScreen(0, evalS.y);

      // Right triangle fill & angle arc
      if (showGeo && st.showTriangle) {
        cCtx.save();
        cCtx.fillStyle = 'rgba(110, 231, 200, 0.08)';
        cCtx.beginPath();
        cCtx.moveTo(pO.x, pO.y);
        cCtx.lineTo(pX.x, pX.y);
        cCtx.lineTo(pP.x, pP.y);
        cCtx.closePath();
        cCtx.fill();

        // Right-angle corner mark
        const corner = 8;
        const sxDir = evalS.x >= 0 ? -1 : 1;
        const syDir = evalS.y >= 0 ? -1 : 1;
        if (Math.abs(evalS.x * cScale) > 14 && Math.abs(evalS.y * cScale) > 14) {
          cCtx.strokeStyle = 'rgba(232,239,236,0.35)';
          cCtx.lineWidth = 1;
          cCtx.beginPath();
          cCtx.moveTo(pX.x + sxDir * corner, pX.y);
          cCtx.lineTo(pX.x + sxDir * corner, pX.y + syDir * corner);
          cCtx.lineTo(pX.x, pX.y + syDir * corner);
          cCtx.stroke();
        }

        // Angle arc θ
        const arcR = Math.min(28, Math.max(14, st.amp * cScale * 0.34));
        const endAng = -Math.atan2(evalS.y, evalS.x);
        cCtx.strokeStyle = hl === 'theta' || hl === 'phi' ? PALETTE.phase : 'rgba(245, 194, 123, 0.72)';
        cCtx.lineWidth = hl === 'theta' || hl === 'phi' ? 3 : 1.7;
        cCtx.beginPath();
        cCtx.arc(pO.x, pO.y, arcR, 0, endAng, true);
        cCtx.stroke();
        cCtx.restore();
      }

      // Horizontal projection (cos)
      if (showGeo && st.showCosine) {
        cCtx.save();
        cCtx.strokeStyle = PALETTE.cosine;
        cCtx.lineWidth = hl === 'cos' ? 4.2 : 2.6;
        if (hl === 'cos') {
          cCtx.shadowColor = PALETTE.cosine;
          cCtx.shadowBlur = 14;
        }
        cCtx.beginPath();
        cCtx.moveTo(pO.x, pO.y);
        cCtx.lineTo(pX.x, pX.y);
        cCtx.stroke();
        cCtx.restore();
      }

      // Vertical projection (sin)
      if (showGeo) {
        cCtx.save();
        cCtx.strokeStyle = PALETTE.sine;
        cCtx.lineWidth = hl === 'sin' ? 4.2 : 2.6;
        if (hl === 'sin') {
          cCtx.shadowColor = PALETTE.sine;
          cCtx.shadowBlur = 14;
        }
        cCtx.beginPath();
        cCtx.moveTo(pX.x, pX.y);
        cCtx.lineTo(pP.x, pP.y);
        cCtx.stroke();
        // Dashed bridge to y-axis and right edge toward wave
        cCtx.setLineDash([4, 4]);
        cCtx.globalAlpha = 0.55;
        cCtx.lineWidth = 1.3;
        cCtx.beginPath();
        cCtx.moveTo(pP.x, pP.y);
        cCtx.lineTo(cw.width, pP.y);
        cCtx.stroke();
        cCtx.restore();
      }

      // Radius vector A
      drawArrow(
        cCtx,
        pO.x,
        pO.y,
        pP.x,
        pP.y,
        hl === 'A' || hl === 'complex' ? PALETTE.result : PALETTE.scale,
        hl === 'A' || hl === 'complex' ? 3.5 : 2,
        8,
        hl === 'A' || hl === 'complex'
      );

      // Angular velocity tangent vector ω
      if (showGeo && st.showVelocity) {
        const vScale = Math.min(0.45, 0.22 * st.freq) * cScale * 0.55;
        const tx = -Math.sin(evalS.theta) * st.amp * vScale;
        const ty = Math.cos(evalS.theta) * st.amp * vScale;
        const vEnd = { x: pP.x + tx, y: pP.y - ty };
        drawArrow(
          cCtx,
          pP.x,
          pP.y,
          vEnd.x,
          vEnd.y,
          PALETTE.phase,
          hl === 'omega' || hl === 'deriv' ? 3.4 : 1.7,
          7,
          hl === 'omega' || hl === 'deriv'
        );
        if (showLabels) {
          drawPillLabel(cCtx, `ω=${fmt(evalS.omega, 1)}`, vEnd.x + 4, vEnd.y - 8, PALETTE.phase, 'left');
        }
      }

      // Acceleration vector (points toward center)
      if (showGeo && st.showAccel) {
        const aEnd = cXf.toScreen(evalS.x * 0.55, evalS.y * 0.55);
        drawArrow(cCtx, pP.x, pP.y, aEnd.x, aEnd.y, PALETTE.danger, hl === 'accel' ? 3.5 : 2, 7, hl === 'accel');
      }

      // Second oscillator & parallelogram superposition
      if (st.secondEnabled) {
        const pB = cXf.toScreen(evalS.x2, evalS.y2);
        const pSum = cXf.toScreen(evalS.xSum, evalS.ySum);
        cCtx.save();
        cCtx.strokeStyle = 'rgba(255, 243, 214, 0.3)';
        cCtx.setLineDash([4, 4]);
        cCtx.lineWidth = 1.2;
        cCtx.beginPath();
        cCtx.moveTo(pP.x, pP.y);
        cCtx.lineTo(pSum.x, pSum.y);
        cCtx.lineTo(pB.x, pB.y);
        cCtx.stroke();
        cCtx.restore();

        drawArrow(cCtx, pO.x, pO.y, pB.x, pB.y, PALETTE.second, hl === 'second' || hl === 'dphi' ? 3.2 : 2, 7, hl === 'second');
        drawArrow(cCtx, pO.x, pO.y, pSum.x, pSum.y, PALETTE.result, hl === 'sum' ? 3.5 : 2.3, 8, hl === 'sum');
        drawHandle(cCtx, pB.x, pB.y, PALETTE.second, 5.5, hoverHandle === 'second', showLabels ? 'z₂' : undefined);
        drawHandle(cCtx, pSum.x, pSum.y, PALETTE.result, 5, false, showLabels ? 'z₁+z₂' : undefined);
        circleHandles.current.add({ id: 'second', sx: pB.x, sy: pB.y, radius: 22, cursor: 'grab' });
      }

      // Axis dot projections
      drawHandle(cCtx, pY.x, pY.y, PALETTE.sine, 4, false);
      if (st.showCosine) drawHandle(cCtx, pX.x, pX.y, PALETTE.cosine, 4, false);

      // Main draggable rotating point
      drawHandle(
        cCtx,
        pP.x,
        pP.y,
        PALETTE.sine,
        6.5,
        hoverHandle === 'point' || hl === 'sin' || hl === 'complex',
        showLabels
          ? st.showComplex
            ? `${fmt(evalS.x, 2)} ${evalS.y >= 0 ? '+' : '−'} ${fmt(Math.abs(evalS.y), 2)}i`
            : `(${fmt(evalS.x, 2)}, ${fmt(evalS.y, 2)})`
          : undefined
      );
      circleHandles.current.add({ id: 'point', sx: pP.x, sy: pP.y, radius: 24, cursor: 'grab' });

      // Argand axis labels
      if (showLabels) {
        cCtx.font = '10px "JetBrains Mono", monospace';
        cCtx.fillStyle = PALETTE.cosine;
        cCtx.fillText(st.showComplex ? 'Re' : 'x', cw.width - 20, cXf.cy - 6);
        cCtx.fillStyle = PALETTE.sine;
        cCtx.fillText(st.showComplex ? 'Im' : 'y', cXf.cx + 7, 16);
      }
    }

    // ----- WAVEFORM STAGE -----
    const padL = 36;
    const padR = 16;
    const waveW = ww.width - padL - padR;
    const wXf = new WorldTransform(padL, ww.height / 2, waveW, cScale);
    drawGrid(wCtx, ww.width, ww.height, new WorldTransform(padL, ww.height / 2, waveW / 4, cScale), 1, false);

    waveHandles.current.clear();

    // Time axis labels
    if (showLabels) {
      wCtx.font = '10px "JetBrains Mono", monospace';
      wCtx.fillStyle = PALETTE.dim;
      wCtx.textAlign = 'center';
      for (let i = 0; i <= 4; i++) {
        const u = i / 4;
        wCtx.fillText(`${u.toFixed(2)}s`, wXf.toScreen(u, 0).x, ww.height - 8);
      }
    }

    const N = 280;
    const sampleY = (u: number) =>
      st.viewMode === 'fourier'
        ? fourierSum(st.harmonics, TAU * st.freq * u + degToRad(st.phaseDeg))
        : evalHarmonicSystem(st, u).y;

    // Ghost A waveform
    if (ghostA) {
      const gPts = Array.from({ length: N + 1 }, (_, i) => {
        const u = i / N;
        return wXf.toScreen(u, evalHarmonicSystem(ghostA, u).y);
      });
      drawCurve(wCtx, gPts, PALETTE.ghost, 1.3, [5, 4]);
    }

    // Shaded signed definite integral ∫₀ᵗ y(u) du
    if (showGeo && st.showIntegral && st.viewMode !== 'fourier') {
      const steps = Math.max(2, Math.round(st.time * N));
      wCtx.save();
      wCtx.beginPath();
      const pStart = wXf.toScreen(0, 0);
      wCtx.moveTo(pStart.x, pStart.y);
      for (let i = 0; i <= steps; i++) {
        const u = (i / steps) * st.time;
        const pt = wXf.toScreen(u, sampleY(u));
        wCtx.lineTo(pt.x, pt.y);
      }
      const pEnd = wXf.toScreen(st.time, 0);
      wCtx.lineTo(pEnd.x, pEnd.y);
      wCtx.closePath();
      wCtx.fillStyle = hl === 'integral' ? 'rgba(230, 149, 198, 0.36)' : 'rgba(230, 149, 198, 0.17)';
      wCtx.fill();
      wCtx.restore();
    }

    // Cosine wave
    if (showGeo && st.showCosine && st.viewMode !== 'fourier') {
      const cosPts = Array.from({ length: N + 1 }, (_, i) => {
        const u = i / N;
        return wXf.toScreen(u, evalHarmonicSystem(st, u).x);
      });
      drawCurve(wCtx, cosPts, PALETTE.cosine, hl === 'cos' ? 3.4 : 1.5, [], hl === 'cos');
    }

    // Sine (or Fourier) wave
    const sinPts = Array.from({ length: N + 1 }, (_, i) => {
      const u = i / N;
      return wXf.toScreen(u, sampleY(u));
    });
    drawCurve(wCtx, sinPts, PALETTE.sine, hl === 'sin' ? 3.8 : 2.3, [], hl === 'sin');

    // Second wave & combined sum
    if (st.secondEnabled && st.viewMode !== 'fourier') {
      const bPts = Array.from({ length: N + 1 }, (_, i) => {
        const u = i / N;
        return wXf.toScreen(u, evalHarmonicSystem(st, u).y2);
      });
      const sumPts = Array.from({ length: N + 1 }, (_, i) => {
        const u = i / N;
        return wXf.toScreen(u, evalHarmonicSystem(st, u).ySum);
      });
      drawCurve(wCtx, bPts, PALETTE.second, hl === 'second' || hl === 'dphi' ? 3.0 : 1.6, [], hl === 'second');
      drawCurve(wCtx, sumPts, PALETTE.result, hl === 'sum' ? 3.6 : 2.4, [], hl === 'sum');
    }

    // Derivative curve dy/dt (normalized cleanly for visual comparison)
    if (showGeo && st.showDerivative && st.viewMode !== 'fourier') {
      const dNorm = Math.max(1, evalS.omega);
      const dPts = Array.from({ length: N + 1 }, (_, i) => {
        const u = i / N;
        return wXf.toScreen(u, evalHarmonicSystem(st, u).dyDt / dNorm);
      });
      drawCurve(wCtx, dPts, PALETTE.phase, hl === 'deriv' ? 3.4 : 1.4, [4, 4], hl === 'deriv');
    }

    // Live horizontal bridge coming from the circle on the left edge
    const currentYVal = sampleY(st.time);
    const playPt = wXf.toScreen(st.time, currentYVal);
    if (showGeo) {
      wCtx.save();
      wCtx.strokeStyle = PALETTE.sine;
      wCtx.setLineDash([4, 4]);
      wCtx.globalAlpha = 0.55;
      wCtx.lineWidth = 1.3;
      wCtx.beginPath();
      wCtx.moveTo(0, playPt.y);
      wCtx.lineTo(playPt.x, playPt.y);
      wCtx.stroke();
      wCtx.restore();
    }

    // Playhead vertical line
    wCtx.save();
    wCtx.strokeStyle = 'rgba(232, 239, 236, 0.55)';
    wCtx.setLineDash([3, 3]);
    wCtx.lineWidth = 1.2;
    wCtx.beginPath();
    wCtx.moveTo(playPt.x, 22);
    wCtx.lineTo(playPt.x, ww.height - 20);
    wCtx.stroke();
    wCtx.restore();

    // Tangent slope segment at playhead
    if (showGeo && st.showDerivative && st.viewMode !== 'fourier') {
      const dt = 0.08;
      const slope = evalS.dyDt;
      const l = clamp(st.time - dt, 0, 1);
      const r = clamp(st.time + dt, 0, 1);
      const pL = wXf.toScreen(l, evalS.y + slope * (l - st.time));
      const pR = wXf.toScreen(r, evalS.y + slope * (r - st.time));
      drawCurve(wCtx, [pL, pR], PALETTE.phase, 2.4, [], hl === 'deriv');
    }

    // Playhead handle
    drawHandle(wCtx, playPt.x, playPt.y, PALETTE.sine, 6, hoverHandle === 'playhead' || hl === 'sin');
    waveHandles.current.add({ id: 'playhead', sx: playPt.x, sy: playPt.y, radius: 22, cursor: 'ew-resize' });

    // Phase marker handle at t = 0
    const p0 = wXf.toScreen(0, sampleY(0));
    drawHandle(wCtx, p0.x, p0.y, PALETTE.phase, 4.5, hoverHandle === 'phase0' || hl === 'phi');
    waveHandles.current.add({ id: 'phase0', sx: p0.x, sy: p0.y, radius: 18, cursor: 'ns-resize' });

    if (st.secondEnabled && st.viewMode !== 'fourier') {
      const sumPt = wXf.toScreen(st.time, evalS.ySum);
      drawHandle(wCtx, sumPt.x, sumPt.y, PALETTE.result, 5, false);
    }
  }, [s, highlightedSymbol, disclosure, refA, hoverHandle]);

  // Draw 3D Complex Helix Stage
  useEffect(() => {
    if (s.viewMode !== '3d-helix') return;
    const canvas = helixCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const render = () => {
      const cur = stateRef.current;
      const target = camTargetRef.current;
      if (target) {
        const dy = target.yaw - cur.cameraYaw;
        const dp = target.pitch - cur.cameraPitch;
        if (Math.hypot(dy, dp) < 0.008) {
          camTargetRef.current = null;
          updateTerritory('oscillation', { cameraYaw: target.yaw, cameraPitch: target.pitch });
        } else {
          updateTerritory('oscillation', {
            cameraYaw: cur.cameraYaw + dy * 0.14,
            cameraPitch: cur.cameraPitch + dp * 0.14,
          });
        }
      }

      const { width: w, height: h } = syncCanvasSize(canvas);
      ctx.clearRect(0, 0, w, h);

      const cam = {
        yaw: cur.cameraYaw,
        pitch: cur.cameraPitch,
        distance: 5.8,
        fovScale: Math.min(w, h) * 1.18,
      };
      const cx = w / 2;
      const cy = h / 2;
      const evalS = evalHarmonicSystem(cur, cur.time);

      // Axes: time (X: -2..2), Im/sin (Y), Re/cos (Z)
      const proj = (tNorm: number, re: number, im: number) =>
        project3D({ x: (tNorm - 0.5) * 3.8, y: im * 0.9, z: re * 0.9 }, cam, cx, cy);

      const drawSeg = (a: [number, number, number], b: [number, number, number], color: string, lw = 1.2, dash: number[] = []) => {
        const pa = proj(a[0], a[1], a[2]);
        const pb = proj(b[0], b[1], b[2]);
        drawCurve(ctx, [pa, pb], color, lw, dash);
      };

      // Back wall axes (sine projection at z = -amp - 0.6)
      const wallZ = -1.6;
      const wallY = -1.45;
      drawSeg([0, 0, 0], [1, 0, 0], 'rgba(232,239,236,0.32)', 1.2);
      drawSeg([0, -1.3, 0], [0, 1.3, 0], PALETTE.sine, 1.2);
      drawSeg([0, 0, -1.3], [0, 0, 1.3], PALETTE.cosine, 1.2);

      const N = 220;
      const helixPts = [];
      const sinWallPts = [];
      const cosFloorPts = [];
      const circleFacePts = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const ev = evalHarmonicSystem(cur, u);
        helixPts.push(proj(u, ev.x, ev.y));
        sinWallPts.push(proj(u, wallZ, ev.y));
        cosFloorPts.push(proj(u, ev.x, wallY));
        circleFacePts.push(proj(0, ev.x, ev.y));
      }

      // Shadow projections
      drawCurve(ctx, circleFacePts, 'rgba(93,228,199,0.36)', 1.4);
      drawCurve(ctx, sinWallPts, 'rgba(110,231,200,0.45)', 1.6);
      drawCurve(ctx, cosFloorPts, 'rgba(125,178,255,0.42)', 1.6);

      // Main 3D Complex Helix e^(iθ)
      drawCurve(ctx, helixPts, PALETTE.result, 2.4, [], true);

      // Live rotating phasor and shadow drops
      const p0 = proj(cur.time, 0, 0);
      const pH = proj(cur.time, evalS.x, evalS.y);
      const pS = proj(cur.time, wallZ, evalS.y);
      const pC = proj(cur.time, evalS.x, wallY);
      const pF = proj(0, evalS.x, evalS.y);

      drawCurve(ctx, [p0, pH], PALETTE.scale, 2.4);
      drawCurve(ctx, [pH, pS], 'rgba(110,231,200,0.5)', 1.1, [3, 3]);
      drawCurve(ctx, [pH, pC], 'rgba(125,178,255,0.5)', 1.1, [3, 3]);
      drawCurve(ctx, [pH, pF], 'rgba(245,194,123,0.45)', 1.1, [3, 3]);

      drawHandle(ctx, pH.x, pH.y, PALETTE.result, 6, true, `z(t)`);
      drawHandle(ctx, pS.x, pS.y, PALETTE.sine, 4.2);
      drawHandle(ctx, pC.x, pC.y, PALETTE.cosine, 4.2);
      drawHandle(ctx, pF.x, pF.y, PALETTE.scale, 4.2);

      // Axis titles
      const tEnd = proj(1.06, 0, 0);
      const imEnd = proj(0, 0, 1.45);
      const reEnd = proj(0, 1.45, 0);
      ctx.font = '10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = PALETTE.muted;
      ctx.fillText('time t', tEnd.x, tEnd.y);
      ctx.fillStyle = PALETTE.sine;
      ctx.fillText('Im (sin)', imEnd.x, imEnd.y);
      ctx.fillStyle = PALETTE.cosine;
      ctx.fillText('Re (cos)', reEnd.x, reEnd.y);

      if (camTargetRef.current) raf = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(raf);
  }, [s, updateTerritory]);

  // Pointer handlers for Circle canvas
  const onCirclePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = circleCanvasRef.current;
    if (!canvas) return;
    const p = getPointerPos(canvas, e.nativeEvent);
    const hit = circleHandles.current.hitTest(p.x, p.y, 32);
    dragRef.current = { target: 'circle', id: hit?.id ?? 'point', lastX: p.x, lastY: p.y };
    canvas.setPointerCapture(e.pointerId);
    onCirclePointerMove(e);
  };

  const onCirclePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = circleCanvasRef.current;
    if (!canvas) return;
    const p = getPointerPos(canvas, e.nativeEvent);
    if (!dragRef.current) {
      const hit = circleHandles.current.hitTest(p.x, p.y, 26);
      setHoverHandle(hit?.id ?? null);
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const maxAmp = Math.max(2.0, s.secondEnabled ? s.amp + s.amp2 : s.amp, 2.0);
    const cScale = (Math.min(rect.width, rect.height) * 0.34 * 1.15) / maxAmp;
    const wx = (p.x - rect.width / 2) / cScale;
    const wy = (rect.height / 2 - p.y) / cScale;
    const r = clamp(Math.hypot(wx, wy), 0.1, 2.0);
    let angDeg = wrapDeg360(radToDeg(Math.atan2(wy, wx)));
    if (e.shiftKey) angDeg = Math.round(angDeg / 15) * 15;

    if (dragRef.current.id === 'second' && s.secondEnabled) {
      const primaryAng = wrapDeg360(radToDeg(evalHarmonicSystem(s, s.time).theta));
      updateTerritory('oscillation', { amp2: Number(r.toFixed(2)), offsetDeg: Math.round(wrapDeg360(angDeg - primaryAng)) });
    } else if (s.viewMode === '2d') {
      const nextTime = wrapDeg360(angDeg - s.phaseDeg) / (360 * s.freq);
      updateTerritory('oscillation', {
        amp: Number(r.toFixed(2)),
        time: clamp(nextTime % 1, 0, 0.999),
        running: false,
      });
    }
  };

  // Pointer handlers for Waveform canvas
  const onWavePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const p = getPointerPos(canvas, e.nativeEvent);
    const hit = waveHandles.current.hitTest(p.x, p.y, 24);
    dragRef.current = { target: 'wave', id: hit?.id ?? 'playhead', lastX: p.x, lastY: p.y };
    canvas.setPointerCapture(e.pointerId);
    onWavePointerMove(e);
  };

  const onWavePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = waveCanvasRef.current;
    if (!canvas) return;
    const p = getPointerPos(canvas, e.nativeEvent);
    if (!dragRef.current) {
      const hit = waveHandles.current.hitTest(p.x, p.y, 22);
      setHoverHandle(hit?.id ?? null);
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const padL = 36;
    const waveW = rect.width - padL - 16;
    if (dragRef.current.id === 'phase0') {
      const relY = clamp((rect.height / 2 - p.y) / (rect.height * 0.3), -1, 1);
      updateTerritory('oscillation', { phaseDeg: Math.round(wrapDeg360(radToDeg(Math.asin(relY)))) });
    } else {
      const u = clamp((p.x - padL) / Math.max(1, waveW), 0, 1);
      updateTerritory('oscillation', { time: u, running: false });
    }
  };

  // Pointer handlers for 3D Helix orbit
  const onHelixPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = helixCanvasRef.current;
    if (!canvas) return;
    camTargetRef.current = null;
    dragRef.current = { target: 'helix', id: 'orbit', lastX: e.clientX, lastY: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  };

  const onHelixPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current || dragRef.current.target !== 'helix') return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    updateTerritory('oscillation', {
      cameraYaw: s.cameraYaw + dx * 0.008,
      cameraPitch: clamp(s.cameraPitch + dy * 0.008, -1.5, 1.5),
    });
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const animateCameraTo = (preset: keyof typeof CANONICAL_CAMERAS) => {
    camTargetRef.current = { ...CANONICAL_CAMERAS[preset] };
    // Trigger one render tick immediately
    updateTerritory('oscillation', { cameraYaw: s.cameraYaw + 0.0001 });
  };

  const ev = evalHarmonicSystem(s, s.time);
  const eqTokens: EquationToken[] = useMemo(() => {
    if (s.viewMode === 'fourier') {
      return [
        { text: 'y(t) =' },
        { text: 'Σ Aₙ', symbol: 'A', color: 'var(--c-scale)', meaning: 'Partial amplitudes summed tip-to-tail as rotating epicycles.' },
        { text: '·' },
        { text: 'sin', symbol: 'sin', color: 'var(--c-sine)', meaning: 'Vertical projection of the combined harmonic vector.' },
        { text: '(' },
        { text: 'n·2πf', symbol: 'omega', color: 'var(--c-phase)', meaning: 'Integer harmonic multiples of fundamental frequency f.' },
        { text: 't +' },
        { text: 'φ', symbol: 'phi', color: 'var(--c-phase)', meaning: 'Initial phase offset at t = 0.' },
        { text: ')' },
      ];
    }
    const base: EquationToken[] = s.showComplex
      ? [
          { text: 'z(t) =', symbol: 'complex', color: 'var(--c-result)', meaning: 'Complex phasor rotating smoothly on the Argand plane.' },
          { text: 'A', symbol: 'A', color: 'var(--c-scale)', meaning: `Radius / amplitude A = ${fmt(s.amp, 2)}. Constant during pure rotation.` },
          { text: '· e^(i(' },
          { text: 'ω', symbol: 'omega', color: 'var(--c-phase)', meaning: `Angular velocity ω = 2πf = ${fmt(ev.omega, 2)} rad/s (tangent vector).` },
          { text: 't +' },
          { text: 'φ', symbol: 'phi', color: 'var(--c-phase)', meaning: `Initial phase φ = ${Math.round(s.phaseDeg)}°.` },
          { text: ')) =' },
          { text: 'A cos θ', symbol: 'cos', color: 'var(--c-cosine)', meaning: `Real / horizontal projection x = ${fmt(ev.x, 3)}.` },
          { text: '+ i·' },
          { text: 'A sin θ', symbol: 'sin', color: 'var(--c-sine)', meaning: `Imaginary / vertical projection y = ${fmt(ev.y, 3)}.` },
        ]
      : [
          { text: 'y(t) =' },
          { text: 'A', symbol: 'A', color: 'var(--c-scale)', meaning: `Radius / amplitude A = ${fmt(s.amp, 2)}. Drag the rotating dot radially.` },
          { text: '·' },
          { text: 'sin', symbol: 'sin', color: 'var(--c-sine)', meaning: `Vertical displacement y = ${fmt(ev.y, 3)}.` },
          { text: '(' },
          { text: '2πf', symbol: 'omega', color: 'var(--c-phase)', meaning: `Angular velocity ω = ${fmt(ev.omega, 2)} rad/s.` },
          { text: 't +' },
          { text: 'φ', symbol: 'phi', color: 'var(--c-phase)', meaning: `Starting phase φ = ${Math.round(s.phaseDeg)}°.` },
          { text: ')' },
        ];
    if (s.secondEnabled) {
      base.push(
        { text: '+' },
        { text: 'A₂ sin(θ + Δφ)', symbol: 'second', color: 'var(--c-second)', meaning: `Second oscillator with Δφ = ${Math.round(s.offsetDeg)}°, f₂/f₁ = ${s.freqRatio2.toFixed(2)}.` },
        { text: '=' },
        { text: 'y_sum', symbol: 'sum', color: 'var(--c-result)', meaning: `Superposition amplitude = ${fmt(ev.resultantAmp, 3)}.` }
      );
    }
    if (s.showDerivative) {
      base.push({ text: ' | ' }, { text: 'dy/dt', symbol: 'deriv', color: 'var(--c-phase)', meaning: `Instantaneous slope = ${fmt(ev.dyDt, 2)}/s.` });
    }
    if (s.showIntegral) {
      base.push({ text: ' | ' }, { text: '∫y dt', symbol: 'integral', color: 'var(--c-second)', meaning: `Accumulated area 0→t = ${fmt(ev.integralY, 3)}.` });
    }
    return base;
  }, [s, ev]);

  const degNow = wrapDeg360(radToDeg(ev.theta));

  return (
    <>
      <div className="stage-column">
        <StatusBanners />
        <LensContextBar territoryId="oscillation" />
        <div className="stage-subbar">
        <div className="stage-title-row">
          <h1 className="stage-title">The Generative Circle</h1>
          <span className="stage-subtitle">One rotation · eleven synchronized representations</span>
        </div>
        <div className="segmented" role="group" aria-label="Oscillation representation view">
          <button className={s.viewMode === '2d' ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { viewMode: '2d' })}>
            2D Sync
          </button>
          <button className={s.viewMode === '3d-helix' ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { viewMode: '3d-helix' })}>
            3D Helix
          </button>
          <button className={s.viewMode === 'fourier' ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { viewMode: 'fourier' })}>
            Fourier Epicycles
          </button>
        </div>
      </div>

      <div className="canvas-region">
        {s.viewMode === '3d-helix' ? (
          <div className="canvas-frame">
            <span className="canvas-badge">3D Complex Helix · z(t) = A·e^(iθ)</span>
            <div className="canvas-overlay-controls">
              <button onClick={() => animateCameraTo('helix')}>3D Helix</button>
              <button onClick={() => animateCameraTo('circle')}>Down Time → Circle</button>
              <button onClick={() => animateCameraTo('sine')}>Side → Sine</button>
              <button onClick={() => animateCameraTo('cosine')}>Top → Cosine</button>
            </div>
            <canvas
              ref={helixCanvasRef}
              onPointerDown={onHelixPointerDown}
              onPointerMove={onHelixPointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              aria-label="Orbitable 3D complex helix projecting circle, sine, and cosine"
            />
            <span className="canvas-hint">Drag to orbit · circle, sine & cosine are shadows of one curve</span>
          </div>
        ) : (
          <div className="canvas-split oscillation">
            <div className="canvas-frame">
              <span className="canvas-badge">
                {s.viewMode === 'fourier' ? 'Epicycle Chain · Σ Aₙe^(inθ)' : s.showComplex ? 'Argand Plane · ℂ' : 'Circular Space'}
              </span>
              <canvas
                ref={circleCanvasRef}
                onPointerDown={onCirclePointerDown}
                onPointerMove={onCirclePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                aria-label="Directly manipulable generative circle"
              />
              <span className="canvas-hint">Drag dot to set θ & A (Shift snaps 15°)</span>
            </div>

            <div className="canvas-frame">
              <span className="canvas-badge">
                {s.viewMode === 'fourier' ? 'Synthesized Waveform (0 → 1s)' : 'Temporal Projection (0 → 1s)'}
              </span>
              <canvas
                ref={waveCanvasRef}
                onPointerDown={onWavePointerDown}
                onPointerMove={onWavePointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                aria-label="Synchronized waveform projection"
              />
              <span className="canvas-hint">Drag wave for time t · drag gold marker at t=0 for φ</span>
            </div>
          </div>
        )}
      </div>

      <InteractiveEquation tokens={eqTokens} label="Generative circle equation" />
      <TransitionRail territoryId="oscillation" />
      </div>

      {dockOpen && (
        <aside className="dock" aria-label="Oscillation controls">
          <div className="dock-section">
            <div className="dock-heading">
              <span>Transport</span>
              <span className="mono" style={{ color: s.running ? 'var(--c-sine)' : 'var(--dim)' }}>
                {s.running ? 'RUNNING' : 'PAUSED'}
              </span>
            </div>
            <div className="transport-row">
              <button className="btn-primary" onClick={() => updateTerritory('oscillation', { running: !s.running })}>
                {s.running ? <Pause size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} /> : <Play size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />}
                {s.running ? 'Pause' : 'Play'}
              </button>
              <button onClick={() => resetTerritory('oscillation')}>
                <RotateCcw size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Reset
              </button>
            </div>
          </div>

          <div className="dock-section">
            <div className="dock-heading">
              <span>Parameters</span>
            </div>
            <DockSlider label="Time t" value={s.time} min={0} max={1} step={0.002} unit=" s" color="var(--ink)" format={(v) => v.toFixed(3)} onChange={(v) => updateTerritory('oscillation', { time: v, running: false })} />
            <DockSlider label="Amplitude A" value={s.amp} min={0.1} max={2.0} step={0.05} color="var(--c-scale)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('oscillation', { amp: v })} />
            <DockSlider label="Frequency f" value={s.freq} min={0.25} max={6.0} step={0.25} unit=" Hz" color="var(--c-phase)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('oscillation', { freq: v })} />
            <DockSlider label="Phase φ" value={s.phaseDeg} min={0} max={360} step={1} unit="°" color="var(--c-phase)" onChange={(v) => updateTerritory('oscillation', { phaseDeg: v })} />
          </div>

          {s.viewMode === 'fourier' ? (
            <div className="dock-section">
              <div className="dock-heading">
                <span>Harmonic Partials</span>
              </div>
              <div className="toggle-pills" style={{ marginBottom: 8 }}>
                {(['sine', 'square', 'sawtooth', 'triangle'] as const).map((p) => (
                  <button key={p} onClick={() => updateTerritory('oscillation', { harmonics: fourierPreset(p) })}>
                    {p}
                  </button>
                ))}
              </div>
              {s.harmonics.map((val, i) => (
                <DockSlider
                  key={i}
                  label={`n=${i + 1}`}
                  value={val}
                  min={-1}
                  max={1.3}
                  step={0.02}
                  color={i % 2 === 0 ? 'var(--c-sine)' : 'var(--c-cosine)'}
                  format={(v) => v.toFixed(2)}
                  onChange={(v) => {
                    const next = [...s.harmonics];
                    next[i] = v;
                    updateTerritory('oscillation', { harmonics: next });
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="dock-section">
              <div className="dock-heading">
                <span>Overlays & Layers</span>
              </div>
              <div className="toggle-pills">
                <button className={s.showTriangle ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { showTriangle: !s.showTriangle })}>Triangle</button>
                <button className={s.showCosine ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { showCosine: !s.showCosine })}>Cosine</button>
                <button className={s.showVelocity ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { showVelocity: !s.showVelocity })}>ω Vector</button>
                <button className={s.showDerivative ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { showDerivative: !s.showDerivative })}>dy/dt</button>
                <button className={s.showIntegral ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { showIntegral: !s.showIntegral })}>∫ Area</button>
                <button className={s.showAccel ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { showAccel: !s.showAccel })}>Accel</button>
                <button className={s.showComplex ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { showComplex: !s.showComplex })}>Argand ℂ</button>
                <button className={s.secondEnabled ? 'is-active' : ''} onClick={() => updateTerritory('oscillation', { secondEnabled: !s.secondEnabled })}>2nd Osc</button>
              </div>

              {s.secondEnabled && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                  <DockSlider label="Amplitude A₂" value={s.amp2} min={0.1} max={1.5} step={0.05} color="var(--c-second)" format={(v) => v.toFixed(2)} onChange={(v) => updateTerritory('oscillation', { amp2: v })} />
                  <DockSlider label="Freq Ratio f₂/f₁" value={s.freqRatio2} min={0.5} max={4} step={0.25} color="var(--c-second)" format={(v) => `${v.toFixed(2)}×`} onChange={(v) => updateTerritory('oscillation', { freqRatio2: v })} />
                  <DockSlider label="Phase Offset Δφ" value={s.offsetDeg} min={0} max={360} step={1} unit="°" color="var(--c-second)" onChange={(v) => updateTerritory('oscillation', { offsetDeg: v })} />
                  <div className="toggle-pills">
                    {[0, 90, 180, 270].map((deg) => (
                      <button key={deg} onClick={() => updateTerritory('oscillation', { offsetDeg: deg })}>
                        {deg}°
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="dock-section">
            <div className="dock-heading">
              <span>Live Telemetry</span>
            </div>
            <div className="telemetry-grid">
              <div className="telemetry-cell">
                <span className="t-label">Angle θ</span>
                <span className="t-value">{degNow.toFixed(1)}°</span>
              </div>
              <div className="telemetry-cell">
                <span className="t-label">Period T</span>
                <span className="t-value">{fmt(ev.period, 3)} s</span>
              </div>
              <div className="telemetry-cell">
                <span className="t-label" style={{ color: 'var(--c-cosine)' }}>x / cos θ</span>
                <span className="t-value">{fmt(ev.x, 3)}</span>
              </div>
              <div className="telemetry-cell">
                <span className="t-label" style={{ color: 'var(--c-sine)' }}>y / sin θ</span>
                <span className="t-value">{fmt(ev.y, 3)}</span>
              </div>
              <div className="telemetry-cell">
                <span className="t-label">Invariant x²+y²</span>
                <span className="t-value">{fmt(ev.x * ev.x + ev.y * ev.y, 3)}</span>
              </div>
              <div className="telemetry-cell">
                <span className="t-label">Audio Base</span>
                <span className="t-value">{Math.round(110 * s.freq)} Hz</span>
              </div>
            </div>
            {refA && (
              <div className="mono" style={{ marginTop: 8, fontSize: 10.5, color: 'var(--c-phase)' }}>
                Δ vs A: ΔA {(s.amp - refA.amp >= 0 ? '+' : '') + (s.amp - refA.amp).toFixed(2)} · Δf {(s.freq - refA.freq >= 0 ? '+' : '') + (s.freq - refA.freq).toFixed(2)} Hz · Δφ {(s.phaseDeg - refA.phaseDeg).toFixed(0)}°
              </div>
            )}
          </div>

          {disclosure === 'derivation' && (
            <div className="dock-section">
              <div className="dock-heading">
                <span>Derivation</span>
              </div>
              <div className="derivation-box">{TERRITORY_MAP.oscillation.derivation}</div>
            </div>
          )}

          <InquirySection territoryId="oscillation" liveNote={`Live check: A² = ${fmt(s.amp * s.amp, 3)} vs x²+y² = ${fmt(ev.x * ev.x + ev.y * ev.y, 3)}`} />
        </aside>
      )}
    </>
  );
};
