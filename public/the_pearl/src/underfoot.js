/*
 * The paint under a point of a painted place (2026-12-09).
 *
 * A painter chooses how dark to make a figure from what he stands on: in the hall's painting the figure's robe is
 * about two thirds as light as the floor beside him. A painted place carries its paint as textures, so the look can
 * do the same: it asks here what the paint is like round his feet and takes his unlit side from it (wash.js,
 * FIG.under), instead of holding him at one level for the whole place.
 *
 * makeUnderfoot(root) gathers, once, every face of the place's painted, solid things that could be stood on (none
 * steeper than about 70 degrees; skies, see-through cards and paint with holes cut in it are left out: wash.js marks
 * each painted material with what its paint is, `userData.paint`) into a grid over the ground plan, with each face's
 * place on its paint sheet, and keeps a small copy of each sheet to read from (SHEET pixels across: one pixel of it is
 * a hand's breadth of floor or more, which is the scale wanted here).
 *
 *   at(x, y, z)      how light the paint is on the highest such face under (x, z) that lies between UP above y and
 *                    DOWN below it: 0..1 as the screen shows it (the luma of its sRGB), or null where there is none
 *   round(x, y, z)   the same for the ground round a figure standing there: the middle value of nine points (his own,
 *                    four at NEAR and four at FAR), so that one stripe of the floor or one seam of the sheet does not
 *                    decide; null where none of the nine finds paint
 *   faces, sheets, cell, grid   what was gathered (for tests and the debug handle)
 *
 * Nothing here is drawn, and nothing changes after it is made: a painted place does not move. A sheet that cannot be
 * read (a compressed texture, say) leaves its things out, and the look then keeps the place's own level.
 */
import * as THREE from 'three/webgpu';

const SHEET = 512; // (the longer side of the copy that is read)
const FLATTISH = 0.34; // (|normal.y| from which a face counts as ground: about 70 degrees of slope)
const UP = 0.45; // (a face this far above his feet is still his ground: a step he is half way up)
const DOWN = 1.2;
const NEAR = 0.35;
const FAR = 0.8;
const D = FAR * Math.SQRT1_2;
const RING = [0, 0, NEAR, 0, -NEAR, 0, 0, NEAR, 0, -NEAR, D, D, -D, D, D, -D, -D, -D];
const GRID = 160; // (the most cells along a side; a cell is a metre or more)

const srgb = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
const lin = (v) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));

/** A small copy of a paint sheet that can be read here: { w, h, px (RGBA bytes), flip }, or null. */
function copyOf(tex) {
  try {
    const im = tex?.image;
    const w0 = im?.width;
    const h0 = im?.height;
    if (!w0 || !h0) return null;
    if (im.data) {
      // (a sheet made in code: read as it is, if it is bytes of red, green, blue and alpha)
      const bytes = im.data instanceof Uint8Array || im.data instanceof Uint8ClampedArray;
      return bytes && im.data.length >= w0 * h0 * 4 ? { w: w0, h: h0, px: im.data, flip: !!tex.flipY } : null;
    }
    const k = Math.min(1, SHEET / Math.max(w0, h0));
    const w = Math.max(1, Math.round(w0 * k));
    const h = Math.max(1, Math.round(h0 * k));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high'; // (each pixel of the copy the mean of what it covers, not one texel of it)
    g.drawImage(im, 0, 0, w, h);
    return { w, h, px: g.getImageData(0, 0, w, h).data, flip: !!tex.flipY };
  } catch {
    return null;
  }
}

const NONE = { faces: 0, sheets: 0, cell: 0, grid: [0, 0], at: () => null, round: () => null };

