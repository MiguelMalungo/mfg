/*
 * The music's player. It runs on the sound thread (an AudioWorklet), so it never stutters with the picture.
 *
 * It holds layers: recorded parts of songs, each a loop of the same length, stored as whole numbers (half the
 * memory of the browser's own format). It plays up to SLOTS of them at once, each to its own output, all on one
 * clock, so any layer of any song stays in step with any other:
 *
 *   rate     how fast the clock runs. 1 is the song as recorded; 0.5 is half speed and an octave down, as a tape
 *            slowing; a negative rate plays backward.
 *   freeze   0..1. The clock slows to a stop and each layer holds the moment it had reached, as a soft cloud of
 *            short overlapping pieces of itself (grains), so a held moment still sounds. By half way the layer is
 *            all cloud; from there to 1 the cloud only drifts more and more slowly. The cloud keeps the pitch the
 *            tape had (never lower than two octaves down), so holding a slowed song does not jump back up.
 *   detune   one slot, in cents: that layer alone runs a hair fast or slow, so it wavers against the others.
 *
 * A layer's data is [pre seconds of the loop's end][the loop][a little of its start again]: wherever a sound
 * format's own small delay puts the start, the window read here is one whole turn of the loop.
 *
 * Messages in:  { t: 'layer', id, ch: [Int16Array…], sr, pre }   { t: 'drop', id }   { t: 'slot', i, id | null }
 *               { t: 'detune', i, cents }   { t: 'loop', sec }   { t: 'seek', pos }
 * Messages out: { t: 'pos', pos, rate, at }  about ten times a second.
 */
const SLOTS = 12;
const GRAINS = 4;
const S16 = 1 / 32768;
const HALF_PI = Math.PI / 2;

