// Upbeat 122 BPM New Year Ballroom Nu-Disco Party Audio + Champagne Pop-Fizz, Balloon Bang, Guest Cheer, Butler Bonk & Midnight Fanfare!

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

const BASS_LOOP = [45, 45, 52, 48, 43, 43, 50, 47, 41, 41, 48, 45, 43, 47, 50, 52];

export class PartyAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.noiseBuf = null;
    this.muted = false;
    this.musicRunning = false;
    this.stepTimer = 0;
    this.stepIdx = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.85;

      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -10;
      comp.knee.value = 14;
      comp.ratio.value = 3.5;

      comp.connect(this.master);
      this.master.connect(this.ctx.destination);

      const len = Math.floor(this.ctx.sampleRate * 1.0);
      this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  vibrate(pattern) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch {}
  }

  startGroove() {
    this.ensureContext();
    this.musicRunning = true;
    this.stepTimer = 0;
  }

  stopGroove() {
    this.musicRunning = false;
  }

  // Lightweight upbeat 122 BPM Nu-Disco ballroom groove!
  tickMusic(dt, hyped = false) {
    if (!this.musicRunning || !this.ctx || this.muted) return;
    const stepDur = (60 / 122) * 0.5; // 8th-note groove!
    this.stepTimer -= dt;
    if (this.stepTimer > 0) return;
    this.stepTimer += stepDur;

    const t = this.ctx.currentTime + 0.01;
    const s = this.stepIdx % 16;
    this.stepIdx++;

    // Four-on-the-floor disco kick
    if (s % 2 === 0) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(132, t);
      o.frequency.exponentialRampToValueAtTime(44, t + 0.09);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.15);
    }

    // Crisp disco hi-hat on offbeats
    if (s % 2 === 1 && this.noiseBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7400;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(hyped ? 0.11 : 0.07, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      src.connect(hp);
      hp.connect(g);
      g.connect(this.master);
      src.start(t);
      src.stop(t + 0.05);
    }

    // Bouncy disco octave bass
    if (s % 2 === 0 || (hyped && s % 4 === 3)) {
      const note = BASS_LOOP[s] + (s % 4 === 2 ? 12 : 0);
      const o = this.ctx.createOscillator();
      const flt = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(midiToFreq(note), t);
      flt.type = 'lowpass';
      flt.frequency.value = 880;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.18);
    }

    // Sparkly brass/bell shimmer on downbeats when hyped!
    if (hyped && (s === 0 || s === 6 || s === 12)) {
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(midiToFreq(s === 0 ? 81 : s === 6 ? 84 : 88), t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g);
      g.connect(this.master);
      o.start(t);
      o.stop(t + 0.20);
    }
  }

  // 1. Juicy Champagne Cork POP + Golden Fizz Spray!
  playChampagnePop() {
    this.ensureContext();
    this.vibrate([12, 10]);
    const t = this.ctx.currentTime;

    // Hollow resonant bottle-neck POP!
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(240, t);
    o.frequency.exponentialRampToValueAtTime(760, t + 0.045);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.42, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + 0.085);

    // Effervescent fizz spray
    if (this.noiseBuf) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(4800, t + 0.02);
      hp.Q.value = 1.2;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.001, t + 0.02);
      ng.gain.linearRampToValueAtTime(0.20, t + 0.045);
      ng.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      src.connect(hp);
      hp.connect(ng);
      ng.connect(this.master);
      src.start(t + 0.02);
      src.stop(t + 0.28);
    }
  }

  // 2. Crisp Dash Whoosh + Party Whistle
  playDash() {
    this.ensureContext();
    this.vibrate(10);
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(320, t);
    o.frequency.exponentialRampToValueAtTime(860, t + 0.10);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.18, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + 0.14);
  }

  // 3. Joyful Party Guest Wake-Up Chime! ("WOOHOO!")
  playGuestWake(combo = 1) {
    this.ensureContext();
    this.vibrate([14, 14, 16]);
    const t = this.ctx.currentTime;
    const shift = Math.min(8, combo);
    [69 + shift, 73 + shift, 76 + shift, 81 + shift].forEach((m, i) => {
      const st = t + i * 0.038;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(midiToFreq(m), st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.18, st + 0.008);
      g.gain.exponentialRampToValueAtTime(0.001, st + 0.26);
      o.connect(g);
      g.connect(this.master);
      o.start(st);
      o.stop(st + 0.28);
    });
  }

  // 4. Comical Butler Ragdoll BONK + Silver Tray Clang!
  playButlerBonk() {
    this.ensureContext();
    this.vibrate([22, 18, 22]);
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(520, t);
    o.frequency.exponentialRampToValueAtTime(160, t + 0.18);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.28, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + 0.24);

    // Metallic cloche clang overtone
    [1420, 2180].forEach((f) => {
      const m = this.ctx.createOscillator();
      const mg = this.ctx.createGain();
      m.type = 'sine';
      m.frequency.setValueAtTime(f, t);
      mg.gain.setValueAtTime(0.12, t);
      mg.gain.exponentialRampToValueAtTime(0.0008, t + 0.34);
      m.connect(mg);
      mg.connect(this.master);
      m.start(t);
      m.stop(t + 0.36);
    });
  }

  // 5. Balloon / Gift / Crystal Prop Smash Pop
  playPropPop() {
    this.ensureContext();
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(540 + Math.random() * 240, t);
    o.frequency.exponentialRampToValueAtTime(140, t + 0.055);
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(0.22, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + 0.08);
  }

  // 6. Hurt / Shhh Bonk
  playPlayerHurt() {
    this.ensureContext();
    this.vibrate([32, 24, 32]);
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(220, t);
    o.frequency.linearRampToValueAtTime(110, t + 0.22);
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + 0.27);
  }

  // 7. Sparkler Power-Up Pickup!
  playPowerUp() {
    this.ensureContext();
    this.vibrate([12, 12, 20]);
    const t = this.ctx.currentTime;
    [72, 76, 79, 84, 88].forEach((m, i) => {
      const st = t + i * 0.045;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(midiToFreq(m), st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.16, st + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.32);
      o.connect(g);
      g.connect(this.master);
      o.start(st);
      o.stop(st + 0.35);
    });
  }

  // 8. GRAND HAPPY 2027 VICTORY FANFARE!!
  playHappy2027() {
    this.ensureContext();
    this.vibrate([24, 18, 24, 18, 40]);
    const t = this.ctx.currentTime;
    this.playChampagnePop();
    [60, 64, 67, 72, 76, 79, 84, 88].forEach((m, i) => {
      const st = t + 0.06 + i * 0.065;
      const o = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(midiToFreq(m), st);
      g.gain.setValueAtTime(0.001, st);
      g.gain.linearRampToValueAtTime(0.20, st + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, st + 0.72);
      o.connect(g);
      g.connect(this.master);
      o.start(st);
      o.stop(st + 0.76);
    });
  }
}
