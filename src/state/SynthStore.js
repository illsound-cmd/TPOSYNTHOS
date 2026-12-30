// Deterministic twin-peak topographic elevation field shared between SynthEngine & Sector Map.
// Coordinates (u, v) are normalized in [0..1]. Output is in [0..1].
export function terrainElevation(u, v) {
  const x = Math.max(0, Math.min(1, u));
  const y = Math.max(0, Math.min(1, v));

  // Primary northwest ridge cluster matching HarN9KYWsAA2nDq.jpg density
  const d1 = Math.hypot((x - 0.28) * 1.15, (y - 0.34) * 1.05);
  const p1 = Math.exp(-d1 * d1 * 18.0) * 0.92;

  // Secondary northeast peak ridge
  const d2 = Math.hypot((x - 0.67) * 1.05, (y - 0.42) * 1.12);
  const p2 = Math.exp(-d2 * d2 * 14.0) * 0.85;

  // Saddle bridge & western escarpment
  const d3 = Math.hypot((x - 0.48) * 0.9, (y - 0.26) * 1.5);
  const p3 = Math.exp(-d3 * d3 * 12.0) * 0.46;

  // Southern terraced basin & outcrop
  const d4 = Math.hypot((x - 0.38) * 1.2, (y - 0.78) * 1.35);
  const p4 = Math.exp(-d4 * d4 * 16.0) * 0.56;

  const d5 = Math.hypot((x - 0.79) * 1.4, (y - 0.76) * 1.2);
  const p5 = Math.exp(-d5 * d5 * 22.0) * 0.52;

  // Multi-octave harmonic micro-relief for authentic dense contour lines
  const w1 = Math.sin(x * 11.4 + y * 5.2) * Math.cos(y * 9.8 - x * 4.1) * 0.085;
  const w2 = Math.sin(x * 21.7 - y * 15.3 + 1.2) * 0.042;
  const w3 = Math.cos(x * 33.1 + y * 27.6 - 0.7) * 0.018;
  const ridge = Math.abs(Math.sin((x * 1.9 + y * 1.2) * 3.14159)) * -0.06;

  const val = 0.08 + p1 + p2 + p3 + p4 + p5 + w1 + w2 + w3 + ridge;
  return Math.max(0, Math.min(1, val));
}

export const SCALES = {
  CHROM: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  MINOR: [0, 2, 3, 5, 7, 8, 10],
  DORIAN: [0, 2, 3, 5, 7, 9, 10],
  PENTA: [0, 3, 5, 7, 10],
};
export const SCALE_NAMES = ['CHROM', 'MINOR', 'DORIAN', 'PENTA'];
export const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function midiToNoteName(midi) {
  const m = Math.round(midi);
  return `${NOTE_NAMES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`;
}

export function quantizeStepToMidi(val, scaleIdx, baseMidi = 48, octaveShift = 0) {
  const name = SCALE_NAMES[scaleIdx % SCALE_NAMES.length] || 'MINOR';
  const scale = SCALES[name] || SCALES.MINOR;
  const idx = Math.max(0, Math.min(scale.length * 2 - 1, Math.floor(val * scale.length * 2)));
  const oct = Math.floor(idx / scale.length);
  const deg = scale[idx % scale.length];
  return baseMidi + octaveShift * 12 + oct * 12 + deg;
}

const DEFAULT_VOICE_DEFS = [
  { label: 'OSC1 SIN', type: 'voice', status: 'ON STATION' },
  { label: 'OSC2 SAW', type: 'voice', status: 'DISPATCHED' },
  { label: 'OSC3 SQR', type: 'voice', status: 'ON STATION' },
  { label: 'OSC4 NSE', type: 'voice', status: 'DISPATCHED' },
  { label: 'SUB -12',  type: 'voice', status: 'ON STATION' },
  { label: 'FM XMOD',  type: 'voice', status: 'ACTIVE' },
  { label: 'GRAIN A',  type: 'voice', status: 'DISPATCHED' },
  { label: 'GRAIN B',  type: 'voice', status: 'ON STATION' },
  { label: 'LFO1 FLT', type: 'mod',   status: 'ACTIVE' },
  { label: 'LFO2 PCH', type: 'mod',   status: 'ACTIVE' },
  { label: 'LFO3 GRN', type: 'mod',   status: 'IDLE' },
  { label: 'CHORUS',   type: 'fx',    status: 'ON STATION' },
  { label: 'DELAY XY', type: 'fx',    status: 'DISPATCHED' },
  { label: 'REVERB',   type: 'fx',    status: 'ON STATION' },
  { label: 'SEQ 16',   type: 'trig',  status: 'ACTIVE' },
  { label: 'RADAR R3', type: 'trig',  status: 'ACTIVE' },
];