class Layers extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'rate', defaultValue: 1, minValue: -4, maxValue: 4, automationRate: 'k-rate' },
      { name: 'freeze', defaultValue: 0, minValue: 0, maxValue: 1, automationRate: 'k-rate' },
    ];
  }

  constructor() {
    super();
    this.bank = new Map();
    this.loop = 64;
    this.pos = 0;
    this.rate = 1;
    this.frz = 0;
    this.told = 0;
    this.slots = [];
    for (let i = 0; i < SLOTS; i++) {
      const g = [];
      for (let j = 0; j < GRAINS; j++) g.push({ t0: 0, age: 0, dur: 0 });
      this.slots.push({ id: null, L: null, p: 0, mul: 1, mulTo: 1, g, seeded: false });
    }
    this.advA = new Float32Array(128);
    this.frzA = new Float32Array(128);
    this.posA = new Float64Array(128);
    this.port.onmessage = (e) => this.on(e.data);
  }

  on(m) {
    if (m.t === 'layer') {
      this.bank.set(m.id, { ch: m.ch, sr: m.sr, pre: m.pre });
      for (const s of this.slots) if (s.id === m.id) s.L = this.bank.get(m.id);
    } else if (m.t === 'drop') {
      for (const s of this.slots) if (s.id === m.id) (s.id = null), (s.L = null);
      this.bank.delete(m.id);
    } else if (m.t === 'slot') {
      const s = this.slots[m.i];
      s.id = m.id || null;
      s.L = m.id ? this.bank.get(m.id) || null : null;
      s.p = this.pos;
      s.mul = s.mulTo = 1;
      s.seeded = false;
    } else if (m.t === 'detune') this.slots[m.i].mulTo = Math.pow(2, m.cents / 1200);
    else if (m.t === 'loop') this.loop = m.sec;
    else if (m.t === 'seek') {
      this.pos = ((m.pos % this.loop) + this.loop) % this.loop;
      for (const s of this.slots) s.p = this.pos;
    }
  }

  process(inputs, outputs, params) {
    const n = outputs[0][0].length;
    if (this.advA.length < n) {
      this.advA = new Float32Array(n);
      this.frzA = new Float32Array(n);
      this.posA = new Float64Array(n);
    }
    const inv = 1 / sampleRate;
    const loop = this.loop;
    const half = loop / 2;
    const rateTo = params.rate[0];
    const frzTo = params.freeze[0];
    const kr = 1 - Math.exp(-inv / 0.03);
    const kf = 1 - Math.exp(-inv / 0.18);
    const kd = 1 - Math.exp(-inv / 0.25);
    const { advA, frzA, posA } = this;

    // the clock, sample by sample: every slot follows it
    let rate = this.rate;
    let frz = this.frz;
    let pos = this.pos;
    for (let i = 0; i < n; i++) {
      rate += (rateTo - rate) * kr;
      frz += (frzTo - frz) * kf;
      const adv = rate * (1 - frz) * inv;
      pos += adv;
      if (pos >= loop) pos -= loop;
      else if (pos < 0) pos += loop;
      advA[i] = adv;
      frzA[i] = frz;
      posA[i] = pos;
    }
    this.rate = rate;
    this.frz = frz;
    this.pos = pos;
    const anyFrozen = frzA[0] > 0.001 || frz > 0.001;
    // the pitch the held cloud keeps
    const gsp = Math.max(0.25, Math.min(2, Math.abs(rate))) * (rate < 0 ? -1 : 1);

    for (let k = 0; k < SLOTS && k < outputs.length; k++) {
      const s = this.slots[k];
      const L = s.L;
      if (!L) continue; // (an output left alone is silence)
      const oL = outputs[k][0];
      const oR = outputs[k][1] || oL;
      const a = L.ch[0];
      const b = L.ch[1] || a;
      const sr = L.sr;
      const pre = L.pre;
      const inStep = Math.abs(s.mulTo - 1) < 1e-7;
      let p = s.p;
      let mul = s.mul;
      if (!anyFrozen) s.seeded = false;

      for (let i = 0; i < n; i++) {
        mul += (s.mulTo - mul) * kd;
        p += advA[i] * mul;
        if (inStep) {
          // back in tune: drift gently back into step with the clock
          let d = posA[i] - p;
          if (d > half) d -= loop;
          else if (d < -half) d += loop;
          p += d * 4e-5;
        }
        if (p >= loop) p -= loop;
        else if (p < 0) p += loop;

        const f = frzA[i];
        const c = f >= 0.5 ? 1 : f * 2; // how much of the layer is cloud
        let l = 0;
        let r = 0;
        if (c < 0.999) {
          const x = pre + p * sr;
          const i0 = x | 0;
          const fr = x - i0;
          const dg = (c > 0.001 ? Math.cos(c * HALF_PI) : 1) * S16;
          l = (a[i0] + (a[i0 + 1] - a[i0]) * fr) * dg;
          r = (b[i0] + (b[i0 + 1] - b[i0]) * fr) * dg;
        }
        if (c > 0.001) {
          if (!s.seeded) {
            // the first held moment: the grains start spread through their lives, so they overlap at once
            for (let j = 0; j < GRAINS; j++) {
              const g = s.g[j];
              g.dur = ((0.42 + 0.3 * Math.random()) * sampleRate) | 0;
              g.age = ((j / GRAINS) * g.dur) | 0;
              g.t0 = p - 0.32 + (Math.random() - 0.5) * 0.3;
            }
            s.seeded = true;
          }
          const gg = Math.sin(c * HALF_PI) * 0.5 * S16;
          for (let j = 0; j < GRAINS; j++) {
            const g = s.g[j];
            if (g.age >= g.dur) {
              g.dur = ((0.42 + 0.3 * Math.random()) * sampleRate) | 0;
              g.age = 0;
              g.t0 = p - 0.32 + (Math.random() - 0.5) * 0.3;
            }
            const w = Math.sin((Math.PI * g.age) / g.dur);
            let t = g.t0 + g.age * inv * mul * gsp;
            t -= Math.floor(t / loop) * loop;
            const x = pre + t * sr;
            const i0 = x | 0;
            const fr = x - i0;
            const ww = w * w * gg;
            l += (a[i0] + (a[i0 + 1] - a[i0]) * fr) * ww;
            r += (b[i0] + (b[i0 + 1] - b[i0]) * fr) * ww;
            g.age++;
          }
        }
        oL[i] = l;
        if (oR !== oL) oR[i] = r;
      }
      s.p = p;
      s.mul = mul;
    }

    this.told += n;
    if (this.told >= sampleRate * 0.1) {
      this.told = 0;
      this.port.postMessage({ t: 'pos', pos: this.pos, rate: this.rate, at: currentTime });
    }
    return true;
  }
}

registerProcessor('layers', Layers);
