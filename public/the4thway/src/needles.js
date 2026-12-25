import * as THREE from 'three';
import { stoneMap } from './stone.js';

/*
 * The needle towers of the lotus's avenue, and the city round the lake inside it: gothic stone, in stages that step
 * inward, a buttress up every corner, a pinnacle on every buttress, steep gables on the faces, and a long spire set
 * with crockets. Shape is modelled; what is small and many (the lancet windows with their depth and the light
 * behind them, the blind arcade under each ledge, sills and mouldings) is drawn in the stone's shader from two
 * marks that every corner carries:
 *   wall: on a wall, metres along the face from its middle, metres above its foot, its width, its height;
 *         on other stone, how much lamplight lies on it, how shaded it is, metres from its middle, half its width
 *   kind: 0 plain stone, 1 a wall with windows, 2 a face of a spire, 3 a gable; and a number of its own (its fraction),
 *         2 more when a lamp stands on the ledge at its foot.
 */

/** Collects flat faces: each with its own normal. */
export class Masonry {
  constructor() {
    this.pos = [];
    this.nor = [];
    this.wall = [];
    this.kind = [];
  }
  tri(a, b, c, wa, wb, wc, kind = 0, seed = 0) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz);
    if (l < 1e-9) return;
    (nx /= l), (ny /= l), (nz /= l);
    for (const [p, w] of [[a, wa], [b, wb], [c, wc]]) {
      this.pos.push(p[0], p[1], p[2]);
      this.nor.push(nx, ny, nz);
      this.wall.push(w[0], w[1], w[2], w[3]);
      this.kind.push(kind, seed);
    }
  }
  quad(a, b, c, d, wa, wb, wc, wd, kind, seed) {
    if (kind === 0) {
      // (plain stone knows how wide it is, so that its edges can be found)
      const lo = 0.5 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), hi = 0.5 * Math.hypot(c[0] - d[0], c[1] - d[1], c[2] - d[2]);
      (wa = [wa[0], wa[1], -lo, lo]), (wb = [wb[0], wb[1], lo, lo]), (wc = [wc[0], wc[1], hi, hi]), (wd = [wd[0], wd[1], -hi, hi]);
    }
    this.tri(a, b, c, wa, wb, wc, kind, seed);
    this.tri(a, c, d, wa, wc, wd, kind, seed);
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('wall', new THREE.Float32BufferAttribute(this.wall, 4));
    g.setAttribute('kind', new THREE.Float32BufferAttribute(this.kind, 2));
    return g;
  }
}

const TAU = Math.PI * 2;

/**
 * One tower into M. at: { x, z, h (to its tip), w (its foot's radius), turn (the way one face looks) }.
 * detail: 2 for the ones you walk past, 1 behind them, 0 for a far city. style: 0 a buttress up every corner,
 * 1 four slender turrets round it, 2 a square foot under an eight-sided shaft; broken: no spire, only what is left.
 * Lamps standing on its ledges go into `lamps` as [x, y, z, seed].
 */
