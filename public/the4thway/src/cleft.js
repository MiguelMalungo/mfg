import * as THREE from 'three';
import { rng } from './textures.js';
import { applyStone } from './stone.js';
import { latticeTexture, latticeNoise as noise } from './lattice.js';

/*
 * The way into the tower: its front is split to the foot, and you go in where it is split widest.
 *
 * It is a real hollow in thick stone, not a picture of one: a mouth with broken edges, worn steps that lead in and up,
 * and a passage that turns out of sight. Stone breaks in flat faces with sharp edges, so it is laid out in some nine
 * hundred of them, each then cut finer, its edges a little worn. The light comes from round the turn. How much of it
 * each corner of the stone can see, and how much the lit wall gives on to the rest, is worked out here once (`bake`),
 * so the mouth's own edges stand dark and moonlit before a bright wall.
 *
 * spire.js cuts the hole into the tower's face (`brokenAt`) and draws the thin crack above it; toward its top this
 * hollow looks as that crack does (the same sums in both shaders). All in the tower's own metres: +z toward the plain,
 * x = AT in the middle of the split; "deep" (d) is metres in from the wall's face.
 */
export const AT = -0.69, MOUTH = 6.5; // where, and how high it is before it is only a crack
const FAR = 6.35; // (z = FAR - d, once inside)
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a, b, k) => a + (b - a) * k;

/** The crack's two edges at a height, from AT to the left and to the right (crackAt in spire.js). */
const middle = (y) => (noise(y * 0.17, 3) - 0.5) * 2.4 * step(3, 14, y) + (noise(y * 0.75, 9) - 0.5) * 0.45 * step(3.6, 7, y) + (noise(y * 3.1, 14) - 0.5) * 0.16;
const crackAt = (y) => {
  const c = middle(y), w = mix(0.24, 0.07, step(6, 72, y)) * (0.5 + noise(y * 0.6, 21));
  return [w * (0.7 + 0.7 * noise(y * 4.3, 31)) - c, w * (0.7 + 0.7 * noise(y * 4.7, 47)) + c];
};

/* the broken edge, corner by corner: straight from one to the next. At each height [how far the split reaches from AT,
   how much further the wall's face has come away], left and right */
const ROWS = [-0.45, 0.2, 0.62, 1.0, 1.34, 1.64, 1.9, 2.1, 2.5, 2.92, 3.34, 3.78, 4.24, 4.7, 5.15, 5.6, 6.05, MOUTH], TOP = ROWS.length - 1;
const WIDE = [[-1, 1.04], [0, 1.0], [1.4, 0.90], [2.6, 0.76], [3.6, 0.56], [4.6, 0.36], [5.5, 0.22], [9, 0.1]];
const edges = [0, 1].map((s) => {
  const r = rng(s ? 6211 : 5077);
  let run = 0, off = 0.2;
  return ROWS.map((y, k) => {
    let q = 0;
    while (y > WIDE[q + 1][0]) q++;
    const w = mix(WIDE[q][1], WIDE[q + 1][1], (y - WIDE[q][0]) / (WIDE[q + 1][0] - WIDE[q][0])), own = crackAt(y)[s], high = step(4.4, 6.2, y);
    // (it runs on for a while, and jumps; here and there a large piece of the wall's face has come away with it)
    if (r() > 0.5) run = r() - 0.5;
    if (r() > 0.55) off = 0.06 + 0.42 * r() ** 1.5;
    const gap = k === TOP ? own : Math.max(mix(w * (1 + 0.34 * run + 0.08 * (r() - 0.5)), own + 0.05, high), y > 4.9 ? own + 0.02 : 0);
    return [gap, k === TOP ? 0.01 : mix(off * (0.85 + 0.3 * r()), 0.035 + 0.05 * r(), step(2.6, 5.2, y))];
  });
});
/** How far the wall is broken away to the left and to the right of AT, at a height: from there in, the stone is this file's. */
export const brokenAt = (y) => {
  let k = 0;
  while (k < TOP - 1 && y > ROWS[k + 1]) k++;
  const t = Math.min(1, Math.max(0, (y - ROWS[k]) / (ROWS[k + 1] - ROWS[k])));
  return edges.map((e) => mix(e[k][0] + e[k][1], e[k + 1][0] + e[k + 1][1], t));
};