export const PRESETS = [
  {
    name: 'DRONE 21-B',
    bpm: 151, morphX: 0.42, morphY: 0.38, tankLevels: [0.73, 0.69, 0.70, 0.62],
    topoX: 0.52, topoY: 0.44, resonance: 0.73, filterMode: 'lowpass',
    delayTime: 0.36, delayFeedback: 0.58, grainSize: 0.73, reverbMix: 0.62,
    detuneCents: 37, driftAmount: 0.48, chorusDepth: 0.54, scaleIndex: 1,
    adsr: { a: 0.08, d: 0.32, s: 0.62, r: 0.55 },
  },
  {
    name: 'SUB RIDGE',
    bpm: 112, morphX: 0.18, morphY: 0.24, tankLevels: [0.92, 0.42, 0.28, 0.18],
    topoX: 0.28, topoY: 0.34, resonance: 0.55, filterMode: 'lowpass',
    delayTime: 0.48, delayFeedback: 0.64, grainSize: 0.85, reverbMix: 0.78,
    detuneCents: 18, driftAmount: 0.32, chorusDepth: 0.40, scaleIndex: 3,
    adsr: { a: 0.25, d: 0.45, s: 0.78, r: 0.82 },
  },
  {
    name: 'ACID RADAR',
    bpm: 138, morphX: 0.82, morphY: 0.68, tankLevels: [0.22, 0.88, 0.74, 0.16],
    topoX: 0.67, topoY: 0.42, resonance: 0.88, filterMode: 'bandpass',
    delayTime: 0.24, delayFeedback: 0.52, grainSize: 0.28, reverbMix: 0.34,
    detuneCents: 14, driftAmount: 0.22, chorusDepth: 0.26, scaleIndex: 2,
    adsr: { a: 0.01, d: 0.18, s: 0.30, r: 0.22 },
  },
  {
    name: 'DUST CLOUD',
    bpm: 96, morphX: 0.34, morphY: 0.88, tankLevels: [0.46, 0.22, 0.35, 0.94],
    topoX: 0.44, topoY: 0.84, resonance: 0.62, filterMode: 'bandpass',
    delayTime: 0.62, delayFeedback: 0.74, grainSize: 0.52, reverbMix: 0.88,
    detuneCents: 64, driftAmount: 0.76, chorusDepth: 0.78, scaleIndex: 1,
    adsr: { a: 0.38, d: 0.52, s: 0.68, r: 0.90 },
  },
  {
    name: 'TELEM PULSE',
    bpm: 164, morphX: 0.74, morphY: 0.18, tankLevels: [0.35, 0.55, 0.92, 0.32],
    topoX: 0.76, topoY: 0.28, resonance: 0.42, filterMode: 'highpass',
    delayTime: 0.18, delayFeedback: 0.46, grainSize: 0.22, reverbMix: 0.42,
    detuneCents: 8, driftAmount: 0.15, chorusDepth: 0.32, scaleIndex: 0,
    adsr: { a: 0.01, d: 0.12, s: 0.20, r: 0.16 },
  },
  {
    name: 'ORBITAL FM',
    bpm: 124, morphX: 0.62, morphY: 0.72, tankLevels: [0.76, 0.48, 0.62, 0.54],
    topoX: 0.58, topoY: 0.66, resonance: 0.79, filterMode: 'lowpass',
    delayTime: 0.41, delayFeedback: 0.68, grainSize: 0.44, reverbMix: 0.72,
    detuneCents: 52, driftAmount: 0.66, chorusDepth: 0.68, scaleIndex: 2,
    adsr: { a: 0.12, d: 0.38, s: 0.55, r: 0.68 },
  },
  {
    name: 'GLASS STEP',
    bpm: 142, morphX: 0.26, morphY: 0.64, tankLevels: [0.85, 0.30, 0.18, 0.48],
    topoX: 0.82, topoY: 0.56, resonance: 0.66, filterMode: 'highpass',
    delayTime: 0.33, delayFeedback: 0.60, grainSize: 0.34, reverbMix: 0.80,
    detuneCents: 26, driftAmount: 0.42, chorusDepth: 0.82, scaleIndex: 3,
    adsr: { a: 0.04, d: 0.28, s: 0.38, r: 0.64 },
  },
  {
    name: 'WHITE VOID',
    bpm: 84, morphX: 0.50, morphY: 0.96, tankLevels: [0.50, 0.50, 0.50, 0.96],
    topoX: 0.36, topoY: 0.78, resonance: 0.91, filterMode: 'bandpass',
    delayTime: 0.72, delayFeedback: 0.80, grainSize: 0.90, reverbMix: 0.94,
    detuneCents: 92, driftAmount: 0.88, chorusDepth: 0.90, scaleIndex: 0,
    adsr: { a: 0.55, d: 0.62, s: 0.84, r: 0.95 },
  },
];

