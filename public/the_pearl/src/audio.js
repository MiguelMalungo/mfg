// audio.js: every sound of The Pearl, made in code with Web Audio (no files, no downloads). Quiet and soft:
// all sound goes through one bus -> master gain 0.35 -> gentle lowpass -> soft compressor -> mute gain -> speakers.
//
//   import { makeAudio, HOME_NOTES, SONGS } from './audio.js';
//   const audio = makeAudio();
//   audio.unlock()              create/resume the AudioContext; call from a user gesture (the title's start).
//                               Until then every method below is a silent no-op (bed levels and the song asked
//                               for are remembered and start on unlock). Returns a promise of true/false.
//   audio.mute(on?)             set or toggle mute (ramped); remembered in localStorage 'pearl.mute'. Returns muted.
//   audio.muted                 getter
//   audio.air(level 0..1)       wind bed: filtered noise with slow movement; cross-fades over ~2 s
//   audio.water(level 0..1)     running water in channels: bandpassed noise with small bubbling; same fade
//   audio.drone(level 0..1)     low uneasy tone near the sleepers (detuned oscillators, slow beating); same fade
//   audio.step(kind, strength)  one footstep; kind: stone | sand | grass | wood | water | carpet; strength 0..1
//   audio.breath(on, {period})  the serpent's breath, a long in and out looping every `period` s (default 6)
//   audio.breathPhase()         -1..1 synced to what is heard: positive = out-breath (time the Speak to it); 0 if off
//   audio.note(i)               sung note for name i (0 Father, 1 Brother, 2 Mother) = HOME_NOTES[i]; 0.4 s attack, 2.5 s
//   audio.chime()               small bright two-note sound for taking a thing
//   audio.song(chapter, url?)   a song per chapter, streamed through an <audio> element at low volume, cross-faded.
//                               url omitted -> SONGS[chapter]; null -> no song (fades out any playing): not an error.
//   audio.stopAll(fade = 1)     fade everything out over `fade` seconds
//
//   _render(seconds, fn)        test helper: runs fn(audio, at) on an OfflineAudioContext, at(t, cb) runs cb(audio)
//                               at time t; resolves { peak, rms, buffer }.

export const HOME_NOTES = [293.66, 329.63, 440.0]; // D4, E4, A4: the first three notes of the home tune (pentatonic)
export const SONGS = { 1: null, 2: null, 3: null, 4: null, 5: null, 6: null, 7: null }; // the owner brings files later

const MASTER = 0.35, FADE = 2, SONG_VOL = 0.3, KEY = 'pearl.mute';
const clamp01 = (v) => Math.min(1, Math.max(0, +v || 0));

