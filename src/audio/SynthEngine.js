import { terrainElevation, quantizeStepToMidi } from '../state/SynthStore.js';

const MAX_POLY = 8;
const MAX_PLUCKS = 12;
const MAX_GRAINS = 16;
const DRONE_BASE_MIDI = [36, 43, 50, 51]; // C2, G2, D3, Eb3
const DRONE_PANS = [-0.55, -0.18, 0.22, 0.58];
const DRONE_BREATH_RATES = [0.067, 0.089, 0.113, 0.131];
const PARAM_TC = 0.015;
const VALID_FILTER_MODES = new Set(['lowpass', 'bandpass', 'highpass']);

function finite(val, fallback) {
  return Number.isFinite(val) ? val : fallback;
}

function clamp(val, min, max) {
  return val < min ? min : val > max ? max : val;
}

function clamp01(val) {
  return clamp(finite(val, 0), 0, 1);
}

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function createSoftClipCurve(samples = 1024, drive = 1.35) {
  const curve = new Float32Array(samples);
  const norm = Math.tanh(drive) || 1;
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / (samples - 1) - 1;
    curve[i] = Math.tanh(x * drive) / norm;
  }
  return curve;
}

function createHannWindow(length = 512) {
  const win = new Float32Array(length);
  for (let i = 0; i < length; i++) {
    win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (length - 1)));
  }
  return win;
}

function createNoiseBuffer(ctx, durationSec = 3.0) {
  const sr = ctx.sampleRate;
  const length = Math.max(1024, Math.floor(sr * durationSec));
  const buffer = ctx.createBuffer(2, length, sr);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    // Gentle pink-tilted white noise so OSC4 and grains stay warm instead of brittle
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      data[i] = clamp(white * 0.55 + (b0 + b1 + b2) * 1.4, -1, 1);
    }
  }
  return buffer;
}

function createReverbImpulse(ctx, durationSec = 2.8) {
  const sr = ctx.sampleRate;
  const length = Math.max(1024, Math.floor(sr * durationSec));
  const preDelaySamples = Math.floor(sr * 0.012);
  const ir = ctx.createBuffer(2, length, sr);

  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      if (i < preDelaySamples) {
        data[i] = 0;
        continue;
      }
      const pos = i - preDelaySamples;
      const t = pos / (length - preDelaySamples);
      // Fast early scatter + lush exponential tail
      const early = pos < sr * 0.06 ? Math.pow(1 - pos / (sr * 0.06), 1.8) * 0.45 : 0;
      const tail = Math.pow(1 - t, 2.75) * Math.exp(-t * 2.1);
      const noise = Math.random() * 2 - 1;
      // Progressive lowpass darkening across the tail for natural room/plate decay
      const alpha = 0.55 - 0.42 * t;
      lp = lp + alpha * (noise - lp);
      data[i] = (lp * tail + noise * early * 0.3) * 0.85;
    }
    // Subtle discrete early reflection taps for stereo depth
    const tapsMs = ch === 0 ? [17, 29, 43, 67] : [21, 35, 53, 73];
    for (let k = 0; k < tapsMs.length; k++) {
      const idx = Math.floor((tapsMs[k] / 1000) * sr);
      if (idx < length) {
        data[idx] += (k % 2 === 0 ? 1 : -1) * (0.28 / (k + 1));
      }
    }
  }
  return ir;
}