export const needleTower = (M, r, lamps, { x, z, h, w, turn = 0, detail = 2, style = 0, broken = false, stages = 0, base = 0 }) => {
  const P = (a, rad, y) => [x + Math.sin(a) * rad, base + y, z + Math.cos(a) * rad];
  const PLAIN = [0, 0, 0, 0];
  const plain = (glow, ao) => [glow, ao, 0, 0];

  /** Straight walls between two heights; N faces; a radius is to the corners. */
  const walls = (N, r0, y0, r1, y1, lit = null) => {
    const seeds = [];
    for (let i = 0; i < N; i++) {
      const a0 = turn + ((i - 0.5) / N) * TAU, a1 = turn + ((i + 0.5) / N) * TAU;
      const k = Math.sin(Math.PI / N), W0 = r0 * k, W1 = r1 * k, W = W0 + W1, H = y1 - y0;
      const seed = r() * 0.999 + (lit?.[i] ? 2 : 0);
      seeds.push(seed);
      M.quad(P(a0, r0, y0), P(a1, r0, y0), P(a1, r1, y1), P(a0, r1, y1), [-W0, 0, W, H], [W0, 0, W, H], [W1, H, W, H], [-W1, H, W, H], 1, seed);
    }
    return seeds;
  };
  /** Mouldings: rings of plain stone along a profile of [radius, height, glow, ao]. */
  const rings = (N, profile) => {
    for (let j = 0; j + 1 < profile.length; j++) {
      const [ra, ya, ga = 0, oa = 0] = profile[j], [rb, yb, gb = 0, ob = 0] = profile[j + 1];
      for (let i = 0; i < N; i++) {
        const a0 = turn + ((i - 0.5) / N) * TAU, a1 = turn + ((i + 0.5) / N) * TAU;
        M.quad(P(a0, ra, ya), P(a1, ra, ya), P(a1, rb, yb), P(a0, rb, yb), plain(ga, oa), plain(ga, oa), plain(gb, ob), plain(gb, ob), 0, 0);
      }
    }
  };
  /** A pier standing out from the middle along `a`: its inner and outer reach, half its width, foot and head. */
  const pier = (a, r0, r1, hw, y0, y1, r1top = r1, y1out = y1) => {
    const s = Math.sin(a), c = Math.cos(a);
    const Q = (rad, side, y) => [x + s * rad + c * side, base + y, z + c * rad - s * side];
    M.quad(Q(r1, -hw, y0), Q(r1, hw, y0), Q(r1top, hw, y1out), Q(r1top, -hw, y1out), plain(0.25, 0), plain(0.25, 0), PLAIN, PLAIN, 0, 0);
    M.quad(Q(r1, hw, y0), Q(r0, hw, y0), Q(r0, hw, y1), Q(r1top, hw, y1out), plain(0.5, 0), plain(0.5, 0.2), PLAIN, PLAIN, 0, 0);
    M.quad(Q(r0, -hw, y0), Q(r1, -hw, y0), Q(r1top, -hw, y1out), Q(r0, -hw, y1), plain(0.5, 0.2), plain(0.5, 0), PLAIN, PLAIN, 0, 0);
    // where it stands out over nothing it grows out of the wall on a corbel (it was a cut-off end, seen from below)
    const yc = y0 - (r1 - r0) * 0.75;
    M.quad(Q(r0, -hw, yc), Q(r0, hw, yc), Q(r1, hw, y0), Q(r1, -hw, y0), plain(0.1, 0.4), plain(0.1, 0.4), PLAIN, PLAIN, 0, 0);
    M.tri(Q(r1, hw, y0), Q(r0, hw, yc), Q(r0, hw, y0), PLAIN, PLAIN, PLAIN, 0, 0);
    M.tri(Q(r0, -hw, y0), Q(r0, -hw, yc), Q(r1, -hw, y0), PLAIN, PLAIN, PLAIN, 0, 0);
    // its weathering: the slope that carries the rain off
    M.quad(Q(r1top, -hw, y1out), Q(r1top, hw, y1out), Q(r0, hw, y1), Q(r0, -hw, y1), PLAIN, PLAIN, PLAIN, PLAIN, 0, 0);
  };
  /** A small spire on a square shaft. */
  const pinnacle = (a, rad, hw, y0, shaft, tall) => {
    const cx = x + Math.sin(a) * rad, cz = z + Math.cos(a) * rad;
    const C = (k, q, y) => [cx + Math.sin(a + (k + 0.5) * (TAU / 4)) * q * Math.SQRT2, base + y, cz + Math.cos(a + (k + 0.5) * (TAU / 4)) * q * Math.SQRT2];
    for (let k = 0; k < 4; k++) {
      if (shaft > 0) M.quad(C(k - 1, hw, y0), C(k, hw, y0), C(k, hw, y0 + shaft), C(k - 1, hw, y0 + shaft), plain(0.35, 0), plain(0.35, 0), PLAIN, PLAIN, 0, 0);
      if (detail > 1) {
        // a drip-stone under the point
        M.quad(C(k - 1, hw, y0 + shaft), C(k, hw, y0 + shaft), C(k, hw * 1.35, y0 + shaft + hw * 0.4), C(k - 1, hw * 1.35, y0 + shaft + hw * 0.4), PLAIN, PLAIN, PLAIN, PLAIN, 0, 0);
      }
      const q = detail > 1 ? hw * 1.35 : hw, yy = y0 + shaft + (detail > 1 ? hw * 0.4 : 0);
      M.tri(C(k - 1, q, yy), C(k, q, yy), [cx, base + yy + tall, cz], PLAIN, PLAIN, PLAIN, 0, 0);
    }
  };
  /** The long spire, a little hollow in its line, with buds of stone up its ribs. */
  const spire = (N, r0, y0, tall, buds) => {
    const at = (k) => r0 * (1 - k) * (1 - 0.32 * Math.sin(Math.PI * k));
    const seg = detail ? 4 : 2, seed = r() * 0.999;
    for (let j = 0; j < seg; j++) {
      const k0 = j / seg, k1 = (j + 1) / seg, ra = at(k0), rb = at(k1), ya = y0 + tall * k0, yb = y0 + tall * k1;
      for (let i = 0; i < N; i++) {
        const a0 = turn + ((i - 0.5) / N) * TAU, a1 = turn + ((i + 0.5) / N) * TAU, s = Math.sin(Math.PI / N);
        const wa = [ra * s, k0 * tall, 2 * ra * s, tall], wb = [rb * s, k1 * tall, 2 * rb * s, tall];
        M.quad(P(a0, ra, ya), P(a1, ra, ya), P(a1, rb, yb), P(a0, rb, yb), [-wa[0], wa[1], wa[2], wa[3]], wa, wb, [-wb[0], wb[1], wb[2], wb[3]], 2, (seed + i * 0.137) % 1);
      }
    }
    if (buds > 0) {
      const n = Math.max(3, Math.floor(tall / buds));
      for (let i = 0; i < N; i += detail > 1 ? 1 : 2) {
        const a = turn + ((i + 0.5) / N) * TAU;
        for (let j = 1; j < n; j++) {
          const k = (j + (i % 2) * 0.35) / n, rad = at(k), y = y0 + tall * k, q = 0.1 + 0.13 * (1 - k) * Math.min(1.6, r0);
          const s = Math.sin(a), c = Math.cos(a);
          const L = [x + s * rad - c * q, base + y, z + c * rad + s * q], R = [x + s * rad + c * q, base + y, z + c * rad - s * q];
          const O = [x + s * (rad + q * 2.3), base + y + q * 1.5, z + c * (rad + q * 2.3)], T = P(a, at(k) * 0.96, y + q * 2.4);
          M.tri(L, R, O, PLAIN, PLAIN, PLAIN, 0, 0);
          M.tri(R, T, O, PLAIN, PLAIN, PLAIN, 0, 0);
          M.tri(T, L, O, PLAIN, PLAIN, PLAIN, 0, 0);
        }
      }
    }
  };
  /** A steep gable against a face, over the ledge. */
  const gable = (a, rad, hw, y0, tall, out) => {
    const s = Math.sin(a), c = Math.cos(a);
    const Q = (d, side, y) => [x + s * d + c * side, base + y, z + c * d - s * side];
    const f = rad + out, A = Q(f, -hw, y0), B = Q(f, hw, y0), T = Q(f, 0, y0 + tall);
    M.tri(A, B, T, [-hw, 0, hw, tall], [hw, 0, hw, tall], [0, tall, hw, tall], 3, r() * 0.999);
    M.quad(B, Q(rad - 0.2, hw, y0), Q(rad - 0.2, 0, y0 + tall), T, PLAIN, PLAIN, PLAIN, PLAIN, 0, 0);
    M.quad(Q(rad - 0.2, -hw, y0), A, T, Q(rad - 0.2, 0, y0 + tall), PLAIN, PLAIN, PLAIN, PLAIN, 0, 0);
  };

  const n = stages || 3 + Math.floor(r() * 3);
  const body = broken ? h * 0.8 : h * (0.5 + 0.1 * r());
  // the stages grow shorter as they rise, each by its own measure
  const share = Array.from({ length: n }, (_, k) => (1 - k * 0.1) * (0.8 + 0.4 * r())), sum = share.reduce((a, b) => a + b, 0);
  const IN = 0.93; // each wall leans in a little
  let y = 0, ww = w;
  if (detail) {
    // steps standing in the water
    rings(8, [[w * 1.42, -0.8], [w * 1.42, 0.42], [w * 1.28, 0.5], [w * 1.28, 0.95], [w * 1.14, 1.05], [w * 1.12, 1.35], [w * 0.98, 1.5, 0, 0.3]]);
    y = 1.4;
  } else y = -1;
  for (let k = 0; k < n; k++) {
    const N = style === 2 && k === 0 ? 4 : 8;
    const R = N === 4 ? ww * 1.18 : ww, th = (share[k] / sum) * (body - (k ? 0 : y)), top = y + th;
    const R1 = R * IN, lit = Array.from({ length: N }, () => r() < (k ? 0.42 : 0.3));
    const face = R * Math.cos(Math.PI / N), face1 = R1 * Math.cos(Math.PI / N);
    walls(N, R, y, R1, top, lit);
    // the ledge: a hollow, a round, a drip, and the sloping top the next stage stands on
    const next = ww * (style === 2 && k === 0 ? 0.86 : 0.8);
    const up = r() < 0.55 ? 0.5 : 0.1;
    if (detail) rings(N, [[R1, top - 0.34, 0, 0.6], [R1 + 0.2, top - 0.12, 0, 0.5], [R1 + 0.42, top, 0, 0.1], [R1 + 0.46, top + 0.2], [R1 + 0.3, top + 0.3, up], [next * 0.9, top + 0.55, up, 0.35]]);
    else rings(N, [[R1, top - 0.6, 0, 0.6], [R1 * 1.07, top], [R1 * 1.07, top + 0.4], [next * 0.9, top + 0.8]]);
    // the corners
    if (detail) {
      const step = style === 1 && N === 8 ? 2 : 1;
      const bw = Math.max(0.17, R * 0.105), out = 0.34 + R * 0.16;
      for (let i = 0; i < N; i += step) {
        const a = turn + ((i + 0.5) / N) * TAU;
        const mid = y + th * (0.5 + 0.14 * r());
        pier(a, R * 0.9, R + out, bw, k ? y : -0.8, mid + 0.5, R + out, mid); // (the lowest stand in the water, before the steps)
        pier(a, R1 * 0.9, R1 + out * 0.55, bw * 0.82, mid - 0.1, top - 0.3, R1 + out * 0.55, top - 0.75);
        const tall = (1.5 + 1.6 * r()) * (0.7 + R * 0.14);
        pinnacle(a, R1 + 0.16, bw * 0.95, top + 0.18, 0.5 + tall * 0.22, tall);
      }
    }
    if (detail && N === 8 && r() < 0.75) for (let i = style === 1 ? 0 : i0(r); i < 8; i += 2) gable(turn + (i / 8) * TAU, face1, face1 * 0.36, top + 0.28, face1 * (0.75 + 0.3 * r()), 0.24);
    // lamps on the ledge at the foot of some faces: they light the wall above them
    if (lamps && detail) lit.forEach((on, i) => {
      if (!on) return;
      const a = turn + (i / N) * TAU, side = (r() - 0.5) * R * 0.34, s = Math.sin(a), c = Math.cos(a), d = face + (k ? 0.24 : 0.36);
      lamps.push([x + s * d + c * side, base + y + (k ? 0.42 : 0.24), z + c * d - s * side, r()]);
    });
    // slender turrets that climb past two stages and end in needles of their own
    if (style === 1 && k === 1 && detail) {
      for (let i = 1; i < 8; i += 2) {
        const a = turn + ((i + 0.5) / 8) * TAU, cx = Math.sin(a) * (R + 0.2), cz = Math.cos(a) * (R + 0.2), tr = 0.3 + R * 0.13;
        needleTurret(M, x + cx, z + cz, base, a, tr, y - th * 0.35, top + th * (0.35 + 0.3 * r()), (1.6 + r()) * R, r);
      }
    }
    y = top + (detail ? 0.45 : 0.6);
    ww = next;
  }
  if (!broken) {
    spire(8, ww * 0.96, y - 0.1, h - y, detail > 1 ? 1.15 : detail ? 2.1 : 0);
    // a finial: the tip carries a bud
    if (detail > 1) pinnacle(turn, 0, 0.09, h - 0.9, 0.1, 0.9);
  } else if (detail) {
    // what is left of the next stage: walls of uneven height
    const N = 8, s = Math.sin(Math.PI / N) * ww;
    let last = 1 + 3 * r();
    const first = last;
    for (let i = 0; i < N; i++) {
      const a0 = turn + ((i - 0.5) / N) * TAU, a1 = turn + ((i + 0.5) / N) * TAU, now = i === N - 1 ? first : 0.5 + 4.5 * r() * r(), W = [2 * s, 9];
      M.quad(P(a0, ww, y - 0.3), P(a1, ww, y - 0.3), P(a1, ww * 0.98, y + now), P(a0, ww * 0.98, y + last), PLAIN, PLAIN, PLAIN, PLAIN, 0, 0);
      M.quad(P(a1, ww * 0.8, y - 0.3), P(a0, ww * 0.8, y - 0.3), P(a0, ww * 0.8, y + last), P(a1, ww * 0.8, y + now), PLAIN, PLAIN, PLAIN, PLAIN, 0, 0);
      M.quad(P(a0, ww * 0.98, y + last), P(a1, ww * 0.98, y + now), P(a1, ww * 0.8, y + now), P(a0, ww * 0.8, y + last), PLAIN, PLAIN, PLAIN, PLAIN, 0, 0);
      last = now;
    }
  }
};
const i0 = (r) => (r() < 0.5 ? 0 : 1);

