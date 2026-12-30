// TET-166 Column 4 Modules: m14 (SECTOR SCAN), m15 (LEVEL STACK), m19 (VOICE STATUS), m20 (PARTICLE SPECTRUM)
// Strict Monochrome CAD: #FFFFFF background, #000000 ink ONLY. Zero grays, zero gradients, zero shadows.

const INK = '#000000';
const BG = '#ffffff';
const MONO_FONT = '"JetBrains Mono", "IBM Plex Mono", "Liberation Mono", "DejaVu Sans Mono", "Courier New", monospace';
const RADAR_DEG_LABELS = [30, 60, 120, 150, 210, 240, 300, 330];
const RADAR_WEDGE_DEG = 52;
const LEVEL_SEGMENTS = 14;
const FFT_BARS = 26;
const LOG_ROWS = 26;

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function injectStyles() {
  if (document.getElementById('c4-styles')) return;
  const style = document.createElement('style');
  style.id = 'c4-styles';
  style.textContent = `
    /* ── m14: SECTOR SCAN ── */
    .c4-m14 {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      background: #fff;
      color: #000;
      overflow: hidden;
    }
    .c4-radar-stage {
      flex: 1 1 0%;
      min-height: 0;
      position: relative;
      overflow: hidden;
      background: #fff;
    }
    .c4-radar-canvas {
      width: 100%;
      height: 100%;
      display: block;
      cursor: crosshair;
    }
    .c4-r-corner {
      position: absolute;
      pointer-events: none;
      display: flex;
      flex-direction: column;
      gap: 2px;
      z-index: 2;
      font-size: clamp(5.8px, 0.41vw, 7px);
      line-height: 1.12;
      letter-spacing: 0.02em;
      text-transform: uppercase;
      font-variant-numeric: tabular-nums;
      background: #fff;
      white-space: nowrap;
    }
    .c4-r-tl { top: 3px; left: 4px; align-items: flex-start; }
    .c4-r-tr { top: 3px; right: 4px; align-items: flex-end; text-align: right; }
    .c4-r-bl { bottom: 3px; left: 4px; pointer-events: auto; }
    .c4-r-br { bottom: 3px; right: 4px; align-items: flex-end; text-align: right; }
    .c4-r-kv { display: flex; flex-direction: column; white-space: nowrap; }
    .c4-r-k { font-weight: 700; }
    .c4-r-btn {
      appearance: none;
      background: #fff;
      color: #000;
      border: 0.75px solid #000;
      font-family: var(--font-mono);
      font-size: clamp(5px, 0.4vw, 6.6px);
      font-weight: 700;
      letter-spacing: 0.04em;
      padding: 1px 4px;
      cursor: pointer;
      line-height: 1.15;
      text-transform: uppercase;
      white-space: nowrap;
    }
    .c4-r-btn.active { background: #000; color: #fff; }
    .c4-r-footer {
      flex: 0 0 auto;
      display: flex;
      border-top: 0.75px solid #000;
      background: #fff;
      height: clamp(36px, 4.4vh, 46px);
      overflow: hidden;
    }
    .c4-r-sweepbox {
      flex: 0 0 34%;
      min-width: 0;
      border-right: 0.75px solid #000;
      padding: 2px 4px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      overflow: hidden;
    }
    .c4-r-sweeplbl {
      font-size: clamp(5px, 0.39vw, 6.5px);
      font-weight: 700;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }
    .c4-r-sweepval {
      display: flex;
      align-items: baseline;
      gap: 2px;
      min-width: 0;
      white-space: nowrap;
    }
    .c4-r-degnum {
      font-size: clamp(14px, 1.38vw, 23px);
      font-weight: 400;
      line-height: 0.9;
      letter-spacing: -0.03em;
      transform: scaleX(0.84);
      transform-origin: left bottom;
      display: inline-block;
      font-variant-numeric: tabular-nums;
    }
    .c4-r-unit {
      font-size: clamp(5px, 0.4vw, 6.8px);
      font-weight: 700;
      letter-spacing: 0.03em;
      margin-left: -4px;
    }
    .c4-r-table {
      flex: 1 1 0%;
      min-width: 0;
      padding: 2px 4px;
      display: grid;
      grid-template-rows: auto repeat(3, minmax(0, 1fr));
      align-content: stretch;
      font-size: clamp(5px, 0.4vw, 6.8px);
      line-height: 1;
      font-variant-numeric: tabular-nums;
      overflow: hidden;
    }
    .c4-r-trow {
      display: grid;
      grid-template-columns: 1.2fr 0.9fr 1fr 0.9fr;
      align-items: center;
      gap: 2px;
      white-space: nowrap;
      overflow: hidden;
    }
    .c4-r-thead {
      font-weight: 700;
      border-bottom: 0.75px solid #000;
      padding-bottom: 1px;
      margin-bottom: 1px;
    }
    .c4-ta-r { text-align: right; }

    /* ── m15: LEVEL STACK ── */
    .c4-m15 {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      padding: 3px 4px;
      gap: 3px;
      background: #fff;
      color: #000;
      overflow: hidden;
    }
    .c4-l-top {
      flex: 0 0 auto;
      display: flex;
      flex-direction: column;
      gap: 1px;
      border-bottom: 0.75px solid #000;
      padding-bottom: 3px;
    }
    .c4-l-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: clamp(5px, 0.4vw, 6.6px);
      font-weight: 700;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }
    .c4-l-peak {
      font-size: clamp(16px, 1.5vw, 25px);
      font-weight: 400;
      line-height: 0.92;
      letter-spacing: -0.03em;
      transform: scaleX(0.84);
      transform-origin: left center;
      display: inline-block;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .c4-l-cols {
      flex: 1 1 0%;
      min-height: 0;
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 3px;
      padding-top: 2px;
    }
    .c4-l-col {
      min-width: 0;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .c4-l-segs {
      flex: 1 1 0%;
      min-height: 0;
      display: grid;
      grid-template-rows: repeat(14, minmax(0, 1fr));
      gap: 2px;
    }
    .c4-l-seg {
      border: 0.75px solid #000;
      background: #fff;
      min-height: 0;
    }
    .c4-l-seg.is-on {
      background: #000;
    }
    .c4-l-seg.is-hatch {
      background-color: #fff;
      background-image: repeating-linear-gradient(
        -45deg,
        #000 0px,
        #000 1px,
        #fff 1px,
        #fff 2.5px
      );
    }
    .c4-l-lbl {
      flex: 0 0 auto;
      border-top: 0.75px solid #000;
      padding-top: 2px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1px;
      font-size: clamp(5px, 0.39vw, 6.5px);
      line-height: 1;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .c4-l-lbl strong { font-weight: 700; }

    /* ── m19: VOICE STATUS ── */
    .c4-m19 {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      background: #fff;
      color: #000;
      overflow: hidden;
    }
    .c4-v-hdr {
      flex: 0 0 auto;
      padding: 3px 4px 2px;
      border-bottom: 0.75px solid #000;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .c4-v-hdrlbl {
      font-size: clamp(5px, 0.39vw, 6.5px);
      font-weight: 700;
      letter-spacing: 0.05em;
    }
    .c4-v-count {
      font-size: clamp(16px, 1.48vw, 24px);
      font-weight: 400;
      line-height: 0.92;
      letter-spacing: -0.03em;
      transform: scaleX(0.84);
      transform-origin: left center;
      display: inline-block;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .c4-v-subhdr {
      display: flex;
      justify-content: space-between;
      font-size: clamp(4.8px, 0.36vw, 6px);
      font-weight: 700;
      letter-spacing: 0.04em;
      padding-top: 2px;
    }
    .c4-v-list {
      flex: 1 1 0%;
      min-height: 0;
      display: grid;
      grid-template-rows: repeat(16, minmax(0, 1fr));
      overflow: hidden;
    }
    .c4-v-row {
      appearance: none;
      width: 100%;
      min-width: 0;
      min-height: 0;
      border: 0;
      border-bottom: 0.75px solid #000;
      background: #fff;
      color: #000;
      font-family: var(--font-mono);
      padding: 1px 3px;
      display: flex;
      align-items: center;
      gap: 3px;
      cursor: pointer;
      text-align: left;
      overflow: hidden;
    }
    .c4-v-row:last-child { border-bottom: 0; }
    .c4-v-row:hover {
      outline: 1px solid #000;
      outline-offset: -1px;
    }
    .c4-v-ring {
      flex: 0 0 auto;
      width: clamp(12px, 1.05vw, 18px);
      height: clamp(12px, 1.05vw, 18px);
      border: 1px solid #000;
      border-radius: 50% !important;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #fff;
    }
    .c4-v-dot {
      width: 50%;
      height: 50%;
      border-radius: 50% !important;
      background: #000;
      display: block;
    }
    .c4-v-row.is-muted .c4-v-dot { display: none; }
    .c4-v-main {
      flex: 1 1 0%;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 2px;
      overflow: hidden;
    }
    .c4-v-line1 {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 2px;
      min-width: 0;
      overflow: hidden;
    }
    .c4-v-idx {
      flex: 0 0 auto;
      font-size: clamp(7px, 0.56vw, 9.5px);
      font-weight: 700;
      line-height: 1;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }
    .c4-v-pill {
      flex: 0 1 auto;
      min-width: 0;
      font-size: clamp(6px, 0.42vw, 7px);
      font-weight: 700;
      line-height: 1.1;
      padding: 1px 2.5px;
      border: 0.75px solid #000;
      background: #fff;
      color: #000;
      letter-spacing: 0.02em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: clip;
      text-transform: uppercase;
    }
    .c4-v-row.is-muted .c4-v-pill {
      background: #000;
      color: #fff;
    }
    .c4-v-line2 {
      display: flex;
      align-items: center;
      gap: 3px;
      min-width: 0;
      overflow: hidden;
    }
    .c4-v-lbl {
      flex: 0 0 auto;
      font-size: clamp(5.8px, 0.4vw, 6.8px);
      line-height: 1.12;
      white-space: nowrap;
      letter-spacing: 0.01em;
    }
    .c4-v-bar {
      flex: 1 1 0%;
      min-width: 8px;
      height: 3px;
      border: 0.5px solid #000;
      background: #fff;
      overflow: hidden;
    }
    .c4-v-fill {
      height: 100%;
      width: 0%;
      background: #000;
    }

    /* ── m20: PARTICLE SPECTRUM ── */
    .c4-m20 {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      background: #fff;
      color: #000;
      overflow: hidden;
    }
    .c4-p-hdr {
      flex: 0 0 auto;
      padding: 3px 4px 2px;
      border-bottom: 0.75px solid #000;
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .c4-p-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: clamp(4.8px, 0.37vw, 6.2px);
      font-weight: 700;
      letter-spacing: 0.03em;
      white-space: nowrap;
      overflow: hidden;
    }
    .c4-p-valrow {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 2px;
      white-space: nowrap;
    }
    .c4-p-cent {
      font-size: clamp(16px, 1.48vw, 24px);
      font-weight: 400;
      line-height: 0.92;
      letter-spacing: -0.03em;
      transform: scaleX(0.84);
      transform-origin: left center;
      display: inline-block;
      font-variant-numeric: tabular-nums;
    }
    .c4-p-hz {
      font-size: clamp(5px, 0.38vw, 6.2px);
      font-weight: 700;
      letter-spacing: 0.03em;
    }
    .c4-p-specwrap {
      flex: 0 0 clamp(100px, 14vh, 154px);
      width: 100%;
      min-height: 0;
      padding: 2px 3px 1px;
      border-bottom: 0.75px solid #000;
      overflow: hidden;
    }
    .c4-p-canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    .c4-p-log {
      flex: 1 1 0%;
      min-height: 0;
      display: flex;
      flex-direction: column;
      padding: 2px 3px;
      overflow: hidden;
    }
    .c4-p-thead {
      flex: 0 0 auto;
      display: grid;
      grid-template-columns: 0.85fr 1.55fr 1.05fr 0.95fr;
      gap: 2px;
      font-size: clamp(6.2px, 0.43vw, 7.4px);
      font-weight: 700;
      letter-spacing: 0.01em;
      border-bottom: 0.75px solid #000;
      padding-bottom: 1.5px;
      margin-bottom: 1px;
      white-space: nowrap;
      overflow: hidden;
      line-height: 1.12;
    }
    .c4-p-rows {
      flex: 1 1 0%;
      min-height: 0;
      display: grid;
      grid-template-rows: repeat(26, minmax(0, 1fr));
      overflow: hidden;
    }
    .c4-p-row {
      display: grid;
      grid-template-columns: 0.85fr 1.55fr 1.05fr 0.95fr;
      gap: 2px;
      align-items: center;
      font-size: clamp(6.4px, 0.44vw, 7.6px);
      line-height: 1.12;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      overflow: hidden;
    }
    .c4-p-row:nth-child(5n) {
      border-bottom: 0.5px dashed #000;
    }
    .c4-p-row > span {
      overflow: hidden;
      text-overflow: clip;
    }
  `;
  document.head.appendChild(style);
}

