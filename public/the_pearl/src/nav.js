/*
 * The walkable floor. Each place's GLB carries a mesh named `walk`: the ground the hero's centre may stand on, with
 * the hero's radius already cut away round every obstacle (blender/standin_yard.py). Here it becomes a list of
 * triangles seen from above, each knowing its three neighbours. The hero is a point that lives in one triangle and
 * is walked across edges; an edge with no neighbour is a wall, and the rest of the move slides along it. Height is
 * read off the triangle's plane, so slopes and the slope laid over a flight of steps both work. No physics library.
 *
 *   const nav = makeNav(mesh)                   (world-space; the mesh's matrixWorld is applied once)
 *   const at = nav.locate(x, z, yHint)          -> { tri, x, y, z } or null
 *   nav.move(at, dx, dz)                        moves `at` in place; returns how far it really went (metres)
 */
export function makeNav(mesh) {
  mesh.updateWorldMatrix(true, false);
  const g = mesh.geometry;
  const pos = g.attributes.position;
  const e = mesh.matrixWorld.elements;
  // weld: glTF export may split vertices (normals, seams); join those within a millimetre
  const key = (x, y, z) => `${Math.round(x * 1000)},${Math.round(y * 1000)},${Math.round(z * 1000)}`;
  const ids = new Map();
  const vx = [];
  const vy = [];
  const vz = [];
  const remap = new Int32Array(pos.count);
  for (let i = 0; i < pos.count; i++) {
    const x0 = pos.getX(i), y0 = pos.getY(i), z0 = pos.getZ(i);
    const x = e[0] * x0 + e[4] * y0 + e[8] * z0 + e[12];
    const y = e[1] * x0 + e[5] * y0 + e[9] * z0 + e[13];
    const z = e[2] * x0 + e[6] * y0 + e[10] * z0 + e[14];
    const k = key(x, y, z);
    let id = ids.get(k);
    if (id === undefined) {
      id = vx.length;
      ids.set(k, id);
      vx.push(x), vy.push(y), vz.push(z);
    }
    remap[i] = id;
  }
  const index = g.index ? g.index.array : Array.from({ length: pos.count }, (_, i) => i);
  const tris = [];
  for (let i = 0; i < index.length; i += 3) {
    let a = remap[index[i]], b = remap[index[i + 1]], c = remap[index[i + 2]];
    if (a === b || b === c || a === c) continue;
    // wind each triangle the same way seen from above, so "inside" is one sign for all
    const area = (vx[b] - vx[a]) * (vz[c] - vz[a]) - (vz[b] - vz[a]) * (vx[c] - vx[a]);
    if (Math.abs(area) < 1e-9) continue; // (a wall-like triangle has no floor in it)
    if (area < 0) [b, c] = [c, b];
    tris.push({ v: [a, b, c], n: [-1, -1, -1] });
  }
  // neighbours across each edge
  const edges = new Map();
  tris.forEach((t, ti) => {
    for (let k = 0; k < 3; k++) {
      const a = t.v[k], b = t.v[(k + 1) % 3];
      const ek = a < b ? `${a}_${b}` : `${b}_${a}`;
      const other = edges.get(ek);
      if (other) {
        t.n[k] = other.ti;
        tris[other.ti].n[other.k] = ti;
      } else edges.set(ek, { ti, k });
    }
  });
  // height plane of each triangle: y = px * x + pz * z + p0
  for (const t of tris) {
    const [a, b, c] = t.v;
    const x1 = vx[b] - vx[a], z1 = vz[b] - vz[a], y1 = vy[b] - vy[a];
    const x2 = vx[c] - vx[a], z2 = vz[c] - vz[a], y2 = vy[c] - vy[a];
    const d = x1 * z2 - x2 * z1;
    t.px = (y1 * z2 - y2 * z1) / d;
    t.pz = (x1 * y2 - x2 * y1) / d;
    t.p0 = vy[a] - t.px * vx[a] - t.pz * vz[a];
  }
  let boundary = 0;
  for (const t of tris) for (const n of t.n) if (n < 0) boundary++;

  // side of point (x, z) to edge k of triangle t: >= 0 inside (left of a->b, seen from above with our winding)
  const side = (t, k, x, z) => {
    const a = t.v[k], b = t.v[(k + 1) % 3];
    return (vx[b] - vx[a]) * (z - vz[a]) - (vz[b] - vz[a]) * (x - vx[a]);
  };
  const heightIn = (t, x, z) => t.px * x + t.pz * z + t.p0;
  const contains = (t, x, z, eps = -1e-7) => side(t, 0, x, z) >= eps && side(t, 1, x, z) >= eps && side(t, 2, x, z) >= eps;

  function locate(x, z, yHint = 0) {
    let best = -1, bestD = Infinity;
    for (let i = 0; i < tris.length; i++) {
      if (!contains(tris[i], x, z, -1e-5)) continue;
      const d = Math.abs(heightIn(tris[i], x, z) - yHint);
      if (d < bestD) (bestD = d), (best = i);
    }
    if (best < 0) return null;
    return { tri: best, x, z, y: heightIn(tris[best], x, z) };
  }

  // the nearest point on the floor (for a spawn a little off it)
  function nearest(x, z, yHint = 0) {
    const hit = locate(x, z, yHint);
    if (hit) return hit;
    let best = null, bestD = Infinity;
    for (let i = 0; i < tris.length; i++) {
      const t = tris[i];
      // centroid pulled a little toward the point: crude, good enough for spawning
      const cx = (vx[t.v[0]] + vx[t.v[1]] + vx[t.v[2]]) / 3;
      const cz = (vz[t.v[0]] + vz[t.v[1]] + vz[t.v[2]]) / 3;
      const d = (cx - x) ** 2 + (cz - z) ** 2 + (heightIn(t, cx, cz) - yHint) ** 2;
      if (d < bestD) (bestD = d), (best = { tri: i, x: cx, z: cz, y: heightIn(t, cx, cz) });
    }
    return best;
  }

  /** Walks `at` by (dx, dz) across the floor, sliding along walls. Returns the distance actually covered. */
  function move(at, dx, dz) {
    let x = at.x, z = at.z, ti = at.tri;
    // (a spot from another floor (its triangle not one of ours): found again here and not moved this step; the net
    // under hero.update's own check)
    if (!tris[ti]) {
      const n = nearest(x, z, at.y ?? 0);
      if (n) Object.assign(at, n);
      return 0;
    }
    let qx = x + dx, qz = z + dz;
    let went = 0;
    for (let iter = 0; iter < 24; iter++) {
      const t = tris[ti];
      // which edge does the way to q leave by (the first one crossed)?
      let tMin = Infinity, kMin = -1;
      for (let k = 0; k < 3; k++) {
        const sq = side(t, k, qx, qz);
        if (sq >= -1e-9) continue; // q is on the inner side of this edge
        const sp = side(t, k, x, z);
        const f = sp <= 0 ? 0 : sp / (sp - sq);
        if (f < tMin) (tMin = f), (kMin = k);
      }
      if (kMin < 0) {
        went += Math.hypot(qx - x, qz - z);
        x = qx;
        z = qz;
        break;
      }
      // go as far as the edge
      const ex = x + (qx - x) * tMin, ez = z + (qz - z) * tMin;
      went += Math.hypot(ex - x, ez - z);
      x = ex;
      z = ez;
      const nb = t.n[kMin];
      if (nb >= 0) {
        ti = nb;
        continue;
      }
      // a wall: keep only the part of what is left that runs along the edge, and stand a hair inside
      const a = t.v[kMin], b = t.v[(kMin + 1) % 3];
      let lx = vx[b] - vx[a], lz = vz[b] - vz[a];
      const ll = Math.hypot(lx, lz);
      lx /= ll;
      lz /= ll;
      const rx = qx - x, rz = qz - z;
      const along = rx * lx + rz * lz;
      // inward normal (our winding keeps the inside on the left of a->b)
      const nx = -lz, nz = lx;
      x += nx * 1e-5;
      z += nz * 1e-5;
      qx = x + lx * along;
      qz = z + lz * along;
      if (Math.abs(along) < 1e-7) break;
    }
    // (a corner can leave the point a hair outside its triangle after the last step: keep the last good triangle)
    if (!contains(tris[ti], x, z, -1e-4)) {
      const re = locate(x, z, at.y);
      if (re) ti = re.tri;
      else return 0;
    }
    at.x = x;
    at.z = z;
    at.tri = ti;
    at.y = heightIn(tris[ti], x, z);
    return went;
  }

  // which piece of floor a triangle belongs to (floors joined by edges; a crack or a channel makes two): for the bot
  let isl = null;
  const island = (ti) => {
    if (!isl) {
      isl = new Int32Array(tris.length).fill(-1);
      let id = 0;
      for (let s0 = 0; s0 < tris.length; s0++) {
        if (isl[s0] >= 0) continue;
        const stack = [s0];
        isl[s0] = id;
        while (stack.length) for (const nb of tris[stack.pop()].n) if (nb >= 0 && isl[nb] < 0) ((isl[nb] = id), stack.push(nb));
        id++;
      }
    }
    return ti >= 0 && ti < tris.length ? isl[ti] : -1;
  };
  return { tris, vx, vy, vz, boundary, locate, nearest, move, island, heightIn: (ti, x, z) => heightIn(tris[ti], x, z) };
}
