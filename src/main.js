import { store, midiToNoteName } from './state/SynthStore.js';

let engine = null;
const mounted = [];
let lastTime = performance.now();

const QWERTY_MAP = {
  // Lower octave C3..E4
  KeyZ: 48, KeyS: 49, KeyX: 50, KeyD: 51, KeyC: 52, KeyV: 53,
  KeyG: 54, KeyB: 55, KeyH: 56, KeyN: 57, KeyJ: 58, KeyM: 59,
  Comma: 60, KeyL: 61, Period: 62, Semicolon: 63, Slash: 64,
  // Upper octave C4..E5
  KeyQ: 60, Digit2: 61, KeyW: 62, Digit3: 63, KeyE: 64, KeyR: 65,
  Digit5: 66, KeyT: 67, Digit6: 68, KeyY: 69, Digit7: 70, KeyU: 71,
  KeyI: 72, Digit9: 73, KeyO: 74, Digit0: 75, KeyP: 76,
  BracketLeft: 77, Equal: 78, BracketRight: 79,
};

const heldCodes = new Set();

function makeEmptyMetrics() {
  return {
    rawTime: new Float32Array(512),
    masterTime: new Float32Array(512),
    fft: new Uint8Array(256),
    fftL: new Uint8Array(256),
    fftR: new Uint8Array(256),
    peakDb: -96,
    rmsDb: -96,
    snrDb: 0,
    crestDb: 0,
    levelL: 0,
    levelR: 0,
    bandEnergies: [0, 0, 0, 0],
    centroidHz: 0,
    voiceLoad: 0,
    activeVoiceCount: 0,
  };
}

let fallbackMetrics = makeEmptyMetrics();

function hideInitBar() {
  const bar = document.getElementById('audio-init-bar');
  if (bar) bar.classList.add('hidden');
}

async function ensureAudio() {
  if (!engine) return null;
  if (!store.state.audioInitialized) {
    try {
      await engine.init();
      store.set('audioInitialized', true);
      hideInitBar();
    } catch (err) {
      console.error('Audio initialization failed:', err);
    }
  } else if (engine.ctx && engine.ctx.state === 'suspended') {
    await engine.ctx.resume().catch(() => {});
  }
  return engine;
}

async function loadModules() {
  const results = await Promise.allSettled([
    import('./audio/SynthEngine.js'),
    import('./modules/col1.js'),
    import('./modules/col2.js'),
    import('./modules/col3.js'),
    import('./modules/col4.js'),
  ]);

  if (results[0].status === 'fulfilled' && results[0].value.SynthEngine) {
    engine = new results[0].value.SynthEngine(store);
    window.TET166.getEngine = () => engine;
  } else if (results[0].status === 'rejected') {
    console.warn('SynthEngine not ready yet:', results[0].reason?.message || results[0].reason);
  }

  const mounters = [
    [results[1], 'mountCol1'],
    [results[2], 'mountCol2'],
    [results[3], 'mountCol3'],
    [results[4], 'mountCol4'],
  ];

  for (const [res, fnName] of mounters) {
    if (res.status === 'fulfilled' && typeof res.value[fnName] === 'function') {
      try {
        const api = res.value[fnName](store, () => engine, ensureAudio);
        if (api && typeof api.tick === 'function') {
          mounted.push(api);
        }
      } catch (err) {
        console.error(`Failed mounting ${fnName}:`, err);
      }
    } else if (res.status === 'rejected') {
      console.warn(`${fnName} not ready yet:`, res.reason?.message || res.reason);
    }
  }
}

function wireKeyboard() {
  window.addEventListener('keydown', async (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.code === 'Space') {
      e.preventDefault();
      if (e.repeat) return;
      const eng = await ensureAudio();
      const next = !store.state.droneActive;
      store.set('droneActive', next);
      if (eng && typeof eng.setDrone === 'function') eng.setDrone(next);
      return;
    }

    if (e.code === 'Minus') {
      store.set('octave', Math.max(-2, store.state.octave - 1));
      return;
    }
    if (e.code === 'Equal' && !heldCodes.has(e.code)) {
      // Shift+Equal (+) or plain Equal plays F#5? Use Bracket handling cleanly: allow NumpadAdd / BracketRight shift
      // Keeping Equal mapped to note when audio active; allow ArrowDown/ArrowUp for octave too
    }
    if (e.code === 'ArrowDown') {
      store.set('octave', Math.max(-2, store.state.octave - 1));
      return;
    }
    if (e.code === 'ArrowUp') {
      store.set('octave', Math.min(2, store.state.octave + 1));
      return;
    }

    if (e.code in QWERTY_MAP && !e.repeat && !heldCodes.has(e.code)) {
      heldCodes.add(e.code);
      const midi = QWERTY_MAP[e.code] + store.state.octave * 12;
      const eng = await ensureAudio();
      store.state.activeNotes.add(midi);
      store.set('lastNoteName', midiToNoteName(midi));
      store.pushDecodeChar(midiToNoteName(midi).replace('#', '+'));
      if (eng && typeof eng.noteOn === 'function') eng.noteOn(midi, 0.78, 'kbd');
      store.emit('note', { midi, on: true, source: 'kbd' });
    }
  });

  window.addEventListener('keyup', (e) => {
    if (heldCodes.has(e.code)) {
      heldCodes.delete(e.code);
      const midi = QWERTY_MAP[e.code] + store.state.octave * 12;
      store.state.activeNotes.delete(midi);
      if (engine && typeof engine.noteOff === 'function') engine.noteOff(midi);
      store.emit('note', { midi, on: false, source: 'kbd' });
    }
  });

  window.addEventListener('blur', () => {
    for (const code of heldCodes) {
      const midi = QWERTY_MAP[code] + store.state.octave * 12;
      store.state.activeNotes.delete(midi);
      if (engine && typeof engine.noteOff === 'function') engine.noteOff(midi);
    }
    heldCodes.clear();
  });
}

function tick(now) {
  const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
  lastTime = now;

  // Fallback LFO/radar motion so UI breathes cleanly even before audio init
  let metrics = fallbackMetrics;
  if (engine) {
    engine.updateMetrics(dt);
    metrics = engine.getMetrics() || fallbackMetrics;
  } else {
    // Advance LFO visuals smoothly when engine isn't loaded yet
    for (const lfo of store.state.lfos) {
      if (lfo.enabled) {
        lfo.phase += dt * lfo.rate * Math.PI * 2;
        lfo.value = Math.sin(lfo.phase) * lfo.depth;
      }
    }
    if (store.state.radarRunning) {
      store.state.radarAngle = (store.state.radarAngle + dt * (store.state.bpm / 60) * 45) % 360;
    }
  }

  for (let i = 0; i < mounted.length; i++) {
    try {
      mounted[i].tick(now, dt, metrics);
    } catch (err) {
      // Throttle noisy frame errors
      if ((now | 0) % 1000 < 20) console.error('module tick error:', err);
    }
  }

  requestAnimationFrame(tick);
}

window.TET166 = {
  store,
  getEngine: () => engine,
  ensureAudio,
};

const initBtn = document.getElementById('btn-init-audio');
if (initBtn) {
  initBtn.addEventListener('click', () => ensureAudio());
}

// Also unlock cleanly if user interacts directly with any interactive control
window.addEventListener('pointerdown', (e) => {
  if (e.target.closest('button, canvas, .mod')) {
    if (!store.state.audioInitialized && e.target.id !== 'btn-init-audio') {
      ensureAudio();
    }
  }
}, { passive: true });

wireKeyboard();
loadModules().finally(() => {
  lastTime = performance.now();
  requestAnimationFrame(tick);
});