function createInitialState() {
  const voiceMatrix = DEFAULT_VOICE_DEFS.map((d, i) => ({
    id: String(i + 1).padStart(2, '0'),
    label: d.label,
    type: d.type,
    enabled: i !== 10,
    level: Number((0.45 + ((i * 19) % 45) / 100).toFixed(2)),
    status: i === 10 ? 'IDLE' : d.status,
  }));

  const dataLog = [];
  for (let i = 0; i < 26; i++) {
    dataLog.push({
      idx: String(i + 13).padStart(3, '0'),
      freq: (110 + i * 24.5).toFixed(1),
      mod: (0.12 + ((i * 37) % 85) / 100).toFixed(2),
      lvl: `${Math.round(18 + ((i * 23) % 72))}%`,
    });
  }

  return {
    audioInitialized: false,
    droneActive: false,
    muted: false,
    masterGain: 0.74,
    bpm: 151,
    octave: 0,
    presetIndex: 0,
    scaleIndex: 1,
    morphX: 0.42,
    morphY: 0.38,
    tankLevels: [0.73, 0.69, 0.70, 0.62],
    seqRunning: true,
    seqStep: 0,
    seqValues: [0.82, 0.35, 0.64, 0.48, 0.92, 0.28, 0.74, 0.55, 0.86, 0.42, 0.68, 0.30, 0.95, 0.52, 0.78, 0.40],
    seqGates: [true, false, true, true, true, false, true, false, true, true, false, true, true, false, true, true],
    resonance: 0.73,
    filterMode: 'lowpass',
    filterTilt: 0.50,
    delayTime: 0.36,
    delayFeedback: 0.58,
    xyHopLog: [
      { sector: '01 E5', val: 0.55 },
      { sector: '02 H6', val: 0.56 },
      { sector: '03 G6', val: 0.78 },
      { sector: '04 F6', val: 0.52 },
      { sector: '05 E3', val: 0.70 },
      { sector: '06 B2', val: 0.41 },
      { sector: '07 A1', val: 0.64 },
      { sector: '08 A2', val: 0.38 },
    ],
    adsr: { a: 0.08, d: 0.32, s: 0.62, r: 0.55 },
    grainSize: 0.73,
    reverbMix: 0.62,
    detuneCents: 37,
    driftAmount: 0.48,
    pitchBend: 0.0,
    chorusDepth: 0.54,
    chorusRate: 0.45,
    topoX: 0.52,
    topoY: 0.44,
    topoElev: terrainElevation(0.52, 0.44),
    topoTrail: [{ x: 0.46, y: 0.48 }, { x: 0.49, y: 0.46 }, { x: 0.52, y: 0.44 }],
    grainBlips: [],
    lfos: [
      { rate: 0.65, depth: 0.45, enabled: true, phase: 0, value: 0 },
      { rate: 1.45, depth: 0.30, enabled: true, phase: 1.1, value: 0 },
      { rate: 0.32, depth: 0.50, enabled: true, phase: 2.3, value: 0 },
    ],
    radarRunning: true,
    radarAngle: 324,
    radarNodes: [
      { id: 'C166', angle: 32,  radius: 0.46, active: true, lastHit: 0 },
      { id: 'C168', angle: 118, radius: 0.72, active: true, lastHit: 0 },
      { id: 'C126', angle: 196, radius: 0.58, active: true, lastHit: 0 },
      { id: 'C204', angle: 252, radius: 0.80, active: true, lastHit: 0 },
      { id: 'C311', angle: 304, radius: 0.38, active: true, lastHit: 0 },
      { id: 'C089', angle: 76,  radius: 0.64, active: true, lastHit: 0 },
    ],
    radarContacts: [
      { id: 'C166', brg: 292, em: 86.3, age: 0.35 },
      { id: 'C168', brg: 263, em: 87.2, age: 0.68 },
      { id: 'C126', brg: 236, em: 84.8, age: 0.98 },
    ],
    voiceMatrix,
    activeNotes: new Set(),
    lastNoteName: 'C3',
    decodeChars: '084HOLDGRIDOKC0'.split(''),
    dataLog,
    presets: PRESETS,
  };
}

