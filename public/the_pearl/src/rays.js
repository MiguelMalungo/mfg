/*
 * Rays against a place's block meshes, made cheap. The camera's arm asks six to twenty-one of them a frame
 * (camera.js), and three's own Mesh.raycast tests every triangle of a mesh whose bounds the ray enters. A place made
 * of many small meshes gets by on that (the wash yard: 75 meshes); a place made of a few large ones does not: the
 * hall's 14 block meshes (26,811 triangles, most of them spanning the whole hall) cost 0.74 ms a ray, 4.1 ms of
 * every frame (measured 2026-12-09), which was five sixths of what the hall cost to draw at all.
 *
 * So the blocks' triangles are put once, in world space, into a tree of boxes, and a ray visits only the boxes it
 * enters. The answer is three's own: the distance along the ray to the nearest face, each mesh's material saying
 * which faces count (front, back or both), a mirrored mesh's faces turned as three turns them. Anything that is not
 * a plain mesh (skinned, instanced, several materials, morphs) is left to three's raycaster, so nothing is answered
 * differently. tools/play.mjs casts some thousands of rays both ways in each place and asks that they agree.
 *
 *   raysFor(blocks).hit(origin, dir, far)   the nearest hit's distance (dir of length 1), or Infinity
 *
 * The tree is kept for the array it was made from and made again if the array's meshes change (another count,
 * another geometry, a mesh moved).
 */
import * as THREE from 'three/webgpu';

const LEAF = 4; // triangles in a leaf, at most
const PAD = 1e-5; // boxes this much larger than their triangles
const kept = new WeakMap();
const own = new THREE.Raycaster();

// a mesh the tree can hold: its triangles as they stand, one material
const plain = (o) =>
  o?.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isBatchedMesh && o.material && !Array.isArray(o.material) &&
  !!o.geometry?.attributes?.position && !o.geometry.morphAttributes?.position?.length;

// what the tree was made from, as one number: the meshes, their geometry, where they stand
function mark(blocks) {
  let s = blocks.length;
  for (const o of blocks) {
    const e = o.matrixWorld?.elements;
    if (!e) continue;
    s = (s * 31 + o.id + (o.geometry?.id ?? 0) * 7 + e[12] * 3 + e[13] * 5 + e[14] * 11 + e[0] * 13 + e[5] * 17 + e[10] * 19 + e[4] * 23 + e[8] * 29) % 1e9;
  }
  return s;
}