export function makeAudio(opts = {}) {
  let ctx = null, out = null, muteG = null, noise = null, bubbles = null;
  let isMuted = opts.context ? false : readMute();
  const want = { air: 0, water: 0, drone: 0 }, beds = {};
  let br = null;                                   // the serpent's breath while it runs
  let wantSong = null, cur = null, ticker = 0;     // songs
  const els = new Set();

  function readMute() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function saveMute() { try { localStorage.setItem(KEY, isMuted ? '1' : '0'); } catch (e) { /* private mode */ } }
  const now = () => ctx.currentTime;

  // ---- graph helpers ----
  function build() {
    const lp = filt('lowpass', 7500, 0.5), comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20; comp.knee.value = 14; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.3;
    out = gain(MASTER); muteG = gain(isMuted ? 0 : 1);
    out.connect(lp).connect(comp).connect(muteG).connect(ctx.destination);
    noise = makeNoise(4); bubbles = makeBubbles(6);
  }
  function gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function filt(type, f, q) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  function osc(type, f) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; }
  function loop(buf) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(now(), Math.random() * buf.duration); return s; }
  function lfo(f, depth, param) { const o = osc('sine', f), g = gain(depth); o.connect(g).connect(param); o.start(now() + Math.random() * 2); return o; }
  function glide(param, v, tau) {                 // smooth move from wherever the value is now
    const t = now();
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t); else { param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); }
    param.setTargetAtTime(v, t, Math.max(0.01, tau));
  }
  function makeNoise(secs) {                       // stereo white noise, two independent channels
    const n = secs * ctx.sampleRate | 0, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    return b;
  }
  function makeBubbles(secs) {                     // a loop of tiny rising sine blips scattered left and right
    const sr = ctx.sampleRate, n = secs * sr | 0, b = ctx.createBuffer(2, n, sr), L = b.getChannelData(0), R = b.getChannelData(1);
    for (let k = 0; k < secs * 13; k++) {
      const t0 = Math.random() * n | 0, f0 = 320 + Math.random() * 900, len = (0.015 + Math.random() * 0.045) * sr | 0;
      const amp = 0.04 + Math.random() * 0.1, pan = Math.random();
      let ph = 0;
      for (let i = 0; i < len; i++) {
        const x = i / len; ph += 2 * Math.PI * f0 * (1 + 1.4 * x) / sr;
        const s = Math.sin(ph) * amp * (1 - Math.exp(-i / (0.002 * sr))) * Math.exp(-4 * x);
        const j = (t0 + i) % n; L[j] += s * (1 - pan); R[j] += s * pan;
      }
    }
    return b;
  }
  function curve(fn, n = 1025) { const c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = fn(i / (n - 1) * 2 - 1); return c; }
  const stopLater = (nodes, t) => nodes.forEach((o) => { try { o.stop(t); } catch (e) { /* already stopped */ } });

  // ---- beds: air, water, drone (built on first use, torn down a while after they reach 0) ----
  const makers = {
    air() {
      const src = loop(noise), lp = filt('lowpass', 420, 0.6), sway = gain(0.75), g = gain(0);
      const l = [lfo(0.06, 260, lp.frequency), lfo(0.17, 90, lp.frequency), lfo(0.045, 0.25, sway.gain)];
      src.connect(lp).connect(sway).connect(g).connect(out);
      return { g, scale: 1.0, nodes: [src, ...l] };
    },
    water() {
      const src = loop(noise), bp = filt('bandpass', 1000, 0.6), hp = filt('highpass', 260, 0.7), ripple = gain(0.85), g = gain(0);
      const bub = loop(bubbles), bubG = gain(0.7);
      const l = [lfo(0.11, 300, bp.frequency), lfo(0.7, 0.12, ripple.gain), lfo(0.23, 0.08, ripple.gain)];
      src.connect(bp).connect(hp).connect(ripple).connect(g);
      bub.connect(bubG).connect(g); g.connect(out);
      return { g, scale: 0.7, nodes: [src, bub, ...l] };
    },
    drone() {
      const lp = filt('lowpass', 190, 1.5), g = gain(0), body = gain(0.5);
      const o = [osc('triangle', 55), osc('sawtooth', 55.7), osc('sine', 58.27), osc('sine', 82.6)];   // A1, a beat, a rub, a sour fifth
      const lv = [0.9, 0.35, 0.3, 0.18];
      o.forEach((x, i) => { x.connect(gain(lv[i])).connect(lp); x.start(now()); });
      const l = [lfo(0.08, 60, lp.frequency), lfo(0.13, 0.15, body.gain)];
      lp.connect(body).connect(g).connect(out);
      return { g, scale: 0.45, nodes: [...o, ...l] };
    },
  };
  function bed(name, level, tau = FADE / 3) {
    want[name] = level = clamp01(level);
    if (!ctx) return;
    let b = beds[name];
    if (!b) { if (level <= 0) return; b = beds[name] = makers[name](); }
    glide(b.g.gain, level * b.scale, tau);
    if (level <= 0) setTimeout(() => {
      if (want[name] <= 0 && beds[name] === b) { stopLater(b.nodes, now()); b.g.disconnect(); delete beds[name]; }
    }, (tau * 6 + 0.5) * 1000);
  }

  // ---- footsteps ----
  const STEPS = {          // f: filter centre, q, d: length (s), thump: low knock (Hz, 0 = none), a: loudness
    stone: { f: 900, q: 1.1, d: 0.09, thump: 95, a: 0.9 },
    sand: { f: 2400, q: 0.6, d: 0.16, thump: 0, a: 0.6 },
    grass: { f: 3400, q: 0.5, d: 0.13, thump: 0, a: 0.5 },
    wood: { f: 520, q: 3, d: 0.11, thump: 130, a: 0.9 },
    water: { f: 1300, q: 1.4, d: 0.22, thump: 0, a: 0.7 },
    carpet: { f: 600, q: 0.7, d: 0.08, thump: 70, a: 0.5 },
  };
  function step(kind = 'stone', strength = 0.6) {
    if (!ctx) return;
    const s = STEPS[kind] || STEPS.stone, k = clamp01(strength), t = now(), v = 1 + (Math.random() - 0.5) * 0.25;
    const src = ctx.createBufferSource(), f = filt('bandpass', s.f * v * (0.7 + 0.5 * k), s.q), g = gain(0);
    src.buffer = noise; src.playbackRate.value = v;
    const peak = (0.15 + 0.45 * k) * s.a, d = s.d * v;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(f).connect(g).connect(out); src.start(t, Math.random() * 3, d + 0.05);
    if (s.thump) {
      const o = osc('sine', s.thump * v), tg = gain(0);
      o.frequency.exponentialRampToValueAtTime(s.thump * v * 0.6, t + 0.07);
      tg.gain.setValueAtTime(0, t); tg.gain.linearRampToValueAtTime(peak * 0.9, t + 0.004); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.08);
      o.connect(tg).connect(out); o.start(t); o.stop(t + 0.1);
    }
  }

  // ---- the serpent's breath: an LFO drives loudness and brightness, so sound and breathPhase() never drift ----
  function breath(on, { period = 6 } = {}) {
    if (!ctx) return;
    const t = now(); period = Math.max(1, +period || 6);
    if (on) {
      if (!br) {
        const src = loop(noise), lp = filt('lowpass', 220, 0.8), amp = gain(0), level = gain(0);
        const lfoO = ctx.createOscillator();     // -sin: starts on the in-breath, positive half = out-breath
        lfoO.setPeriodicWave(ctx.createPeriodicWave(new Float32Array([0, 0]), new Float32Array([0, -1]), { disableNormalization: true }));
        lfoO.frequency.value = 1 / period;
        const shA = ctx.createWaveShaper(), shF = ctx.createWaveShaper();
        shA.curve = curve((x) => (x > 0 ? 1.0 : 0.5) * Math.pow(Math.abs(x), 1.6));   // out-breath fuller than in
        shF.curve = curve((x) => (x > 0 ? 520 : 260) * Math.abs(x));                    // and brighter
        lfoO.connect(shA).connect(amp.gain); lfoO.connect(shF).connect(lp.frequency);
        const rum = filt('lowpass', 90, 0.7), rumG = gain(0.8);                         // deep body under the surf
        src.connect(lp).connect(amp); src.connect(rum).connect(rumG).connect(amp);
        amp.connect(level).connect(out);
        lfoO.start(t);
        br = { lfoO, src, level, t0: t, ph0: 0, period };
      } else if (period !== br.period) {           // keep the phase continuous across a change of period
        br.ph0 += (t - br.t0) / br.period; br.t0 = t; br.period = period;
        br.lfoO.frequency.setValueAtTime(1 / period, t);
      }
      glide(br.level.gain, 0.9, 0.4);
    } else if (br) {
      const b = br; br = null;
      glide(b.level.gain, 0, 0.5); stopLater([b.lfoO, b.src], t + 3);
    }
  }
  function breathPhase() {
    if (!ctx || !br) return 0;
    const heard = now() - (ctx.outputLatency || ctx.baseLatency || 0);
    return -Math.sin(2 * Math.PI * (br.ph0 + (heard - br.t0) / br.period));
  }

  // ---- a sung note: three detuned saws through "oh" formants, with a sine for body and a late vibrato ----
  function note(i) {
    if (!ctx) return;
    const f = HOME_NOTES[(((i | 0) % 3) + 3) % 3], t = now(), A = 0.4, L = 2.5;
    const env = gain(0), sum = gain(0.22);
    env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(1, t + A);
    env.gain.setValueAtTime(1, t + 1.2); env.gain.linearRampToValueAtTime(0, t + L);
    const vib = osc('sine', 5.2), vd = gain(0);
    vd.gain.setValueAtTime(0, t + 0.4); vd.gain.linearRampToValueAtTime(7, t + 1.2); vib.connect(vd);
    const os = [-7, 0, 6].map((c) => { const o = osc('sawtooth', f); o.detune.value = c; vd.connect(o.detune); o.connect(sum); return o; });
    for (const [ff, q, a] of [[570, 7, 1.0], [840, 9, 0.6], [2410, 14, 0.22]]) sum.connect(filt('bandpass', ff, q)).connect(gain(a)).connect(env);
    const body = osc('sine', f); body.connect(gain(0.12)).connect(env);
    env.connect(out);
    for (const o of [...os, body, vib]) { o.start(t); o.stop(t + L + 0.05); }
  }

  // ---- chime: two small bell tones (A5 then E6), each with two inharmonic partials ----
  function chime() {
    if (!ctx) return;
    const t = now();
    for (const [f, dl] of [[880, 0], [1318.5, 0.12]]) for (const [m, a] of [[1, 0.2], [2.76, 0.05], [5.4, 0.02]]) {
      const o = osc('sine', f * m), g = gain(0), s = t + dl, d = 1.4 / Math.sqrt(m);
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(a, s + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
      o.connect(g).connect(out); o.start(s); o.stop(s + d + 0.05);
    }
  }

  // ---- songs: <audio> elements, volume faded by a small ticker (mute applies to them too) ----
  function tick() {
    if (ticker) return;
    ticker = setInterval(() => {
      for (const e of els) {
        const target = e.dying ? 0 : (isMuted ? 0 : SONG_VOL);
        const stepV = SONG_VOL * 0.05 / Math.max(0.05, e.fade);
        const v = e.el.volume, nv = v < target ? Math.min(target, v + stepV) : Math.max(target, v - stepV);
        try { e.el.volume = nv; } catch (err) { /* iOS ignores volume */ }
        if (e.dying && nv <= 0) { e.el.pause(); e.el.removeAttribute('src'); e.el.load(); els.delete(e); }
      }
      if (!els.size) { clearInterval(ticker); ticker = 0; }
    }, 50);
  }
  function song(chapter, url) {
    if (url === undefined) url = SONGS[chapter] ?? null;
    wantSong = { chapter, url };
    if (!ctx || opts.context || typeof Audio === 'undefined') return;
    if (cur && cur.url === url) return;
    if (cur) { cur.dying = true; cur.fade = FADE; cur = null; tick(); }
    if (!url) return;
    const el = new Audio(); el.loop = true; el.preload = 'auto'; el.volume = 0; el.src = url;
    el.addEventListener('error', () => { /* a missing song is not an error */ });
    const p = el.play(); if (p && p.catch) p.catch(() => {});
    cur = { el, url, fade: FADE, dying: false }; els.add(cur); tick();
  }

  function stopAll(fade = 1) {
    const tau = Math.max(0.05, fade) / 3;
    for (const name of Object.keys(want)) bed(name, 0, tau);
    if (ctx && br) { const b = br; br = null; glide(b.level.gain, 0, tau); stopLater([b.lfoO, b.src], now() + fade * 2 + 0.5); }
    for (const e of els) { e.dying = true; e.fade = Math.max(0.05, fade); }
    cur = null; wantSong = null; if (els.size) tick();
  }

  function mute(on) {
    isMuted = on === undefined ? !isMuted : !!on;
    saveMute();
    if (ctx && muteG) glide(muteG.gain, isMuted ? 0 : 1, 0.08);
    if (els.size) tick();
    return isMuted;
  }

  function unlock() {
    try {
      if (!ctx) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AC) return Promise.resolve(false);
        ctx = new AC(); build();
        for (const name of Object.keys(want)) if (want[name] > 0) bed(name, want[name]);
        if (wantSong) song(wantSong.chapter, wantSong.url);
      }
      if (ctx.state !== 'running' && ctx.resume) {   // resume() can hang without a gesture: never wait > 1.5 s
        const late = new Promise((r) => setTimeout(r, 1500));
        return Promise.race([ctx.resume(), late]).then(() => ctx.state === 'running', () => false);
      }
    } catch (e) { return Promise.resolve(false); }
    return Promise.resolve(true);
  }

  if (opts.context) { ctx = opts.context; build(); }   // offline rendering for tests

  return {
    unlock, mute, get muted() { return isMuted; },
    air: (l) => bed('air', l), water: (l) => bed('water', l), drone: (l) => bed('drone', l),
    step, breath, breathPhase, note, chime, song, stopAll,
    get context() { return ctx; },
    get ctx() { return ctx; }, // (the special scenes' sounds go through the same bus: scenes/sound.js)
    get bus() { return out; },
  };
}

// Test helper: render sounds offline. fn(audio, at) schedules; at(t, cb) runs cb(audio) at render time t.
export async function _render(seconds, fn, sampleRate = 44100) {
  const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
  const c = new OAC(2, Math.ceil(seconds * sampleRate), sampleRate);
  const a = makeAudio({ context: c });
  const at = (t, cb) => c.suspend(t).then(() => { try { cb(a); } finally { c.resume(); } }, () => {});
  await fn(a, at);
  const buffer = await c.startRendering();
  let peak = 0, sum = 0, n = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const d = buffer.getChannelData(ch);
    for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > peak) peak = v; sum += v * v; n++; }
  }
  return { peak, rms: Math.sqrt(sum / n), buffer };
}