/** A slender six-sided turret with a needle of its own. */
const needleTurret = (M, x, z, base, turn, rad, y0, y1, tall, r) => {
  const Z = [0, 0, 0, 0], P = (i, q, y) => [x + Math.sin(turn + ((i + 0.5) / 6) * TAU) * q, base + y, z + Math.cos(turn + ((i + 0.5) / 6) * TAU) * q];
  for (let i = 0; i < 6; i++) {
    const W = rad, H = y1 - y0, seed = r() * 0.999;
    M.tri(P(i - 1, rad, y0), [x, base + y0 - rad * 2.6, z], P(i, rad, y0), Z, Z, Z, 0, 0); // it grows out of the wall on a corbel
    M.quad(P(i - 1, rad, y0), P(i, rad, y0), P(i, rad, y1), P(i - 1, rad, y1), [-W / 2, 0, W, H], [W / 2, 0, W, H], [W / 2, H, W, H], [-W / 2, H, W, H], 2, seed);
    M.quad(P(i - 1, rad, y1), P(i, rad, y1), P(i, rad * 1.35, y1 + 0.3), P(i - 1, rad * 1.35, y1 + 0.3), Z, Z, Z, Z, 0, 0);
    M.tri(P(i - 1, rad * 1.35, y1 + 0.3), P(i, rad * 1.35, y1 + 0.3), [x, base + y1 + 0.3 + tall, z], Z, Z, Z, 0, 0);
  }
};

