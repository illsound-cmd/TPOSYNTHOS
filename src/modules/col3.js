// TET-166 Column 3 Telemetry Modules
// Owns: m13-top (ALTITUDE), m13-bot (TANK A-D), m16 (SIGNAL DECODE), m17 (CORE SLICE), m18 (SECTOR LOAD)
// Strict Monochrome CAD: #FFFFFF background, #000000 ink ONLY. Zero grays, zero gradients, zero shadows.

const INK = '#000000';
const BG = '#ffffff';
const FONT_STACK = '"JetBrains Mono", "IBM Plex Mono", "Liberation Mono", "DejaVu Sans Mono", "Courier New", monospace';

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function injectCol3Styles() {
  if (document.getElementById('col3-cad-styles')) return;
  const style = document.createElement('style');
  style.id = 'col3-cad-styles';
  style.textContent = `
    .c3-fill {
      width: 100%;
      height: 100%;
      min-width: 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      background: #ffffff;
      color: #000000;
      overflow: hidden;
    }

    .c3-canvas-wrap {
      flex: 1 1 auto;
      min-width: 0;
      min-height: 0;
      position: relative;
      overflow: hidden;
      background: #ffffff;
    }

    .c3-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }

    /* m13-top: ALTITUDE */
    .c3-alt-wrap {
      cursor: ns-resize;
      touch-action: none;
    }

    .c3-alt-footer {
      flex: 0 0 auto;
      border-top: 0.75px solid #000000;
      padding: 2px 4px 3px 4px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: clamp(5px, 0.42vw, 7px);
      line-height: 1;
      letter-spacing: 0.03em;
      white-space: nowrap;
      background: #ffffff;
    }

    .c3-alt-footer-tag {
      font-weight: 700;
      margin-right: 2px;
    }

    /* m13-bot: TANK A-D */
    .c3-tanks {
      padding: 3px 4px;
      justify-content: space-between;
      gap: 2px;
    }

    .c3-tank-row {
      flex: 1 1 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 1px;
      cursor: ew-resize;
      touch-action: none;
    }

    .c3-tank-head {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 2px;
      font-size: clamp(5px, 0.42vw, 7px);
      line-height: 1;
      letter-spacing: 0.03em;
      white-space: nowrap;
      overflow: hidden;
    }

    .c3-tank-name {
      font-weight: 700;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .c3-tank-pct {
      font-weight: 400;
      flex: 0 0 auto;
      font-variant-numeric: tabular-nums;
    }

    .c3-tank-bar-wrap {
      flex: 0 0 clamp(6px, 0.85vh, 11px);
      min-height: 6px;
      width: 100%;
      position: relative;
      border: 0.75px solid #000000;
      background: #ffffff;
      overflow: hidden;
    }

    /* m16: SIGNAL DECODE */
    .c3-decode {
      padding: 3px;
      gap: 2px;
    }

    .c3-raster-box {
      flex: 0 0 26%;
      min-height: 40px;
      width: 100%;
      position: relative;
      border: 1px solid #000000;
      background: #ffffff;
      cursor: pointer;
    }

    .c3-lock-row {
      flex: 0 0 auto;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 2px;
      padding: 2px 1px;
      border-bottom: 0.75px solid #000000;
      overflow: hidden;
    }

    .c3-lock-left {
      display: flex;
      flex-direction: column;
      min-width: 0;
      gap: 1px;
    }

    .c3-lock-lbl {
      font-size: clamp(6.2px, 0.44vw, 7.5px);
      font-weight: 700;
      letter-spacing: 0.03em;
      white-space: nowrap;
      line-height: 1.1;
    }

    .c3-lock-num {
      font-size: clamp(13px, 1.25vw, 21px);
      font-weight: 400;
      line-height: 0.92;
      letter-spacing: -0.03em;
      transform: scaleX(0.84);
      transform-origin: left center;
      display: inline-block;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .c3-lock-right {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 1px;
      font-size: clamp(5.8px, 0.4vw, 6.8px);
      line-height: 1.1;
      letter-spacing: 0.02em;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    .c3-lock-right b {
      font-weight: 700;
    }

    .c3-telem-tbl {
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      font-size: clamp(6.2px, 0.43vw, 7.4px);
      line-height: 1.12;
      font-variant-numeric: tabular-nums;
    }

    .c3-telem-hdr,
    .c3-telem-row {
      display: grid;
      grid-template-columns: 1.75em 1.55em 1.75em 1fr 1.65em;
      align-items: center;
      column-gap: 1px;
      white-space: nowrap;
      padding: 0 1px;
    }

    .c3-telem-hdr {
      flex: 0 0 auto;
      font-weight: 700;
      padding-bottom: 1.5px;
      margin-bottom: 1px;
      border-bottom: 0.75px solid #000000;
      letter-spacing: 0.01em;
    }

    .c3-telem-row {
      flex: 1 1 0;
      min-height: 0;
    }

    .c3-telem-row.is-active {
      background: #000000;
      color: #ffffff;
    }

    .c3-telem-bin {
      overflow: hidden;
      text-align: center;
      letter-spacing: -0.02em;
    }

    .c3-telem-crc {
      text-align: right;
      font-weight: 700;
    }

    .c3-decode-foot {
      flex: 0 0 auto;
      border-top: 0.75px solid #000000;
      padding-top: 2px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2px;
      font-size: clamp(4.5px, 0.37vw, 6.3px);
      font-weight: 700;
      letter-spacing: 0.02em;
      white-space: nowrap;
      overflow: hidden;
    }

    .c3-status-tag {
      padding: 0.5px 2px;
      border: 0.75px solid #000000;
      background: #ffffff;
      color: #000000;
      line-height: 1.1;
    }

    .c3-status-tag.is-on {
      background: #000000;
      color: #ffffff;
    }

    /* m17: CORE SLICE */
    .c3-core-wrap {
      cursor: move;
      touch-action: none;
    }

    .c3-core-foot {
      flex: 0 0 auto;
      border-top: 0.75px solid #000000;
      padding: 2px 3px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2px;
      font-size: clamp(4.8px, 0.38vw, 6.5px);
      line-height: 1;
      letter-spacing: 0.02em;
      white-space: nowrap;
      overflow: hidden;
      font-variant-numeric: tabular-nums;
    }

    .c3-core-foot b {
      font-weight: 700;
    }

    /* m18: SECTOR LOAD */
    .c3-sector {
      position: relative;
      padding: 2px 4px;
    }

    .c3-sector-top {
      position: absolute;
      top: 3px;
      left: 4px;
      right: 4px;
      z-index: 2;
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      pointer-events: none;
      font-size: clamp(5px, 0.42vw, 7px);
      line-height: 1.18;
      letter-spacing: 0.03em;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .c3-sector-col {
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .c3-sector-col-r {
      align-items: flex-end;
      text-align: right;
    }

    .c3-over-flag {
      font-weight: 700;
      padding: 0 2px;
      border: 0.75px solid transparent;
    }

    .c3-over-flag.is-over {
      border-color: #000000;
      background: #000000;
      color: #ffffff;
    }

    .c3-sector-bot {
      position: absolute;
      bottom: 3px;
      left: 4px;
      right: 4px;
      z-index: 2;
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      pointer-events: none;
      font-size: clamp(4.8px, 0.4vw, 6.6px);
      line-height: 1.1;
      letter-spacing: 0.02em;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .c3-bands {
      display: flex;
      flex-direction: column;
      gap: 1.5px;
    }

    .c3-band-row {
      display: flex;
      align-items: center;
      gap: 2px;
    }

    .c3-band-lbl {
      font-weight: 700;
      width: 1.6em;
    }

    .c3-band-track {
      width: clamp(22px, 2.2vw, 38px);
      height: 4px;
      border: 0.75px solid #000000;
      background: #ffffff;
      position: relative;
      overflow: hidden;
    }

    .c3-band-fill {
      height: 100%;
      width: 0%;
      background: #000000;
    }

    .c3-orbit {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 1px;
    }
  `;
  document.head.appendChild(style);
}

// Resize canvas cleanly to CSS box * devicePixelRatio; returns { w, h, dpr, ctx, resized }
function syncCanvas(canvas) {
  const rect = canvas.getBoundingClientRect();
  const w = Math.max(1, Math.floor(rect.width));
  const h = Math.max(1, Math.floor(rect.height));
  const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
  const pw = Math.floor(w * dpr);
  const ph = Math.floor(h * dpr);
  let resized = false;
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
    resized = true;
  }
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h, dpr, ctx, resized };
}

function observeResize(el, cb) {
  if (typeof ResizeObserver === 'function') {
    try {
      const ro = new ResizeObserver(cb);
      ro.observe(el);
      return ro;
    } catch (_) {}
  }
  return null;
}

