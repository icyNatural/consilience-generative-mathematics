// Peak-limited, click-free Web Audio synthesizer for CONSILIENCE.
// Always starts muted and creates AudioContext strictly after user interaction.

export interface OscillationAudioParams {
  amp: number;
  freq: number;
  secondEnabled: boolean;
  amp2: number;
  freqRatio2: number;
  offsetDeg: number;
  viewMode: '2d' | '3d-helix' | 'fourier';
  harmonics: number[];
}

export interface DualToneParams {
  freq1: number;
  freq2: number;
  gain?: number;
}

export interface SandboxAudioOsc {
  amp: number;
  freq: number;
  phaseDeg: number;
  enabled: boolean;
}

const MAX_MASTER_GAIN = 0.14;

export class ConsilienceAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private analyser: AnalyserNode | null = null;
  private analyserBuf: Float32Array<ArrayBuffer> | null = null;

  private osc1: OscillatorNode | null = null;
  private osc1Gain: GainNode | null = null;
  private osc2: OscillatorNode | null = null;
  private osc2Gain: GainNode | null = null;
  private sandboxOscs: Array<{ osc: OscillatorNode; gain: GainNode }> = [];

  private enabled = false;
  private mode: 'oscillation' | 'dual' | 'sandbox' | 'idle' = 'idle';

  isEnabled(): boolean {
    return this.enabled;
  }

  async enable(): Promise<boolean> {
    if (this.enabled && this.ctx) {
      if (this.ctx.state === 'suspended') await this.ctx.resume();
      return true;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      await this.ctx.resume();

      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -18;
      this.compressor.knee.value = 12;
      this.compressor.ratio.value = 8;
      this.compressor.attack.value = 0.005;
      this.compressor.release.value = 0.08;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyserBuf = new Float32Array(new ArrayBuffer(this.analyser.fftSize * 4));

      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);

      this.masterGain.gain.setTargetAtTime(MAX_MASTER_GAIN, this.ctx.currentTime, 0.04);
      this.enabled = true;
      return true;
    } catch {
      this.disable();
      return false;
    }
  }

  disable(): void {
    this.stopAllVoices();
    if (this.ctx) {
      try {
        this.ctx.close();
      } catch {
        // ignore close error
      }
      this.ctx = null;
    }
    this.masterGain = null;
    this.compressor = null;
    this.analyser = null;
    this.analyserBuf = null;
    this.enabled = false;
    this.mode = 'idle';
  }

  private stopAllVoices(): void {
    for (const node of [this.osc1, this.osc2]) {
      if (node) {
        try {
          node.stop();
          node.disconnect();
        } catch {
          // ignore
        }
      }
    }
    this.osc1 = null;
    this.osc2 = null;
    this.osc1Gain?.disconnect();
    this.osc2Gain?.disconnect();
    this.osc1Gain = null;
    this.osc2Gain = null;
    for (const s of this.sandboxOscs) {
      try {
        s.osc.stop();
        s.osc.disconnect();
        s.gain.disconnect();
      } catch {
        // ignore
      }
    }
    this.sandboxOscs = [];
  }

  private ensureOscPair(): void {
    if (!this.ctx || !this.compressor) return;
    if (this.mode !== 'oscillation' && this.mode !== 'dual') {
      this.stopAllVoices();
    }
    if (!this.osc1) {
      this.osc1 = this.ctx.createOscillator();
      this.osc1Gain = this.ctx.createGain();
      this.osc1Gain.gain.value = 0;
      this.osc1.connect(this.osc1Gain).connect(this.compressor);
      this.osc1.start();
    }
    if (!this.osc2) {
      this.osc2 = this.ctx.createOscillator();
      this.osc2Gain = this.ctx.createGain();
      this.osc2Gain.gain.value = 0;
      this.osc2.connect(this.osc2Gain).connect(this.compressor);
      this.osc2.start();
    }
  }

  updateOscillation(p: OscillationAudioParams): void {
    if (!this.enabled || !this.ctx || !this.osc1 && !this.compressor) return;
    this.ensureOscPair();
    this.mode = 'oscillation';
    if (!this.osc1 || !this.osc2 || !this.osc1Gain || !this.osc2Gain) return;

    const now = this.ctx.currentTime;
    const baseHz = Math.max(55, Math.min(880, 110 * p.freq));

    if (p.viewMode === 'fourier') {
      const imag = new Float32Array(p.harmonics.length + 1);
      const real = new Float32Array(p.harmonics.length + 1);
      for (let i = 0; i < p.harmonics.length; i++) {
        imag[i + 1] = p.harmonics[i] * 0.5;
      }
      const wave = this.ctx.createPeriodicWave(real, imag, { disableNormalization: false });
      this.osc1.setPeriodicWave(wave);
      this.osc1.frequency.setTargetAtTime(baseHz, now, 0.025);
      this.osc1Gain.gain.setTargetAtTime(Math.min(0.65, 0.45 * p.amp), now, 0.03);
      this.osc2Gain.gain.setTargetAtTime(0, now, 0.025);
      return;
    }

    if (p.secondEnabled && Math.abs(p.freqRatio2 - 1) < 1e-4) {
      // Exact phase superposition on a single PeriodicWave so phase cancellation is audible!
      const rad = (p.offsetDeg * Math.PI) / 180;
      const re1 = p.amp2 * Math.sin(rad);
      const im1 = p.amp + p.amp2 * Math.cos(rad);
      const wave = this.ctx.createPeriodicWave(
        new Float32Array([0, re1]),
        new Float32Array([0, im1]),
        { disableNormalization: true }
      );
      this.osc1.setPeriodicWave(wave);
      this.osc1.frequency.setTargetAtTime(baseHz, now, 0.02);
      this.osc1Gain.gain.setTargetAtTime(0.32, now, 0.03);
      this.osc2Gain.gain.setTargetAtTime(0, now, 0.02);
      return;
    }

    this.osc1.type = 'sine';
    this.osc1.frequency.setTargetAtTime(baseHz, now, 0.025);
    this.osc1Gain.gain.setTargetAtTime(Math.min(0.5, 0.28 * p.amp), now, 0.03);

    if (p.secondEnabled) {
      const hz2 = Math.max(55, Math.min(1320, baseHz * p.freqRatio2));
      this.osc2.type = 'sine';
      this.osc2.frequency.setTargetAtTime(hz2, now, 0.025);
      this.osc2Gain.gain.setTargetAtTime(Math.min(0.5, 0.28 * p.amp2), now, 0.03);
    } else {
      this.osc2Gain.gain.setTargetAtTime(0, now, 0.025);
    }
  }

  updateDualTone(p: DualToneParams): void {
    if (!this.enabled || !this.ctx) return;
    this.ensureOscPair();
    this.mode = 'dual';
    if (!this.osc1 || !this.osc2 || !this.osc1Gain || !this.osc2Gain) return;
    const now = this.ctx.currentTime;
    const g = Math.min(0.45, p.gain ?? 0.3);
    this.osc1.type = 'sine';
    this.osc2.type = 'sine';
    this.osc1.frequency.setTargetAtTime(Math.max(55, Math.min(1400, p.freq1)), now, 0.025);
    this.osc2.frequency.setTargetAtTime(Math.max(55, Math.min(1400, p.freq2)), now, 0.025);
    this.osc1Gain.gain.setTargetAtTime(g, now, 0.03);
    this.osc2Gain.gain.setTargetAtTime(g, now, 0.03);
  }

  updateSandbox(oscs: SandboxAudioOsc[], baseHz = 110): void {
    if (!this.enabled || !this.ctx || !this.compressor) return;
    if (this.mode !== 'sandbox') {
      this.stopAllVoices();
      this.mode = 'sandbox';
    }
    const now = this.ctx.currentTime;
    while (this.sandboxOscs.length < oscs.length) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      gain.gain.value = 0;
      osc.type = 'sine';
      osc.connect(gain).connect(this.compressor);
      osc.start();
      this.sandboxOscs.push({ osc, gain });
    }
    const activeCount = Math.max(1, oscs.filter((o) => o.enabled).length);
    for (let i = 0; i < this.sandboxOscs.length; i++) {
      const voice = this.sandboxOscs[i];
      const spec = oscs[i];
      if (!spec || !spec.enabled) {
        voice.gain.gain.setTargetAtTime(0, now, 0.03);
      } else {
        voice.osc.frequency.setTargetAtTime(Math.max(55, Math.min(1400, baseHz * spec.freq)), now, 0.03);
        voice.gain.gain.setTargetAtTime(Math.min(0.6, (spec.amp * 0.45) / Math.sqrt(activeCount)), now, 0.03);
      }
    }
  }

  silenceVoices(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.osc1Gain?.gain.setTargetAtTime(0, now, 0.03);
    this.osc2Gain?.gain.setTargetAtTime(0, now, 0.03);
    for (const v of this.sandboxOscs) {
      v.gain.gain.setTargetAtTime(0, now, 0.03);
    }
  }

  getRmsLevel(): number {
    if (!this.enabled || !this.analyser || !this.analyserBuf) return 0;
    this.analyser.getFloatTimeDomainData(this.analyserBuf);
    let sum = 0;
    for (let i = 0; i < this.analyserBuf.length; i++) {
      sum += this.analyserBuf[i] * this.analyserBuf[i];
    }
    const rms = Math.sqrt(sum / this.analyserBuf.length);
    return Math.min(1, rms * 5.2);
  }
}

export const audioEngine = new ConsilienceAudioEngine();