/**
 * What is left of a wall in the towers' stone: an arc round (x, z) from one angle to another, its head gone block by
 * block, a buttress at every fifth yard. rad: its inner face; tall: about how high it still stands.
 */
export const brokenWall = (M, r, { x, z, rad, thick, from, to, tall, foot = -0.8 }) => {
  const Z = [0, 0, 0, 0], F = [0, 0.45, 0, 0], n = Math.round(((to - from) * rad) / 1.5), P = (k, q, y) => [x + Math.sin(from + ((to - from) * k) / n) * q, y, z + Math.cos(from + ((to - from) * k) / n) * q];
  const R = rad + thick, turnA = r() * 6, turnB = r() * 6;
  const high = Array.from({ length: n }, (_, k) => 0.44 * Math.round((tall * (1 + 0.16 * Math.sin(k * 0.55 + turnA) + 0.1 * Math.sin(k * 1.7 + turnB)) + 1.5 * (r() - 0.5)) / 0.44));
  high.forEach((h, k) => {
    const T = [Z, Z, Z, Z, 0, 0];
    M.quad(P(k, R, foot), P(k + 1, R, foot), P(k + 1, R, h), P(k, R, h), F, F, Z, Z, 0, 0);
    M.quad(P(k + 1, rad, foot), P(k, rad, foot), P(k, rad, h), P(k + 1, rad, h), F, F, Z, Z, 0, 0);
    M.quad(P(k, R, h), P(k + 1, R, h), P(k + 1, rad, h - 0.12), P(k, rad, h - 0.12), ...T);
    // where it stands higher than the next, the broken end shows
    const before = k ? high[k - 1] : foot, after = k < n - 1 ? high[k + 1] : foot;
    if (before < h) M.quad(P(k, rad, before), P(k, R, before), P(k, R, h), P(k, rad, h), ...T);
    if (after < h) M.quad(P(k + 1, R, after), P(k + 1, rad, after), P(k + 1, rad, h), P(k + 1, R, h), ...T);
    if (k % 3) return;
    const a = k + 0.32, b = k + 0.68, top = Math.min(h - 0.5, 3.6 + 1.2 * r()), O = R + 0.75;
    M.quad(P(a, O, foot), P(b, O, foot), P(b, O, top - 0.8), P(a, O, top - 0.8), F, F, Z, Z, 0, 0);
    M.quad(P(b, O, foot), P(b, R, foot), P(b, R, top), P(b, O, top - 0.8), F, F, Z, Z, 0, 0);
    M.quad(P(a, R, foot), P(a, O, foot), P(a, O, top - 0.8), P(a, R, top), F, F, Z, Z, 0, 0);
    M.quad(P(a, O, top - 0.8), P(b, O, top - 0.8), P(b, R, top), P(a, R, top), ...T);
  });
};

