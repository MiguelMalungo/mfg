// audio.js: every sound of The Pearl.
//
// Each level has its song, and nothing hisses or hums beside it (2026-12-22, the owner: "you can put the songs we have
// in the pendulum game project one in each level. the sound now is distubing"). The songs are the owner's own, from The
// Wild Pendulum, each in three parts that are loops of one length (web/tools/songs.py makes them from that project):
// ground (the long tones), voice (the melody), beat (the drums). SONGS says which level has which; PLACES how much of
// each part a place hears, after the script's notes on the songs (SCRIPT.md: "a walking song that loses an instrument
// at each stop"); VERSES what changes when a verse of the poem is said. The wind, the water and the low tone by the
// sleepers that were here until then are gone (audio.js.before-songs has them). Footsteps, bells and breaths stay,
// small and soft, under the songs.
//
//   import { makeAudio } from './audio.js';
//   const audio = makeAudio();
//   audio.unlock()              create/resume the AudioContext; call from a user gesture (the title's start). Until then
//                               all is silent; the song asked for is fetched, and starts on unlock. Returns a promise
//                               of true/false.
//   audio.mute(on?)             set or toggle mute (ramped); remembered in localStorage 'pearl.mute'. Returns muted.
//   audio.muted                 getter
//   audio.song(level, place)    the level's song as this place hears it. The same song goes on from place to place;
//                               another level's comes in once the old one has faded. null: no song.
//   audio.words(line)           a line is shown (what ui.card gets: { src: 'J 35', t }): the song may turn on it
//   audio.hush(on)              the song draws back (the pause)
//   audio.step(kind, strength)  one footstep; kind: stone | sand | grass | wood | water | carpet; strength 0..1
//   audio.breath(on, {period})  the serpent's breath, a long in and out looping every `period` s (default 6)
//   audio.breathPhase()         -1..1 synced to what is heard: positive = out-breath (time the Speak to it); 0 if off
//   audio.note(i)               sung note for name i (0 Father, 1 Brother, 2 Mother) = HOME_NOTES[i]; 0.4 s attack, 2.5 s
//   audio.chime()               small bright two-note sound for taking a thing
//   audio.stopAll(fade = 1)     fade everything out over `fade` seconds
//   audio.status()              what plays now, for the tests (nobody who builds this can hear it)
//   audio.air, water, drone     nothing, since 2026-12-22 (story.js and main.js still call them)
//
//   _render(seconds, fn)        test helper: runs fn(audio, at) on an OfflineAudioContext, at(t, cb) runs cb(audio)
//                               at time t; resolves { peak, rms, buffer }. The small sounds only, no songs.

export const HOME_NOTES = [293.66, 329.63, 440.0]; // D4, E4, A4: in the songs' own keys (E minor and B minor)

/* ───────── which song, how much of it, and when it changes: all by these three tables ───────── */
export const SONGS = {
  1: { dir: 'chrysalis-room', title: 'Chrysalis Room' }, // The House of the East: the home song
  2: { dir: 'the-descent', title: 'The Descent' }, // The Road Down
  3: { dir: 'the-watch-that-stops', title: 'The Watch That Stops' }, // Egypt: the feast and the sleep
  4: { dir: 'the-receiver', title: 'The Receiver' }, // The Letter
  5: { dir: 'the-still-pond', title: 'The Still Pond' }, // The Serpent and the Pearl
  6: { dir: 'the-tide', title: 'The Tide' }, // The Way Home and the Robe
  7: { dir: 'the-ladder', title: 'The Ladder' }, // The Gate
};
// [ground, voice, beat], each 0..1
const PLACES = {
  hall: [1, 1, 0], hallend: [1, 1, 0], stair: [1, 0.85, 0.7], //      home; the beat joins as he sets out
  road: [1, 1, 1], maishan: [1, 1, 0], sarbug: [1, 0, 0], //          the walking song loses an instrument at each stop
  egypt: [1, 0.85, 0.5], court: [1, 1, 1], //                         the harbour; the feast, the merriest
  east: [0.35, 1, 0], courtnight: [0.8, 0, 0], //                     one small voice; then the dark, waiting for it
  bay: [1, 0.45, 0], coils: [1, 0.35, 0], //                          each name lets more of the melody in
  shore: [1, 0, 0], homeroad: [1, 0, 1], robe: [1, 1, 0.6], //        and gains one back at each place
  stairup: [1, 0.85, 0.6], received: [1, 1, 0], //                    climbing; then his bow
};
// at a verse (its number as on the page; W is the other translation's), until the next one or the next place
const VERSES = {
  // the feast's song thins as he forgets, and goes down to half its speed as he falls asleep: the watch that stops
  court: { 'J 33': { mix: [1, 1, 0.45] }, 'J 34': { mix: [1, 0.8, 0] }, 'J 35': { mix: [0.9, 0.8, 0], rate: 0.5 } },
  east: { 'J 37': { mix: [1, 1, 0] }, W: { mix: [1, 1, 1] } }, //     answered; and the letter flies
  courtnight: { W: { mix: [0.8, 1, 0] }, 'J 53': { mix: [1, 1, 0] }, 'J 56': { mix: [1, 1, 0.7] } }, // it speaks; he remembers
  bay: { W: { mix: [1, 1, 0] } },
  coils: { 'J 61': { mix: [1, 1, 0.6] } }, //                         the pearl is his
  received: { 'J 102': { mix: [1, 1, 0.7] } }, //                     "with sweet voices": all of it
};
// over the minutes the melody and the beat come and go by themselves, so that a loop of a minute is not heard as one:
// a number for each 16 s of the song, round and round
const TURNS = {
  ground: [1],
  voice: [1, 1, 1, 1, 0.45, 0.45, 0.8, 1, 1, 1, 1, 1, 0.8, 0.5, 0.35, 0.6],
  beat: [1, 1, 1, 1, 1, 1, 0.6, 0.3, 0.3, 0.6, 1, 1, 1, 1, 1, 0.6],
};