/** Broken rock's larger planes, each tipped its own way. About -1 to 1. */
const rock = (x, y, z, size, seed) => {
  const X = x / size, Y = y / size, Z = z / size, ix = Math.floor(X), iy = Math.floor(Y), iz = Math.floor(Z);
  let sum = 0, all = 0;
  for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const a = ix + i, b = iy + j, c = iz + k;
    let h = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(c, 2147483647) ^ Math.imul(seed + 7, 1274126177)) >>> 0;
    const r = () => ((h = (Math.imul(h ^ (h >>> 13), 1103515245) + 12345) >>> 0) / 4294967296);
    r();
    const dx = X - a - r(), dy = Y - b - r(), dz = Z - c - r(), w = Math.exp(-15 * (dx * dx + dy * dy + dz * dz));
    sum += w * ((r() - 0.5) * 1.1 + (dx * (r() - 0.5) + dy * (r() - 0.5) + dz * (r() - 0.5)) * 1.7);
    all += w;
  }
  return sum / (all + 1e-9);
};

/* the passage, going in: how far it has turned aside, how high it is, where its floor lies */
const bend = (d) => 2.5 * step(1.6, 5.4, d) + 0.35 * Math.max(0, d - 4);
const topAt = (d) => mix(MOUTH, 3.75, step(1.55, 3.8, d)) - 0.25 * step(3.8, 5.4, d);
const STEPS = [[-1.45, 0.16], [0.9, 0.34], [1.64, 0.52], [2.38, 0.70], [7.5]];
const floorAt = (d) => (d < STEPS[1][0] ? 0.16 : d < STEPS[2][0] ? 0.34 : d < STEPS[3][0] ? 0.52 : 0.70);
const COLS = [0, 0.16, 0.36, 0.8, 1.2, 1.6, 2.0, 2.35, 2.7, 3.05, 3.4, 3.75, 4.1, 4.5, 5.0, 5.6, 6.5, 7.2, 7.5], END = COLS.length - 1;
const LAMP = [5.75, 0.25, 2.25]; // the light: how deep in, how far across, how high

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

