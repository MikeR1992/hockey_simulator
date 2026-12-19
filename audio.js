// ============================================================================
// audio.js — Procedural Web Audio Hockey SFX Engine (Zero External Audio Files)
// ============================================================================
// Synthesizes realistic, non-intrusive ice skating, crisp stick passes, cushioned
// pass receptions, wrist shots & booming slapshots, padded goalie save thuds,
// metallic goalpost pings, heavy body checks, and an arena goal horn.

import { clamp } from './ai.js';

export class HockeyAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.enabled = true;
    this.volume = 0.75;

    this.whiteBuffer = null;
    this.pinkBuffer = null;

    // Continuous subtle skating bed
    this.skateSource = null;
    this.skateGain = null;
    this.skateBand = null;
    this.smoothSkateGain = 0;
    this.edgeScrapeCooldown = 0.25;
    this.prevAngles = new Map();

    this._installUnlockListeners();
  }

  _installUnlockListeners() {
    const unlock = () => {
      if (!this.enabled) return;
      this.ensureContext();
    };
    ['pointerdown', 'click', 'keydown', 'touchstart'].forEach(evt => {
      window.addEventListener(evt, unlock, { passive: true });
    });
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? this.volume : 0;

      // Gentle master compressor so overlapping hits + horn never clip
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 12;
      comp.ratio.value = 4;
      comp.attack.value = 0.004;
      comp.release.value = 0.16;

      this.masterGain.connect(comp);
      comp.connect(this.ctx.destination);

      this._buildNoiseBuffers();
      this._startSkatingBed();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.enabled) {
      this.ensureContext();
    }
    this._syncMasterGain();
  }

  setVolume(vol) {
    this.volume = clamp(Number(vol) || 0, 0, 1);
    this._syncMasterGain();
  }

  setCommentaryDucking(isSpeaking) {
    this.duckFactor = isSpeaking ? 0.58 : 1.0;
    this._syncMasterGain();
  }

  _syncMasterGain() {
    if (this.masterGain && this.ctx) {
      const target = this.enabled ? this.volume * (this.duckFactor ?? 1.0) : 0;
      this.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.06);
    }
  }

  _buildNoiseBuffers() {
    const sr = this.ctx.sampleRate;
    const len = sr * 2;

    this.whiteBuffer = this.ctx.createBuffer(1, len, sr);
    const wData = this.whiteBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wData[i] = Math.random() * 2 - 1;
    }

    // Paul Kellet pink-noise filter for warm, natural ice & crowd texture
    this.pinkBuffer = this.ctx.createBuffer(1, len, sr);
    const pData = this.pinkBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }
  }

  _startSkatingBed() {
    if (!this.ctx || !this.pinkBuffer || this.skateSource) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.pinkBuffer;
    src.loop = true;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1150;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2350;
    bp.Q.value = 0.85;

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 4400;

    const gain = this.ctx.createGain();
    gain.gain.value = 0;

    src.connect(hp);
    hp.connect(bp);
    bp.connect(lp);
    lp.connect(gain);
    gain.connect(this.masterGain);

    src.start();
    this.skateSource = src;
    this.skateBand = bp;
    this.skateGain = gain;
  }

  _playNoiseBurst({ duration = 0.06, filterType = 'bandpass', freq = 1200, freqEnd = null, q = 1.2, gain = 0.15, attack = 0.002, pink = false, delay = 0 }) {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || ctx.state !== 'running') return;
    const t0 = ctx.currentTime + delay;

    const src = ctx.createBufferSource();
    src.buffer = pink ? this.pinkBuffer : this.whiteBuffer;
    const maxOffset = Math.max(0.01, src.buffer.duration - duration - 0.05);
    const offset = Math.random() * maxOffset;

    const filt = ctx.createBiquadFilter();
    filt.type = filterType;
    filt.frequency.setValueAtTime(freq, t0);
    if (freqEnd) {
      filt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), t0 + duration);
    }
    filt.Q.value = q;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filt);
    filt.connect(g);
    g.connect(this.masterGain);

    src.start(t0, offset, duration + 0.02);
    src.stop(t0 + duration + 0.03);
  }

  _playToneDrop({ type = 'sine', fStart = 150, fEnd = 45, duration = 0.09, gain = 0.25, attack = 0.002, delay = 0 }) {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || ctx.state !== 'running') return;
    const t0 = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(fStart, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, fEnd), t0 + duration);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(g);
    g.connect(this.masterGain);

    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  // --------------------------------------------------------------------------
  // 1. Subtle Ambient Ice Glide + Soft Edge-Carve Accents (Non-Obnoxious!)
  // --------------------------------------------------------------------------
  updateSkating(state, dt) {
    if (!this.ctx || !this.skateGain) return;
    if (!this.enabled || state.paused || state.phase !== 'play' || this.ctx.state !== 'running') {
      this.smoothSkateGain = clamp(this.smoothSkateGain - dt * 0.12, 0, 1);
      this.skateGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
      return;
    }

    let totalSpeed = 0;
    let maxCutIntensity = 0;

    for (const p of state.players) {
      if (p.isGoalie || p.knockdownTimer > 0) continue;
      const spd = Math.hypot(p.vx, p.vy);
      totalSpeed += spd;

      const prevAng = this.prevAngles.get(p.id) ?? p.facing;
      let dAng = Math.abs(p.facing - prevAng);
      if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
      this.prevAngles.set(p.id, p.facing);

      const angRate = dt > 1e-4 ? dAng / dt : 0;
      if (spd > 24 && angRate > 1.8) {
        maxCutIntensity = Math.max(maxCutIntensity, clamp((spd / 40) * (angRate / 6), 0, 1));
      }
    }

    // Keep continuous ice glide very soft & airy (~0.004 to 0.017 gain)
    const avgNorm = clamp(totalSpeed / (6 * 36), 0, 1);
    const targetBed = 0.0035 + avgNorm * 0.0135;
    this.skateGain.gain.setTargetAtTime(targetBed, this.ctx.currentTime, 0.08);
    if (this.skateBand) {
      this.skateBand.frequency.setTargetAtTime(2050 + avgNorm * 650, this.ctx.currentTime, 0.10);
    }

    // Occasional soft ice-edge carve whisper on sharp high-speed turns
    this.edgeScrapeCooldown -= dt;
    if (maxCutIntensity > 0.38 && this.edgeScrapeCooldown <= 0) {
      this.edgeScrapeCooldown = 0.34 + Math.random() * 0.35;
      this._playNoiseBurst({
        duration: 0.085,
        filterType: 'bandpass',
        freq: 2950,
        freqEnd: 1850,
        q: 2.1,
        gain: 0.018 + maxCutIntensity * 0.018,
        attack: 0.012,
        pink: true
      });
    }
  }

  // --------------------------------------------------------------------------
  // 2. Stick Noises: Pass, Receive Pass, Wrist Shot & Slapshot
  // --------------------------------------------------------------------------
  pass(speed = 80) {
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
    const pwr = clamp(speed / 95, 0.5, 1.65);
    // Crisp stick-blade snap on rubber (louder & punchier on charged bullet passes!)
    this._playToneDrop({ type: 'triangle', fStart: speed > 118 ? 265 : 220, fEnd: 78, duration: 0.042, gain: 0.15 * pwr });
    this._playNoiseBurst({ duration: 0.036, filterType: 'bandpass', freq: speed > 118 ? 1750 : 1450, freqEnd: 820, q: 1.8, gain: 0.13 * pwr });
    if (speed > 118) {
      // Extra hard carbon-shaft whip crack for charged passes!
      this._playToneDrop({ type: 'sine', fStart: 155, fEnd: 48, duration: 0.055, gain: 0.12 * pwr });
    }
  }

  passReceive(speed = 70) {
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
    const pwr = clamp(speed / 90, 0.45, 1.1);
    // Soft cushioned tape-to-tape reception ("thwip-tap")
    this._playToneDrop({ type: 'sine', fStart: 155, fEnd: 58, duration: 0.042, gain: 0.14 * pwr });
    this._playNoiseBurst({ duration: 0.026, filterType: 'lowpass', freq: 1350, freqEnd: 650, q: 0.9, gain: 0.085 * pwr, pink: true });
  }

  shot(speed = 100, isSlapshot = false) {
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
    if (isSlapshot) {
      // Heavy booming slapshot: ice slap + composite shaft flex crack!
      this._playToneDrop({ type: 'sine', fStart: 150, fEnd: 42, duration: 0.085, gain: 0.34 });
      this._playToneDrop({ type: 'triangle', fStart: 340, fEnd: 92, duration: 0.045, gain: 0.24 });
      this._playNoiseBurst({ duration: 0.055, filterType: 'bandpass', freq: 1850, freqEnd: 780, q: 1.3, gain: 0.30 });
      this._playNoiseBurst({ duration: 0.028, filterType: 'highpass', freq: 2600, q: 0.7, gain: 0.15 });
    } else {
      // Whippy wrist/snap shot
      const pwr = clamp(speed / 108, 0.65, 1.15);
      this._playToneDrop({ type: 'triangle', fStart: 255, fEnd: 74, duration: 0.052, gain: 0.21 * pwr });
      this._playNoiseBurst({ duration: 0.040, filterType: 'bandpass', freq: 1750, freqEnd: 880, q: 1.5, gain: 0.19 * pwr });
    }
  }

  stickTap() {
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
    this._playToneDrop({ type: 'triangle', fStart: 420, fEnd: 165, duration: 0.024, gain: 0.09 });
    this._playNoiseBurst({ duration: 0.018, filterType: 'bandpass', freq: 2100, q: 2.4, gain: 0.08 });
  }

  // --------------------------------------------------------------------------
  // 3. Goalie Save Thuds (Leg Pad Thud, Leather Glove Pop-Thud, Blocker Thud)
  // --------------------------------------------------------------------------
  save(saveType = 'butterfly', puckSpeed = 85, isSlapshot = false) {
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
    const pwr = clamp(puckSpeed / 105, 0.55, 1.25) * (isSlapshot ? 1.15 : 1.0);

    // Core deep foam/leather pad THUD common to all goalie saves
    this._playToneDrop({ type: 'sine', fStart: 132, fEnd: 38, duration: 0.125, gain: 0.34 * pwr });
    this._playToneDrop({ type: 'triangle', fStart: 96, fEnd: 34, duration: 0.095, gain: 0.20 * pwr });

    if (saveType === 'glove' || saveType === 'windmill') {
      // Crisp leather catching-pocket pop + thud
      this._playNoiseBurst({ duration: 0.042, filterType: 'bandpass', freq: 1020, freqEnd: 540, q: 2.3, gain: 0.20 * pwr });
    } else if (saveType === 'chest') {
      // Deep muffled foam chest-protector body absorb whump
      this._playToneDrop({ type: 'sine', fStart: 104, fEnd: 32, duration: 0.14, gain: 0.26 * pwr });
      this._playNoiseBurst({ duration: 0.052, filterType: 'lowpass', freq: 440, freqEnd: 170, q: 0.85, gain: 0.18 * pwr, pink: true });
    } else if (saveType === 'blocker') {
      // Dense blocker board knock
      this._playNoiseBurst({ duration: 0.045, filterType: 'bandpass', freq: 680, freqEnd: 380, q: 1.6, gain: 0.19 * pwr, pink: true });
    } else {
      // Heavy muffled leg-pad leather slap + ice slide thud
      this._playNoiseBurst({ duration: 0.055, filterType: 'lowpass', freq: 620, freqEnd: 240, q: 0.9, gain: 0.22 * pwr, pink: true });
    }
  }

  // --------------------------------------------------------------------------
  // 4. Metallic Goalpost / Crossbar "PING!"
  // --------------------------------------------------------------------------
  postHit(puckSpeed = 90) {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || ctx.state !== 'running') return;
    const pwr = clamp(puckSpeed / 95, 0.35, 1.2);
    const t0 = ctx.currentTime;

    // Sharp steel strike transient
    this._playNoiseBurst({ duration: 0.016, filterType: 'bandpass', freq: 2900, q: 2.0, gain: 0.20 * pwr });

    // Inharmonic hollow steel pipe partials -> unmistakable hockey goalpost "PING!"
    const partials = [
      { f: 1420, dur: 0.52, g: 0.16 },
      { f: 2165, dur: 0.44, g: 0.14 },
      { f: 2940, dur: 0.34, g: 0.09 },
      { f: 3810, dur: 0.24, g: 0.06 }
    ];
    for (const pt of partials) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pt.f * (0.992 + Math.random() * 0.016), t0);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(pt.g * pwr, t0 + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + pt.dur);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t0);
      osc.stop(t0 + pt.dur + 0.02);
    }
  }

  // --------------------------------------------------------------------------
  // 5. Body Checks (Heavy Pad Thump + Optional Board/Plexiglass Rattle)
  // --------------------------------------------------------------------------
  bodyCheck(closingSpeed = 42, nearBoards = false) {
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
    const pwr = clamp(closingSpeed / 46, 0.75, 1.25);

    // Heavy low-end shoulder collision thump
    this._playToneDrop({ type: 'sine', fStart: 112, fEnd: 31, duration: 0.18, gain: 0.38 * pwr });
    this._playToneDrop({ type: 'triangle', fStart: 84, fEnd: 28, duration: 0.14, gain: 0.24 * pwr });
    // Equipment / jersey crunch
    this._playNoiseBurst({ duration: 0.11, filterType: 'bandpass', freq: 440, freqEnd: 210, q: 1.1, gain: 0.24 * pwr, attack: 0.004, pink: true });

    if (nearBoards) {
      // Dasher board boom + tempered plexiglass rattle!
      this._playToneDrop({ type: 'sine', fStart: 92, fEnd: 38, duration: 0.22, gain: 0.28 * pwr, delay: 0.025 });
      this._playNoiseBurst({ duration: 0.20, filterType: 'bandpass', freq: 1180, freqEnd: 520, q: 2.2, gain: 0.16 * pwr, attack: 0.01, delay: 0.025 });
    }
  }

  bump() {
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
    this._playToneDrop({ type: 'sine', fStart: 95, fEnd: 40, duration: 0.075, gain: 0.13 });
  }

  // --------------------------------------------------------------------------
  // 6. Arena Goal Horn (Two-Blast Kahlenberg Brass Air-Horn + Crowd Roar)
  // --------------------------------------------------------------------------
  goalHorn() {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Classic deep arena air-horn chord (D2 sub + D3 + F#3 + A3 with natural detune)
    const hornFreqs = [73.42, 146.83, 147.6, 185.00, 220.00, 221.1];
    const blasts = [
      { start: 0.0, dur: 0.88 },
      { start: 1.04, dur: 1.25 }
    ];

    for (const blast of blasts) {
      const bStart = now + blast.start;
      const bEnd = bStart + blast.dur;

      const hornFilter = ctx.createBiquadFilter();
      hornFilter.type = 'lowpass';
      hornFilter.frequency.setValueAtTime(980, bStart);
      hornFilter.Q.value = 1.4;

      const hornGain = ctx.createGain();
      hornGain.gain.setValueAtTime(0.0001, bStart);
      hornGain.gain.linearRampToValueAtTime(0.24, bStart + 0.045);
      hornGain.gain.setValueAtTime(0.24, bEnd - 0.12);
      hornGain.gain.exponentialRampToValueAtTime(0.0001, bEnd);

      hornFilter.connect(hornGain);
      hornGain.connect(this.masterGain);

      for (const freq of hornFreqs) {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, bStart);
        const oscGain = ctx.createGain();
        oscGain.gain.value = freq < 100 ? 0.26 : 0.17;
        osc.connect(oscGain);
        oscGain.connect(hornFilter);
        osc.start(bStart);
        osc.stop(bEnd + 0.03);
      }
    }

    // Warm filtered stadium crowd roar swelling behind the horn
    this._playNoiseBurst({
      duration: 2.5,
      filterType: 'bandpass',
      freq: 780,
      freqEnd: 560,
      q: 0.75,
      gain: 0.14,
      attack: 0.22,
      pink: true
    });
  }

  // --------------------------------------------------------------------------
  // 7. Referee Pea Whistle (Penalty Calls & Stoppages)
  // --------------------------------------------------------------------------
  whistle() {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const dur = 0.42;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.13, now + 0.02);
    master.gain.setValueAtTime(0.12, now + dur - 0.08);
    master.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    master.connect(this.masterGain);

    // Classic Fox-40 / pea whistle dual-cavity frequencies + 28 Hz pea trill
    const lfo = ctx.createOscillator();
    lfo.frequency.setValueAtTime(28, now);
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain);

    for (const baseFreq of [3720, 4040]) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      lfoGain.connect(osc.frequency);
      osc.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }
    lfo.start(now);
    lfo.stop(now + dur + 0.02);
  }

  // --------------------------------------------------------------------------
  // 8. Wizard Referee Lightning Bolt Strike (Crackling Arc + Thunderclap!)
  // --------------------------------------------------------------------------
  lightningStrike() {
    const ctx = this.ctx;
    if (!ctx || !this.enabled || ctx.state !== 'running') return;

    // 1. Sharp high-voltage electric snap & crackle
    this._playNoiseBurst({
      duration: 0.22,
      filterType: 'highpass',
      freq: 2400,
      freqEnd: 900,
      q: 1.8,
      gain: 0.28,
      attack: 0.001,
      pink: false
    });
    this._playToneDrop({
      type: 'sawtooth',
      fStart: 1450,
      fEnd: 95,
      duration: 0.24,
      gain: 0.18,
      attack: 0.001
    });

    // 2. Deep booming thunder rumble echoing through the rafters
    this._playNoiseBurst({
      duration: 1.25,
      filterType: 'lowpass',
      freq: 360,
      freqEnd: 75,
      q: 0.9,
      gain: 0.30,
      attack: 0.03,
      pink: true,
      delay: 0.04
    });
    this._playToneDrop({
      type: 'triangle',
      fStart: 92,
      fEnd: 32,
      duration: 0.75,
      gain: 0.24,
      attack: 0.015,
      delay: 0.03
    });
  }

  // --------------------------------------------------------------------------
  // 9. Big Ben Superfan Glass Pounding & Tempered Plexiglass Shatter Crash!
  // --------------------------------------------------------------------------
  glassBang(intensity = 1.0) {
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
    const pwr = clamp(intensity, 0.65, 1.45);
    // Heavy fist-on-plexiglass bass thump + hollow acrylic panel flex rattle
    this._playToneDrop({ type: 'sine', fStart: 132, fEnd: 36, duration: 0.22, gain: 0.34 * pwr, attack: 0.003 });
    this._playToneDrop({ type: 'triangle', fStart: 96, fEnd: 30, duration: 0.18, gain: 0.22 * pwr, attack: 0.004 });
    this._playNoiseBurst({
      duration: 0.19,
      filterType: 'bandpass',
      freq: 1050,
      freqEnd: 460,
      q: 2.4,
      gain: 0.18 * pwr,
      attack: 0.005,
      delay: 0.01
    });
  }

  glassShatterCrash() {
    if (!this.ctx || !this.enabled || this.ctx.state !== 'running') return;
    // 1. Explosive tempered glass panel blowout + sharp high-frequency crack
    this._playNoiseBurst({
      duration: 0.28,
      filterType: 'highpass',
      freq: 2200,
      freqEnd: 1100,
      q: 1.6,
      gain: 0.34,
      attack: 0.001,
      pink: false
    });
    this._playNoiseBurst({
      duration: 0.42,
      filterType: 'bandpass',
      freq: 3400,
      freqEnd: 1450,
      q: 2.2,
      gain: 0.26,
      attack: 0.003,
      delay: 0.02
    });
    // 2. Cascading crystalline glass shards skittering across the ice
    for (let i = 0; i < 6; i++) {
      const d = 0.06 + i * 0.065;
      const f = 2600 + ((i * 673) % 2100);
      this._playToneDrop({
        type: 'sine',
        fStart: f,
        fEnd: f * 0.72,
        duration: 0.11,
        gain: 0.08 * (1 - i * 0.11),
        attack: 0.002,
        delay: d
      });
    }
    // 3. Seismic giant belly-flop onto the ice (~0.36s after glass gives way!)
    this._playToneDrop({ type: 'sine', fStart: 118, fEnd: 24, duration: 0.48, gain: 0.46, attack: 0.006, delay: 0.32 });
    this._playNoiseBurst({
      duration: 0.38,
      filterType: 'lowpass',
      freq: 380,
      freqEnd: 85,
      q: 1.0,
      gain: 0.34,
      attack: 0.01,
      pink: true,
      delay: 0.32
    });
  }
}
