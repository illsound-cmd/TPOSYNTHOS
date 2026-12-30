import {
  terrainElevation,
  SCALE_NAMES,
  quantizeStepToMidi,
  midiToNoteName,
} from '../state/SynthStore.js';

const COL_LABELS = 'ABCDEFGHIJKLMNOPQR'.split(''); // 18 cols (A..R)
const ROW_LABELS = Array.from({ length: 14 }, (_, i) => String(i + 1).padStart(2, '0')); // 01..14
const CONTOUR_COLS = 140;
const CONTOUR_ROWS = 96;
const CONTOUR_LEVELS = 46;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function cutoffFromTopoX(x) {
  return 80 * Math.pow(14000 / 80, clamp(x, 0, 1));
}

function formatCutoff(hz) {
  if (hz >= 1000) return `${(hz / 1000).toFixed(hz >= 10000 ? 1 : 2)}K`;
  return `${Math.round(hz)}`;
}

function formatLon(x) {
  const deg = 118 + 0.148 + (1 - clamp(x, 0, 1)) * 0.275;
  return `${deg.toFixed(6)} W`;
}

function formatLat(y) {
  const deg = 34 + 0.245 + (1 - clamp(y, 0, 1)) * 0.162;
  return `${deg.toFixed(6)} N`;
}

function filterModeShort(mode) {
  if (mode === 'bandpass') return 'BPF';
  if (mode === 'highpass') return 'HPF';
  return 'LPF';
}

function injectStyles() {
  if (document.getElementById('tet166-col2-styles')) return;
  const style = document.createElement('style');
  style.id = 'tet166-col2-styles';
  style.textContent = `
    /* Scoped Column 2 strict monochrome CAD styles (#000 / #fff only) */
    .c2-col {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      min-width: 0;
      min-height: 0;
      overflow: hidden;
      background: #fff;
      color: #000;
    }
    .c2-row {
      display: flex;
      align-items: center;
      min-width: 0;
      overflow: hidden;
    }
    .c2-canvas-wrap {
      position: relative;
      flex: 1 1 0%;
      min-width: 0;
      min-height: 0;
      width: 100%;
      overflow: hidden;
    }
    .c2-canvas-wrap > canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .c2-txt {
      font-size: clamp(5.5px, 0.45vw, 7.5px);
      line-height: 1;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .c2-txt-b {
      font-size: clamp(5.5px, 0.45vw, 7.5px);
      font-weight: 700;
      line-height: 1;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .c2-chk-btn {
      appearance: none;
      background: #fff;
      color: #000;
      border: 0;
      padding: 0;
      margin: 0;
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-family: var(--font-mono);
      font-size: clamp(5.2px, 0.44vw, 7.2px);
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      white-space: nowrap;
      cursor: pointer;
      line-height: 1;
    }
    .c2-chk-box {
      width: 7px;
      height: 7px;
      border: 1px solid #000;
      background: #fff;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 7px;
      position: relative;
    }
    .c2-chk-box.on::after {
      content: "";
      width: 3px;
      height: 3px;
      background: #000;
      display: block;
    }
    .c2-chk-label.selected {
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .c2-mini-btn {
      appearance: none;
      background: #fff;
      color: #000;
      border: 0.75px solid #000;
      padding: 1px 3px;
      font-family: var(--font-mono);
      font-size: clamp(5.2px, 0.42vw, 7px);
      font-weight: 700;
      line-height: 1.05;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      cursor: pointer;
      white-space: nowrap;
    }
    .c2-mini-btn:hover,
    .c2-mini-btn.inv {
      background: #000;
      color: #fff;
    }

    /* m09 */
    .c2-m09-top {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 2px 5px;
      border-bottom: 0.75px solid #000;
    }
    .c2-m09-bot {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 6px;
      padding: 2px 5px;
      border-top: 0.75px solid #000;
    }
    .c2-swatch {
      display: inline-block;
      width: 10px;
      height: 0;
      border-top: 1px solid #000;
      flex: 0 0 10px;
    }
    .c2-swatch.s0 { border-top-width: 1.2px; }
    .c2-swatch.s1 { border-top-width: 0.75px; }
    .c2-swatch.s2 { border-top: 0.9px dashed #000; }

    /* m10 */
    .c2-m10-map {
      flex: 62 1 0%;
      min-height: 0;
      position: relative;
      width: 100%;
      overflow: hidden;
      cursor: crosshair;
      touch-action: none;
    }
    .c2-m10-map > canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .c2-m10-coords {
      flex: 8.5 1 0%;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-evenly;
      padding: 2px 6px;
      border-top: 0.75px solid #000;
      border-bottom: 0.75px solid #000;
      overflow: hidden;
    }
    .c2-coord-grid {
      display: grid;
      grid-template-columns: 1.15fr 1.1fr 0.9fr 1fr;
      gap: 6px;
      align-items: end;
      min-width: 0;
    }
    .c2-coord-cell {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .c2-coord-val-line {
      display: flex;
      align-items: baseline;
      border-bottom: 0.75px solid #000;
      padding-bottom: 1px;
      overflow: hidden;
      white-space: nowrap;
    }
    .c2-coord-num {
      font-size: clamp(9.5px, 0.96vw, 16px);
      font-weight: 400;
      line-height: 0.98;
      letter-spacing: -0.055em;
      display: inline-block;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .c2-coord-unit {
      font-size: clamp(5px, 0.38vw, 6.8px);
      font-weight: 700;
      letter-spacing: 0.03em;
      white-space: nowrap;
      margin-left: 3px;
    }
    .c2-coord-sub {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      padding-top: 1px;
      overflow: hidden;
    }
    .c2-m10-prof {
      flex: 27 1 0%;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .c2-prof-hdr {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 2px 6px 1px;
    }
    .c2-prof-foot {
      flex: 0 0 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 2px 6px;
      border-top: 0.75px solid #000;
    }

    /* m11 */
    .c2-m11-wrap {
      display: flex;
      flex-direction: row;
      width: 100%;
      height: 100%;
      min-width: 0;
      min-height: 0;
      overflow: hidden;
    }
    .c2-m11-dial {
      position: relative;
      flex: 52 1 0%;
      min-width: 0;
      min-height: 0;
      overflow: hidden;
      cursor: ns-resize;
      touch-action: none;
    }
    .c2-m11-dial > canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .c2-m11-vals {
      flex: 48 1 0%;
      min-width: 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 4px 4px 4px 2px;
      overflow: hidden;
    }
    .c2-m11-drag {
      display: flex;
      flex-direction: column;
      gap: 2px;
      cursor: ns-resize;
      touch-action: none;
      min-width: 0;
      overflow: hidden;
    }
    .c2-m11-big {
      font-size: clamp(13px, 1.38vw, 24px);
      font-weight: 400;
      line-height: 0.92;
      letter-spacing: -0.02em;
      transform: scaleX(0.8);
      transform-origin: left center;
      display: inline-block;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .c2-m11-med {
      font-size: clamp(11px, 1.15vw, 19px);
      font-weight: 400;
      line-height: 0.95;
      letter-spacing: -0.02em;
      transform: scaleX(0.82);
      transform-origin: left center;
      display: inline-block;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    /* m12 */
    .c2-m12-tape {
      position: relative;
      flex: 46 1 0%;
      min-height: 0;
      width: 100%;
      overflow: hidden;
      cursor: ew-resize;
      touch-action: none;
      border-bottom: 0.75px solid #000;
    }
    .c2-m12-tape > canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .c2-m12-grid {
      flex: 54 1 0%;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .c2-m12-row1 {
      flex: 56 1 0%;
      min-height: 0;
      display: grid;
      grid-template-columns: 1fr 1.05fr 1fr;
      border-bottom: 0.75px solid #000;
      overflow: hidden;
    }
    .c2-m12-cell {
      min-width: 0;
      min-height: 0;
      padding: 2px 4px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .c2-m12-cell + .c2-m12-cell {
      border-left: 0.75px solid #000;
    }
    .c2-m12-big {
      font-size: clamp(9.5px, 0.92vw, 15px);
      line-height: 0.95;
      transform: scaleX(0.86);
      transform-origin: left center;
      display: inline-block;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .c2-m12-row2 {
      flex: 44 1 0%;
      min-height: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      padding: 1px 4px;
      overflow: hidden;
    }
  `;
  document.head.appendChild(style);
}

function syncCanvasSize(canvas, host) {
  const rect = host.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const tw = Math.round(w * dpr);
  const th = Math.round(h * dpr);
  if (canvas.width !== tw || canvas.height !== th) {
    canvas.width = tw;
    canvas.height = th;
    return { w, h, dpr, resized: true };
  }
  return { w, h, dpr, resized: false };
}

function makeHatchPattern(ctx, spacing = 6) {
  const tile = document.createElement('canvas');
  tile.width = spacing;
  tile.height = spacing;
  const tc = tile.getContext('2d');
  tc.strokeStyle = '#000000';
  tc.lineWidth = 0.75;
  tc.beginPath();
  tc.moveTo(0, spacing);
  tc.lineTo(spacing, 0);
  tc.moveTo(-spacing / 2, spacing / 2);
  tc.lineTo(spacing / 2, -spacing / 2);
  tc.moveTo(spacing / 2, spacing * 1.5);
  tc.lineTo(spacing * 1.5, spacing / 2);
  tc.stroke();
  return ctx.createPattern(tile, 'repeat');
}