/** All of its stone as one shape. For each corner: `deep` = how deep in it is, how open it lies, how much of the lamp it sees; `soft` = the light the lit wall gives on, as one arrow. */
export const cleftShape = (low, faceZ) => {
  const P = [], N = [], D = [], B = [], I = [];
  const put = (p, n, d, open, sees, soft) => (P.push(p.x, p.y, p.z), N.push(n.x, n.y, n.z), D.push(d, open, sees), B.push(soft.x, soft.y, soft.z), P.length / 3 - 1);

  /* the walls' corners */
  const walls = [0, 1].map((s) => {
    const r = rng(s ? 917 : 733), g = s ? 1 : -1;
    return ROWS.map((row, k) => COLS.map((col, j) => {
      let y = row, d = col, x, z;
      const [gap, chip] = edges[s][k], top = k === TOP, still = !k || top || j === END, q = [r(), r(), r(), r()];
      if (j && !still) y += (q[0] - 0.5) * 0.55 * Math.min(ROWS[k + 1] - row, row - ROWS[k - 1]);
      if (j === 0) (x = AT + g * (gap + chip + 0.012)), (z = faceZ(x, y) + 0.004);
      else if (j === 1) (x = AT + g * (gap + chip * (0.3 + 0.4 * q[1]))), (d = (0.05 + 0.5 * chip) * (0.6 + 0.8 * q[2])), (z = faceZ(x, y) - d);
      else if (j === 2) (x = AT + g * gap), (d = 0.24 + 0.32 * q[2]), (z = faceZ(x, y) - d);
      else {
        if (j < END - 1 && !top) d += (q[1] - 0.5) * 0.45 * (COLS[j + 1] - COLS[j - 1]) * 0.5;
        const t = (row + 0.45) / (MOUTH + 0.45), in_ = step(mix(0.45, 1.4, step(3.8, 5.6, row)), 2.4, d), end = step(6.6, 7.5, d);
        y = mix(-0.45, topAt(d), t) + (y - row) * (topAt(d) / MOUTH);
        // (deeper in it is no longer a crack but a way for one to walk: as wide as two, and closed over your head)
        const w = (top ? gap * (1 - step(1.45, 2.0, d)) : mix(gap, 0.92 * Math.sqrt(Math.max(0, 1 - t ** 5)), in_)) * Math.sqrt(1 - end * end);
        const turn = (bend(d + 0.01) - bend(d - 0.01)) / 0.02, L = Math.hypot(1, turn);
        x = AT + bend(d) + g * w, z = mix(faceZ(AT + g * gap, row), FAR, step(0.3, 1.6, d)) - d;
        if (!top) {
          const e = mix(0.09, 0.25, step(0.4, 1.6, d)) * (1 - 0.7 * step(3.4, 5.6, row) * (1 - in_)) * (1 - end), b = (rock(x, y, z, 0.95, 3) + (q[3] - 0.5) * 0.7) * e;
          x += (g * b) / L, z += (g * b * turn) / L;
        }
      }
      return { p: V(x, y, z), d, n: V(), hold: j && !still ? 1 : 0, edge: !j, soft: V(), sees: 0 };
    }));
  });
  const faces = [];
  walls.forEach((W, s) => {
    const r = rng(s ? 41 : 43);
    for (let k = 0; k < TOP; k++) for (let j = 0; j < END; j++) {
      const a = W[k][j], b = W[k][j + 1], c = W[k + 1][j + 1], e = W[k + 1][j], two = r() < 0.5 ? [[a, b, c], [a, c, e]] : [[a, b, e], [b, c, e]];
      for (const t of two) faces.push({ c: s ? [t[0], t[2], t[1]] : t });
    }
  });
  const u = V(), v = V(), w = V(), nextTo = new Map();
  let id = 0;
  for (const W of walls) for (const row of W) for (const c of row) c.id = id++;
  for (const f of faces) {
    f.n = u.subVectors(f.c[1].p, f.c[0].p).cross(v.subVectors(f.c[2].p, f.c[0].p)).clone();
    f.area = f.n.length() / 2;
    for (const c of f.c) c.n.add(f.n);
    f.n.normalize();
    f.mid = V().add(f.c[0].p).add(f.c[1].p).add(f.c[2].p).multiplyScalar(1 / 3);
    for (let i = 0; i < 3; i++) { const a = f.c[i].id, b = f.c[(i + 1) % 3].id, key = a < b ? a * 4096 + b : b * 4096 + a; (nextTo.get(key) ?? nextTo.set(key, []).get(key)).push(f); }
  }
  for (const W of walls) for (const row of W) for (const c of row) c.n.normalize();

  /* the light. Seen from above, the two walls are two lines; what a line of sight crosses hides the lamp */
  const lines = [], from = (d, off = 0) => [AT + bend(d) + off, FAR - d];
  walls.forEach((W, s) => {
    const line = COLS.slice(2).map((_, j) => { let x = 0, z = 0, n = 0; ROWS.forEach((y, k) => { if (y > 0.5 && y < 2.6) (x += W[k][j + 2].p.x), (z += W[k][j + 2].p.z), n++; }); return [x / n, z / n]; });
    lines.push([AT + (s ? 5 : -5), line[0][1], ...line[0]]); // (the tower's face)
    for (let i = 1; i < line.length; i++) lines.push([...line[i - 1], ...line[i]]);
  });
  const L = new Float64Array(lines.flat());
  const clear = (x0, z0, x1, z1) => {
    const dx = x1 - x0, dz = z1 - z0;
    for (let i = 0; i < L.length; i += 4) {
      // (the two ends of the wall's piece on one side of the line of sight: no)
      const a = L[i] - x0, b = L[i + 1] - z0, c = L[i + 2] - x0, e = L[i + 3] - z0, p = a * dz - b * dx, q = c * dz - e * dx;
      if (p * q > 0) continue;
      const t = (a * q - c * p) / (q - p || 1e-12), s = (b * q - e * p) / (q - p || 1e-12), k = t * dx + s * dz;
      if (k > 0 && k < dx * dx + dz * dz) return false;
    }
    return true;
  };
  // (from a little out in the open: its own unevenness is no wall)
  const open = (p, d) => { const [cx, cz] = from(Math.max(d, 0)), k = d < 0.2 ? 0.3 : 0.42; return [mix(p.x, cx, k), d < 0.2 ? p.z + 0.12 : mix(p.z, cz, k)]; };
  const lamps = [-0.75, -0.4, 0, 0.4, 0.75].map((o) => from(LAMP[0], o)), at = V(from(LAMP[0], LAMP[1])[0], LAMP[2], from(LAMP[0])[1]);
  const sees = (p, d) => { const [x, z] = open(p, d); return (lamps.reduce((n, l) => n + clear(x, z, l[0], l[1]), 0) / lamps.length) * (1 - 0.6 * step(4.6, 6.0, d)); }; // (its own end of the passage is not to outshine the rest)
  const lit = [];
  for (const f of faces) {
    f.d = (f.c[0].d + f.c[1].d + f.c[2].d) / 3;
    if (f.d < 1) continue;
    u.subVectors(at, f.mid);
    const q = u.length(), k = Math.max(0, f.n.dot(u) / q);
    if (k > 0) lit.push({ p: f.mid, n: f.n, o: open(f.mid, f.d), e: (f.area * k * sees(f.mid, f.d)) / (0.6 + q * q) });
  }
  lit.sort((a, b) => b.e - a.e);
  let all = 0, kept = 0;
  lit.forEach((l, i) => ((all += l.e), i < 40 && (kept += l.e)));
  lit.length = Math.min(lit.length, 40);
  const soft = (p, d, out = V()) => {
    const [x, z] = open(p, d);
    for (const l of lit) {
      u.subVectors(l.p, p);
      const q = u.lengthSq(), k = -u.dot(l.n);
      if (k > 0 && clear(x, z, l.o[0], l.o[1])) out.addScaledVector(u, (l.e * (all / kept) * k) / (Math.PI * (q + 0.2) * q));
    }
    return out;
  };
  for (const W of walls) for (const row of W) for (const c of row) (c.sees = sees(c.p, c.d)), soft(c.p, c.d, c.soft);

  /* each face cut finer: its edges worn round, dirt in the corners where two lean together */
  const n = low ? 2 : 4, room = Array.from({ length: ((n + 1) * (n + 2)) / 2 }, () => [V(), V()]), pts = room.map((q) => q[0]), nrm = room.map((q) => q[1]), idx = (a, b) => a * (n + 1) - (a * (a - 1)) / 2 + b;
  const tint = rng(77);
  for (const f of faces) {
    const own = 0.86 + 0.28 * tint(); // (no two breaks are quite the same grey)
    if (f.area < 1e-5) continue;
    const [A, Bb, C] = f.c, base = P.length / 3, near = [0, 1, 2].map((i) => { const a = f.c[i].id, b = f.c[(i + 1) % 3].id; return nextTo.get(a < b ? a * 4096 + b : b * 4096 + a).find((o) => o !== f); });
    const far = [C, A, Bb].map((c, i) => { const p = f.c[i].p, q = f.c[(i + 1) % 3].p, e = u.subVectors(q, p).normalize(); v.subVectors(c.p, p); return v.addScaledVector(e, -v.dot(e)).length(); }); // (each corner's height over the edge across from it)
    const turned = near.map((o) => (o ? Math.max(-1, Math.min(1, u.subVectors(o.mid, f.mid).normalize().dot(o.n) * 1.5)) : 0)); // (above nought: a ridge)
    for (let a = 0, i = 0; a <= n; a++) for (let b = 0; b <= n - a; b++, i++) {
      const kb = b / n, kc = a / n, ka = 1 - kb - kc, p = pts[i].set(0, 0, 0).addScaledVector(A.p, ka).addScaledVector(Bb.p, kb).addScaledVector(C.p, kc);
      const hold = (ka * A.hold + kb * Bb.hold + kc * C.hold), d = ka * A.d + kb * Bb.d + kc * C.d;
      if (hold > 0) p.addScaledVector(w.copy(A.n).multiplyScalar(ka).addScaledVector(Bb.n, kb).addScaledVector(C.n, kc), 0.085 * hold * (noise(p.x * 4.1 + p.z * 1.3 + 7, p.y * 4.7) + 0.5 * noise(p.z * 8.3 + 31, p.y * 9.1 + p.x * 3.0) - 0.75) * step(0, 0.3, d + 0.1) * (1 - 0.6 * step(3.6, 5.6, p.y)));
      else if ((ka === 0 || A.edge) && (kb === 0 || Bb.edge) && (kc === 0 || C.edge)) p.z = faceZ(p.x, p.y) + 0.004;
      nrm[i].set(0, 0, 0);
    }
    for (let a = 0; a < n; a++) for (let b = 0; b < n - a; b++) for (const t of b < n - a - 1 ? [[idx(a, b), idx(a, b + 1), idx(a + 1, b)], [idx(a, b + 1), idx(a + 1, b + 1), idx(a + 1, b)]] : [[idx(a, b), idx(a, b + 1), idx(a + 1, b)]]) {
      I.push(...t.map((i) => base + i));
      u.subVectors(pts[t[1]], pts[t[0]]).cross(v.subVectors(pts[t[2]], pts[t[0]]));
      for (const i of t) nrm[i].add(u);
    }
    let i = 0;
    for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++, i++) {
      const k = [1 - (a + b) / n, b / n, a / n], p = pts[i], m = nrm[i].normalize().multiplyScalar(0.4).add(f.n), d = k[0] * A.d + k[1] * Bb.d + k[2] * C.d;
      let ao = 1 - 0.5 * Math.exp(-Math.max(p.y - floorAt(d), 0) / 0.16) * step(-0.2, 0.3, d);
      for (let e = 0; e < 3; e++) {
        if (!near[e]) continue;
        const off = k[(e + 2) % 3] * far[e];
        m.addScaledVector(near[e].n, Math.exp(-off / 0.022));
        ao *= turned[e] < 0 ? 1 + turned[e] * (0.5 * Math.exp(-off / 0.12) + 0.4 * Math.exp(-off / 0.02)) : 1 + 0.22 * turned[e] * Math.exp(-off / 0.03);
      }
      put(p, m.normalize(), d, ao * own, k[0] * A.sees + k[1] * Bb.sees + k[2] * C.sees, w.copy(A.soft).multiplyScalar(k[0]).addScaledVector(Bb.soft, k[1]).addScaledVector(C.soft, k[2]));
    }
  }

  /* above it, behind the wall's face, the split goes on as deep as the crack is drawn: you see up into it from below */
  {
    const [a, b] = [AT - edges[0][TOP][0], AT + edges[1][TOP][0]], z0 = faceZ(AT, MOUTH), none = V();
    const wall = (x, n, z) => { const k = P.length / 3; for (const y of [MOUTH, 8.7]) for (let i = 0; i <= 6; i++) put(V(x, y, z0 - 0.004 - (i / 6) * 1.5), n, (i / 6) * 1.5, 1, 0, none); for (let i = 0; i < 6; i++) I.push(...(z ? [k + i, k + i + 7, k + i + 1, k + i + 1, k + i + 7, k + i + 8] : [k + i, k + i + 1, k + i + 7, k + i + 1, k + i + 8, k + i + 7])); };
    wall(a, V(1, 0, 0), false), wall(b, V(-1, 0, 0), true);
    const k = P.length / 3;
    for (const y of [5.7, 8.7]) for (const x of [a - 0.2, b + 0.2]) put(V(x, y, z0 - 1.5), V(0, 0, 1), 1.5, 1, 0, none);
    I.push(k, k + 1, k + 3, k, k + 3, k + 2);
  }

  /* the floor: a threshold, three steps up, and on into the light. Hollowed where feet have gone, their noses chipped */
  const sheet = (nu, nv, fn) => {
    const b = P.length / 3, pts = [], nrm = [], ds = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [x, y, z, d, ao = 1] = fn(i / nu, j / nv, j); pts.push(V(x, y, z)), nrm.push(V()), ds.push([d, ao]); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const k = j * (nu + 1) + i;
      for (const t of [[k, k + 1, k + nu + 2], [k, k + nu + 2, k + nu + 1]]) {
        u.subVectors(pts[t[1]], pts[t[0]]).cross(v.subVectors(pts[t[2]], pts[t[0]]));
        for (const q of t) nrm[q].add(u), I.push(b + q);
      }
    }
    // (its light at every sixth place across, and between them by their distance)
    for (let j = 0; j <= nv; j++) {
      const row = j * (nu + 1), at6 = Array.from({ length: nu / 6 + 1 }, (_, i) => { const k = row + i * 6; return [sees(pts[k], ds[k][0]), soft(pts[k], ds[k][0])]; });
      for (let i = 0; i <= nu; i++) { const k = row + i, q = Math.min(nu / 6 - 1, Math.floor(i / 6)), t = i / 6 - q; put(pts[k], nrm[k].normalize(), ds[k][0], ds[k][1], mix(at6[q][0], at6[q + 1][0], t), w.copy(at6[q][1]).lerp(at6[q + 1][1], t)); }
    }
  };
  const hollow = (x, d, mid) => 0.014 * (noise(x * 2.3 + 4, d * 2.1) - 0.5) - 0.028 * Math.exp(-((x - mid) ** 2) / 0.35);
  // (a nose is straight; pieces are out of it)
  const bite = (x, d0) => 0.30 * Math.max(0, noise(x * 2.9 + 20, d0 * 9 + 3) - 0.70) + 0.05 * Math.max(0, noise(x * 9 + 9, d0 * 5) - 0.5);
  const OFF = [0, 0.018, 0.05, 0.13];
  for (let i = 0; i < STEPS.length - 1; i++) {
    const [d0, y] = STEPS[i], d1 = STEPS[i + 1][0], nu = low ? 12 : 30, rest = low ? 3 : 6;
    sheet(nu, OFF.length - 1 + rest, (a, b, j) => {
      const mid0 = AT + bend(d0), x0 = mid0 + (a * 2 - 1) * 1.3, off = j < OFF.length ? OFF[j] : mix(OFF[3], d1 - d0 + 0.06, (j - OFF.length + 1) / rest), d = d0 + off, x = x0 + bend(d) - bend(d0);
      const nose = i ? 0.034 * (1 - Math.sqrt(1 - (1 - Math.min(1, off / 0.05)) ** 2)) : 0.25 * step(0.28, 0.0, off + 0.12 * noise(x * 3, 2) - 0.06);
      return [x, y + hollow(x, d, AT + bend(d)) - nose, FAR - d - (i ? bite(x0, d0) * step(0.2, 0, off) : 0), d];
    });
    if (i) sheet(nu, 3, (a, b) => {
      const mid = AT + bend(d0), x = mid + (a * 2 - 1) * 1.3, h = y - STEPS[i - 1][1] + 0.09;
      return [x, y - h + (h - 0.034 + hollow(x, d0, mid)) * b, FAR - d0 - bite(x, d0) - 0.02 * (1 - b) - 0.012 * noise(x * 7, b * 3 + d0), d0 - 0.001, 0.45 + 0.55 * b];
    });
  }

  // what broke off lies before it, half in the water, out of the way: blocks, their corners knocked off
  const r = rng(4243);
  for (const [x, z, k] of [[-2.5, 7.9, 0.62], [-3.25, 8.5, 0.4], [-2.05, 8.75, 0.3], [0.95, 7.75, 0.5], [1.55, 8.4, 0.72], [2.45, 8.0, 0.42], [1.0, 9.0, 0.24], [-3.9, 7.8, 0.55]]) {
    const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 0.7 - 0.35, r() * 6, r() * 0.7 - 0.35)), cuts = [];
    for (const [a, b, c, h] of [[1, 0, 0, 0.52], [-1, 0, 0, 0.5], [0, 1, 0, 0.36], [0, -1, 0, 0.42], [0, 0, 1, 0.42], [0, 0, -1, 0.45]]) cuts.push([V(a + (r() - 0.5) * 0.35, b + (r() - 0.5) * 0.35, c + (r() - 0.5) * 0.35).normalize(), h * (0.85 + 0.3 * r())]);
    for (let i = 0; i < 9; i++) cuts.push([V(r() - 0.5, r() - 0.5, r() - 0.5).normalize(), 0.44 + 0.14 * r()]);
    const seg = low ? 4 : 8, g = new THREE.BoxGeometry(1, 0.8, 0.86, seg, seg, seg), p = g.attributes.position, b = P.length / 3, glow = soft(V(x, 0.4, z), -1), far = new Float64Array(cuts.length), m = V(), at_ = V();
    for (let i = 0; i < p.count; i++) {
      const dir = u.fromBufferAttribute(p, i).normalize();
      let q = 9;
      for (let j = 0; j < far.length; j++) q = Math.min(q, (far[j] = cuts[j][1] / Math.max(dir.dot(cuts[j][0]), 0.05)));
      m.set(0, 0, 0);
      for (let j = 0; j < far.length; j++) if (far[j] < q + 0.08) m.addScaledVector(cuts[j][0], Math.exp((q - far[j]) / 0.014));
      at_.copy(dir).multiplyScalar(q * (1 + 0.05 * (noise(dir.x * 6 + 9, dir.y * 6 + dir.z * 5) - 0.5)) * k * 1.45).applyQuaternion(turn).add(v.set(x, 0.14 * k + 0.02, z));
      put(at_, m.normalize().applyQuaternion(turn), -1, 1, 0, glow);
    }
    for (const i of g.index.array) I.push(b + i);
  }
  const shape = new THREE.BufferGeometry();
  shape.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  shape.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  shape.setAttribute('deep', new THREE.Float32BufferAttribute(D, 3));
  shape.setAttribute('soft', new THREE.Float32BufferAttribute(B, 3));
  shape.setIndex(I);
  shape.userData.lamp = at;
  return shape;
};

