/*
 * All the sound of the game but its songs (songs.js), made in code: nothing sounds all the time. There is no hum, no
 * wind and no hiss (the owner finds them disturbing): single notes, bells, drops of water, and silence.
 *
 * Everything is tuned to one do, the lotus's, which is the songs' own G (393.1 Hz: they are a hair above concert
 * pitch), so that whatever sounds is of the scale the songs are in. The world's slow time is the lotus's heartbeat
 * (1.15 s). One idea carries the game's own notes: until the ending they never sound their third. Remembering yourself
 * brings do and sol, and holds them while you hold; the third (mi) comes only with attention going two ways at once.
 * Forgetting takes the notes away one by one, and the song's melody with them.
 *
 * tools/listen.mjs renders any of it to a file and measures it (levels, peaks, spectrum).
 */
import { Songs } from './songs.js';

const DO = 392 * Math.pow(2, 5 / 1200);
export const BEAT = 1.15;
/** The whole's loudness, and the bells' and notes' beside the songs (measured by tools/listen.mjs). */
const LEVEL = 1, OWN = 0.85;
/** A note as steps of a semitone from the lotus's do. */
export const hz = (semi) => DO * Math.pow(2, semi / 12);

/*
 * The places' own notes, above their songs: short phrases, a note at a time, [semitones from do, beats until the next one].
 * They fall on the song's steps and keep to its chords (songs.js, grid), but for those marked `own`.
 * wet: how much of the long reverb the place has. voice: its partials, [ratio, loudness, how long it rings].
 */
const STRING = [[1, 1, 1], [2, 0.3, 0.62], [3, 0.12, 0.42], [4.01, 0.05, 0.28]];
const WOOD = [[1, 1, 0.5], [2, 0.24, 0.38], [3.93, 0.2, 0.16], [9.2, 0.02, 0.03]];
const GLASS = [[1, 1, 1.1], [2.76, 0.1, 0.5], [5.4, 0.025, 0.2]];
const PLACES = {
  // open, and a little questioning: do re fa sol la, without its mi
  plain: { wet: 0.55, gap: [4.5, 8], voice: STRING, low: [-12, -17], phrases: [
    [[0, 1], [2, 1], [-5, 2]],
    [[7, 1.5], [5, 0.5], [2, 2]],
    [[-5, 1], [0, 1], [5, 1], [2, 2]],
    [[12, 2], [7, 2]],
    [[-3, 1], [0, 1], [-5, 2]],
    [[2, 1], [5, 0.5], [7, 1.5], [0, 3]],
    [[9, 1], [7, 1], [5, 1], [0, 2]],
  ] },
  // the body: low, wooden, walking (loud: its notes lie where a phone's speaker is weak)
  forest: { wet: 0.42, loud: 1.4, gap: [3.5, 6.5], voice: WOOD, low: [-19, -12], phrases: [
    [[-7, 1], [0, 1], [2, 2]],
    [[5, 0.5], [2, 0.5], [0, 1], [-7, 2]],
    [[-5, 1.5], [-7, 0.5], [0, 2]],
    [[7, 1], [5, 1], [0, 0.5], [-5, 2]],
    [[-7, 0.5], [-7, 1], [-5, 0.5], [0, 2]],
  ] },
  // the masks: a half step that never rests (si and do, whatever the chord)
  tower: { wet: 0.8, gap: [5, 9], voice: GLASS, own: true, low: [-12], phrases: [
    [[0, 1.5], [-1, 0.5], [0, 3]],
    [[12, 1], [11, 1], [12, 2]],
    [[12, 1], [11, 1], [7, 1], [-1, 1], [0, 3]],
    [[-1, 2], [0, 1], [-1, 2]],
  ] },
  // the same hall when the masks have fallen: only do and sol are left
  clear: { wet: 0.8, gap: [4, 7], voice: STRING, low: [-12], phrases: [[[0, 2], [7, 2]], [[12, 2], [7, 1], [0, 2]], [[-5, 1], [0, 3]]] },
  // the lotus has no phrases of its own: it plays the notes you have lit, on its heart's beat (see pulse)
  lotus: { wet: 0.75, gap: [4, 7], voice: STRING, low: [-12, -5], phrases: [] },
  // everything is given back: the whole scale, and its third
  ending: { wet: 0.6, gap: [2.5, 5], voice: STRING, low: [-12, -5], phrases: [
    [[0, 1], [4, 1], [7, 2]],
    [[12, 2], [11, 1], [7, 2]],
    [[9, 1], [7, 1], [4, 1], [2, 3]],
    [[5, 1], [4, 1], [0, 3]],
    [[7, 1], [9, 1], [12, 1], [16, 3]],
  ] },
  // only its bells: the thread scene, and the star
  bells: { wet: 0.8, gap: [9, 9], voice: STRING, low: [], phrases: [] },
};

