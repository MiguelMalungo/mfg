import * as THREE from 'three';
import { drawScale } from './textures.js';
import { inHall, HALL_AT } from './hall-stone.js';
import { latticeNoise as noise } from './lattice.js';

/*
 * The masks of the tower: the many "I"s that circle the fire, the seven that speak, and the last one.
 *
 * A face is a relief over an oval (relief below), made of a few numbers, so each of the seven has a face of its own.
 * Its eyes, and a mouth that is open, are holes, and it is as thick as a mask is: all of that is cut into the shape
 * itself (`cutOut`, `shell`), so the shader throws nothing away and every edge has a side to it. Shade in the hollows
 * is baked with the shape; what is carved in it, and its age, lie in a small picture of slopes (`skin`). The seven are
 * each cut into PIECES by lines that show as fine gold mending; as you hold your light on one, the gold wakes and
 * runs, and then it comes apart along those same lines: one drawing still, each piece moved by its own matrix.
 */

const W = 0.24, H = 0.32;
export const PIECES = 13;
const S = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const G = (x, s) => Math.exp(-((x / s) ** 2));

const PLAIN = { brow: 1, arch: 0.4, tilt: 0, smile: 0, lips: 1, open: 0, gape: 0, eye: [0.165, 0.062], slant: 0.05, nose: 1, wide: 1, jaw: 0.15, cheek: 1, chin: 1, long: 1, kind: 0, color: 0xd9d2c4, metal: 0, rough: 0.42 };
/** The seven, in the order they were taught. kind: what is carved in it (see `carve` in the shader). */
export const FACES = {
  // a soft half smile, eyes lowered: what they needed you to be
  FAMILY: { smile: 0.5, arch: 0.7, brow: 0.55, eye: [0.15, 0.04], slant: -0.1, lips: 1.15, nose: 0.85, jaw: 0.2, kind: 1, color: 0xe2cdb4 },
  // one correct expression, pressed lips, ruled lines
  SCHOOL: { smile: -0.22, lips: 0.6, brow: 1.15, arch: 0.15, tilt: -0.05, eye: [0.17, 0.05], nose: 1.05, wide: 0.92, jaw: 0.22, long: 1.05, kind: 2, color: 0xcfd2cf, rough: 0.5 },
  // the widest smile, in gold leaf
  CULTURE: { smile: 1.15, lips: 1.25, open: 0.3, arch: 1.1, brow: 0.7, eye: [0.17, 0.06], slant: 0.22, cheek: 1.8, kind: 3, color: 0xc99a4a, metal: 0.75, rough: 0.34 },
  // eyes shut, the face lifted
  BELIEFS: { smile: 0.12, eye: [0.17, 0], arch: 0.9, brow: 0.7, nose: 0.95, jaw: 0.18, long: 1.06, kind: 4, color: 0xb9c3cf, rough: 0.36 },
  // cast in bronze, square, heavy in the brow
  ROLE: { smile: -0.35, lips: 0.85, brow: 2.1, arch: -0.2, tilt: 0.1, eye: [0.17, 0.045], slant: -0.12, nose: 1.25, wide: 1.1, jaw: -0.02, chin: 1.5, kind: 5, color: 0x7a5636, metal: 0.8, rough: 0.4 },
  // two halves that do not belong together
  IMITATION: { smile: 0.5, brow: 1, arch: 0.6, eye: [0.17, 0.065], kind: 6, color: 0xddd6c8, halves: { smile: -0.9, brow: 1.5, arch: -0.2, eye: [0.17, 0.045] } },
  // wide eyes, a mouth held open, and it is itself all eyes
  OTHERS: { smile: -0.4, open: 1, brow: 0.9, arch: 1.6, eye: [0.17, 0.115], lips: 0.9, cheek: 0.6, jaw: 0.24, long: 1.08, kind: 7, color: 0xd8dcd6 },
};
const LAST = { smile: 0.12, arch: 0.6, brow: 0.8, eye: [0.17, 0.05], kind: 8, color: 0xe9e4da, long: 1.03, rough: 0.36 };

const EYE = [0.385, 0.13];
/** How far the point is from an eye's edge, less than 0 inside it (in the oval's own units). The shader has the same sum. */
const eyeAt = (au, v, [ew, eh], slant) => {
  const x = (au - EYE[0]) / ew, y = v - EYE[1] - slant * (au - EYE[0]);
  const lid = Math.max(0, 1 - x * x) * (y > 0 ? 1 : 0.72);
  return { x, y, d: Math.abs(y) - eh * lid, lid };
};
const mouthLine = (u, K) => -0.475 + K.smile * (0.95 * u * u - 0.014) + 0.012 * G(u, 0.05) * -1;

