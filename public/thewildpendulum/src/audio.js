/*
 * Sound, made live (no audio files).
 *
 * Always there: the space (a long quiet echo) and the hush of Rest.
 * The Sounding Plain: your note, and the plate's two notes held by the great sphere. Your note against a plate note
 *   beats: slowly when you are close, not at all when you are there (PLAN.md 4.2). Two sine waves of nearly equal
 *   loudness are simply added, so the beat is real acoustics, not an effect.
 * Other places: air (a low moving noise), a drone (two low notes a hair apart), a whirr while time is turned, a tick.
 */
export function makeAudio(modes, opt = {}) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  const master = ctx.createGain();
  master.gain.value = 0;
  const hush = ctx.createBiquadFilter(); // rest hushes the sound
  hush.type = 'lowpass';
  hush.frequency.value = 9000;
  hush.Q.value = 0.3;

  // the space: a long quiet echo, made from decaying noise
  const conv = ctx.createConvolver();
  const len = Math.floor(ctx.sampleRate * 4.2);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      lp += (Math.random() * 2 - 1 - lp) * (0.5 - 0.42 * t); // the tail grows darker
      d[i] = lp * Math.pow(1 - t, 2.6) * (i < 400 ? i / 400 : 1);
    }
  }
  conv.buffer = ir;
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  const dry = ctx.createGain();
  dry.gain.value = 0.8;
  const bus = ctx.createGain();
  bus.connect(dry).connect(hush);
  bus.connect(conv).connect(wet).connect(hush);
  hush.connect(master).connect(ctx.destination);
  // (recordings take the sound from here)
  const tap = ctx.createMediaStreamDestination();
  master.connect(tap);
  // the short sounds (sfx.js) go round the hush of Rest, or a step finished by standing still would not be heard; they
  // have the same echo behind them
  const fx = ctx.createGain();
  const fxOut = ctx.createGain();
  const fxSend = ctx.createGain();
  fxSend.gain.value = 0.55;
  fx.connect(fxOut);
  fx.connect(fxSend).connect(conv);
  fxOut.connect(ctx.destination);
  fxOut.connect(tap);
  const vol = () => opt.sound ?? 1;
  fxOut.gain.value = 0.85 * vol();
  let ducked = false; // the list of puzzles is open
  let bed = 0.45; // how much of the room's tone and hum is left (sfx.js turns it down while the songs play)

  const osc = (type, f, g, to) => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = f;
    const gn = ctx.createGain();
    gn.gain.value = g;
    o.connect(gn).connect(to);
    o.start();
    return { o, g: gn };
  };
  const noiseBuf = (sec, brown) => {
    const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate);
    const d = b.getChannelData(0);
    let acc = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        acc = (acc + 0.02 * w) / 1.02;
        d[i] = acc * 3.5;
      } else d[i] = w;
    }
    return b;
  };
  const loop = (buf) => {
    const s = ctx.createBufferSource();
    s.buffer = buf;
    s.loop = true;
    s.start();
    return s;
  };
  const white = noiseBuf(2, false);

  // your note: a soft pure tone with a breath of its octave
  const mine = ctx.createGain();
  mine.gain.value = 0;
  mine.connect(bus);
  const m1 = osc('sine', 160, 1, mine);
  const m2 = osc('sine', 320, 0.1, mine);

  // the plate's notes: each a pure tone (the one you beat against) and two faint bell partials above it
  const plate = modes.map((md) => {
    const g = ctx.createGain();
    g.gain.value = 0;
    g.connect(bus);
    osc('sine', md.hz, 1, g);
    osc('sine', md.hz * 2.76, 0.06, g);
    osc('sine', md.hz * 5.4, 0.018, g);
    return g;
  });

  // the grains running: a faint hiss of sand
  const bp = ctx.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = 5200;
  bp.Q.value = 0.7;
  const sand = ctx.createGain();
  sand.gain.value = 0;
  loop(white).connect(bp).connect(sand).connect(bus);

  // air: the tone of a room, or wind in a great shaft
  const airLp = ctx.createBiquadFilter();
  airLp.type = 'lowpass';
  airLp.frequency.value = 300;
  const air = ctx.createGain();
  air.gain.value = 0;
  loop(noiseBuf(6, true)).connect(airLp).connect(air).connect(bus);

  // a drone: two low notes a hair apart, so it breathes
  const drone = ctx.createGain();
  drone.gain.value = 0;
  drone.connect(bus);
  const d1 = osc('sine', 55, 1, drone);
  const d2 = osc('sine', 55.4, 0.9, drone);
  const d3 = osc('sine', 110.3, 0.22, drone);

  // a whirr while time is turned by hand
  const whirrBp = ctx.createBiquadFilter();
  whirrBp.type = 'bandpass';
  whirrBp.frequency.value = 600;
  whirrBp.Q.value = 5;
  const whirr = ctx.createGain();
  whirr.gain.value = 0;
  loop(white).connect(whirrBp).connect(whirr).connect(bus);

  const T = 0.06;
  let lastTick = 0;
  return {
    ctx,
    tap,
    start() {
      ctx.resume();
      master.gain.setTargetAtTime(0.7 * vol(), ctx.currentTime, 1.2);
    },
    fx,
    bed: (v) => (bed = v),
    duck(on) {
      ducked = on;
      master.gain.setTargetAtTime(on ? 0 : 0.7 * vol(), ctx.currentTime, 0.15);
    },
    /** The player has moved the loudness. */
    levels() {
      fxOut.gain.setTargetAtTime(0.85 * vol(), ctx.currentTime, 0.05);
      if (!ducked) master.gain.setTargetAtTime(0.7 * vol(), ctx.currentTime, 0.05);
    },
    /**
     * Everything is 0..1 unless it says otherwise, and anything left out falls silent.
     * hz, mine: your note and how loud. plate: how strongly each plate note sounds. sand: how much the sand runs.
     * air, airHz: the room's tone and how bright. drone, droneHz. whirr, whirrHz. rest.
     */
    set({ hz = 160, mine: mg = 0, plate: pl = null, sand: sd = 0, air: ag = 0, airHz = 300, drone: dg = 0, droneHz = 55, whirr: wg = 0, whirrHz = 600, rest = 0 } = {}) {
      const t = ctx.currentTime;
      m1.o.frequency.setTargetAtTime(hz, t, T);
      m2.o.frequency.setTargetAtTime(hz * 2, t, T);
      mine.gain.setTargetAtTime(0.2 * mg, t, 0.3);
      plate.forEach((g, i) => g.gain.setTargetAtTime(pl ? 0.02 + 0.2 * pl[i] : 0, t, 0.25));
      sand.gain.setTargetAtTime(0.05 * sd, t, 0.3);
      air.gain.setTargetAtTime(0.5 * ag * bed, t, 0.6);
      airLp.frequency.setTargetAtTime(airHz, t, 0.5);
      drone.gain.setTargetAtTime(0.12 * dg * bed, t, 0.8);
      d1.o.frequency.setTargetAtTime(droneHz, t, 0.4);
      d2.o.frequency.setTargetAtTime(droneHz * 1.0073, t, 0.4);
      d3.o.frequency.setTargetAtTime(droneHz * 2.005, t, 0.4);
      whirr.gain.setTargetAtTime(0.1 * wg, t, 0.08);
      whirrBp.frequency.setTargetAtTime(whirrHz, t, 0.08);
      hush.frequency.setTargetAtTime(9000 - 8300 * rest, t, 0.35);
      if (!ducked) master.gain.setTargetAtTime((0.7 - 0.35 * rest) * vol(), t, 0.5);
    },
    /** One tick of a great clock: a soft knock with a small bright edge. */
    tick(loud = 1) {
      const t = ctx.currentTime;
      if (t - lastTick < 0.05) return;
      lastTick = t;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(190, t);
      o.frequency.exponentialRampToValueAtTime(70, t + 0.09);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.5 * loud, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(g).connect(bus);
      o.start(t);
      o.stop(t + 0.3);
      const n = ctx.createBufferSource();
      n.buffer = white;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 3200;
      f.Q.value = 2;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.12 * loud, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      n.connect(f).connect(ng).connect(bus);
      n.start(t, Math.random());
      n.stop(t + 0.05);
    },
    /** Something small let into still water: a round plop, a second bubble after it, a breath of spray. */
    drip(loud = 1) {
      const t = ctx.currentTime;
      for (const [f0, f1, at, a] of [[540, 190, 0, 0.3], [690, 330, 0.075, 0.13]]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f0, t + at);
        o.frequency.exponentialRampToValueAtTime(f1, t + at + 0.11);
        g.gain.setValueAtTime(0.0001, t + at);
        g.gain.exponentialRampToValueAtTime(a * loud, t + at + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + at + 0.3);
        o.connect(g).connect(bus);
        o.start(t + at);
        o.stop(t + at + 0.35);
      }
      const n = ctx.createBufferSource();
      n.buffer = white;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = 2400;
      f.Q.value = 0.9;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.07 * loud, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      n.connect(f).connect(ng).connect(bus);
      n.start(t, Math.random());
      n.stop(t + 0.16);
    },
    /** One soft beat of a thing that beats: a round low note, soon gone. (Not `tap`: that is the node recordings take the sound from.) */
    thump(hz = 110, loud = 1) {
      const t = ctx.currentTime;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(hz * 1.06, t);
      o.frequency.exponentialRampToValueAtTime(hz, t + 0.05);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.22 * loud, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      o.connect(g).connect(bus);
      o.start(t);
      o.stop(t + 0.46);
    },
    /** A struck bell of gold, for a thing found (hz in Hz). */
    bell(hz = 440, loud = 1) {
      const t = ctx.currentTime;
      for (const [m, a, d] of [[1, 0.22, 3.2], [2.76, 0.06, 1.8], [5.4, 0.025, 0.9]]) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.frequency.value = hz * m;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(a * loud, t + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
        o.connect(g).connect(bus);
        o.start(t);
        o.stop(t + d + 0.1);
      }
    },
  };
}