function build(blocks) {
  const others = []; // (left to three's raycaster)
  const parts = [];
  let n = 0;
  blocks.forEach((o, k) => {
    if (!plain(o)) return void (o && others.push(o));
    const g = o.geometry;
    const all = g.index ? g.index.count : g.attributes.position.count;
    const s = Math.max(0, g.drawRange.start);
    const e = Math.min(all, g.drawRange.start + g.drawRange.count);
    const t = Math.max(0, Math.floor((e - s) / 3));
    if (t) parts.push([k, s, t]), (n += t);
  });
  // the triangles, in the world: nine numbers each, and which mesh each is of
  const P = new Float32Array(n * 9);
  const owner = new Uint16Array(n);
  const cen = new Float32Array(n * 3);
  const v = new THREE.Vector3();
  let w = 0;
  for (const [k, s, t] of parts) {
    const o = blocks[k];
    const pos = o.geometry.attributes.position;
    const ix = o.geometry.index;
    const m = o.matrixWorld;
    const flip = m.determinant() < 0; // (a mirrored mesh: its faces turn the other way in the world; three culls by the mesh's own)
    for (let i = 0; i < t; i++, w++) {
      for (let c = 0; c < 3; c++) {
        const at = s + i * 3 + (flip ? 2 - c : c);
        v.fromBufferAttribute(pos, ix ? ix.getX(at) : at).applyMatrix4(m);
        P[w * 9 + c * 3] = v.x;
        P[w * 9 + c * 3 + 1] = v.y;
        P[w * 9 + c * 3 + 2] = v.z;
      }
      for (let a = 0; a < 3; a++) cen[w * 3 + a] = (P[w * 9 + a] + P[w * 9 + 3 + a] + P[w * 9 + 6 + a]) / 3;
      owner[w] = k;
    }
  }
  // the tree: each node a box; a leaf holds triangles idx[start .. start + count), any other node two children
  const idx = new Uint32Array(n);
  for (let i = 0; i < n; i++) idx[i] = i;
  const box = new Float32Array(Math.max(1, 2 * n) * 6);
  const kid = new Int32Array(Math.max(1, 2 * n) * 2); // [left, right], or [-1 - start, count] for a leaf
  let nodes = 0;
  const make = (s, e) => {
    const id = nodes++;
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
    let cx0 = Infinity, cy0 = Infinity, cz0 = Infinity, cx1 = -Infinity, cy1 = -Infinity, cz1 = -Infinity;
    for (let i = s; i < e; i++) {
      const t = idx[i] * 9;
      for (let c = 0; c < 9; c += 3) {
        const x = P[t + c], y = P[t + c + 1], z = P[t + c + 2];
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (z < z0) z0 = z;
        if (z > z1) z1 = z;
      }
      const q = idx[i] * 3;
      if (cen[q] < cx0) cx0 = cen[q];
      if (cen[q] > cx1) cx1 = cen[q];
      if (cen[q + 1] < cy0) cy0 = cen[q + 1];
      if (cen[q + 1] > cy1) cy1 = cen[q + 1];
      if (cen[q + 2] < cz0) cz0 = cen[q + 2];
      if (cen[q + 2] > cz1) cz1 = cen[q + 2];
    }
    box.set([x0 - PAD, y0 - PAD, z0 - PAD, x1 + PAD, y1 + PAD, z1 + PAD], id * 6);
    if (e - s <= LEAF) {
      kid[id * 2] = -1 - s;
      kid[id * 2 + 1] = e - s;
      return id;
    }
    // halved at the middle triangle along the way their centres spread most
    const ax = cx1 - cx0 >= cy1 - cy0 && cx1 - cx0 >= cz1 - cz0 ? 0 : cy1 - cy0 >= cz1 - cz0 ? 1 : 2;
    idx.subarray(s, e).sort((a, b) => cen[a * 3 + ax] - cen[b * 3 + ax]);
    const mid = (s + e) >> 1;
    kid[id * 2] = make(s, mid);
    kid[id * 2 + 1] = make(mid, e);
    return id;
  };
  if (n) make(0, n);

  const sides = new Uint8Array(blocks.length);
  const todo = new Int32Array(96);
  const R = {
    tris: n,
    nodes,
    others: others.length,
    /** The distance along the ray (dir of length 1) to the nearest face within `far`, or Infinity. */
    hit(o, d, far = Infinity) {
      let best = far;
      let found = false;
      if (n) {
        // (which faces of each mesh count, as its material says now: the look may have given it another)
        for (const [k] of parts) sides[k] = blocks[k].material?.side ?? 0;
        const ox = o.x, oy = o.y, oz = o.z, dx = d.x, dy = d.y, dz = d.z;
        const ix = 1 / dx, iy = 1 / dy, iz = 1 / dz;
        let sp = 0;
        todo[sp++] = 0;
        while (sp) {
          const id = todo[--sp];
          const b = id * 6;
          // does the ray pass through this box nearer than the best so far? (a NaN, the ray lying in a face, lets it in)
          let t0 = 0, t1 = best, tn, tf;
          tn = (box[b] - ox) * ix;
          tf = (box[b + 3] - ox) * ix;
          if (ix < 0) { const q = tn; tn = tf; tf = q; }
          if (tn > t0) t0 = tn;
          if (tf < t1) t1 = tf;
          if (t0 > t1) continue;
          tn = (box[b + 1] - oy) * iy;
          tf = (box[b + 4] - oy) * iy;
          if (iy < 0) { const q = tn; tn = tf; tf = q; }
          if (tn > t0) t0 = tn;
          if (tf < t1) t1 = tf;
          if (t0 > t1) continue;
          tn = (box[b + 2] - oz) * iz;
          tf = (box[b + 5] - oz) * iz;
          if (iz < 0) { const q = tn; tn = tf; tf = q; }
          if (tn > t0) t0 = tn;
          if (tf < t1) t1 = tf;
          if (t0 > t1) continue;
          const k0 = kid[id * 2];
          if (k0 >= 0) {
            todo[sp++] = k0;
            todo[sp++] = kid[id * 2 + 1];
            continue;
          }
          for (let i = -1 - k0, e = i + kid[id * 2 + 1]; i < e; i++) {
            const ti = idx[i];
            const t = ti * 9;
            // (three's own test, Ray.intersectTriangle, on the same numbers)
            const ax = P[t], ay = P[t + 1], az = P[t + 2];
            const e1x = P[t + 3] - ax, e1y = P[t + 4] - ay, e1z = P[t + 5] - az;
            const e2x = P[t + 6] - ax, e2y = P[t + 7] - ay, e2z = P[t + 8] - az;
            const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
            let DdN = dx * nx + dy * ny + dz * nz;
            const side = sides[owner[ti]]; // 0 front faces only, 1 back faces only, 2 both
            let sign;
            if (DdN > 0) {
              if (side === 0) continue; // (the ray meets this face from behind)
              sign = 1;
            } else if (DdN < 0) {
              if (side === 1) continue;
              sign = -1;
              DdN = -DdN;
            } else continue;
            const qx = ox - ax, qy = oy - ay, qz = oz - az;
            const b1 = sign * (dx * (qy * e2z - qz * e2y) + dy * (qz * e2x - qx * e2z) + dz * (qx * e2y - qy * e2x));
            if (b1 < 0) continue;
            const b2 = sign * (dx * (e1y * qz - e1z * qy) + dy * (e1z * qx - e1x * qz) + dz * (e1x * qy - e1y * qx));
            if (b2 < 0 || b1 + b2 > DdN) continue;
            const QdN = -sign * (qx * nx + qy * ny + qz * nz);
            if (QdN < 0) continue;
            const dist = QdN / DdN;
            if (dist <= best) (best = dist), (found = true);
          }
        }
      }
      if (others.length) {
        own.set(o, d);
        own.far = best;
        const hits = own.intersectObjects(others, false);
        if (hits.length && hits[0].distance <= best) (best = hits[0].distance), (found = true);
      }
      return found ? best : Infinity;
    },
  };
  return R;
}

/** The rays of an array of block meshes: made once, and again when its meshes are others or have moved. */
export function raysFor(blocks) {
  const m = mark(blocks);
  let k = kept.get(blocks);
  if (!k || k.mark !== m) kept.set(blocks, (k = { mark: m, rays: build(blocks) }));
  return k.rays;
}