function createCanvasSizer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  let w = 0;
  let h = 0;
  let dpr = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const nw = Math.max(1, Math.round(rect.width));
    const nh = Math.max(1, Math.round(rect.height));
    const ndpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    if (nw !== w || nh !== h || ndpr !== dpr) {
      w = nw;
      h = nh;
      dpr = ndpr;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return { ctx, w, h, dpr };
  }

  let ro = null;
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
  }
  resize();
  return { resize, ctx, getSize: () => ({ w, h, dpr }), disconnect: () => ro?.disconnect() };
}

/* ──────────────────────────────────────────────────────────────────────────
 * m14: SECTOR SCAN (R3 16) — Circular Hatched Radar Sequencer
 * ────────────────────────────────────────────────────────────────────────── */
function mountM14(slot, store, getEngine, ensureAudio) {
  if (!slot) return { tick() {} };
  slot.innerHTML = `
    <div class="c4-m14">
      <div class="c4-radar-stage">
        <canvas class="c4-radar-canvas"></canvas>
        <div class="c4-r-corner c4-r-tl">
          <div class="c4-r-kv"><span class="c4-r-k">RNG</span><span>12 KM</span></div>
          <div class="c4-r-kv"><span class="c4-r-k">RPM</span><span data-r="rpm">15</span></div>
        </div>
        <div class="c4-r-corner c4-r-tr">
          <div class="c4-r-kv"><span class="c4-r-k">TRK</span><span data-r="trk">06</span></div>
          <div class="c4-r-kv"><span class="c4-r-k">HDG</span><span data-r="hdg">324</span></div>
        </div>
        <div class="c4-r-corner c4-r-bl">
          <button type="button" class="c4-r-btn active" data-r="run">RUN</button>
        </div>
      </div>
      <div class="c4-r-footer">
        <div class="c4-r-sweepbox">
          <span class="c4-r-sweeplbl">SWEEP BRG</span>
          <div class="c4-r-sweepval">
            <span class="c4-r-degnum" data-r="deg">324</span>
            <span class="c4-r-unit">DEG</span>
          </div>
        </div>
        <div class="c4-r-table">
          <div class="c4-r-trow c4-r-thead">
            <span>ID</span>
            <span class="c4-ta-r">BRG</span>
            <span class="c4-ta-r">EM</span>
            <span class="c4-ta-r">AGE</span>
          </div>
          <div class="c4-r-trow" data-r-row="0"><span>-</span><span class="c4-ta-r">-</span><span class="c4-ta-r">-</span><span class="c4-ta-r">-</span></div>
          <div class="c4-r-trow" data-r-row="1"><span>-</span><span class="c4-ta-r">-</span><span class="c4-ta-r">-</span><span class="c4-ta-r">-</span></div>
          <div class="c4-r-trow" data-r-row="2"><span>-</span><span class="c4-ta-r">-</span><span class="c4-ta-r">-</span><span class="c4-ta-r">-</span></div>
        </div>
      </div>
    </div>
  `;

  const canvas = slot.querySelector('.c4-radar-canvas');
  const sizer = createCanvasSizer(canvas);
  const elRpm = slot.querySelector('[data-r="rpm"]');
  const elTrk = slot.querySelector('[data-r="trk"]');
  const elHdg = slot.querySelector('[data-r="hdg"]');
  const elDeg = slot.querySelector('[data-r="deg"]');
  const btnRun = slot.querySelector('[data-r="run"]');
  const contactRows = [0, 1, 2].map((i) => {
    const row = slot.querySelector(`[data-r-row="${i}"]`);
    return row ? Array.from(row.querySelectorAll('span')) : [];
  });

  const ripples = [];
  const hitFlashes = new Map();
  const seenLastHit = new Map();
  let nodeSeq = 400;
  let lastDegText = '';
  let lastRpmText = '';
  let lastTrkText = '';
  let lastRunState = null;
  let lastContactKey = '';
  let geom = { cx: 0, cy: 0, sweepR: 1 };

  function pushRipple(angle, radius) {
    ripples.push({ angle, radius, age: 0, maxAge: 0.72 });
    if (ripples.length > 18) ripples.shift();
  }

  store.on('radarHit', (payload) => {
    const node = payload?.node || null;
    const id = payload?.id || node?.id;
    const angle = Number.isFinite(payload?.angle) ? payload.angle : (node?.angle ?? store.state.radarAngle);
    const radius = Number.isFinite(payload?.radius) ? payload.radius : (node?.radius ?? 0.5);
    pushRipple(angle, radius);
    if (id) hitFlashes.set(id, 0.48);
  });

  btnRun.addEventListener('click', (e) => {
    e.stopPropagation();
    ensureAudio?.();
    store.set('radarRunning', !store.state.radarRunning);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - geom.cx;
    const dy = y - geom.cy;
    const dist = Math.hypot(dx, dy);
    if (dist > geom.sweepR + 6) return;

    ensureAudio?.();
    const nodes = store.state.radarNodes || [];
    let bestIdx = -1;
    let bestDist = 14;
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const rad = ((n.angle - 90) * Math.PI) / 180;
      const nr = clamp(n.radius, 0.08, 0.96) * geom.sweepR;
      const nx = geom.cx + Math.cos(rad) * nr;
      const ny = geom.cy + Math.sin(rad) * nr;
      const d = Math.hypot(x - nx, y - ny);
      if (d <= bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx >= 0) {
      const removed = nodes[bestIdx];
      const next = nodes.slice(0, bestIdx).concat(nodes.slice(bestIdx + 1));
      if (removed?.id) {
        hitFlashes.delete(removed.id);
        seenLastHit.delete(removed.id);
      }
      store.set('radarNodes', next);
    } else {
      const angle = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
      const radius = Number(clamp(dist / Math.max(1, geom.sweepR), 0.1, 0.95).toFixed(2));
      nodeSeq += 1;
      const id = `C${String(nodeSeq).slice(-3).padStart(3, '0')}`;
      const newNode = {
        id,
        angle: Math.round(angle) % 360,
        radius,
        active: true,
        lastHit: performance.now(),
      };
      store.set('radarNodes', [...nodes, newNode]);
      pushRipple(newNode.angle, newNode.radius);
      hitFlashes.set(id, 0.45);
      seenLastHit.set(id, newNode.lastHit);

      const eng = getEngine?.();
      if (eng && typeof eng.triggerPluck === 'function') {
        const midi = 48 + Math.round((1 - radius) * 24);
        const pan = Math.sin((newNode.angle * Math.PI) / 180) * 0.8;
        eng.triggerPluck(midi, 0.48, 0.18, pan);
      }
    }
  });

  function drawHatchedWedge(ctx, cx, cy, r, startRad, endRad) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startRad, endRad, false);
    ctx.closePath();
    ctx.clip();

    // Pure black parallel diagonal hatching (no gray alpha!)
    const span = r * 2.2;
    const step = 2.6;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.95;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    for (let d = -span; d <= span; d += step) {
      ctx.moveTo(cx + d - r, cy - r);
      ctx.lineTo(cx + d + r, cy + r);
    }
    ctx.stroke();
    ctx.restore();

    // Tighter double-density hatching in leading 16° slice right behind sweep edge
    const leadStart = endRad - (16 * Math.PI) / 180;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, leadStart, endRad, false);
    ctx.closePath();
    ctx.clip();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.95;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    for (let d = -span + step * 0.5; d <= span; d += step) {
      ctx.moveTo(cx + d - r, cy - r);
      ctx.lineTo(cx + d + r, cy + r);
    }
    ctx.stroke();
    ctx.restore();
  }

  function tick(now, dt) {
    const { ctx, w, h } = sizer.resize();
    const cx = w * 0.5;
    const cy = h * 0.5;
    const minDim = Math.min(w, h);
    const outerR = Math.max(24, minDim * 0.45);
    const labelR = outerR - Math.max(8, outerR * 0.125);
    const sweepR = Math.max(16, outerR - Math.max(14, outerR * 0.22));
    geom = { cx, cy, sweepR };

    // Update local hit flash & ripple animations
    for (const [id, rem] of hitFlashes.entries()) {
      const nextRem = rem - dt;
      if (nextRem <= 0) hitFlashes.delete(id);
      else hitFlashes.set(id, nextRem);
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].age += dt;
      if (ripples[i].age >= ripples[i].maxAge) ripples.splice(i, 1);
    }

    const nodes = store.state.radarNodes || [];
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!n || !n.id) continue;
      const prev = seenLastHit.get(n.id);
      if (n.lastHit && prev !== undefined && n.lastHit !== prev) {
        hitFlashes.set(n.id, 0.48);
        pushRipple(n.angle, n.radius);
      }
      seenLastHit.set(n.id, n.lastHit || 0);
    }

    // Clear pure white
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    // Trailing pure-black parallel-hatched sector wedge
    const angle = ((store.state.radarAngle || 0) % 360 + 360) % 360;
    const endRad = ((angle - 90) * Math.PI) / 180;
    const startRad = endRad - (RADAR_WEDGE_DEG * Math.PI) / 180;
    drawHatchedWedge(ctx, cx, cy, sweepR, startRad, endRad);

    // Outer degree ring
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
    ctx.stroke();

    // Degree tick marks (every 5°, medium every 10°, major every 30°)
    ctx.beginPath();
    for (let d = 0; d < 360; d += 5) {
      const rad = ((d - 90) * Math.PI) / 180;
      const isCard = d % 90 === 0;
      const isMajor = d % 30 === 0;
      const isMed = d % 10 === 0;
      const rIn = outerR - (isMajor ? 4.5 : isMed ? 3.0 : 1.8);
      const rOut = isCard ? outerR + 3.5 : outerR;
      ctx.moveTo(cx + Math.cos(rad) * rIn, cy + Math.sin(rad) * rIn);
      ctx.lineTo(cx + Math.cos(rad) * rOut, cy + Math.sin(rad) * rOut);
    }
    ctx.lineWidth = 0.7;
    ctx.stroke();

    // Cardinal markers N/E/S/W
    const cardFont = Math.max(5.5, Math.min(7.5, outerR * 0.085));
    ctx.font = `700 ${cardFont.toFixed(1)}px ${MONO_FONT}`;
    ctx.fillStyle = INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const cardinals = [
      { txt: 'N', deg: 0 },
      { txt: 'E', deg: 90 },
      { txt: 'S', deg: 180 },
      { txt: 'W', deg: 270 },
    ];
    for (const c of cardinals) {
      const rad = ((c.deg - 90) * Math.PI) / 180;
      const lr = labelR;
      ctx.fillText(c.txt, cx + Math.cos(rad) * lr, cy + Math.sin(rad) * lr);
    }

    // 030..330 upright degree labels
    const degFont = Math.max(5.0, Math.min(6.6, outerR * 0.072));
    ctx.font = `400 ${degFont.toFixed(1)}px ${MONO_FONT}`;
    for (const d of RADAR_DEG_LABELS) {
      const rad = ((d - 90) * Math.PI) / 180;
      ctx.fillText(String(d).padStart(3, '0'), cx + Math.cos(rad) * labelR, cy + Math.sin(rad) * labelR);
    }

    // 4 concentric range rings
    const rings = [0.25, 0.5, 0.75, 1.0];
    for (let i = 0; i < rings.length; i++) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = i === 3 ? 0.95 : 0.6;
      ctx.beginPath();
      ctx.arc(cx, cy, sweepR * rings[i], 0, Math.PI * 2);
      ctx.stroke();
    }

    // Orthogonal crosshairs inside sweep ring
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(cx - sweepR, cy);
    ctx.lineTo(cx + sweepR, cy);
    ctx.moveTo(cx, cy - sweepR);
    ctx.lineTo(cx, cy + sweepR);
    ctx.stroke();

    // Fine crosshair sub-ticks along axes
    ctx.beginPath();
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const off = (i / 4) * sweepR;
      ctx.moveTo(cx + off, cy - 2);
      ctx.lineTo(cx + off, cy + 2);
      ctx.moveTo(cx - 2, cy + off);
      ctx.lineTo(cx + 2, cy + off);
    }
    ctx.lineWidth = 0.55;
    ctx.stroke();

    // Range numbers along east crosshair (masked cleanly in pure #fff)
    const rFont = Math.max(4.8, Math.min(6, outerR * 0.064));
    ctx.font = `700 ${rFont.toFixed(1)}px ${MONO_FONT}`;
    const rLabels = ['3', '6', '9', '12'];
    for (let i = 0; i < 3; i++) {
      const rx = cx + sweepR * rings[i];
      const ry = cy + 0.5;
      ctx.fillStyle = BG;
      ctx.fillRect(rx - 3.5, ry - 4, 7, 8);
      ctx.fillStyle = INK;
      ctx.fillText(rLabels[i], rx, ry);
    }

    // Expanding thin ring ripples from radarHit events
    for (let i = 0; i < ripples.length; i++) {
      const rp = ripples[i];
      const p = rp.age / rp.maxAge;
      const rad = ((rp.angle - 90) * Math.PI) / 180;
      const nr = clamp(rp.radius, 0.08, 0.96) * sweepR;
      const nx = cx + Math.cos(rad) * nr;
      const ny = cy + Math.sin(rad) * nr;
      const rr = 3 + p * 15;
      ctx.save();
      ctx.strokeStyle = INK;
      ctx.lineWidth = p < 0.45 ? 0.9 : 0.6;
      if (p >= 0.45) ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.arc(nx, ny, rr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Leading sweep line (1.4px crisp solid #000)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(endRad) * sweepR, cy + Math.sin(endRad) * sweepR);
    ctx.stroke();

    // Radar nodes
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const rad = ((n.angle - 90) * Math.PI) / 180;
      const nr = clamp(n.radius, 0.08, 0.96) * sweepR;
      const nx = cx + Math.cos(rad) * nr;
      const ny = cy + Math.sin(rad) * nr;
      const flashed = hitFlashes.has(n.id);
      const active = n.active !== false;

      if (flashed) {
        // Active hit: crisp filled black dot + outer crosshair ticks
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(nx, ny, 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(nx - 6, ny);
        ctx.lineTo(nx - 4, ny);
        ctx.moveTo(nx + 4, ny);
        ctx.lineTo(nx + 6, ny);
        ctx.moveTo(nx, ny - 6);
        ctx.lineTo(nx, ny - 4);
        ctx.moveTo(nx, ny + 4);
        ctx.lineTo(nx, ny + 6);
        ctx.stroke();
      } else {
        // Idle target node: crisp circle + pinpoint dot
        ctx.fillStyle = BG;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.arc(nx, ny, 2.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (active) {
          ctx.fillStyle = INK;
          ctx.beginPath();
          ctx.arc(nx, ny, 0.95, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Center hub marker
    ctx.fillStyle = BG;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.arc(cx, cy, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx, cy, 1.0, 0, Math.PI * 2);
    ctx.fill();

    // Update DOM text only when changed
    const degText = String(Math.floor(angle)).padStart(3, '0');
    if (degText !== lastDegText) {
      lastDegText = degText;
      elDeg.textContent = degText;
      elHdg.textContent = degText;
    }

    const rpmVal = Math.round(((store.state.bpm || 120) / 60) * 7.5);
    const rpmText = String(rpmVal);
    if (rpmText !== lastRpmText) {
      lastRpmText = rpmText;
      elRpm.textContent = rpmText;
    }

    const trkText = String(nodes.length).padStart(2, '0');
    if (trkText !== lastTrkText) {
      lastTrkText = trkText;
      elTrk.textContent = trkText;
    }

    const running = Boolean(store.state.radarRunning);
    if (running !== lastRunState) {
      lastRunState = running;
      btnRun.textContent = running ? 'RUN' : 'STOP';
      btnRun.classList.toggle('active', running);
    }

    const contacts = store.state.radarContacts || [];
    let cKey = '';
    for (let i = 0; i < 3; i++) {
      const c = contacts[i];
      if (c) cKey += `${c.id}|${Math.round(c.brg)}|${Number(c.em).toFixed(1)}|${Number(c.age).toFixed(2)};`;
    }
    if (cKey !== lastContactKey) {
      lastContactKey = cKey;
      for (let i = 0; i < 3; i++) {
        const cells = contactRows[i];
        const c = contacts[i];
        if (!cells.length) continue;
        if (c) {
          cells[0].textContent = String(c.id || '').slice(0, 4);
          cells[1].textContent = String(Math.round(c.brg ?? 0)).padStart(3, '0');
          cells[2].textContent = Number(c.em ?? 0).toFixed(1);
          cells[3].textContent = Number(c.age ?? 0).toFixed(2);
        } else {
          cells[0].textContent = '---';
          cells[1].textContent = '---';
          cells[2].textContent = '--.-';
          cells[3].textContent = '-.--';
        }
      }
    }
  }

  return { tick };
}

/* ──────────────────────────────────────────────────────────────────────────
 * m15: LEVEL STACK (STK 04) — 4×14 Segmented Peak Meters
 * ────────────────────────────────────────────────────────────────────────── */
function mountM15(slot, store) {
  if (!slot) return { tick() {} };
  const colNames = ['C1', 'C2', 'C3', 'C4'];
  const colsMarkup = colNames.map((name, ci) => {
    let segs = '';
    // Top segment index 13 down to bottom 0
    for (let s = LEVEL_SEGMENTS - 1; s >= 0; s--) {
      segs += `<div class="c4-l-seg" data-c="${ci}" data-s="${s}"></div>`;
    }
    return `
      <div class="c4-l-col">
        <div class="c4-l-segs">${segs}</div>
        <div class="c4-l-lbl">
          <strong>${name}</strong>
          <span data-pct="${ci}">0%</span>
        </div>
      </div>
    `;
  }).join('');

  slot.innerHTML = `
    <div class="c4-m15">
      <div class="c4-l-top">
        <div class="c4-l-meta"><span>CLCT</span><span>14 SEG</span></div>
        <div class="c4-l-peak" data-l="peak">0%</div>
      </div>
      <div class="c4-l-cols">${colsMarkup}</div>
    </div>
  `;

  const elPeak = slot.querySelector('[data-l="peak"]');
  const pctEls = [0, 1, 2, 3].map((i) => slot.querySelector(`[data-pct="${i}"]`));
  const segGrid = [0, 1, 2, 3].map((ci) => {
    const arr = new Array(LEVEL_SEGMENTS);
    for (let s = 0; s < LEVEL_SEGMENTS; s++) {
      arr[s] = slot.querySelector(`[data-c="${ci}"][data-s="${s}"]`);
    }
    return arr;
  });

  const smooth = [0.6, 0.79, 0.8, 0.72];
  const peakHold = [0.6, 0.79, 0.8, 0.72];
  const holdTimer = [0, 0, 0, 0];
  const lastLit = [-1, -1, -1, -1];
  const lastPeakSeg = [-1, -1, -1, -1];
  const lastPct = [-1, -1, -1, -1];
  let lastMasterPct = -1;

  function tick(now, dt, metrics) {
    const m = metrics || {};
    const liveSignal =
      (m.levelL || 0) > 0.004 ||
      (m.levelR || 0) > 0.004 ||
      (m.voiceLoad || 0) > 0.004 ||
      (m.bandEnergies && m.bandEnergies[0] > 0.004);

    let targets;
    if (store.state.audioInitialized || liveSignal) {
      targets = [
        clamp(m.levelL || 0, 0, 1),
        clamp(m.levelR || 0, 0, 1),
        clamp(m.bandEnergies?.[0] || 0, 0, 1),
        clamp(m.voiceLoad || 0, 0, 1),
      ];
    } else {
      // Crisp pre-audio standby readout tied to tankLevels + LFO motion
      const t = now * 0.001;
      const tanks = store.state.tankLevels || [0.73, 0.69, 0.70, 0.62];
      const lfos = store.state.lfos || [];
      targets = [
        clamp(tanks[0] * 0.82 + Math.sin(t * 2.1 + (lfos[0]?.phase || 0)) * 0.06, 0.05, 0.96),
        clamp(tanks[1] * 0.98 + Math.cos(t * 1.7 + (lfos[1]?.phase || 0)) * 0.07, 0.05, 0.96),
        clamp(tanks[2] * 1.04 + Math.sin(t * 2.5 + (lfos[2]?.phase || 0)) * 0.06, 0.05, 0.96),
        clamp(tanks[3] * 1.06 + Math.cos(t * 1.9) * 0.05, 0.05, 0.96),
      ];
    }

    let maxVal = 0;
    for (let c = 0; c < 4; c++) {
      const target = targets[c];
      if (target >= smooth[c]) {
        smooth[c] += (target - smooth[c]) * Math.min(1, dt * 18);
      } else {
        smooth[c] = Math.max(target, smooth[c] - dt * 2.8);
      }

      if (smooth[c] >= peakHold[c]) {
        peakHold[c] = smooth[c];
        holdTimer[c] = 0.45;
      } else {
        holdTimer[c] -= dt;
        if (holdTimer[c] <= 0) {
          peakHold[c] = Math.max(smooth[c], peakHold[c] - dt * 0.65);
        }
      }

      if (smooth[c] > maxVal) maxVal = smooth[c];

      const lit = Math.round(smooth[c] * LEVEL_SEGMENTS);
      const pSeg = peakHold[c] > 0.03 ? Math.min(LEVEL_SEGMENTS - 1, Math.max(0, Math.ceil(peakHold[c] * LEVEL_SEGMENTS) - 1)) : -1;

      if (lit !== lastLit[c] || pSeg !== lastPeakSeg[c]) {
        lastLit[c] = lit;
        lastPeakSeg[c] = pSeg;
        const segs = segGrid[c];
        for (let s = 0; s < LEVEL_SEGMENTS; s++) {
          const el = segs[s];
          if (s === pSeg && pSeg >= lit - 1 && lit > 0) {
            el.className = 'c4-l-seg is-hatch';
          } else if (s === pSeg && pSeg >= lit && pSeg >= 0) {
            el.className = 'c4-l-seg is-hatch';
          } else if (s < lit) {
            el.className = 'c4-l-seg is-on';
          } else {
            el.className = 'c4-l-seg';
          }
        }
      }

      const pct = Math.round(smooth[c] * 100);
      if (pct !== lastPct[c]) {
        lastPct[c] = pct;
        pctEls[c].textContent = `${pct}%`;
      }
    }

    const masterPct = Math.round(maxVal * 100);
    if (masterPct !== lastMasterPct) {
      lastMasterPct = masterPct;
      elPeak.textContent = `${masterPct}%`;
    }
  }

  return { tick };
}

/* ──────────────────────────────────────────────────────────────────────────
 * m19: VOICE STATUS (DSP 08) — 16 Clickable Rows w/ Circular Indicators
 * ────────────────────────────────────────────────────────────────────────── */
function mountM19(slot, store, getEngine, ensureAudio) {
  if (!slot) return { tick() {} };

  const initialMatrix = store.state.voiceMatrix || [];
  const baseStatuses = new Map();
  for (let i = 0; i < initialMatrix.length; i++) {
    const r = initialMatrix[i];
    baseStatuses.set(r.id, r.status && r.status !== 'MUTED' && r.status !== 'IDLE' ? r.status : (r.id === '11' ? 'IDLE' : 'ACTIVE'));
  }

  slot.innerHTML = `
    <div class="c4-m19">
      <div class="c4-v-hdr">
        <span class="c4-v-hdrlbl">ACTIVE</span>
        <span class="c4-v-count" data-v="count">15/16</span>
        <div class="c4-v-subhdr"><span>ID</span><span>STATUS</span></div>
      </div>
      <div class="c4-v-list" data-v="list"></div>
    </div>
  `;

  const elCount = slot.querySelector('[data-v="count"]');
  const elList = slot.querySelector('[data-v="list"]');
  const rowRefs = [];

  for (let i = 0; i < 16; i++) {
    const r = initialMatrix[i] || {
      id: String(i + 1).padStart(2, '0'),
      label: `CH ${String(i + 1).padStart(2, '0')}`,
      type: 'voice',
      enabled: true,
      level: 0.5,
      status: 'ACTIVE',
    };
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'c4-v-row';
    btn.title = 'Click: toggle channel · Shift+Click: solo within type group';
    btn.innerHTML = `
      <span class="c4-v-ring"><span class="c4-v-dot"></span></span>
      <span class="c4-v-main">
        <span class="c4-v-line1">
          <span class="c4-v-idx">${r.id}</span>
          <span class="c4-v-pill">${r.status}</span>
        </span>
        <span class="c4-v-line2">
          <span class="c4-v-lbl">${r.label}</span>
          <span class="c4-v-bar"><span class="c4-v-fill"></span></span>
        </span>
      </span>
    `;

    const ref = {
      index: i,
      btn,
      elIdx: btn.querySelector('.c4-v-idx'),
      elPill: btn.querySelector('.c4-v-pill'),
      elLbl: btn.querySelector('.c4-v-lbl'),
      elFill: btn.querySelector('.c4-v-fill'),
      lastEnabled: null,
      lastStatus: '',
      lastPct: -1,
    };

    btn.addEventListener('click', (e) => {
      ensureAudio?.();
      const matrix = store.state.voiceMatrix || [];
      const row = matrix[i];
      if (!row) return;

      if (e.shiftKey) {
        const groupType = row.type;
        const group = matrix.filter((x) => x.type === groupType);
        const alreadySolo = row.enabled && group.every((x) => x === row || !x.enabled);
        if (alreadySolo) {
          for (const g of group) {
            g.enabled = true;
            g.status = baseStatuses.get(g.id) || 'ACTIVE';
          }
        } else {
          for (const g of group) {
            if (g === row) {
              g.enabled = true;
              const prev = baseStatuses.get(g.id);
              g.status = prev === 'IDLE' ? 'ACTIVE' : (prev || 'ACTIVE');
            } else {
              g.enabled = false;
              g.status = 'MUTED';
            }
          }
        }
      } else {
        row.enabled = !row.enabled;
        if (row.enabled) {
          const prev = baseStatuses.get(row.id);
          row.status = prev === 'IDLE' ? 'ACTIVE' : (prev || 'ACTIVE');
        } else {
          row.status = 'MUTED';
        }
      }

      store.set('voiceMatrix', matrix);
      syncRows();
    });

    elList.appendChild(btn);
    rowRefs.push(ref);
  }

  let lastActiveText = '';

  function syncRows() {
    const matrix = store.state.voiceMatrix || [];
    let enabledCount = 0;
    for (let i = 0; i < rowRefs.length; i++) {
      const ref = rowRefs[i];
      const row = matrix[i];
      if (!row) continue;
      if (row.enabled) enabledCount++;

      const pillText = row.enabled ? (row.status || 'ACTIVE') : 'MUTED';
      if (ref.lastEnabled !== row.enabled) {
        ref.lastEnabled = row.enabled;
        ref.btn.classList.toggle('is-muted', !row.enabled);
      }
      if (ref.lastStatus !== pillText) {
        ref.lastStatus = pillText;
        ref.elPill.textContent = pillText;
      }
    }
    const text = `${enabledCount}/${Math.min(16, matrix.length || 16)}`;
    if (text !== lastActiveText) {
      lastActiveText = text;
      elCount.textContent = text;
    }
  }

  store.on('reset', () => {
    for (const ref of rowRefs) {
      ref.lastEnabled = null;
      ref.lastStatus = '';
      ref.lastPct = -1;
    }
    lastActiveText = '';
    syncRows();
  });

  syncRows();

  function tick(now, dt, metrics) {
    const matrix = store.state.voiceMatrix || [];
    const m = metrics || {};
    const tanks = store.state.tankLevels || [0.7, 0.7, 0.7, 0.6];
    const bands = m.bandEnergies || [0, 0, 0, 0];
    const lfos = store.state.lfos || [];
    const hasAudio = store.state.audioInitialized || (m.levelL || 0) > 0.004 || (m.levelR || 0) > 0.004;

    syncRows();

    for (let i = 0; i < rowRefs.length; i++) {
      const ref = rowRefs[i];
      const row = matrix[i];
      if (!row) continue;
      let lvl = 0;
      if (row.enabled) {
        if (i < 4) {
          lvl = hasAudio ? clamp(tanks[i] * (0.25 + (bands[i] || 0) * 0.9), 0, 1) : clamp(tanks[i] * (0.75 + 0.15 * Math.sin(now * 0.002 + i)), 0, 1);
        } else if (i === 4) {
          lvl = hasAudio ? clamp(bands[0] || 0, 0, 1) : clamp(0.55 + 0.2 * Math.sin(now * 0.0018), 0, 1);
        } else if (i === 5) {
          lvl = hasAudio ? clamp((m.levelL + m.levelR) * 0.55, 0, 1) : clamp(0.45 + 0.22 * Math.cos(now * 0.0022), 0, 1);
        } else if (i === 6 || i === 7) {
          lvl = clamp((store.state.grainSize || 0.5) * (0.65 + 0.25 * Math.sin(now * 0.003 + i)), 0, 1);
        } else if (i >= 8 && i <= 10) {
          const lfo = lfos[i - 8];
          lvl = lfo && lfo.enabled ? clamp(0.5 + lfo.value * 0.5, 0.04, 1) : 0;
        } else if (i === 11) {
          lvl = clamp(store.state.chorusDepth || 0.5, 0, 1);
        } else if (i === 12) {
          lvl = clamp(store.state.delayFeedback || 0.5, 0, 1);
        } else if (i === 13) {
          lvl = clamp(store.state.reverbMix || 0.5, 0, 1);
        } else if (i === 14) {
          lvl = store.state.seqRunning ? clamp((store.state.seqValues?.[store.state.seqStep || 0] || 0.6), 0, 1) : 0.12;
        } else if (i === 15) {
          lvl = store.state.radarRunning ? clamp(0.35 + ((store.state.radarAngle || 0) / 360) * 0.65, 0, 1) : 0.12;
        }
      }
      const pct = Math.round(lvl * 100);
      if (pct !== ref.lastPct) {
        ref.lastPct = pct;
        ref.elFill.style.width = `${pct}%`;
      }
    }
  }

  return { tick };
}

/* ──────────────────────────────────────────────────────────────────────────
 * m20: PARTICLE SPECTRUM (PC 89) — 26-Bar FFT + 26-Row Data Log
 * ────────────────────────────────────────────────────────────────────────── */
function mountM20(slot, store) {
  if (!slot) return { tick() {} };

  slot.innerHTML = `
    <div class="c4-m20">
      <div class="c4-p-hdr">
        <div class="c4-p-meta"><span>PARTICLES / L</span><span>PEAK</span></div>
        <div class="c4-p-valrow">
          <span class="c4-p-cent" data-p="cent">9424</span>
          <span class="c4-p-hz">HZ</span>
        </div>
      </div>
      <div class="c4-p-specwrap">
        <canvas class="c4-p-canvas"></canvas>
      </div>
      <div class="c4-p-log">
        <div class="c4-p-thead">
          <span>TRK</span>
          <span>FREQ</span>
          <span class="c4-ta-r">MOD</span>
          <span class="c4-ta-r">LVL</span>
        </div>
        <div class="c4-p-rows" data-p="rows"></div>
      </div>
    </div>
  `;

  const elCent = slot.querySelector('[data-p="cent"]');
  const elRows = slot.querySelector('[data-p="rows"]');
  const canvas = slot.querySelector('.c4-p-canvas');
  const sizer = createCanvasSizer(canvas);

  const rowCells = [];
  for (let i = 0; i < LOG_ROWS; i++) {
    const row = document.createElement('div');
    row.className = 'c4-p-row';
    const c0 = document.createElement('span');
    const c1 = document.createElement('span');
    const c2 = document.createElement('span');
    const c3 = document.createElement('span');
    c2.className = 'c4-ta-r';
    c3.className = 'c4-ta-r';
    row.append(c0, c1, c2, c3);
    elRows.appendChild(row);
    rowCells.push([c0, c1, c2, c3]);
  }

  const barVals = new Float32Array(FFT_BARS);
  const barPeaks = new Float32Array(FFT_BARS);
  let lastLogRefresh = -1000;
  let lastCentText = '';

  function renderLog() {
    const log = store.state.dataLog || [];
    for (let i = 0; i < LOG_ROWS; i++) {
      const cells = rowCells[i];
      const entry = log[i];
      if (entry) {
        cells[0].textContent = String(entry.idx ?? String(i + 13).padStart(3, '0')).slice(0, 4);
        cells[1].textContent = String(entry.freq ?? '---.-');
        cells[2].textContent = String(entry.mod ?? '0.00');
        cells[3].textContent = String(entry.lvl ?? '0%');
      } else {
        cells[0].textContent = String(i + 13).padStart(3, '0');
        cells[1].textContent = '---.-';
        cells[2].textContent = '0.00';
        cells[3].textContent = '0%';
      }
    }
  }

  store.on('reset', () => {
    lastLogRefresh = -1000;
    renderLog();
  });

  renderLog();

  function tick(now, dt, metrics) {
    const m = metrics || {};
    const fft = m.fft;
    let fftEnergy = 0;
    if (fft && fft.length) {
      for (let i = 0; i < fft.length; i += 4) fftEnergy += fft[i];
    }
    const hasLiveFft = store.state.audioInitialized || fftEnergy > 8;

    const { ctx, w, h } = sizer.resize();
    ctx.fillStyle = BG;
    ctx.fillRect(0, 0, w, h);

    const padX = 2;
    const padTop = 4;
    const axisH = 14;
    const plotW = Math.max(10, w - padX * 2);
    const plotH = Math.max(16, h - padTop - axisH);
    const baseY = padTop + plotH;

    // Update 26 bar values
    const t = now * 0.001;
    const cutoffPos = clamp(store.state.topoX ?? 0.52, 0.05, 0.95);
    const res = clamp(store.state.resonance ?? 0.73, 0, 1);
    const tanks = store.state.tankLevels || [0.7, 0.65, 0.7, 0.6];

    for (let i = 0; i < FFT_BARS; i++) {
      let target = 0;
      if (hasLiveFft && fft && fft.length) {
        // Mild logarithmic distribution across bins 0..220 so bass & harmonics distribute cleanly
        const f0 = Math.floor(Math.pow(i / FFT_BARS, 1.45) * Math.min(220, fft.length - 1));
        const f1 = Math.max(f0 + 1, Math.floor(Math.pow((i + 1) / FFT_BARS, 1.45) * Math.min(220, fft.length)));
        let maxBin = 0;
        for (let b = f0; b < f1 && b < fft.length; b++) {
          if (fft[b] > maxBin) maxBin = fft[b];
        }
        target = clamp(maxBin / 255, 0, 1);
      } else {
        // Standby harmonic profile matching reference CAD histogram
        const u = i / (FFT_BARS - 1);
        const low = Math.exp(-Math.pow((u - 0.12) * 3.8, 2)) * tanks[0] * 0.85;
        const mid = Math.exp(-Math.pow((u - cutoffPos * 0.85) * (4 + res * 4), 2)) * (0.42 + res * 0.45);
        const hi = Math.exp(-Math.pow((u - 0.78) * 5.2, 2)) * tanks[3] * 0.55;
        const ripple = Math.abs(Math.sin(t * 2.4 + i * 0.85)) * 0.22;
        const notch = ((i * 7) % 5 === 0) ? 0.68 : 1.0;
        target = clamp((0.08 + low + mid + hi + ripple) * notch, 0.04, 0.98);
      }

      if (target >= barVals[i]) {
        barVals[i] += (target - barVals[i]) * Math.min(1, dt * 20);
      } else {
        barVals[i] = Math.max(target, barVals[i] - dt * 3.2);
      }
      if (barVals[i] >= barPeaks[i]) {
        barPeaks[i] = barVals[i];
      } else {
        barPeaks[i] = Math.max(barVals[i], barPeaks[i] - dt * 0.55);
      }
    }

    // Subtle horizontal dotted reference lines inside histogram
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.5;
    ctx.setLineDash([1, 3]);
    ctx.beginPath();
    for (let g = 1; g <= 2; g++) {
      const gy = Math.round(baseY - (plotH * g) / 3) + 0.5;
      ctx.moveTo(padX, gy);
      ctx.lineTo(padX + plotW, gy);
    }
    ctx.stroke();
    ctx.restore();

    // Draw 26 crisp narrow vertical bars
    const slotW = plotW / FFT_BARS;
    const barW = Math.max(1.2, slotW * 0.52);
    ctx.fillStyle = INK;
    for (let i = 0; i < FFT_BARS; i++) {
      const bh = Math.max(1, Math.round(barVals[i] * (plotH - 2)));
      const bx = padX + i * slotW + (slotW - barW) * 0.5;
      const by = baseY - bh;
      ctx.fillRect(bx, by, barW, bh);

      // Tiny 1px floating peak cap
      const ph = Math.round(barPeaks[i] * (plotH - 2));
      const py = baseY - ph - 2;
      if (ph > bh + 2 && py >= padTop) {
        ctx.fillRect(bx, py, barW, 1);
      }
    }

    // X-axis baseline & ticks (`0.3 .. 3.9`)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    const axisY = Math.round(baseY) + 0.5;
    ctx.moveTo(padX, axisY);
    ctx.lineTo(padX + plotW, axisY);
    const tickLabels = [
      { idx: 0, txt: '0.3' },
      { idx: 8, txt: '1.5' },
      { idx: 17, txt: '2.7' },
      { idx: 25, txt: '3.9' },
    ];
    for (const tk of tickLabels) {
      const tx = Math.round(padX + (tk.idx + 0.5) * slotW) + 0.5;
      ctx.moveTo(tx, axisY);
      ctx.lineTo(tx, axisY + 3.5);
    }
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = `700 ${Math.max(5, Math.min(6.4, w * 0.052)).toFixed(1)}px ${MONO_FONT}`;
    ctx.textBaseline = 'top';
    for (let i = 0; i < tickLabels.length; i++) {
      const tk = tickLabels[i];
      const tx = padX + (tk.idx + 0.5) * slotW;
      ctx.textAlign = i === 0 ? 'left' : i === tickLabels.length - 1 ? 'right' : 'center';
      ctx.fillText(tk.txt, i === 0 ? padX : i === tickLabels.length - 1 ? padX + plotW : tx, axisY + 4.5);
    }

    // Live centroid Hz readout
    let displayCent;
    if (hasLiveFft) {
      displayCent = String(Math.round(m.centroidHz || 0));
    } else {
      let num = 0;
      let den = 0;
      for (let i = 0; i < FFT_BARS; i++) {
        const freq = 220 * Math.pow(64, i / (FFT_BARS - 1));
        num += freq * barVals[i];
        den += barVals[i];
      }
      const est = den > 0.001 ? num / den : 9424;
      displayCent = String(clamp(Math.round(est + 4200 * cutoffPos), 120, 14800));
    }
    if (displayCent !== lastCentText) {
      lastCentText = displayCent;
      elCent.textContent = displayCent;
    }

    // Periodic refresh of 26-row dataLog (~6 Hz)
    if (now - lastLogRefresh >= 165) {
      lastLogRefresh = now;
      renderLog();
    }
  }

  return { tick };
}

export function mountCol4(store, getEngine, ensureAudio) {
  injectStyles();

  const m14 = mountM14(document.querySelector('[data-slot="m14"]'), store, getEngine, ensureAudio);
  const m15 = mountM15(document.querySelector('[data-slot="m15"]'), store);
  const m19 = mountM19(document.querySelector('[data-slot="m19"]'), store, getEngine, ensureAudio);
  const m20 = mountM20(document.querySelector('[data-slot="m20"]'), store);

  return {
    tick(now, dt, metrics) {
      m14.tick(now, dt, metrics);
      m15.tick(now, dt, metrics);
      m19.tick(now, dt, metrics);
      m20.tick(now, dt, metrics);
    },
  };
}
