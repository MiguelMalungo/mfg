/*
 * Floors for the jump. nav.js walks a point across one connected floor; a jump leaves it. Here:
 *
 *   gridFloor(parts)       builds a walk mesh from rectangles of half-metre cells, each with its own height (a flat
 *                          floor, a ramp), less the holes (anything standing on it, with his radius round it). Cells of
 *                          different rectangles that meet at the same height share their corners, so nav.js welds them
 *                          into one floor; where heights differ (a ledge, a ditch) there is an edge he cannot walk over.
 *   makeFloors(nav)        -> { below(x, z, y) }: the highest floor under (x, z) that is no higher than y, as
 *                          { tri, x, y, z }, or null where there is none (inside a wall, a rock, off the place).
 *
 * The rule a place keeps for the jump (sleepers' chapter): wherever he may pass through the air there is floor beneath
 * at some height (a ditch has a bottom), so "no floor at all" means something solid stands there and stops him.
 */
import * as THREE from 'three/webgpu';

export const CELL = 0.5;

/**
 * parts: [{ x: [x0, x1], z: [z0, z1], y: number | (x, z) => number, holes?: [[x0, x1, z0, z1], ...] }]
 * holes are tested by each cell's middle. Returns a Mesh named `walk` (positions only).
 */
export function gridFloor(parts, holes = []) {
  const pos = [];
  const inHole = (x, z, own) => [...holes, ...(own || [])].some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
  for (const p of parts) {
    const h = typeof p.y === 'function' ? p.y : () => p.y;
    for (let x = p.x[0]; x < p.x[1] - 1e-6; x += CELL) {
      for (let z = p.z[0]; z < p.z[1] - 1e-6; z += CELL) {
        const x1 = Math.min(p.x[1], x + CELL), z1 = Math.min(p.z[1], z + CELL);
        if (inHole((x + x1) / 2, (z + z1) / 2, p.holes)) continue;
        const a = [x, h(x, z), z], b = [x1, h(x1, z), z], c = [x1, h(x1, z1), z1], d = [x, h(x, z1), z1];
        pos.push(...a, ...d, ...c, ...a, ...c, ...b);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffd400, wireframe: true }));
  m.name = 'walk';
  return m;
}

/** A lookup of the floor's triangles by metre square, for finding the floor under a point at any height. */
export function makeFloors(nav) {
  const { tris, vx, vz } = nav;
  const B = 1;
  const buckets = new Map();
  const key = (i, j) => i * 100003 + j;
  tris.forEach((t, ti) => {
    const xs = t.v.map((v) => vx[v]), zs = t.v.map((v) => vz[v]);
    const i0 = Math.floor(Math.min(...xs) / B), i1 = Math.floor(Math.max(...xs) / B);
    const j0 = Math.floor(Math.min(...zs) / B), j1 = Math.floor(Math.max(...zs) / B);
    for (let i = i0; i <= i1; i++)
      for (let j = j0; j <= j1; j++) {
        const k = key(i, j);
        if (!buckets.has(k)) buckets.set(k, []);
        buckets.get(k).push(ti);
      }
  });
  const inside = (t, x, z) => {
    const [a, b, c] = t.v;
    const s = (p, q) => (vx[q] - vx[p]) * (z - vz[p]) - (vz[q] - vz[p]) * (x - vx[p]);
    const e = -1e-5;
    return s(a, b) >= e && s(b, c) >= e && s(c, a) >= e;
  };
  return {
    /** The highest floor under (x, z) no higher than y (+ a hair), or null. */
    below(x, z, y = Infinity) {
      const list = buckets.get(key(Math.floor(x / B), Math.floor(z / B)));
      if (!list) return null;
      let best = null;
      for (const ti of list) {
        if (!inside(tris[ti], x, z)) continue;
        const h = nav.heightIn(ti, x, z);
        if (h > y + 0.02) continue;
        if (!best || h > best.y) best = { tri: ti, x, y: h, z };
      }
      return best;
    },
    /** Every floor height under (x, z), highest first (for checks). */
    all(x, z) {
      const list = buckets.get(key(Math.floor(x / B), Math.floor(z / B))) || [];
      return list.filter((ti) => inside(tris[ti], x, z)).map((ti) => nav.heightIn(ti, x, z)).sort((a, b) => b - a);
    },
  };
}