export class SynthEngine {
  constructor(store) {
    this.store = store;
    this.ctx = null;
    this._initPromise = null;
    this._initialized = false;
    this._unsubs = [];

    // Voice pools & counters
    this._voices = [];
    this._droneVoices = null;
    this._droneRequested = Boolean(store?.state?.droneActive);
    this._droneOctave = finite(store?.state?.octave, 0);
    this._activePlucks = 0;
    this._activeGrains = 0;

    // Clocks & accumulators
    this._simTime = 0;
    this._seqAccum = 0;
    this._grainAccum = 0;
    this._logAccum = 0;
    this._logSeq = 38;
    this._lastFilterMode = null;

    // Pre-allocated metering buffers & reusable metrics object
    this._timeL = new Float32Array(512);
    this._timeR = new Float32Array(512);
    this._noiseBuffer = null;
    this._grainWindow = createHannWindow(512);
    this._metrics = {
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

    // DSP graph nodes (assigned in init)
    this.voiceBus = null;
    this.rawAnalyser = null;
    this.filterNode = null;
    this.softClipper = null;

    this.chorusDry = null;
    this.chorusWet = null;
    this.chorusDelayL = null;
    this.chorusDelayR = null;
    this.chorusLfo = null;
    this.chorusDepthL = null;
    this.chorusDepthR = null;
    this.postChorus = null;

    this.delayDry = null;
    this.delayWet = null;
    this.delayL = null;
    this.delayR = null;
    this.delayFbL = null;
    this.delayFbR = null;
    this.postDelay = null;

    this.reverbDry = null;
    this.reverbWet = null;
    this.convolver = null;

    this.masterGain = null;
    this.limiter = null;
    this.masterAnalyser = null;
    this.splitter = null;
    this.analyserL = null;
    this.analyserR = null;
  }

  async init() {
    if (this._initialized && this.ctx) {
      if (this.ctx.state === 'suspended') {
        await this.ctx.resume().catch(() => {});
      }
      return this;
    }
    if (this._initPromise) {
      return this._initPromise;
    }

    this._initPromise = (async () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) {
          throw new Error('Web Audio API is unavailable in this browser.');
        }

        const ctx = new AudioCtx({ latencyHint: 'interactive' });
        this.ctx = ctx;

        // Shared procedural buffers
        this._noiseBuffer = createNoiseBuffer(ctx, 3.0);

        // Pre-filter voice bus -> rawAnalyser
        const voiceBus = ctx.createGain();
        voiceBus.gain.value = 1.0;
        voiceBus.channelCount = 2;
        voiceBus.channelCountMode = 'explicit';
        this.voiceBus = voiceBus;

        const rawAnalyser = ctx.createAnalyser();
        rawAnalyser.fftSize = 512;
        rawAnalyser.smoothingTimeConstant = 0.72;
        this.rawAnalyser = rawAnalyser;
        voiceBus.connect(rawAnalyser);

        // Primary multimode filter
        const filterNode = ctx.createBiquadFilter();
        filterNode.type = 'lowpass';
        filterNode.frequency.value = 1200;
        filterNode.Q.value = 1.0;
        filterNode.channelCount = 2;
        this.filterNode = filterNode;
        this._lastFilterMode = 'lowpass';
        voiceBus.connect(filterNode);

        // Subtle soft-clip saturation
        const softClipper = ctx.createWaveShaper();
        softClipper.curve = createSoftClipCurve(1024, 1.35);
        softClipper.oversample = '2x';
        softClipper.channelCount = 2;
        this.softClipper = softClipper;
        filterNode.connect(softClipper);

        // Stereo Chorus (dual modulated delay lines in opposite phase)
        const chorusDry = ctx.createGain();
        const chorusWet = ctx.createGain();
        const chorusIn = ctx.createGain();
        const chorusDelayL = ctx.createDelay(0.1);
        const chorusDelayR = ctx.createDelay(0.1);
        chorusDelayL.delayTime.value = 0.018;
        chorusDelayR.delayTime.value = 0.022;

        const chorusLfo = ctx.createOscillator();
        chorusLfo.type = 'sine';
        chorusLfo.frequency.value = 0.65;
        const chorusDepthL = ctx.createGain();
        const chorusDepthR = ctx.createGain();
        chorusDepthL.gain.value = 0.003;
        chorusDepthR.gain.value = -0.003;
        chorusLfo.connect(chorusDepthL);
        chorusLfo.connect(chorusDepthR);
        chorusDepthL.connect(chorusDelayL.delayTime);
        chorusDepthR.connect(chorusDelayR.delayTime);
        chorusLfo.start();

        const chorusPanL = ctx.createStereoPanner();
        const chorusPanR = ctx.createStereoPanner();
        chorusPanL.pan.value = -0.75;
        chorusPanR.pan.value = 0.75;

        const postChorus = ctx.createGain();
        postChorus.channelCount = 2;

        softClipper.connect(chorusDry);
        softClipper.connect(chorusIn);
        chorusIn.connect(chorusDelayL);
        chorusIn.connect(chorusDelayR);
        chorusDelayL.connect(chorusPanL);
        chorusDelayR.connect(chorusPanR);
        chorusPanL.connect(chorusWet);
        chorusPanR.connect(chorusWet);
        chorusDry.connect(postChorus);
        chorusWet.connect(postChorus);

        this.chorusDry = chorusDry;
        this.chorusWet = chorusWet;
        this.chorusDelayL = chorusDelayL;
        this.chorusDelayR = chorusDelayR;
        this.chorusLfo = chorusLfo;
        this.chorusDepthL = chorusDepthL;
        this.chorusDepthR = chorusDepthR;
        this.postChorus = postChorus;

        // Stereo Ping-Pong Feedback Delay with loop damping
        const delayDry = ctx.createGain();
        const delayWet = ctx.createGain();
        const delayIn = ctx.createGain();
        const delayL = ctx.createDelay(1.5);
        const delayR = ctx.createDelay(1.5);
        delayL.delayTime.value = 0.36;
        delayR.delayTime.value = 0.36;

        const dampL = ctx.createBiquadFilter();
        const dampR = ctx.createBiquadFilter();
        dampL.type = 'lowpass';
        dampR.type = 'lowpass';
        dampL.frequency.value = 4200;
        dampR.frequency.value = 3800;

        const delayFbL = ctx.createGain();
        const delayFbR = ctx.createGain();
        delayFbL.gain.value = 0.45;
        delayFbR.gain.value = 0.45;

        const delayPanL = ctx.createStereoPanner();
        const delayPanR = ctx.createStereoPanner();
        delayPanL.pan.value = -0.68;
        delayPanR.pan.value = 0.68;

        const postDelay = ctx.createGain();
        postDelay.channelCount = 2;

        postChorus.connect(delayDry);
        postChorus.connect(delayIn);
        delayIn.connect(delayL);
        delayL.connect(dampL);
        dampL.connect(delayFbL);
        delayFbL.connect(delayR);
        delayR.connect(dampR);
        dampR.connect(delayFbR);
        delayFbR.connect(delayL);
        delayL.connect(delayPanL);
        delayR.connect(delayPanR);
        delayPanL.connect(delayWet);
        delayPanR.connect(delayWet);
        delayDry.connect(postDelay);
        delayWet.connect(postDelay);

        this.delayDry = delayDry;
        this.delayWet = delayWet;
        this.delayL = delayL;
        this.delayR = delayR;
        this.delayFbL = delayFbL;
        this.delayFbR = delayFbR;
        this.postDelay = postDelay;

        // Algorithmic Convolver Reverb (procedural stereo noise IR)
        const reverbDry = ctx.createGain();
        const reverbWet = ctx.createGain();
        const convolver = ctx.createConvolver();
        convolver.normalize = true;
        convolver.buffer = createReverbImpulse(ctx, 2.8);

        const masterGain = ctx.createGain();
        masterGain.gain.value = 0.5;
        masterGain.channelCount = 2;

        postDelay.connect(reverbDry);
        postDelay.connect(convolver);
        convolver.connect(reverbWet);
        reverbDry.connect(masterGain);
        reverbWet.connect(masterGain);

        this.reverbDry = reverbDry;
        this.reverbWet = reverbWet;
        this.convolver = convolver;
        this.masterGain = masterGain;

        // Safety limiter compressor
        const limiter = ctx.createDynamicsCompressor();
        limiter.threshold.value = -6;
        limiter.knee.value = 6;
        limiter.ratio.value = 12;
        limiter.attack.value = 0.003;
        limiter.release.value = 0.12;
        masterGain.connect(limiter);
        this.limiter = limiter;

        // Post-limiter metering (master + stereo split) -> destination
        const masterAnalyser = ctx.createAnalyser();
        masterAnalyser.fftSize = 512;
        masterAnalyser.smoothingTimeConstant = 0.72;

        const splitter = ctx.createChannelSplitter(2);
        const analyserL = ctx.createAnalyser();
        const analyserR = ctx.createAnalyser();
        analyserL.fftSize = 512;
        analyserR.fftSize = 512;
        analyserL.smoothingTimeConstant = 0.74;
        analyserR.smoothingTimeConstant = 0.74;

        limiter.connect(masterAnalyser);
        limiter.connect(splitter);
        splitter.connect(analyserL, 0);
        splitter.connect(analyserR, 1);
        limiter.connect(ctx.destination);

        this.masterAnalyser = masterAnalyser;
        this.splitter = splitter;
        this.analyserL = analyserL;
        this.analyserR = analyserR;

        this._bindStoreEvents();
        this._initialized = true;
        this._applyAudioParams(ctx.currentTime);

        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }

        if (this._droneRequested || this.store.state.droneActive) {
          this.setDrone(true);
        }

        return this;
      } catch (err) {
        this._initPromise = null;
        throw err;
      }
    })();

    return this._initPromise;
  }

  _bindStoreEvents() {
    this._clearStoreEvents();

    const offReset = this.store.on('reset', () => {
      this._seqAccum = 0;
      this._grainAccum = 0;
      if (this.ctx) {
        this._applyAudioParams(this.ctx.currentTime);
        if (this.store.state.droneActive && !this._droneVoices) {
          this.setDrone(true);
        } else if (!this.store.state.droneActive && this._droneVoices) {
          this.setDrone(false);
        } else if (this._droneVoices) {
          this._updateDronePitches(this.ctx.currentTime);
        }
      }
    });

    const offPreset = this.store.on('preset', () => {
      if (this.ctx) {
        this._applyAudioParams(this.ctx.currentTime);
        this._updateActiveVoiceParams(this.ctx.currentTime);
        if (this._droneVoices) {
          this._updateDronePitches(this.ctx.currentTime);
        }
      }
    });

    const offSub = this.store.subscribe((state, key) => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      if (key === 'octave' && this._droneVoices) {
        this._updateDronePitches(now);
      } else if (key === 'droneActive') {
        const want = Boolean(state.droneActive);
        if (want !== Boolean(this._droneVoices)) {
          this.setDrone(want);
        }
      } else if (
        key === 'topoX' || key === 'topoY' || key === 'resonance' ||
        key === 'filterMode' || key === 'filterTilt' || key === 'masterGain' ||
        key === 'muted' || key === 'delayTime' || key === 'delayFeedback' ||
        key === 'reverbMix' || key === 'chorusDepth' || key === 'chorusRate' ||
        key === 'morphX' || key === 'morphY' || key === 'tankLevels' ||
        key === 'voiceMatrix' || key === 'pitchBend' || key === 'detuneCents' ||
        key === 'patch'
      ) {
        this._applyAudioParams(now);
        this._updateActiveVoiceParams(now);
      }
    });

    this._unsubs.push(offReset, offPreset, offSub);
  }

  _clearStoreEvents() {
    for (const off of this._unsubs) {
      try { off(); } catch {}
    }
    this._unsubs.length = 0;
  }

  _matrixEnabled(idx) {
    const row = this.store.state.voiceMatrix?.[idx];
    return row ? Boolean(row.enabled) : true;
  }

  _matrixLevel(idx) {
    const row = this.store.state.voiceMatrix?.[idx];
    return row && Number.isFinite(row.level) ? clamp01(row.level) : 1;
  }

  _computeMorphWeights() {
    const s = this.store.state;
    const mx = clamp01(s.morphX);
    const my = clamp01(s.morphY);
    const tanks = s.tankLevels || [0.7, 0.7, 0.7, 0.7];

    // Bilinear corner weighting: (0,0)=SIN, (1,0)=SAW, (0,1)=SQR, (1,1)=NSE
    const rawW = [
      (1 - mx) * (1 - my),
      mx * (1 - my),
      (1 - mx) * my,
      mx * my,
    ];

    const weights = [0, 0, 0, 0];
    let sum = 0;
    for (let i = 0; i < 4; i++) {
      const enabled = this._matrixEnabled(i);
      const mLvl = 0.35 + 0.65 * this._matrixLevel(i);
      const w = enabled ? rawW[i] * clamp01(tanks[i]) * mLvl : 0;
      weights[i] = w;
      sum += w;
    }

    // Soft headroom normalization so corners stay crisp and center stays balanced
    const norm = sum > 0.001 ? Math.min(1.6, 1.0 / Math.max(0.45, sum)) : 1;
    for (let i = 0; i < 4; i++) {
      weights[i] = clamp(weights[i] * norm, 0, 1);
    }

    const subWeight = this._matrixEnabled(4) ? 0.34 * this._matrixLevel(4) : 0;
    const fmEnabled = this._matrixEnabled(5);
    const fmAmount = fmEnabled
      ? this._matrixLevel(5) * (0.18 + 0.45 * my + 0.25 * clamp01(s.driftAmount))
      : 0;

    return { sin: weights[0], saw: weights[1], sqr: weights[2], nse: weights[3], sub: subWeight, fm: fmAmount };
  }

  _buildVoiceNodes(midi, now, opts = {}) {
    const ctx = this.ctx;
    const freq = midiToFreq(midi);
    const weights = this._computeMorphWeights();

    const oscSin = ctx.createOscillator();
    const oscSaw = ctx.createOscillator();
    const oscSqr = ctx.createOscillator();
    const oscSub = ctx.createOscillator();
    const oscFm = ctx.createOscillator();

    oscSin.type = 'sine';
    oscSaw.type = 'sawtooth';
    oscSqr.type = 'square';
    oscSub.type = 'sine';
    oscFm.type = 'sine';

    oscSin.frequency.setValueAtTime(freq, now);
    oscSaw.frequency.setValueAtTime(freq, now);
    oscSqr.frequency.setValueAtTime(freq, now);
    oscSub.frequency.setValueAtTime(freq * 0.5, now);
    oscFm.frequency.setValueAtTime(freq * (opts.fmRatio || 2.0), now);

    const fmGain = ctx.createGain();
    fmGain.gain.setValueAtTime(freq * weights.fm * 0.42, now);
    oscFm.connect(fmGain);
    fmGain.connect(oscSin.frequency);

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this._noiseBuffer;
    noiseSrc.loop = true;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(clamp(freq * 2.2, 120, 9000), now);
    noiseFilter.Q.setValueAtTime(2.0, now);
    noiseSrc.connect(noiseFilter);

    const gSin = ctx.createGain();
    const gSaw = ctx.createGain();
    const gSqr = ctx.createGain();
    const gNse = ctx.createGain();
    const gSub = ctx.createGain();

    // Scale harsh harmonics gently for warm musical balance
    gSin.gain.setValueAtTime(weights.sin * 0.90, now);
    gSaw.gain.setValueAtTime(weights.saw * 0.44, now);
    gSqr.gain.setValueAtTime(weights.sqr * 0.36, now);
    gNse.gain.setValueAtTime(weights.nse * 0.46, now);
    gSub.gain.setValueAtTime(weights.sub * 0.65, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);

    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(clamp(finite(opts.pan, 0), -1, 1), now);

    oscSin.connect(gSin);
    oscSaw.connect(gSaw);
    oscSqr.connect(gSqr);
    noiseFilter.connect(gNse);
    oscSub.connect(gSub);

    gSin.connect(env);
    gSaw.connect(env);
    gSqr.connect(env);
    gNse.connect(env);
    gSub.connect(env);

    env.connect(panner);
    panner.connect(this.voiceBus);

    const randOffset = Math.random() * Math.max(0.5, this._noiseBuffer.duration - 0.1);
    oscSin.start(now);
    oscSaw.start(now);
    oscSqr.start(now);
    oscSub.start(now);
    oscFm.start(now);
    noiseSrc.start(now, randOffset);

    return {
      midi,
      baseFreq: freq,
      source: opts.source || 'kbd',
      oscSin,
      oscSaw,
      oscSqr,
      oscSub,
      oscFm,
      fmGain,
      noiseSrc,
      noiseFilter,
      gSin,
      gSaw,
      gSqr,
      gNse,
      gSub,
      env,
      panner,
      detuneSeed: opts.detuneSeed ?? (Math.random() * 2 - 1),
      driftPhase: Math.random() * Math.PI * 2,
      driftRate: 0.25 + Math.random() * 0.55,
      breathRate: opts.breathRate || 0,
      breathPhase: Math.random() * Math.PI * 2,
      releasing: false,
      killAt: Infinity,
      createdAt: now,
      killTimer: null,
      disposed: false,
    };
  }

  _disposeVoice(voice) {
    if (!voice || voice.disposed) return;
    voice.disposed = true;
    if (voice.killTimer !== null) {
      clearTimeout(voice.killTimer);
      voice.killTimer = null;
    }
    const nodes = [
      voice.oscSin, voice.oscSaw, voice.oscSqr, voice.oscSub, voice.oscFm,
      voice.fmGain, voice.noiseSrc, voice.noiseFilter,
      voice.gSin, voice.gSaw, voice.gSqr, voice.gNse, voice.gSub,
      voice.env, voice.panner,
    ];
    for (const n of nodes) {
      try { n.disconnect(); } catch {}
    }
  }

  _stopVoiceNow(voice, fadeSec = 0.014) {
    if (!voice || voice.disposed || !this.ctx) return;
    const now = this.ctx.currentTime;
    const stopAt = now + fadeSec + 0.04;
    voice.releasing = true;
    voice.killAt = stopAt;
    try {
      voice.env.gain.cancelScheduledValues(now);
      voice.env.gain.setTargetAtTime(0.0001, now, Math.max(0.004, fadeSec / 3));
    } catch {}
    for (const src of [voice.oscSin, voice.oscSaw, voice.oscSqr, voice.oscSub, voice.oscFm, voice.noiseSrc]) {
      try { src.stop(stopAt); } catch {}
    }
    if (voice.killTimer !== null) clearTimeout(voice.killTimer);
    voice.killTimer = setTimeout(() => this._disposeVoice(voice), Math.ceil((stopAt - now + 0.06) * 1000));
  }

  noteOn(midi, vel = 0.78, source = 'kbd') {
    if (!this.ctx || !Number.isFinite(midi)) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const safeMidi = clamp(Math.round(midi), 12, 108);
    const s = this.store.state;
    const now = this.ctx.currentTime;

    // Retrigger existing same-note active voice without abrupt jump
    for (let i = this._voices.length - 1; i >= 0; i--) {
      const existing = this._voices[i];
      if (existing.midi === safeMidi && !existing.releasing) {
        this._stopVoiceNow(existing, 0.012);
      }
    }

    // Voice stealing if at polyphony limit (prefer oldest releasing, then oldest active)
    while (this._voices.length >= MAX_POLY) {
      let victimIdx = this._voices.findIndex((v) => v.releasing);
      if (victimIdx === -1) victimIdx = 0;
      const [victim] = this._voices.splice(victimIdx, 1);
      this._stopVoiceNow(victim, 0.01);
    }

    const pan = clamp(((safeMidi - 60) / 24) * 0.45, -0.55, 0.55);
    const voice = this._buildVoiceNodes(safeMidi, now, { source, pan });

    // Apply initial pitch detune + bend + LFO2
    this._applyVoiceDetune(voice, now);

    const adsr = s.adsr || { a: 0.08, d: 0.32, s: 0.62, r: 0.55 };
    const a = 0.004 + clamp01(adsr.a) * 1.4;
    const d = 0.02 + clamp01(adsr.d) * 1.2;
    const sus = clamp(finite(adsr.s, 0.6), 0.001, 1);
    const peak = clamp(finite(vel, 0.78), 0.02, 1) * 0.34;

    voice.env.gain.cancelScheduledValues(now);
    voice.env.gain.setValueAtTime(0.0001, now);
    voice.env.gain.linearRampToValueAtTime(peak, now + a);
    voice.env.gain.setTargetAtTime(Math.max(0.0002, peak * sus), now + a, Math.max(0.01, d / 3));

    this._voices.push(voice);
  }

  noteOff(midi) {
    if (!this.ctx || !Number.isFinite(midi)) return;
    const safeMidi = clamp(Math.round(midi), 12, 108);
    const s = this.store.state;
    const adsr = s.adsr || { r: 0.55 };
    const r = 0.025 + clamp01(adsr.r) * 2.2;
    const tc = Math.max(0.012, r / 3.5);
    const now = this.ctx.currentTime;
    const stopAt = now + r + 0.14;

    for (const voice of this._voices) {
      if (voice.midi === safeMidi && !voice.releasing) {
        voice.releasing = true;
        voice.killAt = stopAt;
        try {
          voice.env.gain.cancelScheduledValues(now);
          voice.env.gain.setTargetAtTime(0.0001, now, tc);
        } catch {}
        for (const src of [voice.oscSin, voice.oscSaw, voice.oscSqr, voice.oscSub, voice.oscFm, voice.noiseSrc]) {
          try { src.stop(stopAt); } catch {}
        }
        if (voice.killTimer !== null) clearTimeout(voice.killTimer);
        voice.killTimer = setTimeout(() => {
          this._disposeVoice(voice);
          const idx = this._voices.indexOf(voice);
          if (idx !== -1) this._voices.splice(idx, 1);
        }, Math.ceil((stopAt - now + 0.06) * 1000));
      }
    }
  }

  triggerPluck(midi, vel = 0.65, dur = 0.25, pan = 0) {
    if (!this.ctx || this.ctx.state !== 'running' || !Number.isFinite(midi)) return;
    if (this.store.state.muted || this._activePlucks >= MAX_PLUCKS) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const s = this.store.state;
    const safeMidi = clamp(Math.round(midi), 18, 108);
    const freq = midiToFreq(safeMidi);
    const safeDur = clamp(finite(dur, 0.25), 0.04, 2.5);
    const safeVel = clamp(finite(vel, 0.65), 0.02, 1);
    const weights = this._computeMorphWeights();

    const oscSin = ctx.createOscillator();
    const oscSaw = ctx.createOscillator();
    const oscSqr = ctx.createOscillator();
    const oscFm = ctx.createOscillator();
    oscSin.type = 'sine';
    oscSaw.type = 'sawtooth';
    oscSqr.type = 'square';
    oscFm.type = 'sine';

    const bendCents = clamp(finite(s.pitchBend, 0), -2, 2) * 200;
    const lfo2Cents = this._matrixEnabled(9) ? finite(s.lfos?.[1]?.value, 0) * 65 : 0;
    const detuneBase = bendCents + lfo2Cents;
    const spread = clamp(finite(s.detuneCents, 0), 0, 120) * 0.35;

    oscSin.frequency.setValueAtTime(freq, now);
    oscSaw.frequency.setValueAtTime(freq, now);
    oscSqr.frequency.setValueAtTime(freq, now);
    oscFm.frequency.setValueAtTime(freq * 2.0, now);

    oscSin.detune.setValueAtTime(detuneBase, now);
    oscSaw.detune.setValueAtTime(detuneBase + spread, now);
    oscSqr.detune.setValueAtTime(detuneBase - spread, now);

    // Quick pingy FM transient decay
    const fmGain = ctx.createGain();
    const fmAmt = freq * (0.15 + weights.fm * 0.9);
    fmGain.gain.setValueAtTime(fmAmt, now);
    fmGain.gain.exponentialRampToValueAtTime(0.01, now + Math.min(0.12, safeDur * 0.55));
    oscFm.connect(fmGain);
    fmGain.connect(oscSin.frequency);

    const gSin = ctx.createGain();
    const gSaw = ctx.createGain();
    const gSqr = ctx.createGain();
    gSin.gain.setValueAtTime(weights.sin * 0.85 + weights.sub * 0.25, now);
    gSaw.gain.setValueAtTime(weights.saw * 0.42, now);
    gSqr.gain.setValueAtTime(weights.sqr * 0.32, now);

    // Optional filtered noise transient if OSC4 active
    let noiseSrc = null;
    let noiseFilter = null;
    let gNse = null;
    if (weights.nse > 0.03 && this._noiseBuffer) {
      noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this._noiseBuffer;
      noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(clamp(freq * 3, 200, 10000), now);
      noiseFilter.Q.setValueAtTime(2.6, now);
      gNse = ctx.createGain();
      gNse.gain.setValueAtTime(weights.nse * 0.35, now);
      noiseSrc.connect(noiseFilter);
      noiseFilter.connect(gNse);
    }

    const env = ctx.createGain();
    const peak = safeVel * 0.26;
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.004);
    env.gain.exponentialRampToValueAtTime(0.0001, now + safeDur);

    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(clamp(finite(pan, 0), -1, 1), now);

    oscSin.connect(gSin);
    oscSaw.connect(gSaw);
    oscSqr.connect(gSqr);
    gSin.connect(env);
    gSaw.connect(env);
    gSqr.connect(env);
    if (gNse) gNse.connect(env);
    env.connect(panner);
    panner.connect(this.voiceBus);

    const stopAt = now + safeDur + 0.05;
    this._activePlucks++;

    oscSin.onended = () => {
      this._activePlucks = Math.max(0, this._activePlucks - 1);
      const nodes = [oscSin, oscSaw, oscSqr, oscFm, fmGain, gSin, gSaw, gSqr, env, panner];
      if (noiseSrc) nodes.push(noiseSrc, noiseFilter, gNse);
      for (const n of nodes) {
        try { n.disconnect(); } catch {}
      }
    };

    oscSin.start(now);
    oscSaw.start(now);
    oscSqr.start(now);
    oscFm.start(now);
    oscSin.stop(stopAt);
    oscSaw.stop(stopAt);
    oscSqr.stop(stopAt);
    oscFm.stop(stopAt);

    if (noiseSrc) {
      const offset = Math.random() * Math.max(0.5, this._noiseBuffer.duration - safeDur - 0.1);
      noiseSrc.start(now, offset, safeDur + 0.04);
    }
  }

  setDrone(on) {
    const enable = Boolean(on);
    this._droneRequested = enable;

    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    if (enable) {
      if (this._droneVoices) {
        this._updateDronePitches(now);
        return;
      }
      const octave = clamp(Math.round(finite(this.store.state.octave, 0)), -2, 2);
      this._droneOctave = octave;
      this._droneVoices = DRONE_BASE_MIDI.map((baseMidi, i) => {
        const midi = clamp(baseMidi + octave * 12, 18, 96);
        const voice = this._buildVoiceNodes(midi, now, {
          source: 'drone',
          pan: DRONE_PANS[i],
          detuneSeed: (i - 1.5) * 0.55,
          fmRatio: i % 2 === 0 ? 1.5 : 2.0,
          breathRate: DRONE_BREATH_RATES[i],
        });
        this._applyVoiceDetune(voice, now);
        voice.env.gain.cancelScheduledValues(now);
        voice.env.gain.setValueAtTime(0.0001, now);
        voice.env.gain.setTargetAtTime(0.16, now, 0.22);
        return voice;
      });
    } else if (this._droneVoices) {
      const voices = this._droneVoices;
      this._droneVoices = null;
      for (const v of voices) {
        this._stopVoiceNow(v, 0.45);
      }
    }
  }

  _updateDronePitches(now) {
    if (!this._droneVoices || !this.ctx) return;
    const octave = clamp(Math.round(finite(this.store.state.octave, 0)), -2, 2);
    this._droneOctave = octave;
    for (let i = 0; i < this._droneVoices.length; i++) {
      const v = this._droneVoices[i];
      const midi = clamp(DRONE_BASE_MIDI[i] + octave * 12, 18, 96);
      const freq = midiToFreq(midi);
      v.midi = midi;
      v.baseFreq = freq;
      v.oscSin.frequency.setTargetAtTime(freq, now, 0.08);
      v.oscSaw.frequency.setTargetAtTime(freq, now, 0.08);
      v.oscSqr.frequency.setTargetAtTime(freq, now, 0.08);
      v.oscSub.frequency.setTargetAtTime(freq * 0.5, now, 0.08);
      v.oscFm.frequency.setTargetAtTime(freq * (i % 2 === 0 ? 1.5 : 2.0), now, 0.08);
      v.noiseFilter.frequency.setTargetAtTime(clamp(freq * 2.2, 120, 9000), now, 0.08);
    }
  }

  _applyVoiceDetune(voice, now) {
    const s = this.store.state;
    const detuneSpread = clamp(finite(s.detuneCents, 0), 0, 150);
    const driftAmt = clamp01(s.driftAmount);
    const drift = Math.sin(this._simTime * voice.driftRate + voice.driftPhase) * (driftAmt * 22);
    const bendCents = clamp(finite(s.pitchBend, 0), -2, 2) * 200;
    const lfo2Cents = this._matrixEnabled(9) ? finite(s.lfos?.[1]?.value, 0) * 75 : 0;

    const total = voice.detuneSeed * detuneSpread + drift + bendCents + lfo2Cents;
    voice.oscSin.detune.setTargetAtTime(total, now, PARAM_TC);
    voice.oscSaw.detune.setTargetAtTime(total + detuneSpread * 0.12, now, PARAM_TC);
    voice.oscSqr.detune.setTargetAtTime(total - detuneSpread * 0.12, now, PARAM_TC);
    voice.oscSub.detune.setTargetAtTime(bendCents + lfo2Cents + drift * 0.35, now, PARAM_TC);
    voice.oscFm.detune.setTargetAtTime(total + drift * 0.5, now, PARAM_TC);
  }

  _updateActiveVoiceParams(now) {
    if (!this.ctx) return;
    const weights = this._computeMorphWeights();

    const applyToVoice = (v) => {
      v.gSin.gain.setTargetAtTime(weights.sin * 0.90, now, PARAM_TC);
      v.gSaw.gain.setTargetAtTime(weights.saw * 0.44, now, PARAM_TC);
      v.gSqr.gain.setTargetAtTime(weights.sqr * 0.36, now, PARAM_TC);
      v.gNse.gain.setTargetAtTime(weights.nse * 0.46, now, PARAM_TC);
      v.gSub.gain.setTargetAtTime(weights.sub * 0.65, now, PARAM_TC);
      v.fmGain.gain.setTargetAtTime(v.baseFreq * weights.fm * 0.42, now, PARAM_TC);
      this._applyVoiceDetune(v, now);
    };

    for (let i = 0; i < this._voices.length; i++) {
      applyToVoice(this._voices[i]);
    }

    if (this._droneVoices) {
      for (let i = 0; i < this._droneVoices.length; i++) {
        const dv = this._droneVoices[i];
        applyToVoice(dv);
        // Slow evolving amplitude breathing per chord voice
        const breath = 0.72 + 0.28 * Math.sin(this._simTime * dv.breathRate * Math.PI * 2 + dv.breathPhase);
        dv.env.gain.setTargetAtTime(0.165 * breath, now, 0.08);
      }
    }
  }

  _applyAudioParams(now) {
    if (!this.ctx || !this.filterNode) return;
    const s = this.store.state;

    // Filter mode (only switch when changed to avoid biquad reset click)
    const mode = VALID_FILTER_MODES.has(s.filterMode) ? s.filterMode : 'lowpass';
    if (mode !== this._lastFilterMode) {
      this.filterNode.type = mode;
      this._lastFilterMode = mode;
    }

    // Cutoff log-mapped from topoX (80Hz..14kHz), offset by pitchBend, filterTilt, elevation, LFO1
    const baseCutoff = 80 * Math.pow(14000 / 80, clamp01(s.topoX));
    const elev = finite(s.topoElev, terrainElevation(s.topoX, s.topoY));
    const tiltOct = (clamp01(s.filterTilt ?? 0.5) - 0.5) * 0.6;
    const bendOct = clamp(finite(s.pitchBend, 0), -2, 2) * 0.5;
    const elevOct = (elev - 0.35) * 0.45;
    const lfo1Oct = this._matrixEnabled(8) ? finite(s.lfos?.[0]?.value, 0) * 2.2 : 0;
    const maxHz = Math.min(18000, this.ctx.sampleRate * 0.45);
    const cutoff = clamp(baseCutoff * Math.pow(2, tiltOct + bendOct + elevOct + lfo1Oct), 40, maxHz);

    // Resonance Q mapped 0.5..24
    const q = 0.5 + clamp01(s.resonance) * 23.5;

    this.filterNode.frequency.setTargetAtTime(cutoff, now, PARAM_TC);
    this.filterNode.Q.setTargetAtTime(q, now, PARAM_TC);

    // Stereo Chorus
    const chorusOn = this._matrixEnabled(11);
    const chDepth = chorusOn ? clamp01(s.chorusDepth) * (0.45 + 0.55 * this._matrixLevel(11)) : 0;
    const chRate = finite(s.chorusRate, 0.45);
    const chFreq = chRate <= 1 ? 0.15 + clamp01(chRate) * 3.85 : clamp(chRate, 0.1, 6.0);
    this.chorusLfo.frequency.setTargetAtTime(chFreq, now, PARAM_TC);
    this.chorusDepthL.gain.setTargetAtTime(chDepth * 0.006, now, PARAM_TC);
    this.chorusDepthR.gain.setTargetAtTime(-chDepth * 0.006, now, PARAM_TC);
    this.chorusDry.gain.setTargetAtTime(1 - chDepth * 0.32, now, PARAM_TC);
    this.chorusWet.gain.setTargetAtTime(chDepth * 0.55, now, PARAM_TC);

    // Stereo Ping-Pong Feedback Delay (feedback strictly clamped <= 0.88)
    const delayOn = this._matrixEnabled(12);
    const dTime = clamp(finite(s.delayTime, 0.36), 0.02, 1.25);
    const dFb = delayOn ? clamp(finite(s.delayFeedback, 0.5), 0, 0.88) : 0;
    const dWet = delayOn
      ? (0.28 + 0.28 * clamp01(s.delayFeedback)) * (0.4 + 0.6 * this._matrixLevel(12))
      : 0;
    this.delayL.delayTime.setTargetAtTime(dTime, now, 0.035);
    this.delayR.delayTime.setTargetAtTime(clamp(dTime * 0.995, 0.02, 1.25), now, 0.035);
    this.delayFbL.gain.setTargetAtTime(dFb, now, PARAM_TC);
    this.delayFbR.gain.setTargetAtTime(dFb, now, PARAM_TC);
    this.delayDry.gain.setTargetAtTime(1.0, now, PARAM_TC);
    this.delayWet.gain.setTargetAtTime(clamp(dWet, 0, 0.72), now, PARAM_TC);

    // Algorithmic Convolver Reverb
    const revOn = this._matrixEnabled(13);
    const rMix = revOn ? clamp01(s.reverbMix) * (0.4 + 0.6 * this._matrixLevel(13)) : 0;
    this.reverbDry.gain.setTargetAtTime(1 - rMix * 0.38, now, PARAM_TC);
    this.reverbWet.gain.setTargetAtTime(rMix * 0.82, now, PARAM_TC);

    // Master gain (safe ceiling + mute)
    const master = s.muted ? 0 : clamp01(s.masterGain) * 0.72;
    this.masterGain.gain.setTargetAtTime(master, now, PARAM_TC);
  }

  _spawnGrain() {
    if (!this.ctx || this.ctx.state !== 'running' || !this._noiseBuffer) return;
    if (this._activeGrains >= MAX_GRAINS) return;

    const s = this.store.state;
    const grainAOn = this._matrixEnabled(6);
    const grainBOn = this._matrixEnabled(7);
    if (!grainAOn && !grainBOn) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    const topoX = clamp01(s.topoX);
    const topoY = clamp01(s.topoY);
    const elev = terrainElevation(topoX, topoY);
    const grainSize = clamp01(s.grainSize);
    const grainDur = 0.03 + grainSize * 0.13; // 30ms..160ms

    const lfo3Val = this._matrixEnabled(10) ? finite(s.lfos?.[2]?.value, 0) : 0;
    const bendCents = clamp(finite(s.pitchBend, 0), -2, 2) * 200;
    const pan = clamp((Math.random() * 2 - 1) * 0.65 + lfo3Val * 0.55, -0.95, 0.95);

    const useLayerA = grainAOn && (!grainBOn || Math.random() < 0.5);

    const grainEnv = ctx.createGain();
    grainEnv.gain.setValueAtTime(0, now);

    const grainAmp = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(pan, now);

    let sourceNode = null;
    let extraFilter = null;

    if (useLayerA) {
      // Layer A: pitched harmonic grain burst scaled by terrain elevation & LFO3
      const osc = ctx.createOscillator();
      osc.type = s.morphX > 0.55 ? 'triangle' : 'sine';
      const pitchNorm = clamp01(elev * 0.72 + (1 - topoY) * 0.18 + Math.random() * 0.16);
      const midi = quantizeStepToMidi(pitchNorm, s.scaleIndex, 60, s.octave);
      const freq = midiToFreq(midi);
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(
        bendCents + lfo3Val * 180 + (Math.random() * 2 - 1) * clamp(finite(s.detuneCents, 0), 0, 120) * 0.5,
        now
      );
      osc.connect(grainEnv);
      grainAmp.gain.setValueAtTime((0.08 + elev * 0.09) * this._matrixLevel(6), now);
      sourceNode = osc;
    } else {
      // Layer B: bandpass-filtered noise micro-grain offset by map coordinates
      const bufSrc = ctx.createBufferSource();
      bufSrc.buffer = this._noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const centerFreq = 260 * Math.pow(2, topoX * 3.8 + elev * 1.4 + lfo3Val * 1.1);
      bp.frequency.setValueAtTime(clamp(centerFreq, 140, 12000), now);
      bp.Q.setValueAtTime(2.5 + topoY * 8.0, now);
      bufSrc.connect(bp);
      bp.connect(grainEnv);
      grainAmp.gain.setValueAtTime((0.14 + topoY * 0.12) * this._matrixLevel(7), now);
      sourceNode = bufSrc;
      extraFilter = bp;
    }

    grainEnv.connect(grainAmp);
    grainAmp.connect(panner);
    panner.connect(this.voiceBus);

    grainEnv.gain.setValueCurveAtTime(this._grainWindow, now, grainDur);

    this._activeGrains++;
    sourceNode.onended = () => {
      this._activeGrains = Math.max(0, this._activeGrains - 1);
      try { sourceNode.disconnect(); } catch {}
      if (extraFilter) { try { extraFilter.disconnect(); } catch {} }
      try { grainEnv.disconnect(); } catch {}
      try { grainAmp.disconnect(); } catch {}
      try { panner.disconnect(); } catch {}
    };

    if (useLayerA) {
      sourceNode.start(now);
      sourceNode.stop(now + grainDur + 0.015);
    } else {
      const maxStart = Math.max(0.1, this._noiseBuffer.duration - grainDur - 0.05);
      const offset = clamp((topoX * 0.6 + topoY * 0.4 + Math.random() * 0.25) % 1, 0, 1) * maxStart;
      sourceNode.start(now, offset, grainDur + 0.015);
    }

    const spread = 0.05 + grainSize * 0.14;
    const gx = clamp01(topoX + (Math.random() - 0.5) * spread);
    const gy = clamp01(topoY + (Math.random() - 0.5) * spread);
    this.store.emit('grain', { x: gx, y: gy, life: 1 });
  }

  _updateLfos(dt) {
    const lfos = this.store.state.lfos;
    if (!Array.isArray(lfos)) return;
    for (let i = 0; i < lfos.length && i < 3; i++) {
      const lfo = lfos[i];
      if (!lfo) continue;
      const matEnabled = this._matrixEnabled(8 + i);
      if (lfo.enabled) {
        const rate = clamp(finite(lfo.rate, 0.5), 0.01, 20);
        lfo.phase = (finite(lfo.phase, 0) + dt * rate * Math.PI * 2) % (Math.PI * 2);
        const depth = matEnabled ? clamp01(lfo.depth) : 0;
        lfo.value = Math.sin(lfo.phase) * depth;
      } else {
        lfo.value = 0;
      }
    }
  }

  _updateSequencer(dt) {
    const s = this.store.state;
    if (!s.seqRunning) return;
    const bpm = clamp(finite(s.bpm, 120), 40, 300);
    const stepDur = 60 / bpm / 4; // 16th-note clock
    this._seqAccum += dt;

    let steps = 0;
    while (this._seqAccum >= stepDur && steps < 2) {
      this._seqAccum -= stepDur;
      steps++;
      s.seqStep = ((s.seqStep | 0) + 1) % 16;

      if (s.seqGates?.[s.seqStep] && this._matrixEnabled(14)) {
        const val = clamp01(s.seqValues?.[s.seqStep] ?? 0.5);
        const midi = quantizeStepToMidi(val, s.scaleIndex, 48, s.octave);
        const pan = ((s.seqStep % 4) - 1.5) * 0.22;
        const dur = clamp(stepDur * (0.75 + val * 1.4), 0.08, 0.65);
        this.triggerPluck(midi, 0.42 + val * 0.34, dur, pan);
      }
    }
    if (this._seqAccum > stepDur * 2) {
      this._seqAccum = this._seqAccum % stepDur;
    }
  }

  _updateRadar(dt) {
    const s = this.store.state;
    // Age contact blip trail smoothly regardless of sweep state
    if (Array.isArray(s.radarContacts)) {
      for (let i = 0; i < s.radarContacts.length; i++) {
        const c = s.radarContacts[i];
        if (c) c.age = clamp01(finite(c.age, 0) + dt * 0.14);
      }
    }

    if (!s.radarRunning) return;
    const bpm = clamp(finite(s.bpm, 120), 40, 300);
    const prev = ((finite(s.radarAngle, 0) % 360) + 360) % 360;
    const delta = dt * (bpm / 60) * 45;
    const next = (prev + delta) % 360;
    s.radarAngle = next;

    if (delta <= 0 || !Array.isArray(s.radarNodes)) return;
    const radarMatOn = this._matrixEnabled(15);

    for (let i = 0; i < s.radarNodes.length; i++) {
      const node = s.radarNodes[i];
      if (!node || !node.active) continue;
      const target = ((finite(node.angle, 0) % 360) + 360) % 360;
      const crossed = delta >= 360
        ? true
        : (prev < next
            ? target > prev && target <= next
            : target > prev || target <= next);

      if (!crossed) continue;

      node.lastHit = performance.now();
      const rad = (target * Math.PI) / 180;
      const radius = clamp01(node.radius);
      const pan = clamp(Math.sin(rad), -0.95, 0.95);
      const pitchNorm = clamp01((1 - radius) * 0.65 + (target / 360) * 0.35);
      const midi = quantizeStepToMidi(pitchNorm, s.scaleIndex, 48, s.octave);
      const vel = 0.42 + (1 - radius) * 0.32;
      const dur = 0.18 + radius * 0.38;

      if (radarMatOn) {
        this.triggerPluck(midi, vel, dur, pan);
      }

      const brg = Math.round(target);
      const em = Number((82.0 + (1 - radius) * 10.0 + clamp01(s.topoElev) * 4.5).toFixed(1));
      if (Array.isArray(s.radarContacts)) {
        s.radarContacts.unshift({ id: node.id, brg, em, age: 0 });
        if (s.radarContacts.length > 3) s.radarContacts.length = 3;
      }
      this.store.emit('radarHit', { node, midi, brg, em, pan, vel });
    }
  }

  _updateGranular(dt) {
    if (!this.ctx || this.ctx.state !== 'running' || this.store.state.muted) return;
    const s = this.store.state;
    const active = Boolean(
      s.droneActive ||
      this._voices.length > 0 ||
      (s.activeNotes && s.activeNotes.size > 0) ||
      s.topoActive
    );
    if (!active) {
      this._grainAccum = 0;
      return;
    }

    const grainAOn = this._matrixEnabled(6);
    const grainBOn = this._matrixEnabled(7);
    if (!grainAOn && !grainBOn) return;

    const elev = terrainElevation(s.topoX, s.topoY);
    const densityHz = 3.5 + clamp01(s.topoY) * 10.0 + elev * 6.5 + (s.topoActive ? 4.0 : 0);
    const interval = 1 / Math.max(2, densityHz);

    this._grainAccum += dt;
    let spawned = 0;
    while (this._grainAccum >= interval && spawned < 2) {
      this._grainAccum -= interval;
      this._spawnGrain();
      spawned++;
    }
    if (this._grainAccum > interval * 2) {
      this._grainAccum = 0;
    }
  }

  _reapVoices() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    for (let i = this._voices.length - 1; i >= 0; i--) {
      const v = this._voices[i];
      if (v.disposed || (v.releasing && now >= v.killAt)) {
        this._disposeVoice(v);
        this._voices.splice(i, 1);
      }
    }
  }

  _readAnalysers(dt) {
    const m = this._metrics;
    const activeCount = this._voices.length + (this._droneVoices ? 4 : 0) + this._activePlucks + this._activeGrains;
    m.activeVoiceCount = activeCount;
    m.voiceLoad = clamp01(
      this._voices.length * 0.08 +
      (this._droneVoices ? 0.24 : 0) +
      this._activePlucks * 0.04 +
      this._activeGrains * 0.025
    );

    if (!this.ctx || !this.masterAnalyser) {
      m.levelL = Math.max(0, m.levelL - dt * 2.5);
      m.levelR = Math.max(0, m.levelR - dt * 2.5);
      m.peakDb = -96;
      m.rmsDb = -96;
      m.snrDb = 0;
      m.crestDb = 0;
      m.centroidHz = 0;
      return;
    }

    this.rawAnalyser.getFloatTimeDomainData(m.rawTime);
    this.masterAnalyser.getFloatTimeDomainData(m.masterTime);
    this.masterAnalyser.getByteFrequencyData(m.fft);
    this.analyserL.getByteFrequencyData(m.fftL);
    this.analyserR.getByteFrequencyData(m.fftR);
    this.analyserL.getFloatTimeDomainData(this._timeL);
    this.analyserR.getFloatTimeDomainData(this._timeR);

    let peak = 0;
    let sumSq = 0;
    for (let i = 0; i < m.masterTime.length; i++) {
      const v = m.masterTime[i];
      const av = Math.abs(v);
      if (av > peak) peak = av;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / m.masterTime.length);

    let sumSqL = 0;
    let sumSqR = 0;
    for (let i = 0; i < this._timeL.length; i++) {
      const l = this._timeL[i];
      const r = this._timeR[i];
      sumSqL += l * l;
      sumSqR += r * r;
    }
    const rmsL = Math.sqrt(sumSqL / this._timeL.length);
    const rmsR = Math.sqrt(sumSqR / this._timeR.length);

    // Responsive meter ballistics (fast rise, smooth decay)
    const tgtL = clamp01(rmsL * 3.1);
    const tgtR = clamp01(rmsR * 3.1);
    m.levelL = tgtL > m.levelL ? m.levelL + (tgtL - m.levelL) * 0.65 : m.levelL + (tgtL - m.levelL) * 0.16;
    m.levelR = tgtR > m.levelR ? m.levelR + (tgtR - m.levelR) * 0.65 : m.levelR + (tgtR - m.levelR) * 0.16;

    const peakDb = clamp(20 * Math.log10(Math.max(peak, 1e-5)), -96, 6);
    const rmsDb = clamp(20 * Math.log10(Math.max(rms, 1e-5)), -96, 6);
    m.peakDb = peakDb;
    m.rmsDb = rmsDb;
    m.crestDb = rmsDb <= -90 ? 0 : Math.max(0, peakDb - rmsDb);
    m.snrDb = rmsDb <= -90 ? 0 : clamp(rmsDb + 86, 0, 96);

    // 4-band spectral energies + spectral centroid
    const binHz = (this.ctx.sampleRate / 2) / m.fft.length;
    const bands = [[1, 6], [7, 20], [21, 64], [65, 220]];
    for (let b = 0; b < 4; b++) {
      const [lo, hi] = bands[b];
      let acc = 0;
      const count = hi - lo + 1;
      for (let i = lo; i <= hi; i++) acc += m.fft[i];
      const next = clamp01((acc / count) / 255);
      m.bandEnergies[b] = m.bandEnergies[b] + (next - m.bandEnergies[b]) * 0.35;
    }

    let magSum = 0;
    let weightedSum = 0;
    for (let i = 1; i < m.fft.length; i++) {
      const mag = m.fft[i];
      magSum += mag;
      weightedSum += mag * (i * binHz);
    }
    m.centroidHz = magSum > 10 ? weightedSum / magSum : 0;
  }

  _updateDataLog(dt) {
    this._logAccum += dt;
    if (this._logAccum < 0.24) return;
    this._logAccum = 0;

    const s = this.store.state;
    const m = this._metrics;
    const active = m.levelL > 0.015 || m.levelR > 0.015 || m.activeVoiceCount > 0;
    if (!this.ctx && !s.seqRunning && !s.radarRunning) return;
    if (this.ctx && !active && !s.seqRunning && !s.radarRunning) return;

    this._logSeq = (this._logSeq + 1) % 1000;
    const freq = m.centroidHz > 20 ? m.centroidHz : (110 + clamp01(s.topoX) * 680);
    const mod = Math.abs(finite(s.lfos?.[0]?.value, 0));
    const lvlPct = Math.round(clamp01(Math.max(m.levelL, m.levelR)) * 100);
    this.store.pushDataLog({
      idx: String(this._logSeq).padStart(3, '0'),
      freq: freq.toFixed(1),
      mod: mod.toFixed(2),
      lvl: `${lvlPct}%`,
    });
  }

  updateMetrics(dt) {
    const safeDt = clamp(finite(dt, 0.016), 0, 0.1);
    this._simTime += safeDt;

    this._updateLfos(safeDt);
    this._updateSequencer(safeDt);
    this._updateRadar(safeDt);

    if (this.ctx) {
      const now = this.ctx.currentTime;
      this._reapVoices();
      this._applyAudioParams(now);
      this._updateActiveVoiceParams(now);
      this._updateGranular(safeDt);
    }

    this._readAnalysers(safeDt);
    this._updateDataLog(safeDt);
  }

  getMetrics() {
    return this._metrics;
  }

  destroy() {
    this._clearStoreEvents();
    if (this._droneVoices) {
      for (const v of this._droneVoices) this._stopVoiceNow(v, 0.02);
      this._droneVoices = null;
    }
    for (const v of this._voices) {
      this._stopVoiceNow(v, 0.02);
    }
    this._voices.length = 0;
    if (this.chorusLfo) {
      try { this.chorusLfo.stop(); } catch {}
    }
    if (this.ctx) {
      try { this.ctx.close(); } catch {}
      this.ctx = null;
    }
    this._initialized = false;
    this._initPromise = null;
  }
}
