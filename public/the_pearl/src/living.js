/*
 * Living paintings (2026-12-22, the owner's word: "Living paintings first", after the samples of that day).
 *
 * Two things, both made of the owner's own paintings: nothing here paints a cloud or a tree.
 *
 *   it moves     the clouds of a painting stream and roll, boughs, cloth and hanging ink bend in gusts, ink runs from
 *                a ledge, mist climbs. A cloud is moved by what is light and dark in it, laid back on the painting as a
 *                share (moving over still), so the painting's own colour, its hour (night, dawn), its lamps and its solid things
 *                keep their places and no patched plate is ever seen.
 *   it arrives   a place paints itself on bare paper as he comes: its ink first, wet and soft and then drawn in to the
 *                line, then the grey washes, then the colour. He can walk all the while.
 *
 * A place asks for it in its file (assets/places/<name>.json):
 *   "living": { "speed": [far, near], "rows": [far, near], "roll": 0.14, "relief": 1.3, "curl": 1, "swell": 4, "wind": 1,
 *               "part": [x0, x1, share], "mist": { "k": 0.5, "rows": [y0, y1], "tone": [r, g, b] },
 *               "runs": [[x, y, length, seconds, phase, half width], ...] }     (painting pixels, and pixels a second)
 * and has two pictures beside it, made by tools/living.py: assets/living/<name>-flow.jpg (its clouds' light and dark,
 * 0.5 as they lie broadly) and <name>-map.jpg (R where cloud is, G how far a thing bends, B when the ink comes to it).
 *
 * Addresses: ?living=off the paintings as they were; ?arrive=off no painting-in (tests that need the whole picture at once).
 */
import * as THREE from 'three/webgpu';
import { arrived } from './ahead.js';
import { uniform, texture, vec2, vec3, vec4, float, sin, fract, abs, mix, smoothstep, clamp, max, exp, dot, pow, oneMinus, length, Fn, If } from 'three/tsl';

const Q = new URLSearchParams(typeof location === 'undefined' ? '' : location.search);
export const LIVING = { on: Q.get('living') !== 'off', arrive: Q.get('arrive') !== 'off' && Q.get('living') !== 'off', sec: 4.6 };
const DIR = 'assets/living/';
const RUNS = 6;
const num = (v, d) => (Number.isFinite(v) ? v : d);

