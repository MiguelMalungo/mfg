/*
 * Short sounds for what you do: a step finished, a thing in reach, a foot on sand, glass breaking. All of them are made
 * here from arithmetic (no sound files). (The owner, 2026-12-24: "sound effects etc".)
 *
 * They are music's small change: every pitched one is on the notes all the owner's songs share (B, D, E, F sharp, A),
 * so whatever rings, rings in tune with what is playing. There is no wind here and no hum: only things that are struck,
 * plucked, stepped on or turned, and that then fall silent.
 *
 * Five instruments are worked out once, sample by sample, when the sound starts: a chime, a glass, a bowl, a plucked
 * string, and a chord that swells up backward. Everything else is short noise put through a filter.
 *
 * How loud: measured beside the songs, which play between about -25 (thin) and -19 LUFS (full). A step finished stands a
 * little above them (-15), the end of a place a little more (-12); a foot, a page and a tap a little under (-33 to -30).
 *
 * The guide calls goal, step, count, finish, page, tap and dial; the engine calls foot, leave and arrive; and EVENTS,
 * below, watches each place once a frame, as music.js does, and sounds what happens in it. The places know nothing of it.
 */
import { ORDER } from './goals.js';

/* B3 D4 E4 F#4 A4 · B4 D5 E5 F#5 A5 · B5 D6 E6 F#6 */
const SCALE = [246.94, 293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.26, 739.99, 880, 987.77, 1174.66, 1318.51, 1479.98];
const at = (i) => (i < 0 ? SCALE[((i % 5) + 5) % 5] * 2 ** Math.floor(i / 5) : i < SCALE.length ? SCALE[i] : SCALE[5 + ((i - 5) % 5)] * 2 ** Math.floor((i - 5) / 5));
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
const pick = (a) => a[(Math.random() * a.length) | 0];

/* ───────── what happens in each place ─────────
   S: the sounds below. up(key, value): it has grown since the last frame. rise(key, is): it has just become so.
   turned(key, value): it is another than it was. (None of them answers yes to what was already so as you arrived.) */
