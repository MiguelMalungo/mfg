import * as THREE from 'three';
import { TILE_U, TILE_V } from './bark.js';

/*
 * The shapes of wood, for the forest: tubes that follow a curve, limbs that grow, and lighter triangles for the same
 * tubes seen from far off. (The bark laid on them is in bark.js.)
 */

const UP = new THREE.Vector3(0, 1, 0);
const XAXIS = new THREE.Vector3(1, 0, 0);
// a limb's uv starts here along the wood (the maps repeat, so only the shader's test for it sees the difference)
export const LIMB = 1000;

/**
 * A tube through `pts` with a radius at each point. `radial` sides; `around`: how many tiles of the
 * vein map go round it (a whole number); shape(a, i, len): multiplies the radius at angle a of ring i;
 * u0: where its uv starts along the wood (LIMB for limbs: the bark shader gives those no veins).
 * The frame is carried along the curve without twisting. A thin one (around 1) shows only as much of the map as fits on
 * it, laid from both sides so that it meets: squeezed onto a finger, the whole tile was a comb of even lines.
 */
export const tube = (pts, rad, radial, around = 1, shape = null, u0 = 0) => {
  const n = pts.length;
  const ring = radial + 1;
  const pos = new Float32Array(n * ring * 3);
  const uv = new Float32Array(n * ring * 2);
  const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), prevT = new THREE.Vector3();
  const q = new THREE.Quaternion();
  let len = 0, girth = 0;
  for (let i = 0; i < n; i++) girth += (2 * Math.PI * rad[i]) / n;
  // (it is folded back at one of its edges, never in the middle of a side: that side had one line of bark across its whole width)
  const fold = radial % 2 ? 2 * Math.round(radial / 4) : radial / 2;
  const thin = around === 1 && girth < TILE_V * 0.62, half = Math.max(0.17, (girth / TILE_V) * 0.62), v0 = thin ? Math.abs(pts[0].x * 0.37 + pts[0].z * 0.61 + pts[0].y * 0.23) % 1 : 0;
  for (let i = 0; i < n; i++) {
    if (i === 0) T.subVectors(pts[1], pts[0]);
    else if (i === n - 1) T.subVectors(pts[i], pts[i - 1]);
    else T.subVectors(pts[i + 1], pts[i - 1]);
    T.normalize();
    if (i === 0) {
      N.copy(Math.abs(T.x) > 0.9 ? UP : XAXIS);
      N.addScaledVector(T, -N.dot(T)).normalize();
    } else {
      q.setFromUnitVectors(prevT, T);
      N.applyQuaternion(q);
      N.addScaledVector(T, -N.dot(T)).normalize();
      len += pts[i].distanceTo(pts[i - 1]);
    }
    B.crossVectors(T, N);
    prevT.copy(T);
    for (let j = 0; j <= radial; j++) {
      const a = ((j % radial) / radial) * Math.PI * 2;
      const k = rad[i] * (shape ? shape(a, i, len) : 1);
      const ca = Math.cos(a) * k, sa = Math.sin(a) * k;
      const o = (i * ring + j) * 3;
      pos[o] = pts[i].x + N.x * ca + B.x * sa;
      pos[o + 1] = pts[i].y + N.y * ca + B.y * sa;
      pos[o + 2] = pts[i].z + N.z * ca + B.z * sa;
      const w = (i * ring + j) * 2;
      uv[w] = u0 + len / TILE_U;
      uv[w + 1] = thin ? v0 + half * (j <= fold ? j / fold : (radial - j) / (radial - fold)) : (j / radial) * around;
    }
  }
  const idx = new Uint32Array((n - 1) * radial * 6);
  let k = 0;
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * ring + j, b = a + ring;
      idx[k++] = a;
      idx[k++] = a + 1;
      idx[k++] = b;
      idx[k++] = b;
      idx[k++] = a + 1;
      idx[k++] = b + 1;
    }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();
  // the seam's two columns of vertices share one normal
  const nn = geo.attributes.normal;
  for (let i = 0; i < n; i++) {
    const a = i * ring, b = a + radial;
    const x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b);
    const l = Math.hypot(x, y, z) || 1;
    nn.setXYZ(a, x / l, y / l, z / l);
    nn.setXYZ(b, x / l, y / l, z / l);
  }
  // its vertices lie in a grid (n rings of `ring`): coarseIndex draws a lighter tube from the same ones
  geo.userData.grid = { rows: n, cols: ring, flip: false };
  return geo;
};

/**
 * Triangles for the same merged vertices as mergeGeos(geos), but from every second ring and every
 * second side of each tube: a quarter of the triangles, for wood seen from far off. (No new vertices:
 * the two versions share one set on the graphics card.)
 */
export const coarseIndex = (geos) => {
  const idx = [];
  let ov = 0;
  const pick = (n) => {
    const out = [];
    for (let i = 0; i < n; i += 2) out.push(i);
    if (out[out.length - 1] !== n - 1) out.push(n - 1);
    return out;
  };
  for (const geo of geos) {
    const G = geo.userData.grid;
    const R = pick(G.rows), C = pick(G.cols);
    for (let i = 0; i < R.length - 1; i++)
      for (let j = 0; j < C.length - 1; j++) {
        const a = ov + R[i] * G.cols + C[j], a1 = ov + R[i] * G.cols + C[j + 1];
        const b = ov + R[i + 1] * G.cols + C[j], b1 = ov + R[i + 1] * G.cols + C[j + 1];
        if (G.flip) idx.push(a, b, a1, b, b1, a1);
        else idx.push(a, a1, b, b, a1, b1);
      }
    ov += geo.attributes.position.count;
  }
  return idx;
};