// Pure black/white CAD hatching patterns (zero grays, crisp physical pixels)
function buildHatchPattern(dpr, stepCss, mode) {
  const size = Math.max(4, Math.round(stepCss * dpr));
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  tctx.fillStyle = BG;
  tctx.fillRect(0, 0, size, size);
  tctx.strokeStyle = INK;
  tctx.lineWidth = Math.max(1, Math.round(dpr * 0.85));
  tctx.beginPath();
  // -45 degree diagonal lines wrapping seamlessly across tile
  tctx.moveTo(-size, size);
  tctx.lineTo(size, -size);
  tctx.moveTo(0, size);
  tctx.lineTo(size, 0);
  tctx.moveTo(0, 2 * size);
  tctx.lineTo(2 * size, 0);
  if (mode === 'cross') {
    // +45 degree diagonal lines for dense cross-hatching
    tctx.moveTo(-size, 0);
    tctx.lineTo(size, 2 * size);
    tctx.moveTo(0, 0);
    tctx.lineTo(size, size);
    tctx.moveTo(0, -size);
    tctx.lineTo(2 * size, size);
  }
  tctx.stroke();
  return tile;
}

function createPatternsForCtx(ctx, dpr) {
  const make = (step, mode) => {
    const tile = buildHatchPattern(dpr, step, mode);
    const pat = ctx.createPattern(tile, 'repeat');
    if (pat && typeof pat.setTransform === 'function' && typeof DOMMatrix === 'function') {
      try {
        pat.setTransform(new DOMMatrix().scale(1 / dpr, 1 / dpr));
      } catch (_) {}
    }
    return pat;
  };
  return {
    dpr,
    light: make(4.6, 'single'),
    dense: make(2.8, 'single'),
    cross: make(3.2, 'cross'),
  };
}