const EVENTS = {
  chamber(E, w, S, { rise, up, turned }) {
    const s = w.s;
    // each piece has a note of its own, heard as you come within reach of it
    const near = s.near ? s.near.name ?? (s.near.jewel ? 'jewel' : 'book') : '';
    if (turned('near', near) && near) {
      if (near === 'book') S.page(true, 0.5);
      else if (near !== 'jewel') S.chime(2 + ORDER.indexOf(s.near.world), 0.2);
    }
    if (rise('held', s.held > 0)) {
      S.bowl(-5, 0.5);
      // (the first expansion: every piece answers, one after another)
      ORDER.forEach((k, i) => S.chime(2 + i, 0.17, { at: 0.5 + i * 0.26, pan: ((i % 3) - 1) * 0.5 }));
    }
    if (up('wake', Math.floor(s.wake * 1.02))) S.swell(0.3);
  },
  plain(E, w, S, { rise }) {
    const s = w.s;
    for (const i of [0, 1]) if (rise('f' + i, s.found[i])) S.roll([0, 3, 5, 8].map((k) => k + i), 0.24, 0.11);
    if (rise('open', s.stage >= 6)) S.swell(0.5);
  },
  pond(E, w, S, { rise, up }) {
    const s = w.s;
    // standing still, each second is heard: a note higher than the last
    if (s.stage <= 3 && up('still', Math.floor(s.restHeld)) && s.restHeld < 6.5) S.pluck(3 + Math.floor(s.restHeld), 0.2);
    if (rise('ice', s.frozen > 0.02)) S.freeze();
    if (rise('up', s.stage === 4)) S.swell(0.5);
    if (rise('lit', s.stage === 5)) S.roll([5, 7, 8, 10], 0.22, 0.09);
    if (rise('broken', s.shat > 0.004)) S.shatter();
    if (rise('held', s.held >= 0)) S.glass(6, 0.3);
    if (rise('dark', s.stage === 7)) S.bowl(-7, 0.6);
  },
  descent(E, w, S, { up, rise, turned }) {
    const s = w.s;
    const deep = Object.values(w.AT).filter((d) => s.d > d + 0.004).length;
    if (s.phase !== 'back' && up('deep', deep)) S.bowl(1 - deep, 0.42);
    if (rise('web', s.phase === 'web')) S.roll([0, 4, 8], 0.2, 0.2);
    if (turned('sel', s.sel) && s.phase === 'web' && s.sel >= 0 && !w.FIELDS[s.sel].lock) S.chime([1, 4, 6][s.sel], 0.16, { pan: [-0.5, 0.5, 0][s.sel] });
    w.FIELDS.forEach((f, i) => rise('lock' + i, f.lock) && S.roll([[1, 4, 6], [4, 6, 9], [6, 9, 11]][i], 0.24, 0.08));
    if (rise('back', s.phase === 'back')) S.swell(0.8);
  },
  tide(E, w, S, { up, rise }) {
    const s = w.s;
    if (rise('step', s.stage >= 3)) S.roll([0, 3, 5, 8], 0.24, 0.1);
    if (s.stage === 3 && up('still', Math.floor(s.still))) S.pluck(3 + Math.floor(s.still), 0.2);
    if (rise('earth', s.stage >= 4)) (S.swell(0.7), S.bowl(-5, 0.5));
  },
  block(E, w, S, { rise }) {
    // (every plate of the stair is a key, a step up a note up: block.js strikes it, with tread)
    if (rise('one', w.u.aligned.value > 0.9)) S.roll([0, 1, 2, 3, 4, 5, 6, 7], 0.13, 0.055);
    if (rise('top', w.s.top)) S.swell(0.9);
  },
  beach(E, w, S, { rise }) {
    // each of the great drops that hang over the sand sounds once as you come under it
    const p = E.player.pos;
    w.DROPS.forEach((d, k) => rise('drop' + k, Math.hypot(p.x - d.c[0], p.z - d.c[2]) < d.r[0]) && (S.bowl(-4 + 2 * k, 0.32), S.chime(4 + k, 0.12, { at: 0.2 })));
  },
  ladder(E, w, S, { rise, up }) {
    const s = w.s;
    s.vis.forEach((v, i) => rise('ask' + i, v.state === 'asking') && (S.pluck(7, 0.24), S.pluck(6, 0.2, { at: 0.24 })));
    if (up('g', s.G)) S.roll([0, 2, 4].map((k) => k + s.G), 0.2, 0.12);
    if (s.phase === 'learn' && rise('sun', w.place.clock.e > 0.02)) S.chime(5, 0.16);
    if (rise('spirit', s.phase === 'spirit')) S.swell(0.7);
    if (rise('trick', s.tricked)) S.sparkle();
    if (rise('gathered', s.phase === 'gathered')) S.roll([0, 2, 3, 5, 7, 8], 0.2, 0.18);
  },
  ladder2(E, w, S, { up, rise }) {
    const s = w.s;
    // every new leaf is a note
    const leaf = Math.floor(s.grow * 14);
    if (up('leaf', leaf)) S.pluck(leaf - 1, 0.24);
    if (s.raining > 0.8 && Math.random() < 0.16) S.glass(8 + ((Math.random() * 6) | 0), rnd(0.05, 0.015), { pan: rnd(0.9, -0.9) });
    if (rise('bloom', s.phase === 'bloom')) S.roll([0, 3, 5, 7, 8, 10], 0.22, 0.1);
  },
  ladder3(E, w, S, { rise }) {
    if (rise('pack', w.s.phase === 'pack')) S.roll([3, 5, 7, 8], 0.2, 0.12);
  },
  ladder4(E, w, S, { up }) {
    const k = Math.floor(w.u.drawn.value * 12);
    if (w.s.stage >= 2 && up('curve', k)) S.pluck(k - 1, 0.2);
  },
  ladder5(E, w, S, { rise }) {
    if (rise('low', w.s.low > 1.5)) S.bowl(-3, 0.45);
    if (rise('high', w.s.high > 1.5)) S.roll([7, 8, 9, 10], 0.16, 0.06);
    if (rise('end', w.s.ending)) S.swell(0.9);
  },
  receiver(E, w, S, { rise, up }) {
    const s = w.s;
    if (up('came', s.arrived)) S.glass(5 + s.arrived, 0.18);
    if (rise('ride', !!s.ride)) S.swell(0.8);
    if (rise('dark', s.stage >= 7)) S.bowl(-7, 0.5);
    if (rise('last', s.stage >= 7 && s.done)) S.roll([0, 3, 5, 8, 10], 0.24, 0.13);
  },
  egg(E, w, S, { rise, up }) {
    // the hours climb the scale as you come round; every third is struck deeper too, as a clock strikes its quarters
    if (up('hour', w.s.hours)) {
      const k = w.s.lastHour;
      S.chime(1 + k, 0.32), S.glass(1 + k, 0.1, { at: 0.03 });
      if (k % 3 === 2) S.bowl(-5 + (k - 2) / 3, 0.34);
      if (w.s.hours === 12) S.roll([3, 5, 7, 8, 10, 13], 0.22, 0.11);
    }
    if (rise('rise', w.s.phase === 'rise')) (S.swell(0.9), S.bowl(-6, 0.5));
    if (rise('away', w.s.phase === 'away')) S.roll([0, 2, 4, 5, 7, 9], 0.16, 0.24);
  },
  joke(E, w, S, { up, rise, m }) {
    const s = w.s;
    const leaf = Math.floor(s.grow * 16);
    if (up('leaf', leaf)) S.pluck(leaf % 14, 0.2);
    if (rise('seed', s.phase === 'seed')) S.chime(5, 0.24);
    // the pendulum goes by: heard as it passes the lowest point
    if (s.phase === 'pendulum') {
      const side = Math.sign(s.th);
      if (m.side && side !== m.side) S.pass(s.dir);
      m.side = side;
    }
    if (rise('ride', s.phase === 'ride')) S.swell(0.9);
    if (rise('faces', s.phase === 'faces')) S.roll([0, 3, 5, 7, 8, 10], 0.18, 0.2);
    if (rise('drunk', s.phase === 'drunk')) (S.glass(8, 0.4), S.finish());
  },
};