class SynthStore {
  constructor() {
    this.state = createInitialState();
    this._listeners = new Set();
    this._events = new Map();
  }

  get(key) {
    return this.state[key];
  }

  set(key, val) {
    this.state[key] = val;
    if (key === 'topoX' || key === 'topoY') {
      this.state.topoElev = terrainElevation(this.state.topoX, this.state.topoY);
    }
    this._notify(key);
  }

  patch(obj) {
    Object.assign(this.state, obj);
    if ('topoX' in obj || 'topoY' in obj) {
      this.state.topoElev = terrainElevation(this.state.topoX, this.state.topoY);
    }
    this._notify('patch');
  }

  reset() {
    const keepAudio = this.state.audioInitialized;
    const keepDrone = this.state.droneActive;
    const fresh = createInitialState();
    fresh.audioInitialized = keepAudio;
    fresh.droneActive = keepDrone;
    this.state = fresh;
    this._notify('reset');
    this.emit('reset', fresh);
  }

  loadPreset(idx) {
    const safeIdx = ((idx % PRESETS.length) + PRESETS.length) % PRESETS.length;
    const p = PRESETS[safeIdx];
    this.patch({
      presetIndex: safeIdx,
      bpm: p.bpm,
      morphX: p.morphX,
      morphY: p.morphY,
      tankLevels: [...p.tankLevels],
      topoX: p.topoX,
      topoY: p.topoY,
      resonance: p.resonance,
      filterMode: p.filterMode,
      delayTime: p.delayTime,
      delayFeedback: p.delayFeedback,
      grainSize: p.grainSize,
      reverbMix: p.reverbMix,
      detuneCents: p.detuneCents,
      driftAmount: p.driftAmount,
      chorusDepth: p.chorusDepth,
      scaleIndex: p.scaleIndex,
      adsr: { ...p.adsr },
    });
    this.emit('preset', { index: safeIdx, preset: p });
  }

  pushDataLog(entry) {
    this.state.dataLog.unshift(entry);
    if (this.state.dataLog.length > 26) this.state.dataLog.length = 26;
  }

  pushDecodeChar(ch) {
    this.state.decodeChars.push(String(ch).toUpperCase().slice(0, 2));
    if (this.state.decodeChars.length > 15) this.state.decodeChars.shift();
  }

  pushXyHop(sector, val) {
    this.state.xyHopLog.unshift({ sector, val });
    if (this.state.xyHopLog.length > 8) this.state.xyHopLog.length = 8;
  }

  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _notify(key) {
    for (const fn of this._listeners) {
      try {
        fn(this.state, key);
      } catch (err) {
        console.error('store listener error:', err);
      }
    }
  }

  on(event, fn) {
    if (!this._events.has(event)) this._events.set(event, new Set());
    this._events.get(event).add(fn);
    return () => this._events.get(event)?.delete(fn);
  }

  emit(event, payload) {
    const set = this._events.get(event);
    if (!set) return;
    for (const fn of set) {
      try {
        fn(payload);
      } catch (err) {
        console.error(`store event "${event}" error:`, err);
      }
    }
  }
}

export const store = new SynthStore();
