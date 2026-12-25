import * as THREE from 'three';
import { hallStone, inHall, withHall, AIR, KIND, HALL_AT, WINDOWS } from './hall-stone.js';

/*
 * The shape of the tower's hall: piers, arcades, a ribbed vault, aisles with a candle niche in every bay, an apse
 * with windows, the dais. Every piece is built from patches that know their own metres and blocks (hall-stone.js).
 * tower-interior.js keeps the sizes; the player's walls are there too.
 */

export const HALL = { HALF: 8, SPRING: 16, Z0: 20, Z1: -36, BAY: 6, FIRE_Z: -16, APSE: 7.6 };
const { HALF, SPRING, Z0, Z1, BAY, FIRE_Z, APSE } = HALL;
const AISLE = 12.5; // the outer walls' face
const END = Z0 + 0.4; // the entrance wall's face
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** Height of a pointed arch of half-width a, at x from its middle (each side is an arc about the other side's foot). */
export const pointed = (x, a) => Math.sqrt(Math.max(0, 4 * a * a - (a + Math.min(a, Math.abs(x))) ** 2));

/** Collects patches into one geometry. */
class Stone {
  constructor() {
    this.p = [];
    this.n = [];
    this.uv = [];
    this.block = [];
    this.shade = [];
    this.index = [];
  }
  /**
   * A sheet of nu by nv cells. fn(u, v): [x, y, z, along, up, shade?], u and v from 0 to 1. face: a direction it must
   * look (or a point as { at }), so that nobody has to think about winding. round: its u closes on itself.
   */
  patch(nu, nv, fn, { block = [0, 0, 0, 0], face, round = false }) {
    const base = this.p.length / 3, w = nu + 1, pts = [], nor = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const [x, y, z, a = 0, b = 0, s = 1] = fn(i / nu, j / nv);
        const q = V(x, y, z);
        pts.push(q);
        nor.push(V(0, 0, 0));
        this.p.push(x, y, z);
        this.uv.push(a, b);
        this.shade.push(s);
        this.block.push(...block);
      }
    const tris = [], e1 = V(), e2 = V(), c = V(), sum = V();
    let says = 0;
    const tri = (a, b, d) => {
      e1.subVectors(pts[b], pts[a]);
      e2.subVectors(pts[d], pts[a]);
      c.crossVectors(e1, e2);
      if (c.lengthSq() < 1e-14) return;
      tris.push(a, b, d);
      nor[a].add(c), nor[b].add(c), nor[d].add(c);
      if (face.at) says += c.dot(sum.subVectors(face.at, pts[a]));
      else says += c.dot(face);
    };
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = j * w + i;
        tri(a, a + 1, a + w + 1);
        tri(a, a + w + 1, a + w);
      }
    if (round)
      for (let j = 0; j <= nv; j++) {
        const a = nor[j * w], b = nor[j * w + nu];
        a.add(b);
        b.copy(a);
      }
    const k = says < 0 ? -1 : 1;
    for (const q of nor) {
      if (q.lengthSq() < 1e-14) q.set(0, k, 0);
      q.normalize().multiplyScalar(k);
      this.n.push(q.x, q.y, q.z);
    }
    for (let i = 0; i < tris.length; i += 3) this.index.push(base + tris[i], base + tris[i + (k > 0 ? 1 : 2)], base + tris[i + (k > 0 ? 2 : 1)]);
    return this;
  }
  /** Turned about the hall's upright line through (x, z). rings: a list of smooth strips, each [[r, y, shade?], ...]. out(angle): how r is changed. */
  turned(x, z, strips, { seg = 48, block, shape = null, from = 0, to = Math.PI * 2, inside = false }) {
    let up = 0;
    for (const S of strips) {
      const len = [0];
      for (let k = 1; k < S.length; k++) len.push(len[k - 1] + Math.hypot(S[k][0] - S[k - 1][0], S[k][1] - S[k - 1][1]));
      const big = Math.max(...S.map((q) => q[0]));
      const mid = S[S.length >> 1], b0 = S[0], b1 = S[S.length - 1];
      // (which way is out: across the strip, from the axis or upward)
      const flat = Math.abs(b1[1] - b0[1]) < Math.abs(b1[0] - b0[0]) * 0.3;
      this.patch(
        seg,
        S.length - 1,
        (u, v) => {
          const k = Math.round(v * (S.length - 1)), a = from + u * (to - from), r = shape ? shape(a, S[k][0], S[k][1]) : S[k][0];
          return [x + Math.cos(a) * r, S[k][1], z + Math.sin(a) * r, a * big, up + len[k], S[k][2] ?? 1];
        },
        { block, round: to - from > 6.28, face: flat ? V(0, inside ? -1 : 1, 0) : inside ? { at: V(x, mid[1], z) } : { at: V(x + (Math.cos((from + to) / 2) || 1) * 0, 1e4 * 0 + mid[1], z), out: true } },
      );
      up += len[len.length - 1];
    }
    return this;
  }
  /** A moulding drawn along a path. path: [{ p, n }] (n: the way its profile's first number points); b: the way the second does. */
  drawn(path, b, profile, { block, face, shade = 1, smooth = true }) {
    const len = [0];
    for (let k = 1; k < path.length; k++) len.push(len[k - 1] + path[k].p.distanceTo(path[k - 1].p));
    const strip = (P, o) => {
      const l = [0];
      for (let k = 1; k < P.length; k++) l.push(l[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
      this.patch(
        path.length - 1,
        P.length - 1,
        (u, v) => {
          const i = Math.round(u * (path.length - 1)), k = Math.round(v * (P.length - 1)), { p, n } = path[i], bb = path[i].b || b;
          return [p.x + n.x * P[k][0] + bb.x * P[k][1], p.y + n.y * P[k][0] + bb.y * P[k][1], p.z + n.z * P[k][0] + bb.z * P[k][1], len[i], o + l[k] + 0.01, P[k][2] ?? shade];
        },
        { block, face },
      );
      return l[l.length - 1];
    };
    if (smooth) strip(profile, 0);
    else for (let k = 0, o = 0; k + 1 < profile.length; k++) o += strip([profile[k], profile[k + 1]], o);
    return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry();
    const set = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    set('position', this.p, 3);
    set('normal', this.n, 3);
    set('uv', this.uv, 2);
    set('block', this.block, 4);
    set('shade', this.shade, 1);
    g.setIndex(this.index);
    g.computeBoundingSphere();
    return g;
  }
}
// (a face that must look away from a point)
const patchPlain = Stone.prototype.patch;
Stone.prototype.patch = function (nu, nv, fn, o) {
  if (o.face?.out) {
    const at = o.face.at, start = this.index.length, n0 = this.n.length;
    patchPlain.call(this, nu, nv, fn, { ...o, face: { at } });
    // turned round: it looked at the point
    for (let i = start; i < this.index.length; i += 3) [this.index[i + 1], this.index[i + 2]] = [this.index[i + 2], this.index[i + 1]];
    for (let i = n0; i < this.n.length; i++) this.n[i] = -this.n[i];
    return this;
  }
  return patchPlain.call(this, nu, nv, fn, o);
};

const WALL = [1.05, 0.52, 0.7, KIND.plain], SIDE = [0.95, 0.46, 0.7, KIND.aisle], CUT = [0.62, 4, 0.12, KIND.plain], SMOOTH = [1.6, 30, 0.2, KIND.plain];

/** The outline of a pointed opening, from foot to foot over the top: [x, y, outward x, outward y]. */
const outline = (a, y0, spring, n = 12, foot = 6) => {
  const o = [];
  for (let k = 0; k < foot; k++) o.push([-a, y0 + ((spring - y0) * k) / foot, -1, 0]);
  for (const s of [-1, 1])
    for (let k = s < 0 ? 0 : 1; k <= n; k++) {
      // each side: an arc about the opposite foot of the arch
      const t = ((s < 0 ? k : n - k) / n) * (Math.PI / 3);
      o.push([s * (2 * a * Math.cos(t) - a), spring + 2 * a * Math.sin(t), s * Math.cos(t), Math.sin(t)]);
    }
  for (let k = foot - 1; k >= 0; k--) o.push([a, y0 + ((spring - y0) * k) / foot, 1, 0]);
  return o;
};

/**
 * A wall with a pointed opening. at(u, y, d): the place u along it, y up, d behind its face. hole: half-width, sill, spring;
 * depth of the reveal, and how much narrower the opening is at its back (splay).
 */
const archedWall = (S, { at, face, u0, u1, mid, y0, y1, hole, depth, splay = 0, block = WALL, top = null, shade = 1, moulding = 0.13 }) => {
  const { a, sill, spring } = hole, P = (u, y, d, s = 1) => [...at(u, y, d), u, y, s * shade];
  const topAt = top || (() => y1);
  if (sill > y0) S.patch(4, 2, (u, v) => P(u0 + (u1 - u0) * u, y0 + (sill - y0) * v, 0), { block, face });
  const sides = [[u0, mid - a], [mid + a, u1]];
  for (const [p, q] of sides) if (q - p > 0.01) S.patch(3, 6, (u, v) => { const x = p + (q - p) * u; return P(x, sill + (topAt(x) - sill) * v, 0); }, { block, face });
  S.patch(24, 5, (u, v) => {
    const x = -a + 2 * a * u, y = spring + pointed(x, a);
    return P(mid + x, y + (topAt(mid + x) - y) * v, 0);
  }, { block, face });
  // the reveal: voussoirs, turning in to the back
  const o = outline(a, sill, spring), back = outline(a - splay, sill, spring);
  const len = [0];
  for (let k = 1; k < o.length; k++) len.push(len[k - 1] + Math.hypot(o[k][0] - o[k - 1][0], o[k][1] - o[k - 1][1]));
  S.patch(o.length - 1, 2, (u, v) => {
    const k = Math.round(u * (o.length - 1)), A = o[k], B = back[k];
    return [...at(mid + A[0] + (B[0] - A[0]) * v, A[1] + (B[1] - A[1]) * v, depth * v), len[k], v * depth + 0.01, (1 - 0.45 * v) * shade];
  }, { block: [0.55, 9, 0.12, block[3]], face: { at: V(...at(mid, (sill + spring) / 2 + 0.3, depth * 0.5)) } });
  // a sill
  S.patch(2, 2, (u, v) => [...at(mid - a + 2 * a * u + (1 - 2 * u) * splay * v, sill, depth * v), u * 2 * a, v * depth, (1 - 0.4 * v) * shade], { block: [1.4, 9, 0.2, block[3]], face: V(0, 1, 0) });
  // a roll moulding round it
  if (moulding) {
    const roll = Array.from({ length: 7 }, (_, k) => { const t = (k / 6) * Math.PI; return [0.02 + moulding * (1.1 - Math.cos(t)), -moulding * Math.sin(t) * 0.95]; });
    const path = o.map(([x, y, nx, ny]) => ({ p: V(...at(mid + x, y, 0)), n: V(...at(mid + x + nx, y + ny, 0)).sub(V(...at(mid + x, y, 0))) }));
    const inward = V(...at(mid, spring, 1)).sub(V(...at(mid, spring, 0)));
    S.drawn(path, inward, roll, { block: [0.7, 9, 0.15, block[3]], face, shade });
  }
};

/** One pier, with its base, its capital, and the shafts that go on up to the vault on the nave's side (which is +x here). `far`: the same with fewer corners. */
const pier = (far) => {
  const S = new Stone();
  const N = 8, sr = 0.29, sd = 0.98, core = 1.0;
  // eight round shafts about a core: how far out it is at an angle
  const edge = (a) => {
    const w = (Math.PI * 2) / N, q = a - Math.round(a / w) * w, s = sd * Math.sin(q);
    return Math.max(core, Math.abs(s) < sr ? sd * Math.cos(q) + Math.sqrt(sr * sr - s * s) : 0);
  };
  const seg = N * (far ? 6 : 10);
  const cluster = (off, y0, y1, ny, block, sh = () => 1) =>
    S.patch(seg, ny, (u, v) => {
      const a = u * Math.PI * 2, y = y0 + (y1 - y0) * v, e = edge(a), r = e + off(v, a);
      return [Math.cos(a) * r, y, Math.sin(a) * r, a * 1.15, y, sh(v, a) * (e > core + 0.05 ? 1 : 0.55)];
    }, { block, round: true, face: { at: V(0, (y0 + y1) / 2, 0), out: true } });
  const DRUM = [30, 1.18, 0, KIND.pier], PLAIN = [3.7, 40, 0.1, KIND.pier];
  // plinth: eight-sided, two steps
  const oct = (a, r) => (r * Math.cos(Math.PI / 8)) / Math.cos((((a % (Math.PI / 4)) + Math.PI / 4) % (Math.PI / 4)) - Math.PI / 8);
  S.turned(0, 0, [[[1.84, 0], [1.84, 0.3]], [[1.84, 0.3], [1.78, 0.36]], [[1.78, 0.36], [1.7, 0.36]], [[1.7, 0.36], [1.7, 0.6]], [[1.7, 0.6], [1.66, 0.64]], [[1.66, 0.64], [1.0, 0.64]]], { seg: 64, block: PLAIN, shape: oct });
  // the base: a fat roll, a hollow, a thin roll, following every shaft (each begins where the last one ends: a
  // centimetre between two of them was a slit one could look through)
  const roll = (r, w) => (v) => w + r * Math.sin(v * Math.PI);
  cluster(roll(0.1, 0.15), 0.64, 0.86, 7, PLAIN);
  cluster((v) => 0.15 - 0.1023 * Math.sin(v * Math.PI * 0.62), 0.86, 1.02, 5, PLAIN, () => 0.6);
  cluster(roll(0.055, 0.055), 1.02, 1.14, 5, PLAIN);
  cluster((v) => 0.055 * (1 - v) ** 2, 1.14, 1.3, 3, PLAIN);
  cluster(() => 0, 1.3, 9.0, 8, DRUM);
  cluster(roll(0.06, 0), 9.0, 9.13, 5, PLAIN);
  // the capital: a bell with two rows of leaves that turn over at their tips
  const leaf = (a, v, k, foot, tip, turn) => {
    const w = (Math.PI * 2) / k, q = (a - turn * w) / w, s = (q - Math.round(q)) * 2, t = (v - foot) / (tip - foot);
    if (t < 0 || t > 1.02) return 0;
    const wide = 0.92 * Math.sqrt(Math.max(0, 1 - (t * 0.96) ** 3)) * (0.85 + 0.15 * Math.cos(t * 18));
    const inside = Math.max(0, 1 - (Math.abs(s) / Math.max(wide, 0.05)) ** 4);
    const rib = 0.03 * Math.exp(-((s / 0.12) ** 2)) - 0.022 * Math.abs(Math.sin(s * 9 + t * 3)) * (1 - Math.abs(s));
    return inside * (0.06 + 0.2 * t ** 5 + rib);
  };
  S.patch(N * (far ? 10 : 20), far ? 12 : 26, (u, v) => {
    const a = u * Math.PI * 2, bell = 1.12 + 0.42 * v ** 2.2 + (edge(a) - 1.12) * (1 - v) ** 2;
    const l = Math.max(leaf(a, v, 8, 0.02, 0.62, 0), leaf(a, v, 8, 0.25, 0.97, 0.5));
    const r = bell + l;
    return [Math.cos(a) * r, 9.13 + 0.92 * v, Math.sin(a) * r, a * 1.2, v, 0.5 + 0.5 * Math.min(1, l * 5)];
  }, { block: SMOOTH, round: true, face: { at: V(0, 9.6, 0), out: true } });
  S.turned(0, 0, [[[1.2, 10.05], [1.74, 10.05]].map(([r, y]) => [r, y, 0.5]), [[1.74, 10.05], [1.74, 10.2]], [[1.74, 10.2], [1.66, 10.24], [1.62, 10.32], [1.66, 10.36]], [[1.66, 10.36], [1.66, 10.44]], [[1.66, 10.44], [0.3, 10.46]]], { seg: 64, block: PLAIN, shape: oct });
  // three shafts from there up the nave's wall, with a small capital where the vault's ribs begin
  for (const [z, r, x] of [[0, 0.24, -0.02], [-0.36, 0.15, -0.06], [0.36, 0.15, -0.06]]) {
    const q = 0.5 + x + r * 0.5;
    S.turned(q, z, [
      [[r + 0.13, 10.46], [r + 0.13, 10.6]], [[r + 0.13, 10.6], [r + 0.06, 10.68], [r + 0.08, 10.76], [r, 10.84]],
      [[r, 10.84], [r, 15.1]],
      [[r, 15.1], [r + 0.05, 15.14], [r, 15.18]], [[r, 15.18], [r + 0.02, 15.4], [r + 0.17, 15.74]],
      [[r + 0.2, 15.74], [r + 0.2, 15.94]], [[r + 0.2, 15.94], [0, 15.95]],
    ], { seg: 14, block: [30, 1.18, 0, KIND.plain] });
  }
  return S.geometry();
};

/** The hall itself. Returns what the rest needs: its material, and lists of places. */
export const buildHall = (g) => {
  const stone = hallStone();
  const add = (geo, name, order) => {
    const m = new THREE.Mesh(geo, stone);
    m.name = name;
    // nothing of the hall casts through the moon's shadow map: the windows are worked out (hall-stone.js)
    m.userData.noShadow = true;
    m.receiveShadow = true;
    m.renderOrder = order; // (what stands in front is drawn first: the rest is then not worked out behind it)
    g.add(m);
    return m;
  };
  const DOWN = V(0, -1, 0), UP = V(0, 1, 0);
  const rows = [];
  for (let z = Z0 - 2; z >= Z1; z -= BAY) rows.push(z);

  /* piers */
  const places = rows.flatMap((z) => [-1, 1].map((s) => new THREE.Matrix4().makeRotationY(s < 0 ? 0 : Math.PI).setPosition(s * HALF, 0, z)));
  const NEAR = 6; // so many, the nearest, have all their corners
  const [near, away] = [[false, NEAR], [true, places.length - NEAR]].map(([far, n]) => {
    const m = new THREE.InstancedMesh(pier(far), stone, n);
    m.name = 'piers';
    m.frustumCulled = false;
    m.userData.noShadow = true;
    m.receiveShadow = true;
    m.renderOrder = -3;
    g.add(m);
    return m;
  });
  let sorted = '';
  /** Which piers are near: x and z of the eye, in the hall. */
  const nearPiers = (x, z) => {
    const d = (i) => (places[i].elements[12] - x) ** 2 + (places[i].elements[14] - z) ** 2;
    const order = places.map((_, i) => i).sort((a, b) => d(a) - d(b)), key = order.slice(0, NEAR).sort().join();
    if (key === sorted) return;
    sorted = key;
    order.forEach((i, k) => (k < NEAR ? near.setMatrixAt(k, places[i]) : away.setMatrixAt(k - NEAR, places[i])));
    near.instanceMatrix.needsUpdate = away.instanceMatrix.needsUpdate = true;
  };
  nearPiers(0, Z0);

  /* the arcades and the walls over them, each bay with a lancet high up under the vault */
  const walls = new Stone(), high = new Stone(), glass = new Stone();
  const lunette = (q) => pointed((q * HALF) / (BAY / 2), HALF); // the wall's top follows the vault: q metres from the bay's middle
  const A = 2.3, FOOT = 9.7;
  for (const s of [-1, 1])
    for (const z of rows.slice(0, -1)) {
      const mid = z - BAY / 2;
      for (const side of [-1, 1]) {
        // side -1: the nave's face; 1: the aisle's
        const at = (u, y, d) => [s * (HALF + side * (0.5 - d)), y, u], face = V(s * side, 0, 0);
        archedWall(walls, { at, face, u0: z - BAY, u1: z, mid, y0: FOOT, y1: side < 0 ? SPRING : 14.2, hole: { a: A, sill: FOOT, spring: FOOT }, depth: 0.5, splay: 0.12, moulding: 0.15 });
      }
      // a string course under the high windows
      const course = [[0, 0], [0.16, -0.06], [0.2, -0.16], [0.12, -0.22], [0, -0.36]].map(([o, y]) => [y, o]);
      walls.drawn([z, z - BAY].map((q) => ({ p: V(s * (HALF - 0.5), 15.95, q), n: UP })), V(-s, 0, 0), course, { block: CUT, face: V(-s, 0.2, 0) });
      const at = (u, y, d) => [s * (HALF - 0.5 + d), y, u];
      archedWall(high, { at, face: V(-s, 0, 0), u0: z - BAY, u1: z, mid, y0: SPRING, top: (u) => SPRING + lunette(u - mid) + 0.1, hole: { a: 0.62, sill: 17.6, spring: 22.4 }, depth: 0.42, splay: 0.14, moulding: 0.09 });
      glass.patch(1, 12, (u, v) => { const y = 17.6 + (22.4 + 0.9 - 17.6) * v, h = 0.5; return [...at(mid + (u * 2 - 1) * h, y, 0.4), (u * 2 - 1) * h, y - 17.6]; }, { block: [0.5, 17.6, 0.11, 7 + s], face: V(-s, 0, 0) });
    }
  // and the short piece between the last pier and the door's wall
  for (const s of [-1, 1])
    for (const side of [-1, 1]) walls.patch(2, 4, (u, v) => { const y = 0 + (side < 0 ? 17 : 14.2) * v, z = Z0 - 2 + (END - Z0 + 2) * u; return [s * (HALF + side * 0.5), y, z, z, y]; }, { block: WALL, face: V(s * side, 0, 0) });

  /* the vault: over every bay two pointed barrels cross, one along the nave and one across it, with ribs on every edge */
  const vault = new Stone(), ribs = new Stone();
  const h1 = (x) => pointed(Math.min(HALF, Math.abs(x)), HALF);
  const arcLen = (() => {
    const t = [0];
    for (let k = 1; k <= 200; k++) t.push(t[k - 1] + Math.hypot(HALF / 200, h1((k / 200) * HALF) - h1(((k - 1) / 200) * HALF)));
    return (x) => t[Math.round((Math.min(HALF, Math.abs(x)) / HALF) * 200)];
  })();
  const WEB = [0.95, 0.36, 0.5, KIND.vault];
  for (const z of rows.slice(0, -1)) {
    const mid = z - BAY / 2;
    for (const s of [-1, 1]) {
      // along the nave: from the diagonal to the bay's edge, over the whole width
      vault.patch(40, 4, (u, v) => {
        const x = -HALF + 2 * HALF * u, q = s * (Math.abs(x) * 0.375 + (3 - Math.abs(x) * 0.375) * v);
        return [x, SPRING + h1(x), mid + q, mid + q, Math.sign(x) * arcLen(x) + 40];
      }, { block: WEB, face: DOWN });
      // across it: from the diagonal to the wall
      vault.patch(28, 8, (u, v) => {
        const q = -3 + 6 * u, x = s * (Math.abs(q) / 0.375 + (HALF - Math.abs(q) / 0.375) * v);
        return [x, SPRING + h1(q / 0.375), mid + q, x, Math.sign(q) * arcLen(q / 0.375) * 0.8 + 80];
      }, { block: WEB, face: DOWN });
    }
  }
  vault.patch(40, 2, (u, v) => { const x = -HALF + 2 * HALF * u; return [x, SPRING + h1(x), Z0 - 2 + 2.6 * v, Z0 + 2.6 * v, Math.sign(x) * arcLen(x) + 40]; }, { block: WEB, face: DOWN });
  // a rib's profile: a roll between two fillets
  const profile = (w, d) => [[0.1, -w], [-d * 0.35, -w], [-d * 0.42, -w * 0.55], [-d * 0.75, -w * 0.52], [-d, -w * 0.25], [-d * 1.06, 0], [-d, w * 0.25], [-d * 0.75, w * 0.52], [-d * 0.42, w * 0.55], [-d * 0.35, w], [0.1, w]];
  const arch = (place, n = 28) => {
    const pts = Array.from({ length: n + 1 }, (_, k) => place(k / n));
    return pts.map((p, k) => {
      const t = V().subVectors(pts[Math.min(n, k + 1)], pts[Math.max(0, k - 1)]).normalize();
      return { p, t };
    });
  };
  const rib = (path, across, w, d) => {
    for (const q of path) {
      q.b = across.clone();
      q.n = V().crossVectors(q.t, across).normalize();
      if (q.n.y < 0) q.n.negate();
      // (at its foot the way up is outward, away from the nave)
      if (Math.abs(q.n.y) < 0.2 && q.n.x * q.p.x + q.n.z * 0 < 0) q.n.negate();
    }
    ribs.drawn(path, null, profile(w, d), { block: [0.8, 9, 0.1, KIND.plain], face: { at: V(0, SPRING, path[path.length >> 1].p.z) }, shade: 0.9 });
  };
  for (const z of rows) rib(arch((k) => V(-HALF + 2 * HALF * k, SPRING + h1(-HALF + 2 * HALF * k), z)), V(0, 0, 1), 0.36, 0.5);
  for (const z of rows.slice(0, -1))
    for (const d of [-1, 1]) {
      const way = V(d * 2 * HALF, 0, -BAY).normalize();
      rib(arch((k) => V(d * (-HALF + 2 * HALF * k), SPRING + h1(-HALF + 2 * HALF * k), z - BAY * k)), V(0, 1, 0).cross(way).normalize(), 0.2, 0.34);
      // against the walls
      rib(arch((k) => V(d * (HALF - 0.45), SPRING + lunette(-3 + 6 * k), z - BAY * k), 20), V(1, 0, 0), 0.16, 0.22);
    }
  // a boss where they cross: a round leafed stone
  for (const z of rows.slice(0, -1)) ribs.turned(0, z - BAY / 2, [[[0, 29.25, 1], [0.24, 29.27], [0.4, 29.32], [0.52, 29.44], [0.56, 29.6], [0.5, 29.95]]], { seg: 32, block: SMOOTH, shape: (a, r, y) => r * (1 + 0.12 * Math.cos(a * 8) * Math.min(1, r * 3)) });
  ribs.patch(30, 1, (u, v) => [-0.16 + 0.32 * v, 29.62, Z0 - 58 * u, 0, 0], { block: SMOOTH, face: DOWN });

  /* the aisles: a niche with candles in every bay, a half vault that leans on the arcade */
  const aisles = new Stone();
  const lean = (x) => 10.2 + 3.7 * Math.sin((Math.min(1, Math.max(0, (AISLE - x) / (AISLE - HALF - 0.5))) * Math.PI) / 2) ** 0.8;
  for (const s of [-1, 1]) {
    const at = (u, y, d) => [s * (AISLE + d), y, u], face = V(-s, 0, 0);
    for (const z of rows.slice(0, -1)) {
      const mid = z - BAY / 2;
      archedWall(aisles, { at, face, u0: z - BAY, u1: z, mid, y0: 0, y1: 10.3, hole: { a: 1.12, sill: 1.12, spring: 3.3 }, depth: 0.5, splay: 0, block: SIDE });
      aisles.patch(4, 8, (u, v) => { const y = 1.12 + 4.3 * v; return [...at(mid - 1.12 + 2.24 * u, y, 0.5), mid + 2.24 * u, y, 0.7]; }, { block: SIDE, face });
      // the ledge the candles stand on
      const ledge = [[0.02, -0.02], [0.02, 0.24], [-0.04, 0.27], [-0.1, 0.24], [-0.16, 0.12], [-0.3, 0.06], [-0.42, -0.02]];
      aisles.drawn([mid - 1.4, mid + 1.4].map((q) => ({ p: V(s * AISLE, 1.12, q), n: UP })), V(-s, 0, 0), ledge, { block: [30, 9, 0, KIND.aisle], face: V(-s, 0.4, 0), smooth: false });
      for (const e of [-1, 1]) aisles.patch(1, 1, (u, v) => [s * (AISLE - 0.24 * u), 1.14 - (0.44 - 0.3 * u) * v, mid + e * 1.4, 0, 0], { block: [0, 0, 0, KIND.aisle], face: V(0, 0, e) });
      aisles.patch(1, 1, (u, v) => [s * (AISLE - 0.25 + 0.3 * u), 1.141, mid - 1.4 + 2.8 * v, 0, 0], { block: [0, 0, 0, KIND.aisle], face: UP });
    }
    aisles.patch(2, 4, (u, v) => { const y = 10.3 * v, z = Z0 - 2 + (END - Z0 + 2) * u; return [...at(z, y, 0), z, y]; }, { block: SIDE, face });
    aisles.patch(10, 1, (u, v) => { const x = AISLE - (AISLE - HALF - 0.4) * u, z = END + (Z1 - END) * v; return [s * x, lean(x), z, z, x * 1.6, 0.8]; }, { block: [0.9, 0.36, 0.5, KIND.plain], face: DOWN });
    for (const z of rows) {
      const path = arch((k) => { const x = AISLE - 0.05 - (AISLE - HALF - 0.4) * k; return V(s * x, lean(x), z); }, 12);
      for (const q of path) (q.b = V(0, 0, 1)), (q.n = V(s * 0.4, 1, 0).normalize());
      ribs.drawn(path, null, profile(0.22, 0.34), { block: [0.8, 9, 0.1, KIND.plain], face: DOWN, shade: 0.8 });
      // the shaft it stands on, against the outer wall
      aisles.turned(s * (AISLE - 0.06), z, [[[0.44, 0], [0.44, 0.34]], [[0.44, 0.34], [0.34, 0.44], [0.36, 0.54], [0.26, 0.64]], [[0.26, 0.64], [0.26, 9.2]], [[0.26, 9.2], [0.32, 9.26], [0.26, 9.32]], [[0.26, 9.32], [0.3, 9.6], [0.44, 9.9]], [[0.48, 9.9], [0.48, 10.1]], [[0.48, 10.1], [0, 10.12]]], { seg: 16, block: [30, 1.18, 0, KIND.aisle] });
    }
    // its far end, past the last pier
    aisles.patch(4, 6, (u, v) => { const x = HALF - 0.6 + (AISLE - HALF + 0.7) * u, y = 14.2 * v; return [s * x, y, Z1 - 0.05, x, y]; }, { block: WALL, face: V(0, 0, 1) });
  }

  /* the floor and the dais */
  const floor = new Stone();
  floor.patch(12, 40, (u, v) => { const x = -13 + 26 * u, z = -45.5 + 68 * v; return [x, 0, z, x, z]; }, { block: [1.25, 0.92, 0.6, KIND.floor], face: UP });
  const STEP = [1.15, 9, 0.3, KIND.dais];
  let y = 0;
  for (const [r, next] of [[4.6, 3.7], [3.7, 2.8], [2.8, 0]]) {
    // each step: its foot set back, a hollow, and a round edge that stands over it, worn
    floor.turned(0, FIRE_Z, [[[r - 0.05, y], [r - 0.05, y + 0.185]], [[r - 0.05, y + 0.185], [r - 0.043, y + 0.205], [r - 0.02, y + 0.218], [r + 0.004, y + 0.222]], [[r + 0.004, y + 0.222], [r + 0.03, y + 0.235], [r + 0.042, y + 0.262], [r + 0.032, y + 0.292], [r + 0.004, y + 0.312], [r - 0.05, y + 0.32]]], { seg: 96, block: STEP });
    // the last step's top is laid in rings
    const rings = next ? [[r - 0.05, next]] : [[r - 0.05, 1.7], [1.7, 0]];
    for (const [p, q] of rings) floor.turned(0, FIRE_Z, [[[p, y + 0.32], [q, y + 0.32]]], { seg: 72, block: q ? STEP : [1.4, 9, 0.2, KIND.dais] });
    y += 0.32;
  }

  /* the apse: five sides, three of them open to the moon in tall windows */
  const apse = new Stone();
  const W = APSE * Math.tan(Math.PI / 8); // half of one side
  const cap = (u) => 21 + 7.4 * (pointed((u / W) * 3, 3) / (3 * Math.sqrt(3))); // where its vault meets the wall
  const roof = (u, k) => cap(u) + (29.75 - cap(u)) * Math.sqrt(Math.max(0, 1 - k * k)); // k: 1 at the wall, 0 in the middle
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 4, sa = Math.sin(a), ca = Math.cos(a), end = i === 0 || i === 4;
    const at = (u, yy, d) => [sa * (APSE + d) + ca * u, yy, Z1 - ca * (APSE + d) + sa * u], face = V(-sa, 0, ca);
    // (the outer two stand beside the last piers: only their far half is there)
    const u0 = i === 4 ? -W : i === 0 ? 0 : -W, u1 = i === 4 ? 0 : W;
    const w = i === 2 ? { a: 1.25 + 0.42, sill: 13.7, spring: 25.2 - 0.55 } : end ? { a: 0.55, sill: 14, spring: 21.2 } : { a: 1.0 + 0.36, sill: 13.7, spring: 22.6 - 0.5 };
    const mid = end ? (i === 4 ? -W * 0.66 : W * 0.66) : 0;
    archedWall(apse, { at, face, u0, u1, mid, y0: 6.6, top: (u) => cap(u) + 0.15, hole: w, depth: 0.6, splay: end ? 0.1 : 0.38, moulding: 0.16 });
    // glass: its size and height as in WINDOWS, where the light is worked out from
    const G = end ? { w: 0.46, y0: 14, ys: 21.2, y1: 22, glow: 0.3 } : i === 2 ? WINDOWS[0] : { ...WINDOWS[1], w: 1.0 };
    glass.patch(1, 24, (u, v) => { const yy = G.y0 - 0.1 + (G.y1 + 0.25 - G.y0) * v, h = G.w + 0.1; return [...at(mid + (u * 2 - 1) * h, yy, 0.6), (u * 2 - 1) * h, yy - G.y0]; }, { block: [G.w, G.y0, G.glow ?? 1, end ? 3 : i], face });
    // below: a row of blind arches, and string courses
    const n = end ? 1 : 3, cell = (u1 - u0) / n;
    for (let k = 0; k < n; k++) {
      const c0 = u0 + cell * k, m = end ? (i === 4 ? -W * 0.68 : W * 0.68) : c0 + cell / 2;
      archedWall(apse, { at, face, u0: c0, u1: c0 + cell, mid: m, y0: 0, y1: 6.6, hole: { a: 0.72, sill: 1.0, spring: 3.7 }, depth: 0.34, splay: 0, moulding: 0.1, block: SIDE.map((q, j) => (j === 3 ? KIND.plain : q)) });
      apse.patch(2, 4, (u, v) => { const yy = 1 + 4 * v; return [...at(m - 0.72 + 1.44 * u, yy, 0.34), m + u, yy, 0.6]; }, { block: SIDE.map((q, j) => (j === 3 ? KIND.plain : q)), face });
    }
    for (const [yy, size] of [[6.6, 1], [13.62, 1.2]]) {
      const course = [[0, 0], [0.22, -0.02], [0.24, -0.12], [0.14, -0.2], [0.1, -0.3], [0, -0.42]].map(([o, q]) => [q * size, o * size]);
      apse.drawn([u0, u1].map((u) => ({ p: V(...at(u, yy, 0)), n: UP })), face, course, { block: CUT, face: V(face.x, 0.3, face.z) });
    }
    // its piece of the vault, and the ribs on its edges
    apse.patch(24, 14, (u, v) => { const p = u0 + (u1 - u0) * u, k = 1 - v; const [x, , z] = at(p * k, 0, -APSE * v); return [x, roof(p, k), z, p, v * 9 + p * 0.0]; }, { block: WEB, face: DOWN });
    for (const e of [-1, 1]) {
      if ((i === 0 && e < 0) || (i === 4 && e > 0) || e > 0) continue;
      const corner = V(...at(e * W, 0, 0));
      const path = arch((k) => V(corner.x * (1 - k), roof(W, 1 - k), Z1 + (corner.z - Z1) * (1 - k)), 20);
      const across = V(corner.z - Z1, 0, -corner.x).normalize();
      for (const q of path) {
        q.b = across;
        q.n = V().crossVectors(q.t, across).normalize();
        if (q.n.y < 0) q.n.negate();
      }
      ribs.drawn(path, null, profile(0.2, 0.34), { block: [0.8, 9, 0.1, KIND.plain], face: { at: V(0, 18, Z1) } });
      apse.turned(corner.x * 0.985, Z1 + (corner.z - Z1) * 0.985, [[[0.44, 0], [0.44, 0.34]], [[0.44, 0.34], [0.34, 0.44], [0.36, 0.54], [0.26, 0.64]], [[0.26, 0.64], [0.26, 20]], [[0.26, 20], [0.32, 20.06], [0.26, 20.12]], [[0.26, 20.12], [0.3, 20.5], [0.46, 20.9]], [[0.5, 20.9], [0.5, 21.1]], [[0.5, 21.1], [0, 21.12]]], { seg: 16, block: [30, 1.18, 0, KIND.plain] });
    }
  }
  // the wall over the arch between nave and apse, on the apse's side
  apse.patch(40, 2, (u, v) => { const x = -HALF + 2 * HALF * u, lo = SPRING + h1(x) - 0.2; return [x, lo + (31 - lo) * v, Z1 - 0.3, x, lo + 3 * v]; }, { block: WALL, face: V(0, 0, -1) });

  /* the way back out: a doorway of three orders */
  const door = new Stone();
  archedWall(door, { at: (u, yy, d) => [u, yy, END + d], face: V(0, 0, -1), u0: -13, u1: 13, mid: 0, y0: 0, y1: 12, hole: { a: 2.9, sill: 0, spring: 4.0 }, depth: 0.4, splay: 0, moulding: 0.2 });
  // over it three tall lights of old glass
  for (const [u0, u1, mid, a, spring] of [[-13, -2, -3.6, 0.85, 19.5], [-2, 2, 0, 1.15, 22.5], [2, 13, 3.6, 0.85, 19.5]]) {
    const at = (u, yy, d) => [u, yy, END + d], face = V(0, 0, -1);
    archedWall(door, { at, face, u0, u1, mid, y0: 12, y1: 31, hole: { a: a + 0.2, sill: 13.6, spring }, depth: 0.5, splay: 0.2, moulding: 0.12 });
    glass.patch(1, 24, (u, v) => { const yy = 13.5 + (spring + a * 1.75 - 13.4) * v, h = a + 0.08; return [...at(mid + (u * 2 - 1) * h, yy, 0.5), (u * 2 - 1) * h, yy - 13.6]; }, { block: [a, 13.6, 0.2, 12 + mid], face });
  }
  door.drawn([-13, 13].map((u) => ({ p: V(u, 12.2, END), n: UP })), V(0, 0, -1), [[0, 0], [0.02, 0.22], [-0.12, 0.26], [-0.2, 0.16], [-0.34, 0.1], [-0.46, 0]], { block: CUT, face: V(0, 0.3, -1) });
  for (const [a, d] of [[2.9, 0.4], [2.55, 0.8]]) {
    const o = outline(a, 0, 4), inner = outline(a - 0.35, 0, 4);
    door.patch(o.length - 1, 1, (u, v) => { const k = Math.round(u * (o.length - 1)); return [o[k][0] + (inner[k][0] - o[k][0]) * v, o[k][1] + (inner[k][1] - o[k][1]) * v, END + d, k * 0.4, v, 0.8]; }, { block: [0.55, 9, 0.1, KIND.plain], face: V(0, 0, -1) });
    door.patch(o.length - 1, 1, (u, v) => { const k = Math.round(u * (o.length - 1)); return [inner[k][0], inner[k][1], END + d + (d < 0.6 ? 0.4 : 0.8) * v, k * 0.4, v, 0.8 - 0.2 * v]; }, { block: [0.55, 9, 0.1, KIND.plain], face: { at: V(0, 3, END + d + 0.2) } });
    // a slim shaft in each step of it
    for (const s of [-1, 1]) door.turned(s * (a - 0.17), END + d - 0.17, [[[0.2, 0], [0.2, 0.3]], [[0.2, 0.3], [0.12, 0.42]], [[0.11, 0.42], [0.11, 3.6]], [[0.11, 3.6], [0.13, 3.75], [0.21, 3.95]], [[0.23, 3.95], [0.23, 4.08]], [[0.23, 4.08], [0, 4.09]]], { seg: 12, block: SMOOTH });
  }

  add(walls.geometry(), 'arcade walls', -2);
  add(floor.geometry(), 'floor and dais', -1);
  add(aisles.geometry(), 'aisles', -1);
  add(apse.geometry(), 'apse', 0);
  add(high.geometry(), 'high walls', 0);
  add(ribs.geometry(), 'vault ribs', 0);
  add(vault.geometry(), 'vault', 1);
  add(door.geometry(), 'the door’s wall', 0);

  /* the glass: small old panes in lead, with the night behind them, and the moon in it */
  const pane = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `attribute vec4 block; varying vec2 vP; varying vec4 vB; varying vec3 vL;
      void main() { vP = uv; vB = block; vec4 w = modelMatrix * vec4(position, 1.0); vL = w.xyz - vec3(${HALL_AT.toFixed(1)}, 0.0, 0.0); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `varying vec2 vP; varying vec4 vB; varying vec3 vL;
      ${AIR}
      float hp(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      void main() {
        vec3 eye = cameraPosition - vec3(${HALL_AT.toFixed(1)}, 0.0, 0.0), dir = normalize(vL - eye);
        float px = length(fwidth(vP));
        // diamonds of glass, each a little askew and of its own thickness
        vec2 d = vec2(vP.x / 0.24 + vP.y / 0.36, vP.x / 0.24 - vP.y / 0.36), cell = floor(d), f = fract(d);
        float k = hp(cell + vB.w * 17.0), k2 = hp(cell.yx + 5.0 + vB.w);
        float lead = min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)) * 0.17;
        float fade = clamp(0.02 / (px + 0.012), 0.0, 1.0);
        float line = (1.0 - smoothstep(0.008, 0.016 + px, lead)) * fade;
        // a border of plain strips, a stone bar down the middle of the wide ones, iron across
        float edge = vB.x - abs(vP.x);
        float strip = (1.0 - smoothstep(0.0, 0.012 + px, abs(edge - 0.13) - 0.008));
        if (edge < 0.13) { k = hp(vec2(floor(vP.y / 0.42), sign(vP.x) + vB.w)); line = (1.0 - smoothstep(0.0, 0.012 + px, abs(fract(vP.y / 0.42) - 0.5) * 0.42 - 0.2 + 0.4 * 0.0)) * 0.0; }
        float iron = 1.0 - smoothstep(0.012, 0.03 + px, abs(fract(vP.y / 1.45) - 0.5) * 1.45);
        float bar = vB.x > 0.8 ? 1.0 - smoothstep(0.05, 0.075 + px, abs(vP.x)) : 0.0;
        // what stands behind it: a pale night, thicker toward the ground, and the moon, bent a little by every pane
        vec3 bent = normalize(dir + (vec3(k, k2, 0.0) - 0.5) * 0.02);
        float toMoon = max(dot(bent, vec3(0.0, 0.4061, -0.9138)), 0.0);
        float disc = smoothstep(0.99955, 0.99975, toMoon);
        float sky = 0.34 + 0.5 * pow(toMoon, 24.0) + 1.1 * pow(toMoon, 420.0);
        vec3 col = mix(vec3(0.50, 0.66, 0.92), vec3(0.78, 0.88, 1.0), clamp(sky * 0.7, 0.0, 1.0)) * sky * (0.62 + 0.7 * k);
        // here and there a pane with some colour left in it
        col *= mix(vec3(1.0), k2 > 0.5 ? vec3(0.62, 0.82, 1.1) : vec3(1.12, 0.98, 0.72), step(0.72, k) * 0.55 + (edge < 0.13 ? 0.35 : 0.0));
        col *= 1.0 + 0.25 * (hallN(vP * 7.0 + k * 40.0) - 0.5);
        col += vec3(1.0, 0.98, 0.92) * disc * 1.9;
        col *= (1.0 - 0.85 * max(line, strip * 0.9)) * (1.0 - 0.9 * iron) * (1.0 - bar);
        col *= vB.z * 1.25;
        col += airLight(eye, vL);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  withHall(pane);
  const panes = new THREE.Mesh(glass.geometry(), pane);
  panes.name = 'windows';
  panes.userData.noShadow = true;
  g.add(panes);

  /* outside the door: the plain's night, its mist and its water */
  const night = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `varying vec3 vL; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vL = w.xyz - vec3(${HALL_AT.toFixed(1)}, 0.0, 0.0); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `varying vec3 vL;
      ${AIR}
      void main() {
        vec3 dir = normalize(vL - (cameraPosition - vec3(${HALL_AT.toFixed(1)}, 0.0, 0.0)));
        float up = dir.y / max(dir.z, 0.05), a = dir.x / max(dir.z, 0.05);
        float mist = hallN(vec2(a * 3.0 + hallTime * 0.05, up * 9.0)) * 0.6 + hallN(vec2(a * 7.0 - hallTime * 0.04, up * 17.0 + 4.0)) * 0.4;
        float low = exp(-abs(up) * 9.0);
        vec3 col = mix(vec3(0.10, 0.15, 0.22), vec3(0.52, 0.68, 0.84), low * (0.55 + 0.6 * mist));
        if (up < 0.0) col *= 0.62 + 0.38 * exp(up * 30.0);
        // low hills, and their faint likeness in the water
        float hill = 0.018 + 0.05 * hallN(vec2(a * 2.6 + 3.0, 1.0)) + 0.012 * hallN(vec2(a * 11.0, 5.0));
        col *= 1.0 - (up > 0.0 ? 0.42 : 0.16) * smoothstep(hill, hill - 0.012, abs(up)) * (0.6 + 0.4 * mist);
        gl_FragColor = vec4(col * (0.55 + 0.75 * hallGlow.w), 1.0);
      }`,
  });
  withHall(night);
  const out = new THREE.Mesh(new THREE.PlaneGeometry(6, 9), night);
  out.position.set(0, 4.4, END + 1.5);
  out.rotation.y = Math.PI;
  out.userData.noShadow = true;
  g.add(out);

  /* candles, burnt down each to its own height, in the niches */
  {
    let s0 = 4711;
    const r = () => (s0 = (s0 * 16807) % 2147483647) / 2147483647;
    const wax = new Stone();
    wax.turned(0, 0, [[[0.062, 0], [0.056, 0.06], [0.05, 0.3], [0.049, 0.94], [0.052, 0.99], [0.044, 1.0]], [[0.044, 1.0], [0.02, 0.965], [0, 0.96]]], { seg: 9, block: SMOOTH });
    const list = [];
    for (const z of rows.slice(0, -1))
      for (const s of [-1, 1]) {
        const n = 6 + Math.floor(r() * 4);
        for (let k = 0; k < n; k++) list.push([s * (AISLE + 0.02 + 0.4 * r() - (k % 3 === 0 ? 0.16 : 0)), z - BAY / 2 + (k / (n - 1) - 0.5) * 1.7 + (r() - 0.5) * 0.14, 0.1 + 0.42 * r() * r() + 0.06, 0.8 + 0.6 * r()]);
      }
    const cm = inHall(new THREE.MeshStandardMaterial({ color: 0xd9c9a4, roughness: 0.55, envMapIntensity: 0.3 }), 'wax-1', (sh, put) => {
      put(sh, 'varying vec3 vHallP;', 'varying vec3 vHallP; varying float vUp;', 'vertexShader');
      put(sh, '#include <project_vertex>', '#include <project_vertex>\n vUp = position.y;', 'vertexShader');
      put(sh, 'varying vec3 vHallP;', 'varying vec3 vHallP; varying float vUp;');
      // the flame shines down into the wax
      put(sh, '#include <opaque_fragment>', 'outgoingLight += vec3(1.0, 0.46, 0.14) * diffuseColor.rgb * (0.12 + 1.5 * smoothstep(0.35, 1.0, vUp)) * hallGlow.z;\n#include <opaque_fragment>');
    });
    const candles = new THREE.InstancedMesh(wax.geometry(), cm, list.length);
    const flames = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), candleFlame(), list.length);
    const at = new THREE.Object3D();
    list.forEach(([x, z, h, w], i) => {
      at.position.set(x, 1.14, z);
      at.scale.set(w, h, w);
      at.updateMatrix();
      candles.setMatrixAt(i, at.matrix);
      at.position.y = 1.14 + h + 0.045;
      at.scale.setScalar(1);
      at.updateMatrix();
      flames.setMatrixAt(i, at.matrix);
    });
    for (const m of [candles, flames]) {
      m.frustumCulled = false;
      m.userData.noShadow = true;
      g.add(m);
    }
    candles.name = 'candles';
    flames.name = 'candle flames';
  }
  return { stone, rows, nearPiers };
};

const candleFlame = () => {
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `varying vec2 vUv; varying float vK;
      void main() {
        vUv = uv - 0.5; vec3 c = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vK = fract(c.z * 7.31 + c.x * 3.7);
        vec4 mv = viewMatrix * vec4(c, 1.0); mv.xy += (uv - 0.5) * 0.42; gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; varying float vK; uniform float hallTime; uniform vec4 hallGlow;
      void main() {
        vec2 p = vUv * 0.42; float t = hallTime * 2.2 + vK * 40.0;
        float sway = (sin(t) * 0.6 + sin(t * 2.7) * 0.4) * 0.006;
        p.x -= sway * smoothstep(-0.03, 0.06, p.y);
        float h = clamp((p.y + 0.036) / (0.094 + 0.01 * sin(t * 1.7)), 0.0, 1.0);
        float w = 0.0125 * pow(h + 0.02, 0.45) * pow(max(1.0 - h, 0.0), 0.75) * 1.9;
        float f = smoothstep(w + 0.003, w * 0.4, abs(p.x)) * step(0.001, h) * step(h, 0.999);
        vec3 col = mix(vec3(0.3, 0.35, 1.0) * 0.4, vec3(1.0, 0.68, 0.28) * 4.2, smoothstep(0.02, 0.35, h)) * f;
        float r = length(vUv) * 2.0;
        col += vec3(1.0, 0.5, 0.16) * 0.2 * pow(max(1.0 - r, 0.0), 2.6);
        gl_FragColor = vec4(col * hallGlow.z, 1.0);
      }`,
  });
  withHall(m);
  return m;
};