/** A smooth tube through a few control points, the radius set by taper(u). */
export const curveTube = (ctrl, radius, taper, seg, radial, around = 1) => {
  const pts = new THREE.CatmullRomCurve3(ctrl).getPoints(seg);
  return tube(pts, pts.map((_, i) => radius * taper(i / seg)), radial, around);
};

/**
 * Grows a limb: from `start` along `dir` for `len` metres, bending as it goes (old wood never runs
 * straight: long slow bends, with shorter ones on top, and a curl toward the tip), drawn toward
 * `trop` if given, lifting at first and sagging toward its end. Returns its points and radii.
 */
export const grow = (r, start, dir, len, r0, r1, o) => {
  const step = o.step;
  const n = Math.max(2, Math.round(len / step));
  const pts = [start.clone()], rad = [r0];
  const d = dir.clone().normalize();
  const ph = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28];
  const slow = o.slow ?? 1;
  const f1 = ((0.04 + r() * 0.04) * 6.28) / slow, f2 = ((0.13 + r() * 0.12) * 6.28) / slow;
  const ax1 = new THREE.Vector3(), ax2 = new THREE.Vector3();
  const p = start.clone();
  for (let i = 1; i <= n; i++) {
    const s = i * step, t = i / n;
    const w = o.wander * step * (1 + (o.curl ?? 0) * t * t * t);
    ax1.crossVectors(d, Math.abs(d.y) > 0.9 ? XAXIS : UP).normalize();
    ax2.crossVectors(d, ax1);
    d.applyAxisAngle(ax1, w * (Math.sin(s * f1 + ph[0]) + 0.6 * Math.sin(s * f2 + ph[1])));
    d.applyAxisAngle(ax2, w * (Math.cos(s * f1 + ph[2]) + 0.6 * Math.sin(s * f2 + ph[3])));
    if (o.trop) d.addScaledVector(o.trop, o.tropK * step);
    if (o.lift) d.y += o.lift * step * (1 - t);
    if (o.droop) d.y -= o.droop * step * t * t;
    // it never hangs lower than `floor` (so nothing crosses the channel at head height): it turns up again
    if (o.floor !== undefined && p.y + d.y * step * 3 < o.floor) d.y = Math.abs(d.y) * 0.6 + 0.25;
    d.normalize();
    p.addScaledVector(d, step);
    pts.push(p.clone());
    rad.push(r0 + (r1 - r0) * Math.pow(t, o.taper ?? 0.8));
  }
  return { pts, rad };
};

/**
 * The limb as it is drawn, from the one that was grown (its points decide where the rest of the wood goes, so they stay
 * as they are): sharp turns rounded, `by` how far its parent's own rounding moved the place it grows from. It leaves
 * its parent as wood does, out of the inside of it and along it at first, with a swelling where it comes out (up: the
 * parent's direction there, R: its thickness); and it runs out into a thin end.
 */
export const limbOf = (L, by, up, R, twice = false) => {
  let pts = L.pts.map((p) => p.clone().add(by));
  for (let k = 0; k < 8; k++) pts = pts.map((p, i) => (i === 0 || i === pts.length - 1 ? p : p.clone().multiplyScalar(2).add(pts[i - 1]).add(pts[i + 1]).multiplyScalar(0.25)));
  const moved = pts.map((p, i) => p.clone().sub(L.pts[i]));
  let rad = L.rad.slice();
  if (twice) {
    const n = pts.length - 1;
    pts = new THREE.CatmullRomCurve3(pts).getPoints(n * 2);
    rad = pts.map((_, i) => (rad[Math.floor(i / 2)] + rad[Math.min(n, Math.ceil(i / 2))]) / 2);
  }
  const n = pts.length - 1, r0 = rad[0];
  rad = rad.map((w, i) => {
    const t = i / n;
    return Math.max(0.008, w * (t < 0.55 ? 1 : 1 - 0.93 * Math.pow((t - 0.55) / 0.45, 1.3)));
  });
  // it starts deep in the parent, comes to its surface well below the fork, and swells out of it like a bracket
  const S = pts[0].clone(), away = new THREE.Vector3().subVectors(pts[Math.min(n, twice ? 4 : 2)], S).normalize();
  away.addScaledVector(up, -away.dot(up)); // (short where it goes on along the parent: then there is little to swell)
  let from = 1;
  while (from < n - 1 && pts[from].distanceTo(S) < R * 1.25) from++;
  pts.splice(0, from, ...[[-2.7, 0], [-1.55, 0.32], [-0.6, 0.78]].map(([u, a]) => S.clone().addScaledVector(up, u * R).addScaledVector(away, a * R)));
  rad.splice(0, from, r0 * 0.5, r0 * 0.88, r0 * 1.12);
  return { pts, rad, moved };
};

/** A direction that leaves `tangent` at about `angle` radians, preferring to climb. */
export const forkDir = (r, tangent, angle, climb = 0.5) => {
  let best = null;
  for (let k = 0; k < 3; k++) {
    const any = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5);
    const perp = any.addScaledVector(tangent, -any.dot(tangent)).normalize();
    const d = tangent.clone().applyAxisAngle(perp, angle);
    if (!best || d.y * climb + r() * 0.4 > best.s) best = { d, s: d.y * climb + r() * 0.4 };
  }
  return best.d;
};