const relief = (u, v, K0) => {
  const K = K0.halves && u > 0 ? { ...K0, ...K0.halves } : K0;
  const au = Math.abs(u), r2 = Math.min(1, u * u + v * v);
  let z = 0.115 * Math.pow(1 - r2, 0.5);
  // temples fall in, the forehead comes forward
  z += 0.012 * G(u, 0.5) * G(v - 0.62, 0.3) - 0.012 * G(au - 0.82, 0.14) * G(v - 0.25, 0.3);
  // the brow: a ridge that follows its own arch
  const browAt = 0.27 + K.arch * 0.075 * (1 - ((au - 0.36) / 0.36) ** 2) + K.tilt * (au - 0.3);
  z += 0.017 * K.brow * Math.exp(-(((v - browAt) / (v > browAt ? 0.1 : 0.055)) ** 2)) * S(0.86, 0.5, au) * (0.55 + 0.45 * S(0.02, 0.14, au));
  // sockets, and the lids round the eye
  z -= 0.034 * G(au - 0.36, 0.2) * G(v - 0.13, 0.1) + 0.016 * G(au - 0.17, 0.075) * G(v - 0.16, 0.09);
  const e = eyeAt(au, v, [K.eye[0], Math.max(K.eye[1], 0.055)], K.slant);
  z += 0.02 * G(au - EYE[0], 0.17) * G(v - 0.12, 0.085); // the ball under them
  if (Math.abs(e.x) < 1.25) z += 0.0075 * G(e.d - 0.02, 0.022) * S(1.25, 0.85, Math.abs(e.x));
  if (K.eye[1] < 0.01) z -= 0.007 * G(v - (0.095 - 0.03 * Math.max(0, 1 - e.x * e.x)), 0.012) * S(1.15, 0.8, Math.abs(e.x)); // shut: the line of the lashes
  // the nose
  const down = S(0.36, 0.0, v), end = S(-0.33, -0.2, v), n = K.nose;
  z += 0.052 * n * Math.exp(-Math.pow(au / (0.062 + 0.045 * S(0.2, -0.2, v)), 2.2)) * S(0.42, 0.12, v) * end * (0.32 + 0.68 * down ** 1.2);
  z += 0.017 * n * G(au - 0.115, 0.05) * G(v + 0.205, 0.06) + 0.012 * n * G(u, 0.075) * G(v + 0.2, 0.07);
  z -= 0.012 * G(au - 0.06, 0.032) * G(v + 0.275, 0.025);
  // cheeks: higher and rounder the more it smiles, with the fold beside the mouth
  const lift = Math.max(0, K.smile);
  z += 0.014 * K.cheek * G(au - 0.5, 0.22) * G(v + 0.12 - 0.05 * lift, 0.17) - 0.01 * G(au - 0.62, 0.17) * G(v + 0.45, 0.17);
  const fold = 0.16 + 0.55 * (-0.2 - v);
  z -= (0.0015 + 0.006 * lift) * G(au - fold, 0.035) * S(-0.56, -0.42, v) * S(-0.18, -0.27, v);
  // the lips
  const m = mouthLine(u, K), wide = 0.25 + 0.075 * lift, end2 = S(wide, wide * 0.55, au), gape = K.open * 0.085 * Math.max(0, 1 - (au / 0.2) ** 2);
  z += 0.016 * K.lips * end2 * (Math.exp(-(((v - m - gape * 0.5 - 0.04 + 0.012 * G(u, 0.045)) / 0.034) ** 2)) + 1.1 * Math.exp(-(((v - m + gape + 0.05) / 0.04) ** 2)));
  z -= 0.011 * G(v - m - (gape ? 1 : 0), 0.013) * S(wide * 1.12, wide * 0.8, au);
  z -= 0.006 * G(au - wide, 0.035) * G(v - mouthLine(wide, K), 0.04) + 0.007 * G(u, 0.03) * G(v + 0.37, 0.06);
  // under the lip, and the chin
  z -= 0.009 * G(u, 0.17) * G(v + 0.635, 0.05);
  z += 0.017 * K.chin * G(u, 0.17) * G(v + 0.78, 0.1);
  return z;
};

/** How far a point of the oval is from its eyes and its open mouth: less than 0 inside them. */
const holeAt = (u, v, K0) => {
  const K = K0.halves && u > 0 ? { ...K0, ...K0.halves } : K0, au = Math.abs(u);
  let d = 1;
  if (K.eye[1] > 0.001) {
    const x = (au - EYE[0]) / K.eye[0], y = v - EYE[1] - K.slant * (au - EYE[0]);
    d = Math.abs(y) - K.eye[1] * Math.max(1 - x * x, 0) * (y > 0 ? 1 : 0.72) + Math.max(Math.abs(x) - 1, 0) * K.eye[0];
  }
  if (K.open > 0) {
    const x = u / 0.21, y = v + 0.475 - K.smile * (0.95 * u * u - 0.014), a = K.open * Math.max(1 - x * x, 0);
    d = Math.min(d, Math.max(y - 0.035 * a, -y - 0.085 * a) + Math.max(Math.abs(x) - 1, 0) * 0.21);
  }
  return d;
};
const waver = (u, v) => [u + (noise(u * 5 + 3, v * 5 + 3) - 0.5) * 0.13 + (noise(u * 17, v * 17) - 0.5) * 0.03, v + (noise(u * 5 + 41, v * 5 + 41) - 0.5) * 0.13 + (noise(u * 17 + 9, v * 17 + 9) - 0.5) * 0.03];

// what a corner of the sheet carries: place 3, normal 3, oval 2, shade, hole, wavered oval 2, its number in the grid (-1: made by a cut)
const THICK = 0.0125;
/** Of a triangle (three corners), the part where fn(corner) > 0; `mark(corner)` is told of every new corner on the cut. */
const cutOut = (poly, fn, mark) => {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], fa = fn(a), fb = fn(b);
    if (fa >= 0) out.push(a);
    if (fa >= 0 !== fb >= 0) {
      // (always worked out from the same end, so that both sides of a cut have the very same corner)
      const flip = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]), [p, q, fp, fq] = flip ? [b, a, fb, fa] : [a, b, fa, fb], t = fp / (fp - fq);
      const c = p.map((x, k) => x + (q[k] - x) * t);
      c[12] = -1;
      mark(c);
      out.push(c);
    }
  }
  return out;
};

/**
 * One face. cols, rows: how fine; sites: the points its parts gather round, or null when it never breaks. Returns
 * its front with the sides of every edge, and, for one that breaks, the inside of its pieces.
 */
