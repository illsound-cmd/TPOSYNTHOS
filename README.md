# TPOSYNTHOS

**TPOSYNTHOS** is a zero-dependency, pure monochrome (`#FFFFFF` / `#000000`) experimental granular Web Audio synthesizer styled as an aerospace CAD telemetry dashboard.

- **Live Synth (GitHub Pages):** https://illsound-cmd.github.io/TPOSYNTHOS/
- **Repository:** https://github.com/illsound-cmd/TPOSYNTHOS

Click **`[ INITIALIZE AUDIO ]`** upon opening to unlock the Web Audio engine.

## Modules (12 × 7 Non-Scrolling Grid)

- **Column 1 — Synthesis & Motion (`src/modules/col1.js`)**
  - `OSC DIAGNOSTIC MATRIX`: Interactive 3D wireframe quadcopter morphing 4 oscillators (Sine / Saw / Square / Filtered Noise + FM), vertical master gain meter, phase dial, trend sparklines, FFT mini histogram, and 4 rotor toggles.
  - `HARMONIC ENERGY · SEQ`: 16-step velocity/pitch bar sequencer with hatched tiers and gate toggles.
  - `RESONANCE CELL`: Analog `0–100` resonance (`Q`) dial gauge.
  - `VOICE FEED · WAVEFORM`: Live 60fps raw oscilloscope + scrolling RMS envelope trace.
  - `GATHERER XY MATRIX`: 8 × 8 Delay Time × Feedback pad with cross-hatched density cluster and hop log.
  - `TERRAIN ENV`: 12-layer 3D ridge wireframe ADSR envelope shaper.
  - `SYNTH CLOCK · ID`: Draggable BPM readout (`151`) plus Grain, Reverb, Cutoff, and Drift mini-bars.
  - `SIGNAL · DECODE`: Live character decode ribbon and clickable micro-piano keys.
- **Column 2 — Modulation & Topographic Hero (`src/modules/col2.js`)**
  - `LFO DATA · SPECTRUM`: 3-channel overlapping LFO scope with toggleable targets (`L1`–`L3`).
  - `TETVISION · SECTOR MAP 21-B`: 46-level Marching Squares twin-peak contour map. Drag across X (Filter Cutoff) and Y (Granular/FM Density) with live grain blips, 4 coordinate readouts, and an interactive `TERRAIN PROFILE` filter curve (`LPF` / `BPF` / `HPF`).
  - `WIND SYSTEM`: Half-arc Detune & Drift dial.
  - `NAV FIX · HEADING`: Sliding tape compass, octave shift, scale selector, and 8 factory presets.
- **Column 3 — Telemetry & Stereo Space (`src/modules/col3.js`)**
  - `ALTITUDE` + `TANK A–D`: Vertical Bézier pitch/mod ribbon and 2-way 4-oscillator mix bars.
  - `SIGNAL DECODE`: Live monochrome bitstream raster and 10-row hex/binary mod table.
  - `CORE SLICE`: Rotating 3D wireframe sphere coupled to chorus depth/rate.
  - `SECTOR LOAD`: 192-cell concentric polar stereo FFT analyzer (`8 × 24`).
- **Column 4 — Radar, Matrix & Spectrum (`src/modules/col4.js`)**
  - `SECTOR SCAN`: Circular radar sequencer with pure-black hatched sweep wedge and clickable trigger nodes.
  - `LEVEL STACK`: 4 × 14-segment output/polyphony level meters.
  - `VOICE STATUS`: 16 clickable voice/modulation bus toggles (`Shift+Click` solos group).
  - `PARTICLE SPEC`: 26-bar FFT frequency histogram and scrolling 26-row telemetry data log.

## Keyboard Controls

- **Lower octave (`C3–E4`):** `Z` `S` `X` `D` `C` `V` `G` `B` `H` `N` `J` `M` `,` `L` `.` `;` `/`
- **Upper octave (`C4–G5`):** `Q` `2` `W` `3` `E` `R` `5` `T` `6` `Y` `7` `U` `I` `9` `O` `0` `P` `[` `=` `]`
- **Drone / Hold:** `Space`
- **Octave shift:** `↑` / `↓` (or `-` to shift down)

## Running Locally

Zero build step or `npm install` required:

```bash
node dev-server.mjs
# Open http://localhost:5173
```

Or open the standalone single-file bundle directly in any browser: `dist/tet166_synth.html` (rebuild anytime with `node scripts/build-standalone.mjs`).