const DIR = 'assets/music/', PARTS = ['ground', 'voice', 'beat'];
const LOOP = 64, PRE = 0.25, RATE = 24000; // (songs.py: a turn's length, what is written before and after it, its rate)
const SONG_VOL = 0.85, HUSHED = 0.3; // the song's loudness (about -20 LUFS, -23 on a phone's small speaker); and its share while the game is paused
const SMALL = 0.2; // the small sounds, all together
const KEY = 'pearl.mute';
const clamp01 = (v) => Math.min(1, Math.max(0, +v || 0));
const wait = (sec) => new Promise((r) => setTimeout(r, sec * 1000));

export function makeAudio(opts = {}) {
  let ctx = null, out = null, muteG = null, songG = null, noise = null;
  let isMuted = opts.context ? false : readMute();
  let br = null; // the serpent's breath while it runs

  function readMute() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; } }
  function saveMute() { try { localStorage.setItem(KEY, isMuted ? '1' : '0'); } catch (e) { /* private mode */ } }
  const now = () => ctx.currentTime;

  // ---- graph helpers ----
  function build() {
    muteG = gain(isMuted ? 0 : 1); muteG.connect(ctx.destination);
    songG = gain(SONG_VOL); songG.connect(muteG);
    // the small sounds: rounded off above and held down, so that none of them stands out of the song
    const lp = filt('lowpass', 4200, 0.5), comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -26; comp.knee.value = 14; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.25;
    out = gain(SMALL); out.connect(lp).connect(comp).connect(muteG);
    noise = makeNoise(4);
  }
  function gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; }
  function filt(type, f, q) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
  function osc(type, f) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; return o; }
  function loop(buf) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(now(), Math.random() * buf.duration); return s; }
  function glide(param, v, tau) {                 // smooth move from wherever the value is now
    const t = now();
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t); else { const at = param.value; param.cancelScheduledValues(t); param.setValueAtTime(at, t); }
    param.setTargetAtTime(v, t, Math.max(0.01, tau));
  }
  function makeNoise(secs) {                       // stereo white noise, two independent channels
    const n = secs * ctx.sampleRate | 0, b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    return b;
  }
  function curve(fn, n = 1025) { const c = new Float32Array(n); for (let i = 0; i < n; i++) c[i] = fn(i / (n - 1) * 2 - 1); return c; }
  const stopLater = (nodes, t) => nodes.forEach((o) => { try { o.stop(t); } catch (e) { /* already stopped */ } });

  // ---- the songs ----
  const M = { want: null, place: null, mix: [0, 0, 0], rate: 1, hushed: false, on: null, busy: false, got: null, failed: null };
  let ticker = 0;

  /** The three parts' files, as they come; the last level's are dropped. A part that is missing is left out. */
  function fetchSong(level) {
    if (M.got?.level === level) return M.got.files;
    const files = Promise.all(PARTS.map((p) => fetch(`${DIR}${SONGS[level].dir}/${p}.m4a`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => null)));
    M.got = { level, files };
    return files;
  }
  /** Decoded at the files' own rate, half of a phone's own: a song then takes 37 MB of its memory and not 74. */
  async function decode(bytes) {
    if (!bytes) return null;
    const OAC = globalThis.OfflineAudioContext || globalThis.webkitOfflineAudioContext;
    const by = (c, b) => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p?.then) p.then(ok, no); });
    try { return await by(new OAC(2, 1, RATE), bytes.slice(0)); } catch (e) { /* (a browser that will not: at its own rate) */ }
    try { return await by(ctx, bytes); } catch (e) { return null; }
  }
  /** Brings what plays to what is wanted: the old song fades and is let go, and only then the new one is unpacked. */
  async function change() {
    if (M.busy || opts.context) return;
    M.busy = true;
    try {
      while ((M.on?.level ?? null) !== M.want) {
        const level = M.want;
        if (M.failed === level && level !== null) break;     // (asked again at the next place)
        const files = level !== null && !isMuted ? fetchSong(level) : null;
        if (!ctx) break;                                      // (locked: it is fetched, and starts on unlock)
        if (M.on) { const old = M.on; M.on = null; await end(old); continue; }
        if (!files) break;                                    // (muted: nothing is fetched until the sound is on)
        const bufs = [];
        for (const f of await files) bufs.push(await decode(f));
        M.got = null;
        if (M.want !== level) continue;
        if (!bufs.some(Boolean)) { M.failed = level; console.warn('audio: no song for level', level); break; }
        begin(level, bufs);
      }
    } finally { M.busy = false; }
    follow();
  }
  function begin(level, bufs) {
    const t = now() + 0.08, S = { level, parts: {}, rate: 1, at: 0, last: t };
    PARTS.forEach((p, i) => {
      if (!bufs[i]) return;
      const src = ctx.createBufferSource(), g = gain(0);
      src.buffer = bufs[i]; src.loop = true; src.loopStart = PRE; src.loopEnd = PRE + LOOP; // (one whole turn, wherever the format put its start)
      src.connect(g).connect(songG); src.start(t, PRE);       // (all three at one time, so they stay together)
      S.parts[p] = { src, g, v: 0 };
    });
    M.on = S;
    ticker ||= setInterval(follow, 1000);
  }
  async function end(S, sec = 2.6) {
    for (const p of Object.values(S.parts)) glide(p.g.gain, 0, sec / 4);
    await wait(sec);
    for (const p of Object.values(S.parts)) { try { p.src.stop(); } catch (e) { /* stopped */ } p.src.disconnect(); p.src.buffer = null; p.g.disconnect(); }
  }
  /** Once a second, and at every change: the parts as this place, this verse and this minute have them. */
  function follow() {
    const S = M.on;
    if (!S || !ctx) { if (ticker && !M.busy) { clearInterval(ticker); ticker = 0; } return; }
    const t = now();
    if (t > S.last) { S.at += (t - S.last) * S.rate; S.last = t; }
    const turn = Math.floor(S.at / 16);
    PARTS.forEach((p, i) => {
      const P = S.parts[p], v = M.mix[i] * TURNS[p][turn % TURNS[p].length];
      if (P && Math.abs(v - P.v) > 0.005) { P.v = v; glide(P.g.gain, v, S.at < 1 ? 1 : 2); } // (some six seconds: nothing jumps)
    });
    if (S.rate !== M.rate) { S.rate = M.rate; for (const P of Object.values(S.parts)) glide(P.src.playbackRate, M.rate, 2.4); }
  }
  function song(level, place) {
    M.want = SONGS[level] ? +level : null;
    M.place = place ?? null;
    M.mix = PLACES[place] || [1, 1, 0.6];
    M.rate = 1;
    M.failed = null;
    follow(); change();
  }
  function words(line) {
    const v = line?.src && VERSES[M.place]?.[line.src];
    if (!v) return;
    if (v.mix) M.mix = v.mix;
    if (v.rate) M.rate = v.rate;
    follow();
  }
  function hush(on) {
    M.hushed = !!on;
    if (ctx) glide(songG.gain, SONG_VOL * (M.hushed ? HUSHED : 1), 0.35);
  }
  function status() {
    const S = M.on, r = (x) => +x.toFixed(3);
    return {
      state: ctx?.state ?? 'locked', muted: isMuted, want: M.want, place: M.place, level: S?.level ?? null, title: S ? SONGS[S.level].title : null,
      mix: M.mix, parts: S ? Object.fromEntries(Object.entries(S.parts).map(([k, p]) => [k, r(p.g.gain.value)])) : null,
      rate: S ? r(Object.values(S.parts)[0].src.playbackRate.value) : null, at: S ? r(S.at) : null, song: songG ? r(songG.gain.value) : null,
    };
  }

  // ---- footsteps: a soft pat, felt more than heard ----
  const STEPS = {          // f: filter centre, q, d: length (s), thump: low knock (Hz, 0 = none), a: loudness
    stone: { f: 520, q: 0.9, d: 0.1, thump: 95, a: 0.8 },
    sand: { f: 1100, q: 0.6, d: 0.17, thump: 0, a: 0.55 },
    grass: { f: 1500, q: 0.5, d: 0.14, thump: 0, a: 0.45 },
    wood: { f: 380, q: 1.6, d: 0.11, thump: 120, a: 0.8 },
    water: { f: 800, q: 1.0, d: 0.22, thump: 0, a: 0.6 },
    carpet: { f: 420, q: 0.7, d: 0.09, thump: 70, a: 0.5 },
  };
  function step(kind = 'stone', strength = 0.6) {
    if (!ctx) return;
    const s = STEPS[kind] || STEPS.stone, k = clamp01(strength), t = now(), v = 1 + (Math.random() - 0.5) * 0.25;
    const src = ctx.createBufferSource(), f = filt('bandpass', s.f * v * (0.7 + 0.5 * k), s.q), g = gain(0);
    src.buffer = noise; src.playbackRate.value = v;
    const peak = (0.08 + 0.22 * k) * s.a, d = s.d * v;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + 0.014); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(f).connect(g).connect(out); src.start(t, Math.random() * 3, d + 0.05);
    if (s.thump) {
      const o = osc('sine', s.thump * v), tg = gain(0);
      o.frequency.exponentialRampToValueAtTime(s.thump * v * 0.6, t + 0.07);
      tg.gain.setValueAtTime(0, t); tg.gain.linearRampToValueAtTime(peak * 0.8, t + 0.012); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(tg).connect(out); o.start(t); o.stop(t + 0.11);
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
      glide(br.level.gain, 0.36, 0.4);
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

  // ---- chime: two small bell tones (B5 then E6, both in every song's key), each with two inharmonic partials ----
  function chime() {
    if (!ctx) return;
    const t = now();
    for (const [f, dl] of [[987.77, 0], [1318.5, 0.14]]) for (const [m, a] of [[1, 0.14], [2.76, 0.02], [5.4, 0.006]]) {
      const o = osc('sine', f * m), g = gain(0), s = t + dl, d = 1.6 / Math.sqrt(m);
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(a, s + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, s + d);
      o.connect(g).connect(out); o.start(s); o.stop(s + d + 0.05);
    }
  }

  function stopAll(fade = 1) {
    if (ctx && br) { const b = br; br = null; glide(b.level.gain, 0, Math.max(0.05, fade) / 3); stopLater([b.lfoO, b.src], now() + fade * 2 + 0.5); }
    M.want = null;
    change();
  }

  function mute(on) {
    isMuted = on === undefined ? !isMuted : !!on;
    saveMute();
    if (ctx && muteG) glide(muteG.gain, isMuted ? 0 : 1, 0.08);
    if (!isMuted) { M.failed = null; change(); }              // (a song not fetched while the sound was off)
    return isMuted;
  }

  function unlock() {
    try {
      if (!ctx) {
        const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!AC) return Promise.resolve(false);
        ctx = new AC(); build();
        hush(M.hushed); change();
      }
      if (ctx.state !== 'running' && ctx.resume) {   // resume() can hang without a gesture: never wait > 1.5 s
        const late = new Promise((r) => setTimeout(r, 1500));
        return Promise.race([ctx.resume(), late]).then(() => ctx.state === 'running', () => false);
      }
    } catch (e) { return Promise.resolve(false); }
    return Promise.resolve(true);
  }

  if (opts.context) { ctx = opts.context; build(); }   // offline rendering for tests
  // a page out of sight is silent: another tab, a phone put away. (Where a phone wants a press before it sounds again,
  // the next one does it: main.js calls unlock at every press while the sound is not running.)
  else if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
    if (ctx) (document.hidden ? ctx.suspend() : ctx.resume())?.catch?.(() => {});
  });

  const none = () => {};
  return {
    unlock, mute, get muted() { return isMuted; },
    air: none, water: none, drone: none,
    song, words, hush, status, step, breath, breathPhase, note, chime, stopAll,
    get context() { return ctx; },
    get ctx() { return ctx; }, // (the special scenes' sounds go through the same bus: scenes/sound.js)
    get bus() { return out; },
    get master() { return muteG; }, // (all of it, after the mute: what the tests record)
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