/** The game's answers, as bells: [semitones from do, loudness, how long, seconds later]. */
const CUES = {
  seen: [[7, 0.035, 2.5]],
  // the six stones climb, one step each
  stone0: [[-5, 0.09, 5], [2, 0.05, 5, 0.16]],
  stone1: [[0, 0.09, 5], [7, 0.05, 5, 0.16]],
  stone2: [[2, 0.09, 5], [9, 0.05, 5, 0.16]],
  stone3: [[5, 0.09, 5], [12, 0.05, 5, 0.16]],
  stone4: [[7, 0.09, 5], [14, 0.05, 5, 0.16]],
  stone5: [[12, 0.1, 6], [7, 0.06, 6, 0.16], [0, 0.07, 7, 0.32]],
  stoneMore: [[9, 0.07, 5], [14, 0.04, 5, 0.16]],
  twoWays: [[4, 0.05, 5], [11, 0.02, 4, 0.12]],
  waken: [[0, 0.12, 6], [7, 0.09, 6, 0.25], [12, 0.07, 7, 0.5]],
  doors: [[-12, 0.11, 8], [-5, 0.09, 8, 0.45], [0, 0.09, 8, 0.9], [7, 0.06, 8, 1.35]],
  gate0: [[-7, 0.08, 4.5], [0, 0.04, 4, 0.14]],
  gate1: [[-5, 0.08, 4.5], [2, 0.04, 4, 0.14]],
  gate2: [[0, 0.08, 4.5], [7, 0.04, 4, 0.14]],
  gate3: [[5, 0.09, 6], [12, 0.05, 6, 0.14], [0, 0.05, 6, 0.28]],
  tree: [[-19, 0.12, 9], [-7, 0.12, 9, 0.25], [0, 0.1, 9, 0.6], [7, 0.07, 9, 0.95], [12, 0.05, 9, 1.4]],
  seed: [[12, 0.06, 4], [19, 0.02, 3, 0.1]],
  gone: [[-12, 0.07, 5], [-5, 0.04, 5, 0.1]], // carried from place to place
  aim: [[-1, 0.03, 2]],
  // each mask that falls lets go of a note, down the scale to do
  mask0: [[12, 0.08, 5]],
  mask1: [[11, 0.08, 5]],
  mask2: [[9, 0.08, 5]],
  mask3: [[7, 0.08, 5]],
  mask4: [[5, 0.08, 5]],
  mask5: [[2, 0.08, 6]],
  mask6: [[0, 0.09, 6]],
  masks: [[-12, 0.12, 9, 0.3], [-5, 0.1, 9, 0.8], [0, 0.08, 9, 1.3]],
  through: [[0, 0.09, 9], [7, 0.05, 9, 0.3]],
  white: [[12, 0.09, 10], [7, 0.06, 10, 0.1]],
  thread: [[19, 0.035, 8], [12, 0.07, 10, 0.05], [7, 0.05, 10, 0.4]],
  asleep: [[-5, 0.06, 2.5], [-12, 0.07, 3.5, 0.5]],
  awake: [[0, 0.06, 4], [7, 0.06, 5, 0.12], [12, 0.045, 5, 0.26]],
  silence: [[-15, 0.07, 6]],
  shock: [[0, 0.09, 8], [7, 0.08, 8, 0.12], [4, 0.05, 8, 0.3]],
  octave: [[0, 0.08, 1.8], [2, 0.08, 1.8, 0.16], [4, 0.08, 1.8, 0.32], [5, 0.08, 1.8, 0.48], [7, 0.08, 1.8, 0.64], [9, 0.08, 1.8, 0.8], [11, 0.08, 1.8, 0.96], [12, 0.12, 10, 1.12], [-12, 0.1, 10, 1.12], [7, 0.06, 10, 1.3], [4, 0.06, 10, 1.45]],
  fused: [[-12, 0.12, 12], [-5, 0.05, 10, 0.2]],
  rays: [[0, 0.08, 12], [7, 0.07, 12, 0.15], [12, 0.06, 12, 0.3]],
  star: [[-12, 0.12, 14], [0, 0.09, 14, 0.06], [4, 0.07, 14, 0.12], [7, 0.07, 14, 0.18], [12, 0.06, 14, 0.24], [16, 0.03, 12, 0.36]],
};