/** The windows, shared by the near towers' shader and the far city's. */
export const LANCETS = /* glsl */ `
  float towH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  // how far outside a lancet: straight jambs a either side of the middle from the sill up, then two arcs that meet in a point
  float lancet(vec2 q, float a, float sill, float spring) {
    float x = abs(q.x);
    return q.y > spring ? length(vec2(x + a, q.y - spring)) - 2.0 * a : max(x - a, sill - q.y);
  }
  float towN1(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(towH(i), towH(i + vec2(1, 0)), f.x), mix(towH(i + vec2(0, 1)), towH(i + vec2(1, 1)), f.x), f.y); }
  // how much of a pixel an opening fills (px: metres a pixel covers; wide: the opening's width)
  float towC(float d, float px, float wide) { return clamp(0.5 - d / px, 0.0, 1.0) * min(1.0, wide / px); }
`;

/**
 * The avenue's stone, dull all over: of what a lamp gives it only the plain part is worked out, no gleam (that was
 * a third of what the towers cost, and not to be seen). U: { low, dim, time }: the ending's hush, the forest's
 * dimming, the clock.
 * Every face here is flat, so the stone's map (stone.js) is laid on along the face itself: two looks at it where a
 * rounded stone needs six. In the water's mirror (the only eye below the water) what the ripples would blur anyway
 * is left out.
 */