// =============================================================================
// 1. m13-top: ALTITUDE (ALT 06) — Vertical Pitch/Modulation Ribbon & Ruler
// =============================================================================
function mountAltitude(slot, store, ensureAudio) {
  const root = document.createElement('div');
  root.className = 'c3-fill';

  const wrap = document.createElement('div');
  wrap.className = 'c3-canvas-wrap c3-alt-wrap';
  const canvas = document.createElement('canvas');
  canvas.className = 'c3-canvas';
  wrap.appendChild(canvas);

  const footer = document.createElement('div');
  footer.className = 'c3-alt-footer';
  footer.innerHTML = '<span>300</span><span>470</span><span>640</span>';

  root.appendChild(wrap);
  root.appendChild(footer);
  slot.appendChild(root);

  const HIST_LEN = 64;
  const ribbonHist = new Float32Array(HIST_LEN);
  let histTimer = 0;
  let dragging = false;
  let cachedPlotTop = 10;
  let cachedPlotBot = 200;

  function setPitchFromClientY(clientY) {
    const rect = canvas.getBoundingClientRect();
    const y = clientY - rect.top;
    const norm = 1 - clamp((y - cachedPlotTop) / Math.max(1, cachedPlotBot - cachedPlotTop), 0, 1);
    const pb = clamp(norm * 2 - 1, -1, 1);
    store.set('pitchBend', pb);
  }

  wrap.addEventListener('pointerdown', (e) => {
    ensureAudio();
    dragging = true;
    wrap.setPointerCapture(e.pointerId);
    setPitchFromClientY(e.clientY);
  });

  wrap.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    setPitchFromClientY(e.clientY);
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    try {
      wrap.releasePointerCapture(e.pointerId);
    } catch (_) {}
  };
  wrap.addEventListener('pointerup', endDrag);
  wrap.addEventListener('pointercancel', endDrag);

  wrap.addEventListener('dblclick', () => {
    store.set('pitchBend', 0);
  });

  wrap.addEventListener('wheel', (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.04 : -0.04;
    store.set('pitchBend', clamp((store.state.pitchBend || 0) + delta, -1, 1));
  }, { passive: false });

  let lastDpr = 0;
  let patterns = null;
  let needsResize = true;
  observeResize(wrap, () => { needsResize = true; });

  function tick(now, dt, metrics) {
    const { w, h, dpr, ctx, resized } = syncCanvas(canvas);
    if (resized || needsResize || dpr !== lastDpr || !patterns) {
      lastDpr = dpr;
      patterns = createPatternsForCtx(ctx, dpr);
      needsResize = false;
    }

    const st = store.state;
    const pb = clamp(st.pitchBend || 0, -1, 1);
    const lfo2 = st.lfos && st.lfos[1] ? st.lfos[1] : { value: 0, phase: 0, rate: 1.4 };
    const lfo1 = st.lfos && st.lfos[0] ? st.lfos[0] : { value: 0, phase: 0, rate: 0.6 };
    const energy = clamp((metrics?.levelL || 0) + (metrics?.levelR || 0), 0, 1);

    histTimer += dt;
    if (histTimer >= 0.04) {
      histTimer = 0;
      for (let i = HIST_LEN - 1; i > 0; i--) ribbonHist[i] = ribbonHist[i - 1];
      ribbonHist[0] = clamp(pb * 0.72 + lfo2.value * 0.42 + lfo1.value * 0.12, -1, 1);
    }

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const padTop = 8;
    const padBot = 10;
    const rulerX = Math.max(24, Math.min(34, Math.round(w * 0.25)));
    const plotLeft = rulerX + 1;
    const plotRight = w - 4;
    const plotW = Math.max(20, plotRight - plotLeft);
    const plotTop = padTop;
    const plotBot = Math.max(plotTop + 40, h - padBot);
    const plotH = plotBot - plotTop;
    cachedPlotTop = plotTop;
    cachedPlotBot = plotBot;

    const fontPx = w < 125 ? 6 : 7;
    ctx.font = `${fontPx}px ${FONT_STACK}`;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = INK;
    ctx.strokeStyle = INK;

    // Vertical ruler axis line
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(rulerX, plotTop);
    ctx.lineTo(rulerX, plotBot);
    ctx.stroke();

    // Vertical plot frame right guide
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 3]);
    ctx.beginPath();
    ctx.moveTo(plotRight, plotTop);
    ctx.lineTo(plotRight, plotBot);
    ctx.stroke();
    ctx.setLineDash([]);

    // Graduated ticks: 640 down to 480 in steps of 10, minor ticks every 2
    const labelStep = plotH < 210 ? 20 : 10;
    ctx.textAlign = 'right';
    for (let v = 480; v <= 640; v += 2) {
      const t = (640 - v) / 160;
      const y = plotTop + t * plotH;
      const isMajor = v % 10 === 0;
      const tickLen = isMajor ? 5 : 2.5;
      ctx.lineWidth = isMajor ? 0.8 : 0.5;
      ctx.beginPath();
      ctx.moveTo(rulerX - tickLen, y);
      ctx.lineTo(rulerX, y);
      ctx.stroke();
      if (v % labelStep === 0) {
        ctx.fillText(String(v), rulerX - 6.5, y);
      }
    }

    // Center nominal 560 dashed guide
    const yMid = plotTop + plotH * 0.5;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(plotLeft, yMid);
    ctx.lineTo(plotRight, yMid);
    ctx.stroke();
    ctx.setLineDash([]);

    // Top "PLAN" micro marker matching reference
    ctx.textAlign = 'left';
    ctx.font = `700 ${fontPx}px ${FONT_STACK}`;
    ctx.fillText('PLAN', plotLeft + 4, plotTop + 4);
    ctx.lineWidth = 0.5;
    ctx.setLineDash([1, 2]);
    ctx.beginPath();
    ctx.moveTo(plotLeft + 2, plotTop + 10);
    ctx.lineTo(plotRight, plotTop + 10);
    ctx.stroke();
    ctx.setLineDash([]);

    // Flowing vertical live Bezier pitch/modulation ribbon
    const activeNorm = 1 - (pb + 1) * 0.5;
    const activeY = plotTop + activeNorm * plotH;
    const centerX = plotLeft + plotW * 0.56;
    const swayAmp = plotW * (0.28 + energy * 0.14);
    const tSec = now * 0.001;

    const sampleCount = 26;
    const ptsPrimary = [];
    const ptsGhost = [];
    for (let i = 0; i <= sampleCount; i++) {
      const u = i / sampleCount;
      const y = plotTop + u * plotH;
      const hIdx = Math.min(HIST_LEN - 1, Math.floor(u * (HIST_LEN - 1)));
      const hVal = ribbonHist[hIdx];
      // Sinuous vertical curve anchored to pitchBend + LFO2 phase
      const bell = Math.sin(u * Math.PI);
      const wave1 = Math.sin(u * 4.2 + lfo2.phase * 0.6 + tSec * 0.55) * 0.48;
      const wave2 = Math.cos(u * 7.8 - lfo1.phase * 0.4) * 0.18;
      const bendPull = Math.exp(-Math.pow((u - activeNorm) * 3.8, 2)) * pb * 0.68;
      const x1 = clamp(
        centerX + (hVal * 0.36 + (wave1 + wave2) * bell + bendPull) * swayAmp,
        plotLeft + 5,
        plotRight - 4
      );
      const x2 = clamp(
        centerX + (wave1 * 0.62 - wave2 * 0.5 + hVal * 0.18) * swayAmp * 0.72 + (u - 0.5) * 8,
        plotLeft + 4,
        plotRight - 3
      );
      ptsPrimary.push([x1, y]);
      ptsGhost.push([x2, y]);
    }

    // Subtle hatched fill between primary and ghost ribbon for CAD depth
    ctx.beginPath();
    ctx.moveTo(ptsPrimary[0][0], ptsPrimary[0][1]);
    for (let i = 1; i < ptsPrimary.length; i++) {
      const prev = ptsPrimary[i - 1];
      const curr = ptsPrimary[i];
      ctx.quadraticCurveTo(prev[0], prev[1], (prev[0] + curr[0]) * 0.5, (prev[1] + curr[1]) * 0.5);
    }
    ctx.lineTo(ptsPrimary[sampleCount][0], ptsPrimary[sampleCount][1]);
    for (let i = sampleCount; i >= 0; i--) {
      if (i === sampleCount) {
        ctx.lineTo(ptsGhost[i][0], ptsGhost[i][1]);
      } else {
        const next = ptsGhost[i + 1];
        const curr = ptsGhost[i];
        ctx.quadraticCurveTo(next[0], next[1], (next[0] + curr[0]) * 0.5, (next[1] + curr[1]) * 0.5);
      }
    }
    ctx.closePath();
    ctx.fillStyle = patterns.light;
    ctx.fill();

    // Ghost secondary dashed curve
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.55;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(ptsGhost[0][0], ptsGhost[0][1]);
    for (let i = 1; i < ptsGhost.length; i++) {
      const prev = ptsGhost[i - 1];
      const curr = ptsGhost[i];
      ctx.quadraticCurveTo(prev[0], prev[1], (prev[0] + curr[0]) * 0.5, (prev[1] + curr[1]) * 0.5);
    }
    ctx.lineTo(ptsGhost[sampleCount][0], ptsGhost[sampleCount][1]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Primary crisp Bezier ribbon
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(ptsPrimary[0][0], ptsPrimary[0][1]);
    for (let i = 1; i < ptsPrimary.length; i++) {
      const prev = ptsPrimary[i - 1];
      const curr = ptsPrimary[i];
      ctx.quadraticCurveTo(prev[0], prev[1], (prev[0] + curr[0]) * 0.5, (prev[1] + curr[1]) * 0.5);
    }
    ctx.lineTo(ptsPrimary[sampleCount][0], ptsPrimary[sampleCount][1]);
    ctx.stroke();

    // Compute exact curve X at activeY for crosshair dot
    const segF = clamp(activeNorm * sampleCount, 0, sampleCount - 0.001);
    const segI = Math.floor(segF);
    const segT = segF - segI;
    const cursorX = ptsPrimary[segI][0] + (ptsPrimary[segI + 1][0] - ptsPrimary[segI][0]) * segT;

    // Vertical crosshair reference line through active cursor X
    ctx.lineWidth = 0.55;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(cursorX, plotTop + 10);
    ctx.lineTo(cursorX, plotBot);
    ctx.stroke();
    ctx.setLineDash([]);

    // Horizontal reference line from ruler to cursor point
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(rulerX, activeY);
    ctx.lineTo(plotRight, activeY);
    ctx.stroke();

    // Crisp target marker on curve
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cursorX, activeY, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = BG;
    ctx.beginPath();
    ctx.arc(cursorX, activeY, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Boxed movable numeric callout badge (560 + pitchBend * 80)
    const altVal = Math.round(560 + pb * 80);
    const boxW = Math.min(plotW - 10, Math.max(36, w < 125 ? 40 : 48));
    const boxH = w < 125 ? 17 : 20;
    const boxX = plotLeft + 5;
    const boxY = clamp(activeY - boxH * 0.5, plotTop + 18, plotBot - boxH - 18);

    // Small pointer triangle connecting box left edge to ruler line
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(plotLeft, activeY);
    ctx.lineTo(boxX, clamp(activeY - 3, boxY + 2, boxY + boxH - 2));
    ctx.lineTo(boxX, clamp(activeY + 3, boxY + 2, boxY + boxH - 2));
    ctx.closePath();
    ctx.fill();

    // Badge rectangle
    ctx.fillStyle = BG;
    ctx.fillRect(boxX, boxY, boxW, boxH);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.0;
    ctx.strokeRect(boxX, boxY, boxW, boxH);

    // Badge micro top header: ALT M
    ctx.fillStyle = INK;
    ctx.font = `700 ${fontPx - 0.5}px ${FONT_STACK}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('ALT M', boxX, boxY - 2);

    // Badge big condensed numeric value
    ctx.save();
    ctx.font = `400 ${w < 125 ? 13 : 15}px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(boxX + boxW * 0.5, boxY + boxH * 0.54);
    ctx.scale(0.84, 1);
    ctx.fillText(String(altVal), 0, 0);
    ctx.restore();

    // Sub readout directly under box
    ctx.font = `${fontPx - 0.5}px ${FONT_STACK}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const pbStr = `${pb >= 0 ? '+' : ''}${pb.toFixed(2)}`;
    ctx.fillText(`PB ${pbStr}`, boxX, boxY + boxH + 2);

    // Bottom corner micro tag matching reference ("FLOW")
    ctx.font = `700 ${fontPx - 0.5}px ${FONT_STACK}`;
    ctx.textBaseline = 'bottom';
    ctx.fillText('FLOW', plotLeft + 3, plotBot - 1);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(plotLeft + 24, plotBot - 4);
    ctx.lineTo(plotRight - 2, plotBot - 4);
    ctx.lineTo(plotRight - 5, plotBot - 6);
    ctx.stroke();
  }

  return { tick };
}

// =============================================================================
// 2. m13-bot: TANK A..D Oscillator Mixer (2-way synced with quadcopter morph)
// =============================================================================
const TANK_DEFS = [
  { label: 'TANK A', osc: 'SIN', mode: 'solid' },
  { label: 'TANK B', osc: 'SAW', mode: 'cross' },
  { label: 'TANK C', osc: 'SQR', mode: 'dense' },
  { label: 'TANK D', osc: 'FM',  mode: 'light' },
];

function mountTanks(slot, store, ensureAudio) {
  const root = document.createElement('div');
  root.className = 'c3-fill c3-tanks';

  const rows = TANK_DEFS.map((def, i) => {
    const row = document.createElement('div');
    row.className = 'c3-tank-row';
    row.title = `${def.label} (${def.osc}) — Drag horizontally`;

    const head = document.createElement('div');
    head.className = 'c3-tank-head';
    const nameEl = document.createElement('span');
    nameEl.className = 'c3-tank-name';
    nameEl.textContent = `${def.label} ${def.osc}`;
    const pctEl = document.createElement('span');
    pctEl.className = 'c3-tank-pct';
    pctEl.textContent = '0%';
    head.appendChild(nameEl);
    head.appendChild(pctEl);

    const barWrap = document.createElement('div');
    barWrap.className = 'c3-tank-bar-wrap';
    const canvas = document.createElement('canvas');
    canvas.className = 'c3-canvas';
    barWrap.appendChild(canvas);

    row.appendChild(head);
    row.appendChild(barWrap);
    root.appendChild(row);

    let dragging = false;
    function applyFromX(clientX) {
      const rect = barWrap.getBoundingClientRect();
      const val = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
      const next = [...store.state.tankLevels];
      next[i] = Number(val.toFixed(3));
      // Sync 2-way with quadcopter morph coordinates (bilinear corner weights)
      // A(0,0), B(1,0), C(0,1), D(1,1)
      const sum = next[0] + next[1] + next[2] + next[3];
      if (sum > 0.001) {
        const morphX = clamp((next[1] + next[3]) / sum, 0, 1);
        const morphY = clamp((next[2] + next[3]) / sum, 0, 1);
        store.patch({ tankLevels: next, morphX, morphY });
      } else {
        store.set('tankLevels', next);
      }
    }

    row.addEventListener('pointerdown', (e) => {
      ensureAudio();
      dragging = true;
      row.setPointerCapture(e.pointerId);
      applyFromX(e.clientX);
    });
    row.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      applyFromX(e.clientX);
    });
    const end = (e) => {
      if (!dragging) return;
      dragging = false;
      try { row.releasePointerCapture(e.pointerId); } catch (_) {}
    };
    row.addEventListener('pointerup', end);
    row.addEventListener('pointercancel', end);

    let dirty = true;
    observeResize(barWrap, () => { dirty = true; });

    return {
      def,
      pctEl,
      canvas,
      lastVal: -1,
      lastDpr: 0,
      patterns: null,
      get dirty() { return dirty; },
      set dirty(v) { dirty = v; },
    };
  });

  slot.appendChild(root);

  function tick(now, dt, metrics) {
    const levels = store.state.tankLevels || [0.73, 0.69, 0.70, 0.62];
    const audioPulse = clamp((metrics?.levelL || 0) + (metrics?.levelR || 0), 0, 1);
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const val = clamp(levels[i] ?? 0, 0, 1);
      const pctText = `${Math.round(val * 100)}%`;
      if (r.pctEl.textContent !== pctText) r.pctEl.textContent = pctText;

      const { w, h, dpr, ctx, resized } = syncCanvas(r.canvas);
      if (resized || r.dirty || dpr !== r.lastDpr || !r.patterns) {
        r.lastDpr = dpr;
        r.patterns = createPatternsForCtx(ctx, dpr);
        r.dirty = false;
      } else if (Math.abs(val - r.lastVal) < 0.0005 && audioPulse < 0.01) {
        continue;
      }
      r.lastVal = val;

      ctx.fillStyle = BG;
      ctx.fillRect(0, 0, w, h);

      // Quarter ruler ticks along bottom edge of unfilled track
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      for (let q = 1; q < 4; q++) {
        const tx = Math.round(w * (q / 4)) + 0.5;
        ctx.moveTo(tx, h - 2.5);
        ctx.lineTo(tx, h);
      }
      ctx.stroke();

      const fillW = Math.round(val * w);
      if (fillW > 0) {
        // Pure #000 solid core strip + crisp hatched full bar (matching CAD reference density)
        if (r.def.mode === 'solid') {
          ctx.fillStyle = INK;
          ctx.fillRect(0, 0, Math.max(0, fillW - Math.min(8, Math.floor(fillW * 0.25))), h);
          ctx.fillStyle = r.patterns.dense;
          ctx.fillRect(Math.max(0, fillW - Math.min(8, Math.floor(fillW * 0.25))), 0, Math.min(8, Math.floor(fillW * 0.25)), h);
        } else if (r.def.mode === 'cross') {
          ctx.fillStyle = r.patterns.cross;
          ctx.fillRect(0, 0, fillW, h);
        } else if (r.def.mode === 'dense') {
          ctx.fillStyle = r.patterns.dense;
          ctx.fillRect(0, 0, fillW, h);
        } else {
          ctx.fillStyle = r.patterns.light;
          ctx.fillRect(0, 0, fillW, h);
        }

        // Solid crisp lower base line inside filled region + leading right edge bar
        ctx.fillStyle = INK;
        ctx.fillRect(0, h - 2, fillW, 2);
        ctx.fillRect(Math.max(0, fillW - 1.5), 0, 1.5, h);
      }

      // Live subtle audio marker tick when sound active
      if (audioPulse > 0.02 && val > 0.02) {
        const pkX = clamp(Math.round((val * (0.65 + 0.35 * audioPulse)) * w), 1, w - 1);
        ctx.fillStyle = BG;
        ctx.fillRect(pkX, 1, 1, h - 3);
      }
    }
  }

  return { tick };
}

// =============================================================================
// 3. m16: SIGNAL DECODE (TX 049) — 28x12 Bitstream Raster + Lock + 10-row Table
// =============================================================================
const RASTER_COLS = 28;
const RASTER_ROWS = 12;

function toHex2(v) {
  return clamp(Math.round(v), 0, 255).toString(16).toUpperCase().padStart(2, '0');
}

function toBin8(v) {
  return clamp(Math.round(v), 0, 255).toString(2).padStart(8, '0');
}

function computeCrc16(bytes) {
  let crc = 0x2cba;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= (bytes[i] << 8) & 0xffff;
    for (let b = 0; b < 8; b++) {
      crc = (crc & 0x8000) ? (((crc << 1) ^ 0x1021) & 0xffff) : ((crc << 1) & 0xffff);
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function mountSignalDecode(slot, store, ensureAudio) {
  const root = document.createElement('div');
  root.className = 'c3-fill c3-decode';

  // Top square-ish monochrome digital bitstream raster (28x12)
  const rasterBox = document.createElement('div');
  rasterBox.className = 'c3-raster-box';
  rasterBox.title = 'Bitstream Telemetry Raster — Click to burst';
  const rasterCanvas = document.createElement('canvas');
  rasterCanvas.className = 'c3-canvas';
  rasterBox.appendChild(rasterCanvas);

  // Middle readout row
  const lockRow = document.createElement('div');
  lockRow.className = 'c3-lock-row';

  const lockLeft = document.createElement('div');
  lockLeft.className = 'c3-lock-left';
  const lockLbl = document.createElement('span');
  lockLbl.className = 'c3-lock-lbl';
  lockLbl.textContent = 'DECODE LOCK';
  const lockNum = document.createElement('span');
  lockNum.className = 'c3-lock-num';
  lockNum.textContent = '066%';
  lockLeft.appendChild(lockLbl);
  lockLeft.appendChild(lockNum);

  const lockRight = document.createElement('div');
  lockRight.className = 'c3-lock-right';
  const dotsTitle = document.createElement('b');
  dotsTitle.textContent = 'DOTS';
  const dotsVal = document.createElement('span');
  dotsVal.textContent = '168/336';
  const rowVal = document.createElement('span');
  rowVal.textContent = 'ROW 01/12';
  lockRight.appendChild(dotsTitle);
  lockRight.appendChild(dotsVal);
  lockRight.appendChild(rowVal);

  lockRow.appendChild(lockLeft);
  lockRow.appendChild(lockRight);

  // Lower dense 10-row monospace telemetry table
  const tbl = document.createElement('div');
  tbl.className = 'c3-telem-tbl';
  const hdr = document.createElement('div');
  hdr.className = 'c3-telem-hdr';
  hdr.innerHTML = '<span>IDX</span><span>CH</span><span>HEX</span><span class="c3-telem-bin">BIN</span><span class="c3-telem-crc">CRC</span>';
  tbl.appendChild(hdr);

  const tableRows = [];
  for (let i = 0; i < 10; i++) {
    const row = document.createElement('div');
    row.className = 'c3-telem-row';
    const cIdx = document.createElement('span');
    const cCh = document.createElement('span');
    const cHex = document.createElement('span');
    const cBin = document.createElement('span');
    cBin.className = 'c3-telem-bin';
    const cCrc = document.createElement('span');
    cCrc.className = 'c3-telem-crc';
    row.appendChild(cIdx);
    row.appendChild(cCh);
    row.appendChild(cHex);
    row.appendChild(cBin);
    row.appendChild(cCrc);
    tbl.appendChild(row);
    tableRows.push({ row, cIdx, cCh, cHex, cBin, cCrc });
  }

  // Footer status line
  const foot = document.createElement('div');
  foot.className = 'c3-decode-foot';
  const chkEl = document.createElement('span');
  chkEl.className = 'c3-status-tag';
  chkEl.textContent = '[CHK 2CBA]';
  const rxEl = document.createElement('span');
  rxEl.className = 'c3-status-tag is-on';
  rxEl.textContent = '[RECEIVING]';
  foot.appendChild(chkEl);
  foot.appendChild(rxEl);

  root.appendChild(rasterBox);
  root.appendChild(lockRow);
  root.appendChild(tbl);
  root.appendChild(foot);
  slot.appendChild(root);

  // Bitstream matrix buffer (28 x 12)
  const grid = new Uint8Array(RASTER_COLS * RASTER_ROWS);
  let seqTick = 0;
  let burstFrames = 0;
  let activeDots = 0;

  // Seed initial rich binary pattern resembling reference decode block
  for (let y = 0; y < RASTER_ROWS; y++) {
    for (let x = 0; x < RASTER_COLS; x++) {
      const h = ((x * 37 + y * 19) ^ (x * y * 7 + 13)) & 31;
      grid[y * RASTER_COLS + x] = (x === 0 || x === RASTER_COLS - 1)
        ? (y % 2)
        : (h < 15 ? 1 : 0);
    }
  }

  rasterBox.addEventListener('pointerdown', () => {
    ensureAudio();
    burstFrames = 6;
  });

  let rasterDirty = true;
  observeResize(rasterBox, () => { rasterDirty = true; });

  let shiftAccum = 0;
  let tblAccum = 999;

  function shiftBitstream(st, metrics) {
    seqTick++;
    // Shift rows downward like a live telemetry decoder waterfall
    for (let y = RASTER_ROWS - 1; y > 0; y--) {
      const dst = y * RASTER_COLS;
      const src = (y - 1) * RASTER_COLS;
      for (let x = 0; x < RASTER_COLS; x++) grid[dst + x] = grid[src + x];
    }

    const fft = metrics?.fft;
    const lfo0 = st.lfos?.[0]?.value ?? 0;
    const lfo1 = st.lfos?.[1]?.value ?? 0;
    const lfo2 = st.lfos?.[2]?.value ?? 0;
    const level = clamp((metrics?.levelL || 0) + (metrics?.levelR || 0), 0, 1);

    const cutByte = Math.round(clamp(st.topoX ?? 0.5, 0, 1) * 255);
    const resByte = Math.round(clamp(st.resonance ?? 0.5, 0, 1) * 255);
    const grnByte = Math.round(clamp(st.grainSize ?? 0.5, 0, 1) * 255);
    const lfoMask = Math.round(((lfo0 + 1) * 0.5) * 255) ^ Math.round(((lfo1 + 1) * 0.5) * 127);

    let count = 0;
    for (let x = 0; x < RASTER_COLS; x++) {
      let bit = 0;
      if (x === 0 || x === RASTER_COLS - 1) {
        bit = (seqTick + (burstFrames > 0 ? x : 0)) & 1;
      } else if (x < 9) {
        const bin = fft && fft.length ? fft[Math.min(fft.length - 1, x * 8 + (seqTick & 3))] : 0;
        const idle = (Math.sin(seqTick * 0.35 + x * 1.15 + lfo0 * 3.1) + 1) * 0.5;
        bit = (bin > 42 || idle > 0.52 || burstFrames > 0 && ((x + seqTick) & 1)) ? 1 : 0;
      } else if (x < 17) {
        const bPos = x - 9;
        const word = (seqTick & 1) ? cutByte ^ st.seqStep * 13 : resByte ^ grnByte;
        bit = (word >> bPos) & 1;
      } else if (x < 25) {
        const bPos = x - 17;
        const lfoWord = lfoMask ^ Math.round((lfo2 + 1) * 64 + level * 120);
        bit = ((lfoWord >> bPos) ^ (grid[RASTER_COLS + x] & ((seqTick % 3 === 0) ? 1 : 0))) & 1;
      } else {
        bit = ((x + st.seqStep + (level > 0.15 ? 1 : 0)) & 1);
      }
      grid[x] = bit;
    }

    for (let i = 0; i < grid.length; i++) count += grid[i];
    activeDots = count;
    if (burstFrames > 0) burstFrames--;
    rasterDirty = true;
  }

  function renderRaster() {
    const { w, h, ctx, resized } = syncCanvas(rasterCanvas);
    if (!rasterDirty && !resized) return;
    rasterDirty = false;

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const pad = 2;
    const innerW = Math.max(1, w - pad * 2);
    const innerH = Math.max(1, h - pad * 2);
    const cellW = innerW / RASTER_COLS;
    const cellH = innerH / RASTER_ROWS;
    const gap = Math.min(cellW, cellH) > 3.2 ? 0.65 : 0.35;

    ctx.fillStyle = INK;
    for (let y = 0; y < RASTER_ROWS; y++) {
      const py = pad + y * cellH;
      const rh = Math.max(1, cellH - gap);
      const rowOff = y * RASTER_COLS;
      for (let x = 0; x < RASTER_COLS; x++) {
        if (grid[rowOff + x]) {
          ctx.fillRect(pad + x * cellW, py, Math.max(1, cellW - gap), rh);
        }
      }
    }
  }

  function updateTable(st, metrics) {
    const lfos = st.lfos || [];
    const vLoad = clamp(metrics?.voiceLoad || 0, 0, 1);
    const rms = clamp(((metrics?.levelL || 0) + (metrics?.levelR || 0)) * 0.5, 0, 1);
    const activeCount = metrics?.activeVoiceCount || st.activeNotes?.size || 0;

    const snapshots = [
      { ch: 'CT', val: clamp(st.topoX ?? 0.5, 0, 1) * 255, ok: true },
      { ch: 'RS', val: clamp(st.resonance ?? 0.5, 0, 1) * 255, ok: true },
      { ch: 'GR', val: clamp(st.grainSize ?? 0.5, 0, 1) * 255, ok: st.voiceMatrix?.[6]?.enabled !== false },
      { ch: 'L1', val: ((lfos[0]?.value ?? 0) + 1) * 127.5, ok: Boolean(lfos[0]?.enabled) },
      { ch: 'L2', val: ((lfos[1]?.value ?? 0) + 1) * 127.5, ok: Boolean(lfos[1]?.enabled) },
      { ch: 'L3', val: ((lfos[2]?.value ?? 0) + 1) * 127.5, ok: Boolean(lfos[2]?.enabled) },
      { ch: 'DT', val: clamp(st.delayTime ?? 0.36, 0, 1) * 255, ok: st.voiceMatrix?.[12]?.enabled !== false },
      { ch: 'FB', val: clamp(st.delayFeedback ?? 0.58, 0, 1) * 255, ok: st.voiceMatrix?.[12]?.enabled !== false },
      { ch: 'PB', val: ((st.pitchBend ?? 0) + 1) * 127.5, ok: true },
      { ch: 'VL', val: Math.max(vLoad, rms) * 255, ok: activeCount > 0 || st.droneActive || rms > 0.02 },
    ];

    const bytes = [];
    const baseIdx = (st.seqStep || 0) + 5;
    const scanHighlight = seqTick % 10;

    for (let i = 0; i < 10; i++) {
      const s = snapshots[i];
      const byteVal = clamp(Math.round(s.val), 0, 255);
      bytes.push(byteVal);
      const r = tableRows[i];
      r.cIdx.textContent = String((baseIdx + i) % 100).padStart(2, '0');
      r.cCh.textContent = s.ch;
      r.cHex.textContent = toHex2(byteVal);
      r.cBin.textContent = toBin8(byteVal);
      r.cCrc.textContent = s.ok ? 'OK' : '--';
      if (i === scanHighlight && (activeCount > 0 || st.droneActive || rms > 0.04)) {
        r.row.classList.add('is-active');
      } else {
        r.row.classList.remove('is-active');
      }
    }

    // Live signal lock readout (oscillates cleanly near 66% idle, rises toward 99% under load)
    const idleLock = 62 + Math.round(((Math.sin(seqTick * 0.14) + 1) * 0.5) * 8);
    const liveLock = clamp(
      Math.round(st.muted ? 12 : Math.max(idleLock, 58 + vLoad * 24 + rms * 22 + (activeCount > 0 ? 10 : 0))),
      0,
      100
    );
    lockNum.textContent = `${String(liveLock).padStart(3, '0')}%`;
    dotsVal.textContent = `${String(activeDots).padStart(3, '0')}/${RASTER_COLS * RASTER_ROWS}`;
    rowVal.textContent = `ROW ${String((seqTick % RASTER_ROWS) + 1).padStart(2, '0')}/${RASTER_ROWS}`;

    chkEl.textContent = `[CHK ${computeCrc16(bytes)}]`;
    if (st.muted) {
      rxEl.textContent = '[MUTED]';
      rxEl.classList.remove('is-on');
    } else if (activeCount > 0 || st.droneActive || rms > 0.08) {
      rxEl.textContent = '[LOCKED]';
      rxEl.classList.add('is-on');
    } else {
      rxEl.textContent = '[RECEIVING]';
      rxEl.classList.add('is-on');
    }
  }

  function tick(now, dt, metrics) {
    const st = store.state;
    const speedBoost = clamp((metrics?.levelL || 0) + (metrics?.levelR || 0), 0, 1);
    shiftAccum += dt * (1 + speedBoost * 1.4);
    tblAccum += dt;

    if (shiftAccum >= 0.075) {
      shiftAccum = 0;
      shiftBitstream(st, metrics);
    }
    renderRaster();

    if (tblAccum >= 0.095) {
      tblAccum = 0;
      updateTable(st, metrics);
    }
  }

  return { tick };
}

// =============================================================================
// 4. m17: CORE SLICE (CS-13) — 3D Wireframe Lat/Lon Sphere (Chorus Depth/Rate)
// =============================================================================
function mountCoreSlice(slot, store, ensureAudio) {
  const root = document.createElement('div');
  root.className = 'c3-fill';

  const wrap = document.createElement('div');
  wrap.className = 'c3-canvas-wrap c3-core-wrap';
  wrap.title = 'Drag vertically: Chorus Depth · Drag horizontally: Chorus Rate';
  const canvas = document.createElement('canvas');
  canvas.className = 'c3-canvas';
  wrap.appendChild(canvas);

  const foot = document.createElement('div');
  foot.className = 'c3-core-foot';
  const dEl = document.createElement('span');
  const rEl = document.createElement('span');
  const ptsEl = document.createElement('span');
  foot.appendChild(dEl);
  foot.appendChild(rEl);
  foot.appendChild(ptsEl);

  root.appendChild(wrap);
  root.appendChild(foot);
  slot.appendChild(root);

  let rotY = 0.45;
  let rotX = 0.42;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let startRate = 0.45;
  let startDepth = 0.54;

  wrap.addEventListener('pointerdown', (e) => {
    ensureAudio();
    dragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    startRate = store.state.chorusRate ?? 0.45;
    startDepth = store.state.chorusDepth ?? 0.54;
    wrap.setPointerCapture(e.pointerId);
  });

  wrap.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;
    const nextRate = clamp(startRate + dx * 0.012, 0.05, 2.0);
    const nextDepth = clamp(startDepth - dy * 0.008, 0, 1);
    store.patch({
      chorusRate: Number(nextRate.toFixed(3)),
      chorusDepth: Number(nextDepth.toFixed(3)),
    });
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    try { wrap.releasePointerCapture(e.pointerId); } catch (_) {}
  };
  wrap.addEventListener('pointerup', endDrag);
  wrap.addEventListener('pointercancel', endDrag);

  function project3D(x, y, z, cosY, sinY, cosX, sinX) {
    // Rotate around Y (yaw)
    const x1 = x * cosY + z * sinY;
    const z1 = -x * sinY + z * cosY;
    // Rotate around X (pitch)
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;
    return [x1, y2, z2];
  }

  function strokeSegmentedCurve(ctx, cx, cy, R, points) {
    if (points.length < 2) return;
    // Pass 1: Rear hemisphere (z < 0) — fine dashed 0.5px pure #000
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    let inSeg = false;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      if ((a[2] + b[2]) * 0.5 < 0) {
        if (!inSeg) {
          ctx.moveTo(cx + a[0] * R, cy + a[1] * R);
          inSeg = true;
        }
        ctx.lineTo(cx + b[0] * R, cy + b[1] * R);
      } else {
        inSeg = false;
      }
    }
    ctx.stroke();

    // Pass 2: Front hemisphere (z >= 0) — crisp solid 1.0px pure #000
    ctx.setLineDash([]);
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    inSeg = false;
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      if ((a[2] + b[2]) * 0.5 >= 0) {
        if (!inSeg) {
          ctx.moveTo(cx + a[0] * R, cy + a[1] * R);
          inSeg = true;
        }
        ctx.lineTo(cx + b[0] * R, cy + b[1] * R);
      } else {
        inSeg = false;
      }
    }
    ctx.stroke();
  }

  let lastFootText = '';

  function tick(now, dt, metrics) {
    const st = store.state;
    const cRate = clamp(st.chorusRate ?? 0.45, 0.05, 2.0);
    const cDepth = clamp(st.chorusDepth ?? 0.54, 0, 1);
    const lfo1Rate = st.lfos?.[1]?.rate ?? 1.45;
    const levelL = clamp(metrics?.levelL || 0, 0, 1);

    // Rotation speed coupled to chorusRate + lfos[1].rate + levelL
    const spinSpeed = 0.25 + cRate * 0.65 + lfo1Rate * 0.14 + levelL * 1.4;
    rotY = (rotY + dt * spinSpeed) % (Math.PI * 2);
    rotX = 0.36 + (cDepth - 0.5) * 0.55 + Math.sin(now * 0.00055) * 0.08;

    const { w, h, ctx } = syncCanvas(canvas);
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    // Square tick-marked viewport centered inside canvas
    const side = Math.max(40, Math.min(w - 20, h - 8));
    const cx = Math.round(w * 0.5);
    const cy = Math.round(h * 0.5);
    const half = side * 0.5;
    const vx = cx - half;
    const vy = cy - half;
    const R = half * 0.88;

    // Crosshairs extending slightly through viewport
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(vx - 3, cy);
    ctx.lineTo(vx + side + 3, cy);
    ctx.moveTo(cx, vy - 3);
    ctx.lineTo(cx, vy + side + 3);
    ctx.stroke();
    ctx.setLineDash([]);

    // Square frame
    ctx.lineWidth = 0.65;
    ctx.strokeRect(vx, vy, side, side);

    // Subtle ticks on all 4 sides
    ctx.beginPath();
    for (let i = 1; i < 4; i++) {
      const f = i / 4;
      const tx = vx + f * side;
      const ty = vy + f * side;
      ctx.moveTo(tx, vy); ctx.lineTo(tx, vy + 2.5);
      ctx.moveTo(tx, vy + side); ctx.lineTo(tx, vy + side - 2.5);
      ctx.moveTo(vx, ty); ctx.lineTo(vx + 2.5, ty);
      ctx.moveTo(vx + side, ty); ctx.lineTo(vx + side - 2.5, ty);
    }
    ctx.stroke();

    // "+1" / "-1" corner coordinate annotations
    ctx.fillStyle = INK;
    ctx.font = `700 ${w < 125 ? 5.2 : 6}px ${FONT_STACK}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('+1', vx + side + 2, vy);
    ctx.textBaseline = 'bottom';
    ctx.fillText('-1', vx + side + 2, vy + side);

    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);

    // Outer silhouette circle
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();

    const wobble = cDepth * 0.08 * (0.35 + levelL);

    // Latitude parallels (7 slices)
    const latDegs = [-66, -44, -22, 0, 22, 44, 66];
    const segs = 36;
    for (let l = 0; l < latDegs.length; l++) {
      const phi = (latDegs[l] * Math.PI) / 180;
      const rLat = Math.cos(phi);
      const yLat = Math.sin(phi);
      const pts = [];
      for (let s = 0; s <= segs; s++) {
        const theta = (s / segs) * Math.PI * 2;
        const mod = 1 + Math.sin(theta * 3 + rotY * 2) * wobble;
        pts.push(project3D(rLat * Math.cos(theta) * mod, yLat, rLat * Math.sin(theta) * mod, cosY, sinY, cosX, sinX));
      }
      strokeSegmentedCurve(ctx, cx, cy, R, pts);
    }

    // Longitude meridians (10 slices = 5 full great circles)
    const lonCount = 10;
    for (let m = 0; m < lonCount; m++) {
      const theta = (m / lonCount) * Math.PI * 2;
      const ct = Math.cos(theta);
      const st0 = Math.sin(theta);
      const pts = [];
      for (let s = 0; s <= segs; s++) {
        const phi = -Math.PI * 0.5 + (s / segs) * Math.PI;
        const rLat = Math.cos(phi);
        const yLat = Math.sin(phi);
        pts.push(project3D(rLat * ct, yLat, rLat * st0, cosY, sinY, cosX, sinX));
      }
      strokeSegmentedCurve(ctx, cx, cy, R, pts);
    }

    // Crisp intersection dots along front hemisphere equator & prime intersections
    let frontDots = 0;
    ctx.fillStyle = INK;
    for (let l = 1; l < latDegs.length - 1; l++) {
      const phi = (latDegs[l] * Math.PI) / 180;
      const rLat = Math.cos(phi);
      const yLat = Math.sin(phi);
      for (let m = 0; m < lonCount; m++) {
        const theta = (m / lonCount) * Math.PI * 2;
        const p = project3D(rLat * Math.cos(theta), yLat, rLat * Math.sin(theta), cosY, sinY, cosX, sinX);
        if (p[2] >= 0.08) {
          frontDots++;
          if ((l + m) % 2 === 0) {
            ctx.fillRect(cx + p[0] * R - 0.9, cy + p[1] * R - 0.9, 1.8, 1.8);
          }
        }
      }
    }

    // Highlight diagonal core slice ring slightly larger than sphere when chorusDepth > 0.2
    const sliceTilt = (cDepth - 0.5) * 0.9;
    const slicePts = [];
    for (let s = 0; s <= 40; s++) {
      const a = (s / 40) * Math.PI * 2;
      const sx = Math.cos(a) * 1.04;
      const sz = Math.sin(a) * 1.04;
      const sy = Math.sin(a) * Math.sin(sliceTilt) * 0.35;
      slicePts.push(project3D(sx, sy, sz, cosY, sinY, cosX, sinX));
    }
    ctx.lineWidth = 0.65;
    ctx.setLineDash([3, 2]);
    ctx.beginPath();
    ctx.moveTo(cx + slicePts[0][0] * R, cy + slicePts[0][1] * R);
    for (let s = 1; s < slicePts.length; s++) {
      ctx.lineTo(cx + slicePts[s][0] * R, cy + slicePts[s][1] * R);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Footer micro readouts
    const ptsCount = 32 + Math.round(cDepth * 10) + Math.min(8, frontDots >> 3);
    const ft = `${cDepth.toFixed(2)}|${cRate.toFixed(2)}|${ptsCount}`;
    if (ft !== lastFootText) {
      lastFootText = ft;
      dEl.innerHTML = `D <b>${cDepth.toFixed(2)}</b>`;
      rEl.innerHTML = `R <b>${cRate.toFixed(2)}</b>`;
      ptsEl.innerHTML = `PTS <b>${ptsCount}</b>`;
    }
  }

  return { tick };
}

