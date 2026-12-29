// The plain and its road: the studio's mark laid out at walking size, three arms of painted slabs with two games to an arm, and the round slab in the middle with the seventh.
import * as THREE from 'three';
import { outline, middle } from './shapes.js';

export const S = 2.4;              // metres for one unit of the mark
export const HALF = 6;             // half the road's width: the mark's own stroke
export const A = 46;               // metres of road walked up to each door

const wrap = (pts) => {            // an arm as a curve measured in metres from the middle of the mark outward
  const p = pts.map(([x, y]) => [x * S, y * S]);
  const at = [0];
  for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = at[at.length - 1];
  const pos = (s) => {
    s = Math.min(Math.max(s, 0), L - 1e-4);
    let i = 0; while (i < at.length - 2 && at[i + 1] < s) i++;
    const t = (s - at[i]) / (at[i + 1] - at[i]);
    // a smooth curve through the points, so that nothing on the road has a corner
    const a = p[Math.max(i - 1, 0)], b = p[i], c = p[i + 1], d = p[Math.min(i + 2, p.length - 1)];
    const f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
    return [f(0), f(1)];
  };
  const dir = (s) => {             // the way one walks: inward
    const a = pos(s + 0.4), b = pos(s - 0.4), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  return { L, pos, dir };
};

export function makeArms(mark) { return mark.map(wrap); }

/*
 * Where each game stands: its arm, the metres from the middle to its door, and the stretch of the arm painted in its colours (from `inn` to `out`).
 * The Pearl stands apart, on the round slab in the middle that is the dot of the mark; its name lies on the arm that leaves toward the reader.
 * In the map: `pin`, how far before the door its name stands (and the rolling pearl stops), `side`, how far to its right, `tag`, how much further aside only the name; `high`, how many times larger than in the walk the door is drawn (1.8 where nothing is said);
 * `box`: the door as modelled, left, right, height, back, front, in its own metres (tools and the map's camera measure with it).
 */
export const DOT = 4.5 * S;        // the round slab's radius, as in the mark
export const PHI = 11.5 * Math.PI / 180;       // the ring looks where the map is seen from
const CAP = 9;                     // up to here the three arms are cut round, to fit the round slab
export const PLACES = [
  { arm: 1, door: 0, inn: CAP, out: 31, at: [0, 0], yaw: PHI, pin: 14, side: -13, high: 2.6, box: [-5, 4.8, 9.9, -0.5, 3.1] },
  { arm: 0, door: 163, inn: 163, out: 1e9, pin: 13, side: 4, box: [-15.3, 12.2, 12.9, -3.7, 6.2] }, { arm: 1, door: 163, inn: 163, out: 1e9, pin: 8, box: [-14.6, 12.9, 18.3, -2.9, 2.7] },
  { arm: 0, door: 76, inn: CAP, out: 161.8, pin: 8, box: [-8, 8, 12.2, -1.6, 2.1] }, { arm: 1, door: 76, inn: 31.3, out: 161.8, pin: 8, box: [-6.7, 6.7, 16.3, -2.9, 2.9] },
  { arm: 2, door: 163, inn: 163, out: 1e9, pin: 9, side: 6, box: [-17.5, 2.8, 12, -2, 3.1] }, { arm: 2, door: 76, inn: CAP, out: 161.8, pin: 14, side: -6, tag: -12, box: [-9.5, 9.6, 12.6, -5.9, 5.9] },
];

/* a slab: { from, to: metres before the door (from is the nearer to the walker), c: colour, art: [name, ...] } */
const line = (name, depth, c, ink) => ({ depth, c, words: name, ink });
export const PAINT = {
  bone: '#f2e6cc', ink: '#0b0b0c', chalk: '#fbf6ea', ash: '#dcd8d2',
  red: '#c01f2e', rose: '#e2596a', hedge: '#41552b', sky: '#7fb0d6',
  gold: '#e2a516', seal: '#c2371f', teal: '#0e5a58', sea: '#4fb7a0', amber: '#f0a03a', night: '#0b2a33',
  wheat: '#dcb15a', umber: '#6a3f1e', flame: '#f07a1c', blood: '#9f1420', yellow: '#ffd400',
  deep: '#0b2a4a', ocean: '#107a8c', reef: '#37bcae', coral: '#f0553a', sand: '#e3c088', sun: '#ffc21a',
};
const C = PAINT;
// from the door outward; the first entries lie at the door's foot, the words follow, then the road runs on in the game's colours
export const ROADS = [
  { // The Pearl: the round slab carries its waves
    foot: [],
    words: [line('the1', 5.6, C.chalk, C.ink), line('pearl', 8.6, C.ink, C.chalk)],
    run: [[C.gold, 1.6], [C.chalk, 5], [C.ink, 2]], cap: C.seal,
  },
  { // Reefbreak
    foot: [{ depth: 4.2, c: C.deep, art: ['sign', C.reef] }, { depth: 11, c: C.reef, art: ['swell', C.deep, C.chalk] }],
    words: [line('reef', 6.8, C.chalk, C.deep), line('break', 7.4, C.coral, C.chalk)],
    run: [[C.ocean, 10, ['swell', C.deep, C.chalk]], [C.sand, 4], [C.sun, 1.8], [C.coral, 1.8], [C.deep, 7], [C.reef, 9, ['swell', C.ocean, C.chalk]], [C.sand, 5]],
  },
  { // Angels & Demons
    foot: [{ depth: 4.2, c: C.ink, art: ['sign', C.yellow] }, { depth: 2.4, c: C.ash }, { depth: 7.4, c: C.ash, art: ['finder', C.ink] }],
    words: [line('angels', 6.6, C.chalk, C.ink), line('and', 3.4, C.yellow, C.ink), line('demons', 6.6, C.ink, C.chalk)],
    run: [[C.ink, 5], [C.chalk, 5], [C.ink, 3], [C.ash, 8], [C.yellow, 1.6], [C.ink, 6]],
  },
  { // O Labirinto da Rainha
    foot: [{ depth: 4.2, c: C.red, art: ['sign', C.chalk] }, { depth: 11, c: C.chalk, art: ['check', C.red, 6, 5] }],
    words: [line('labirinto', 7.4, C.red, C.chalk), line('rainha', 7.4, C.chalk, C.red)],
    run: [[C.hedge, 4], [C.chalk, 9, ['check', C.red, 6, 4]], [C.sky, 5], [C.red, 6], [C.chalk, 6, ['check', C.ink, 6, 3]]],
  },
  { // The Wild Pendulum
    foot: [{ depth: 4.2, c: C.night, art: ['sign', C.amber] }, { depth: 11, c: C.sea, art: ['rings', C.teal] }],
    words: [line('wild', 6.8, C.teal, C.amber), line('pendulum', 7.6, C.amber, C.night)],
    run: [[C.teal, 6], [C.sea, 9, ['rings', C.night]], [C.amber, 3], [C.night, 8]],
  },
  { // The Fourth Way
    foot: [{ depth: 4.2, c: C.umber, art: ['sign', C.wheat] }, { depth: 10, c: C.wheat, art: ['ways', C.umber, C.flame] }],
    words: [line('fourth', 7.0, C.wheat, C.ink), line('way', 8.4, C.umber, C.wheat)],
    run: [[C.wheat, 7], [C.umber, 4], [C.flame, 2], [C.ink, 7], [C.wheat, 12, ['ways', C.umber, C.flame]]],
  },
  { // Shadow to Gold
    foot: [{ depth: 4.2, c: C.blood, art: ['sign', C.gold] }, { depth: 4, c: C.gold }, { depth: 3, c: C.blood }],
    words: [line('shadow', 6.2, C.ink, C.chalk), line('to', 3.8, C.chalk, C.ink), line('gold', 7.0, C.gold, C.ink)],
    run: [[C.ink, 9], [C.chalk, 7], [C.blood, 6], [C.gold, 9]],
  },
];

const GAP = 0.3, THICK = 0.22, BEVEL = 0.07;

export function buildBoard(arms, letters) {
  const pos = [], col = [], nor = [];
  const colour = new THREE.Color();
  const tri = (a, b, c, n, k) => { for (const p of [a, b, c]) { pos.push(...p); nor.push(...n); col.push(k.r, k.g, k.b); } };
  const quad = (a, b, c, d, n, k) => { tri(a, b, c, n, k); tri(a, c, d, n, k); };
  const lin = (hex) => colour.set(hex).clone();

  const game = (k) => {
    const place = PLACES[k], arm = arms[place.arm], road = ROADS[k];
    // (x to the right of the middle, m metres before the door, height)
    const at = (x, m, y) => {
      const s = place.door + m, p = arm.pos(s), d = arm.dir(s);
      return [p[0] - d[1] * x, y, p[1] + d[0] * x];
    };
    const flatShape = (outer, holes, m0, y, k3) => {     // a painted shape: x across, y ahead, laid along the road
      const V = (q) => q.map(([x, yy]) => new THREE.Vector2(x, yy));
      const o = V(outer), hs = holes.map(V);
      const faces = THREE.ShapeUtils.triangulateShape(o, hs);
      const all = o.concat(...hs).map((v) => at(v.x, m0 - v.y, y));
      for (const [a, b, c] of faces) {
        const A1 = all[a], B1 = all[b], C1 = all[c];
        const up = (B1[2] - A1[2]) * (C1[0] - A1[0]) - (B1[0] - A1[0]) * (C1[2] - A1[2]);
        up > 0 ? tri(A1, B1, C1, [0, 1, 0], k3) : tri(A1, C1, B1, [0, 1, 0], k3);
      }
    };
    const slab = (m0, m1, hex) => {                      // m0 the near edge (further from the door), m1 the far edge
      const k3 = lin(hex), side = k3.clone().multiplyScalar(0.72), n = Math.max(1, Math.round((m0 - m1) / 2.2));
      const X = HALF - 0.12, x2 = X - BEVEL, y1 = THICK - BEVEL, y2 = THICK;
      for (let i = 0; i < n; i++) {
        const a = m0 + (m1 - m0) * i / n, b = m0 + (m1 - m0) * (i + 1) / n;
        const a2 = i === 0 ? a - BEVEL : a, b2 = i === n - 1 ? b + BEVEL : b;
        quad(at(-x2, a2, y2), at(x2, a2, y2), at(x2, b2, y2), at(-x2, b2, y2), [0, 1, 0], k3);
        for (const sgn of [-1, 1]) {
          const d = arm.dir(place.door + a), r = [-d[1] * sgn, 0, d[0] * sgn];
          const e = [at(sgn * x2, a2, y2), at(sgn * X, a, y1), at(sgn * X, b, y1), at(sgn * x2, b2, y2)];
          const f = [at(sgn * X, a, y1), at(sgn * X, a, 0), at(sgn * X, b, 0), at(sgn * X, b, y1)];
          const nb = [r[0] * 0.7, 0.7, r[2] * 0.7];
          if (sgn > 0) { quad(e[0], e[1], e[2], e[3], nb, k3); quad(f[0], f[1], f[2], f[3], r, side); }
          else { quad(e[3], e[2], e[1], e[0], nb, k3); quad(f[3], f[2], f[1], f[0], r, side); }
        }
      }
      for (const [m, o, sg] of [[m0, -1, 1], [m1, 1, -1]]) {   // the two ends
        const d = arm.dir(place.door + m), r = [d[0] * o, 0, d[1] * o], nb = [r[0] * 0.7, 0.7, r[2] * 0.7];
        const i = m + BEVEL * -sg;
        const e = [at(-x2, i, y2), at(-X, m, y1), at(X, m, y1), at(x2, i, y2)], f = [at(-X, m, y1), at(-X, m, 0), at(X, m, 0), at(X, m, y1)];
        if (sg > 0) { quad(e[0], e[1], e[2], e[3], nb, k3); quad(f[0], f[1], f[2], f[3], r, side); }
        else { quad(e[3], e[2], e[1], e[0], nb, k3); quad(f[3], f[2], f[1], f[0], r, side); }
      }
    };
    const rect = (x0, x1, y0, y1) => { const n = 4, o = []; for (let i = 0; i <= n; i++) o.push([x0, y0 + (y1 - y0) * i / n]); for (let i = n; i >= 0; i--) o.push([x1, y0 + (y1 - y0) * i / n]); return o; };
    const disc = (cx, cy, r, r2 = r, n = 40) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * r, cy + Math.sin(i / n * Math.PI * 2) * r2]);
    const Y = THICK + 0.012;
    const art = (what, m0, depth) => {                    // the pictures on the slabs; m0 is the near edge
      const [name, ...a] = what, w = HALF - 0.12 - BEVEL;
      if (name === 'check') {
        const [hex, nx, ny] = a, k3 = lin(hex);
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if ((i + j) % 2 === 0)
          flatShape(rect(-w + 2 * w * i / nx, -w + 2 * w * (i + 1) / nx, depth * j / ny + (j ? 0 : BEVEL), depth * (j + 1) / ny - (j === ny - 1 ? BEVEL : 0)), [], m0, Y, k3);
      }
      if (name === 'sign') {                              // the shape of the door that stands here, three times across its first slab
        const k3 = lin(a[0]), g = middle(k), tall = depth * 0.72, f = Math.min(tall / g.h, 2.7 / g.w);
        for (const x of [-3.7, 0, 3.7]) flatShape(outline(k).map(([u, v]) => [x + (u - g.x) * f, depth / 2 + (v - g.y) * tall / g.h]), [], m0, Y, k3);
      }
      if (name === 'swell') {                             // rows of sea with pointed crests, and a line of foam riding on each
        const [k3, k4] = a.map(lin), n = 72, L = 2 * w / 3, rows = Math.max(1, Math.round((depth - 1.9) / 1.75)), step = (depth - 1.9) / rows;
        for (let j = 0; j < rows; j++) {
          const peak = (x) => 1 - Math.abs(Math.cos(Math.PI * (x / L + (j % 2) / 2))) ** 0.7, y0 = 0.3 + step * j;
          const band = (lo, hi, kk) => { const o = []; for (let i = 0; i <= n; i++) { const x = -w + 2 * w * i / n, q = peak(x); o.push([x, y0 + q * 1.05 + lo(q)]); } for (let i = n; i >= 0; i--) { const x = -w + 2 * w * i / n, q = peak(x); o.push([x, y0 + q * 1.05 + hi(q)]); } flatShape(o, [], m0, Y, kk); };
          band(() => 0, (q) => 0.5 + 0.22 * q, k3); band((q) => 0.62 + 0.22 * q, (q) => 0.74 + 0.34 * q, k4);
        }
      }
      if (name === 'waves') {                             // the sea as the ink painters drew it
        const k3 = lin(a[0]), R = 2 * w / 5 / 2, rows = Math.floor(depth / (R * 0.9)) - 1;
        for (let j = 0; j < rows; j++) for (let i = 0; i <= 5; i++) {
          const cx = -w + R * 2 * i + (j % 2 ? 0 : R), cy = R * 0.9 * j + 0.5;
          if (cx + R > w + 0.01 || cx - R < -w - 0.01) continue;
          for (const q of [1, 0.72, 0.44]) {
            const n = 18, o = [], th = 0.085;
            for (let t = 0; t <= n; t++) { const g = Math.PI * t / n; o.push([cx + Math.cos(g) * R * q, cy + Math.sin(g) * R * q]); }
            for (let t = n; t >= 0; t--) { const g = Math.PI * t / n; o.push([cx + Math.cos(g) * (R * q - th * 2), cy + Math.sin(g) * (R * q - th * 2)]); }
            flatShape(o, [], m0, Y, k3);
          }
        }
      }
      if (name === 'rings') {
        const k3 = lin(a[0]), h = depth / 2, max = Math.min(w, h) - 0.25;
        for (let q = max; q > 0.4; q -= 1.02) flatShape(disc(0, h, q * w / max * 0.97, q, 72), [disc(0, h, (q - 0.42) * w / max * 0.97, q - 0.42, 72)], m0, Y, k3);
        flatShape(disc(0, h, 0.5, 0.5), [], m0, Y, k3);
      }
      if (name === 'ways') {                              // three ways that end, and the fourth that goes on
        const k3 = lin(a[0]), f = lin(a[1]), n = 4, q = 2 * w / n;
        for (let i = 0; i < n; i++) flatShape(rect(-w + q * i + 0.42, -w + q * (i + 1) - 0.42, i === 3 ? BEVEL : 0.7, i === 3 ? depth - BEVEL : depth - 1.6 - i * 1.4), [], m0, Y, i === 3 ? f : k3);
      }
      if (name === 'finder') {                            // the corners of a camera's finder
        const k3 = lin(a[0]), x = 4.3, y0 = 1.1, y1 = depth - 1.1, l = 1.7, t = 0.26;
        for (const sx of [-1, 1]) for (const [yy, sy] of [[y0, 1], [y1, -1]]) {
          const X = sx * x, o = [[X, yy], [X - sx * l, yy], [X - sx * l, yy + sy * t], [X - sx * t, yy + sy * t], [X - sx * t, yy + sy * l], [X, yy + sy * l]];
          flatShape(o, [], m0, Y, k3);
        }
      }
    };

    // from the door outward
    let m = place.at ? CAP : 1.4;
    const put = (d) => {
      const near = m + d.depth;
      slab(near, m, d.c);
      if (d.art) art(d.art, near, d.depth);
      if (d.words) {
        const w = letters[d.words], pad = (d.depth - w.h) / 2, k3 = lin(d.ink), scale = d.depth < w.h + 1.1 ? (d.depth - 1.1) / w.h : 1;
        const p2 = scale < 1 ? 0.55 : pad;
        for (const sh of w.shapes) { const q = sh.map((c) => c.map(([x, y]) => [x * 0.985, y * scale + p2])); flatShape(q[0], q.slice(1), near, Y, k3); }
      }
      m = near + GAP;
    };
    road.foot.forEach(put); const words0 = m; road.words.forEach(put); const words1 = m;
    // the rest of this half of the arm, to its outer end
    const end = Math.min(arm.L, place.out) - place.door;
    for (let i = 0; m < end - 1.2; i++) { const [c, d, art0] = road.run[i % road.run.length]; put({ depth: Math.min(d, end - m), c, art: Math.min(d, end - m) === d ? art0 : null }); }
    // behind the door, toward the middle (the inner games)
    const back = place.door - place.inn;
    let b = -1.4;
    for (let i = 0; -b < back - 1; i++) { const [c, d, art0] = road.run[(i + 1) % road.run.length]; const dd = Math.min(d, back + b); slab(b, b - dd, c); if (art0 && dd === d) art(art0, b, dd); b -= dd + GAP; }
    return { words0, words1 };
  };
  const spans = PLACES.map((_, k) => game(k));

  // ---- the middle: a round slab in ink with the sea drawn on it, and the first slab of each arm cut to its curve
  const face = (a, b, c, d, n, k3) => {                  // four corners in either order, turned so that they look along n
    const u = [0, 1, 2].map((i) => b[i] - a[i]), v = [0, 1, 2].map((i) => c[i] - a[i]), x = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2];
    x > 0 ? quad(a, b, c, d, n, k3) : quad(d, c, b, a, n, k3);
  };
  const plate = (pts, hex) => {                          // a flat slab of any outline; pts are places on the plain
    const k3 = lin(hex), side = k3.clone().multiplyScalar(0.72), v = pts.map(([x, z]) => new THREE.Vector2(x, z)), turn = THREE.ShapeUtils.area(v) > 0 ? 1 : -1;
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v, [])) { const q = [a, b, c].map((i) => [pts[i][0], THICK, pts[i][1]]), up = (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]); up > 0 ? tri(q[0], q[1], q[2], [0, 1, 0], k3) : tri(q[0], q[2], q[1], [0, 1, 0], k3); }
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [(q[1] - p[1]) / l * turn, 0, -(q[0] - p[0]) / l * turn], e = [[p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], THICK, q[1]], [p[0], THICK, p[1]]]; if (l > 1e-4) face(...e, n, side); });
  };
  const round = (r, a0 = 0, a1 = Math.PI * 2, n = 120) => Array.from({ length: n }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [Math.cos(a) * r, Math.sin(a) * r]; });
  plate(round(DOT), C.ink);
  { // the ink painters' sea, for whoever looks from where the map is seen
    const k3 = lin(C.chalk), f = [-Math.sin(PHI), -Math.cos(PHI)], r = [Math.cos(PHI), -Math.sin(PHI)], R = 1.72, lim = DOT - 0.55, th = 0.17, put = (x, y) => [r[0] * x + f[0] * y, THICK + 0.012, r[1] * x + f[1] * y];
    for (let j = -8; j <= 7; j++) for (let i = -5; i <= 5; i++) for (const q of [1, 0.7, 0.4]) {
      const cx = R * 2 * i + (j & 1 ? R : 0), cy = R * 0.9 * j, n = 22, P = (t, w) => { const g = Math.PI * t / n; return [cx + Math.cos(g) * (R * q - w), cy + Math.sin(g) * (R * q - w)]; };
      for (let t = 0; t < n; t++) { const e = [P(t, 0), P(t + 1, 0), P(t + 1, th), P(t, th)]; if (e.every(([x, y]) => x * x + y * y < lim * lim)) face(...e.map((c) => put(...c)), [0, 1, 0], k3); }
    }
  }
  arms.forEach((arm, i) => {
    const k = PLACES.findIndex((p) => p.arm === i && p.inn === CAP), X = HALF - 0.12, r0 = DOT + GAP, S1 = CAP - GAP;
    const at = (x, s) => { const p = arm.pos(Math.max(s, 0)), d = arm.dir(Math.max(s, 0.5)), e = Math.min(s, 0); return [p[0] - d[1] * x - d[0] * e, p[1] + d[0] * x - d[1] * e]; };      // x across, s out from the middle; before the arm begins it runs on straight
    const edge = (x) => { let s = S1; while (s > -14 && Math.hypot(...at(x, s)) > r0) s -= 0.05; const o = []; for (let j = 0; j <= 10; j++) o.push(at(x, s + (S1 - s) * j / 10)); return o; };
    const l = edge(-X), q = edge(X), a0 = Math.atan2(q[0][1], q[0][0]); let a1 = Math.atan2(l[0][1], l[0][0]); while (a1 - a0 > Math.PI) a1 -= 2 * Math.PI; while (a1 - a0 < -Math.PI) a1 += 2 * Math.PI;
    plate([...l, ...q.reverse(), ...round(r0, a0, a1, 24).slice(1)], ROADS[k].cap || ROADS[k].run[0][0]);
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return { geometry: g, spans };
}