/** Partials of a tuned bell: [ratio, loudness, how long]. Its third is left out, so it is at home in any chord. */
const BELL = [[0.5, 0.2, 1.15], [1, 1, 1], [1.5, 0.08, 0.6], [2, 0.36, 0.7], [3.01, 0.11, 0.42], [4.1, 0.05, 0.25], [5.43, 0.025, 0.1]];

export class Sound {
  constructor() {
    this.ctx = null;
    this.songs = new Songs();
    // dice of its own: the game's are counted on by the test pictures
    let s = 20261224;
    this.dice = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  }

  /** ctx: only for rendering to a file (an OfflineAudioContext). */
  start(ctx = null) {
    if (this.ctx) return;
    try {
      ctx = this.ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return; // (a browser without it: the game is played in silence)
    }
    const gain = (v, to) => {
      const g = ctx.createGain();
      g.gain.value = v;
      if (to) g.connect(to);
      return g;
    };
    // a ceiling, so that ten bells at once are never harsh: it takes hold only above the ordinary level
    const limit = ctx.createDynamicsCompressor();
    limit.threshold.value = -10;
    limit.knee.value = 8;
    limit.ratio.value = 12;
    limit.attack.value = 0.004;
    limit.release.value = 0.28;
    // the player's own loudness (the menu), after everything else
    this.out = gain(this.loud ?? 1, ctx.destination);
    limit.connect(this.out);
    this.master = gain(0, limit);
    this.master.gain.linearRampToValueAtTime(LEVEL, ctx.currentTime + 2);
    // sleep closes the ears
    this.muffle = ctx.createBiquadFilter();
    this.muffle.type = 'lowpass';
    this.muffle.frequency.value = 16000;
    this.muffle.Q.value = 0.3;
    this.muffle.connect(this.master);
    this.bus = gain(OWN, this.muffle);
    this.songs.start(ctx, this.muffle);
    // a long hall, built here: for a file at once; in play a moment after the press, in small pieces while the title
    // fades (all at once it held the picture still, on a slow phone for a fifth of a second)
    const hall = ctx.createConvolver();
    if (ctx.startRendering) {
      const work = this._hall(this.dice);
      let r;
      do r = work.next();
      while (!r.done);
      hall.buffer = r.value;
    } else {
      let s = 7919;
      const work = this._hall(() => ((s = (s * 16807) % 2147483647) - 1) / 2147483646);
      const step = () => {
        const from = performance.now();
        let r;
        do r = work.next();
        while (!r.done && performance.now() - from < 4);
        if (r.done) hall.buffer = r.value;
        else setTimeout(step, 12);
      };
      setTimeout(step, 120);
    }
    this.wet = gain(0.55, this.muffle);
    hall.connect(this.wet);
    this.send = gain(OWN, hall);
    this.music = { at: ctx.currentTime + 3.5, queue: [], last: -1, place: 'plain' };
    this.beatN = 0;
  }

  /** Nothing can be heard now (not yet allowed, or a call has it): what is asked for then would all sound at once later. */
  get mute() {
    return !this.ctx || (this.ctx.state !== 'running' && !this.ctx.startRendering); // (startRendering: a file, listen.mjs)
  }

  /** The hall's answer to a click: noise that dies away and darkens. (As an answer it is not heard as noise.) */
  *_hall(dice) {
    const ctx = this.ctx, sr = ctx.sampleRate;
    const sec = matchMedia('(pointer: coarse)').matches ? 2.6 : 4.2; // (a shorter one for phones: it costs less)
    const b = ctx.createBuffer(2, Math.floor(sr * sec), sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      let y = 0, y2 = 0;
      const pre = Math.floor(sr * (0.018 + c * 0.004));
      for (let i = pre; i < d.length; i++) {
        const t = (i - pre) / sr;
        const f = 900 + 3600 * Math.exp(-t * 2.2); // it darkens as it goes
        const k = 1 - Math.exp((-2 * Math.PI * f) / sr);
        y += (dice() * 2 - 1 - y) * k;
        y2 += (y - y2) * k;
        d[i] = y2 * Math.exp((-t * 6.2) / sec) * Math.min(1, t / 0.03) * Math.min(1, Math.max(0, sec - 0.03 - t) / 0.2);
        if (i % 4000 === 0) yield;
      }
    }
    return b;
  }