// Preserves exact parity with terrainElevation() below saturation while unclamping
// the twin-peak saddle plateau so Marching Squares draws dense concentric rings over
// both NW & NE summits matching HarN9KYWsAA2nDq.jpg.
function contourFieldElevation(u, v) {
  const base = terrainElevation(u, v);
  if (base < 0.985) return base;
  const d1 = Math.hypot((u - 0.28) * 1.15, (v - 0.34) * 1.05);
  const p1 = Math.exp(-d1 * d1 * 18.0) * 0.92;
  const d2 = Math.hypot((u - 0.67) * 1.05, (v - 0.42) * 1.12);
  const p2 = Math.exp(-d2 * d2 * 14.0) * 0.85;
  const d3 = Math.hypot((u - 0.48) * 0.9, (v - 0.26) * 1.5);
  const p3 = Math.exp(-d3 * d3 * 12.0) * 0.46;
  const d4 = Math.hypot((u - 0.38) * 1.2, (v - 0.78) * 1.35);
  const p4 = Math.exp(-d4 * d4 * 16.0) * 0.56;
  const d5 = Math.hypot((u - 0.79) * 1.4, (v - 0.76) * 1.2);
  const p5 = Math.exp(-d5 * d5 * 22.0) * 0.52;
  const w1 = Math.sin(u * 11.4 + v * 5.2) * Math.cos(v * 9.8 - u * 4.1) * 0.085;
  const w2 = Math.sin(u * 21.7 - v * 15.3 + 1.2) * 0.042;
  const w3 = Math.cos(u * 33.1 + v * 27.6 - 0.7) * 0.018;
  const ridge = Math.abs(Math.sin((u * 1.9 + v * 1.2) * 3.14159)) * -0.06;
  return Math.max(base, 0.08 + p1 + p2 + p3 + p4 + p5 + w1 + w2 + w3 + ridge);
}

// Precompute normalized Marching Squares contour segments once from terrainElevation()
function buildContourField() {
  const nx = CONTOUR_COLS;
  const ny = CONTOUR_ROWS;
  const stride = nx + 1;
  const grid = new Float32Array(stride * (ny + 1));

  let minV = Infinity;
  let maxV = -Infinity;
  let pk1 = { u: 0.28, v: 0.34, val: -1 };
  let pk2 = { u: 0.67, v: 0.42, val: -1 };

  for (let j = 0; j <= ny; j++) {
    const v = j / ny;
    for (let i = 0; i <= nx; i++) {
      const u = i / nx;
      const val = contourFieldElevation(u, v);
      grid[j * stride + i] = val;
      if (val < minV) minV = val;
      if (val > maxV) maxV = val;
      if (u < 0.48 && v < 0.58 && val > pk1.val) {
        pk1 = { u, v, val };
      } else if (u >= 0.58 && v < 0.58 && val > pk2.val) {
        pk2 = { u, v, val };
      }
    }
  }

  const minorSegs = [];
  const indexSegs = [];
  const span = Math.max(1e-4, maxV - minV);
  const dx = 1 / nx;
  const dy = 1 / ny;

  const interp = (a, b, level) => {
    const d = b - a;
    if (Math.abs(d) < 1e-6) return 0.5;
    return clamp((level - a) / d, 0, 1);
  };

  for (let li = 0; li < CONTOUR_LEVELS; li++) {
    const frac = 0.02 + (li / (CONTOUR_LEVELS - 1)) * 0.96;
    const level = minV + span * frac;
    const target = li % 5 === 0 ? indexSegs : minorSegs;

    for (let j = 0; j < ny; j++) {
      const y0 = j * dy;
      const y1 = y0 + dy;
      const row0 = j * stride;
      const row1 = row0 + stride;

      for (let i = 0; i < nx; i++) {
        const tl = grid[row0 + i];
        const tr = grid[row0 + i + 1];
        const br = grid[row1 + i + 1];
        const bl = grid[row1 + i];

        let mask = 0;
        if (tl >= level) mask |= 8;
        if (tr >= level) mask |= 4;
        if (br >= level) mask |= 2;
        if (bl >= level) mask |= 1;
        if (mask === 0 || mask === 15) continue;

        const x0 = i * dx;
        const x1 = x0 + dx;

        // Edge points computed on demand
        const tx = () => x0 + interp(tl, tr, level) * dx;
        const ry = () => y0 + interp(tr, br, level) * dy;
        const bx = () => x0 + interp(bl, br, level) * dx;
        const ly = () => y0 + interp(tl, bl, level) * dy;

        switch (mask) {
          case 1:
          case 14:
            target.push(x0, ly(), bx(), y1);
            break;
          case 2:
          case 13:
            target.push(bx(), y1, x1, ry());
            break;
          case 3:
          case 12:
            target.push(x0, ly(), x1, ry());
            break;
          case 4:
          case 11:
            target.push(tx(), y0, x1, ry());
            break;
          case 5: {
            // tr & bl inside; disambiguate saddle with center mean
            const avg = 0.25 * (tl + tr + br + bl);
            if (avg >= level) {
              target.push(x0, ly(), tx(), y0);
              target.push(bx(), y1, x1, ry());
            } else {
              target.push(x0, ly(), bx(), y1);
              target.push(tx(), y0, x1, ry());
            }
            break;
          }
          case 6:
          case 9:
            target.push(tx(), y0, bx(), y1);
            break;
          case 7:
          case 8:
            target.push(x0, ly(), tx(), y0);
            break;
          case 10: {
            // tl & br inside; disambiguate saddle with center mean
            const avg = 0.25 * (tl + tr + br + bl);
            if (avg >= level) {
              target.push(x0, ly(), bx(), y1);
              target.push(tx(), y0, x1, ry());
            } else {
              target.push(x0, ly(), tx(), y0);
              target.push(bx(), y1, x1, ry());
            }
            break;
          }
        }
      }
    }
  }

  return {
    minor: new Float32Array(minorSegs),
    index: new Float32Array(indexSegs),
    pk1,
    pk2,
    minV,
    maxV,
  };
}

// Compute 2nd-order filter magnitude in dB matching SynthEngine log-cutoff mapping
function filterResponseDb(freqHz, fcHz, q, mode) {
  const r = freqHz / Math.max(20, fcHz);
  const denom = Math.hypot(1 - r * r, r / q);
  let mag = 1;
  if (mode === 'lowpass') {
    mag = 1 / Math.max(1e-5, denom);
  } else if (mode === 'highpass') {
    mag = (r * r) / Math.max(1e-5, denom);
  } else {
    // Bandpass sharpened by Q, boosted gently so resonance peak reads clearly
    mag = ((r / q) / Math.max(1e-5, denom)) * Math.pow(q, 0.55);
  }
  return 20 * Math.log10(Math.max(1e-4, mag));
}

