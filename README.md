# CONSILIENCE — Generative Mathematics

An independent visual mathematics observatory built from first principles.

> *How much mathematical understanding can emerge from manipulating a small collection of interconnected phenomena?*

## Architecture

- **Visual Mathematics Engine (`src/engine/`)** — reusable HiDPI Canvas 2D viewport, lightweight 3D perspective projector, pointer/touch handle hit-testing, pure mathematical kernel, safe peak-limited Web Audio synthesizer, and URL/localStorage/export persistence.
- **Twelve Interconnected Territories (`src/instruments/`)** — Oscillation (Generative Circle + 3D Complex Helix + Fourier Epicycles), Magnitude ($L_p$ norms & log ruler), Proportionality (Lissajous + monochord + intervals), Transformation (2×2 matrices, determinant & eigenvectors), Growth (logarithmic spiral, compounding & logistic cobweb), Symmetry ($D_n$ dihedral group), Interaction (2D spatial interference field & resonance), Continuous Change (secant/tangent, Riemann integral & RK4 phase portrait), Structure (function composition & graph adjacency $A^2$), Uncertainty (random walks, binomial/Gaussian CLT & Shannon entropy), Space (2D/3D vectors & 4D tesseract), and Discreteness (modular multiplication circles & Pascal mod $p$).
- **Consilience Atlas (`src/views/AtlasView.tsx`)** — interactive knowledge graph connecting mathematics, physics, music, computation, engineering, biology, and epistemology, with explicit epistemic edge typing (`equivalence`, `approximation`, `analogy`, `speculation`).
- **Legendary Vocabulary (`src/views/LexiconView.tsx`)** — pronunciation, etymology, definitions, and live animated mini-canvas visual demonstrations for 16 structural concepts.
- **Creative Sandbox (`src/views/SandboxView.tsx`)** — freeform oscillator/epicycle stack with AM/FM coupling, X-Y parametric trace, waveform, spectrum, and live Web Audio synthesis.

## Development

```bash
npm install
npm run dev
npm test
npm run build
```

## Independence

This repository is completely independent from `icy-consilience`, `icy-math-field`, and MODICY. It creates no shared state and does not modify or replace existing deployments.