  /** One partial: a sine that rises quickly and rings away. */
  _ring(to, f, amp, t, attack, ring) {
    const ctx = this.ctx;
    const o = ctx.createOscillator();
    o.frequency.value = f;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(amp, t + attack);
    g.gain.exponentialRampToValueAtTime(1e-4 * Math.max(amp, 0.01), t + attack + ring);
    o.connect(g);
    g.connect(to);
    o.start(t);
    o.stop(t + attack + ring + 0.05);
  }

  /** Where a sound comes out: `send` of it goes to the hall, `pan` -1..1. */
  _out(send = 1, pan = 0) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      p.connect(this.bus);
    } else g.connect(this.bus);
    if (send > 0) {
      const s = ctx.createGain();
      s.gain.value = send;
      g.connect(s);
      s.connect(this.send);
    }
    return g;
  }

  /** A bell. decay: about how many seconds it is heard; delay: seconds from now. */
  bell(freq = DO, amp = 0.1, decay = 4, delay = 0) {
    if (this.mute) return;
    const t = this.ctx.currentTime + delay;
    const out = this._out(1);
    // high bells keep their upper partials low: on a phone's speaker those are the harsh ones
    const soft = Math.min(1, 520 / freq);
    for (const [m, a, d] of BELL) {
      const f = freq * m;
      if (f < 50) continue;
      const k = amp * a * (m > 1 ? soft : 1);
      const ring = decay * 1.6 * d;
      if (m === 1 || m === 2) {
        // two bodies a hair apart: it shimmers slowly, as cast metal does
        this._ring(out, f, k * 0.62, t, 0.009, ring);
        this._ring(out, f + 0.45 * m, k * 0.38, t, 0.012, ring * 0.9);
      } else this._ring(out, f, k, t, 0.007, ring);
    }
  }

  /** A held breath: everything still ringing sinks away for `sec` seconds, and what comes after is heard whole. */
  hush(sec) {
    if (this.mute) return;
    const g = this.master.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0.06, t + Math.min(0.9, sec * 0.5));
    g.setValueAtTime(0.06, t + sec - 0.05);
    g.linearRampToValueAtTime(LEVEL, t + sec);
  }

  /** One of the game's answers, by name (CUES). The song makes room for the great ones. */
  cue(name, loud = 1) {
    const sum = CUES[name].reduce((a, c) => a + c[1], 0) * loud;
    if (sum > 0.07 && !this.mute) this.songs.dip(Math.min(0.5, 0.15 + 1.3 * sum));
    for (const [semi, amp, decay, delay = 0] of CUES[name]) this.bell(hz(semi), amp * loud, decay, delay);
  }

  /** A single note of the music, plucked. when: the sound's own time for it (now, if that is past). */
  note(semi, amp, voice = STRING, when = 0) {
    if (this.mute) return;
    const t = Math.max(this.ctx.currentTime, when);
    const f = hz(semi);
    const out = this._out(0.9, (this.dice() - 0.5) * 0.5);
    const ring = 5.5 * Math.pow(DO / f, 0.35);
    for (const [m, a, d] of voice) this._ring(out, f * m, amp * a, t, 0.014, ring * d);
    this._ring(out, f * 1.0011, amp * 0.4, t, 0.02, ring);
  }

  /** A low note that breathes in and out once, under a phrase. */
  _under(semi, amp) {
    const ctx = this.ctx, t = ctx.currentTime;
    const out = this._out(0.7);
    for (const [m, a] of [[1, 1], [2, 0.45], [3, 0.16]]) {
      const o = ctx.createOscillator();
      o.frequency.value = hz(semi) * m;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.setTargetAtTime(amp * a, t, 0.45);
      g.gain.setTargetAtTime(0, t + 1.5, 0.75);
      o.connect(g);
      g.connect(out);
      o.start(t);
      o.stop(t + 7);
    }
  }

  /**
   * A footstep: what is under the foot ('water', 'stone', 'earth'), how hard (0..1), left or right (-1, 1).
   * On water each is a drop, stone knocks softly, earth only gives.
   */
  step(on = 'water', hard = 0.5, side = 1) {
    if (this.mute) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const r = this.dice();
    const glide = (out, f0, f1, amp, sec, delay = 0) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t0 = t + delay;
      o.frequency.setValueAtTime(f0, t0);
      o.frequency.exponentialRampToValueAtTime(f1, t0 + sec * 0.7);
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(amp, t0 + 0.006);
      g.gain.exponentialRampToValueAtTime(1e-4, t0 + sec);
      o.connect(g);
      g.connect(out);
      o.start(t0);
      o.stop(t0 + sec + 0.02);
    };
    const k = 0.5 + 0.8 * hard;
    if (on === 'water') {
      const out = this._out(0.35, side * 0.16);
      const f = 400 * (1 + (r - 0.5) * 0.3) * (side > 0 ? 1.06 : 0.97);
      glide(out, f, f * 1.9, 0.024 * k, 0.1);
      // what falls back from the foot
      if (r > 0.25) glide(out, f * 1.7, f * 2.9, 0.009 * k, 0.07, 0.08 + r * 0.07);
      if (r > 0.7) glide(out, f * 2.2, f * 3.3, 0.005 * k, 0.05, 0.2 + r * 0.05);
    } else if (on === 'stone') {
      const out = this._out(0.5, side * 0.14);
      glide(out, 210, 105, 0.055 * k, 0.09);
      glide(out, 940 + r * 160, 620, 0.007 * k, 0.03);
    } else {
      const out = this._out(0.08, side * 0.14);
      glide(out, 190 + r * 30, 90, 0.045 * k, 0.12);
    }
  }

  /** The roots across the channel: rising they knock on a low fa, sinking they let three drops go. near: 0..1. */
  root(up, near) {
    if (this.mute || near < 0.03) return;
    const out = this._out(0.5);
    const t = this.ctx.currentTime;
    if (up) for (let i = 0; i < 4; i++) this._ring(out, hz(-19 + [0, 7, 9, 12][i]) * 1.002, 0.03 * near, t + i * 0.13 + this.dice() * 0.05, 0.01, 0.28);
    else for (let i = 0; i < 3; i++) this._ring(out, hz([12, 7, 0][i]), 0.028 * near, t + i * 0.16, 0.012, 0.8);
  }

  /** The heart. `dub`: its second, softer beat too. It falls from a low do to the fa under it, with enough above for small speakers. */
  thump(amp, dub = false) {
    if (this.mute || amp < 0.005) return;
    const ctx = this.ctx;
    const out = this._out(0.25);
    const one = (t, a) => {
      for (const [m, k, sec] of [[1, 1, 0.42], [2, 0.3, 0.22], [4, 0.06, 0.1]]) {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(hz(-24) * m, t);
        o.frequency.exponentialRampToValueAtTime(hz(-31) * m, t + 0.14);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(a * k, t + 0.012);
        g.gain.exponentialRampToValueAtTime(1e-4, t + sec);
        o.connect(g);
        g.connect(out);
        o.start(t);
        o.stop(t + sec + 0.05);
      }
    };
    one(ctx.currentTime, amp);
    if (dub) one(ctx.currentTime + 0.3, amp * 0.45);
  }

  /** A held voice, two reeds a hair apart; its loudness and pitch are set as it goes. */
  _voice(freq, pan = 0) {
    const ctx = this.ctx;
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(this._out(0.8, pan));
    const wave = (this.reed ||= ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, 0.34, 0.2, 0.06, 0.04]), { disableNormalization: true }));
    const osc = [1, 1.0016].map((m) => {
      const o = ctx.createOscillator();
      o.setPeriodicWave(wave);
      o.frequency.value = freq * m;
      const half = ctx.createGain();
      half.gain.value = 0.5;
      o.connect(half);
      half.connect(g);
      o.start();
      return { o, m };
    });
    return { gain: g.gain, osc, freq };
  }

  /** The pillar's voice in the lotus: set its pitch and loudness every frame; 0 silences it. (It sings only where no song does.) */
  tone(freq, amp) {
    if (this.songs.on) amp = 0;
    if (this.mute || (!this.pillar && amp <= 0)) return;
    const v = (this.pillar ||= this._voice(freq));
    const t = this.ctx.currentTime;
    if (freq !== v.freq) {
      v.freq = freq;
      for (const { o, m } of v.osc) o.frequency.setTargetAtTime(freq * m, t, 0.08);
    }
    if (amp !== v.amp) v.gain.setTargetAtTime((v.amp = amp), t, amp > 0 ? 0.14 : 0.3);
  }

  /** The lotus's heart has beaten: now and then a note you have lit sounds with it. lit: their pitches (Hz). */
  pulse(lit) {
    if (this.mute || !lit.length || this.asleep) return;
    if (++this.beatN % 4) return;
    // (one that is at home in the song's chord, if there is one)
    const G = this.songs.grid(this.ctx.currentTime, true), semi = lit.map((f) => Math.round(12 * Math.log2(f / DO)));
    const home = G ? semi.filter((n) => G.fit(n, this.ctx.currentTime) === n) : [];
    const from = home.length ? home : semi;
    this.note(from[Math.floor(this.dice() * from.length)], 0.03);
  }

  /** How loud it all is, 0 to 1. */
  volume(v) {
    this.loud = v * v; // (the ear hears a quarter as half)
    this.out?.gain.setTargetAtTime(this.loud, this.ctx.currentTime, 0.05);
  }

  /**
   * Every frame. s: { place, presence, sleep, breath (0..1, remembering), both (0..1, attention two ways at once) },
   * and for the song { song, done, rest, heart, lean }: see songs.js, update.
   */
  update(s) {
    if (this.mute) return;
    const t = this.ctx.currentTime;
    const M = this.music;
    const P = PLACES[s.place];
    if (s.place !== M.place) {
      M.place = s.place;
      M.queue.length = 0;
      M.last = -1;
      M.at = t + 4.5;
      this.wet.gain.setTargetAtTime(P.wet, t, 0.5);
    }
    // sleep closes the ears, and empties them
    this.asleep = s.sleep > 0.4;
    const open = Math.round(16000 * Math.pow(0.034, s.sleep));
    if (open !== this.open) this.muffle.frequency.setTargetAtTime((this.open = open), t, 0.2);

    // remembering: do, sol, the high do, one after another, held while you hold; the third with both at once
    if (s.breath > 0.05) this.chord ||= [[-12, -0.2, 0.034], [-5, 0.25, 0.026], [0, 0, 0.026], [4, -0.3, 0.03]].map(([semi, pan, amp]) => ({ ...this._voice(hz(semi), pan), amp, on: 0 }));
    this.chord?.forEach((v, i) => {
      const k = i === 3 ? (s.both > 0.5 ? 1 : 0) : s.breath > 0.2 + i * 0.22 ? 1 : 0;
      if (k !== v.on) v.gain.setTargetAtTime((v.on = k) * v.amp, t, k ? 0.35 : 0.55);
    });

    const p = s.presence;
    if (s.song) this.songs.update(s, this.asleep ? 1 : Math.max(0, Math.min(1, (0.55 - p) / 0.5)), this.loud !== 0);

    // the phrases, with silence between. Forgetting takes notes away from their ends, and the silences grow
    if (this.asleep) M.queue.length = 0;
    while (M.queue.length && M.queue[0].at <= t + 0.08) {
      const n = M.queue.shift();
      this.note(n.semi, n.amp, P.voice, n.at);
    }
    if (t < M.at || M.queue.length || s.breath > 0.2 || this.asleep || p < 0.12) return;
    const G = this.songs.grid(t, s.place === 'ending');
    M.at = G ? G.next : t;
    if (P.phrases.length) {
      let k = Math.floor(this.dice() * P.phrases.length);
      if (k === M.last) k = (k + 1) % P.phrases.length;
      M.last = k;
      const all = P.phrases[k];
      let last = null;
      all.slice(0, Math.max(1, Math.round(all.length * Math.min(1, p * 1.15)))).forEach(([semi, beats], i) => {
        last = G && !P.own ? G.fit(semi, M.at, last) : semi;
        M.queue.push({ at: M.at + 0.012 * this.dice(), semi: last, amp: (P.loud || 1) * (i ? 0.042 : 0.052) * (0.45 + 0.55 * p) * (0.85 + 0.3 * this.dice()) });
        M.at += G ? Math.round(beats * 2) * G.step : beats * BEAT * (0.97 + 0.08 * this.dice());
      });
    }
    // (under a song no low notes: down there they would only muddy it. And while its melody is out, it has the word)
    if (!G && P.low.length && this.dice() < 0.4 * p) this._under(P.low[Math.floor(this.dice() * P.low.length)], 0.026);
    M.at += (P.gap[0] + (P.gap[1] - P.gap[0]) * this.dice()) * (1 + 1.4 * (1 - p)) * (G ? 1 + 0.8 * G.voice : 1);
  }
}