// =============================================================================
// 5. m18: SECTOR LOAD (P1 192) — 8×24 Concentric Polar Analyzer (192 cells)
// =============================================================================
const POLAR_RINGS = 8;
const POLAR_SPOKES = 24;
const TOTAL_CELLS = POLAR_RINGS * POLAR_SPOKES; // 192

function mountSectorLoad(slot, store) {
  const root = document.createElement('div');
  root.className = 'c3-fill c3-sector';

  // Top corner micro telemetry row
  const topBar = document.createElement('div');
  topBar.className = 'c3-sector-top';
  const topL = document.createElement('div');
  topL.className = 'c3-sector-col';
  const peakLbl = document.createElement('b');
  peakLbl.textContent = 'PEAK';
  const peakDbEl = document.createElement('span');
  peakDbEl.textContent = '-24.0DB';
  const peakLinEl = document.createElement('span');
  peakLinEl.textContent = '0.063';
  topL.appendChild(peakLbl);
  topL.appendChild(peakDbEl);
  topL.appendChild(peakLinEl);

  const topR = document.createElement('div');
  topR.className = 'c3-sector-col c3-sector-col-r';
  const overEl = document.createElement('span');
  overEl.className = 'c3-over-flag';
  overEl.textContent = 'OVER .90';
  const cellsEl = document.createElement('span');
  cellsEl.textContent = '072 / 192';
  const refEl = document.createElement('span');
  refEl.textContent = 'B1-B4 REF';
  topR.appendChild(overEl);
  topR.appendChild(cellsEl);
  topR.appendChild(refEl);

  topBar.appendChild(topL);
  topBar.appendChild(topR);

  // Full canvas
  const wrap = document.createElement('div');
  wrap.className = 'c3-canvas-wrap';
  const canvas = document.createElement('canvas');
  canvas.className = 'c3-canvas';
  wrap.appendChild(canvas);

  // Bottom corner readouts: B1..B4 mini horizontal bars + ORBIT T live timer
  const botBar = document.createElement('div');
  botBar.className = 'c3-sector-bot';

  const bandsWrap = document.createElement('div');
  bandsWrap.className = 'c3-bands';
  const bandEls = [];
  for (let i = 0; i < 4; i++) {
    const row = document.createElement('div');
    row.className = 'c3-band-row';
    const lbl = document.createElement('span');
    lbl.className = 'c3-band-lbl';
    lbl.textContent = `B${i + 1}`;
    const track = document.createElement('div');
    track.className = 'c3-band-track';
    const fill = document.createElement('div');
    fill.className = 'c3-band-fill';
    track.appendChild(fill);
    const valEl = document.createElement('span');
    valEl.textContent = '0.00';
    row.appendChild(lbl);
    row.appendChild(track);
    row.appendChild(valEl);
    bandsWrap.appendChild(row);
    bandEls.push({ fill, valEl });
  }

  const orbitWrap = document.createElement('div');
  orbitWrap.className = 'c3-orbit';
  const orbitLbl = document.createElement('b');
  orbitLbl.textContent = 'ORBIT T';
  const orbitTimeEl = document.createElement('span');
  orbitTimeEl.textContent = '00.00 S';
  const nodesEl = document.createElement('span');
  nodesEl.textContent = 'NODES 06';
  orbitWrap.appendChild(orbitLbl);
  orbitWrap.appendChild(orbitTimeEl);
  orbitWrap.appendChild(nodesEl);

  botBar.appendChild(bandsWrap);
  botBar.appendChild(orbitWrap);

  root.appendChild(topBar);
  root.appendChild(wrap);
  root.appendChild(botBar);
  slot.appendChild(root);

  let lastDpr = 0;
  let patterns = null;
  let needsResize = true;
  observeResize(wrap, () => { needsResize = true; });

  const startMs = performance.now();
  const smoothEnergy = new Float32Array(TOTAL_CELLS);
  let domAccum = 999;

  // Logarithmic FFT bin map for 12 spokes per stereo hemisphere
  const spokeBins = [1, 2, 4, 7, 11, 16, 24, 34, 48, 68, 96, 134];
  const DEG_LABELS = [
    { deg: 0, txt: '000' },
    { deg: 45, txt: '045' },
    { deg: 90, txt: '090' },
    { deg: 135, txt: '135' },
    { deg: 180, txt: '180' },
    { deg: 225, txt: '225' },
    { deg: 270, txt: '270' },
    { deg: 315, txt: '315' },
  ];

  function tick(now, dt, metrics) {
    const { w, h, dpr, ctx, resized } = syncCanvas(canvas);
    if (resized || needsResize || dpr !== lastDpr || !patterns) {
      lastDpr = dpr;
      patterns = createPatternsForCtx(ctx, dpr);
      needsResize = false;
    }

    const st = store.state;
    const tSec = (now - startMs) * 0.001;
    const fftL = metrics?.fftL;
    const fftR = metrics?.fftR;
    const levelL = clamp(metrics?.levelL || 0, 0, 1);
    const levelR = clamp(metrics?.levelR || 0, 0, 1);
    const peakDb = Number.isFinite(metrics?.peakDb) ? metrics.peakDb : -96;
    const peakLin = peakDb > -90 ? clamp(Math.pow(10, peakDb / 20), 0, 1.2) : 0;
    const audioActive = Math.max(levelL, levelR, peakLin) > 0.015;

    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    // Center polar dial geometry
    const cx = w * 0.5;
    const cy = h * 0.5;
    const minDim = Math.min(w, h);
    const outerR = Math.max(36, minDim * 0.365);
    const innerR = outerR * 0.25;
    const ringThick = (outerR - innerR) / POLAR_RINGS;
    const spokeAngle = (Math.PI * 2) / POLAR_SPOKES;

    // Outer micro tick ring (72 ticks, every 5 deg)
    const tickR0 = outerR + 1.5;
    ctx.strokeStyle = INK;
    for (let i = 0; i < 72; i++) {
      const ang = (i / 72) * Math.PI * 2 - Math.PI * 0.5;
      const isDeg45 = i % 9 === 0;
      const isDeg15 = i % 3 === 0;
      const len = isDeg45 ? 5.5 : isDeg15 ? 3.5 : 2.0;
      ctx.lineWidth = isDeg45 ? 0.9 : 0.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * tickR0, cy + Math.sin(ang) * tickR0);
      ctx.lineTo(cx + Math.cos(ang) * (tickR0 + len), cy + Math.sin(ang) * (tickR0 + len));
      ctx.stroke();
    }

    // Crisp degree annotations (000..315)
    const labelR = tickR0 + (minDim < 235 ? 10 : 12.5);
    const fontPx = minDim < 235 ? 5.5 : 6.8;
    ctx.font = `700 ${fontPx}px ${FONT_STACK}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < DEG_LABELS.length; i++) {
      const d = DEG_LABELS[i];
      const ang = (d.deg * Math.PI) / 180 - Math.PI * 0.5;
      ctx.fillText(d.txt, cx + Math.cos(ang) * labelR, cy + Math.sin(ang) * labelR);
    }

    // Compute 192 cell energies (stereo split: right 0..11 = fftR, left 12..23 = fftL mirrored)
    const tanks = st.tankLevels || [0.73, 0.69, 0.70, 0.62];
    const lfo0 = st.lfos?.[0]?.phase ?? 0;
    const lfo1 = st.lfos?.[1]?.phase ?? 0;
    const stepNorm = (st.seqStep || 0) / 16;
    const smoothRate = Math.min(1, dt * 14);

    let activeCells = 0;

    for (let s = 0; s < POLAR_SPOKES; s++) {
      const isRight = s < 12;
      const hemiIdx = isRight ? s : (23 - s);
      const bin = spokeBins[hemiIdx];
      const arr = isRight ? fftR : fftL;
      const binVal = (arr && arr.length > bin) ? (arr[bin] / 255) : 0;
      const neighbor = (arr && arr.length > bin + 2) ? (arr[bin + 2] / 255) : binVal;
      const specEnergy = clamp(binVal * 0.72 + neighbor * 0.28, 0, 1);

      // Rich organic idle breathing pattern matching HarN9KYWsAA2nDq.jpg density when silent
      const tankW = tanks[hemiIdx % 4] ?? 0.65;
      const radialWave = 0.52
        + Math.sin(tSec * 0.9 + s * 0.65 + lfo0 * 0.4) * 0.24
        + Math.cos(tSec * 0.55 - hemiIdx * 0.9 + lfo1 * 0.3) * 0.16
        + (tankW - 0.5) * 0.28
        + (Math.abs(hemiIdx - stepNorm * 11) < 2.2 ? 0.14 : 0);

      const spokeAmp = audioActive
        ? clamp(specEnergy * 1.15 + radialWave * 0.18, 0, 1)
        : clamp(radialWave, 0.08, 0.95);

      const a0 = s * spokeAngle - Math.PI * 0.5;
      const a1 = a0 + spokeAngle;

      for (let r = 0; r < POLAR_RINGS; r++) {
        const idx = r * POLAR_SPOKES + s;
        const ringNorm = (r + 0.5) / POLAR_RINGS;

        // Higher amplitude fills further outward; inner/mid rings show rich density variation
        const ringMod = Math.sin(r * 1.15 + s * 0.8 + tSec * 0.7) * 0.10;
        let target = 0;
        if (ringNorm <= spokeAmp + 0.18) {
          target = clamp((spokeAmp - ringNorm * 0.55) * 1.15 + ringMod, 0, 1);
        } else {
          target = Math.max(0, ringMod * 0.8);
        }

        const prev = smoothEnergy[idx];
        const e = prev + (target - prev) * smoothRate;
        smoothEnergy[idx] = e;

        if (e < 0.20) continue;
        activeCells++;

        const r0 = innerR + r * ringThick;
        const r1 = r0 + ringThick;

        ctx.beginPath();
        ctx.arc(cx, cy, r1, a0, a1);
        ctx.arc(cx, cy, r0, a1, a0, true);
        ctx.closePath();

        if (e >= 0.78) {
          ctx.fillStyle = INK;
        } else if (e >= 0.56) {
          ctx.fillStyle = patterns.cross;
        } else if (e >= 0.36) {
          ctx.fillStyle = patterns.dense;
        } else {
          ctx.fillStyle = patterns.light;
        }
        ctx.fill();
      }
    }

    // Crisp concentric ring lines & 24 radial spoke dividers over filled wedges
    ctx.strokeStyle = INK;
    for (let r = 0; r <= POLAR_RINGS; r++) {
      ctx.lineWidth = (r === 0 || r === POLAR_RINGS) ? 1.0 : 0.55;
      ctx.beginPath();
      ctx.arc(cx, cy, innerR + r * ringThick, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.lineWidth = 0.55;
    ctx.beginPath();
    for (let s = 0; s < POLAR_SPOKES; s++) {
      const ang = s * spokeAngle - Math.PI * 0.5;
      ctx.moveTo(cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR);
      ctx.lineTo(cx + Math.cos(ang) * outerR, cy + Math.sin(ang) * outerR);
    }
    ctx.stroke();

    // Subtle radar angle tick indicator on outer rim synced to store.state.radarAngle
    const sweepRad = ((st.radarAngle || 0) - 90) * (Math.PI / 180);
    ctx.fillStyle = INK;
    const tipR = outerR + 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(sweepRad) * (tipR - 4), cy + Math.sin(sweepRad) * (tipR - 4));
    ctx.lineTo(cx + Math.cos(sweepRad - 0.06) * (tipR + 2), cy + Math.sin(sweepRad - 0.06) * (tipR + 2));
    ctx.lineTo(cx + Math.cos(sweepRad + 0.06) * (tipR + 2), cy + Math.sin(sweepRad + 0.06) * (tipR + 2));
    ctx.closePath();
    ctx.fill();

    // Clean crisp white center hub circle
    const hubR = Math.max(14, innerR - 1.5);
    ctx.fillStyle = BG;
    ctx.beginPath();
    ctx.arc(cx, cy, hubR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.0;
    ctx.stroke();

    // Inner hairline dashed ring + tiny crosshair ticks
    ctx.lineWidth = 0.5;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(8, hubR - 3), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.moveTo(cx - hubR, cy); ctx.lineTo(cx - hubR + 3, cy);
    ctx.moveTo(cx + hubR - 3, cy); ctx.lineTo(cx + hubR, cy);
    ctx.moveTo(cx, cy - hubR); ctx.lineTo(cx, cy - hubR + 3);
    ctx.moveTo(cx, cy + hubR - 3); ctx.lineTo(cx, cy + hubR);
    ctx.stroke();

    // Center large condensed live load integer
    const voiceLoad = clamp(metrics?.voiceLoad || 0, 0, 1);
    const rmsAvg = clamp((levelL + levelR) * 0.5, 0, 1);
    const loadPct = audioActive
      ? clamp(Math.round(Math.max(voiceLoad * 100, rmsAvg * 115)), 0, 99)
      : clamp(Math.round((activeCells / TOTAL_CELLS) * 100 * 0.72), 10, 88);

    ctx.save();
    ctx.fillStyle = INK;
    ctx.font = `400 ${Math.max(12, Math.round(hubR * 0.88))}px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.translate(cx, cy - 1);
    ctx.scale(0.84, 1);
    ctx.fillText(String(loadPct).padStart(2, '0'), 0, 0);
    ctx.restore();

    ctx.font = `700 ${Math.max(4.5, Math.round(hubR * 0.22))}px ${FONT_STACK}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = INK;
    ctx.fillText('LOAD', cx, cy + hubR * 0.36);

    // Update corner DOM telemetry at ~12Hz
    domAccum += dt;
    if (domAccum >= 0.08) {
      domAccum = 0;
      const shownDb = peakDb > -90 ? `${peakDb.toFixed(1)}DB` : '--.-DB';
      const shownLin = audioActive ? peakLin.toFixed(3) : (activeCells / TOTAL_CELLS * 0.68).toFixed(3);
      peakDbEl.textContent = shownDb;
      peakLinEl.textContent = shownLin;
      cellsEl.textContent = `${String(activeCells).padStart(3, '0')} / ${TOTAL_CELLS}`;

      if (peakLin >= 0.90) {
        overEl.classList.add('is-over');
      } else {
        overEl.classList.remove('is-over');
      }

      const bands = metrics?.bandEnergies || [0, 0, 0, 0];
      for (let i = 0; i < 4; i++) {
        const bVal = audioActive
          ? clamp(bands[i] || 0, 0, 1)
          : clamp((tanks[i] ?? 0.5) * 0.52 + Math.sin(tSec * 0.8 + i * 1.1) * 0.14, 0.08, 0.85);
        bandEls[i].fill.style.width = `${Math.round(bVal * 100)}%`;
        bandEls[i].valEl.textContent = bVal.toFixed(2);
      }

      orbitTimeEl.textContent = `${tSec.toFixed(2).padStart(5, '0')} S`;
      const activeNodes = st.radarNodes ? st.radarNodes.filter((n) => n.active).length : 0;
      nodesEl.textContent = `NODES ${String(activeNodes).padStart(2, '0')}`;
    }
  }

  return { tick };
}

// =============================================================================
// Entry Point
// =============================================================================
export function mountCol3(store, getEngine, ensureAudio) {
  injectCol3Styles();

  const modules = [];
  const register = (selector, mounter) => {
    const slot = document.querySelector(selector);
    if (!slot) return;
    slot.innerHTML = '';
    const api = mounter(slot, store, ensureAudio, getEngine);
    if (api && typeof api.tick === 'function') modules.push(api);
  };

  register('[data-slot="m13-top"]', mountAltitude);
  register('[data-slot="m13-bot"]', mountTanks);
  register('[data-slot="m16"]', mountSignalDecode);
  register('[data-slot="m17"]', mountCoreSlice);
  register('[data-slot="m18"]', mountSectorLoad);

  return {
    tick(now, dt, metrics) {
      for (let i = 0; i < modules.length; i++) {
        modules[i].tick(now, dt, metrics);
      }
    },
  };
}