export function makeSfx(E) {
  let ctx = null;
  let out = null;
  let B = null; // the instruments
  let white = null;
  const ready = () => {
    if (B) return true;
    if (!E.audio) return false;
    ctx = E.audio.ctx;
    out = E.audio.fx;
    const sr = ctx.sampleRate;
    const buf = (sec, f, ch = 2) => {
      const b = ctx.createBuffer(ch, Math.floor(sec * sr), sr);
      for (let c = 0; c < ch; c++) f(b.getChannelData(c), c);
      return b;
    };
    /** Something struck: parts [how many times the note, how loud, seconds to fade], each ear a hair apart, so it breathes. */
    const struck = (hz, sec, parts, soft = 0.002, knock = 0) =>
      buf(sec, (d, c) => {
        for (const [r, a, tau] of parts) {
          const w = (2 * Math.PI * (hz * r * (1 + (c ? 1 : -1) * 0.0007) )) / sr;
          const k = Math.exp(-1 / (tau * sr));
          let e = a;
          for (let i = 0; i < d.length; i++) (d[i] += e * Math.sin(w * i)), (e *= k);
        }
        let lp = 0;
        for (let i = 0; i < d.length; i++) {
          const t = i / sr;
          lp += (Math.random() * 2 - 1 - lp) * 0.35;
          d[i] = (d[i] + knock * lp * Math.exp(-t / 0.006)) * Math.min(1, t / soft) * Math.min(1, (sec - t) / 0.08);
        }
      });
    white = buf(1.5, (d) => d.forEach((_, i) => (d[i] = Math.random() * 2 - 1)), 1);
    B = {
      chime: { hz: 440, b: struck(440, 4, [[1, 0.6, 1.1], [2.003, 0.17, 0.75], [3.01, 0.09, 0.5], [4.17, 0.045, 0.28], [5.43, 0.03, 0.16]], 0.003, 0.05) },
      glass: { hz: 880, b: struck(880, 3, [[1, 0.5, 0.8], [2.32, 0.2, 0.42], [4.25, 0.11, 0.22], [6.63, 0.06, 0.12]], 0.001, 0.03) },
      bowl: { hz: 123.47, b: struck(123.47, 7, [[1, 0.55, 2.4], [1.004, 0.4, 2.4], [2.71, 0.2, 1.7], [2.722, 0.14, 1.7], [5.15, 0.07, 1.0], [8.2, 0.025, 0.5]], 0.014, 0.02) },
      // a plucked string: a burst of noise going round and round a loop as long as the note, losing its edge as it goes
      pluck: {
        hz: 246.94,
        b: buf(2.6, (d, c) => {
          const P = sr / 246.94;
          const n = Math.floor(P);
          const frac = P - n;
          let lp = 0;
          for (let i = 0; i <= n; i++) (lp += (Math.random() * 2 - 1 - lp) * 0.32), (d[i] = lp * 1.5);
          // (each turn is the mean of two neighbours; `frac` puts the loop between two samples, or the note would be a little off)
          for (let i = n + 1; i < d.length; i++) d[i] = 0.9968 * ((0.5 + 0.5 * (1 - frac)) * d[i - n] + 0.5 * frac * d[i - n - 1]);
          for (let i = 0; i < d.length; i++) d[i] *= Math.min(1, (d.length - i) / 4000) * (c ? 0.94 : 1);
        }),
      },
    };
    // a chord, backward: it comes up out of nothing and stops
    B.swell = {
      hz: 1,
      b: buf(2.6, (d, c) => {
        const L = d.length;
        for (const [f, a] of [[123.47, 0.3], [246.94, 0.28], [369.99, 0.22], [493.88, 0.16], [739.99, 0.08]]) {
          const w = (2 * Math.PI * f * (1 + (c ? 1 : -1) * 0.0011)) / sr;
          for (let i = 0; i < L; i++) d[i] += a * Math.sin(w * i) * Math.exp(-(L - i) / (0.62 * sr)) * Math.min(1, (L - i) / (0.05 * sr));
        }
      }),
    };
    return true;
  };

  const chain = (g, pan) => {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, pan || 0));
    g.connect(p).connect(out);
  };
  const play = (ins, hz, gain, { at: when = 0, pan = 0, cut = 0 } = {}) => {
    if (!ready()) return;
    const s = ctx.createBufferSource();
    s.buffer = ins.b;
    s.playbackRate.value = hz / ins.hz;
    const g = ctx.createGain();
    const t = ctx.currentTime + when;
    g.gain.value = gain;
    if (cut) g.gain.setTargetAtTime(0, t + cut, cut * 0.4);
    s.connect(g);
    chain(g, pan);
    s.start(t);
  };
  /** A breath of noise through a filter: from f0 to f1 Hz, rising for `a` seconds and falling for `d`. */
  const puff = (f0, f1, q, a, d, gain, { at: when = 0, pan = 0, type = 'bandpass' } = {}) => {
    if (!ready()) return;
    const t = ctx.currentTime + when;
    const s = ctx.createBufferSource();
    s.buffer = white;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, t);
    f.frequency.exponentialRampToValueAtTime(f1, t + a + d);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    s.connect(f).connect(g);
    chain(g, pan);
    s.start(t, Math.random());
    s.stop(t + a + d + 0.05);
  };
  /** A low soft note that slides: a foot's weight, a great thing going by. */
  const low = (f0, f1, a, d, gain, { at: when = 0, pan = 0 } = {}) => {
    if (!ready()) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + a + d);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    o.connect(g);
    chain(g, pan);
    o.start(t);
    o.stop(t + a + d + 0.05);
  };

  let foot = 1;
  let ticked = 0;
  const S = {
    chime: (i, g = 0.25, o) => ready() && play(B.chime, at(i), g, o),
    glass: (i, g = 0.25, o) => ready() && play(B.glass, at(i), g, o),
    pluck: (i, g = 0.25, o) => ready() && play(B.pluck, at(i), g, o),
    bowl: (i, g = 0.4, o) => ready() && play(B.bowl, at(i), g * 0.48, o),
    swell: (g = 0.5) => ready() && play(B.swell, 1, g * 0.55),
    /** Notes one after another, `gap` seconds apart. */
    roll: (notes, g = 0.22, gap = 0.1) => notes.forEach((n, i) => S.chime(n, g * (1 - 0.04 * i), { at: i * gap, pan: 0.35 * Math.sin(i * 1.7) })),

    /* the guide's */
    begin: () => (S.bowl(-5, 0.4), S.roll([0, 3, 5, 8], 0.18, 0.14)),
    goal: () => S.pluck(5, 0.2),
    /** A step of the puzzle done: three notes up, and each step begins a note higher than the last. */
    step: (k = 1, of = 4) => (S.roll([0, 2, 4].map((n) => n + Math.min(8, k)), 0.23, 0.085), k >= of && S.bowl(-5, 0.35)),
    count: (n) => S.chime(3 + n, 0.24),
    /** The whole place done. */
    finish: () => (S.bowl(-5, 0.55), S.roll([0, 3, 5, 6, 8, 10, 13], 0.22, 0.12)),
    page: (on = true, k = 1) => {
      puff(on ? 1500 : 3000, on ? 3600 : 1400, 0.9, 0.05, 0.2, 0.36 * k);
      puff(2600, 4200, 1.2, 0.02, 0.09, 0.26 * k, { at: 0.11, pan: on ? 0.3 : -0.3 });
    },
    /** An emblem on the home room's wall takes its gold: its lines light up over some three seconds. */
    gilt: () => (S.swell(0.3), [0, 3, 5, 7, 8, 10, 12].forEach((n, i) => S.chime(n, 0.17, { at: 0.35 + i * 0.4, pan: 0.4 * Math.sin(i * 2) }))),
    /** All nine done and the jewel caught once more: a note for each emblem as it answers, round the room, over the bowl. */
    crown: () => (S.bowl(-5, 0.6), S.swell(0.45), [0, 1, 3, 4, 5, 6, 8, 10, 13].forEach((n, i) => S.chime(n, 0.24, { at: 0.4 + i * 0.36, pan: 0.5 * Math.sin(i * 2) }))),
    /** A heart: two soft beats close together (k: 1 the beat itself, less for its echo coming home). */
    heart: (k = 1) => (low(118, 52, 0.006, 0.17, 0.5 * k), puff(210, 90, 0.8, 0.004, 0.08, 0.2 * k), low(142, 70, 0.005, 0.11, 0.27 * k, { at: 0.27 }), puff(260, 120, 0.8, 0.004, 0.05, 0.1 * k, { at: 0.27 })),
    /** Leaves shaken once. */
    leaves: () => [0, 0.05, 0.12].forEach((at, i) => puff(5200 - 700 * i, 3000, 0.7, 0.03, 0.16, 0.17 - 0.03 * i, { at, pan: rnd(0.25, -0.05) })),
    /** The next plate of the watch's stair under your foot: k, how far up (0..1). The stair is a scale. */
    tread: (k) => (S.pluck(Math.round(k * 13), 0.21), low(180, 96, 0.002, 0.07, 0.2)),
    tap: (k = 1) => (low(330, 190, 0.002, 0.07, 0.36 * k), puff(2400, 1800, 1.5, 0.001, 0.02, 0.2 * k)),
    /** The dial passes a mark: a small click, brighter the nearer you are. */
    dial: (n, near = 0) => {
      if (!ready() || ctx.currentTime - ticked < 0.028) return;
      ticked = ctx.currentTime;
      low(700 + 500 * n, 520 + 380 * n, 0.001, 0.024, 0.2 + 0.26 * near);
    },

    /* from place to place */
    leave: () => S.swell(0.42),
    arrive: () => S.bowl(-5, 0.28),

    /* a foot on what lies under it */
    foot: (on, speed = 3) => {
      if (!ready()) return;
      foot = -foot;
      const pan = foot * 0.13;
      const k = (0.75 + 0.1 * Math.min(4, speed)) * rnd(1.15, 0.8);
      const f = rnd(1.18, 0.86);
      if (on === 'sand') (puff(1500 * f, 2600 * f, 0.7, 0.016, 0.12, 0.36 * k, { pan }), puff(3200 * f, 2200 * f, 0.9, 0.01, 0.07, 0.16 * k, { pan, at: 0.07 }));
      else if (on === 'stone') (puff(1100 * f, 700, 0.6, 0.002, 0.05, 0.3 * k, { pan }), low(104 * f, 62, 0.003, 0.08, 0.4 * k, { pan }));
      else if (on === 'gravel') for (let i = 0; i < 6; i++) puff(rnd(4600, 1500), rnd(3000, 1300), 2.2, 0.001, rnd(0.03, 0.008), rnd(0.85, 0.3) * k, { pan: pan + rnd(0.12, -0.12), at: rnd(0.11) });
      else if (on === 'water') (puff(700 * f, 1900 * f, 0.9, 0.02, 0.17, 0.4 * k, { pan }), low(420 * f, 760 * f, 0.01, 0.06, 0.12 * k, { pan, at: 0.08 }));
    },

    /* things that happen */
    freeze: () => {
      // ice taking a pond: ticks of glass, more and more of them, and then none
      for (let i = 0; i < 46; i++) S.glass(8 + ((Math.random() * 9) | 0), rnd(0.055, 0.012), { at: 3 * Math.sqrt(i / 46) + rnd(0.05), pan: rnd(0.9, -0.9), cut: 0.05 });
      S.bowl(-3, 0.45, { at: 3.05 });
      S.chime(8, 0.2, { at: 3.05 });
    },
    shatter: () => {
      puff(5200, 1800, 0.5, 0.002, 0.34, 0.2);
      low(160, 48, 0.003, 0.35, 0.24);
      for (let i = 0; i < 30; i++) S.glass(pick([5, 6, 7, 8, 9, 10, 11, 12, 13]), rnd(0.2, 0.05), { at: 0.02 + 1.7 * Math.pow(i / 30, 2) + rnd(0.04), pan: rnd(0.95, -0.95) });
    },
    sparkle: () => [5, 7, 8, 10, 11, 13, 12, 10].forEach((n, i) => S.glass(n, 0.16, { at: i * 0.07, pan: -0.6 + i * 0.16 })),
    pass: (dir = 1) => {
      low(70, 46, 0.42, 0.9, 0.24, { pan: 0 });
      puff(240, 130, 0.8, 0.45, 0.7, 0.16, { pan: 0.3 * dir });
    },
    get ready() { return !!B; },
  };

  /* ───────── once a frame, after the place has moved on ───────── */
  let was = null;
  let m = {};
  const see = {
    get m() { return m; },
    up: (k, v) => {
      const o = m[k];
      m[k] = v;
      return o !== undefined && v > o;
    },
    rise: (k, is) => {
      const o = m[k];
      m[k] = !!is;
      return o === false && !!is;
    },
    turned: (k, v) => {
      const o = m[k];
      m[k] = v;
      return o !== undefined && o !== v;
    },
  };
  let warned = false;
  const frame = (dt, w) => {
    if (!dt || !E.audio || !E.state.started || E.state.auto) return;
    // (with the songs playing, the old room tone and hum are turned nearly all the way down)
    E.audio.bed(E.music?.on ? 0.14 : 0.45);
    if (w !== was) (was = w), (m = {});
    if (E.state.busy) return;
    try {
      EVENTS[w.name]?.(E, w, S, see);
    } catch (e) {
      if (!warned && E.DEBUG) console.warn('sfx:', w.name, e);
      warned = true;
    }
  };
  const add0 = E.add;
  E.add = (w) => {
    const up = w.update;
    w.update = function (dt) {
      up?.call(this, dt);
      frame(dt, this);
    };
    return add0(w);
  };
  return S;
}
