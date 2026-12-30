// TET-166 Column 1 Modules: m01..m08
// Strict Monochrome CAD: #FFFFFF background, #000000 ink ONLY. Zero grays, zero gradients, zero shadows.

import { midiToNoteName, quantizeStepToMidi } from '../state/SynthStore.js';

const STYLE_ID = 'col1-cad-styles';
const INK = '#000000';
const BG = '#FFFFFF';
const SECTORS_X = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const ROTOR_LABELS = ['SIN', 'SAW', 'SQR', 'NSE'];

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function cutoffFromTopoX(x) {
  return 80 * Math.pow(14000 / 80, clamp(x, 0, 1));
}

function formatHz(hz) {
  if (hz >= 1000) return `${(hz / 1000).toFixed(2)}K`;
  return `${Math.round(hz)}`;
}

function modeShort(mode) {
  if (mode === 'bandpass') return 'BPF';
  if (mode === 'highpass') return 'HPF';
  return 'LPF';
}

function bilinearTanks(mx, my) {
  const x = clamp(mx, 0, 1);
  const y = clamp(my, 0, 1);
  const w = [
    (1 - x) * (1 - y), // NW - Rotor 01 (SIN)
    x * (1 - y),       // NE - Rotor 02 (SAW)
    x * y,             // SE - Rotor 03 (SQR)
    (1 - x) * y,       // SW - Rotor 04 (NSE)
  ];
  const maxW = Math.max(w[0], w[1], w[2], w[3]);
  const denom = 0.25 + 0.75 * maxW;
  return w.map((val) => Number(clamp(0.08 + 0.9 * (val / denom), 0.06, 0.98).toFixed(3)));
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
/* Column 1 scoped monochrome CAD rules */
[data-slot="m01"] .c1-row { display: flex; flex-direction: row; min-width: 0; min-height: 0; }
[data-slot="m01"] .c1-col { display: flex; flex-direction: column; min-width: 0; min-height: 0; }

/* m01 */
.c1-m01-top { flex: 1 1 auto; display: flex; flex-direction: row; min-height: 0; min-width: 0; }
.c1-m01-left {
  flex: 0 0 13.5%;
  min-width: 48px;
  max-width: 74px;
  display: flex;
  flex-direction: column;
  padding: 3px 3px 2px 3px;
  border-right: 0.75px solid var(--ink);
  min-height: 0;
}
.c1-m01-pct-row { display: flex; align-items: baseline; justify-content: flex-start; gap: 1px; margin: 1px 0 2px 0; overflow: hidden; }
.c1-m01-pct-num { font-size: clamp(13px, 1.45vw, 24px); line-height: 0.92; letter-spacing: -0.03em; font-variant-numeric: tabular-nums; display: inline-block; transform: scaleX(0.82); transform-origin: left center; }
.c1-m01-pct-sym { font-size: clamp(6px, 0.5vw, 8px); font-weight: 700; margin-left: -2px; }
.c1-m01-fuel-wrap { flex: 1 1 auto; min-height: 0; position: relative; cursor: ns-resize; touch-action: none; }
.c1-m01-fuel-cv { width: 100%; height: 100%; display: block; }
.c1-m01-rsv { font-size: clamp(5px, 0.42vw, 6.5px); font-weight: 700; letter-spacing: 0.04em; text-align: center; padding-top: 2px; border-top: 0.75px solid var(--ink); margin-top: 2px; white-space: nowrap; }

.c1-m01-center { flex: 1 1 auto; min-width: 0; min-height: 0; display: flex; flex-direction: column; position: relative; }
.c1-m01-drone-wrap { flex: 1 1 auto; min-width: 0; min-height: 0; position: relative; cursor: grab; touch-action: none; }
.c1-m01-drone-wrap.dragging { cursor: grabbing; }
.c1-m01-drone-cv { width: 100%; height: 100%; display: block; }
.c1-m01-btns {
  flex: 0 0 auto;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 2px 4px 3px 4px;
  border-top: 0.75px solid var(--ink);
  background: var(--bg);
}
.c1-m01-btns .pill { font-size: clamp(5px, 0.44vw, 7px); padding: 1.5px 5px; }

.c1-m01-right {
  flex: 0 0 23%;
  min-width: 88px;
  max-width: 136px;
  display: flex;
  flex-direction: column;
  border-left: 0.75px solid var(--ink);
  padding: 2px 3px;
  gap: 2px;
  min-height: 0;
  overflow: hidden;
}
.c1-pos-tbl { display: flex; flex-direction: column; gap: 1px; border-bottom: 0.75px solid var(--ink); padding-bottom: 2px; }
.c1-pos-row { display: flex; justify-content: space-between; align-items: baseline; gap: 2px; font-size: clamp(5px, 0.42vw, 6.8px); line-height: 1.15; white-space: nowrap; font-variant-numeric: tabular-nums; }
.c1-pos-row b { font-weight: 700; }
.c1-phase-row { display: flex; align-items: center; justify-content: space-between; gap: 2px; border-bottom: 0.75px solid var(--ink); padding-bottom: 2px; }
.c1-phase-cv { width: 32px; height: 32px; flex: 0 0 32px; }
.c1-phase-meta { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; text-align: right; font-size: clamp(5px, 0.4vw, 6.5px); font-variant-numeric: tabular-nums; }
.c1-spark-box { flex: 1 1 0%; min-height: 18px; display: flex; flex-direction: column; border-bottom: 0.75px solid var(--ink); padding-bottom: 1px; }
.c1-spark-hdr { display: flex; justify-content: space-between; font-size: clamp(4.8px, 0.38vw, 6px); font-weight: 700; line-height: 1.1; white-space: nowrap; }
.c1-spark-cv { flex: 1 1 auto; min-height: 12px; width: 100%; }
.c1-hist-box { flex: 1.2 1 0%; min-height: 22px; display: flex; flex-direction: column; }
.c1-hist-cv { flex: 1 1 auto; min-height: 16px; width: 100%; }

.c1-m01-bot { flex: 0 0 auto; border-top: 0.75px solid var(--ink); display: flex; flex-direction: column; background: var(--bg); }
.c1-ruler-row { display: flex; align-items: center; gap: 4px; padding: 2px 4px; border-bottom: 0.75px solid var(--ink); height: clamp(18px, 2.2vh, 24px); }
.c1-ruler-meta { flex: 0 0 auto; display: flex; flex-direction: column; gap: 1px; font-size: clamp(4.8px, 0.4vw, 6.2px); min-width: 58px; font-variant-numeric: tabular-nums; }
.c1-ruler-cv { flex: 1 1 auto; height: 100%; min-width: 0; }
.c1-status-strip { display: grid; grid-template-columns: repeat(3, 1fr); border-bottom: 0.75px solid var(--ink); }
.c1-status-cell {
  text-align: center;
  padding: 1.5px 2px;
  font-size: clamp(5px, 0.42vw, 6.5px);
  font-weight: 700;
  letter-spacing: 0.08em;
  border-right: 0.75px solid var(--ink);
  white-space: nowrap;
}
.c1-status-cell:last-child { border-right: none; }
.c1-status-cell.on { background: var(--ink); color: var(--bg); }
.c1-rotors-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
.c1-rotor-cell {
  padding: 2px 3px 2px 3px;
  border-right: 0.75px solid var(--ink);
  display: flex;
  flex-direction: column;
  gap: 1.5px;
  cursor: pointer;
  min-width: 0;
  background: var(--bg);
}
.c1-rotor-cell:last-child { border-right: none; }
.c1-rotor-cell:hover { outline: 1px solid var(--ink); outline-offset: -1px; }
.c1-rotor-cell.muted .c1-rotor-bar { border-style: dashed; }
.c1-rotor-top { display: flex; justify-content: space-between; font-size: clamp(5.8px, 0.42vw, 6.8px); line-height: 1.12; font-weight: 700; white-space: nowrap; overflow: hidden; font-variant-numeric: tabular-nums; }
.c1-rotor-bar { width: 100%; height: 4px; border: 0.75px solid var(--ink); position: relative; background: var(--bg); }
.c1-rotor-fill { height: 100%; background: var(--ink); }
.c1-rotor-sub { display: flex; justify-content: space-between; font-size: clamp(5.5px, 0.39vw, 6.4px); line-height: 1.12; white-space: nowrap; overflow: hidden; font-variant-numeric: tabular-nums; }

/* m02 */
.c1-m02-top {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 2px 4px;
  border-bottom: 0.75px solid var(--ink);
  font-size: clamp(5px, 0.42vw, 6.8px);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}
.c1-m02-stats { display: flex; gap: 6px; overflow: hidden; min-width: 0; }
.c1-m02-cv-wrap { flex: 1 1 auto; min-height: 0; position: relative; cursor: crosshair; touch-action: none; }
.c1-m02-cv { width: 100%; height: 100%; display: block; }

/* m03 */
.c1-m03-wrap { flex: 1 1 auto; min-height: 0; position: relative; cursor: ns-resize; touch-action: none; }
.c1-m03-cv { width: 100%; height: 100%; display: block; }

/* m04 */
.c1-m04-top {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 2px 4px;
  border-bottom: 0.75px solid var(--ink);
  font-size: clamp(4.9px, 0.42vw, 6.8px);
  font-weight: 700;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  overflow: hidden;
}
.c1-m04-metrics { display: flex; gap: 7px; overflow: hidden; min-width: 0; }
.c1-m04-cv-wrap { flex: 1 1 auto; min-height: 0; position: relative; }
.c1-m04-cv { width: 100%; height: 100%; display: block; }
.c1-m04-foot {
  flex: 0 0 auto;
  display: flex;
  justify-content: space-between;
  padding: 1px 4px 1.5px 4px;
  border-top: 0.75px solid var(--ink);
  font-size: clamp(4.6px, 0.37vw, 6px);
  white-space: nowrap;
  overflow: hidden;
  font-variant-numeric: tabular-nums;
}

/* m05 */
.c1-m05-top { flex: 1 1 auto; display: flex; flex-direction: row; min-height: 0; min-width: 0; }
.c1-m05-grid-wrap { flex: 1 1 auto; min-width: 0; min-height: 0; position: relative; cursor: crosshair; touch-action: none; }
.c1-m05-cv { width: 100%; height: 100%; display: block; }
.c1-m05-log {
  flex: 0 0 34%;
  min-width: 66px;
  max-width: 98px;
  border-left: 0.75px solid var(--ink);
  display: flex;
  flex-direction: column;
  padding: 2px 3px;
  min-height: 0;
  overflow: hidden;
}
.c1-m05-log-hdr { font-size: clamp(4.8px, 0.4vw, 6.5px); font-weight: 700; letter-spacing: 0.05em; border-bottom: 0.75px solid var(--ink); padding-bottom: 1.5px; margin-bottom: 2px; white-space: nowrap; }
.c1-m05-log-list { flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-between; min-height: 0; gap: 1px; overflow: hidden; }
.c1-m05-hop { display: flex; flex-direction: column; gap: 1px; }
.c1-m05-hop-txt { display: flex; justify-content: space-between; font-size: clamp(4.6px, 0.38vw, 6.2px); font-variant-numeric: tabular-nums; white-space: nowrap; }
.c1-m05-hop-bar { width: 100%; height: 3px; border: 0.75px solid var(--ink); background: var(--bg); }
.c1-m05-hop-fill { height: 100%; background: var(--ink); }
.c1-m05-foot {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: 0.85fr 1fr 1fr;
  border-top: 0.75px solid var(--ink);
  background: var(--bg);
}
.c1-m05-fcell { padding: 2px 3px; border-right: 0.75px solid var(--ink); display: flex; flex-direction: column; gap: 1px; min-width: 0; overflow: hidden; }
.c1-m05-fcell:last-child { border-right: none; }
.c1-m05-flbl { font-size: clamp(4.4px, 0.36vw, 5.8px); font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.c1-m05-fval { font-size: clamp(10px, 1.0vw, 16px); line-height: 0.95; font-variant-numeric: tabular-nums; white-space: nowrap; transform: scaleX(0.86); transform-origin: left center; display: inline-block; }

/* m06 */
.c1-m06-wrap { flex: 1 1 auto; min-height: 0; position: relative; cursor: crosshair; touch-action: none; }
.c1-m06-cv { width: 100%; height: 100%; display: block; }

/* m07 */
.c1-m07-top { flex: 0 0 50%; min-height: 0; display: flex; flex-direction: row; border-bottom: 0.75px solid var(--ink); }
.c1-m07-left { flex: 1 1 auto; min-width: 0; padding: 2px 3px; display: flex; flex-direction: column; justify-content: space-between; overflow: hidden; }
.c1-m07-unit { font-size: clamp(4.5px, 0.36vw, 5.8px); font-weight: 700; white-space: nowrap; }
.c1-m07-bpm { font-size: clamp(15px, 1.6vw, 25px); line-height: 0.88; font-variant-numeric: tabular-nums; cursor: ns-resize; touch-action: none; transform: scaleX(0.82); transform-origin: left center; display: inline-block; letter-spacing: -0.02em; }
.c1-m07-badge {
  align-self: flex-start;
  font-size: clamp(4.6px, 0.37vw, 6px);
  font-weight: 700;
  letter-spacing: 0.06em;
  padding: 1px 3px;
  border: 0.75px solid var(--ink);
  cursor: pointer;
  white-space: nowrap;
  background: var(--bg);
  color: var(--ink);
}
.c1-m07-badge.on { background: var(--ink); color: var(--bg); }
.c1-m07-right { flex: 0 0 40%; min-width: 34px; border-left: 0.75px solid var(--ink); position: relative; }
.c1-m07-icon-cv { width: 100%; height: 100%; display: block; }
.c1-m07-bars { flex: 1 1 50%; min-height: 0; display: flex; flex-direction: column; justify-content: space-evenly; padding: 2px 3px; }
.c1-m07-brow { display: grid; grid-template-columns: 32px minmax(0, 1fr) 22px; align-items: center; gap: 3px; cursor: ew-resize; touch-action: none; }
.c1-m07-blbl { font-size: clamp(4.4px, 0.35vw, 5.8px); font-weight: 700; white-space: nowrap; overflow: hidden; }
.c1-m07-btrack { height: 5px; border: 0.75px solid var(--ink); background: var(--bg); position: relative; }
.c1-m07-bfill { height: 100%; background: var(--ink); }
.c1-m07-bval { font-size: clamp(4.4px, 0.35vw, 5.8px); text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }

/* m08 */
.c1-m08-top {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  padding: 2px 4px;
  border-bottom: 0.75px solid var(--ink);
  font-size: clamp(4.8px, 0.4vw, 6.4px);
  font-weight: 700;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
  overflow: hidden;
}
.c1-m08-meta { display: flex; gap: 6px; overflow: hidden; min-width: 0; }
.c1-m08-oct { display: flex; align-items: center; gap: 2px; flex: 0 0 auto; }
.c1-m08-oct .pill { font-size: clamp(4.8px, 0.38vw, 6px); padding: 0px 3px; line-height: 1.1; }
.c1-m08-ribbon-wrap { flex: 1 1 auto; min-height: 22px; position: relative; border-bottom: 0.75px solid var(--ink); }
.c1-m08-ribbon-cv { width: 100%; height: 100%; display: block; }
.c1-m08-keys {
  flex: 0 0 clamp(26px, 3.6vh, 38px);
  position: relative;
  display: block;
  width: 100%;
  background: var(--bg);
  touch-action: none;
  overflow: hidden;
}
.c1-wk {
  position: absolute;
  top: 0;
  bottom: 0;
  border-right: 0.75px solid var(--ink);
  background: var(--bg);
  color: var(--ink);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 2px;
  font-size: clamp(4.5px, 0.36vw, 6px);
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}
.c1-wk:last-of-type { border-right: none; }
.c1-wk.pressed { background: var(--ink); color: var(--bg); }
.c1-bk {
  position: absolute;
  top: 0;
  height: 58%;
  background: var(--ink);
  color: var(--bg);
  border: 0.75px solid var(--ink);
  border-top: none;
  z-index: 2;
  cursor: pointer;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding-bottom: 1.5px;
  font-size: clamp(4px, 0.3vw, 5px);
  font-weight: 700;
}
.c1-bk.pressed { background: var(--bg); color: var(--ink); outline: 1.5px solid var(--ink); outline-offset: -2px; }
  `;
  document.head.appendChild(style);
}

function sizeCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const tw = Math.floor(w * dpr);
  const th = Math.floor(h * dpr);
  if (canvas.width !== tw || canvas.height !== th) {
    canvas.width = tw;
    canvas.height = th;
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}

function makeHatchPatterns(ctx) {
  const build = (size, drawFn) => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    g.strokeStyle = INK;
    g.fillStyle = INK;
    g.lineWidth = 0.85;
    drawFn(g, size);
    return ctx.createPattern(c, 'repeat');
  };

  return {
    light: build(6, (g, s) => {
      g.beginPath();
      g.moveTo(0, s); g.lineTo(s, 0);
      g.moveTo(-s, s); g.lineTo(s, -s);
      g.moveTo(0, 2 * s); g.lineTo(2 * s, 0);
      g.stroke();
    }),
    dense: build(3, (g, s) => {
      g.lineWidth = 0.9;
      g.beginPath();
      g.moveTo(0, s); g.lineTo(s, 0);
      g.moveTo(-s, s); g.lineTo(s, -s);
      g.moveTo(0, 2 * s); g.lineTo(2 * s, 0);
      g.stroke();
    }),
    cross: build(4, (g, s) => {
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(0, s); g.lineTo(s, 0);
      g.moveTo(0, 0); g.lineTo(s, s);
      g.stroke();
    }),
    sparseCross: build(7, (g, s) => {
      g.lineWidth = 0.65;
      g.beginPath();
      g.moveTo(0, s); g.lineTo(s, 0);
      g.moveTo(0, 0); g.lineTo(s, s);
      g.stroke();
    }),
    diagFine: build(4, (g, s) => {
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(0, s); g.lineTo(s, 0);
      g.moveTo(-s, s); g.lineTo(s, -s);
      g.moveTo(0, 2 * s); g.lineTo(2 * s, 0);
      g.stroke();
    }),
  };
}

function drawDrone3D(ctx, w, h, yaw, pitch, spinAngles, tanks, state, compact = false) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, w, h);

  const cx = w * 0.5;
  const cy = compact ? h * 0.52 : h * 0.51;
  const scale = compact ? Math.min(w, h) * 0.30 : Math.min(w * 0.235, h * 0.30);

  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const proj = (x, y, z) => {
    // Y-axis yaw, X-axis pitch, Z is vertical up
    const rx = x * cosY - y * sinY;
    const ry = x * sinY + y * cosY;
    const py = ry * sinP - z * cosP;
    const pz = ry * cosP + z * sinP;
    const persp = 1 / (1 + pz * 0.08);
    return [cx + rx * scale * persp, cy + py * scale * persp, pz];
  };

  const line3 = (p1, p2, lw = 0.85, dash = null) => {
    const a = proj(p1[0], p1[1], p1[2]);
    const b = proj(p2[0], p2[1], p2[2]);
    ctx.lineWidth = lw;
    ctx.setLineDash(dash || []);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  };

  const ring3 = (ox, oy, oz, r, segs, lw = 0.8, dash = null) => {
    ctx.lineWidth = lw;
    ctx.setLineDash(dash || []);
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const p = proj(ox + Math.cos(a) * r, oy + Math.sin(a) * r, oz);
      if (i === 0) ctx.moveTo(p[0], p[1]);
      else ctx.lineTo(p[0], p[1]);
    }
    ctx.stroke();
  };

  ctx.strokeStyle = INK;
  ctx.fillStyle = INK;

  // Arms layout: 0=NW (SIN), 1=NE (SAW), 2=SE (SQR), 3=SW (NSE)
  const armDirs = [
    [-0.95, -0.95],
    [0.95, -0.95],
    [0.95, 0.95],
    [-0.95, 0.95],
  ];

  // Subtle projected shadow ellipse on ground plane (wireframe dashed only, no gray)
  if (!compact) {
    ring3(0, 0, -0.92, 1.05, 36, 0.5, [2, 3]);
    line3([-1.25, 0, -0.92], [1.25, 0, -0.92], 0.45, [1, 3]);
    line3([0, -1.25, -0.92], [0, 1.25, -0.92], 0.45, [1, 3]);
  }

  // Landing skids / legs
  const legPts = [[-0.38, -0.34], [0.38, -0.34], [0.38, 0.34], [-0.38, 0.34]];
  for (let i = 0; i < 4; i++) {
    const [lx, ly] = legPts[i];
    line3([lx * 0.8, ly * 0.8, -0.14], [lx * 1.15, ly * 1.08, -0.58], compact ? 0.65 : 0.9);
    if (!compact) {
      line3([lx * 0.72, ly * 0.8, -0.14], [lx * 1.05, ly * 1.08, -0.58], 0.5);
    }
  }
  // Two horizontal skid rails
  line3([-0.55, -0.37, -0.58], [0.55, -0.37, -0.58], compact ? 0.7 : 1.05);
  line3([-0.55, 0.37, -0.58], [0.55, 0.37, -0.58], compact ? 0.7 : 1.05);
  if (!compact) {
    line3([-0.44, -0.37, -0.58], [-0.44, 0.37, -0.58], 0.6, [2, 2]);
    line3([0.44, -0.37, -0.58], [0.44, 0.37, -0.58], 0.6, [2, 2]);
  }

  // Under-slung gimbal camera pod
  if (!compact) {
    line3([0.22, 0.0, -0.14], [0.28, 0.0, -0.36], 0.8);
    line3([0.36, -0.08, -0.14], [0.36, -0.08, -0.32], 0.6);
    line3([0.36, 0.08, -0.14], [0.36, 0.08, -0.32], 0.6);
    ring3(0.32, 0, -0.36, 0.14, 14, 0.85);
    ring3(0.32, 0, -0.40, 0.09, 12, 0.6);
    const lensP = proj(0.42, 0, -0.36);
    ctx.beginPath();
    ctx.arc(lensP[0], lensP[1], Math.max(2, scale * 0.065), 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(lensP[0], lensP[1], Math.max(1, scale * 0.025), 0, Math.PI * 2);
    ctx.fill();
  }

  // Arms from octagonal hub to 4 rotor centers
  for (let i = 0; i < 4; i++) {
    const [dx, dy] = armDirs[i];
    const ax = dx * 0.34, ay = dy * 0.34;
    const bx = dx * 1.0, by = dy * 1.0;
    const perpX = -dy * 0.055, perpY = dx * 0.055;
    // Upper/lower truss rails
    line3([ax + perpX, ay + perpY, 0.06], [bx + perpX * 0.6, by + perpY * 0.6, 0.04], compact ? 0.65 : 0.9);
    line3([ax - perpX, ay - perpY, 0.06], [bx - perpX * 0.6, by - perpY * 0.6, 0.04], compact ? 0.65 : 0.9);
    if (!compact) {
      line3([ax, ay, -0.06], [bx, by, -0.04], 0.7);
      // Cross braces along arm
      for (let t = 0.25; t < 0.9; t += 0.25) {
        const mx = ax + (bx - ax) * t;
        const my = ay + (by - ay) * t;
        line3([mx + perpX * 0.8, my + perpY * 0.8, 0.05], [mx - perpX * 0.8, my - perpY * 0.8, 0.05], 0.5);
        line3([mx, my, 0.05], [mx, my, -0.04], 0.45);
      }
    }
  }

  // Central octagonal chassis deck (bottom + top + struts + dome canopy)
  const octR = 0.48;
  const zBot = -0.14;
  const zTop = 0.14;
  const octBot = [];
  const octTop = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const x = Math.cos(a) * octR;
    const y = Math.sin(a) * octR;
    octBot.push([x, y, zBot]);
    octTop.push([x, y, zTop]);
  }
  // White fill mask on top plate for crisp hidden-line look
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const p = proj(octTop[i][0], octTop[i][1], octTop[i][2]);
    if (i === 0) ctx.moveTo(p[0], p[1]);
    else ctx.lineTo(p[0], p[1]);
  }
  ctx.closePath();
  ctx.fillStyle = BG;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = compact ? 0.7 : 1.0;
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const j = (i + 1) % 8;
    line3(octBot[i], octBot[j], compact ? 0.55 : 0.8);
    line3(octTop[i], octTop[j], compact ? 0.7 : 1.0);
    line3(octBot[i], octTop[i], compact ? 0.5 : 0.75);
  }

  // Layered canopy dome ribs (matching HarN9KYWsAA2nDq.jpg top capsule)
  ring3(0, 0, 0.24, 0.34, 16, compact ? 0.55 : 0.75);
  ring3(0, 0, 0.34, 0.23, 14, compact ? 0.5 : 0.65);
  if (!compact) {
    ring3(0, 0, 0.41, 0.11, 10, 0.55);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      ctx.lineWidth = 0.6;
      ctx.setLineDash([]);
      ctx.beginPath();
      for (let s = 0; s <= 12; s++) {
        const th = (s / 12) * Math.PI;
        const rx = Math.cos(a) * Math.cos(th) * 0.36;
        const ry = Math.sin(a) * Math.cos(th) * 0.36;
        const rz = 0.14 + Math.sin(th) * 0.29;
        const p = proj(rx, ry, rz);
        if (s === 0) ctx.moveTo(p[0], p[1]);
        else ctx.lineTo(p[0], p[1]);
      }
      ctx.stroke();
    }
  }

  // Sort rotors back-to-front by center depth for crisp drafting order
  const rotorOrder = [0, 1, 2, 3].map((i) => {
    const [dx, dy] = armDirs[i];
    const p = proj(dx, dy, 0.08);
    return { i, dx, dy, depth: p[2], sx: p[0], sy: p[1] };
  }).sort((a, b) => b.depth - a.depth);

  const rotorAnchors = [];
  for (const r of rotorOrder) {
    const { i, dx, dy } = r;
    const lvl = tanks[i] ?? 0.5;
    const enabled = state.voiceMatrix[i]?.enabled !== false;
    const outerR = compact ? 0.62 : 0.64;

    // Outer guard shroud rings (concentric circles matching ref image!)
    ring3(dx, dy, 0.08, outerR, compact ? 20 : 32, compact ? 0.6 : 0.9, enabled ? null : [2, 2]);
    if (!compact) {
      ring3(dx, dy, 0.02, outerR * 0.96, 28, 0.5, [3, 2]);
      ring3(dx, dy, 0.08, outerR * 0.72, 24, 0.55);
      // Spinning dash-ring indicating RPM energy
      ring3(dx, dy, 0.09, outerR * (0.28 + lvl * 0.32), 20, 0.6, [Math.max(2, lvl * 7), 4]);
    }

    // Motor hub cylinder
    ring3(dx, dy, 0.14, 0.11, 10, compact ? 0.55 : 0.8);
    ring3(dx, dy, 0.02, 0.11, 10, compact ? 0.45 : 0.6);

    // Spinning blades (2 opposing blades + motion arc sweep)
    const ang = spinAngles[i] || 0;
    const bladeCount = 2;
    for (let b = 0; b < bladeCount; b++) {
      const ba = ang + (b * Math.PI) / bladeCount;
      const tipX = dx + Math.cos(ba) * outerR * 0.9;
      const tipY = dy + Math.sin(ba) * outerR * 0.9;
      const bw = 0.075;
      const bx = -Math.sin(ba) * bw;
      const by = Math.cos(ba) * bw;
      if (enabled) {
        line3([dx, dy, 0.13], [tipX + bx, tipY + by, 0.13], compact ? 0.6 : 0.85);
        line3([dx, dy, 0.13], [tipX - bx, tipY - by, 0.13], compact ? 0.6 : 0.85);
        line3([tipX + bx, tipY + by, 0.13], [tipX - bx, tipY - by, 0.13], compact ? 0.5 : 0.7);
      } else {
        line3([dx, dy, 0.13], [tipX, tipY, 0.13], 0.55, [2, 2]);
      }
    }

    // Tiny center dot
    const cProj = proj(dx, dy, 0.13);
    ctx.beginPath();
    ctx.arc(cProj[0], cProj[1], compact ? 1.2 : 1.8, 0, Math.PI * 2);
    ctx.fillStyle = INK;
    ctx.fill();

    rotorAnchors[i] = proj(dx, dy, 0.10);
  }

  // Callout annotations & bent leader lines (hero canvas only)
  if (!compact && w >= 180 && h >= 120) {
    ctx.setLineDash([]);
    ctx.font = `700 ${clamp(Math.round(w * 0.022), 6, 8)}px "JetBrains Mono", monospace`;
    const smallFont = `400 ${clamp(Math.round(w * 0.019), 5.5, 7)}px "JetBrains Mono", monospace`;

    const drawLeader = (anchor, tx, ty, align, line1, line2) => {
      const ex = align === 'right' ? tx - 4 : tx + 4;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.arc(anchor[0], anchor[1], 1.6, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();

      const midX = anchor[0] + (ex - anchor[0]) * 0.42;
      ctx.beginPath();
      ctx.moveTo(anchor[0], anchor[1]);
      ctx.lineTo(midX, ty);
      ctx.lineTo(ex, ty);
      ctx.stroke();

      ctx.textAlign = align;
      ctx.textBaseline = 'bottom';
      ctx.font = `700 ${clamp(Math.round(w * 0.021), 5.8, 7.5)}px "JetBrains Mono", monospace`;
      ctx.fillText(line1, tx, ty - 1);
      ctx.textBaseline = 'top';
      ctx.font = smallFont;
      ctx.fillText(line2, tx, ty + 1.5);
    };

    const bodyAnchor = proj(-0.26, -0.1, 0.34);
    const camAnchor = proj(0.38, 0.0, -0.36);
    const pitchDeg = (-((pitch - 0.52) * 57.3)).toFixed(1);
    const r0Rpm = Math.round(600 + tanks[0] * 2200);
    const r2Rpm = Math.round(600 + tanks[2] * 2200);
    const hz = cutoffFromTopoX(state.topoX);

    drawLeader(bodyAnchor, 8, Math.max(20, h * 0.16), 'left', 'BODY / IMU 02', `PITCH ${pitchDeg} DEG`);
    drawLeader(rotorAnchors[2] || [cx + 40, cy - 20], w - 8, Math.max(24, h * 0.22), 'right', 'ROTOR 03 / MATCH', `${r2Rpm} RPM ${Math.round(tanks[2] * 100)}%`);
    drawLeader(rotorAnchors[0] || [cx - 40, cy + 20], 8, Math.min(h - 14, h * 0.84), 'left', 'ROTOR 01 / NOMINAL', `${r0Rpm} RPM ${Math.round(tanks[0] * 100)}%`);
    drawLeader(camAnchor, w - 8, Math.min(h - 14, h * 0.80), 'right', 'CAM GIMBAL / ANSI', `CUT ${formatHz(hz)} HZ`);

    // Subtle top-left plate label matching "TANK A" in ref
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = `700 ${clamp(Math.round(w * 0.019), 5.5, 7)}px "JetBrains Mono", monospace`;
    ctx.fillText('QUAD MORPH', 5, 4);
    ctx.textAlign = 'right';
    ctx.fillText(`X:${state.morphX.toFixed(2)} Y:${state.morphY.toFixed(2)}`, w - 5, 4);
  }
}

export function mountCol1(store, getEngine, ensureAudio) {
  injectStyles();

  const slot = (id) => document.querySelector(`[data-slot="${id}"]`);
  const s1 = slot('m01');
  const s2 = slot('m02');
  const s3 = slot('m03');
  const s4 = slot('m04');
  const s5 = slot('m05');
  const s6 = slot('m06');
  const s7 = slot('m07');
  const s8 = slot('m08');

  const spinAngles = [0, 0.7, 1.4, 2.1];
  let droneYaw = 0.62;
  let dronePitch = 0.50;
  let droneDragging = false;
  const altHistory = new Array(28).fill(0.5);
  const spdHistory = new Array(28).fill(0.15);
  const rmsHistory = new Array(160).fill(0);
  let histAccum = 0;
  let uiAccum = 0;
  let hopSeq = 9;
  let lastHopSector = '';
  let activeAdsrHandle = -1;

  // =========================================================================
  // M01: OSC DIAGNOSTIC MATRIX
  // =========================================================================
  const m01 = { fuelCv: null, droneCv: null, phaseCv: null, altCv: null, spdCv: null, histCv: null, rulerCv: null };
  if (s1) {
    s1.innerHTML = '';
    const top = el('div', 'c1-m01-top');

    // Left strip: gain pct + vertical segmented bar
    const left = el('div', 'c1-m01-left');
    left.appendChild(el('div', 'micro-bold', 'GAIN LVL'));
    const pctRow = el('div', 'c1-m01-pct-row');
    m01.gainNum = el('span', 'c1-m01-pct-num', '74');
    pctRow.appendChild(m01.gainNum);
    pctRow.appendChild(el('span', 'c1-m01-pct-sym', '%'));
    left.appendChild(pctRow);

    const fuelWrap = el('div', 'c1-m01-fuel-wrap');
    m01.fuelCv = el('canvas', 'c1-m01-fuel-cv');
    fuelWrap.appendChild(m01.fuelCv);
    left.appendChild(fuelWrap);
    left.appendChild(el('div', 'c1-m01-rsv', 'RESERVE'));

    // Drag master gain vertically
    const setGainFromPointer = (ev) => {
      const r = fuelWrap.getBoundingClientRect();
      const norm = 1 - clamp((ev.clientY - r.top - 4) / Math.max(10, r.height - 8), 0, 1);
      store.set('masterGain', Number(norm.toFixed(3)));
    };
    fuelWrap.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ensureAudio?.();
      fuelWrap.setPointerCapture(ev.pointerId);
      setGainFromPointer(ev);
      const onMove = (e) => setGainFromPointer(e);
      const onUp = () => {
        fuelWrap.removeEventListener('pointermove', onMove);
        fuelWrap.removeEventListener('pointerup', onUp);
        fuelWrap.removeEventListener('pointercancel', onUp);
      };
      fuelWrap.addEventListener('pointermove', onMove);
      fuelWrap.addEventListener('pointerup', onUp);
      fuelWrap.addEventListener('pointercancel', onUp);
    });

    // Center hero: 3D quadcopter + buttons
    const center = el('div', 'c1-m01-center');
    const droneWrap = el('div', 'c1-m01-drone-wrap');
    m01.droneCv = el('canvas', 'c1-m01-drone-cv');
    droneWrap.appendChild(m01.droneCv);
    center.appendChild(droneWrap);

    const btnRow = el('div', 'c1-m01-btns');
    m01.btnAudio = el('button', 'pill', '[INIT AUDIO]');
    m01.btnAudio.type = 'button';
    m01.btnDrone = el('button', 'pill', '[DRONE HOLD]');
    m01.btnDrone.type = 'button';
    m01.btnReset = el('button', 'pill', '[RESET]');
    m01.btnReset.type = 'button';
    btnRow.appendChild(m01.btnAudio);
    btnRow.appendChild(m01.btnDrone);
    btnRow.appendChild(m01.btnReset);
    center.appendChild(btnRow);

    m01.btnAudio.addEventListener('click', () => {
      ensureAudio?.();
    });
    m01.btnDrone.addEventListener('click', async () => {
      const eng = await ensureAudio?.();
      const next = !store.state.droneActive;
      store.set('droneActive', next);
      if (eng && typeof eng.setDrone === 'function') eng.setDrone(next);
    });
    m01.btnReset.addEventListener('click', () => {
      store.reset();
      droneYaw = 0.62;
      dronePitch = 0.50;
      const eng = getEngine?.();
      if (eng && typeof eng.setDrone === 'function') eng.setDrone(store.state.droneActive);
    });

    // Quadcopter drag -> rotate/tilt + morphX/morphY + tankLevels
    droneWrap.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ensureAudio?.();
      droneDragging = true;
      droneWrap.classList.add('dragging');
      droneWrap.setPointerCapture(ev.pointerId);
      const startX = ev.clientX;
      const startY = ev.clientY;
      const startMX = store.state.morphX;
      const startMY = store.state.morphY;
      const startYaw = droneYaw;
      const startPitch = dronePitch;

      const onMove = (e) => {
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        droneYaw = clamp(startYaw + dx * 0.011, -1.25, 1.85);
        dronePitch = clamp(startPitch + dy * 0.007, 0.18, 1.08);
        const mx = Number(clamp(startMX + dx / 180, 0, 1).toFixed(3));
        const my = Number(clamp(startMY + dy / 150, 0, 1).toFixed(3));
        store.patch({
          morphX: mx,
          morphY: my,
          tankLevels: bilinearTanks(mx, my),
        });
      };
      const onUp = () => {
        droneDragging = false;
        droneWrap.classList.remove('dragging');
        droneWrap.removeEventListener('pointermove', onMove);
        droneWrap.removeEventListener('pointerup', onUp);
        droneWrap.removeEventListener('pointercancel', onUp);
      };
      droneWrap.addEventListener('pointermove', onMove);
      droneWrap.addEventListener('pointerup', onUp);
      droneWrap.addEventListener('pointercancel', onUp);
    });

    // Right strip: POSITION DATA + phase circle + sparklines + 12-bar FFT histogram
    const right = el('div', 'c1-m01-right');
    right.appendChild(el('div', 'micro-bold', 'POSITION DATA'));
    const posTbl = el('div', 'c1-pos-tbl');
    const makePosRow = (lbl) => {
      const r = el('div', 'c1-pos-row');
      r.appendChild(el('span', '', lbl));
      const v = el('b', '', '0');
      r.appendChild(v);
      posTbl.appendChild(r);
      return v;
    };
    m01.posMX = makePosRow('MORPH X');
    m01.posMY = makePosRow('MORPH Y');
    m01.posCut = makePosRow('CUTOFF');
    m01.posDet = makePosRow('DETUNE');
    m01.posMode = makePosRow('MODE');
    right.appendChild(posTbl);

    const phaseRow = el('div', 'c1-phase-row');
    m01.phaseCv = el('canvas', 'c1-phase-cv');
    phaseRow.appendChild(m01.phaseCv);
    const pMeta = el('div', 'c1-phase-meta');
    pMeta.appendChild(el('span', '', 'PHASE'));
    m01.phaseDeg = el('b', '', '000°');
    pMeta.appendChild(m01.phaseDeg);
    pMeta.appendChild(el('span', '', 'HDG'));
    m01.phaseHdg = el('b', '', '324°');
    pMeta.appendChild(m01.phaseHdg);
    phaseRow.appendChild(pMeta);
    right.appendChild(phaseRow);

    const altBox = el('div', 'c1-spark-box');
    const altHdr = el('div', 'c1-spark-hdr');
    altHdr.appendChild(el('span', '', 'ALT TREND'));
    m01.altVal = el('span', '', '0.50');
    altHdr.appendChild(m01.altVal);
    altBox.appendChild(altHdr);
    m01.altCv = el('canvas', 'c1-spark-cv');
    altBox.appendChild(m01.altCv);
    right.appendChild(altBox);

    const spdBox = el('div', 'c1-spark-box');
    const spdHdr = el('div', 'c1-spark-hdr');
    spdHdr.appendChild(el('span', '', 'SPD TREND'));
    m01.spdVal = el('span', '', '0.00');
    spdHdr.appendChild(m01.spdVal);
    spdBox.appendChild(spdHdr);
    m01.spdCv = el('canvas', 'c1-spark-cv');
    spdBox.appendChild(m01.spdCv);
    right.appendChild(spdBox);

    const histBox = el('div', 'c1-hist-box');
    const histHdr = el('div', 'c1-spark-hdr');
    histHdr.appendChild(el('span', '', 'FFT 12-B'));
    m01.histVal = el('span', '', '0%');
    histHdr.appendChild(m01.histVal);
    histBox.appendChild(histHdr);
    m01.histCv = el('canvas', 'c1-hist-cv');
    histBox.appendChild(m01.histCv);
    right.appendChild(histBox);

    top.appendChild(left);
    top.appendChild(center);
    top.appendChild(right);
    s1.appendChild(top);

    // Bottom full-width strip
    const bot = el('div', 'c1-m01-bot');
    const rulerRow = el('div', 'c1-ruler-row');
    const rMeta = el('div', 'c1-ruler-meta');
    m01.flowVal = el('span', '', 'FLOW 151 B/M');
    m01.cellVal = el('span', '', 'CELL 0.0 HZ');
    rMeta.appendChild(m01.flowVal);
    rMeta.appendChild(m01.cellVal);
    rulerRow.appendChild(rMeta);
    m01.rulerCv = el('canvas', 'c1-ruler-cv');
    rulerRow.appendChild(m01.rulerCv);
    bot.appendChild(rulerRow);

    const stStrip = el('div', 'c1-status-strip');
    m01.stOnline = el('div', 'c1-status-cell', 'ONLINE');
    m01.stRepair = el('div', 'c1-status-cell', 'REPAIR');
    m01.stOffline = el('div', 'c1-status-cell', 'OFFLINE');
    stStrip.appendChild(m01.stOnline);
    stStrip.appendChild(m01.stRepair);
    stStrip.appendChild(m01.stOffline);
    bot.appendChild(stStrip);

    const rotorsGrid = el('div', 'c1-rotors-grid');
    m01.rotorEls = [];
    for (let i = 0; i < 4; i++) {
      const cell = el('div', 'c1-rotor-cell');
      cell.title = `Toggle OSC ${i + 1} (${ROTOR_LABELS[i]})`;
      const rt = el('div', 'c1-rotor-top');
      rt.appendChild(el('span', '', `ROTOR 0${i + 1}`));
      const rpm = el('span', '', '2000');
      rt.appendChild(rpm);
      const bar = el('div', 'c1-rotor-bar');
      const fill = el('div', 'c1-rotor-fill');
      bar.appendChild(fill);
      const sub = el('div', 'c1-rotor-sub');
      const hlth = el('span', '', 'HLTH 73%');
      const typ = el('span', '', ROTOR_LABELS[i]);
      sub.appendChild(hlth);
      sub.appendChild(typ);
      cell.appendChild(rt);
      cell.appendChild(bar);
      cell.appendChild(sub);
      cell.addEventListener('click', () => {
        ensureAudio?.();
        const vm = store.state.voiceMatrix[i];
        if (vm) {
          vm.enabled = !vm.enabled;
          vm.status = vm.enabled ? 'ON STATION' : 'IDLE';
          store.set('voiceMatrix', store.state.voiceMatrix);
        }
      });
      rotorsGrid.appendChild(cell);
      m01.rotorEls.push({ cell, rpm, fill, hlth, typ });
    }
    bot.appendChild(rotorsGrid);
    s1.appendChild(bot);
  }

  // =========================================================================
  // M02: HARMONIC ENERGY · SEQ
  // =========================================================================
  const m02 = { cv: null, maxEl: null, avgEl: null, rsvEl: null, nowEl: null, runBtn: null };
  let m02Patterns = null;
  if (s2) {
    s2.innerHTML = '';
    const top = el('div', 'c1-m02-top');
    const stats = el('div', 'c1-m02-stats');
    m02.maxEl = el('span', '', 'MAX 95%');
    m02.avgEl = el('span', '', 'AVG 59%');
    m02.rsvEl = el('span', '', 'RSV 73%');
    m02.nowEl = el('span', '', 'NOW 01');
    stats.appendChild(m02.maxEl);
    stats.appendChild(m02.avgEl);
    stats.appendChild(m02.rsvEl);
    stats.appendChild(m02.nowEl);
    m02.runBtn = el('button', 'pill active', '[STOP]');
    m02.runBtn.type = 'button';
    m02.runBtn.addEventListener('click', () => {
      ensureAudio?.();
      store.set('seqRunning', !store.state.seqRunning);
    });
    top.appendChild(stats);
    top.appendChild(m02.runBtn);
    s2.appendChild(top);

    const wrap = el('div', 'c1-m02-cv-wrap');
    m02.cv = el('canvas', 'c1-m02-cv');
    wrap.appendChild(m02.cv);
    s2.appendChild(wrap);

    const getSeqMetrics = (w, h) => {
      const padL = 20;
      const padR = 4;
      const padT = 6;
      const gateH = 10;
      const lblH = 8;
      const padB = gateH + lblH + 4;
      const plotW = Math.max(16, w - padL - padR);
      const plotH = Math.max(16, h - padT - padB);
      return { padL, padR, padT, gateH, lblH, plotW, plotH, colW: plotW / 16 };
    };

    let dragMode = null; // 'val' | 'gate'
    let gatePaint = true;
    let lastPreviewStep = -1;

    const handleSeqPointer = (ev, isStart) => {
      const r = wrap.getBoundingClientRect();
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      const geo = getSeqMetrics(r.width, r.height);
      const idx = clamp(Math.floor((x - geo.padL) / geo.colW), 0, 15);
      if (isStart) {
        if (y >= geo.padT + geo.plotH + 1) {
          dragMode = 'gate';
          gatePaint = !store.state.seqGates[idx];
        } else {
          dragMode = 'val';
        }
      }
      if (dragMode === 'gate') {
        if (store.state.seqGates[idx] !== gatePaint) {
          const gates = [...store.state.seqGates];
          gates[idx] = gatePaint;
          store.set('seqGates', gates);
        }
      } else if (dragMode === 'val') {
        const val = Number(clamp(1 - (y - geo.padT) / geo.plotH, 0.05, 1.0).toFixed(2));
        const vals = [...store.state.seqValues];
        vals[idx] = val;
        store.set('seqValues', vals);
        if (isStart || idx !== lastPreviewStep) {
          lastPreviewStep = idx;
          const eng = getEngine?.();
          if (eng && typeof eng.triggerPluck === 'function' && store.state.audioInitialized) {
            const midi = quantizeStepToMidi(val, store.state.scaleIndex, 48, store.state.octave);
            eng.triggerPluck(midi, 0.35, 0.14, (idx / 15) * 2 - 1);
          }
        }
      }
    };

    wrap.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ensureAudio?.();
      lastPreviewStep = -1;
      wrap.setPointerCapture(ev.pointerId);
      handleSeqPointer(ev, true);
      const onMove = (e) => handleSeqPointer(e, false);
      const onUp = () => {
        dragMode = null;
        wrap.removeEventListener('pointermove', onMove);
        wrap.removeEventListener('pointerup', onUp);
        wrap.removeEventListener('pointercancel', onUp);
      };
      wrap.addEventListener('pointermove', onMove);
      wrap.addEventListener('pointerup', onUp);
      wrap.addEventListener('pointercancel', onUp);
    });
    m02.getSeqMetrics = getSeqMetrics;
  }

  // =========================================================================
  // M03: RESONANCE CELL
  // =========================================================================
  const m03 = { cv: null };
  let m03Patterns = null;
  if (s3) {
    s3.innerHTML = '';
    const wrap = el('div', 'c1-m03-wrap');
    m03.cv = el('canvas', 'c1-m03-cv');
    wrap.appendChild(m03.cv);
    s3.appendChild(wrap);

    wrap.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ensureAudio?.();
      wrap.setPointerCapture(ev.pointerId);
      const r = wrap.getBoundingClientRect();
      const startY = ev.clientY;
      const startVal = store.state.resonance;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dist = Math.hypot(ev.clientX - cx, ev.clientY - cy);
      const radialMode = dist > Math.min(r.width, r.height) * 0.34;

      const updateFromEv = (e) => {
        if (radialMode) {
          let ang = Math.atan2(e.clientY - cy, e.clientX - cx) * (180 / Math.PI);
          // Map 135..405 deg clockwise
          if (ang < 90) ang += 360;
          const norm = clamp((ang - 135) / 270, 0, 1);
          store.set('resonance', Number(norm.toFixed(3)));
        } else {
          const dy = startY - e.clientY;
          store.set('resonance', Number(clamp(startVal + dy / 95, 0, 1).toFixed(3)));
        }
      };
      if (radialMode) updateFromEv(ev);

      const onMove = (e) => updateFromEv(e);
      const onUp = () => {
        wrap.removeEventListener('pointermove', onMove);
        wrap.removeEventListener('pointerup', onUp);
        wrap.removeEventListener('pointercancel', onUp);
      };
      wrap.addEventListener('pointermove', onMove);
      wrap.addEventListener('pointerup', onUp);
      wrap.addEventListener('pointercancel', onUp);
    });
    wrap.addEventListener('wheel', (ev) => {
      ev.preventDefault();
      ensureAudio?.();
      const delta = ev.deltaY < 0 ? 0.03 : -0.03;
      store.set('resonance', Number(clamp(store.state.resonance + delta, 0, 1).toFixed(3)));
    }, { passive: false });
  }

  // =========================================================================
  // M04: VOICE FEED · WAVEFORM
  // =========================================================================
  const m04 = { cv: null };
  let m04Patterns = null;
  if (s4) {
    s4.innerHTML = '';
    const top = el('div', 'c1-m04-top');
    const metricsRow = el('div', 'c1-m04-metrics');
    m04.peakEl = el('span', '', 'PEAK -96.0 DBFS');
    m04.rmsEl = el('span', '', 'RMS -96.0 DBFS');
    m04.snrEl = el('span', '', 'SNR 0.0 DB');
    m04.crestEl = el('span', '', 'CREST 0.0 DB');
    metricsRow.appendChild(m04.peakEl);
    metricsRow.appendChild(m04.rmsEl);
    metricsRow.appendChild(m04.snrEl);
    metricsRow.appendChild(m04.crestEl);
    m04.ratioEl = el('span', '', '0 / 8 V');
    top.appendChild(metricsRow);
    top.appendChild(m04.ratioEl);
    s4.appendChild(top);

    const wrap = el('div', 'c1-m04-cv-wrap');
    m04.cv = el('canvas', 'c1-m04-cv');
    wrap.appendChild(m04.cv);
    s4.appendChild(wrap);

    const foot = el('div', 'c1-m04-foot');
    m04.footL = el('span', '', 'CH1 VOX RAW · SR 44.1 KHZ · GAIN -2.6 DB');
    m04.footR = el('span', '', 'FEED X1 · LIVE');
    foot.appendChild(m04.footL);
    foot.appendChild(m04.footR);
    s4.appendChild(foot);
  }

  // =========================================================================
  // M05: GATHERER XY MATRIX
  // =========================================================================
  const m05 = { cv: null, hopRows: [] };
  let m05Patterns = null;
  if (s5) {
    s5.innerHTML = '';
    const top = el('div', 'c1-m05-top');
    const gridWrap = el('div', 'c1-m05-grid-wrap');
    m05.cv = el('canvas', 'c1-m05-cv');
    gridWrap.appendChild(m05.cv);

    const logCol = el('div', 'c1-m05-log');
    logCol.appendChild(el('div', 'c1-m05-log-hdr', 'HOP LOG'));
    const logList = el('div', 'c1-m05-log-list');
    for (let i = 0; i < 8; i++) {
      const row = el('div', 'c1-m05-hop');
      const txt = el('div', 'c1-m05-hop-txt');
      const sec = el('span', '', '--');
      const val = el('span', '', '0.00');
      txt.appendChild(sec);
      txt.appendChild(val);
      const bar = el('div', 'c1-m05-hop-bar');
      const fill = el('div', 'c1-m05-hop-fill');
      bar.appendChild(fill);
      row.appendChild(txt);
      row.appendChild(bar);
      logList.appendChild(row);
      m05.hopRows.push({ sec, val, fill });
    }
    logCol.appendChild(logList);
    top.appendChild(gridWrap);
    top.appendChild(logCol);
    s5.appendChild(top);

    const foot = el('div', 'c1-m05-foot');
    const cSec = el('div', 'c1-m05-fcell');
    cSec.appendChild(el('div', 'c1-m05-flbl', 'TARGET SECTOR'));
    m05.secVal = el('div', 'c1-m05-fval', 'C5');
    cSec.appendChild(m05.secVal);
    const cDel = el('div', 'c1-m05-fcell');
    cDel.appendChild(el('div', 'c1-m05-flbl', 'DELAY MS'));
    m05.delVal = el('div', 'c1-m05-fval', '0.360');
    cDel.appendChild(m05.delVal);
    const cFb = el('div', 'c1-m05-fcell');
    cFb.appendChild(el('div', 'c1-m05-flbl', 'FEEDBACK'));
    m05.fbVal = el('div', 'c1-m05-fval', '0.580');
    cFb.appendChild(m05.fbVal);
    foot.appendChild(cSec);
    foot.appendChild(cDel);
    foot.appendChild(cFb);
    s5.appendChild(foot);

    const getGridBox = (w, h) => {
      const padL = 12;
      const padT = 12;
      const padR = 4;
      const padB = 4;
      const gw = Math.max(24, w - padL - padR);
      const gh = Math.max(24, h - padT - padB);
      return { padL, padT, gw, gh };
    };
    m05.getGridBox = getGridBox;

    const updateXy = (ev) => {
      const r = gridWrap.getBoundingClientRect();
      const box = getGridBox(r.width, r.height);
      const u = clamp((ev.clientX - r.left - box.padL) / box.gw, 0, 1);
      const v = clamp((ev.clientY - r.top - box.padT) / box.gh, 0, 1);
      const dTime = Number((0.04 + u * 0.81).toFixed(3));
      const dFb = Number(((1 - v) * 0.85).toFixed(3));
      store.patch({ delayTime: dTime, delayFeedback: dFb });
      const ci = clamp(Math.floor(u * 8), 0, 7);
      const ri = clamp(Math.floor(v * 8), 0, 7);
      const secCode = `${SECTORS_X[ci]}${ri + 1}`;
      if (secCode !== lastHopSector) {
        lastHopSector = secCode;
        const hopLabel = `${String(hopSeq++ % 100).padStart(2, '0')} ${secCode}`;
        store.pushXyHop(hopLabel, Number(((u + (1 - v)) * 0.5).toFixed(2)));
        renderHopLog();
      }
    };

    gridWrap.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ensureAudio?.();
      lastHopSector = '';
      gridWrap.setPointerCapture(ev.pointerId);
      updateXy(ev);
      const onMove = (e) => updateXy(e);
      const onUp = () => {
        gridWrap.removeEventListener('pointermove', onMove);
        gridWrap.removeEventListener('pointerup', onUp);
        gridWrap.removeEventListener('pointercancel', onUp);
      };
      gridWrap.addEventListener('pointermove', onMove);
      gridWrap.addEventListener('pointerup', onUp);
      gridWrap.addEventListener('pointercancel', onUp);
    });
  }

  function renderHopLog() {
    const log = store.state.xyHopLog || [];
    for (let i = 0; i < 8; i++) {
      const item = log[i];
      const row = m05.hopRows[i];
      if (!row) continue;
      if (item) {
        row.sec.textContent = item.sector;
        row.val.textContent = Number(item.val).toFixed(2);
        row.fill.style.width = `${Math.round(clamp(item.val, 0, 1) * 100)}%`;
      } else {
        row.sec.textContent = '--';
        row.val.textContent = '0.00';
        row.fill.style.width = '0%';
      }
    }
  }

  // =========================================================================
  // M06: TERRAIN ENVELOPE
  // =========================================================================
  const m06 = { cv: null, handles: [] };
  if (s6) {
    s6.innerHTML = '';
    const wrap = el('div', 'c1-m06-wrap');
    m06.cv = el('canvas', 'c1-m06-cv');
    wrap.appendChild(m06.cv);
    s6.appendChild(wrap);

    const getEnvFrame = (w, h) => {
      const x0 = Math.max(8, w * 0.14);
      const x1 = w - 6;
      const yBase = h - Math.max(16, h * 0.22);
      const yPeak = Math.max(14, h * 0.18);
      return { x0, x1, yBase, yPeak, ew: Math.max(20, x1 - x0), eh: Math.max(16, yBase - yPeak) };
    };
    const getAdsrPoints = (adsr, f) => {
      const aW = (0.06 + clamp(adsr.a, 0, 1) * 0.24) * f.ew;
      const dW = (0.06 + clamp(adsr.d, 0, 1) * 0.24) * f.ew;
      const rW = (0.08 + clamp(adsr.r, 0, 1) * 0.28) * f.ew;
      const susY = f.yBase - clamp(adsr.s, 0.05, 1) * f.eh;
      const xA = f.x0 + aW;
      const xD = xA + dW;
      const xS = Math.max(xD + 6, f.x1 - rW);
      return [
        { k: 'a', x: xA, y: f.yPeak },
        { k: 'd', x: xD, y: susY },
        { k: 's', x: (xD + xS) * 0.5, y: susY },
        { k: 'r', x: xS, y: susY },
      ];
    };

    wrap.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ensureAudio?.();
      const r = wrap.getBoundingClientRect();
      const px = ev.clientX - r.left;
      const py = ev.clientY - r.top;
      const f = getEnvFrame(r.width, r.height);
      const pts = getAdsrPoints(store.state.adsr, f);

      let best = -1;
      let bestDist = 16;
      pts.forEach((pt, idx) => {
        const d = Math.hypot(px - pt.x, py - pt.y);
        if (d < bestDist) {
          bestDist = d;
          best = idx;
        }
      });
      if (best === -1) {
        // Fallback nearest horizontally so any drag edits meaningfully
        best = px < pts[0].x + 8 ? 0 : px < pts[1].x + 8 ? 1 : px < pts[3].x - 6 ? 2 : 3;
      }
      activeAdsrHandle = best;
      wrap.setPointerCapture(ev.pointerId);

      const applyDrag = (e) => {
        const nx = e.clientX - r.left;
        const ny = e.clientY - r.top;
        const cur = { ...store.state.adsr };
        if (activeAdsrHandle === 0) {
          cur.a = Number(clamp(((nx - f.x0) / f.ew - 0.06) / 0.24, 0.01, 1).toFixed(3));
        } else if (activeAdsrHandle === 1) {
          const curAX = f.x0 + (0.06 + cur.a * 0.24) * f.ew;
          cur.d = Number(clamp(((nx - curAX) / f.ew - 0.06) / 0.24, 0.01, 1).toFixed(3));
          cur.s = Number(clamp((f.yBase - ny) / f.eh, 0.05, 1).toFixed(3));
        } else if (activeAdsrHandle === 2) {
          cur.s = Number(clamp((f.yBase - ny) / f.eh, 0.05, 1).toFixed(3));
        } else if (activeAdsrHandle === 3) {
          cur.r = Number(clamp(((f.x1 - nx) / f.ew - 0.08) / 0.28, 0.01, 1).toFixed(3));
        }
        store.set('adsr', cur);
      };
      applyDrag(ev);

      const onMove = (e) => applyDrag(e);
      const onUp = () => {
        activeAdsrHandle = -1;
        wrap.removeEventListener('pointermove', onMove);
        wrap.removeEventListener('pointerup', onUp);
        wrap.removeEventListener('pointercancel', onUp);
      };
      wrap.addEventListener('pointermove', onMove);
      wrap.addEventListener('pointerup', onUp);
      wrap.addEventListener('pointercancel', onUp);
    });

    m06.getEnvFrame = getEnvFrame;
    m06.getAdsrPoints = getAdsrPoints;
  }

  // =========================================================================
  // M07: SYNTH CLOCK · ID
  // =========================================================================
  const m07 = { iconCv: null, bars: [] };
  if (s7) {
    s7.innerHTML = '';
    const top = el('div', 'c1-m07-top');
    const left = el('div', 'c1-m07-left');
    left.appendChild(el('div', 'c1-m07-unit', 'UNIT TET C7'));
    m07.bpmEl = el('div', 'c1-m07-bpm', '151');
    m07.bpmEl.title = 'Drag vertically to change BPM (60..220)';
    m07.badgeEl = el('button', 'c1-m07-badge on', 'ONLINE');
    m07.badgeEl.type = 'button';
    m07.badgeEl.addEventListener('click', () => {
      ensureAudio?.();
      store.set('seqRunning', !store.state.seqRunning);
    });
    left.appendChild(m07.bpmEl);
    left.appendChild(m07.badgeEl);

    const right = el('div', 'c1-m07-right');
    m07.iconCv = el('canvas', 'c1-m07-icon-cv');
    right.appendChild(m07.iconCv);

    top.appendChild(left);
    top.appendChild(right);
    s7.appendChild(top);

    m07.bpmEl.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ensureAudio?.();
      m07.bpmEl.setPointerCapture(ev.pointerId);
      const startY = ev.clientY;
      const startBpm = store.state.bpm;
      const onMove = (e) => {
        const next = Math.round(clamp(startBpm + (startY - e.clientY) * 0.9, 60, 220));
        store.set('bpm', next);
      };
      const onUp = () => {
        m07.bpmEl.removeEventListener('pointermove', onMove);
        m07.bpmEl.removeEventListener('pointerup', onUp);
        m07.bpmEl.removeEventListener('pointercancel', onUp);
      };
      m07.bpmEl.addEventListener('pointermove', onMove);
      m07.bpmEl.addEventListener('pointerup', onUp);
      m07.bpmEl.addEventListener('pointercancel', onUp);
    });

    const barsWrap = el('div', 'c1-m07-bars');
    const barDefs = [
      { label: 'GRAIN', key: 'grainSize' },
      { label: 'REVERB', key: 'reverbMix' },
      { label: 'CUTOFF', key: 'topoX' },
      { label: 'DRIFT', key: 'driftAmount' },
    ];
    for (const def of barDefs) {
      const row = el('div', 'c1-m07-brow');
      const lbl = el('span', 'c1-m07-blbl', def.label);
      const track = el('div', 'c1-m07-btrack');
      const fill = el('div', 'c1-m07-bfill');
      track.appendChild(fill);
      const val = el('span', 'c1-m07-bval', '0%');
      row.appendChild(lbl);
      row.appendChild(track);
      row.appendChild(val);

      const applyVal = (e) => {
        const r = track.getBoundingClientRect();
        const norm = clamp((e.clientX - r.left) / Math.max(8, r.width), 0, 1);
        store.set(def.key, Number(norm.toFixed(3)));
      };
      row.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        ensureAudio?.();
        row.setPointerCapture(ev.pointerId);
        applyVal(ev);
        const onMove = (e) => applyVal(e);
        const onUp = () => {
          row.removeEventListener('pointermove', onMove);
          row.removeEventListener('pointerup', onUp);
          row.removeEventListener('pointercancel', onUp);
        };
        row.addEventListener('pointermove', onMove);
        row.addEventListener('pointerup', onUp);
        row.addEventListener('pointercancel', onUp);
      });
      barsWrap.appendChild(row);
      m07.bars.push({ key: def.key, fill, val });
    }
    s7.appendChild(barsWrap);
  }

  // =========================================================================
  // M08: SIGNAL · DECODE + 16/17-KEY MICRO PIANO (C3..E4 + octave shift)
  // =========================================================================
  const m08 = { ribbonCv: null, keys: [] };
  if (s8) {
    s8.innerHTML = '';
    const top = el('div', 'c1-m08-top');
    const meta = el('div', 'c1-m08-meta');
    m08.charEl = el('span', '', 'CHAR C3');
    m08.bpmEl = el('span', '', 'BPM 151');
    m08.sigEl = el('span', '', 'SIG -96DB');
    m08.decEl = el('span', '', 'DECODE');
    meta.appendChild(m08.charEl);
    meta.appendChild(m08.bpmEl);
    meta.appendChild(m08.sigEl);
    meta.appendChild(m08.decEl);

    const octBox = el('div', 'c1-m08-oct');
    const octDown = el('button', 'pill', '[-');
    octDown.textContent = '-';
    octDown.type = 'button';
    m08.octVal = el('span', '', 'OCT +0');
    const octUp = el('button', 'pill', '+');
    octUp.type = 'button';
    octDown.addEventListener('click', () => store.set('octave', clamp(store.state.octave - 1, -2, 2)));
    octUp.addEventListener('click', () => store.set('octave', clamp(store.state.octave + 1, -2, 2)));
    octBox.appendChild(octDown);
    octBox.appendChild(m08.octVal);
    octBox.appendChild(octUp);

    top.appendChild(meta);
    top.appendChild(octBox);
    s8.appendChild(top);

    const ribWrap = el('div', 'c1-m08-ribbon-wrap');
    m08.ribbonCv = el('canvas', 'c1-m08-ribbon-cv');
    ribWrap.appendChild(m08.ribbonCv);
    s8.appendChild(ribWrap);

    const keysWrap = el('div', 'c1-m08-keys');
    // C3..E4 inclusive (10 white keys + 7 black keys = 17 semitones, matching QWERTY_MAP C3..E4)
    const whites = [
      { base: 48, lbl: 'C' }, { base: 50, lbl: 'D' }, { base: 52, lbl: 'E' },
      { base: 53, lbl: 'F' }, { base: 55, lbl: 'G' }, { base: 57, lbl: 'A' },
      { base: 59, lbl: 'B' }, { base: 60, lbl: 'C' }, { base: 62, lbl: 'D' },
      { base: 64, lbl: 'E' },
    ];
    const blacks = [
      { base: 49, afterIdx: 0 }, { base: 51, afterIdx: 1 },
      { base: 54, afterIdx: 3 }, { base: 56, afterIdx: 4 }, { base: 58, afterIdx: 5 },
      { base: 61, afterIdx: 7 }, { base: 63, afterIdx: 8 },
    ];

    const whiteW = 100 / whites.length;
    const blackW = whiteW * 0.62;
    let pointerDownNote = null;

    const triggerKeyDown = async (baseMidi) => {
      const midi = baseMidi + store.state.octave * 12;
      const eng = await ensureAudio?.();
      store.state.activeNotes.add(midi);
      const name = midiToNoteName(midi);
      store.set('lastNoteName', name);
      store.pushDecodeChar(name.replace('#', '+'));
      if (eng && typeof eng.noteOn === 'function') eng.noteOn(midi, 0.78, 'ui');
      store.emit('note', { midi, on: true, source: 'ui' });
      return midi;
    };

    const triggerKeyUp = (midi) => {
      if (midi === null) return;
      store.state.activeNotes.delete(midi);
      const eng = getEngine?.();
      if (eng && typeof eng.noteOff === 'function') eng.noteOff(midi);
      store.emit('note', { midi, on: false, source: 'ui' });
    };

    const bindKey = (node, baseMidi) => {
      node.addEventListener('pointerdown', (ev) => {
        ev.preventDefault();
        if (pointerDownNote !== null) triggerKeyUp(pointerDownNote);
        const midi = baseMidi + store.state.octave * 12;
        pointerDownNote = midi;
        triggerKeyDown(baseMidi);
      });
      node.addEventListener('pointerenter', () => {
        if (pointerDownNote !== null) {
          const midi = baseMidi + store.state.octave * 12;
          if (midi !== pointerDownNote) {
            triggerKeyUp(pointerDownNote);
            pointerDownNote = midi;
            triggerKeyDown(baseMidi);
          }
        }
      });
    };

    window.addEventListener('pointerup', () => {
      if (pointerDownNote !== null) {
        triggerKeyUp(pointerDownNote);
        pointerDownNote = null;
      }
    });
    window.addEventListener('pointercancel', () => {
      if (pointerDownNote !== null) {
        triggerKeyUp(pointerDownNote);
        pointerDownNote = null;
      }
    });

    whites.forEach((wk, i) => {
      const node = el('div', 'c1-wk', wk.lbl);
      node.style.left = `${i * whiteW}%`;
      node.style.width = `${whiteW}%`;
      bindKey(node, wk.base);
      keysWrap.appendChild(node);
      m08.keys.push({ node, base: wk.base, isWhite: true, lbl: wk.lbl });
    });

    blacks.forEach((bk) => {
      const node = el('div', 'c1-bk', '#');
      node.style.left = `${(bk.afterIdx + 1) * whiteW - blackW / 2}%`;
      node.style.width = `${blackW}%`;
      bindKey(node, bk.base);
      keysWrap.appendChild(node);
      m08.keys.push({ node, base: bk.base, isWhite: false });
    });

    s8.appendChild(keysWrap);
  }

  // Initial sync of static DOM elements
  renderHopLog();

  // Keep canvas redraw sharp on container resize
  let needsResizeTick = false;
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => { needsResizeTick = true; });
    [s1, s2, s3, s4, s5, s6, s7, s8].forEach((n) => n && ro.observe(n));
  }

  // =========================================================================
  // DRAW FUNCTIONS
  // =========================================================================
  function drawFuelBar(st) {
    if (!m01.fuelCv) return;
    const { ctx, w, h } = sizeCanvas(m01.fuelCv);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const segs = 20;
    const barX = 4;
    const barW = Math.max(8, Math.min(18, w * 0.36));
    const padT = 5;
    const padB = 5;
    const trackH = Math.max(20, h - padT - padB);
    const stepH = trackH / segs;
    const filled = Math.round(clamp(st.masterGain, 0, 1) * segs);

    // Outer frame for bar
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(barX - 1.5, padT - 1.5, barW + 3, trackH + 3);

    for (let i = 0; i < segs; i++) {
      const fromBot = segs - 1 - i;
      const y = padT + i * stepH + 0.8;
      const sh = Math.max(1.2, stepH - 1.6);
      if (fromBot < filled) {
        ctx.fillStyle = INK;
        if (fromBot < 4) {
          // Reserve zone solid black
          ctx.fillRect(barX, y, barW, sh);
        } else {
          // Crisp outlined solid/dense bars
          ctx.fillRect(barX, y, barW, sh);
        }
      } else {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 0.55;
        ctx.strokeRect(barX, y, barW, sh);
      }
    }

    // Ruler ticks & 100..0 labels
    ctx.font = `700 ${clamp(Math.round(w * 0.14), 5, 6.8)}px "JetBrains Mono", monospace`;
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const tickX0 = barX + barW + 3;
    for (let i = 0; i <= 20; i++) {
      const y = Math.round(padT + (i / 20) * trackH) + 0.5;
      const isMaj = i % 5 === 0;
      ctx.lineWidth = isMaj ? 0.8 : 0.45;
      ctx.beginPath();
      ctx.moveTo(tickX0, y);
      ctx.lineTo(tickX0 + (isMaj ? 5 : 2.5), y);
      ctx.stroke();
      if (isMaj) {
        ctx.fillText(String(100 - i * 5), tickX0 + 7, y);
      }
    }

    // Dashed reserve bracket at 20%
    const rsvY = Math.round(padT + trackH * 0.8) + 0.5;
    ctx.lineWidth = 0.7;
    ctx.setLineDash([2, 1.5]);
    ctx.beginPath();
    ctx.moveTo(0, rsvY);
    ctx.lineTo(w, rsvY);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawPhaseDial(st) {
    if (!m01.phaseCv) return;
    const { ctx, w, h } = sizeCanvas(m01.phaseCv);
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    const r = Math.min(w, h) * 0.42;
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 0.5;
    ctx.setLineDash([1.5, 1.5]);
    ctx.beginPath();
    ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
    ctx.stroke();
    ctx.setLineDash([]);

    const phase = st.lfos[0]?.phase || 0;
    const px = cx + Math.cos(phase) * r * 0.88;
    const py = cy + Math.sin(phase) * r * 0.88;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, py, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawSpark(canvas, data, lo = 0, hi = 1) {
    if (!canvas) return;
    const { ctx, w, h } = sizeCanvas(canvas);
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.45;
    ctx.setLineDash([1.5, 2]);
    ctx.beginPath();
    ctx.moveTo(0, h * 0.5);
    ctx.lineTo(w, h * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let i = 0; i < data.length; i++) {
      const x = (i / (data.length - 1)) * (w - 2) + 1;
      const t = clamp((data[i] - lo) / (hi - lo), 0, 1);
      const y = h - 2 - t * (h - 4);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    // End dot
    const lastT = clamp((data[data.length - 1] - lo) / (hi - lo), 0, 1);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(w - 1, h - 2 - lastT * (h - 4), 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMiniHist(fft) {
    if (!m01.histCv) return;
    const { ctx, w, h } = sizeCanvas(m01.histCv);
    ctx.clearRect(0, 0, w, h);
    const bars = 12;
    const gap = 1.5;
    const bw = Math.max(2, (w - gap * (bars - 1)) / bars);
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;

    for (let i = 0; i < bars; i++) {
      let sum = 0;
      const start = Math.floor((i / bars) * (fft.length * 0.65));
      const end = Math.max(start + 1, Math.floor(((i + 1) / bars) * (fft.length * 0.65)));
      for (let k = start; k < end && k < fft.length; k++) sum += fft[k];
      const norm = clamp(sum / ((end - start) * 255), 0.04, 1);
      const bh = Math.max(2, norm * (h - 2));
      const x = i * (bw + gap);
      const y = h - 1 - bh;
      ctx.fillRect(x, y, bw, bh);
    }
  }

  function drawRuler(st) {
    if (!m01.rulerCv) return;
    const { ctx, w, h } = sizeCanvas(m01.rulerCv);
    ctx.clearRect(0, 0, w, h);
    const baseY = Math.round(h * 0.66) + 0.5;
    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    ctx.lineTo(w, baseY);
    ctx.stroke();

    ctx.font = `700 ${clamp(Math.round(h * 0.28), 4.8, 6.2)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    const maxTick = 300;
    const step = 10;
    for (let v = 0; v <= maxTick; v += step) {
      const x = Math.round((v / maxTick) * (w - 14) + 7) + 0.5;
      const maj = v % 50 === 0;
      ctx.lineWidth = maj ? 0.85 : 0.45;
      ctx.beginPath();
      ctx.moveTo(x, baseY);
      ctx.lineTo(x, baseY - (maj ? 5 : 2.5));
      ctx.stroke();
      if (maj) ctx.fillText(String(v), x, baseY - 5.5);
    }
    // Live triangle marker for BPM
    const mNorm = clamp(st.bpm / 300, 0, 1);
    const mx = mNorm * (w - 14) + 7;
    ctx.beginPath();
    ctx.moveTo(mx, baseY + 0.5);
    ctx.lineTo(mx - 3, baseY + 5);
    ctx.lineTo(mx + 3, baseY + 5);
    ctx.closePath();
    ctx.fill();
  }

  function drawSeq(st) {
    if (!m02.cv) return;
    const { ctx, w, h } = sizeCanvas(m02.cv);
    if (!m02Patterns) m02Patterns = makeHatchPatterns(ctx);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const g = m02.getSeqMetrics(w, h);
    // Horizontal dashed gridlines 100..0
    ctx.font = `700 5.5px "JetBrains Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;

    for (let t = 0; t <= 4; t++) {
      const y = Math.round(g.padT + (t / 4) * g.plotH) + 0.5;
      ctx.lineWidth = t === 4 ? 0.85 : 0.5;
      ctx.setLineDash(t === 4 ? [] : [2, 2]);
      ctx.beginPath();
      ctx.moveTo(g.padL, y);
      ctx.lineTo(w - g.padR, y);
      ctx.stroke();
      ctx.setLineDash([]);
      if (t % 2 === 0 || h >= 72) {
        ctx.fillText(String(100 - t * 25), g.padL - 3, y);
      }
    }

    const barGap = Math.max(2, g.colW * 0.22);
    const barW = Math.max(4, g.colW - barGap);
    const stepIdx = st.seqStep % 16;

    for (let i = 0; i < 16; i++) {
      const x = g.padL + i * g.colW + barGap * 0.5;
      const val = clamp(st.seqValues[i] ?? 0.5, 0.04, 1);
      const gated = !!st.seqGates[i];
      const active = i === stepIdx;
      const totalH = Math.max(3, val * g.plotH);
      const yTop = g.padT + g.plotH - totalH;
      const tier1H = totalH * 0.62;
      const ySplit = g.padT + g.plotH - tier1H;

      // Active playhead column outline frame
      if (active) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.05;
        ctx.strokeRect(x - 1.5, g.padT - 2, barW + 3, g.plotH + g.gateH + 4);
        // Tiny inverted triangle above active column
        const midX = x + barW / 2;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.moveTo(midX, g.padT - 1);
        ctx.lineTo(midX - 2.5, g.padT - 4.5);
        ctx.lineTo(midX + 2.5, g.padT - 4.5);
        ctx.closePath();
        ctx.fill();
      }

      if (gated) {
        // 2-tier pure black hatched bars: upper light hatch, lower dense hatch
        ctx.fillStyle = m02Patterns.light;
        ctx.fillRect(x, yTop, barW, Math.max(1, ySplit - yTop));
        ctx.fillStyle = active ? INK : m02Patterns.dense;
        ctx.fillRect(x, ySplit, barW, Math.max(1, tier1H));
        ctx.strokeStyle = INK;
        ctx.lineWidth = active ? 1.0 : 0.75;
        ctx.strokeRect(x, yTop, barW, totalH);
        ctx.beginPath();
        ctx.moveTo(x, ySplit);
        ctx.lineTo(x + barW, ySplit);
        ctx.stroke();
      } else {
        // Muted step: crisp dotted hollow outline
        ctx.strokeStyle = INK;
        ctx.lineWidth = 0.65;
        ctx.setLineDash([1.5, 1.5]);
        ctx.strokeRect(x, yTop, barW, totalH);
        ctx.setLineDash([]);
      }

      // Bottom gate checkbox rect
      const gy = g.padT + g.plotH + 3;
      const gh = Math.max(5, g.gateH - 3);
      if (gated) {
        ctx.fillStyle = INK;
        ctx.fillRect(x, gy, barW, gh);
      } else {
        ctx.fillStyle = BG;
        ctx.fillRect(x, gy, barW, gh);
        ctx.strokeStyle = INK;
        ctx.lineWidth = 0.7;
        ctx.strokeRect(x, gy, barW, gh);
      }

      // Step tick numbers (every 4th or all if wide)
      if (g.colW >= 18 || i % 4 === 0 || active) {
        ctx.fillStyle = INK;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.font = `${active ? 700 : 400} 5px "JetBrains Mono", monospace`;
        ctx.fillText(String(i + 1).padStart(2, '0'), x + barW / 2, gy + gh + 1.5);
      }
    }
  }

  function drawResonanceDial(st) {
    if (!m03.cv) return;
    const { ctx, w, h } = sizeCanvas(m03.cv);
    if (!m03Patterns) m03Patterns = makeHatchPatterns(ctx);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.51;
    const outerR = Math.min(w, h) * 0.42;
    const innerR = outerR * 0.68;
    const startAng = Math.PI * 0.75; // 135 deg
    const sweep = Math.PI * 1.5;     // 270 deg
    const val = clamp(st.resonance, 0, 1);
    const valAng = startAng + val * sweep;

    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;

    // Outer & inner track arcs
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, startAng, startAng + sweep);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, startAng, startAng + sweep);
    ctx.stroke();

    // Hatched progress arc segment
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - 1, startAng, valAng);
    ctx.arc(cx, cy, innerR + 1, valAng, startAng, true);
    ctx.closePath();
    ctx.fillStyle = m03Patterns.diagFine;
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Outer tick marks 0..100
    for (let i = 0; i <= 50; i++) {
      const a = startAng + (i / 50) * sweep;
      const maj = i % 5 === 0;
      const r0 = outerR + (maj ? 0.5 : 0.8);
      const r1 = outerR + (maj ? 4.5 : 2.5);
      ctx.lineWidth = maj ? 0.85 : 0.45;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.stroke();
    }

    // Dial needle marker
    const nx0 = cx + Math.cos(valAng) * (innerR - 2);
    const ny0 = cy + Math.sin(valAng) * (innerR - 2);
    const nx1 = cx + Math.cos(valAng) * (outerR + 3);
    const ny1 = cy + Math.sin(valAng) * (outerR + 3);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(nx0, ny0);
    ctx.lineTo(nx1, ny1);
    ctx.stroke();

    // Numeric 0 / 50 / 100 labels
    ctx.fillStyle = INK;
    ctx.font = `700 ${clamp(Math.round(outerR * 0.14), 4.8, 6.2)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('50', cx, cy - outerR * 0.82);
    ctx.fillText('0', cx + Math.cos(startAng) * (outerR + 8), cy + Math.sin(startAng) * (outerR + 6));
    ctx.fillText('100', cx + Math.cos(startAng + sweep) * (outerR + 8), cy + Math.sin(startAng + sweep) * (outerR + 6));

    // Center condensed readout
    ctx.save();
    ctx.translate(cx, cy - outerR * 0.04);
    ctx.scale(0.84, 1);
    ctx.font = `400 ${clamp(Math.round(outerR * 0.56), 14, 24)}px "JetBrains Mono", monospace`;
    ctx.fillText(String(Math.round(val * 100)), 0, 0);
    ctx.restore();

    ctx.font = `700 ${clamp(Math.round(outerR * 0.16), 5.2, 6.8)}px "JetBrains Mono", monospace`;
    ctx.fillText('Q %', cx, cy + outerR * 0.34);

    // Bottom corner micro labels
    const qVal = (0.5 + val * 23.5).toFixed(1);
    ctx.font = `700 ${clamp(Math.round(w * 0.048), 4.8, 6.2)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`Q ${qVal}`, 3, h - 2);
    ctx.textAlign = 'right';
    ctx.fillText(modeShort(st.filterMode), w - 3, h - 2);
  }

  function drawOscilloscope(metrics, st) {
    if (!m04.cv) return;
    const { ctx, w, h } = sizeCanvas(m04.cv);
    if (!m04Patterns) m04Patterns = makeHatchPatterns(ctx);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const meterW = Math.max(18, Math.min(26, w * 0.05));
    const plotW = Math.max(60, w - meterW - 6);
    const padL = 4;
    const padT = 4;
    const rulerH = 10;
    const usableH = Math.max(30, h - padT - rulerH);
    const upperH = usableH * 0.54;
    const lowerY = padT + upperH + 3;
    const lowerH = Math.max(14, usableH - upperH - 4);
    const midY = padT + upperH * 0.5;

    ctx.strokeStyle = INK;
    ctx.fillStyle = INK;

    // Vertical 1 SEC..5 SEC gridlines
    ctx.font = `700 5px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    for (let s = 1; s <= 5; s++) {
      const x = Math.round(padL + (s / 5.4) * plotW) + 0.5;
      ctx.lineWidth = 0.5;
      ctx.setLineDash([1.5, 2.5]);
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, lowerY + lowerH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(x, lowerY + lowerH);
      ctx.lineTo(x, lowerY + lowerH + 3);
      ctx.stroke();
      ctx.fillText(`${s} SEC`, x, h - 1);
    }

    // Upper trace centerline + micro-ticks
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(padL, midY);
    ctx.lineTo(padL + plotW, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i <= 40; i++) {
      const x = padL + (i / 40) * plotW;
      ctx.lineWidth = i % 8 === 0 ? 0.8 : 0.45;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + (i % 8 === 0 ? 4 : 2));
      ctx.stroke();
    }

    // Upper waveform: rawTime with adaptive visual scaling for crisp oscilloscope legibility
    const raw = metrics.rawTime;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    const len = raw ? raw.length : 0;
    let maxAbs = 0;
    for (let i = 0; i < len; i++) {
      const a = Math.abs(raw[i] || 0);
      if (a > maxAbs) maxAbs = a;
    }
    const visGain = maxAbs > 0.008 ? Math.min(4.2, 0.85 / maxAbs) : 1.0;
    const drawN = Math.min(len, 256);
    for (let i = 0; i < drawN; i++) {
      const sample = clamp((raw[Math.floor((i / drawN) * len)] || 0) * visGain, -1, 1);
      const x = padL + (i / (drawN - 1)) * plotW;
      const y = midY - sample * (upperH * 0.44);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    if (drawN > 1) ctx.stroke();

    // Divider line between upper & lower tracks
    ctx.lineWidth = 0.65;
    ctx.beginPath();
    ctx.moveTo(padL, lowerY - 1.5);
    ctx.lineTo(padL + plotW, lowerY - 1.5);
    ctx.stroke();

    // Lower trace: live scrolling RMS envelope with hatched fill
    const envBaseY = lowerY + lowerH;
    ctx.beginPath();
    ctx.moveTo(padL, envBaseY);
    for (let i = 0; i < rmsHistory.length; i++) {
      const x = padL + (i / (rmsHistory.length - 1)) * plotW;
      const y = envBaseY - clamp(rmsHistory[i], 0, 1) * (lowerH - 2);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(padL + plotW, envBaseY);
    ctx.closePath();
    ctx.fillStyle = m04Patterns.light;
    ctx.fill();

    ctx.lineWidth = 0.85;
    ctx.beginPath();
    for (let i = 0; i < rmsHistory.length; i++) {
      const x = padL + (i / (rmsHistory.length - 1)) * plotW;
      const y = envBaseY - clamp(rmsHistory[i], 0, 1) * (lowerH - 2);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Lower baseline
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(padL, envBaseY);
    ctx.lineTo(padL + plotW, envBaseY);
    ctx.stroke();

    // Far-right vertical segmented LVL meter
    const mx = w - meterW + 2;
    const mw = meterW - 5;
    const mSegs = 16;
    const mTop = padT + 1;
    const mBot = lowerY + lowerH;
    const mH = mBot - mTop;
    const stepH = mH / mSegs;
    const lvl = clamp(Math.max(metrics.levelL || 0, metrics.levelR || 0), 0, 1);
    const activeSegs = Math.round(lvl * mSegs);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.7;
    ctx.strokeRect(mx - 1, mTop - 1, mw + 2, mH + 2);
    for (let i = 0; i < mSegs; i++) {
      const fromBot = mSegs - 1 - i;
      const sy = mTop + i * stepH + 0.7;
      const sh = Math.max(1, stepH - 1.4);
      if (fromBot < activeSegs) {
        ctx.fillStyle = INK;
        ctx.fillRect(mx, sy, mw, sh);
      } else {
        ctx.lineWidth = 0.4;
        ctx.strokeRect(mx, sy, mw, sh);
      }
    }
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('LVL', mx + mw / 2, h - 1);

    // Subtle standby notice when audio isn't started yet
    if (!st.audioInitialized) {
      ctx.font = `700 5.5px "JetBrains Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillStyle = INK;
      ctx.fillText('STANDBY', padL + 3, padT + 5);
    }
  }

  function drawXyMatrix(st) {
    if (!m05.cv) return;
    const { ctx, w, h } = sizeCanvas(m05.cv);
    if (!m05Patterns) m05Patterns = makeHatchPatterns(ctx);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const b = m05.getGridBox(w, h);
    const cw = b.gw / 8;
    const ch = b.gh / 8;
    const u = clamp((st.delayTime - 0.04) / 0.81, 0, 1);
    const v = 1 - clamp(st.delayFeedback / 0.85, 0, 1);
    const targetX = b.padL + u * b.gw;
    const targetY = b.padT + v * b.gh;
    const tCol = u * 8 - 0.5;
    const tRow = v * 8 - 0.5;

    // Axis labels A-H and 1-8
    ctx.fillStyle = INK;
    ctx.font = `700 5.5px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let c = 0; c < 8; c++) {
      ctx.fillText(SECTORS_X[c], b.padL + (c + 0.5) * cw, b.padT * 0.5);
    }
    for (let r = 0; r < 8; r++) {
      ctx.fillText(String(r + 1), b.padL * 0.45, b.padT + (r + 0.5) * ch);
    }

    // Cells: 4x4 sub-dot matrix + dynamic cross-hatched density cluster around crosshair
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cx0 = b.padL + c * cw;
        const cy0 = b.padT + r * ch;
        const dist = Math.hypot(c - tCol, r - tRow);

        if (dist < 0.72) {
          ctx.fillStyle = INK;
          ctx.fillRect(cx0 + 1, cy0 + 1, cw - 2, ch - 2);
        } else if (dist < 1.55) {
          ctx.fillStyle = m05Patterns.cross;
          ctx.fillRect(cx0 + 0.5, cy0 + 0.5, cw - 1, ch - 1);
        } else if (dist < 2.45) {
          ctx.fillStyle = m05Patterns.sparseCross;
          ctx.fillRect(cx0 + 0.5, cy0 + 0.5, cw - 1, ch - 1);
        } else {
          // Reference sub-dotted empty cells
          ctx.fillStyle = INK;
          for (let dy = 0; dy < 4; dy++) {
            for (let dx = 0; dx < 4; dx++) {
              const px = cx0 + ((dx + 0.5) / 4) * cw;
              const py = cy0 + ((dy + 0.5) / 4) * ch;
              ctx.fillRect(px - 0.5, py - 0.5, 1, 1);
            }
          }
        }
      }
    }

    // Crisp 8x8 cell borders
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.55;
    for (let i = 0; i <= 8; i++) {
      const gx = Math.round(b.padL + i * cw) + 0.5;
      const gy = Math.round(b.padT + i * ch) + 0.5;
      ctx.beginPath();
      ctx.moveTo(gx, b.padT); ctx.lineTo(gx, b.padT + b.gh);
      ctx.moveTo(b.padL, gy); ctx.lineTo(b.padL + b.gw, gy);
      ctx.stroke();
    }
    ctx.lineWidth = 0.9;
    ctx.strokeRect(b.padL, b.padT, b.gw, b.gh);

    // Crosshair lines + square target reticle
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(targetX, b.padT); ctx.lineTo(targetX, b.padT + b.gh);
    ctx.moveTo(b.padL, targetY); ctx.lineTo(b.padL + b.gw, targetY);
    ctx.stroke();

    ctx.fillStyle = BG;
    ctx.fillRect(targetX - 4, targetY - 4, 8, 8);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(targetX - 4, targetY - 4, 8, 8);
    ctx.beginPath();
    ctx.moveTo(targetX - 2.5, targetY - 2.5); ctx.lineTo(targetX + 2.5, targetY + 2.5);
    ctx.moveTo(targetX + 2.5, targetY - 2.5); ctx.lineTo(targetX - 2.5, targetY + 2.5);
    ctx.stroke();
  }

  function drawTerrainEnvelope(st, metrics) {
    if (!m06.cv) return;
    const { ctx, w, h } = sizeCanvas(m06.cv);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const adsr = st.adsr || { a: 0.08, d: 0.32, s: 0.62, r: 0.55 };
    const f = m06.getEnvFrame(w, h);
    const layers = 12;
    const pts = m06.getAdsrPoints(adsr, f);
    const lvlBump = clamp((metrics.levelL || 0) * 0.14, 0, 0.14);
    const phase = st.lfos[0]?.phase || 0;

    // Back-to-front 12-layer stacked wireframe terrain ridges
    for (let li = layers - 1; li >= 0; li--) {
      const t = li / (layers - 1);
      const ox = -t * Math.min(12, w * 0.085);
      const oy = -t * Math.min(18, h * 0.15);
      const ampScale = 1 - t * 0.25 + lvlBump * Math.sin(phase + li * 0.5);

      const sampleY = (xNorm) => {
        const x = f.x0 + xNorm * f.ew;
        let hNorm = 0;
        const aX = (pts[0].x - f.x0) / f.ew;
        const dX = (pts[1].x - f.x0) / f.ew;
        const rX = (pts[3].x - f.x0) / f.ew;
        const sLvl = clamp(adsr.s, 0.05, 1);

        if (xNorm <= aX) {
          hNorm = Math.pow(clamp(xNorm / Math.max(0.01, aX), 0, 1), 0.72);
        } else if (xNorm <= dX) {
          const u = clamp((xNorm - aX) / Math.max(0.01, dX - aX), 0, 1);
          hNorm = 1 - (1 - sLvl) * Math.pow(u, 0.78);
        } else if (xNorm <= rX) {
          hNorm = sLvl;
        } else {
          const u = clamp((xNorm - rX) / Math.max(0.01, 1 - rX), 0, 1);
          hNorm = sLvl * Math.pow(1 - u, 1.35);
        }
        // Subtle deterministic ridge ripple increasing toward rear slices
        const ridgeMod = t * 0.08 * Math.sin(xNorm * 14 + li * 0.85) * Math.sin(xNorm * Math.PI);
        const y = f.yBase + oy - clamp((hNorm + ridgeMod) * ampScale, 0, 1.08) * f.eh;
        return [x + ox, y];
      };

      const samples = 28;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const [px, py] = sampleY(i / samples);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      const baseLineY = f.yBase + oy;
      ctx.lineTo(f.x1 + ox, baseLineY);
      ctx.lineTo(f.x0 + ox, baseLineY);
      ctx.closePath();
      ctx.fillStyle = BG;
      ctx.fill();

      ctx.strokeStyle = INK;
      ctx.lineWidth = li === 0 ? 1.15 : li % 3 === 0 ? 0.7 : 0.45;
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const [px, py] = sampleY(i / samples);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Side skirt line on front/outer layers
      if (li === 0 || li === layers - 1) {
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(f.x0 + ox, baseLineY);
        ctx.lineTo(f.x1 + ox, baseLineY);
        ctx.stroke();
      }
    }

    // 4 draggable square ADSR control handles on front ridge
    const labels = ['A', 'D', 'S', 'R'];
    pts.forEach((pt, idx) => {
      const sz = activeAdsrHandle === idx ? 6 : 5;
      ctx.fillStyle = activeAdsrHandle === idx ? INK : BG;
      ctx.fillRect(pt.x - sz / 2, pt.y - sz / 2, sz, sz);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.9;
      ctx.strokeRect(pt.x - sz / 2, pt.y - sz / 2, sz, sz);

      ctx.fillStyle = INK;
      ctx.font = '700 4.8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(labels[idx], pt.x, pt.y - 4);
    });

    // Corner telemetry labels matching ref
    ctx.fillStyle = INK;
    ctx.font = '700 5.2px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('FL', 3, 2);

    const ms = Math.round((adsr.a * 0.8 + adsr.d * 1.2 + adsr.r * 1.8) * 400);
    ctx.textBaseline = 'bottom';
    ctx.font = '700 4.8px "JetBrains Mono", monospace';
    ctx.fillText('AGL M', 3, h - 13);
    ctx.save();
    ctx.translate(3, h - 1.5);
    ctx.scale(0.84, 1);
    ctx.font = `400 ${clamp(Math.round(h * 0.13), 10, 14)}px "JetBrains Mono", monospace`;
    ctx.fillText(String(ms).padStart(4, '0'), 0, 0);
    ctx.restore();

    ctx.textAlign = 'right';
    ctx.font = '700 4.8px "JetBrains Mono", monospace';
    ctx.fillText(`RIDGE ${Math.round(adsr.s * 100)}`, w - 3, h - 2);
  }

  function drawDecodeRibbon(st, metrics) {
    if (!m08.ribbonCv) return;
    const { ctx, w, h } = sizeCanvas(m08.ribbonCv);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const chars = st.decodeChars || [];
    const n = 15;
    const padX = 6;
    const midY = h * 0.5;
    const slotW = (w - padX * 2) / n;
    const boxSize = Math.max(10, Math.min(slotW * 0.68, h - 8));

    // Horizontal centerline dashed
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(w, midY);
    ctx.stroke();
    ctx.setLineDash([]);

    const fft = metrics.fft;
    ctx.font = `700 ${clamp(Math.round(boxSize * 0.56), 6.5, 11)}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < n; i++) {
      const cx = padX + (i + 0.5) * slotW;
      const ch = String(chars[i] ?? ' ').toUpperCase().slice(0, 2);

      // Thin vertical pulse bars interspersed between character boxes
      const fVal = fft && fft.length ? fft[(i * 7) % Math.min(96, fft.length)] / 255 : 0;
      const pH = Math.max(3, (0.18 + fVal * 0.72 + Math.abs(Math.sin(st.lfos[1].phase + i)) * 0.1) * (h - 6));
      const px = cx - slotW * 0.5;
      if (i > 0) {
        ctx.fillStyle = INK;
        ctx.fillRect(px - 0.75, midY - pH / 2, 1.5, pH);
      }

      // Boxed character
      const isLast = i === n - 1;
      ctx.fillStyle = isLast ? INK : BG;
      ctx.fillRect(cx - boxSize / 2, midY - boxSize / 2, boxSize, boxSize);
      ctx.strokeStyle = INK;
      ctx.lineWidth = isLast ? 1.0 : 0.75;
      ctx.strokeRect(cx - boxSize / 2, midY - boxSize / 2, boxSize, boxSize);
      ctx.fillStyle = isLast ? BG : INK;
      ctx.fillText(ch, cx, midY + 0.5);
    }
  }

  // =========================================================================
  // MAIN ANIMATION TICK
  // =========================================================================
  function tick(now, dt, metrics) {
    const st = store.state;
    const m = metrics || { rawTime: new Float32Array(512), fft: new Uint8Array(256), levelL: 0, levelR: 0, peakDb: -96, rmsDb: -96, snrDb: 0, crestDb: 0, activeVoiceCount: 0 };
    const tanks = st.tankLevels || [0.73, 0.69, 0.70, 0.62];

    // Smooth rotor spinning scaled by tank level & BPM
    const bpmScale = (st.bpm / 120) * 10;
    for (let i = 0; i < 4; i++) {
      const enabled = st.voiceMatrix[i]?.enabled !== false;
      if (enabled) spinAngles[i] = (spinAngles[i] + dt * bpmScale * (0.4 + tanks[i] * 1.4) * (i % 2 === 0 ? 1 : -1)) % (Math.PI * 2);
    }

    // Gentle hover drift when not dragging quadcopter
    if (!droneDragging) {
      const targetYaw = 0.25 + st.morphX * 0.85;
      const targetPitch = 0.30 + st.morphY * 0.48;
      droneYaw += (targetYaw - droneYaw) * Math.min(1, dt * 6);
      dronePitch += (targetPitch - dronePitch) * Math.min(1, dt * 6);
    }

    // Update scrolling histories (~25Hz for RMS envelope, ~8Hz for mini sparklines)
    histAccum += dt;
    if (histAccum >= 0.032) {
      histAccum = 0;
      const rmsNorm = clamp(Math.max(m.levelL || 0, m.levelR || 0) * 1.25, 0, 1);
      rmsHistory.push(rmsNorm);
      if (rmsHistory.length > 160) rmsHistory.shift();
    }

    uiAccum += dt;
    if (uiAccum >= 0.085 || needsResizeTick) {
      uiAccum = 0;
      needsResizeTick = false;

      altHistory.push(st.topoElev ?? st.topoX ?? 0.5);
      if (altHistory.length > 28) altHistory.shift();
      spdHistory.push(clamp(Math.max(m.levelL || 0, m.levelR || 0), 0, 1));
      if (spdHistory.length > 28) spdHistory.shift();

      // DOM text updates (throttled ~12Hz for crisp tabular readability)
      if (m01.gainNum) {
        m01.gainNum.textContent = String(Math.round(clamp(st.masterGain, 0, 1) * 100));
        m01.btnAudio.textContent = st.audioInitialized ? '[AUDIO ON]' : '[INIT AUDIO]';
        m01.btnAudio.classList.toggle('active', !!st.audioInitialized);
        m01.btnDrone.classList.toggle('active', !!st.droneActive);
        const hz = cutoffFromTopoX(st.topoX);
        m01.posMX.textContent = st.morphX.toFixed(3);
        m01.posMY.textContent = st.morphY.toFixed(3);
        m01.posCut.textContent = `${formatHz(hz)}HZ`;
        m01.posDet.textContent = `${Math.round(st.detuneCents)}CT`;
        m01.posMode.textContent = modeShort(st.filterMode);
        const deg = Math.round((((st.lfos[0]?.phase || 0) * 180) / Math.PI) % 360 + 360) % 360;
        m01.phaseDeg.textContent = `${String(deg).padStart(3, '0')}°`;
        m01.phaseHdg.textContent = `${String(Math.round(st.radarAngle % 360)).padStart(3, '0')}°`;
        m01.altVal.textContent = (st.topoElev ?? 0.5).toFixed(2);
        m01.spdVal.textContent = Math.max(m.levelL || 0, m.levelR || 0).toFixed(2);
        m01.histVal.textContent = `${Math.round(clamp(m.voiceLoad || 0, 0, 1) * 100)}%`;
        m01.flowVal.textContent = `FLOW ${st.bpm} BPM`;
        m01.cellVal.textContent = `CELL ${Math.round(m.centroidHz || hz)} HZ`;

        const isOnline = st.audioInitialized && !st.muted;
        m01.stOnline.classList.toggle('on', isOnline && !st.droneActive);
        m01.stRepair.classList.toggle('on', isOnline && !!st.droneActive);
        m01.stOffline.classList.toggle('on', !isOnline);

        for (let i = 0; i < 4; i++) {
          const elObj = m01.rotorEls[i];
          const lv = clamp(tanks[i] ?? 0, 0, 1);
          const en = st.voiceMatrix[i]?.enabled !== false;
          elObj.cell.classList.toggle('muted', !en);
          elObj.rpm.textContent = en ? `${Math.round(600 + lv * 2200)}` : 'OFF';
          elObj.fill.style.width = `${en ? Math.round(lv * 100) : 0}%`;
          elObj.hlth.textContent = `HLTH ${Math.round(lv * 100)}%`;
          elObj.typ.textContent = en ? ROTOR_LABELS[i] : 'MUTE';
        }
      }

      if (m02.maxEl) {
        const vals = st.seqValues;
        let maxV = 0, sumV = 0;
        for (let i = 0; i < vals.length; i++) {
          const v = vals[i] || 0;
          if (v > maxV) maxV = v;
          sumV += v;
        }
        m02.maxEl.textContent = `MAX ${Math.round(maxV * 100)}%`;
        m02.avgEl.textContent = `AVG ${Math.round((sumV / vals.length) * 100)}%`;
        m02.rsvEl.textContent = `RSV ${Math.round(st.resonance * 100)}%`;
        m02.nowEl.textContent = `NOW ${String((st.seqStep % 16) + 1).padStart(2, '0')}`;
        m02.runBtn.textContent = st.seqRunning ? '[STOP]' : '[RUN]';
        m02.runBtn.classList.toggle('active', !!st.seqRunning);
      }

      if (m04.peakEl) {
        m04.peakEl.textContent = `PEAK ${(m.peakDb ?? -96).toFixed(1)} DBFS`;
        m04.rmsEl.textContent = `RMS ${(m.rmsDb ?? -96).toFixed(1)} DBFS`;
        m04.snrEl.textContent = `SNR ${(m.snrDb ?? 0).toFixed(1)} DB`;
        m04.crestEl.textContent = `CREST ${(m.crestDb ?? 0).toFixed(1)} DB`;
        m04.ratioEl.textContent = `${m.activeVoiceCount || 0} / 8 V`;
        const gainDb = st.masterGain > 0.001 ? (20 * Math.log10(st.masterGain)).toFixed(1) : '-INF';
        m04.footL.textContent = `CH1 VOX RAW · GAIN ${gainDb} DB`;
        m04.footR.textContent = `BPM ${st.bpm} · ${modeShort(st.filterMode)}`;
      }

      if (m05.secVal) {
        const u = clamp((st.delayTime - 0.04) / 0.81, 0, 1);
        const v = 1 - clamp(st.delayFeedback / 0.85, 0, 1);
        const ci = clamp(Math.floor(u * 8), 0, 7);
        const ri = clamp(Math.floor(v * 8), 0, 7);
        m05.secVal.textContent = `${SECTORS_X[ci]}${ri + 1}`;
        m05.delVal.textContent = st.delayTime.toFixed(3);
        m05.fbVal.textContent = st.delayFeedback.toFixed(3);
        renderHopLog();
      }

      if (m07.bpmEl) {
        m07.bpmEl.textContent = String(st.bpm);
        m07.badgeEl.textContent = st.seqRunning ? 'ONLINE' : 'PAUSED';
        m07.badgeEl.classList.toggle('on', !!st.seqRunning);
        m07.bars.forEach((b) => {
          const pct = Math.round(clamp(st[b.key] ?? 0, 0, 1) * 100);
          b.fill.style.width = `${pct}%`;
          b.val.textContent = `${pct}%`;
        });
      }

      if (m08.charEl) {
        m08.charEl.textContent = `CHAR ${st.lastNoteName || 'C3'}`;
        m08.bpmEl.textContent = `BPM ${st.bpm}`;
        m08.sigEl.textContent = `SIG ${(m.rmsDb ?? -96).toFixed(0)}DB`;
        m08.octVal.textContent = `OCT ${st.octave >= 0 ? '+' : ''}${st.octave}`;
      }
    }

    // Active micro-piano key highlights (instant 60fps for mouse & QWERTY)
    if (m08.keys.length) {
      const octOff = st.octave * 12;
      for (let i = 0; i < m08.keys.length; i++) {
        const k = m08.keys[i];
        const pressed = st.activeNotes.has(k.base + octOff);
        k.node.classList.toggle('pressed', pressed);
      }
    }

    // 60fps DPR-scaled Canvas renders
    drawFuelBar(st);
    if (m01.droneCv) {
      const { ctx, w, h } = sizeCanvas(m01.droneCv);
      const bobPitch = dronePitch + Math.sin(now * 0.0018) * 0.014;
      drawDrone3D(ctx, w, h, droneYaw, bobPitch, spinAngles, tanks, st, false);
    }
    drawPhaseDial(st);
    drawSpark(m01.altCv, altHistory, 0, 1);
    drawSpark(m01.spdCv, spdHistory, 0, 1);
    drawMiniHist(m.fft || new Uint8Array(256));
    drawRuler(st);
    drawSeq(st);
    drawResonanceDial(st);
    drawOscilloscope(m, st);
    drawXyMatrix(st);
    drawTerrainEnvelope(st, m);
    if (m07.iconCv) {
      const { ctx, w, h } = sizeCanvas(m07.iconCv);
      drawDrone3D(ctx, w, h, now * 0.0008, 0.56, spinAngles, tanks, st, true);
    }
    drawDecodeRibbon(st, m);
  }

  return { tick };
}