const faceGeometry = (K, cols, rows, sites) => {
  const w = cols + 1, z = [], grid = [];
  // more of the lines run where the face is: through the eyes, the mouth, the nose
  const spread = (n, dens) => {
    const c = [0];
    for (let k = 1; k <= 400; k++) c.push(c[k - 1] + dens((k - 0.5) / 200 - 1));
    return Array.from({ length: n + 1 }, (_, i) => { const t = (i / n) * c[400]; let k = 1; while (c[k] < t && k < 400) k++; return (k - 1 + (t - c[k - 1]) / (c[k] - c[k - 1])) / 200 - 1; });
  };
  const A = spread(cols, (x) => 1 + 0.9 * G(Math.abs(x) - 0.36, 0.17) + 0.7 * G(x, 0.13)), B = spread(rows, (y) => 1 + 1.3 * G(y - 0.13, 0.12) + 1.0 * G(y + 0.47, 0.1) + 0.5 * G(y + 0.22, 0.09));
  const pos = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      // a square sheet drawn into a round one, so the rim is smooth
      const a = A[i], b = B[j];
      const u = a * Math.sqrt(1 - (b * b) / 2), v = b * Math.sqrt(1 - (a * a) / 2), r = Math.hypot(u, v);
      let h = relief(u, v, K);
      // the rim turns back
      h -= 0.03 * S(0.9, 1, r);
      z.push(h);
      const taper = K.wide * (1 - K.jaw * Math.max(0, -v) - 0.02 * S(-0.5, -1, v) + 0.03 * Math.max(0, v));
      pos.push(u * W * taper, v * H * K.long, h * 1.22);
      grid.push([u, v]);
    }
  const index = [];
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * w + i; index.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); }
  const whole = new THREE.BufferGeometry();
  whole.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  whole.setIndex(index);
  whole.computeVertexNormals();
  const nor = whole.attributes.normal.array;
  // how deep in a hollow each point lies: its height against that of its neighbourhood
  const R = Math.max(2, Math.round(cols / 16));
  const at = [];
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      let s = 0, n = 0;
      for (let q = -R; q <= R; q++)
        for (let p = -R; p <= R; p++) {
          const y = Math.min(rows, Math.max(0, j + q)), x = Math.min(cols, Math.max(0, i + p));
          s += z[y * w + x];
          n++;
        }
      const k = j * w + i, [u, v] = grid[k];
      at.push([pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2], nor[k * 3], nor[k * 3 + 1], nor[k * 3 + 2], u, v, Math.min(1.12, Math.max(0.25, 1 - (s / n - z[k]) * 62)), holeAt(u, v, K), ...(sites ? waver(u, v) : [u, v]), k]);
    }
  whole.dispose();
  // the eyes and the mouth are cut out first, then the sheet is shared among its pieces
  const own = (c) => {
    let best = 9, k = 0;
    sites.forEach(([x, y], i) => { const d = (x - c[10]) ** 2 + (y - c[11]) ** 2; if (d < best) (best = d), (k = i); });
    return k;
  };
  const line = (c, k, i) => { const s = sites[k], o = sites[i], dx = o[0] - s[0], dy = o[1] - s[1]; return ((0.5 * (s[0] + o[0]) - c[10]) * dx + (0.5 * (s[1] + o[1]) - c[11]) * dy) / Math.hypot(dx, dy); };
  const pieces = Array.from({ length: sites ? sites.length : 1 }, () => []);
  const nearest = sites ? at.map(own) : null;
  for (let t = 0; t < index.length; t += 3) {
    let poly = [at[index[t]], at[index[t + 1]], at[index[t + 2]]];
    const holes = poly.map((c) => c[9]);
    if (holes.every((h) => h < 0)) continue;
    if (holes.some((h) => h < 0)) poly = cutOut(poly, (c) => c[9], (c) => (c[9] = 0));
    if (!sites) { pieces[0].push(poly); continue; }
    const mine = [nearest[index[t]], nearest[index[t + 1]], nearest[index[t + 2]]];
    if (mine[0] === mine[1] && mine[1] === mine[2]) { pieces[mine[0]].push(poly); continue; }
    // (near where three meet, others than its corners' own may have a share in it)
    for (let k = 0; k < sites.length; k++) {
      let part = poly;
      for (let i = 0; i < sites.length && part.length > 2; i++) if (i !== k) part = cutOut(part, (c) => line(c, k, i), () => {});
      if (part.length > 2) pieces[k].push(part);
    }
  }
  // each piece on its own: its sheet, a side all along its edge, and its inside
  const make = () => ({ p: [], n: [], uv: [], cut: [], side: [], index: [] });
  const front = make(), inside = make();
  const put = (o, c, k, side, x, y, zz, nx, ny, nz, crack) => (o.p.push(x, y, zz), o.n.push(nx, ny, nz), o.uv.push(c[6], c[7]), o.cut.push(k, crack, c[9], c[8]), o.side.push(side), o.p.length / 3 - 1);
  pieces.forEach((list, k) => {
    const ids = new Map(), corners = [], tris = [], edges = new Map();
    const id = (c) => { const q = c[12] >= 0 ? c[12] : `${c[6].toFixed(6)},${c[7].toFixed(6)}`; let i = ids.get(q); if (i === undefined) ids.set(q, (i = corners.push(c) - 1)); return i; };
    for (const poly of list) {
      const n = poly.map(id);
      for (let i = 1; i + 1 < n.length; i++) if (n[0] !== n[i] && n[i] !== n[i + 1] && n[0] !== n[i + 1]) tris.push([n[0], n[i], n[i + 1]]);
    }
    const crack = corners.map((c) => (sites ? Math.max(0, Math.min(...sites.map((_, i) => (i === k ? 9 : line(c, k, i))))) : 1));
    const f0 = corners.map((c, i) => { const l = Math.hypot(c[3], c[4], c[5]) || 1; return put(front, c, k, 0, c[0], c[1], c[2], c[3] / l, c[4] / l, c[5] / l, crack[i]); });
    for (const [a, b, c] of tris) {
      front.index.push(f0[a], f0[b], f0[c]);
      for (const [p, q] of [[a, b], [b, c], [c, a]]) if (!edges.delete(q * 65536 + p)) edges.set(p * 65536 + q, [p, q]);
    }
    if (sites) {
      const i0 = corners.map((c, i) => { const l = Math.hypot(c[3], c[4], c[5]) || 1; return put(inside, c, k, 1, c[0] - (c[3] / l) * THICK, c[1] - (c[4] / l) * THICK, c[2] - THICK, -c[3] / l, -c[4] / l, -c[5] / l, crack[i]); });
      for (const [a, b, c] of tris) inside.index.push(i0[a], i0[c], i0[b]);
    }
    // the sides: they look out from the edge, smooth along it
    const out = new Map(), add = (i, x, y) => { const o = out.get(i) || [0, 0]; o[0] += x; o[1] += y; out.set(i, o); };
    for (const [a, b] of edges.values()) { const x = corners[b][1] - corners[a][1], y = corners[a][0] - corners[b][0]; add(a, x, y); add(b, x, y); }
    const walls = new Map();
    const wall = (i) => {
      if (walls.has(i)) return walls.get(i);
      const c = corners[i], [ox, oy] = out.get(i), l = Math.hypot(ox, oy) || 1, m = Math.hypot(c[3], c[4], c[5]) || 1;
      const pair = [put(front, c, k, 2, c[0], c[1], c[2], ox / l, oy / l, 0.12, crack[i]), put(front, c, k, 2.9, c[0] - (c[3] / m) * THICK, c[1] - (c[4] / m) * THICK, c[2] - THICK, ox / l, oy / l, -0.1, crack[i])];
      walls.set(i, pair);
      return pair;
    };
    for (const [a, b] of edges.values()) { const [a0, a1] = wall(a), [b0, b1] = wall(b); front.index.push(a0, a1, b0, b0, a1, b1); }
  });
  const geo = (o) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(o.uv, 2));
    g.setAttribute('cut', new THREE.Float32BufferAttribute(o.cut, 4));
    g.setAttribute('side', new THREE.Float32BufferAttribute(o.side, 1));
    g.setIndex(o.index);
    return g;
  };
  return { front: geo(front), inside: sites ? geo(inside) : null };
};