export const buildCleft = ({ low, faceZ, time, dim, opened }) => {
  const shape = cleftShape(low, faceZ), at = shape.userData.lamp, lattice = { value: latticeTexture() };
  const mat = new THREE.MeshStandardMaterial({ color: 0x8f8778, roughness: 0.92, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    applyStone(sh, { scale: 0.24, bump: 0.04, contrast: 0.9, wet: 1 }); // (as on the tower's face: the grain runs on from one to the other)
    Object.assign(sh.uniforms, { time, far: dim, opened, lattice });
    const put = (from, to, key = 'fragmentShader') => {
      if (!sh[key].includes(from)) throw new Error('cleft: not in the shader: ' + from);
      sh[key] = sh[key].replace(from, to);
    };
    const vary = 'varying vec3 vD; varying vec3 vSoft; varying vec3 vIn; varying vec3 vEyeIn; varying vec3 vLamp;';
    put('#include <common>', `#include <common>\n${vary} attribute vec3 deep; attribute vec3 soft;`, 'vertexShader');
    put('#include <project_vertex>', `#include <project_vertex>
      vIn = position; vD = deep; vSoft = mat3(modelMatrix) * soft; vEyeIn = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
      vLamp = (modelMatrix * vec4(${at.toArray().map((q) => q.toFixed(3)).join(', ')}, 1.0)).xyz;`, 'vertexShader');
    put('#include <common>', `#include <common>\n${vary} uniform float time; uniform float far; uniform float opened; uniform sampler2D lattice;
      float cn(vec2 p) { vec2 i = floor(p), g = p - i; return texture2D(lattice, (i + g * g * (3.0 - 2.0 * g) + 0.5) / 256.0).r; }`);
    put('// STONE_COLOUR', `{
        // (the same long stains as on the wall it is broken out of; a fresh break is paler)
        float d = vD.x, out_ = smoothstep(0.5, 0.1, d);
        diffuseColor.rgb *= mix(1.0, 0.72 + 0.5 * cn(vec2(vIn.x * 1.6, vIn.y * 0.06)) * (0.7 + 0.6 * cn(vec2(vIn.x * 5.0, vIn.y * 0.11))), out_);
        diffuseColor.rgb *= mix(1.0, max(vD.y, 0.0), 0.75);
      }
      // STONE_COLOUR`);
    put('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.directSpecular *= 0.3 * smoothstep(0.5, 0.1, vD.x);');
    put('#include <opaque_fragment>', `{
        vec3 wn = inverseTransformDirection(normal, viewMatrix), alb = diffuseColor.rgb;
        float d = vD.x, high = smoothstep(4.3, 6.1, vIn.y), out_ = smoothstep(mix(0.35, 0.03, high), 0.0, d), breathe = 0.86 + 0.14 * sin(time * 0.7) + 0.1 * (cn(vec2(time * 1.7, 5.0)) - 0.5);
        // the night does not reach in
        outgoingLight *= mix(0.03, 1.0, smoothstep(1.5, 0.1, d)) * vD.y * mix(1.0, out_, high);
        // the lamp beyond the turn, where it can be seen from; and what the wall it strikes gives on
        vec3 to = vLamp - vStoneP;
        float r2 = dot(to, to), sees = vD.z * max(dot(wn, to) / sqrt(r2), 0.0) / (1.4 + r2);
        vec3 light = vec3(1.0, 0.63, 0.29) * 38.0 * sees + vec3(1.0, 0.50, 0.19) * 7.0 * (max(dot(wn, vSoft), 0.0) + 0.28 * length(vSoft)) * vD.y;
        // (the brighter, the less each part adds: it stays stone, not a lamp)
        vec3 glow = alb * light * 2.6;
        glow *= 1.0 / (1.0 + 0.7 * max(glow.r - 0.5, 0.0));
        // the dust between you and it; it stands thicker toward the crack, where it is all you see
        vec3 ray = vIn - vEyeIn, q = vEyeIn + ray * ((4.35 - vEyeIn.z) / min(vIn.z - vEyeIn.z, -0.02));
        float in_ = max(d - 0.3, 0.0), hx = (q.x - ${(AT + middle(MOUTH)).toFixed(3)}) * 1.1, up = q.y, body = 0.55 + 0.6 * cn(vec2(up * 0.23, 77.0));
        float mist = 0.6 * cn(vec2(hx * 2.2, up * 1.1 - time * 0.33)) + 0.4 * cn(vec2(hx * 5.0 + 9.0, up * 2.6 - time * 0.6));
        vec3 back = mix(vec3(1.0, 0.46, 0.13), vec3(1.0, 0.80, 0.48), clamp(body * (0.45 + 0.8 * mist), 0.0, 1.0)) * body * (0.7 + 0.9 * mist) * 1.75;
        glow = mix(glow, back * vec3(0.46, 0.40, 0.33), (1.0 - exp(-in_ * 0.055)) * (0.3 + 1.1 * mist));
        // and what falls in through the crack hangs down in it in streaks, lower here than there: no line where it ends
        float hang = smoothstep(2.9, 5.9, 0.35 * up + 0.65 * vIn.y + 2.4 * (0.65 * cn(vec2(hx * 3.4 + 3.0, up * 0.4 - time * 0.07)) + 0.35 * cn(vec2(hx * 8.0 + 30.0, up * 0.7 - time * 0.11)) - 0.5));
        glow = mix(glow, back * mix(vec3(0.62, 0.54, 0.44), vec3(1.0), hang), 0.92 * hang * smoothstep(0.1, 1.2, d));
        // near its top it is the crack (the same sums as in spire.js)
        float k = clamp(d / 1.4, 0.0, 1.0);
        vec3 side = vec3(1.0, 0.52, 0.17) * (0.10 + 1.7 * k * k) * (0.55 + 0.9 * cn(vec2(vIn.y * 3.0, d * 4.0)) * cn(vec2(vIn.y * 9.0, d * 11.0 + 5.0)));
        glow = mix(glow, mix(side, back, smoothstep(0.9, 1.4, d)), high * (1.0 - out_));
        // and its light on the wall round it
        float off = max(abs(vIn.x - (${AT.toFixed(2)})) - 1.05 * pow(clamp(1.0 - vIn.y / 7.6, 0.0, 1.0), 1.2), 0.0);
        glow += vec3(1.0, 0.54, 0.18) * mix(exp(-off / (0.16 + 0.34 * smoothstep(6.0, 1.0, vIn.y))) * mix(0.16, 0.45, smoothstep(3.0, 6.0, vIn.y)), 1.0, high) * (mix(0.03, 0.12, high) + 4.5 * alb) * (0.55 + 0.3 * smoothstep(9.0, 1.5, vIn.y)) * (0.35 + 0.65 * max(wn.z, 0.0)) * out_ * step(-0.5, d);
        outgoingLight += glow * breathe * far * (0.9 + 0.5 * opened);
      }
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => 'cleft-11';
  const body = new THREE.Mesh(shape, mat);
  body.name = 'the way in';

  /* its breath: the light in the dust and the mist before the mouth, brightest close to the split, in upright blades
     that turn slowly, lying low over the water. How much of it lies along a line of sight is known exactly but for the
     dust; so a few looks are enough, taken where most of the light is */
  const R = 6, breathMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { time, far: dim, opened, lattice },
    vertexShader: /* glsl */ `varying vec3 vP; varying vec3 vEye; varying vec2 vS;
      void main() {
        vS = position.xy;
        // a sheet that faces you, a little nearer than the mouth; the sum below is in the tower's own metres
        vec4 c = modelViewMatrix * vec4(${AT.toFixed(2)}, 2.4, 7.4, 1.0); vec3 to = normalize(-c.xyz);
        vec4 p = c + vec4(position.xy * vec2(${(R * 1.1).toFixed(2)}, ${(R * 0.9).toFixed(2)}), 0.0, 0.0) + vec4(to * min(1.6, length(c.xyz) * 0.4), 0.0);
        mat4 back = inverse(modelViewMatrix); vP = (back * p).xyz; vEye = (back * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: /* glsl */ `uniform float time; uniform float far; uniform float opened; uniform sampler2D lattice; varying vec3 vP; varying vec3 vEye; varying vec2 vS;
      float cn(vec2 p) { vec2 i = floor(p), g = p - i; return texture2D(lattice, (i + g * g * (3.0 - 2.0 * g) + 0.5) / 256.0).r; }
      void main() {
        const vec3 Q = vec3(${AT.toFixed(2)}, 1.7, 6.2);
        vec2 rim = smoothstep(vec2(1.0), vec2(0.4), abs(vS));
        vec3 ray = normalize(vP - vEye), o = vEye - Q;
        float b = dot(o, ray), h = sqrt(max(dot(o, o) - b * b, 0.0) + 0.8);
        // from you to where the line meets the wall, or the water
        float t1 = 40.0;
        // (beside the tower the eye comes near the plane of its wall: there the wall ends the light softly, or an upright edge stands in the sky)
        float t2 = ray.z < -1e-3 ? min(t1, max((6.7 - vEye.z) / ray.z, 0.0)) : t1;
        t1 = mix(t1, t2, smoothstep(6.7, 8.2, vEye.z));
        if (ray.y < -1e-3) t1 = min(t1, (0.02 - vEye.y) / ray.y);
        // (equal steps of the angle at which the light sees you: each holds as much of it)
        float a0 = atan(b / h), a1 = atan((max(t1, 0.0) + b) / h), n = ${low ? '2.0' : '3.0'}, s = 0.0, j = 0.5 + 0.8 * (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5);
        for (float i = 0.0; i < n; i++) {
          float t = h * tan(a0 + (a1 - a0) * (i + j) / n) - b;
          vec3 p = vEye + ray * t, v = p - Q;
          float f = max(v.z, 0.0), out_ = f * inversesqrt(dot(v, v) + 1e-4);
          // (what comes through a tall narrow split spreads as upright blades)
          s += out_ * out_ * sqrt(out_) * (0.3 + 1.5 * cn(vec2(v.x / (f + 0.6) * 4.6 + time * 0.05, 3.0 + 0.3 * p.y))) * (0.3 + 1.4 * cn(vec2(p.x * 0.9 + p.z * 0.5 + time * 0.10, p.y * 0.8 - time * 0.07))) * exp(-max(p.y, 0.0) * 0.16);
        }
        s *= (a1 - a0) / (h * n) * rim.x * rim.y * smoothstep(0.0, 1.3, vP.y); // (gone before the water cuts the sheet)
        gl_FragColor = vec4(vec3(1.0, 0.55, 0.22) * s * 0.13 * far * (1.0 + 0.5 * opened), 1.0);
      }`,
  });
  const breath = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), breathMat);
  breath.frustumCulled = false;
  breath.renderOrder = 3;
  breath.layers.set(1); // (for the eye, not for the water's mirror)
  breath.name = 'light before the way in';
  return { body, breath };
};
