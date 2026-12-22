/*
 * The moments' own small sounds, made in the browser (no files): a breath, a sung note, a bell, wind, a stir, a
 * wing beat. Quiet by design: the songs are the play session's (and the owner's). If the game has its own audio
 * (E.audio with a `bus` GainNode and its `ctx`), these go through it; otherwise to the speakers.
 *
 * A browser lets sound start only after a press or a tap; until then every call does nothing (and a test in a
 * windowless Chrome hears nothing, which is fine). `log` keeps what was asked, for tests.
 */
let ctx = null;
let out = null;
let game = null; // the game's own sound (audio.js), when there is one
const log = [];
let noiseBuf = null;

function wake(E) {
  // (The game's sound has no context before the player's first press, and a scene may be built before that: a saved game
  // opens under the title. So it is only remembered here and asked for its context at each sound, in live(). Then these
  // sounds always follow the sound button, the pause and audio.js's loudness, and never start a context of their own.)
  if (E?.audio && 'bus' in E.audio) {
    game = E.audio;
    return null;
  }
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (E?.audio?.ctx) {
    ctx = E.audio.ctx;
    out = E.audio.bus || ctx.destination;
  } else {
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = 0.7;
    out.connect(ctx.destination);
  }
  const resume = () => ctx.state !== 'running' && ctx.resume().catch(() => {});
  addEventListener('pointerdown', resume, { capture: true });
  addEventListener('keydown', resume, { capture: true });
  resume();
  return ctx;
}
const live = () => {
  if (game) {
    ctx = game.ctx;
    out = game.bus;
  }
  return !!ctx && !!out && ctx.state === 'running';
};

function noise() {
  if (noiseBuf) return noiseBuf;
  const n = ctx.sampleRate * 2;
  noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  let b = 0;
  for (let i = 0; i < n; i++) {
    b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); // (a soft, brown-ish noise)
    d[i] = b * 6;
  }
  return noiseBuf;
}

/** Envelope helper: attack, hold, release in seconds, peak gain. */
function env(g, t0, a, h, r, peak) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + a);
  g.gain.setValueAtTime(peak, t0 + a + h);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + h + r);
}

export function makeSound(E) {
  wake(E);
  const S = {
    log,
    /** A breath: 'in' rises and narrows, 'out' falls and opens. sec long; size 0..1 (how big the breather is). */
    breath(dir = 'out', sec = 2.5, size = 1) {
      log.push(['breath', dir, sec]);
      if (!live()) return;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noise();
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.Q.value = 0.7;
      const lo = 180 + 220 * (1 - size);
      const hi = 600 + 500 * (1 - size);
      f.frequency.setValueAtTime(dir === 'in' ? lo : hi, t);
      f.frequency.linearRampToValueAtTime(dir === 'in' ? hi : lo, t + sec);
      const g = ctx.createGain();
      env(g, t, sec * 0.35, sec * 0.25, sec * 0.4, 0.22 * (0.6 + 0.4 * size));
      src.connect(f).connect(g).connect(out);
      src.start(t);
      src.stop(t + sec + 0.1);
    },
    /** A sung note: a voice's vowel on `freq` Hz for sec seconds. */
    sing(freq = 392, sec = 2.2, vol = 0.18) {
      log.push(['sing', freq, sec]);
      if (!live()) return;
      const t = ctx.currentTime;
      const g = ctx.createGain();
      env(g, t, 0.25, sec - 0.9, 0.65, vol);
      const vib = ctx.createOscillator();
      const vibG = ctx.createGain();
      vib.frequency.value = 5.2;
      vibG.gain.value = freq * 0.012;
      vib.connect(vibG);
      // two vowel formants over a soft saw: an "ah"
      const mix = ctx.createGain();
      mix.gain.value = 1;
      for (const [ff, q, k] of [
        [800, 6, 1],
        [1150, 8, 0.6],
        [2900, 10, 0.2],
      ]) {
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = ff;
        bp.Q.value = q;
        const kg = ctx.createGain();
        kg.gain.value = k * 3;
        mix.connect(bp).connect(kg).connect(g);
      }
      for (const [type, k] of [
        ['sawtooth', 0.5],
        ['sine', 1],
      ]) {
        const o = ctx.createOscillator();
        o.type = type;
        o.frequency.value = freq;
        vibG.connect(o.frequency);
        const og = ctx.createGain();
        og.gain.value = k * 0.3;
        o.connect(og).connect(type === 'sine' ? g : mix);
        o.start(t);
        o.stop(t + sec + 0.1);
      }
      vib.start(t);
      vib.stop(t + sec + 0.1);
      g.connect(out);
    },
    /** A small bell. */
    bell(freq = 880, vol = 0.12) {
      log.push(['bell', freq]);
      if (!live()) return;
      const t = ctx.currentTime;
      for (const [m, k] of [
        [1, 1],
        [2.76, 0.35],
        [5.4, 0.15],
      ]) {
        const o = ctx.createOscillator();
        o.frequency.value = freq * m;
        const g = ctx.createGain();
        env(g, t, 0.005, 0, 2.2 / m, vol * k);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 2.5);
      }
    },
    /** A low stir: something vast moving in its sleep. */
    stir(vol = 0.3) {
      log.push(['stir']);
      if (!live()) return;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noise();
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 140;
      const g = ctx.createGain();
      env(g, t, 0.15, 0.4, 1.2, vol);
      src.connect(f).connect(g).connect(out);
      src.start(t);
      src.stop(t + 2);
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(55, t);
      o.frequency.exponentialRampToValueAtTime(38, t + 1.5);
      const og = ctx.createGain();
      env(og, t, 0.1, 0.3, 1.2, vol * 0.5);
      o.connect(og).connect(out);
      o.start(t);
      o.stop(t + 2);
    },
    /** One beat of great wings. */
    wing(vol = 0.16) {
      log.push(['wing']);
      if (!live()) return;
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      src.buffer = noise();
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(900, t);
      f.frequency.exponentialRampToValueAtTime(250, t + 0.35);
      const g = ctx.createGain();
      env(g, t, 0.06, 0.05, 0.3, vol);
      src.connect(f).connect(g).connect(out);
      src.start(t);
      src.stop(t + 0.5);
    },
    /**
     * Once the flight's wind, a held noise that followed the bird's speed. Silent since 2026-12-22: the owner found the
     * wind made in code disturbing, and the level's song plays instead (audio.js). It still answers { set, stop }, so
     * flight.js is as it was; the old one is in sound.js.before-songs.
     */
    wind() {
      log.push(['wind']);
      return { set() {}, stop() {} };
    },
  };
  return S;
}

/**
 * The three names' notes (Hz): G4, A4, D5. They are meant to be the first three notes of the home song (SCRIPT.md,
 * chapter 5); if the song's first notes differ, change them here.
 */
export const NAME_NOTES = [392.0, 440.0, 587.33];