/** Where the pieces gather: spread over the oval, never two close together. */
const scatter = (seed) => {
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647, out = [];
  for (let gap = 0.5, tries = 0; out.length < PIECES; tries++) {
    if (tries > 200) (gap *= 0.9), (tries = 0);
    const a = r() * 6.283, q = Math.sqrt(r()) * 0.9, p = [Math.cos(a) * q, Math.sin(a) * q];
    if (out.every((o) => Math.hypot(o[0] - p[0], o[1] - p[1]) > gap)) out.push(p);
  }
  return out;
};

/*
 * What is cut into a face and what the years did to it, as a picture: red and green the slope of it across and up,
 * blue how deep (dirt gathers there), alpha where its skin is worn or crazed. The eyes and the mouth are kept clear.
 */
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const fract = (x) => x - Math.floor(x);
const carve = (x, y, K) => {
  const ax = Math.abs(x), kind = K.kind;
  let h = 0;
  if (kind === 1) {
    // a veil of fine folds round the brow
    const r = Math.hypot(x, (y + 0.1) * 0.82);
    h = step(0.72, 0.78, r) * (0.5 + 0.5 * Math.sin(r * 95 + 1.5 * Math.sin(x * 6)));
  } else if (kind === 2) {
    // ruled lines, top to bottom
    h = step(0.38, 0.5, y) * step(0.40, 0.5, Math.abs(fract(y * 11) - 0.5)) + step(0.014, 0.004, Math.abs(ax - 0.62)) * (y <= 0.38 ? 1 : 0);
  } else if (kind === 3) {
    // curling leaves in the gold
    let qx = ax - 0.3, qy = y - 0.66, r = Math.hypot(qx, qy), t = Math.atan2(qy, qx);
    h = step(0.2, 0.7, Math.sin(r * 42 - t * 2)) * step(0.3, 0.24, r);
    qx = ax - 0.66; qy = y + 0.12; r = Math.hypot(qx, qy); t = Math.atan2(qy, qx);
    h += step(0.2, 0.7, Math.sin(r * 52 + t * 2)) * step(0.2, 0.16, r);
    h += step(0.86, 0.9, Math.hypot(x, y)) * step(-0.2, 0.4, Math.sin(Math.atan2(y, x) * 40));
  } else if (kind === 4) {
    // rays from the middle of the forehead
    const qy = y - 0.62, r = Math.hypot(x, qy);
    h = step(0.2, 0.6, Math.cos(Math.atan2(qy, x) * 16)) * step(0.12, 0.15, r) * step(0.36, 0.2, r) + step(0.078, 0.062, r) - 0.6 * step(0.048, 0.032, r);
  } else if (kind === 5) {
    // a band with rivets
    h = step(0.022, 0, Math.abs(y - 0.5) - 0.055) * 0.8 + step(0.034, 0.018, Math.hypot((fract(x * 6) - 0.5) / 6, y - 0.5)) + step(0.03, 0.008, Math.abs(ax - 0.03)) * (y >= 0.5 ? 1 : 0);
  } else if (kind === 6) {
    // the seam where two faces were joined, laced
    h = -step(0.022, 0, ax) + step(0.02, 0.005, Math.abs(fract(y * 7 + x * 1.2) - 0.5) / 7) * step(0.1, 0.085, ax);
  } else if (kind === 7) {
    // eyes, everywhere but where a face has them
    const cy = y * 7.4, cx = x * 5.2 + 0.5 * (((Math.floor(cy) % 2) + 2) % 2), qx = fract(cx) - 0.5, qy = fract(cy) - 0.5;
    const lid = Math.abs(qy) - 0.26 * (1 - 5.6 * qx * qx), r = Math.hypot(qx, qy * 0.72), hole = holeAt(x, y, K);
    h = (step(0.06, 0.012, Math.abs(lid)) + step(0.095, 0.065, r) - step(0.048, 0.028, r)) * step(0.05, 0.12, hole) * step(0.13, 0.2, ax + (y >= 0.34 || y <= -0.36 ? 1 : 0));
  }
  return Math.min(1.5, Math.max(-1, h));
};
const skin = (K, seed, low) => {
  const X = low ? 96 : 192, Y = low ? 128 : 256, h = new Float32Array(X * Y), craze = new Float32Array(X * Y);
  let s0 = 7331 + seed * 977;
  const r = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
  // fine cracks in the skin: the edges between loose cells
  const C = 11, cx = [], cy = [], tip = [];
  for (let i = 0; i < C * C; i++) cx.push(r()), cy.push(r()), tip.push(r());
  for (let j = 0; j < Y; j++)
    for (let i = 0; i < X; i++) {
      const x = ((i + 0.5) / X) * 2 - 1, y = ((j + 0.5) / Y) * 2 - 1, k = j * X + i;
      const gx = (x * 0.5 + 0.5) * C + 0.7 * (noise(x * 7 + seed * 3, y * 7) - 0.5), gy = (y * 0.5 + 0.5) * C + 0.7 * (noise(x * 7 + 31, y * 7 + seed) - 0.5), ix = Math.floor(gx), iy = Math.floor(gy);
      let d1 = 9, d2 = 9;
      for (let q = -1; q <= 1; q++)
        for (let p = -1; p <= 1; p++) {
          const c = ((iy + q + C) % C) * C + ((ix + p + C) % C), d = Math.hypot(gx - (ix + p + cx[c]), gy - (iy + q + cy[c]));
          if (d < d1) (d2 = d1), (d1 = d);
          else if (d < d2) d2 = d;
        }
      // (they run where the skin is old, not everywhere)
      const old = step(0.42, 0.68, noise(x * 2.1 + seed * 5, y * 2.1 + 8)), metal = K.metal > 0.5;
      craze[k] = metal ? 0 : step(0.055, 0.008, d2 - d1) * old;
      const pits = step(0.72, 0.9, noise(x * 31 + seed, y * 41)) * (0.35 + 0.65 * noise(x * 3 + 9, y * 3 + seed));
      const tool = metal ? 0.5 * noise(x * 12 + seed, y * 15) + 0.2 * noise(x * 40, y * 7) : 0.35 * noise(x * 26 + y * 9, y * 5 + seed) + 0.15 * noise(x * 60, y * 60);
      h[k] = carve(x, y, K) - 0.4 * craze[k] - 0.32 * pits + 0.24 * tool;
    }
  const data = new Uint8Array(X * Y * 4), enc = (v) => Math.max(0, Math.min(255, Math.round(128 + 127 * Math.sign(v) * Math.sqrt(Math.min(1, Math.abs(v)))))), clear = (x, y) => h[Math.min(Y - 1, Math.max(0, y)) * X + Math.min(X - 1, Math.max(0, x))];
  for (let j = 0; j < Y; j++)
    for (let i = 0; i < X; i++) {
      const k = j * X + i;
      // the slope in the face's own metres: its cuts are two millimetres deep
      const dx = ((clear(i + 1, j) - clear(i - 1, j)) * 0.0021) / ((4 / X) * W), dy = ((clear(i, j + 1) - clear(i, j - 1)) * 0.0021) / ((4 / Y) * H);
      data[k * 4] = enc(dx);
      data[k * 4 + 1] = enc(dy);
      data[k * 4 + 2] = Math.max(0, Math.min(255, Math.round((0.5 + 0.33 * h[k]) * 255)));
      data[k * 4 + 3] = Math.round(craze[k] * 255);
    }
  const t = new THREE.DataTexture(data, X, Y, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
};

const material = (K, sites, seed, low) => {
  const breaks = !!sites;
  const m = new THREE.MeshStandardMaterial({ color: K.color, roughness: K.rough, metalness: K.metal, envMapIntensity: 0.5, side: breaks ? THREE.FrontSide : THREE.DoubleSide });
  const u = {
    face: { value: new THREE.Vector4(K.wide * W, K.long * H, K.kind, K.metal) },
    // how far the gold has woken; how much it is lit by you; the light within; how near its end it is
    wake: { value: new THREE.Vector4(0, 0, 0, 0) },
    skin: { value: skin(K, seed, low) },
    piece: { value: Array.from({ length: PIECES }, () => new THREE.Matrix4()) },
  };
  m.userData.u = u;
  const D = breaks ? `#define BREAKS\n#define PIECES ${PIECES}\n` : '', VARY = 'varying vec3 vHallP; varying vec2 vM; varying vec4 vCut; varying float vSide; varying vec3 vTx; varying vec3 vTy;';
  const shiny = K.metal > 0.5;
  inHall(m, `mask${breaks ? '-breaks' : ''}${shiny ? '-metal' : ''}-7`, (sh, put) => {
    Object.assign(sh.uniforms, u);
    // (only metal mirrors the sky; clay and wood need no look at its map)
    if (!shiny) put(sh, '#include <lights_fragment_maps>', 'irradiance += 2.0 * hallSky(inverseTransformDirection(normal, viewMatrix));');
    // (paler than the stone, and often lit straight from the front: so a slope counts for more, and the whole for less)
    put(sh, 'dot( nonPerturbedNormal, directLight.direction ) )', 'dot( nonPerturbedNormal, directLight.direction ) ) * ( 0.10 + 0.56 * max( dot( normal, directLight.direction ), 0.0 ) ) * ( 1.0 - 0.5 * wake.y )');
    put(sh, 'varying vec3 vHallP;', `${D}${VARY} attribute vec4 cut; attribute float side;
      #ifdef BREAKS
        uniform mat4 piece[PIECES];
      #endif`, 'vertexShader');
    put(sh, '#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      vM = uv; vCut = cut; vSide = side; vTx = vec3(1.0, 0.0, 0.0); vTy = vec3(0.0, 1.0, 0.0);
      #ifdef BREAKS
        mat4 its = piece[int(cut.x + 0.5)]; objectNormal = mat3(its) * objectNormal; vTx = its[0].xyz; vTy = its[1].xyz;
      #endif
      #ifdef USE_INSTANCING
        vTx = mat3(instanceMatrix) * vTx; vTy = mat3(instanceMatrix) * vTy;
      #endif
      vTx = normalize(normalMatrix * vTx); vTy = normalize(normalMatrix * vTy);`, 'vertexShader');
    put(sh, '#include <begin_vertex>', `#include <begin_vertex>
      #ifdef BREAKS
        transformed = (its * vec4(transformed, 1.0)).xyz;
      #endif`, 'vertexShader');
    put(sh, 'varying vec3 vHallP;', `${D}${VARY} uniform vec4 face; uniform vec4 wake; uniform sampler2D skin; vec4 maskS; vec2 maskG; float maskSide, maskDeep, maskRaw;`);
    put(sh, '#include <map_fragment>', `#include <map_fragment>
      {
        maskS = texture2D(skin, vM * 0.5 + 0.5);
        maskG = maskS.rg * 2.008 - 1.008; maskG *= abs(maskG);
        maskSide = smoothstep(1.4, 1.6, vSide); // 0 on the face, 1 in its thickness
        maskDeep = clamp((vSide - 2.0) / 0.9, 0.0, 1.0); // and how far back in it
        maskRaw = maskSide > 0.0 ? 0.6 * hallN(vM * 34.0 + maskDeep * 1.7) + 0.4 * hallN(vM * 120.0 + maskDeep * 5.0) : 0.5; // broken, not cut
        float craze = hallN(vM * 9.0 + face.z * 7.0), age = hallN(vM * 2.3 + face.z * 3.0), cutIn = (maskS.b - 0.5) * 3.0;
        diffuseColor.rgb *= mix(0.80, 1.06, age) * (0.94 + 0.12 * craze);
        // where hands and years have rubbed it, another colour comes through
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * mix(vec3(0.62, 0.50, 0.40), vec3(1.25, 1.15, 0.9), face.w), 0.55 * smoothstep(0.62, 0.8, age + 0.25 * (craze - 0.5)));
        if (face.z > 5.5 && face.z < 6.5 && vM.x > 0.0) diffuseColor.rgb = vec3(0.075, 0.07, 0.072) * (0.8 + 0.5 * craze); // the other half is black
        // dirt lies in the hollows and in the cuts
        float s = clamp(vCut.w, 0.0, 1.12);
        // (it is what draws the face from far off; close by, in your light, the light itself does)
        diffuseColor.rgb *= mix(mix(mix(vec3(0.34, 0.25, 0.185), vec3(0.13, 0.085, 0.06), face.w), vec3(0.66, 0.54, 0.45), 0.8 * wake.y), vec3(1.0), smoothstep(0.36 - 0.2 * wake.y, 1.02, s)) * (0.90 + 0.9 * max(s - 1.0, 0.0));
        diffuseColor.rgb *= mix(1.0, 0.72, clamp(cutIn, 0.0, 1.0)) * mix(1.0, 0.42, clamp(-cutIn, 0.0, 1.0)) * (1.0 - 0.6 * maskS.a);
        diffuseColor.rgb *= 0.45 + 0.55 * smoothstep(0.0, 0.03, vCut.z);
        // its thickness is raw: the clay, the wood, the metal it was made of
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(face.z > 7.5 ? vec3(0.50, 0.44, 0.36) : vec3(0.34, 0.24, 0.16), diffuse * 0.7, face.w) * (0.35 + 1.1 * maskRaw), maskSide);
        if (vSide > 0.5 && vSide < 1.5) diffuseColor.rgb = vec3(0.16, 0.12, 0.09) * (0.6 + 0.7 * craze);
        #ifndef BREAKS
          if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.10, 0.08, 0.065) * (0.6 + 0.7 * craze);
        #endif
      }`);
    put(sh, '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = clamp(roughnessFactor * (0.8 + 0.5 * hallN(vM * 5.0 + 2.0)) + 0.35 * maskSide + 0.2 * maskS.a, 0.16, 1.0);');
    put(sh, '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal = normalize(normal - (maskG.x * normalize(vTx) + maskG.y * normalize(vTy)) * (1.0 - maskSide) * (gl_FrontFacing ? 1.0 : -1.0));`);
    put(sh, '#include <opaque_fragment>', `{
        float hollow = clamp(vCut.w, 0.0, 1.0);
        // (close to the fire it is lit like a face, not like paper: the more light, the less each part of it adds)
        outgoingLight *= 1.0 / (1.0 + 0.8 * max(max(outgoingLight.r, outgoingLight.b) - 0.42, 0.0));
        vec3 wn = inverseTransformDirection(normal, viewMatrix), toFire = hallFire.xyz - vHallP;
        float fd = length(toFire); toFire /= max(fd, 0.01);
        // the hall's light thrown back at it, so that a face turned from every lamp is still a face
        outgoingLight += diffuseColor.rgb * hollow * (hearthBounce(vHallP, wn) + vec3(0.030, 0.037, 0.050) * (0.7 + 0.5 * wn.y));
        // the fire behind it comes through where it is thin, and round its edges
        float round = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0), behind = max(dot(normalize(vHallP - (cameraPosition - vec3(${HALL_AT.toFixed(1)}, 0.0, 0.0))), toFire), 0.0);
        outgoingLight += vec3(1.0, 0.40, 0.12) * hallFire.w * (0.5 * round * behind * behind + 0.05 * max(-dot(wn, toFire), 0.0) * (1.0 - face.w)) / (1.0 + 0.05 * fd * fd);
        // what your lantern adds, from below and beside
        outgoingLight += diffuseColor.rgb * vec3(1.0, 0.66, 0.38) * 0.95 * wake.y * pow(max(dot(normal, normalize(vec3(0.84, 0.32, 0.44))), 0.0), 1.3) * (0.3 + 0.7 * hollow);
        #ifdef BREAKS
          float px = max(length(fwidth(vM)), 1e-4), line = smoothstep(0.0055 + px, 0.0, vCut.y) * clamp(0.011 / px, 0.2, 1.0) * (1.0 - maskSide);
          // old gold in the cracks; awake, it runs outward from the middle and shines
          float run = smoothstep(0.0, 0.18, wake.x * 1.35 - length(vM) * 0.95 + 0.25 * (hallN(vM * 6.0) - 0.5));
          outgoingLight = mix(outgoingLight, vec3(0.62, 0.36, 0.10) * (0.3 + 0.8 * max(dot(normal, normalize(vViewPosition)), 0.0)), line * 0.85);
          float glow = line * 2.2 + exp(-vCut.y * 34.0) * (face.z > 7.5 ? 0.16 : 0.42) * (1.0 - maskSide) + maskSide * step(vCut.y, 0.004) * (face.z > 7.5 ? 0.0 : 0.25 + 1.3 * maskDeep * maskDeep) * (0.4 + 1.2 * maskRaw);
          outgoingLight += vec3(1.0, 0.50, 0.13) * glow * (run * (0.7 + 0.3 * sin(hallTime * 9.0 + vCut.x * 2.0)) + wake.z);
        #endif
        // the light within it: it comes out through its openings, strong at the back of their edge, hardly at the front
        outgoingLight += vec3(1.0, 0.58, 0.24) * (0.8 * wake.y + 1.3 * wake.x) * mix(0.28 * smoothstep(0.02, 0.0, vCut.z), step(vCut.z, 0.001) * (0.05 + 0.85 * maskDeep * maskDeep) * (0.5 + maskRaw), maskSide);
        // and the last one's light, from behind it: along the broken stone, round every edge, a little through its skin
        if (wake.w > 0.0) {
          vec3 rough = normalize(wn + maskSide * 1.1 * (vec3(hallN(vM * 57.0 + maskDeep * 2.0), hallN(vM * 57.0 + 19.0 + maskDeep * 2.0), maskRaw) - 0.5));
          float faced = max(dot(rough, normalize(vec3(0.0, 3.1, -16.9) - vHallP)), 0.0), seam = smoothstep(0.024, 0.0, min(vCut.z, vCut.y)) * (1.0 - maskSide);
          outgoingLight += mix(vec3(1.0, 0.70, 0.40), vec3(1.0, 0.90, 0.74), faced) * wake.w * (0.04 * hollow + 0.34 * seam + 0.30 * round * (1.0 - maskSide)
            + maskSide * (0.03 + 1.25 * faced * faced) * (0.22 + 0.95 * maskDeep) * (0.35 + 1.25 * maskRaw) + step(0.5, vSide) * (1.0 - maskSide) * (0.05 + 0.6 * faced * faced));
        }
      }
      #include <opaque_fragment>`);
  });
  return m;
};

/** What is behind a face: the dark, and when it speaks, a light in it. */
const hollow = () =>
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { glow: { value: 0 }, white: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vM; void main() { vM = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vM; uniform float glow; uniform float white;
      void main() {
        float r = length(vec2(abs(vM.x) - 0.385, (vM.y - 0.09) * 1.5)), q = length(vec2(vM.x * 0.8, (vM.y + 0.52) * 1.5));
        // (a light far down in it, not a lit disc: deepest under the lid, warmest low in the eye)
        float deep = exp(-r * r * 150.0) + 0.7 * exp(-q * q * 90.0);
        vec3 col = vec3(0.006, 0.006, 0.008) + mix(vec3(1.0, 0.30, 0.05), vec3(1.0, 0.56, 0.20), deep) * glow * (0.10 + 1.15 * deep) + vec3(1.0, 0.93, 0.80) * white * 3.0 * (0.2 + exp(-r * r * 60.0) + 0.6 * exp(-q * q * 40.0));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
/** The plain closed shape behind a face; it also throws the face's shadow, for a thirtieth of the work. */
const back = (K = PLAIN) => {
  const g = faceGeometry({ ...PLAIN, brow: 0, nose: 0, lips: 0, cheek: 0, open: 0, eye: [0.17, 0], wide: K.wide, jaw: K.jaw, long: K.long }, 12, 14, null).front;
  g.scale(0.94, 0.95, 0.35);
  g.translate(0, 0, -0.012);
  return g;
};

/** One of the seven (or the last). size: how many times life size it is. */
export const speakingMask = (name, i, { low, size }) => {
  const K = { ...PLAIN, ...(name === 'LAST' ? LAST : FACES[name]) }, sites = scatter(1000 + i * 771);
  const fine = name === 'LAST' ? (low ? [60, 80] : [100, 132]) : low ? [44, 58] : [76, 100];
  const obj = new THREE.Group(), mat = material(K, sites, i + 1, low), u = mat.userData.u;
  const { front, inside } = faceGeometry(K, ...fine, sites);
  // (from across the hall its triangles would be smaller than a pixel, and the card pays four pixels for each)
  const plainer = low || name === 'LAST' ? front : faceGeometry(K, 38, 50, sites).front;
  const face = new THREE.Mesh(front, mat), within = new THREE.Mesh(inside, mat), dark = new THREE.Mesh(back(K), hollow());
  within.visible = false; // (seen only once it has come apart)
  for (const m of [face, within]) {
    m.frustumCulled = false; // (its pieces go where the shape does not know)
    m.scale.setScalar(size);
    m.userData.noShadow = true;
    m.receiveShadow = true;
  }
  dark.scale.setScalar(size);
  dark.castShadow = true;
  obj.add(face, within, dark);
  // the pieces: where each is, how it moves
  const parts = sites.map(([x, y]) => ({ c: new THREE.Vector3(x * W, y * H, 0.07), p: new THREE.Vector3(x * W, y * H, 0.07), v: new THREE.Vector3(), q: new THREE.Quaternion(), w: new THREE.Vector3(), down: false }));
  const T = new THREE.Matrix4(), B = new THREE.Matrix4(), dq = new THREE.Quaternion(), inv = new THREE.Quaternion(), g = new THREE.Vector3(), world = new THREE.Vector3();
  const api = {
    obj,
    face,
    size,
    broken: -1, // seconds since it broke
    /** How far off the eye is. */
    seen(d) {
      face.geometry = d < 5.5 || api.broken >= 0 ? front : plainer;
    },
    /** wake: 0 to 1, how far the gold has run; lit: your light on it; white: the light the last one turns to. */
    look(wake, lit, white = 0) {
      u.wake.value.set(wake, lit, 0, white);
      dark.material.uniforms.glow.value = 0.25 * lit + wake * 0.9;
      dark.material.uniforms.white.value = white;
    },
    break(rand) {
      api.broken = 0;
      face.geometry = front;
      dark.visible = false;
      within.visible = true;
      for (const P of parts) {
        const out = Math.hypot(P.c.x, P.c.y) + 0.05;
        P.v.set((P.c.x / out) * (0.25 + rand() * 0.35), (P.c.y / out) * 0.3 + 0.35 * rand(), 0.15 + 0.5 * rand()).multiplyScalar(0.9);
        P.w.set(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(5);
      }
    },
    /** floorAt(x, z): the height of the floor under a point of the hall. */
    fall(dt, floorAt) {
      if (api.broken < 0) return;
      api.broken += dt;
      const t = api.broken;
      // for a breath the pieces hang apart in the light, then their weight comes back
      const heavy = S(0.35, 0.9, t);
      obj.updateMatrixWorld();
      inv.copy(obj.quaternion).invert();
      g.set(0, -9.0 * heavy, 0).applyQuaternion(inv).divideScalar(size);
      for (const P of parts) {
        if (!P.down) {
          P.v.addScaledVector(g, dt);
          P.v.multiplyScalar(1 - (1 - heavy) * 2.4 * dt);
          P.p.addScaledVector(P.v, dt);
          dq.set(P.w.x * dt * 0.5, P.w.y * dt * 0.5, P.w.z * dt * 0.5, 1).normalize();
          P.q.premultiply(dq).normalize();
          world.copy(P.p).multiplyScalar(size).applyMatrix4(obj.matrixWorld);
          const f = floorAt(world.x, world.z) + 0.03;
          if (world.y < f) {
            // it strikes the stone, jumps once, and lies
            world.y = f;
            obj.worldToLocal(world);
            P.p.copy(world).divideScalar(size);
            const down = P.v.dot(g) / g.length();
            if (P.hit) P.down = true;
            else P.v.addScaledVector(g, (-1.28 * down) / g.length()).multiplyScalar(0.5);
            P.hit = true;
            P.w.multiplyScalar(0.4);
          }
        }
      }
      api.place();
      u.wake.value.set(1 - S(0.5, 2.6, t), 0.5 * (1 - S(0, 1.5, t)), 0.45 * (1 - S(0, 0.6, t)) ** 2, 0);
    },
    /**
     * The last one opens as you walk into it: k from 0 (whole) to 1 (nothing before you). Its pieces part round the
     * place you come through (its mouth), the nearest to it first, turn slowly, and drift past you on every side.
     */
    open(k, t) {
      within.visible = k > 0.001;
      dark.visible = k < 0.12;
      parts.forEach((P, i) => {
        const x = P.c.x / W, y = P.c.y / H + 0.42, r = Math.hypot(x, y) + 0.05, late = 0.32 * Math.min(1, r), q = S(late, 1, k), e = q * q * (0.6 + 0.4 * q), own = (i * 0.618) % 1;
        P.p.set(P.c.x + (x / r) * W * (1.15 * e + 0.05 * q), P.c.y + (y / r) * H * (1.0 * e + 0.05 * q) + 0.004 * q * Math.sin(t * 0.7 + i), P.c.z + (0.16 + 0.22 * own) * e);
        P.w.set(-(y / r) * 1.0 + (own - 0.5) * 0.9, (x / r) * 1.1, (own - 0.5) * 1.3).normalize();
        P.q.setFromAxisAngle(P.w, q * (0.7 + 0.8 * own) + 0.02 * q * Math.sin(t * 0.5 + i * 2));
      });
      api.place();
    },
    place() {
      parts.forEach((P, k) => {
        T.makeRotationFromQuaternion(P.q).setPosition(P.p);
        u.piece.value[k].copy(T).multiply(B.makeTranslation(-P.c.x, -P.c.y, -P.c.z));
      });
    },
  };
  return api;
};

/** For shapes that only throw a shadow. */
export const UNSEEN = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
export const shadowOnly = (m) => {
  m.castShadow = true;
  m.receiveShadow = false;
  m.frustumCulled = false;
  return m;
};

/**
 * The others: three plain faces, many times over. Each frame: begin(), set(i, matrix, how far from the eye) for every one,
 * done(). Those close by have all their corners; from further off a triangle would be smaller than a pixel.
 */
export const crowdOfMasks = (n, low) => {
  const kinds = [
    { ...PLAIN, color: 0xa9a298 },
    { ...PLAIN, smile: 0.6, arch: 0.8, brow: 0.7, color: 0xb0a694 },
    { ...PLAIN, smile: -0.55, brow: 1.3, tilt: -0.08, open: 0.5, eye: [0.165, 0.08], color: 0x9fa19f },
  ];
  const per = Math.ceil(n / kinds.length), close = [], off = [], shades = [];
  kinds.forEach((K, k) => {
    const mat = material(K, null, 20 + k, low);
    const make = (cols, rows) => {
      const m = new THREE.InstancedMesh(faceGeometry(K, cols, rows, null).front, mat, per);
      m.userData.noShadow = true;
      m.receiveShadow = true;
      m.frustumCulled = false; // they move far from where they started
      m.name = 'masks';
      return m;
    };
    off.push(low ? make(20, 26) : make(24, 32));
    if (!low) close.push(make(32, 42));
    // (their shadows, too, from a plain shape in the same places)
    shades.push(shadowOnly(new THREE.InstancedMesh(back(), UNSEEN, per)));
  });
  const all = [...off, ...close, ...shades];
  return {
    list: all,
    count: per * kinds.length,
    begin() {
      for (const m of [...off, ...close]) m.count = 0;
    },
    set(i, M, d) {
      const k = i % kinds.length, m = d < 5 && close[k] ? close[k] : off[k];
      m.setMatrixAt(m.count++, M);
      shades[k].setMatrixAt(Math.floor(i / kinds.length), M);
    },
    done() {
      for (const m of all) m.instanceMatrix.needsUpdate = true;
    },
  };
};

/** Gold dust thrown out as a mask breaks. One for all of them: they break one at a time. */
export const goldDust = (low) => {
  const N = low ? 60 : 140, seed = new Float32Array(N * 4);
  let s = 5150;
  for (let i = 0; i < seed.length; i++) seed[i] = (s = (s * 16807) % 2147483647) / 2147483647;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { age: { value: 9 }, size: { value: 900 }, drawScale },
    vertexShader: /* glsl */ `attribute vec4 seed; uniform float age; uniform float size; uniform float drawScale; varying float vA;
      void main() {
        float a = seed.x * 6.283, q = 0.42 * sqrt(seed.y), life = 1.6 + 2.6 * seed.z, k = clamp(age / life, 0.0, 1.0);
        vec3 p = vec3(cos(a) * q * 0.8, sin(a) * q * 1.1, 0.1), v = vec3(cos(a) * (0.4 + seed.w), sin(a) * (0.3 + seed.w) + 0.3, 0.8 * seed.z);
        p += v * (1.0 - exp(-age * 2.2)) * 0.75; p.y -= 0.22 * age * age * (0.3 + 0.7 * seed.w);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;
        float s = size * (0.008 + 0.012 * seed.w) / max(-mv.z, 0.3); gl_PointSize = clamp(s, 1.6, 14.0) * drawScale;
        vA = pow(1.0 - k, 1.3) * clamp(s / 1.6, 0.25, 1.0) * (0.65 + 0.35 * sin(age * 14.0 + seed.x * 60.0));
      }`,
    fragmentShader: /* glsl */ `varying float vA; void main() { float f = max(1.0 - length(gl_PointCoord - 0.5) * 2.0, 0.0); gl_FragColor = vec4(vec3(1.0, 0.62, 0.22) * f * f * 5.0 * vA, 1.0); }`,
  });
  const p = new THREE.Points(geo, mat);
  p.frustumCulled = false;
  p.visible = true;
  p.name = 'gold dust';
  return p;
};