export function makeUnderfoot(root) {
  root.updateMatrixWorld(true);
  const sheets = [];
  const sheetOf = new Map();
  const tints = []; // (each painted thing's own colour over its sheet, as light; null where it is white)
  const P = []; // 9 a face: its corners in the world
  const U = []; // 6 a face: their places on the sheet
  const S = []; // which sheet (-1: none, the tint alone is its paint)
  const K = []; // which tint
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  root.traverse((o) => {
    const m = o.material;
    const paint = m?.userData?.paint;
    if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh || !o.visible || Array.isArray(m) || !paint?.solid) return;
    const g = o.geometry;
    const pos = g?.attributes?.position;
    if (!pos) return;
    let s = -1;
    if (paint.map) {
      if (!sheetOf.has(paint.map)) {
        const cp = copyOf(paint.map);
        sheetOf.set(paint.map, cp ? sheets.push(cp) - 1 : -2);
      }
      s = sheetOf.get(paint.map);
      if (s === -2) return; // (a sheet that cannot be read: nothing is known of this thing's paint)
    }
    const uvs = s >= 0 ? g.attributes.uv : null;
    if (s >= 0 && !uvs) return;
    const col = paint.color;
    const white = !col || (col.r > 0.999 && col.g > 0.999 && col.b > 0.999);
    const k = tints.push(white ? null : [col.r, col.g, col.b]) - 1;
    const idx = g.index;
    const n = idx ? idx.count : pos.count;
    const r0 = Math.max(0, g.drawRange.start);
    const r1 = Math.min(n, r0 + g.drawRange.count);
    for (let i = r0; i + 2 < r1; i += 3) {
      const ia = idx ? idx.getX(i) : i;
      const ib = idx ? idx.getX(i + 1) : i + 1;
      const ic = idx ? idx.getX(i + 2) : i + 2;
      a.fromBufferAttribute(pos, ia).applyMatrix4(o.matrixWorld);
      b.fromBufferAttribute(pos, ib).applyMatrix4(o.matrixWorld);
      c.fromBufferAttribute(pos, ic).applyMatrix4(o.matrixWorld);
      const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z;
      const vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz);
      // (either way up: a painted thing is drawn from both sides as often as not)
      if (nl < 1e-10 || Math.abs(ny) < FLATTISH * nl) continue;
      P.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      if (uvs) U.push(uvs.getX(ia), uvs.getY(ia), uvs.getX(ib), uvs.getY(ib), uvs.getX(ic), uvs.getY(ic));
      else U.push(0, 0, 0, 0, 0, 0);
      S.push(s);
      K.push(k);
    }
  });
  const N = S.length;
  if (!N) return NONE;

  // the grid over the ground plan: each cell lists the faces whose outline's box touches it
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (let p = 0; p < N * 9; p += 3) {
    if (P[p] < x0) x0 = P[p];
    if (P[p] > x1) x1 = P[p];
    if (P[p + 2] < z0) z0 = P[p + 2];
    if (P[p + 2] > z1) z1 = P[p + 2];
  }
  const cell = Math.max(1, Math.max(x1 - x0, z1 - z0) / GRID);
  const gx = Math.max(1, Math.ceil((x1 - x0) / cell + 1e-6));
  const gz = Math.max(1, Math.ceil((z1 - z0) / cell + 1e-6));
  const span = (f, out) => {
    const p = f * 9;
    const ax = P[p], bx = P[p + 3], cx = P[p + 6], az = P[p + 2], bz = P[p + 5], cz = P[p + 8];
    out[0] = Math.min(gx - 1, Math.max(0, Math.floor((Math.min(ax, bx, cx) - x0) / cell)));
    out[1] = Math.min(gx - 1, Math.max(0, Math.floor((Math.max(ax, bx, cx) - x0) / cell)));
    out[2] = Math.min(gz - 1, Math.max(0, Math.floor((Math.min(az, bz, cz) - z0) / cell)));
    out[3] = Math.min(gz - 1, Math.max(0, Math.floor((Math.max(az, bz, cz) - z0) / cell)));
  };
  const sp = [0, 0, 0, 0];
  const start = new Uint32Array(gx * gz + 1);
  for (let f = 0; f < N; f++) {
    span(f, sp);
    for (let j = sp[2]; j <= sp[3]; j++) for (let i = sp[0]; i <= sp[1]; i++) start[j * gx + i + 1]++;
  }
  for (let q = 0; q < gx * gz; q++) start[q + 1] += start[q];
  const list = new Uint32Array(start[gx * gz]);
  const next = start.slice(0, gx * gz);
  for (let f = 0; f < N; f++) {
    span(f, sp);
    for (let j = sp[2]; j <= sp[3]; j++) for (let i = sp[0]; i <= sp[1]; i++) list[next[j * gx + i]++] = f;
  }
  const Pf = new Float32Array(P);
  const Uf = new Float32Array(U);

  function at(x, y, z) {
    const i = Math.floor((x - x0) / cell);
    const j = Math.floor((z - z0) / cell);
    if (i < 0 || j < 0 || i >= gx || j >= gz) return null;
    const q0 = start[j * gx + i];
    const q1 = start[j * gx + i + 1];
    let best = -Infinity, bf = -1, ba = 0, bb = 0;
    for (let q = q0; q < q1; q++) {
      const f = list[q];
      const p = f * 9;
      const ax = Pf[p], az = Pf[p + 2], bx = Pf[p + 3], bz = Pf[p + 5], cx = Pf[p + 6], cz = Pf[p + 8];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      if (Math.abs(d) < 1e-12) continue;
      const wa = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
      const wb = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
      const wc = 1 - wa - wb;
      if (wa < -1e-5 || wb < -1e-5 || wc < -1e-5) continue;
      const h = wa * Pf[p + 1] + wb * Pf[p + 4] + wc * Pf[p + 7];
      if (h > y + UP || h < y - DOWN || h <= best) continue;
      best = h;
      bf = f;
      ba = wa;
      bb = wb;
    }
    if (bf < 0) return null;
    let r = 1, g = 1, bl = 1;
    const s = S[bf];
    if (s >= 0) {
      const sh = sheets[s];
      const u6 = bf * 6;
      const bc = 1 - ba - bb;
      const u = ba * Uf[u6] + bb * Uf[u6 + 2] + bc * Uf[u6 + 4];
      let v = ba * Uf[u6 + 1] + bb * Uf[u6 + 3] + bc * Uf[u6 + 5];
      if (sh.flip) v = 1 - v;
      const px = Math.min(sh.w - 1, Math.floor((u - Math.floor(u)) * sh.w));
      const py = Math.min(sh.h - 1, Math.floor((v - Math.floor(v)) * sh.h));
      const k4 = (py * sh.w + px) * 4;
      r = sh.px[k4] / 255;
      g = sh.px[k4 + 1] / 255;
      bl = sh.px[k4 + 2] / 255;
    }
    const t = tints[K[bf]];
    if (t) {
      r = srgb(lin(r) * t[0]);
      g = srgb(lin(g) * t[1]);
      bl = srgb(lin(bl) * t[2]);
    }
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  }

  const got = new Float32Array(9);
  function round(x, y, z) {
    let n = 0;
    for (let k = 0; k < 18; k += 2) {
      const v = at(x + RING[k], y, z + RING[k + 1]);
      if (v === null) continue;
      // (kept in order as they come: nine at most)
      let i = n++;
      while (i > 0 && got[i - 1] > v) (got[i] = got[i - 1]), i--;
      got[i] = v;
    }
    if (!n) return null;
    return n & 1 ? got[n >> 1] : (got[(n >> 1) - 1] + got[n >> 1]) / 2;
  }

  return { faces: N, sheets: sheets.length, cell, grid: [gx, gz], at, round };
}