export const needleMaterial = (color, U) => {
  const m = new THREE.MeshLambertMaterial({ color });
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, { stoneMap: { value: stoneMap() }, towLow: U.low, towDim: U.dim, towTime: U.time });
    const put = (k, from, to) => {
      if (!sh[k].includes(from)) throw new Error('needles: not in the shader: ' + from);
      sh[k] = sh[k].replace(from, to);
    };
    put('vertexShader', '#include <common>', '#include <common>\nattribute vec4 wall; attribute vec2 kind; varying vec4 vWall; varying vec2 vKind; varying vec3 vTowP; varying vec3 vTowN;');
    put('vertexShader', '#include <project_vertex>', `#include <project_vertex>
      vWall = wall; vKind = kind;
      vTowP = cameraPosition + transpose(mat3(viewMatrix)) * mvPosition.xyz;
      vTowN = transpose(mat3(viewMatrix)) * transformedNormal;`);
    put('fragmentShader', '#include <common>', `#include <common>
      varying vec4 vWall; varying vec2 vKind; varying vec3 vTowP; varying vec3 vTowN;
      uniform sampler2D stoneMap; uniform float towLow; uniform float towDim; uniform float towTime;
      ${LANCETS}
      vec3 towE = vec3(0.0), towN = vec3(0.0); // light it gives; how its face is turned by relief and mouldings (world)
      float towTone = 0.5, towWet = 0.0, towEdge = 0.0;
      const vec3 TOW_WARM = vec3(1.0, 0.44, 0.13);
      const vec3 TOW_MOON = vec3(0.0, 0.40614, -0.91381);`);
    put('fragmentShader', '#include <color_fragment>', `#include <color_fragment>
      {
        vec3 P = vTowP, N = normalize(vTowN);
        bool mirrored = cameraPosition.y < 0.0, level = abs(N.y) > 0.75;
        // along the face, and up it; px: metres a pixel covers
        vec3 T = level ? vec3(1.0, 0.0, 0.0) : normalize(vec3(N.z, 0.0, -N.x) + 1e-6), B = level ? vec3(0.0, 0.0, 1.0) : cross(N, T);
        vec2 p = vec2(dot(P, T), level ? P.z : P.y), gx = dFdx(p), gy = dFdy(p);
        float px = max(length(gx), length(gy)) + 1e-4, away = dot(P, N);
        float high = mix(1.0, 0.02 + 0.98 * smoothstep(16.0, 3.0, P.y), towLow);
        float seed = fract(vKind.y), lamp = step(1.5, vKind.y);

        // the stone: broad stains, then chips and cracks, then from close by its crystals
        vec4 s2 = texture2D(stoneMap, p * 0.057 + away * vec2(0.37, 0.21)), s1 = s2;
        if (!mirrored) s1 = texture2D(stoneMap, p * 0.3 + away * vec2(0.13, 0.41));
        vec2 slope = (s1.gb - 0.502) + 0.35 * (s2.gb - 0.502);
        towTone = s1.r * 0.6 + s2.r * 0.4;
        float near = mirrored ? 0.0 : smoothstep(9.0, 2.5, distance(P, cameraPosition));
        if (near > 0.0) {
          vec4 f = textureGrad(stoneMap, p * 1.9, gx * 1.9, gy * 1.9);
          slope += (f.gb - 0.502) * near * 0.4;
          towTone += (f.r - 0.5) * near * 0.8;
        }
        towTone = clamp(towTone, 0.06, 1.0);
        diffuseColor.rgb = diffuseColor.rgb * mix(1.0, towTone * 2.0, 0.85) + 0.007;
        // the water it stands in: a dark band it has soaked, slime at the foot; lichen in the dry
        towWet = 1.0 - smoothstep(0.12, max(0.2, 0.36 + 0.9 * (s2.r - 0.4) + 0.25 * (s1.r - 0.5)), P.y);
        if (!mirrored) {
        float moss = 0.35 * max(s1.a * smoothstep(0.42, 0.56, s2.r), s2.a * 0.8 * smoothstep(0.4, 0.55, s1.r)) * (1.0 - towWet);
        diffuseColor.rgb = mix(diffuseColor.rgb, (dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * 1.3 + 0.018) * vec3(0.98, 1.06, 0.92), moss * 0.75);
        diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.2, 0.25, 0.2), vec3(0.42), smoothstep(0.02, 0.2, P.y)), towWet);
        // soot and rain: darker in streaks that hang from the ledges
        if (!level) diffuseColor.rgb *= 0.66 + 0.5 * towN1(vec2(p.x * 1.9 + away, P.y * 0.13));
        } else diffuseColor.rgb *= mix(0.9, 0.4, towWet);
        towN -= (T * slope.x + B * slope.y) * 3.4 * (1.0 - 0.6 * towWet);

        // laid in courses, no two of a height, each block a shade of its own, its edges worn round and the joints
        // sunk. From twenty metres off it is one wall again: a grid of joints would make it brick
        if (px < 0.05 && !mirrored && !level) {
          float seen = smoothstep(0.05, 0.016, px), ch = 0.68, y = P.y + 0.17 * sin(P.y * 1.63 + away * 0.7), row = floor(y / ch), len = ch * (1.3 + 1.1 * towH(vec2(row, 2.7)));
          float at = p.x / len + towH(vec2(row, 9.1)) * 7.0, fy = fract(y / ch), fx = fract(at);
          float jy = (0.5 - abs(fy - 0.5)) * ch, jx = (0.5 - abs(fx - 0.5)) * len, j = min(jx, jy) + (s1.r - 0.5) * 0.03, w = 0.007 + px * 0.5;
          float joint = (1.0 - smoothstep(w * 0.6, w * 1.6, j)) * seen, block = towH(vec2(floor(at), row) + 3.3);
          diffuseColor.rgb *= (1.0 + (0.42 * block - 0.21) * seen) * (1.0 - 0.62 * joint);
          towN += (vec3(towH(vec2(block, 1.0)), towH(vec2(block, 2.0)), towH(vec2(block, 3.0))) - 0.5) * 0.14 * seen;
          towN += (jx < jy ? T * sign(fx - 0.5) : B * sign(fy - 0.5)) * smoothstep(0.05, 0.0, j) * 0.55 * smoothstep(0.02, 0.006, px);
        }
        // the corners of walls, buttresses and spires, worn round: those that turn to the moon catch it
        bool plain = vKind.x < 0.5;
        float across = plain ? vWall.z : vWall.x, wide = plain ? vWall.w : 0.5 * vWall.z * (vKind.x < 1.5 ? 1.036 - 0.072 * vWall.y / max(vWall.w, 1e-3) : 1.0);
        if (vKind.x < 2.5 && wide > 0.0 && !level && !mirrored) {
          float e = wide - abs(across), worn = towN1(vec2(P.y * 1.3 + away * 3.0, wide * 31.0));
          towEdge = max(dot(normalize(N + T * sign(across)), TOW_MOON), 0.0) * (1.0 - smoothstep(0.0, 0.03 + 0.05 * worn + px, e)) * min(1.0, 0.08 / px) * (0.25 + 1.1 * worn);
        }

        vec3 stone = diffuseColor.rgb;
        if (plain) {
          diffuseColor.rgb *= 1.0 - 0.75 * vWall.y;
          towE += stone * TOW_WARM * vWall.x * 0.9 * high * smoothstep(-0.2, 0.7, 0.5 + 0.5 * N.y);
        } else if (vKind.x > 2.5) {
          // a gable: a raised coping along its two slopes, and an opening cut through the middle, with light behind some
          float slope3 = (vWall.z * (1.0 - vWall.y / vWall.w) - abs(vWall.x)) * vWall.w / length(vWall.zw);
          float cop = smoothstep(0.2, 0.16, slope3), under = smoothstep(0.34, 0.2, slope3) * (1.0 - cop);
          vec2 q = vec2(abs(vWall.x), vWall.y - 0.33 * vWall.w);
          float R = 0.2 * vWall.z, hole3 = min(min(length(q - vec2(R * 0.9, 0.0)), length(q - vec2(0.0, R * 1.45))), length(q)) - R;
          float hole = towC(hole3, px, 2.0 * R), lit = step(0.6, seed);
          diffuseColor.rgb *= (1.0 + 0.3 * cop - 0.45 * under) * (1.0 - hole);
          // (deep in it the light, at its lip the dark of the wall's thickness)
          towE += TOW_WARM * lit * (hole * (0.25 + 0.8 * smoothstep(0.0, -0.6 * R, hole3)) + stone * (1.0 - hole) * 1.2 * exp(-max(hole3, 0.0) * 5.0)) * high;
          towE += stone * TOW_WARM * 0.35 * exp(-vWall.y * 1.2) * high;
          towN *= 1.0 - hole;
        } else {
          bool shaft = vKind.x < 1.5;
          // the wall's plan: bays across, storeys up; the last metre under the ledge is a blind arcade
          float top = shaft ? 0.95 : 0.0, H = vWall.w - top;
          float bays = shaft ? max(1.0, floor((vWall.z - 0.25) / 1.5)) : 1.0;
          float cw = vWall.z / bays, tall = shaft ? 3.1 + 2.6 * fract(seed * 7.31 + vWall.w * 0.37) : 3.6;
          float rows = max(1.0, floor(H / tall)), ch = H / rows;
          vec2 m = vec2(vWall.x + 0.5 * vWall.z, vWall.y);
          vec2 id = vec2(clamp(floor(m.x / cw), 0.0, bays - 1.0), clamp(floor(m.y / ch), 0.0, rows - 1.0));
          vec2 q = vec2(m.x - (id.x + 0.5) * cw, m.y - (id.y + 0.46) * ch);
          float who = towH(id * 3.7 + seed * 91.0), a = shaft ? min(0.4, cw * 0.25) : min(0.15, vWall.z * 0.16);
          float sill = -0.33 * ch, spring = shaft ? 0.2 * ch - a * 0.6 : 0.0;
          // some bays hold no window; few of them are lit high up, more near the water, and in clusters
          float crowd = towH(vec2(floor(seed * 13.0), floor(P.y / 7.0)));
          float has = step(shaft ? 0.12 : 0.45, who);
          float lit = step(1.0 - (shaft ? mix(0.82, 0.3, smoothstep(5.0, 40.0, P.y)) : 0.4) * (0.45 + 0.75 * crowd), fract(who * 57.3)) * has;
          float d = lancet(q, a, sill, spring);
          float hole = has * towC(d, px, 2.0 * a);
          // (bare wall, out of reach of any window's light, is most of a tower: it goes no further)
          if (has > 0.5 && d < 1.5) {
          float breath = 0.86 + 0.14 * sin(towTime * (0.7 + 2.0 * who) + who * 60.0);
          vec3 V = normalize(cameraPosition - P);
          vec2 v = vec2(dot(V, T), dot(V, B)) / max(dot(V, N), 0.14);
          vec2 g = q - v * (shaft ? 0.55 : 0.2);
          // the light behind it: a flame on the sill, its glow on the old glass, dying upward to the dark of the room
          vec2 f = g - vec2((fract(who * 91.0) - 0.5) * a, sill + 0.34);
          float flame = exp(-dot(f * vec2(7.0, 3.2), f * vec2(7.0, 3.2)) * 1.6) * smoothstep(0.35, 0.05, px);
          float glow = 0.08 + 0.92 * exp(-length(f * vec2(1.2, 0.85)) * 1.55);
          vec3 pane = mix(vec3(0.007, 0.0095, 0.015) * (0.6 + 1.6 * towN1(g * 3.0 + who * 40.0)), mix(vec3(1.0, 0.27, 0.045), vec3(1.0, 0.54, 0.2), glow) * glow * 1.6 + vec3(1.0, 0.75, 0.42) * flame * 3.4, lit * breath);
          if (shaft && !mirrored) {
            // tracery, set half way in: two narrow lights and a ring above them; and the leads of the glass
            vec2 k = q - v * 0.3;
            float b = 0.5 * a, bars = min(lancet(vec2(abs(k.x) - b, k.y), b - 0.035, sill, spring - 0.25 * a), length(k - vec2(0.0, spring + 0.92 * a)) - 0.34 * a);
            pane *= mix(1.0, clamp(0.5 - bars / max(px, 0.012), 0.06, 1.0), min(1.0, 0.075 / px));
            float leads = smoothstep(0.018, 0.008, abs(fract((g.x + g.y) / 0.17) - 0.5) * 0.17) + smoothstep(0.018, 0.008, abs(fract((g.x - g.y) / 0.17) - 0.5) * 0.17);
            pane *= 1.0 - smoothstep(0.05, 0.012, px) * 0.4 * min(leads, 1.0) * (1.0 - flame);
          }
          float glass = towC(lancet(g, a, sill, spring), px, 2.0 * a);
          // the thickness of the wall, seen at a slant: lit from inside, most by the sill, and dark where it meets the night
          vec3 jamb = stone * (0.2 + TOW_WARM * lit * breath * (0.7 + 4.2 * exp(-max(q.y - sill, 0.0) * 1.1)) * (0.25 + 0.75 * smoothstep(0.0, -0.2, d)));
          towE += mix(jamb, pane, glass) * hole * high;
          diffuseColor.rgb *= 1.0 - hole;
          towN *= 1.0 - hole;
          towEdge *= 1.0 - hole;
          // the light that comes out: on the sill, on the mouldings, on the wall beside and under it
          float out1 = lit * breath * (1.0 - hole) * exp(-max(d, 0.0) * 3.0) * smoothstep(spring + 1.4, sill, q.y);
          towE += stone * TOW_WARM * out1 * 2.1 * high;
          if (px < 0.2) {
            // the sill, and the hood over the arch, stand out of the wall
            float on = smoothstep(0.2, 0.06, px), under = sill - q.y;
            float sl = step(0.0, under) * step(under, 0.17) * step(abs(q.x), a + 0.14) * on;
            float hood = smoothstep(0.03, 0.05, d) * smoothstep(0.17, 0.14, d) * step(spring - 0.25, q.y) * on;
            float shade = (smoothstep(0.42, 0.17, under) * step(0.17, under) * step(abs(q.x), a + 0.2) + smoothstep(0.3, 0.17, d) * step(0.17, d) * step(spring - 0.25, q.y)) * on;
            diffuseColor.rgb *= 1.0 + 0.35 * (sl + hood) - 0.45 * shade;
            vec2 aside = q.y > spring ? normalize(vec2(sign(q.x) * (abs(q.x) + a), q.y - spring)) : vec2(0.0);
            towN += (T * aside.x + B * aside.y) * hood * (d - 0.1) * 9.0 + B * sl * 0.7;
          }
          }
          if (shaft) {
            // the arcade: a row of small blind arches, each a shallow cup of shadow
            float aw = vWall.z / max(1.0, floor(vWall.z / 0.46)), ay = vWall.w - vWall.y;
            vec2 b = vec2(mod(m.x, aw) - 0.5 * aw, 0.95 - ay);
            float cup = towC(lancet(b, aw * 0.33, 0.12, 0.46), px, aw * 0.66) * step(ay, 0.95);
            diffuseColor.rgb *= 1.0 - 0.62 * cup;
            towN -= (T * b.x * 2.2) * cup;
            // dark under the ledge
            diffuseColor.rgb *= 1.0 - 0.45 * exp(-ay * 2.4);
          } else diffuseColor.rgb *= 1.0 + 0.3 * smoothstep(0.16, 0.05, 0.5 * vWall.z - abs(vWall.x));
          // the lamp on the ledge at its foot throws its light up the wall
          if (shaft) towE += stone * TOW_WARM * lamp * (1.0 - hole) * 1.9 * exp(-vWall.y * 0.62) * exp(-abs(vWall.x) * 0.75) * (0.9 + 0.1 * sin(towTime * 3.1 + seed * 50.0)) * high;
        }
        towE *= towDim;
      }`);
    put('fragmentShader', '#include <normal_fragment_maps>', `
      normal = normalize((viewMatrix * vec4(normalize(vTowN) + towN, 0.0)).xyz);`);
    put('fragmentShader', '#include <aomap_fragment>', `#include <aomap_fragment>
      {
        // The avenue's warm air lies on the water, where its candles are. Up the towers it is night, and the stone
        // shows its own cold grey: darker, and warm only where a window or a lamp lights it (known by the colour of the air)
        vec3 sky = hemisphereLights[0].skyColor;
        float up = smoothstep(1.0, 12.0, vTowP.y) * smoothstep(0.75, 1.25, sky.r / max(sky.b, 1e-4));
        vec3 L = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
        reflectedLight.directDiffuse = mix(L, dot(L, vec3(0.3, 0.59, 0.11)) * vec3(0.80, 0.96, 1.22), 0.9 * up) * (1.0 - 0.36 * up);
        reflectedLight.indirectDiffuse = vec3(0.0);
      }`);
    put('fragmentShader', '#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += towE + directionalLights[0].color * towEdge * 0.05 * smoothstep(2.0, 14.0, vTowP.y) * (1.0 - 0.6 * towLow);`);
  };
  m.customProgramCacheKey = () => 'needles-8';
  return m;
};