export function mountCol2(store, getEngine, ensureAudio) {
  injectStyles();

  const contourField = buildContourField();
  const s09 = document.querySelector('[data-slot="m09"]');
  const s10 = document.querySelector('[data-slot="m10"]');
  const s11 = document.querySelector('[data-slot="m11"]');
  const s12 = document.querySelector('[data-slot="m12"]');

  const cleanups = [];
  const resizeObservers = [];

  function watchSize(el, cb) {
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(cb);
    ro.observe(el);
    resizeObservers.push(ro);
  }

  // ---------------------------------------------------------------------------
  // M09: LFO DATA · SPECTRUM (SIG-02)
  // ---------------------------------------------------------------------------
  let m09Api = null;
  if (s09) {
    s09.innerHTML = `
      <div class="c2-col">
        <div class="c2-m09-top">
          <div class="c2-row" style="gap:8px;">
            <span class="c2-txt-b">PK BAND</span>
            <span class="c2-txt" data-el="pk-band">B11 0.65 HZ</span>
            <button type="button" class="c2-mini-btn" data-el="decode-btn">DECODE</button>
            <span class="c2-txt">FFT 2048 · AVG 4</span>
          </div>
          <div class="c2-row" style="gap:8px;">
            <span class="c2-txt" data-el="top-right">L1 0.65HZ · D45% · PK -96.0</span>
          </div>
        </div>
        <div class="c2-canvas-wrap" data-el="scope-wrap" style="cursor:crosshair;touch-action:none;">
          <canvas data-el="scope-cv"></canvas>
        </div>
        <div class="c2-m09-bot">
          <div class="c2-row" style="gap:10px;" data-el="legend">
            <button type="button" class="c2-chk-btn" data-lfo="0">
              <span class="c2-chk-box on" data-box="0"></span>
              <span class="c2-swatch s0"></span>
              <span class="c2-chk-label selected" data-lbl="0">L1 EM FILTER</span>
            </button>
            <button type="button" class="c2-chk-btn" data-lfo="1">
              <span class="c2-chk-box on" data-box="1"></span>
              <span class="c2-swatch s1"></span>
              <span class="c2-chk-label" data-lbl="1">L2 PITCH DRIFT</span>
            </button>
            <button type="button" class="c2-chk-btn" data-lfo="2">
              <span class="c2-chk-box on" data-box="2"></span>
              <span class="c2-swatch s2"></span>
              <span class="c2-chk-label" data-lbl="2">L3 GRAIN RETURN</span>
            </button>
          </div>
          <span class="c2-txt" data-el="bot-right">DRAG SCOPE: RATE / DEPTH · 20 BINS</span>
        </div>
      </div>
    `;

    const elPkBand = s09.querySelector('[data-el="pk-band"]');
    const elTopRight = s09.querySelector('[data-el="top-right"]');
    const elBotRight = s09.querySelector('[data-el="bot-right"]');
    const elDecodeBtn = s09.querySelector('[data-el="decode-btn"]');
    const scopeWrap = s09.querySelector('[data-el="scope-wrap"]');
    const scopeCv = s09.querySelector('[data-el="scope-cv"]');
    const boxes = [0, 1, 2].map((i) => s09.querySelector(`[data-box="${i}"]`));
    const lbls = [0, 1, 2].map((i) => s09.querySelector(`[data-lbl="${i}"]`));

    const HIST_LEN = 220;
    const hist = [
      new Float32Array(HIST_LEN),
      new Float32Array(HIST_LEN),
      new Float32Array(HIST_LEN),
    ];
    // Seed initial waveforms so frame 1 is dense and alive
    for (let k = 0; k < 3; k++) {
      const lfo = store.state.lfos[k];
      for (let i = 0; i < HIST_LEN; i++) {
        const back = (HIST_LEN - 1 - i) * 0.028;
        hist[k][i] = lfo.enabled ? Math.sin(lfo.phase - back * lfo.rate * Math.PI * 2) * lfo.depth : 0;
      }
    }

    let selectedLfo = 0;
    let dragging = false;
    let sampleAcc = 0;
    let scopeDims = { w: 1, h: 1, dpr: 1 };
    let textAcc = 0;

    const refreshLegend = () => {
      for (let i = 0; i < 3; i++) {
        const en = !!store.state.lfos[i].enabled;
        boxes[i].classList.toggle('on', en);
        lbls[i].classList.toggle('selected', i === selectedLfo);
      }
    };
    refreshLegend();

    s09.querySelectorAll('[data-lfo]').forEach((btn) => {
      const idx = Number(btn.dataset.lfo);
      btn.addEventListener('click', (e) => {
        const clickedBox = e.target.closest('.c2-chk-box');
        if (clickedBox || idx === selectedLfo) {
          store.state.lfos[idx].enabled = !store.state.lfos[idx].enabled;
          store.set('lfos', store.state.lfos);
        }
        selectedLfo = idx;
        refreshLegend();
      });
    });

    elDecodeBtn.addEventListener('click', () => {
      selectedLfo = (selectedLfo + 1) % 3;
      refreshLegend();
      store.pushDecodeChar(`L${selectedLfo + 1}`);
      elDecodeBtn.classList.add('inv');
      setTimeout(() => elDecodeBtn.classList.remove('inv'), 120);
    });

    const applyScopeDrag = (e) => {
      const rect = scopeWrap.getBoundingClientRect();
      const padL = 8;
      const padR = 8;
      const padT = 5;
      const stripH = Math.max(18, Math.min(28, rect.height * 0.28));
      const plotH = Math.max(20, rect.height - padT - stripH - 4);
      const u = clamp((e.clientX - rect.left - padL) / Math.max(1, rect.width - padL - padR), 0, 1);
      const v = clamp((e.clientY - rect.top - padT) / plotH, 0, 1);

      const lfo = store.state.lfos[selectedLfo];
      lfo.rate = Number((0.12 + u * 5.88).toFixed(2));
      lfo.depth = Number(clamp(1 - v, 0.02, 1).toFixed(2));
      lfo.enabled = true;
      store.set('lfos', store.state.lfos);
      refreshLegend();
    };

    scopeWrap.addEventListener('pointerdown', (e) => {
      dragging = true;
      scopeWrap.setPointerCapture(e.pointerId);
      ensureAudio?.();
      applyScopeDrag(e);
    });
    scopeWrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      applyScopeDrag(e);
    });
    const endScopeDrag = (e) => {
      if (!dragging) return;
      dragging = false;
      try { scopeWrap.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    scopeWrap.addEventListener('pointerup', endScopeDrag);
    scopeWrap.addEventListener('pointercancel', endScopeDrag);

    watchSize(scopeWrap, () => {
      scopeDims = syncCanvasSize(scopeCv, scopeWrap);
    });

    m09Api = {
      tick(now, dt, metrics) {
        const s = syncCanvasSize(scopeCv, scopeWrap);
        scopeDims = s;

        sampleAcc += dt;
        const step = 1 / 48;
        while (sampleAcc >= step) {
          sampleAcc -= step;
          for (let k = 0; k < 3; k++) {
            const arr = hist[k];
            arr.copyWithin(0, 1);
            const lfo = store.state.lfos[k];
            arr[HIST_LEN - 1] = lfo.enabled ? clamp(lfo.value, -1, 1) : 0;
          }
        }

        const ctx = scopeCv.getContext('2d');
        const { w, h, dpr } = scopeDims;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);

        const padL = 8;
        const padR = 8;
        const padT = 5;
        const rulerH = 12;
        const bandH = 13;
        const plotW = Math.max(40, w - padL - padR);
        const plotH = Math.max(20, h - padT - bandH - rulerH - 5);
        const plotBot = padT + plotH;
        const midY = padT + plotH * 0.5;

        // Vertical dashed band dividers (20 bands)
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 0.5;
        ctx.setLineDash([1, 3]);
        ctx.beginPath();
        for (let b = 0; b <= 20; b++) {
          const x = Math.round(padL + (b / 20) * plotW) + 0.5;
          ctx.moveTo(x, padT);
          ctx.lineTo(x, plotBot);
        }
        // Horizontal zero & +/-50% guides
        ctx.moveTo(padL, Math.round(midY) + 0.5);
        ctx.lineTo(padL + plotW, Math.round(midY) + 0.5);
        ctx.stroke();
        ctx.setLineDash([]);

        // Subtle live FFT spectrum spikes along baseline (pure #000)
        const fft = metrics?.fft;
        ctx.beginPath();
        ctx.lineWidth = 0.7;
        const spikeCount = 80;
        for (let i = 0; i < spikeCount; i++) {
          const x = padL + (i / (spikeCount - 1)) * plotW;
          const fi = Math.min(255, Math.floor((i / spikeCount) * 180));
          const mag = fft && fft[fi] ? fft[fi] / 255 : 0;
          const idle = 0.04 + Math.abs(Math.sin(now * 0.002 + i * 0.43)) * 0.05;
          const sh = Math.max(mag * plotH * 0.34, idle * plotH);
          ctx.moveTo(x, plotBot);
          ctx.lineTo(x, plotBot - sh);
        }
        ctx.stroke();

        // Top & bottom plot rules
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(padL, padT + 0.5);
        ctx.lineTo(padL + plotW, padT + 0.5);
        ctx.moveTo(padL, plotBot + 0.5);
        ctx.lineTo(padL + plotW, plotBot + 0.5);
        ctx.stroke();

        // 3 Overlapping LFO waveform traces
        const styles = [
          { width: 1.1, dash: [] },
          { width: 0.6, dash: [] },
          { width: 0.7, dash: [2, 2] },
        ];
        const amp = plotH * 0.43;
        for (let k = 2; k >= 0; k--) {
          const lfo = store.state.lfos[k];
          if (!lfo.enabled) continue;
          const arr = hist[k];
          ctx.strokeStyle = '#000000';
          ctx.lineWidth = styles[k].width;
          ctx.setLineDash(styles[k].dash);
          ctx.beginPath();
          for (let i = 0; i < HIST_LEN; i++) {
            const x = padL + (i / (HIST_LEN - 1)) * plotW;
            const y = midY - arr[i] * amp;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Selected LFO rate/depth indicator crosshair & ruler triangle
        const sel = store.state.lfos[selectedLfo];
        const selU = clamp((sel.rate - 0.12) / 5.88, 0, 1);
        const selX = padL + selU * plotW;
        const selY = padT + (1 - clamp(sel.depth, 0, 1)) * plotH;
        if (dragging) {
          ctx.lineWidth = 0.75;
          ctx.setLineDash([2, 2]);
          ctx.beginPath();
          ctx.moveTo(selX, padT);
          ctx.lineTo(selX, plotBot);
          ctx.moveTo(padL, selY);
          ctx.lineTo(padL + plotW, selY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = '#fff';
          ctx.fillRect(selX - 3, selY - 3, 6, 6);
          ctx.strokeRect(selX - 3, selY - 3, 6, 6);
        }

        // B01..B20 boxed horizontal strip
        const stripTop = plotBot + 2;
        const cellW = plotW / 20;
        ctx.lineWidth = 0.65;
        ctx.strokeStyle = '#000000';
        ctx.strokeRect(padL + 0.5, stripTop + 0.5, plotW - 1, bandH - 1);
        ctx.font = 'bold 6px "JetBrains Mono", "Liberation Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        let peakBand = 0;
        let peakVal = -1;
        for (let b = 0; b < 20; b++) {
          const bx = padL + b * cellW;
          if (b > 0) {
            ctx.beginPath();
            ctx.moveTo(bx + 0.5, stripTop);
            ctx.lineTo(bx + 0.5, stripTop + bandH);
            ctx.stroke();
          }
          // Band energy mini ticks
          const fi = Math.min(255, b * 10 + 2);
          const eVal = fft && fft[fi] ? fft[fi] / 255 : Math.abs(Math.sin(now * 0.0014 + b * 0.62)) * 0.35;
          if (eVal > peakVal) {
            peakVal = eVal;
            peakBand = b;
          }
          if (eVal > 0.25 && b === peakBand) {
            // Subtle crisp mark on active/peak band
          }
          const barW = Math.max(2, Math.min(cellW - 4, (cellW - 4) * eVal));
          ctx.fillStyle = '#000000';
          ctx.fillRect(bx + 2, stripTop + bandH - 3, barW, 1.5);
          if (cellW >= 18) {
            ctx.fillText(`B${String(b + 1).padStart(2, '0')}`, bx + cellW * 0.5, stripTop + 5);
          }
        }

        // Bottom frequency scale ruler 0.50 .. 6.00 HZ
        const rulerY = stripTop + bandH + 2;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(padL, rulerY + 0.5);
        ctx.lineTo(padL + plotW, rulerY + 0.5);
        const tickCount = 10;
        for (let i = 0; i <= tickCount; i++) {
          const tx = padL + (i / tickCount) * plotW;
          ctx.moveTo(tx, rulerY);
          ctx.lineTo(tx, rulerY + 3.5);
        }
        ctx.stroke();

        // Pointer triangle for selected LFO rate
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.moveTo(selX, rulerY);
        ctx.lineTo(selX - 3, rulerY - 3.5);
        ctx.lineTo(selX + 3, rulerY - 3.5);
        ctx.closePath();
        ctx.fill();

        ctx.font = '6px "JetBrains Mono", "Liberation Mono", monospace';
        ctx.textBaseline = 'top';
        for (let i = 0; i <= tickCount; i++) {
          const val = (0.5 + i * 0.55).toFixed(2);
          const tx = padL + (i / tickCount) * plotW;
          ctx.textAlign = i === 0 ? 'left' : i === tickCount ? 'right' : 'center';
          ctx.fillText(i === tickCount ? `${val} HZ` : val, tx, rulerY + 4);
        }

        textAcc += dt;
        if (textAcc > 0.08 || dragging) {
          textAcc = 0;
          refreshLegend();
          const pkDb = metrics && Number.isFinite(metrics.peakDb) ? metrics.peakDb.toFixed(1) : '-96.0';
          elPkBand.textContent = `B${String(peakBand + 1).padStart(2, '0')} ${sel.rate.toFixed(2)} HZ`;
          elTopRight.textContent = `L${selectedLfo + 1} ${sel.rate.toFixed(2)}HZ · D${Math.round(sel.depth * 100)}% · PK ${pkDb}`;
          elBotRight.textContent = dragging
            ? `EDIT L${selectedLfo + 1}: ${sel.rate.toFixed(2)}HZ / ${Math.round(sel.depth * 100)}%`
            : `SEL L${selectedLfo + 1} · DRAG RATE/DEPTH`;
        }
      },
    };
  }

  // ---------------------------------------------------------------------------
  // M10: TETVISION · SECTOR MAP 21-B (MAP 4X5) — THE HERO
  // ---------------------------------------------------------------------------
  let m10Api = null;
  if (s10) {
    s10.innerHTML = `
      <div class="c2-col">
        <div class="c2-m10-map" data-el="map-host">
          <canvas data-el="map-base"></canvas>
          <canvas data-el="map-live"></canvas>
        </div>

        <div class="c2-m10-coords">
          <div class="c2-coord-grid">
            <div class="c2-coord-cell">
              <span class="c2-txt-b">LONGITUDE INPUT</span>
              <div class="c2-coord-val-line">
                <span class="c2-coord-num" data-el="lon-val">118.280000</span>
                <span class="c2-coord-unit">W</span>
              </div>
            </div>
            <div class="c2-coord-cell">
              <span class="c2-txt-b">LATITUDE INPUT</span>
              <div class="c2-coord-val-line">
                <span class="c2-coord-num" data-el="lat-val">34.335720</span>
                <span class="c2-coord-unit">N</span>
              </div>
            </div>
            <div class="c2-coord-cell">
              <span class="c2-txt-b">ELEVATION</span>
              <div class="c2-coord-val-line">
                <span class="c2-coord-num" data-el="elev-val">0879</span>
                <span class="c2-coord-unit">M ASL</span>
              </div>
            </div>
            <div class="c2-coord-cell">
              <span class="c2-txt-b">GRID REF</span>
              <div class="c2-coord-val-line">
                <span class="c2-coord-num" data-el="grid-num">003</span>
                <span class="c2-coord-unit" data-el="grid-zone">IN ZONE 3-2</span>
              </div>
            </div>
          </div>
          <div class="c2-coord-sub">
            <span class="c2-txt" data-el="sub-fc">CUTOFF 720 HZ</span>
            <span class="c2-txt" data-el="sub-dens">DENSITY 44%</span>
            <span class="c2-txt" data-el="sub-grain">GRAIN 11.2 /S</span>
            <span class="c2-txt" data-el="sub-mode">MODE LPF</span>
            <span class="c2-txt" data-el="sub-q">Q 17.7</span>
          </div>
        </div>

        <div class="c2-m10-prof">
          <div class="c2-prof-hdr">
            <span class="c2-txt-b" data-el="prof-title">TERRAIN PROFILE · SCAN ROW 07 · LAT 34.3357</span>
            <span class="c2-txt" data-el="prof-eq">PEAK 2053 M · CUTOFF 720 HZ</span>
          </div>
          <div class="c2-canvas-wrap" data-el="prof-wrap" style="cursor:crosshair;touch-action:none;">
            <canvas data-el="prof-cv"></canvas>
          </div>
          <div class="c2-prof-foot">
            <span class="c2-txt">ELEV 140-2460 M · CONTOUR ${CONTOUR_LEVELS} LVLS</span>
            <div class="c2-row" style="gap:9px;">
              <button type="button" class="c2-chk-btn" data-fmode="lowpass">
                <span class="c2-chk-box on" data-fbox="lowpass"></span>
                <span>LPF</span>
              </button>
              <button type="button" class="c2-chk-btn" data-fmode="bandpass">
                <span class="c2-chk-box" data-fbox="bandpass"></span>
                <span>BPF</span>
              </button>
              <button type="button" class="c2-chk-btn" data-fmode="highpass">
                <span class="c2-chk-box" data-fbox="highpass"></span>
                <span>HPF</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    const mapHost = s10.querySelector('[data-el="map-host"]');
    const mapBase = s10.querySelector('[data-el="map-base"]');
    const mapLive = s10.querySelector('[data-el="map-live"]');
    const profWrap = s10.querySelector('[data-el="prof-wrap"]');
    const profCv = s10.querySelector('[data-el="prof-cv"]');

    const elLon = s10.querySelector('[data-el="lon-val"]');
    const elLat = s10.querySelector('[data-el="lat-val"]');
    const elElev = s10.querySelector('[data-el="elev-val"]');
    const elGridNum = s10.querySelector('[data-el="grid-num"]');
    const elGridZone = s10.querySelector('[data-el="grid-zone"]');
    const elSubFc = s10.querySelector('[data-el="sub-fc"]');
    const elSubDens = s10.querySelector('[data-el="sub-dens"]');
    const elSubGrain = s10.querySelector('[data-el="sub-grain"]');
    const elSubMode = s10.querySelector('[data-el="sub-mode"]');
    const elSubQ = s10.querySelector('[data-el="sub-q"]');
    const elProfTitle = s10.querySelector('[data-el="prof-title"]');
    const elProfEq = s10.querySelector('[data-el="prof-eq"]');
    const fBoxes = {
      lowpass: s10.querySelector('[data-fbox="lowpass"]'),
      bandpass: s10.querySelector('[data-fbox="bandpass"]'),
      highpass: s10.querySelector('[data-fbox="highpass"]'),
    };

    const offscreenBase = document.createElement('canvas');
    let mapRect = { x: 16, y: 14, w: 100, h: 100 };
    let mapDims = { w: 1, h: 1, dpr: 1 };
    let profDims = { w: 1, h: 1, dpr: 1 };
    let baseRenderedKey = '';
    let hatchPatProf = null;

    // Grain blip pool (pure #000 crosshair size decay, zero alpha)
    const activeBlips = [];
    const unsubGrain = store.on('grain', (p) => {
      if (!p) return;
      activeBlips.push({
        x: clamp(p.x ?? store.state.topoX, 0, 1),
        y: clamp(p.y ?? store.state.topoY, 0, 1),
        life: 1.0,
      });
      if (activeBlips.length > 48) activeBlips.shift();
    });
    cleanups.push(unsubGrain);

    const unsubReset = store.on('reset', () => {
      activeBlips.length = 0;
    });
    cleanups.push(unsubReset);

    const refreshFilterBoxes = () => {
      const m = store.state.filterMode || 'lowpass';
      fBoxes.lowpass.classList.toggle('on', m === 'lowpass');
      fBoxes.bandpass.classList.toggle('on', m === 'bandpass');
      fBoxes.highpass.classList.toggle('on', m === 'highpass');
    };
    refreshFilterBoxes();

    s10.querySelectorAll('[data-fmode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        store.set('filterMode', btn.dataset.fmode);
        refreshFilterBoxes();
      });
    });

    function computeMapBox(w, h) {
      const padL = 17;
      const padR = 17;
      const padT = 14;
      const padB = 13;
      return {
        x: padL,
        y: padT,
        w: Math.max(20, w - padL - padR),
        h: Math.max(20, h - padT - padB),
      };
    }

    function renderBaseMap(w, h, dpr) {
      const key = `${w}x${h}@${dpr}`;
      if (key === baseRenderedKey) return;
      baseRenderedKey = key;

      offscreenBase.width = Math.round(w * dpr);
      offscreenBase.height = Math.round(h * dpr);
      const ctx = offscreenBase.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      const m = computeMapBox(w, h);
      mapRect = m;

      // Clip interior & stroke dense Marching Squares contours
      ctx.save();
      ctx.beginPath();
      ctx.rect(m.x, m.y, m.w, m.h);
      ctx.clip();

      ctx.strokeStyle = '#000000';
      ctx.lineCap = 'square';
      ctx.lineJoin = 'miter';

      // Secondary contours at 0.62px pure #000
      ctx.lineWidth = 0.62;
      ctx.beginPath();
      const minor = contourField.minor;
      for (let i = 0; i < minor.length; i += 4) {
        ctx.moveTo(m.x + minor[i] * m.w, m.y + minor[i + 1] * m.h);
        ctx.lineTo(m.x + minor[i + 2] * m.w, m.y + minor[i + 3] * m.h);
      }
      ctx.stroke();

      // Index contours (every 5th level) at 1.28px pure #000
      ctx.lineWidth = 1.28;
      ctx.beginPath();
      const idxArr = contourField.index;
      for (let i = 0; i < idxArr.length; i += 4) {
        ctx.moveTo(m.x + idxArr[i] * m.w, m.y + idxArr[i + 1] * m.h);
        ctx.lineTo(m.x + idxArr[i + 2] * m.w, m.y + idxArr[i + 3] * m.h);
      }
      ctx.stroke();

      // Fine internal registration crosshairs (+)
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      for (let ci = 3; ci < 18; ci += 3) {
        for (let ri = 2; ri < 14; ri += 3) {
          const cx = m.x + (ci / 18) * m.w;
          const cy = m.y + (ri / 14) * m.h;
          ctx.moveTo(cx - 3.5, cy);
          ctx.lineTo(cx + 3.5, cy);
          ctx.moveTo(cx, cy - 3.5);
          ctx.lineTo(cx, cy + 3.5);
        }
      }
      ctx.stroke();

      // White-backed summit peak markers
      const drawPeakTag = (pk, label) => {
        const px = m.x + pk.u * m.w;
        const py = m.y + pk.v * m.h;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px - 4, py - 4, 8, 8);
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 0.9;
        ctx.strokeRect(px - 4, py - 4, 8, 8);
        ctx.beginPath();
        ctx.moveTo(px, py - 2.2);
        ctx.lineTo(px + 2.2, py + 2);
        ctx.lineTo(px - 2.2, py + 2);
        ctx.closePath();
        ctx.fillStyle = '#000000';
        ctx.fill();

        const normPk = clamp(pk.val / Math.max(1e-4, contourField.maxV), 0, 1);
        const elev = Math.round(140 + normPk * 2320);
        const tag = `${label} ${elev}`;
        ctx.font = 'bold 6px "JetBrains Mono", "Liberation Mono", monospace';
        const tw = ctx.measureText(tag).width + 4;
        const tx = px + 6 + tw > m.x + m.w - 2 ? px - 6 - tw : px + 6;
        const ty = py - 4.5;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(tx, ty, tw, 8.5);
        ctx.lineWidth = 0.6;
        ctx.strokeRect(tx + 0.5, ty + 0.5, tw - 1, 7.5);
        ctx.fillStyle = '#000000';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, tx + 2, ty + 4.5);
      };
      drawPeakTag(contourField.pk1, 'PK-A');
      drawPeakTag(contourField.pk2, 'PK-B');

      // Minimal corner north arrow / sector stamp (white knocked out)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(m.x + 4, m.y + 4, 16, 10);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 0.6;
      ctx.strokeRect(m.x + 4.5, m.y + 4.5, 15, 9);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 6px "JetBrains Mono", "Liberation Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('N^', m.x + 12, m.y + 9.3);

      ctx.restore();

      // Map frame border
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1.0;
      ctx.strokeRect(Math.round(m.x) + 0.5, Math.round(m.y) + 0.5, Math.round(m.w) - 1, Math.round(m.h) - 1);

      // Column headers A..R (top & bottom) + tiny ticks/triangles
      ctx.font = 'bold 6.5px "JetBrains Mono", "Liberation Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      ctx.lineWidth = 0.65;
      for (let i = 0; i < 18; i++) {
        const cx = m.x + ((i + 0.5) / 18) * m.w;
        const bx = m.x + (i / 18) * m.w;

        ctx.textBaseline = 'bottom';
        ctx.fillText(COL_LABELS[i], cx, m.y - 4);
        ctx.textBaseline = 'top';
        ctx.fillText(COL_LABELS[i], cx, m.y + m.h + 3.5);

        // Ticks on boundary lines
        ctx.beginPath();
        ctx.moveTo(bx, m.y - 2.5);
        ctx.lineTo(bx, m.y);
        ctx.moveTo(bx, m.y + m.h);
        ctx.lineTo(bx, m.y + m.h + 2.5);
        ctx.stroke();

        // Tiny triangle indicator on top edge
        ctx.beginPath();
        ctx.moveTo(cx, m.y - 0.5);
        ctx.lineTo(cx - 1.8, m.y - 3);
        ctx.lineTo(cx + 1.8, m.y - 3);
        ctx.closePath();
        ctx.fill();
      }
      // Final right boundary tick
      ctx.beginPath();
      ctx.moveTo(m.x + m.w, m.y - 2.5);
      ctx.lineTo(m.x + m.w, m.y);
      ctx.moveTo(m.x + m.w, m.y + m.h);
      ctx.lineTo(m.x + m.w, m.y + m.h + 2.5);
      ctx.stroke();

      // Row headers 01..14 (left & right) + ticks
      ctx.font = 'bold 6px "JetBrains Mono", "Liberation Mono", monospace';
      ctx.textBaseline = 'middle';
      for (let j = 0; j < 14; j++) {
        const cy = m.y + ((j + 0.5) / 14) * m.h;
        const by = m.y + (j / 14) * m.h;

        ctx.textAlign = 'right';
        ctx.fillText(ROW_LABELS[j], m.x - 3.5, cy);
        ctx.textAlign = 'left';
        ctx.fillText(ROW_LABELS[j], m.x + m.w + 3.5, cy);

        ctx.beginPath();
        ctx.moveTo(m.x - 2.5, by);
        ctx.lineTo(m.x, by);
        ctx.moveTo(m.x + m.w, by);
        ctx.lineTo(m.x + m.w + 2.5, by);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(m.x - 2.5, m.y + m.h);
      ctx.lineTo(m.x, m.y + m.h);
      ctx.moveTo(m.x + m.w, m.y + m.h);
      ctx.lineTo(m.x + m.w + 2.5, m.y + m.h);
      ctx.stroke();

      // Blit offscreen image into visible base canvas
      const bctx = mapBase.getContext('2d');
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.clearRect(0, 0, mapBase.width, mapBase.height);
      bctx.drawImage(offscreenBase, 0, 0);
    }

    // Map pointer interaction
    let mapDragging = false;
    let fakeBlipAcc = 0;

    function updateMapFromPointer(e, isDown = false) {
      const rect = mapHost.getBoundingClientRect();
      const u = clamp((e.clientX - rect.left - mapRect.x) / Math.max(1, mapRect.w), 0, 1);
      const v = clamp((e.clientY - rect.top - mapRect.y) / Math.max(1, mapRect.h), 0, 1);

      const trail = store.state.topoTrail;
      const last = trail.length ? trail[trail.length - 1] : null;
      if (!last || Math.hypot(u - last.x, v - last.y) > 0.015) {
        trail.push({ x: u, y: v });
        if (trail.length > 28) trail.shift();
      }

      store.patch({
        topoX: u,
        topoY: v,
        topoActive: true,
      });

      if (isDown) {
        const colIdx = clamp(Math.floor(u * 18), 0, 17);
        const rowIdx = clamp(Math.floor(v * 14), 0, 13);
        const midi = quantizeStepToMidi(1 - v, store.state.scaleIndex, 48, store.state.octave);
        store.pushDecodeChar(COL_LABELS[colIdx]);
        store.set('lastNoteName', midiToNoteName(midi));
        activeBlips.push({ x: u, y: v, life: 1.0 });
        if (activeBlips.length > 48) activeBlips.shift();

        const eng = getEngine?.();
        if (eng && typeof eng.triggerPluck === 'function' && store.state.audioInitialized) {
          eng.triggerPluck(midi, 0.56, 0.34, (u - 0.5) * 1.4);
        } else {
          ensureAudio?.()?.then((readyEng) => {
            if (readyEng && typeof readyEng.triggerPluck === 'function') {
              readyEng.triggerPluck(midi, 0.56, 0.34, (u - 0.5) * 1.4);
            }
          });
        }
        // Subtle marker log on row click
        void rowIdx;
      } else if (!store.state.audioInitialized) {
        // Immediate tactile blip feedback even before AudioContext starts
        fakeBlipAcc += 1;
        if (fakeBlipAcc % 3 === 0) {
          activeBlips.push({
            x: clamp(u + (Math.random() - 0.5) * 0.08, 0, 1),
            y: clamp(v + (Math.random() - 0.5) * 0.08, 0, 1),
            life: 0.9,
          });
          if (activeBlips.length > 48) activeBlips.shift();
        }
      }
    }

    mapHost.addEventListener('pointerdown', (e) => {
      mapDragging = true;
      mapHost.setPointerCapture(e.pointerId);
      updateMapFromPointer(e, true);
    });
    mapHost.addEventListener('pointermove', (e) => {
      if (!mapDragging) return;
      updateMapFromPointer(e, false);
    });
    const endMapDrag = (e) => {
      if (!mapDragging) return;
      mapDragging = false;
      store.set('topoActive', false);
      try { mapHost.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    mapHost.addEventListener('pointerup', endMapDrag);
    mapHost.addEventListener('pointercancel', endMapDrag);

    // Terrain Profile EQ pointer interaction (X = cutoff, Y = resonance)
    let profDragging = false;
    function updateProfFromPointer(e) {
      const rect = profWrap.getBoundingClientRect();
      const padL = 28;
      const padR = 8;
      const padT = 6;
      const padB = 13;
      const u = clamp((e.clientX - rect.left - padL) / Math.max(1, rect.width - padL - padR), 0, 1);
      const v = clamp((e.clientY - rect.top - padT) / Math.max(1, rect.height - padT - padB), 0, 1);
      store.patch({
        topoX: u,
        resonance: clamp(1 - v, 0.02, 0.99),
      });
    }

    profWrap.addEventListener('pointerdown', (e) => {
      profDragging = true;
      profWrap.setPointerCapture(e.pointerId);
      ensureAudio?.();
      updateProfFromPointer(e);
    });
    profWrap.addEventListener('pointermove', (e) => {
      if (!profDragging) return;
      updateProfFromPointer(e);
    });
    const endProfDrag = (e) => {
      if (!profDragging) return;
      profDragging = false;
      try { profWrap.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    profWrap.addEventListener('pointerup', endProfDrag);
    profWrap.addEventListener('pointercancel', endProfDrag);

    watchSize(mapHost, () => {
      const sb = syncCanvasSize(mapBase, mapHost);
      syncCanvasSize(mapLive, mapHost);
      mapDims = sb;
      baseRenderedKey = '';
      renderBaseMap(sb.w, sb.h, sb.dpr);
    });
    watchSize(profWrap, () => {
      profDims = syncCanvasSize(profCv, profWrap);
    });

    let readoutKey = '';

    m10Api = {
      tick(now, dt) {
        // Resize checks
        const sb = syncCanvasSize(mapBase, mapHost);
        syncCanvasSize(mapLive, mapHost);
        mapDims = sb;
        if (sb.resized || !baseRenderedKey) {
          renderBaseMap(sb.w, sb.h, sb.dpr);
        }
        const sp = syncCanvasSize(profCv, profWrap);
        profDims = sp;

        const st = store.state;
        const tx = clamp(st.topoX, 0, 1);
        const ty = clamp(st.topoY, 0, 1);
        const res = clamp(st.resonance, 0, 1);
        const fc = cutoffFromTopoX(tx);
        const qVal = 0.5 + res * 23.5;
        const mode = st.filterMode || 'lowpass';

        // 1. Draw Live Overlay Canvas over Sector Map
        const lctx = mapLive.getContext('2d');
        lctx.setTransform(mapDims.dpr, 0, 0, mapDims.dpr, 0, 0);
        lctx.clearRect(0, 0, mapDims.w, mapDims.h);

        const m = mapRect;
        const cx = m.x + tx * m.w;
        const cy = m.y + ty * m.h;

        lctx.save();
        lctx.beginPath();
        lctx.rect(m.x, m.y, m.w, m.h);
        lctx.clip();

        // Breadcrumb trail (pure #000 dashed polyline + tiny hollow squares)
        const trail = st.topoTrail;
        if (trail && trail.length > 1) {
          lctx.strokeStyle = '#000000';
          lctx.lineWidth = 0.9;
          lctx.setLineDash([2, 2]);
          lctx.beginPath();
          for (let i = 0; i < trail.length; i++) {
            const px = m.x + clamp(trail[i].x, 0, 1) * m.w;
            const py = m.y + clamp(trail[i].y, 0, 1) * m.h;
            if (i === 0) lctx.moveTo(px, py);
            else lctx.lineTo(px, py);
          }
          lctx.stroke();
          lctx.setLineDash([]);

          lctx.lineWidth = 0.7;
          for (let i = 0; i < trail.length - 1; i += 2) {
            const px = m.x + clamp(trail[i].x, 0, 1) * m.w;
            const py = m.y + clamp(trail[i].y, 0, 1) * m.h;
            lctx.fillStyle = '#ffffff';
            lctx.fillRect(px - 1.8, py - 1.8, 3.6, 3.6);
            lctx.strokeRect(px - 1.8, py - 1.8, 3.6, 3.6);
          }
        }

        // Grain flash blips (pure #000 fading by geometric size, NO alpha!)
        lctx.strokeStyle = '#000000';
        for (let i = activeBlips.length - 1; i >= 0; i--) {
          const b = activeBlips[i];
          b.life -= dt * 2.8;
          if (b.life <= 0) {
            activeBlips.splice(i, 1);
            continue;
          }
          const bx = m.x + b.x * m.w;
          const by = m.y + b.y * m.h;
          const arm = 1.5 + b.life * 6.0;
          lctx.lineWidth = b.life > 0.55 ? 1.1 : 0.7;
          lctx.beginPath();
          lctx.moveTo(bx - arm, by);
          lctx.lineTo(bx + arm, by);
          lctx.moveTo(bx, by - arm);
          lctx.lineTo(bx, by + arm);
          lctx.stroke();
          if (b.life > 0.62) {
            const box = 2 + b.life * 4;
            lctx.strokeRect(bx - box * 0.5, by - box * 0.5, box, box);
          }
        }

        // Full-width / full-height crosshair lines (with gap around reticle center)
        const gap = 8;
        lctx.lineWidth = 0.75;
        lctx.strokeStyle = '#000000';
        lctx.beginPath();
        lctx.moveTo(m.x, cy);
        lctx.lineTo(Math.max(m.x, cx - gap), cy);
        lctx.moveTo(Math.min(m.x + m.w, cx + gap), cy);
        lctx.lineTo(m.x + m.w, cy);

        lctx.moveTo(cx, m.y);
        lctx.lineTo(cx, Math.max(m.y, cy - gap));
        lctx.moveTo(cx, Math.min(m.y + m.h, cy + gap));
        lctx.lineTo(cx, m.y + m.h);
        lctx.stroke();

        // Square target reticle
        const rSz = st.topoActive ? 14 : 11;
        lctx.fillStyle = '#ffffff';
        lctx.fillRect(cx - rSz * 0.5, cy - rSz * 0.5, rSz, rSz);
        lctx.lineWidth = st.topoActive ? 1.25 : 1.0;
        lctx.strokeStyle = '#000000';
        lctx.strokeRect(cx - rSz * 0.5, cy - rSz * 0.5, rSz, rSz);
        // Center pip
        lctx.fillStyle = '#000000';
        lctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);

        // Micro inverted coordinate tag near reticle (edge-aware flip)
        const colIdx = clamp(Math.floor(tx * 18), 0, 17);
        const rowIdx = clamp(Math.floor(ty * 14), 0, 13);
        const rTag = `${COL_LABELS[colIdx]}${ROW_LABELS[rowIdx]} · ${formatCutoff(fc)}`;
        lctx.font = 'bold 6px "JetBrains Mono", "Liberation Mono", monospace';
        const rtw = lctx.measureText(rTag).width + 5;
        const tagX = cx + rSz * 0.5 + 4 + rtw > m.x + m.w ? cx - rSz * 0.5 - 4 - rtw : cx + rSz * 0.5 + 4;
        const tagY = cy - rSz * 0.5 - 11 < m.y ? cy + rSz * 0.5 + 2 : cy - rSz * 0.5 - 11;
        lctx.fillStyle = '#000000';
        lctx.fillRect(tagX, tagY, rtw, 9);
        lctx.fillStyle = '#ffffff';
        lctx.textAlign = 'left';
        lctx.textBaseline = 'middle';
        lctx.fillText(rTag, tagX + 2.5, tagY + 4.8);

        lctx.restore();

        // Tracking ruler pointers along bottom & right outer edges
        lctx.fillStyle = '#000000';
        lctx.beginPath();
        lctx.moveTo(cx, m.y + m.h + 0.5);
        lctx.lineTo(cx - 2.5, m.y + m.h + 3.8);
        lctx.lineTo(cx + 2.5, m.y + m.h + 3.8);
        lctx.closePath();
        lctx.fill();

        lctx.beginPath();
        lctx.moveTo(m.x + m.w + 0.5, cy);
        lctx.lineTo(m.x + m.w + 3.8, cy - 2.5);
        lctx.lineTo(m.x + m.w + 3.8, cy + 2.5);
        lctx.closePath();
        lctx.fill();

        // 2. Update 4 Live Numeric Coordinate Readouts Strip
        const rKey = `${tx.toFixed(3)}|${ty.toFixed(3)}|${res.toFixed(2)}|${mode}|${st.grainSize.toFixed(2)}`;
        if (rKey !== readoutKey) {
          readoutKey = rKey;
          const elevM = Math.round(140 + clamp(st.topoElev, 0, 1) * 2320);
          const zx = clamp(Math.floor(tx * 5) + 1, 1, 5);
          const zy = clamp(Math.floor(ty * 4) + 1, 1, 4);
          const cellNum = rowIdx * 18 + colIdx + 1;
          const grainRate = (2.5 + ty * 22 + (1 - st.grainSize) * 14).toFixed(1);

          elLon.textContent = formatLon(tx).slice(0, -2);
          elLat.textContent = formatLat(ty).slice(0, -2);
          elElev.textContent = String(elevM).padStart(4, '0');
          elGridNum.textContent = String(cellNum).padStart(3, '0');
          elGridZone.textContent = `IN ZONE ${zx}-${zy}`;

          elSubFc.textContent = `CUTOFF ${formatCutoff(fc)} HZ`;
          elSubDens.textContent = `DENSITY ${Math.round(ty * 100)}%`;
          elSubGrain.textContent = `GRAIN ${grainRate} /S`;
          elSubMode.textContent = `MODE ${filterModeShort(mode)}`;
          elSubQ.textContent = `Q ${qVal.toFixed(1)}`;
          elProfTitle.textContent = `TERRAIN PROFILE · SCAN ROW ${ROW_LABELS[rowIdx]} · LAT ${formatLat(ty).slice(0, 7)}`;
          refreshFilterBoxes();
        }

        // 3. Draw TERRAIN PROFILE Interactive EQ / Filter Curve
        const pctx = profCv.getContext('2d');
        const { w: pw, h: ph, dpr: pdpr } = profDims;
        pctx.setTransform(pdpr, 0, 0, pdpr, 0, 0);
        pctx.fillStyle = '#ffffff';
        pctx.fillRect(0, 0, pw, ph);

        if (!hatchPatProf) hatchPatProf = makeHatchPattern(pctx, 6);

        const padL = 28;
        const padR = 8;
        const padT = 6;
        const padB = 13;
        const gx = padL;
        const gy = padT;
        const gw = Math.max(40, pw - padL - padR);
        const gh = Math.max(20, ph - padT - padB);
        const gBot = gy + gh;

        // Horizontal Y-axis dashed guides + labels (2460..140)
        const yTicks = [2460, 1880, 1300, 720, 140];
        pctx.font = 'bold 6px "JetBrains Mono", "Liberation Mono", monospace';
        pctx.textAlign = 'right';
        pctx.textBaseline = 'middle';
        pctx.fillStyle = '#000000';
        pctx.strokeStyle = '#000000';

        for (let i = 0; i < yTicks.length; i++) {
          const fy = gy + (i / (yTicks.length - 1)) * gh;
          pctx.fillText(String(yTicks[i]), gx - 3, fy);
          pctx.lineWidth = 0.5;
          pctx.setLineDash([1, 3]);
          pctx.beginPath();
          pctx.moveTo(gx, Math.round(fy) + 0.5);
          pctx.lineTo(gx + gw, Math.round(fy) + 0.5);
          pctx.stroke();
        }
        pctx.setLineDash([]);

        // Compute terrain elevation slice along v = ty
        const samples = 110;
        const elevPts = new Float32Array(samples);
        let peakIdx = 0;
        let peakElev = -1;
        for (let i = 0; i < samples; i++) {
          const u = i / (samples - 1);
          const ev = terrainElevation(u, ty);
          elevPts[i] = ev;
          if (ev > peakElev) {
            peakElev = ev;
            peakIdx = i;
          }
        }

        // Compute master resonant Filter/EQ frequency response curve
        const eqY = new Float32Array(samples);
        const dbMin = -28;
        const dbMax = 24;
        for (let i = 0; i < samples; i++) {
          const u = i / (samples - 1);
          const freq = cutoffFromTopoX(u);
          const db = filterResponseDb(freq, fc, qVal, mode);
          const norm = clamp((db - dbMin) / (dbMax - dbMin), 0, 1);
          eqY[i] = gBot - norm * gh;
        }

        // Pure black 45° hatched area under EQ curve (especially crisp under peak/passband)
        pctx.save();
        pctx.beginPath();
        pctx.rect(gx, gy, gw, gh);
        pctx.clip();

        pctx.beginPath();
        pctx.moveTo(gx, gBot);
        for (let i = 0; i < samples; i++) {
          pctx.lineTo(gx + (i / (samples - 1)) * gw, eqY[i]);
        }
        pctx.lineTo(gx + gw, gBot);
        pctx.closePath();
        pctx.fillStyle = hatchPatProf;
        pctx.fill();

        // Terrain cross-section polyline (white tiny halo only where clean? No: crisp 0.75px line + peak marker)
        pctx.strokeStyle = '#ffffff';
        pctx.lineWidth = 2.0;
        pctx.beginPath();
        for (let i = 0; i < samples; i++) {
          const x = gx + (i / (samples - 1)) * gw;
          const y = gBot - elevPts[i] * gh;
          if (i === 0) pctx.moveTo(x, y);
          else pctx.lineTo(x, y);
        }
        pctx.stroke();

        pctx.strokeStyle = '#000000';
        pctx.lineWidth = 0.7;
        pctx.beginPath();
        for (let i = 0; i < samples; i++) {
          const x = gx + (i / (samples - 1)) * gw;
          const y = gBot - elevPts[i] * gh;
          if (i === 0) pctx.moveTo(x, y);
          else pctx.lineTo(x, y);
        }
        pctx.stroke();

        // Bold 1.25px master resonant filter curve
        pctx.strokeStyle = '#000000';
        pctx.lineWidth = 1.25;
        pctx.beginPath();
        for (let i = 0; i < samples; i++) {
          const x = gx + (i / (samples - 1)) * gw;
          if (i === 0) pctx.moveTo(x, eqY[i]);
          else pctx.lineTo(x, eqY[i]);
        }
        pctx.stroke();

        // Terrain PEAK vertical dashed marker + label
        const pkX = gx + (peakIdx / (samples - 1)) * gw;
        const pkY = gBot - peakElev * gh;
        const pkM = Math.round(140 + peakElev * 2320);
        pctx.strokeStyle = '#000000';
        pctx.lineWidth = 0.65;
        pctx.setLineDash([2, 2]);
        pctx.beginPath();
        pctx.moveTo(pkX, gy + 10);
        pctx.lineTo(pkX, gBot);
        pctx.stroke();
        pctx.setLineDash([]);
        pctx.fillStyle = '#000000';
        pctx.fillRect(pkX - 1.5, pkY - 1.5, 3, 3);

        // White-backed bordered PEAK label
        const pkLbl = `PEAK ${pkM}M`;
        pctx.font = 'bold 6.5px "JetBrains Mono", "Liberation Mono", monospace';
        const pkw = pctx.measureText(pkLbl).width + 6;
        const pkLblX = clamp(pkX - pkw * 0.5, gx + 1, gx + gw - pkw - 1);
        pctx.fillStyle = '#ffffff';
        pctx.fillRect(pkLblX, gy + 1, pkw, 9.5);
        pctx.lineWidth = 0.75;
        pctx.strokeStyle = '#000000';
        pctx.strokeRect(pkLblX, gy + 1, pkw, 9.5);
        pctx.fillStyle = '#000000';
        pctx.textAlign = 'left';
        pctx.textBaseline = 'middle';
        pctx.fillText(pkLbl, pkLblX + 3, gy + 6);

        // Active Cutoff vertical dashed line & draggable handle
        const fcX = gx + tx * gw;
        const fcDb = filterResponseDb(fc, fc, qVal, mode);
        const fcY = gBot - clamp((fcDb - dbMin) / (dbMax - dbMin), 0, 1) * gh;
        pctx.strokeStyle = '#000000';
        pctx.lineWidth = 0.85;
        pctx.setLineDash([3, 2]);
        pctx.beginPath();
        pctx.moveTo(fcX, gy);
        pctx.lineTo(fcX, gBot);
        pctx.stroke();
        pctx.setLineDash([]);

        // Resonance/Cutoff handle square
        pctx.fillStyle = profDragging ? '#000000' : '#ffffff';
        pctx.fillRect(fcX - 3.5, fcY - 3.5, 7, 7);
        pctx.lineWidth = 1.0;
        pctx.strokeRect(fcX - 3.5, fcY - 3.5, 7, 7);

        pctx.restore();

        // Outer graph frame border
        pctx.strokeStyle = '#000000';
        pctx.lineWidth = 0.9;
        pctx.strokeRect(Math.round(gx) + 0.5, Math.round(gy) + 0.5, Math.round(gw) - 1, Math.round(gh) - 1);

        // Bottom A..R ticks & labels
        pctx.font = 'bold 6px "JetBrains Mono", "Liberation Mono", monospace';
        pctx.textAlign = 'center';
        pctx.textBaseline = 'top';
        pctx.fillStyle = '#000000';
        pctx.lineWidth = 0.65;
        pctx.beginPath();
        for (let i = 0; i < 18; i++) {
          const lx = gx + ((i + 0.5) / 18) * gw;
          const bx = gx + (i / 18) * gw;
          pctx.moveTo(bx, gBot);
          pctx.lineTo(bx, gBot + 2.5);
          pctx.fillText(COL_LABELS[i], lx, gBot + 3);
        }
        pctx.moveTo(gx + gw, gBot);
        pctx.lineTo(gx + gw, gBot + 2.5);
        pctx.stroke();

        // Update top right EQ readout (throttled cleanly by key)
        elProfEq.textContent = `PEAK ${pkM}M · FC ${formatCutoff(fc)} · Q ${qVal.toFixed(1)}`;
        void now;
      },
    };
  }

  // ---------------------------------------------------------------------------
  // M11: WIND SYSTEM (W4)
  // ---------------------------------------------------------------------------
  let m11Api = null;
  if (s11) {
    s11.innerHTML = `
      <div class="c2-m11-wrap">
        <div class="c2-m11-dial" data-el="dial-wrap" title="Drag vertically: detune cents">
          <canvas data-el="dial-cv"></canvas>
        </div>
        <div class="c2-m11-vals">
          <div class="c2-m11-drag" data-drag="detune" title="Drag vertically: detune cents">
            <span class="c2-txt-b">DETUNE CT</span>
            <span class="c2-m11-big" data-el="det-val">037</span>
          </div>
          <div class="c2-m11-drag" data-drag="drift" title="Drag vertically: drift %">
            <span class="c2-txt-b">DRIFT %</span>
            <span class="c2-m11-med" data-el="drift-val">48.0</span>
          </div>
          <span class="c2-txt" data-el="w-foot">L2 LIVE · ±CT</span>
        </div>
      </div>
    `;

    const dialWrap = s11.querySelector('[data-el="dial-wrap"]');
    const dialCv = s11.querySelector('[data-el="dial-cv"]');
    const elDet = s11.querySelector('[data-el="det-val"]');
    const elDrift = s11.querySelector('[data-el="drift-val"]');
    const elFoot = s11.querySelector('[data-el="w-foot"]');

    let dialDims = { w: 1, h: 1, dpr: 1 };
    let activeDrag = null;
    let dragStartY = 0;
    let dragStartVal = 0;

    const attachVerticalDrag = (el, getVal, setVal) => {
      el.addEventListener('pointerdown', (e) => {
        activeDrag = setVal;
        dragStartY = e.clientY;
        dragStartVal = getVal();
        el.setPointerCapture(e.pointerId);
        ensureAudio?.();
      });
      el.addEventListener('pointermove', (e) => {
        if (activeDrag !== setVal) return;
        const dy = dragStartY - e.clientY;
        setVal(dragStartVal, dy);
      });
      const end = (e) => {
        if (activeDrag !== setVal) return;
        activeDrag = null;
        try { el.releasePointerCapture(e.pointerId); } catch (_) {}
      };
      el.addEventListener('pointerup', end);
      el.addEventListener('pointercancel', end);
    };

    const setDetune = (startVal, dy) => {
      store.set('detuneCents', Math.round(clamp(startVal + dy * 0.75, 0, 100)));
    };
    const setDrift = (startVal, dy) => {
      store.set('driftAmount', Number(clamp(startVal + dy * 0.008, 0, 1).toFixed(3)));
    };

    attachVerticalDrag(dialWrap, () => store.state.detuneCents, setDetune);
    attachVerticalDrag(s11.querySelector('[data-drag="detune"]'), () => store.state.detuneCents, setDetune);
    attachVerticalDrag(s11.querySelector('[data-drag="drift"]'), () => store.state.driftAmount, setDrift);

    watchSize(dialWrap, () => {
      dialDims = syncCanvasSize(dialCv, dialWrap);
    });

    m11Api = {
      tick() {
        dialDims = syncCanvasSize(dialCv, dialWrap);
        const { w, h, dpr } = dialDims;
        const ctx = dialCv.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);

        const det = clamp(store.state.detuneCents, 0, 100);
        const drift = clamp(store.state.driftAmount, 0, 1);
        const lfoMod = store.state.lfos[1]?.enabled ? store.state.lfos[1].value : 0;

        // Right-opening half-arc compass dial centered near left edge
        const cx = 8;
        const cy = h * 0.5;
        const r = Math.max(18, Math.min(w - 22, h * 0.42));

        ctx.strokeStyle = '#000000';
        // Outer semicircle arc (-90 deg to +90 deg)
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(cx, cy, r, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();

        // Inner dashed arc
        ctx.lineWidth = 0.55;
        ctx.setLineDash([2, 2]);
        ctx.beginPath();
        ctx.arc(cx, cy, r * 0.68, -Math.PI * 0.5, Math.PI * 0.5);
        ctx.stroke();
        ctx.setLineDash([]);

        // Center vertical spine line
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(cx, cy - r - 3);
        ctx.lineTo(cx, cy + r + 3);
        ctx.stroke();

        // Radial ticks 000..180
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        for (let deg = 0; deg <= 180; deg += 10) {
          const rad = ((deg - 90) * Math.PI) / 180;
          const major = deg % 30 === 0;
          const inner = r - (major ? 5.5 : 2.8);
          ctx.moveTo(cx + Math.cos(rad) * inner, cy + Math.sin(rad) * inner);
          ctx.lineTo(cx + Math.cos(rad) * r, cy + Math.sin(rad) * r);
        }
        ctx.stroke();

        // Degree annotations 000, 090, 180
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 5.8px "JetBrains Mono", "Liberation Mono", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText('000', cx + 3, cy - r - 1);
        ctx.textBaseline = 'middle';
        ctx.fillText('090', cx + r + 2, cy);
        ctx.textBaseline = 'top';
        ctx.fillText('180', cx + 3, cy + r + 1);

        // Live radial needle driven by detuneCents + subtle drift flutter
        const degVal = clamp((det / 100) * 180 + lfoMod * drift * 18, 0, 180);
        const nRad = ((degVal - 90) * Math.PI) / 180;
        const nx = cx + Math.cos(nRad) * (r - 2);
        const ny = cy + Math.sin(nRad) * (r - 2);

        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        // Arrowhead tip
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(nx, ny, 2.0, 0, Math.PI * 2);
        ctx.fill();

        // Pivot circle
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx, cy, 3.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 1.0;
        ctx.stroke();

        // Update readouts
        elDet.textContent = String(Math.round(det)).padStart(3, '0');
        elDrift.textContent = (drift * 100).toFixed(1);
        elFoot.textContent = `HDG ${String(Math.round(degVal)).padStart(3, '0')}°`;
      },
    };
  }

  // ---------------------------------------------------------------------------
  // M12: NAV FIX · HEADING (HDG 20)
  // ---------------------------------------------------------------------------
  let m12Api = null;
  if (s12) {
    s12.innerHTML = `
      <div class="c2-col">
        <div class="c2-m12-tape" data-el="tape-wrap" title="Drag horizontally: pitch bend (double-click to reset)">
          <canvas data-el="tape-cv"></canvas>
        </div>
        <div class="c2-m12-grid">
          <div class="c2-m12-row1">
            <div class="c2-m12-cell">
              <span class="c2-txt-b">CUTOFF</span>
              <span class="c2-m12-big" data-el="m12-fc">720</span>
            </div>
            <div class="c2-m12-cell">
              <span class="c2-txt-b">OCT</span>
              <div class="c2-row" style="justify-content:space-between;gap:2px;">
                <button type="button" class="c2-mini-btn" data-el="oct-dn">-</button>
                <span class="c2-m12-big" data-el="m12-oct" style="transform-origin:center;">0</span>
                <button type="button" class="c2-mini-btn" data-el="oct-up">+</button>
              </div>
            </div>
            <div class="c2-m12-cell">
              <span class="c2-txt-b">SCALE</span>
              <button type="button" class="c2-mini-btn" data-el="scale-btn" style="text-align:center;width:100%;">MINOR</button>
            </div>
          </div>
          <div class="c2-m12-row2">
            <div class="c2-row" style="gap:3px;min-width:0;">
              <span class="c2-txt-b">PRE</span>
              <button type="button" class="c2-mini-btn" data-el="pre-dn">&lt;</button>
              <span class="c2-txt-b" data-el="pre-idx">01</span>
              <button type="button" class="c2-mini-btn" data-el="pre-up">&gt;</button>
            </div>
            <span class="c2-txt-b" data-el="pre-name" style="overflow:hidden;text-overflow:ellipsis;">DRONE 21-B</span>
          </div>
        </div>
      </div>
    `;

    const tapeWrap = s12.querySelector('[data-el="tape-wrap"]');
    const tapeCv = s12.querySelector('[data-el="tape-cv"]');
    const elFc = s12.querySelector('[data-el="m12-fc"]');
    const elOct = s12.querySelector('[data-el="m12-oct"]');
    const elScaleBtn = s12.querySelector('[data-el="scale-btn"]');
    const elPreIdx = s12.querySelector('[data-el="pre-idx"]');
    const elPreName = s12.querySelector('[data-el="pre-name"]');

    s12.querySelector('[data-el="oct-dn"]').addEventListener('click', () => {
      store.set('octave', Math.max(-2, store.state.octave - 1));
    });
    s12.querySelector('[data-el="oct-up"]').addEventListener('click', () => {
      store.set('octave', Math.min(2, store.state.octave + 1));
    });
    elScaleBtn.addEventListener('click', () => {
      store.set('scaleIndex', (store.state.scaleIndex + 1) % SCALE_NAMES.length);
    });
    s12.querySelector('[data-el="pre-dn"]').addEventListener('click', () => {
      ensureAudio?.();
      store.loadPreset(store.state.presetIndex - 1);
    });
    s12.querySelector('[data-el="pre-up"]').addEventListener('click', () => {
      ensureAudio?.();
      store.loadPreset(store.state.presetIndex + 1);
    });

    // Drag horizontally on tape compass for pitchBend
    let tapeDragging = false;
    let tapeStartX = 0;
    let tapeStartBend = 0;
    tapeWrap.addEventListener('pointerdown', (e) => {
      tapeDragging = true;
      tapeStartX = e.clientX;
      tapeStartBend = store.state.pitchBend || 0;
      tapeWrap.setPointerCapture(e.pointerId);
      ensureAudio?.();
    });
    tapeWrap.addEventListener('pointermove', (e) => {
      if (!tapeDragging) return;
      const dx = e.clientX - tapeStartX;
      store.set('pitchBend', Number(clamp(tapeStartBend - dx / 90, -1, 1).toFixed(3)));
    });
    const endTape = (e) => {
      if (!tapeDragging) return;
      tapeDragging = false;
      try { tapeWrap.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    tapeWrap.addEventListener('pointerup', endTape);
    tapeWrap.addEventListener('pointercancel', endTape);
    tapeWrap.addEventListener('dblclick', () => {
      store.set('pitchBend', 0);
    });

    let tapeDims = { w: 1, h: 1, dpr: 1 };
    watchSize(tapeWrap, () => {
      tapeDims = syncCanvasSize(tapeCv, tapeWrap);
    });

    m12Api = {
      tick() {
        tapeDims = syncCanvasSize(tapeCv, tapeWrap);
        const { w, h, dpr } = tapeDims;
        const ctx = tapeCv.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);

        const st = store.state;
        const oct = st.octave || 0;
        const bend = clamp(st.pitchBend || 0, -1, 1);
        const centerSemitone = oct * 12 + bend * 12;
        const headingDeg = ((180 + centerSemitone * 3.5) % 360 + 360) % 360;

        // Top boxed heading callout
        const boxW = Math.min(62, Math.max(40, w * 0.26));
        const boxH = Math.min(13, Math.max(10, h * 0.28));
        const midX = w * 0.5;
        const boxY = 3;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 0.85;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(midX - boxW * 0.5, boxY, boxW, boxH);
        ctx.strokeRect(Math.round(midX - boxW * 0.5) + 0.5, Math.round(boxY) + 0.5, Math.round(boxW), Math.round(boxH));

        ctx.fillStyle = '#000000';
        ctx.font = 'bold 6.5px "JetBrains Mono", "Liberation Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const noteTag = midiToNoteName(60 + Math.round(centerSemitone));
        ctx.fillText(`${Math.round(headingDeg)}° ${noteTag}`, midX, boxY + boxH * 0.5 + 0.5);

        // Sliding compass tape strip
        const stripTop = boxY + boxH + 5;
        const stripBot = h - 4;
        const stripMid = (stripTop + stripBot) * 0.5;

        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(4, stripTop + 0.5);
        ctx.lineTo(w - 4, stripTop + 0.5);
        ctx.moveTo(4, stripBot + 0.5);
        ctx.lineTo(w - 4, stripBot + 0.5);
        ctx.stroke();

        // Draw ticks spanning ±32 semitones / degrees smoothly around centerSemitone
        const pxPerUnit = Math.max(5.5, w / 44);
        const startU = Math.floor(centerSemitone - w / (2 * pxPerUnit)) - 1;
        const endU = Math.ceil(centerSemitone + w / (2 * pxPerUnit)) + 1;

        ctx.save();
        ctx.beginPath();
        ctx.rect(4, stripTop - 3, w - 8, stripBot - stripTop + 6);
        ctx.clip();

        ctx.font = 'bold 5.8px "JetBrains Mono", "Liberation Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 0.65;
        for (let u = startU; u <= endU; u++) {
          const x = midX + (u - centerSemitone) * pxPerUnit;
          const isOct = ((u % 12) + 12) % 12 === 0;
          const isFifth = ((u % 12) + 12) % 12 === 7;
          ctx.beginPath();
          if (isOct) {
            ctx.moveTo(x, stripTop);
            ctx.lineTo(x, stripTop + 5.5);
            ctx.moveTo(x, stripBot - 5.5);
            ctx.lineTo(x, stripBot);
          } else if (isFifth) {
            ctx.moveTo(x, stripTop);
            ctx.lineTo(x, stripTop + 4);
            ctx.moveTo(x, stripBot - 4);
            ctx.lineTo(x, stripBot);
          } else {
            ctx.moveTo(x, stripTop);
            ctx.lineTo(x, stripTop + 2.5);
            ctx.moveTo(x, stripBot - 2.5);
            ctx.lineTo(x, stripBot);
          }
          ctx.stroke();

          if (isOct) {
            const lbl = `${midiToNoteName(60 + u)}`;
            ctx.fillText(lbl, x, stripMid + 0.5);
          } else if (isFifth) {
            ctx.fillText('G', x, stripMid + 0.5);
          }
        }
        ctx.restore();

        // Center pointer triangle (top & bottom)
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.moveTo(midX, stripTop + 1);
        ctx.lineTo(midX - 3, stripTop - 3.5);
        ctx.lineTo(midX + 3, stripTop - 3.5);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(midX, stripBot - 1);
        ctx.lineTo(midX - 2.5, stripBot + 2.8);
        ctx.lineTo(midX + 2.5, stripBot + 2.8);
        ctx.closePath();
        ctx.fill();

        // Update crisp boxed controls
        const fc = cutoffFromTopoX(st.topoX);
        elFc.textContent = formatCutoff(fc);
        elOct.textContent = oct > 0 ? `+${oct}` : String(oct);
        elScaleBtn.textContent = SCALE_NAMES[st.scaleIndex % SCALE_NAMES.length] || 'MINOR';
        const pIdx = ((st.presetIndex % st.presets.length) + st.presets.length) % st.presets.length;
        elPreIdx.textContent = String(pIdx + 1).padStart(2, '0');
        elPreName.textContent = st.presets[pIdx]?.name || 'INIT';
      },
    };
  }

  return {
    tick(now, dt, metrics) {
      if (m09Api) m09Api.tick(now, dt, metrics);
      if (m10Api) m10Api.tick(now, dt, metrics);
      if (m11Api) m11Api.tick(now, dt, metrics);
      if (m12Api) m12Api.tick(now, dt, metrics);
    },
    destroy() {
      for (const fn of cleanups) {
        try { fn(); } catch (_) {}
      }
      for (const ro of resizeObservers) {
        try { ro.disconnect(); } catch (_) {}
      }
    },
  };
}