// One sheet holds it all, since a picture may read sixteen at once and no more (the shore already reads fourteen): over
// the painting's own width and height its map (R, G, B) and the clouds' light and dark (A); under that the smooth noise.
const PAD = 64, N = 512; // (rows between the two; the noise's side, with a pixel of itself round it, so it tiles)
const pixels = async (url) => {
  const im = new Image();
  im.src = await arrived(url);
  await im.decode();
  const c = document.createElement('canvas');
  c.width = im.naturalWidth;
  c.height = im.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0);
  return g.getImageData(0, 0, c.width, c.height);
};
let noiseP = null;
/** A place's own part of it, or null (it asks for none, or its pictures will not load: the painting then stands still). */
export async function loadLiving(name, info) {
  const o = info?.living;
  if (!LIVING.on || !o || typeof o !== 'object') return null;
  try {
    const [flow, map, noise] = await Promise.all([pixels(`${DIR}${name}-flow.jpg`), pixels(`${DIR}${name}-map.jpg`), (noiseP ??= pixels(`${DIR}noise.png`))]);
    const W = map.width, H = map.height, HH = H + PAD + N + 2;
    const out = new Uint8Array(W * HH * 4), put = new Uint32Array(out.buffer);
    out.set(map.data);
    for (let i = 0; i < W * H; i++) out[i * 4 + 3] = flow.data[i * 4];
    for (let y = 0; y < PAD; y++) put.copyWithin((H + y) * W, (H - 1) * W, H * W);
    const nz = new Uint32Array(noise.data.buffer);
    for (let y = 0; y < N + 2; y++) for (let x = 0; x < N + 2; x++) put[(H + PAD + y) * W + x] = nz[((y + N - 1) % N) * N + ((x + N - 1) % N)];
    const t = new THREE.DataTexture(out, W, HH, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.magFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return { sheet: t, w: W, h: H, o };
  } catch (e) {
    noiseP = null;
    console.warn(`living: ${name} stands still`, e);
    return null;
  }
}

/** The uniforms and the shader's parts (picture.js buildShot). `su` is the shot's own uniforms (size, win). */
export function makeLiving(su) {
  const blank = new THREE.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
  blank.needsUpdate = true;
  const u = {
    sheet: texture(blank), size: uniform(new THREE.Vector2(1, 1)), // (the painting's part of the sheet, in pixels)
    speed: uniform(new THREE.Vector4(4, 15, 250, 800)), // far, near (pixels a second), and the rows they hold at
    form: uniform(new THREE.Vector4(0.14, 1.3, 1, 4)), // roll, relief, curl, swell
    part: uniform(new THREE.Vector4(1e6, 1e6 + 1, 0, 0)), // what stands far to the right slides: from, whole at, share; the frame's way from its right end
    mist: uniform(new THREE.Vector4(0, 0, 1, 0)), // strength, rows
    mistTone: uniform(new THREE.Vector3(0.72, 0.65, 0.55)),
    wind: uniform(1),
    runs: Array.from({ length: RUNS }, () => ({ a: uniform(new THREE.Vector4(0, 0, 1, 10)), b: uniform(new THREE.Vector4(0, 1, 0, 0)) })),
    arr: uniform(2), // how far the place has painted itself (0 bare paper .. ARRIVED whole)
  };
  let now = null;
  const all = u.size.add(vec2(0, PAD + N + 2));
  const nz = (p, s) => u.sheet.sample(vec2(1, u.size.y.add(PAD + 1)).add(fract(p.div(s)).mul(N)).div(all)).level(0);
  const st = (p) => p.div(su.size).clamp(0, 1).mul(u.size).clamp(vec2(0.5), u.size.sub(0.5)).div(all); // (painting pixels to the sheet)
  const self = {
    u,
    get on() {
      return !!now;
    },
    set(L) {
      const was = now;
      now = L || null;
      if (was && was.sheet !== L?.sheet) (u.sheet.value = L?.sheet ?? blank), was.sheet.dispose(); // (a phone keeps one place's sheet, not sixteen; seen again, it is sent again)
      if (!L) return;
      const o = L.o;
      u.sheet.value = L.sheet;
      u.size.value.set(L.w, L.h);
      const sp = o.speed || [4, 15], r = o.rows || [250, 800];
      u.speed.value.set(num(sp[0], 4), num(sp[1], 15), num(r[0], 250), num(r[1], 800));
      u.form.value.set(num(o.roll, 0.14), num(o.relief, 1.3), num(o.curl, 1), num(o.swell, 4));
      u.wind.value = num(o.wind, 1);
      const p = o.part;
      u.part.value.set(...(p ? [p[0], p[1], p[2], 0] : [1e6, 1e6 + 1, 0, 0]));
      const m = o.mist;
      u.mist.value.set(m ? num(m.k, 0.5) : 0, m?.rows?.[0] ?? 0, m?.rows?.[1] ?? 1, 0);
      if (m?.tone) u.mistTone.value.set(...m.tone);
      u.runs.forEach((R, i) => {
        const d = o.runs?.[i];
        R.a.value.set(...(d ? d.slice(0, 4) : [0, 0, 1, 10]));
        R.b.value.set(d ? num(d[4], 0) : 0, d ? num(d[5], 1.2) : 1, d ? 1 : 0, 0);
      });
    },
    get runs() {
      return now?.o.runs?.length ? Math.min(RUNS, now.o.runs.length) : 0;
    },
    get misty() {
      return !!now?.o.mist;
    },
    /** Each frame: how far the frame is from the painting's right end (what slides never runs out of paint there). */
    frame(win) {
      u.part.value.w = Math.min(0, win.x + win.w - su.size.value.x);
    },
    /** How far the painting's pixels are read from where they lie (pixels): the wind, and the far things' slide. */
    move(pp, T) {
      const m = u.sheet.sample(st(pp)).level(0).g;
      const gust = nz(vec2(pp.x.sub(T.mul(95)), pp.y.mul(0.5)), 900).r.mul(1.3);
      const fl = sin(T.mul(5.2).add(pp.x.mul(0.06)).add(pp.y.mul(0.04)));
      const bend = vec2(
        gust.mul(9).add(fl.mul(1.3).mul(gust)),
        gust.mul(-3.5).add(sin(T.mul(1.1).add(pp.x.mul(0.013))).mul(3.2)).add(fl.mul(0.8)),
      ).mul(m).mul(m.mul(0.6).add(0.4)).mul(1.35).mul(u.wind);
      const slide = smoothstep(u.part.x, u.part.y, pp.x).mul(u.part.z).mul(u.part.w);
      return vec2(slide.sub(bend.x), bend.y.negate());
    },
    /** The painting's colour `c` (as painted, before the hour's ink) at pixel p, its clouds moving. */
    air(c, p, T) {
      const mk = u.sheet.sample(st(p)).level(0).r;
      const near = smoothstep(u.speed.z, u.speed.w, p.y);
      const q = p.add(vec2(T.mul(-9), 0));
      const n = (x, y) => nz(q.add(vec2(x, y)).mul(vec2(1, 1.9)), 700).r;
      const curl = vec2(n(0, 14).sub(n(0, -14)), n(-14, 0).sub(n(14, 0))).mul(95);
      const v = vec2(mix(u.speed.x, u.speed.y, near), 0).add(curl.mul(mix(0.2, 0.7, near)).mul(u.form.z));
      const swell = sin(p.x.mul(0.011).add(p.y.mul(0.03)).sub(T.mul(0.55))).mul(mix(0.1, 1, near)).mul(u.form.w);
      // (carried along without ever being stretched: two copies, each put back while it is unseen)
      const per = 5, sd = nz(p, 1400).g.mul(0.35);
      const f1 = fract(T.div(per).add(sd)), f2 = fract(T.div(per).add(sd).add(0.5));
      const at = p.add(vec2(0, swell));
      const a = u.sheet.sample(st(at.sub(v.mul(f1.sub(0.5).mul(per))))).level(0).a, b = u.sheet.sample(st(at.sub(v.mul(f2.sub(0.5).mul(per))))).level(0).a;
      const moving = mix(a, b, abs(f1.mul(2).sub(1))).mul(2).max(0.05), still = u.sheet.sample(st(p)).level(0).a.mul(2).max(0.05);
      const r1 = nz(p.mul(vec2(1, 2.6)).add(vec2(T.mul(-13), swell.mul(3))), 430).r, r2 = nz(p.mul(vec2(1, 3.4)).add(vec2(T.mul(-24), T.mul(3))), 230).g;
      const roll = r1.mul(0.65).add(r2.mul(0.35)).sub(0.5).mul(u.form.x).mul(mix(0.6, 1.5, near));
      let out = c.mul(mix(float(1), pow(moving, u.form.y).div(still).mul(roll.add(1)).clamp(0.55, 1.4), mk));
      if (self.misty) {
        const mi = nz(p.mul(vec2(1, 1.7)).add(vec2(T.mul(-30), T.mul(5))), 620).r.mul(0.6).add(nz(p.mul(vec2(1, 2.2)).add(vec2(T.mul(-46), 0)), 300).g.mul(0.4));
        out = mix(out, u.mistTone, smoothstep(0.25, 1.0, mi).mul(smoothstep(u.mist.y, u.mist.z, p.y)).mul(u.mist.x));
      }
      return out;
    },
    /** Fresh ink running from a ledge: how much of it lies here (0..1). It gathers, falls, slows, and dries before the next. */
    ink(p, T) {
      let all = float(0);
      for (let i = 0; i < self.runs; i++) {
        const { a, b } = u.runs[i];
        const k = fract(T.div(a.w).add(b.x)), y = a.z.mul(oneMinus(exp(k.mul(-5)))), dy = p.y.sub(a.y);
        const d = abs(p.x.sub(a.x).sub(nz(vec2(p.y, a.x.mul(7)), 900).r.sub(0.5).mul(9)));
        const thin = b.y.mul(mix(float(1), float(0.45), dy.div(a.z).clamp(0, 1)));
        const line = oneMinus(smoothstep(thin.sub(0.5), thin.add(0.6), d)).mul(smoothstep(0, 3, dy)).mul(oneMinus(smoothstep(-2, 2, dy.sub(y))));
        const bead = oneMinus(smoothstep(b.y.mul(1.2), b.y.mul(1.9), length(vec2(d, dy.sub(y).mul(0.55))))).mul(smoothstep(0.02, 0.1, k));
        all = max(all, max(line, bead).mul(oneMinus(smoothstep(0.72, 1, k))).mul(b.z));
      }
      return all.mul(0.93);
    },
    /**
     * The place painting itself: `whole` the finished picture here, `at(level)` the painting read `level` steps soft in the
     * hour's ink, `paper` the bare sheet. (Its work is done only while it is on its way.) `past` is 1 on the paper that a
     * moment's band keeps above and below the painting: there is nothing to paint there, so the sheet only takes that
     * paper's tone. (Until 2026-12-23 the painting's last row was painted all the way down it: stripes under the court's
     * meal on a phone, for whoever came to the table before the hall was there.)
     */
    arrive(whole, p, at, paper, past = float(0)) {
      if (!now || !LIVING.arrive) return whole;
      const lum = (c) => dot(c, vec3(0.3, 0.59, 0.11));
      return Fn(() => {
        const out = whole.toVar();
        If(u.arr.lessThan(ARRIVED), () => {
          const T = u.arr, s = st(p);
          const fib = nz(p, 150).b.sub(0.5).mul(0.05).add(nz(p, 46).b.sub(0.5).mul(0.025));
          const e0 = u.sheet.sample(s).level(0).b, w0 = u.sheet.sample(s).level(5).b;
          const e = e0.mul(0.62).add(fib), w = w0.mul(0.55).add(0.3).add(fib), rd = w0.mul(0.2).add(0.78).add(fib);
          const sheet = paper.mul(nz(p, 640).r.mul(0.05).add(0.975)).mul(nz(p, 60).b.mul(0.03).add(0.985));
          const age = T.sub(e), wet = oneMinus(age.div(0.13)).clamp(0, 1);
          const l = lum(at(wet.mul(3.6))), soft = lum(at(float(4.5)));
          // the ink, wet and soft at first, then drawn in to the line; its front carries a dark rim, as a wet edge does
          let c = mix(sheet, vec3(0.13, 0.12, 0.11).add(l.mul(0.62)), smoothstep(0.46, 0.14, l).mul(smoothstep(0, 0.045, age)));
          c = mix(c, vec3(0.25, 0.23, 0.21), exp(age.sub(0.012).div(0.012).mul(age.sub(0.012).div(0.012)).negate()).mul(smoothstep(0.64, 0.25, soft)).mul(0.55));
          // then the grey washes
          const wa = smoothstep(0, 0.13, T.sub(w)), g = at(oneMinus(wa).mul(4)), gl = lum(g), wr = T.sub(w).sub(0.02).div(0.016);
          c = mix(c, mix(vec3(gl.mul(1.06), gl, gl.mul(0.91)), g, 0.35), wa).mul(oneMinus(exp(wr.mul(wr).negate()).mul(0.08)));
          // then the colour, and everything else the place has
          out.assign(mix(mix(c, whole, smoothstep(0, 0.12, T.sub(rd))), mix(sheet, whole, smoothstep(0.35, 0.95, T)), past));
        });
        return out;
      })();
    },
    /** 1 once the painting is there (what is read from it round a figure's outline waits for this). */
    get there() {
      return now && LIVING.arrive ? smoothstep(0.95, ARRIVED, u.arr) : float(1);
    },
    /** True: the sheet stays bare (the title is still over it: main.js). */
    wait: false,
    /** Bare paper now; tick() paints. */
    begin() {
      if (now && LIVING.arrive) u.arr.value = 0;
    },
    whole() {
      u.arr.value = ARRIVED + 1;
    },
    tick(dt) {
      if (!self.wait && u.arr.value < ARRIVED) u.arr.value = Math.min(ARRIVED + 0.01, u.arr.value + dt / LIVING.sec);
    },
    get arriving() {
      return u.arr.value < ARRIVED;
    },
  };
  return self;
}
export const ARRIVED = 1.13;
// (the bare sheet: the tone of the paper that lies between rooms (ui.js, #pp-veil), so one becomes the other)
export const SHEET_TONE = [0.835, 0.785, 0.68];
