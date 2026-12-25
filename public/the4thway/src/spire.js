import * as THREE from 'three';
import { fbm, rng, drawScale } from './textures.js';
import { applyStone } from './stone.js';
import { latticeTexture } from './lattice.js';
import { buildCleft, brokenAt, AT, MOUTH } from './cleft.js';
import { mergeMeshes } from './monuments.js';

/*
 * The tower (mind) from outside, after the owner's reference: a tall square stone in three stages, covered in cut
 * signs, split from top to foot by a crack with light inside it; pairs of blue light rings that ride up and down it;
 * a great graduated ring standing behind; two lesser stones; stepping stones over the water to its foot.
 *
 * The writing is 64 invented signs (a small map of distances to their strokes), set in rows of several heights by
 * place, so no stretch of wall repeats; weather has taken a third of it. The crack is cut in the shader: the line of
 * sight is followed into the slot to its side or its back, so it has true depth. Where it is wide enough for one to go
 * in it is a real hollow (cleft.js), and the wall here has a hole for it (`split`). The rings are drawn as ribbons that
 * are never thinner than a pixel and a half: tubes broke into dashes a hundred metres off.
 */
const PLAIN = new THREE.Vector3(0, 0, 34);
const H = 84, W0 = 11.5, W1 = 9;
const hdr = (r, g, b, k) => new THREE.Color(r * k, g * k, b * k);
const step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** 8 by 8 signs, each a few strokes. r: 0.5 at a stroke's edge, more inside it. */
let made = null;
const signs = () => {
  if (made) return made;
  const C = 64, S = C * 8, data = new Uint8Array(S * S), r = rng(8128);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const PI = Math.PI;
  // strokes: a line [x0, y0, x1, y1], or an arc { c: [x, y], r, a0, a1 }
  const ring = (x, y, q, a0 = 0, a1 = 2 * PI) => ({ c: [x, y], r: q, a0, a1 });
  const drawn = [
    [ring(0.5, 0.5, 0.3), ring(0.5, 0.5, 0.05)], // sun
    [ring(0.5, 0.5, 0.3, 0.6, 5.7), ring(0.62, 0.5, 0.22, 0.9, 5.4)], // moon
    [ring(0.5, 0.2, 0.42, 0.75, 2.4), ring(0.5, 0.8, 0.42, -2.4, -0.75), ring(0.5, 0.5, 0.09)], // eye
    [[0.18, 0.2, 0.82, 0.2], [0.82, 0.2, 0.5, 0.8], [0.5, 0.8, 0.18, 0.2]], // three
    [[0.2, 0.62, 0.35, 0.42], [0.35, 0.42, 0.5, 0.62], [0.5, 0.62, 0.65, 0.42], [0.65, 0.42, 0.8, 0.62]], // water
    [[0.32, 0.15, 0.32, 0.85], [0.68, 0.15, 0.68, 0.85], [0.32, 0.3, 0.68, 0.3], [0.32, 0.5, 0.68, 0.5], [0.32, 0.7, 0.68, 0.7]], // ladder
    [[0.5, 0.14, 0.5, 0.6], ring(0.5, 0.6, 0.22, 0, PI), [0.28, 0.6, 0.28, 0.82], [0.72, 0.6, 0.72, 0.82]], // branching
    [ring(0.5, 0.5, 0.32, 0.2, 5.2), ring(0.52, 0.48, 0.19, 1.2, 6.2), ring(0.5, 0.5, 0.07, 2, 6)], // turning
    [ring(0.5, 0.74, 0.11), [0.5, 0.63, 0.5, 0.4], [0.5, 0.4, 0.3, 0.14], [0.5, 0.4, 0.7, 0.14], [0.5, 0.56, 0.24, 0.72], [0.5, 0.56, 0.76, 0.72]], // someone standing
    [[0.2, 0.8, 0.8, 0.8], [0.5, 0.8, 0.5, 0.2], [0.34, 0.2, 0.66, 0.2]],
    [ring(0.32, 0.5, 0.16), ring(0.68, 0.5, 0.16)],
    [[0.2, 0.2, 0.2, 0.8], [0.2, 0.8, 0.8, 0.8], [0.8, 0.8, 0.8, 0.2], [0.36, 0.2, 0.36, 0.62], [0.36, 0.62, 0.64, 0.62], [0.64, 0.62, 0.64, 0.2]], // a door in a door
    [[0.5, 0.86, 0.5, 0.4], [0.5, 0.62, 0.24, 0.84], [0.5, 0.62, 0.76, 0.84], [0.5, 0.48, 0.24, 0.66], [0.5, 0.48, 0.76, 0.66], [0.3, 0.14, 0.5, 0.4], [0.7, 0.14, 0.5, 0.4]], // tree
    [ring(0.5, 0.5, 0.33), [0.5, 0.83, 0.21, 0.335], [0.21, 0.335, 0.79, 0.335], [0.79, 0.335, 0.5, 0.83]], // three in one
    [ring(0.5, 0.3, 0.16, PI, 2 * PI), ring(0.5, 0.3, 0.34, 0.5, PI - 0.5), [0.5, 0.3, 0.5, 0.84], [0.34, 0.3, 0.2, 0.46], [0.66, 0.3, 0.8, 0.46]], // a flower opening
    [ring(0.5, 0.36, 0.2, PI, 2 * PI), [0.3, 0.36, 0.7, 0.36], [0.5, 0.42, 0.42, 0.62], [0.5, 0.42, 0.58, 0.62], ring(0.5, 0.66, 0.11, 0, PI)], // a lamp
    [[0.16, 0.5, 0.36, 0.7], [0.36, 0.7, 0.5, 0.52], [0.5, 0.52, 0.64, 0.7], [0.64, 0.7, 0.84, 0.5], [0.5, 0.52, 0.5, 0.2], ring(0.5, 0.78, 0.07)], // a bird
    [ring(0.5, 0.3, 0.32, 0.25, 2.9), ring(0.5, 0.3, 0.2, 0.25, 2.9), ring(0.5, 0.3, 0.07), [0.18, 0.18, 0.82, 0.18]], // rising
    [[0.5, 0.85, 0.5, 0.15], [0.15, 0.5, 0.85, 0.5], [0.26, 0.26, 0.74, 0.74], [0.26, 0.74, 0.74, 0.26]], // star
    [[0.2, 0.72, 0.5, 0.86], [0.5, 0.86, 0.8, 0.72], [0.2, 0.52, 0.5, 0.66], [0.5, 0.66, 0.8, 0.52], [0.2, 0.32, 0.5, 0.46], [0.5, 0.46, 0.8, 0.32], [0.5, 0.3, 0.5, 0.14]], // climbing
    [ring(0.32, 0.5, 0.17), ring(0.32, 0.5, 0.05), [0.49, 0.5, 0.86, 0.5], [0.74, 0.5, 0.74, 0.32], [0.86, 0.5, 0.86, 0.32]], // a key
    [[0.24, 0.84, 0.76, 0.84], [0.24, 0.84, 0.76, 0.16], [0.76, 0.84, 0.24, 0.16], [0.24, 0.16, 0.76, 0.16], ring(0.5, 0.28, 0.04)], // the glass of hours
    [[0.22, 0.16, 0.22, 0.6], ring(0.36, 0.6, 0.14, 0, PI), ring(0.64, 0.6, 0.14, 0, PI), [0.5, 0.6, 0.5, 0.16], [0.78, 0.16, 0.78, 0.6]], // two arches
    [ring(0.5, 0.5, 0.33, 2.2, 7.2), [0.3, 0.77, 0.5, 0.5], ring(0.5, 0.5, 0.06), [0.5, 0.5, 0.76, 0.5]],
    [ring(0.34, 0.3, 0.14), ring(0.66, 0.3, 0.14), ring(0.5, 0.62, 0.14), [0.5, 0.76, 0.5, 0.88]],
    [[0.2, 0.2, 0.8, 0.2], [0.2, 0.2, 0.2, 0.8], [0.8, 0.2, 0.8, 0.8], ring(0.5, 0.52, 0.16), [0.2, 0.8, 0.36, 0.8], [0.8, 0.8, 0.64, 0.8]], // one, within
    [ring(0.5, 0.86, 0.36, PI + 0.4, 2 * PI - 0.4), [0.5, 0.5, 0.5, 0.14], [0.32, 0.36, 0.5, 0.14], [0.68, 0.36, 0.5, 0.14]], // coming down
  ];
  const sign = (k) => {
    if (k < drawn.length) return drawn[k];
    // the rest are made of one of three frames and what stands in it, so that none of them is a letter
    const out = [], f = k % 3, m = 0.44 + r() * 0.12;
    if (f === 0) out.push(ring(0.5, 0.5, 0.32, r() * 6, 3.6 + r() * 2.6 + r() * 6), [0.5, 0.18, 0.5, m]);
    else if (f === 1) out.push([0.2, 0.16, 0.2, 0.84], [0.8, 0.16, 0.8, 0.84], [0.2, pick([0.84, 0.5]), 0.8, pick([0.84, 0.5])]);
    else out.push([0.16, 0.18, 0.84, 0.18], ring(0.5, 0.18, 0.3, 0, PI), [0.5, 0.48, 0.5, 0.84]);
    for (let n = 2; n--; ) {
      const q = r();
      if (q < 0.4) { const w = 0.08 + r() * 0.06; out.push(ring(0.5, pick([0.34, 0.5, 0.66]), w)); }
      else if (q < 0.7) { const y = f === 2 ? 0.3 : pick([0.3, 0.5, 0.7]); out.push([0.34, y, 0.66, y]); }
      else { const y = pick([0.3, 0.52]); out.push([0.34, y, 0.5, y + 0.18], [0.5, y + 0.18, 0.66, y]); }
    }
    return out;
  };
  const dist = (s, x, y) => {
    if (s.c) {
      const dx = x - s.c[0], dy = y - s.c[1], d = Math.hypot(dx, dy);
      let a = Math.atan2(dy, dx) - s.a0;
      a -= Math.floor(a / (2 * PI)) * 2 * PI;
      if (a <= s.a1 - s.a0) return Math.abs(d - s.r);
      const e = (q) => Math.hypot(x - s.c[0] - Math.cos(q) * s.r, y - s.c[1] - Math.sin(q) * s.r);
      return Math.min(e(s.a0), e(s.a1));
    }
    const [x0, y0, x1, y1] = s, vx = x1 - x0, vy = y1 - y0, t = Math.min(1, Math.max(0, ((x - x0) * vx + (y - y0) * vy) / (vx * vx + vy * vy || 1)));
    return Math.hypot(x - x0 - vx * t, y - y0 - vy * t);
  };
  for (let k = 0; k < 64; k++) {
    const s = sign(k), ox = (k % 8) * C, oy = (k >> 3) * C;
    for (let j = 0; j < C; j++)
      for (let i = 0; i < C; i++) {
        let d = 9;
        for (const q of s) d = Math.min(d, dist(q, (i + 0.5) / C, (j + 0.5) / C));
        data[(oy + j) * S + ox + i] = Math.max(0, Math.min(255, 255 * (0.5 + (0.05 - d) / 0.24)));
      }
  }
  made = new THREE.DataTexture(data, S, S, THREE.RedFormat);
  made.magFilter = THREE.LinearFilter;
  made.minFilter = THREE.LinearMipmapLinearFilter;
  made.generateMipmaps = true;
  made.anisotropy = 4;
  made.needsUpdate = true;
  return made;
};

/** Half its width at a height: three stages, each stepping in, and a spreading foot. */
const halfAt = (y, h, w0, w1) => {
  const k = y / h;
  return (w0 + (w1 - w0) * k) / 2 + 0.38 * (w0 / W0) * (1 - step(0.335, 0.342, k) - step(0.655, 0.662, k)) + (w0 / W0) * (0.55 * (1 - step(1.0, 1.35, y)) + 0.25 * (1 - step(1.9, 2.1, y)));
};
/** A square stone, its corners eaten, its top broken off. uv: metres across the face and up; side: which face. */
const stoneGeometry = (h, w0, w1, seed, nu, nv) => {
  const P = [], U = [], F = [], I = [];
  const heights = Array.from({ length: nv + 1 }, (_, j) => (j / nv) * h);
  // (rows of points where the form turns sharply)
  for (const y of [1.0, 1.35, 1.9, 2.1, 0.335 * h, 0.342 * h, 0.655 * h, 0.662 * h]) { let b = 0; heights.forEach((q, j) => { if (j && j < nv && Math.abs(q - y) < Math.abs(heights[b] - y)) b = j; }); if (b && h > 40) heights[b] = y; }
  // (and at the tower's foot more of them, so that its ledges have edges)
  if (h > 40) heights.push(0.95, 1.05, 1.29, 1.42, 1.86, 1.94, 2.05, 2.16, 0.22);
  heights.sort((a, b) => a - b);
  nv = heights.length - 1;
  for (let f = 0; f < 4; f++) {
    const c = [1, 0, -1, 0][f], s = [0, 1, 0, -1][f], base = P.length / 3;
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const y = heights[j], a = (i / nu) * 2 - 1, half = halfAt(y, h, w0, w1);
        // corners: worn round, and here and there a piece is out of them
        const wx = c * a + s, wz = -s * a + c; // the place on a unit square
        const bite = Math.max(0, fbm(y * 0.21 + seed * 3 + (wx > 0 ? 7 : 0) + (wz > 0 ? 19 : 0), seed, 4) - 0.5) * 2.4;
        const e = step(0.8 - bite * 0.3, 1.03, Math.abs(a));
        const n = fbm(wx * 1.7 + seed * 5 + y * 0.13, wz * 1.7 + y * 0.16, 4) - 0.5;
        const inward = 1 - e * (0.035 + bite * 0.13) + n * 0.022;
        const x = a * half * inward, z = half * inward;
        let yy = y;
        const top = y / h;
        if (top > 0.93) yy -= step(0.93, 1, top) * (fbm(wx * 1.4 + seed, wz * 1.4 + 3, 4) * 9 - 1.5 + 2.2 * Math.max(0, wx * 0.8 - wz * 0.3)) * (h / H);
        P.push(c * x + s * z, yy, -s * x + c * z);
        U.push(a * half, y);
        F.push(f);
      }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = base + j * (nu + 1) + i; I.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1); }
  }
  // its broken crown
  const c0 = P.length / 3, topOf = (f, i) => f * (nu + 1) * (nv + 1) + nv * (nu + 1) + i;
  P.push(0, h * 0.955, 0), U.push(0, h), F.push(8);
  for (let f = 0; f < 4; f++) for (let i = 0; i < nu; i++) I.push(topOf(f, i), topOf(f, i + 1), c0);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  g.setAttribute('side', new THREE.Float32BufferAttribute(F, 1));
  g.setIndex(I);
  g.computeVertexNormals();
  return g;
};

/** Cuts the way in out of the tower's front: what lies there is laid out finer, and clipped along the split's edge. */
const split = (g, nu) => {
  const names = ['position', 'normal', 'uv', 'side'], A = names.map((n) => Array.from(g.attributes[n].array)), size = names.map((n) => g.attributes[n].itemSize), idx = [], old = g.index.array;
  const at = (k) => names.flatMap((n, q) => A[q].slice(k * size[q], (k + 1) * size[q])); // one corner, all it carries
  const add = (c) => { let o = 0; const k = A[0].length / 3; names.forEach((n, q) => { A[q].push(...c.slice(o, o + size[q])); o += size[q]; }); return k; };
  const lerp = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
  const stays = (c) => { const [l, r] = brokenAt(c[1]), x = c[0] - AT; return Math.max(c[1] - MOUTH, -l - x, x - r); };
  for (let i = 0; i < old.length; i += 6) {
    const k = old[i], X = A[0][k * 3], Y = A[0][k * 3 + 1];
    if (A[3][k] > 0.5 || A[0][k * 3 + 2] < 0 || Y > MOUTH + 1 || Math.abs(X - AT) > 2.2) { for (let j = 0; j < 6; j++) idx.push(old[i + j]); continue; }
    const [a, b, c, d] = [k, k + 1, k + nu + 1, k + nu + 2].map(at), N = 5, grid = [];
    for (let v = 0; v <= N; v++) for (let u = 0; u <= N; u++) grid.push(lerp(lerp(a, b, u / N), lerp(c, d, u / N), v / N));
    const f = grid.map(stays), own = new Map(), corner = (q) => own.get(q) ?? (own.set(q, add(grid[q])), own.get(q));
    for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) {
      const q = v * (N + 1) + u;
      for (const T of [[q, q + 1, q + N + 2], [q, q + N + 2, q + N + 1]]) {
        if (T.every((n) => f[n] >= 0)) { idx.push(...T.map(corner)); continue; }
        if (T.every((n) => f[n] < 0)) continue;
        const poly = [];
        for (let n = 0; n < 3; n++) {
          const p = T[n], s = T[(n + 1) % 3];
          if (f[p] >= 0) poly.push(corner(p));
          if (f[p] >= 0 !== f[s] >= 0) poly.push(add(lerp(grid[p], grid[s], f[p] / (f[p] - f[s]))));
        }
        for (let n = 2; n < poly.length; n++) idx.push(poly[0], poly[n - 1], poly[n]);
      }
    }
  }
  names.forEach((n, q) => g.setAttribute(n, new THREE.Float32BufferAttribute(A[q], size[q])));
  g.setIndex(idx);
  return g;
};

const carvedStone = (shared, { crack, half }) => {
  const m = new THREE.MeshStandardMaterial({ color: 0x8f8778, roughness: 0.9, metalness: 0.0 });
  m.onBeforeCompile = (sh) => {
    applyStone(sh, { scale: 0.24, bump: 0.06, contrast: 0.9, wet: 1 });
    Object.assign(sh.uniforms, shared, { hasCrack: { value: crack ? 1 : 0 }, halfWide: { value: half } });
    const put = (from, to, key = 'fragmentShader') => {
      if (!sh[key].includes(from)) throw new Error('spire: not in the shader: ' + from);
      sh[key] = sh[key].replace(from, to);
    };
    put('#include <common>', '#include <common>\nattribute float side; varying vec2 vM; varying float vSide; varying vec3 vLook; varying vec3 vRight; varying vec3 vOut; varying float vHigh;', 'vertexShader');
    put('#include <project_vertex>', `#include <project_vertex>
      vM = uv; vSide = side; vHigh = position.y;
      { float a = side * 1.5707963; vec3 r = vec3(cos(a), 0.0, -sin(a)), o = vec3(sin(a), 0.0, cos(a));
        vec3 look = position - (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;
        vLook = vec3(dot(look, r), look.y, dot(look, o)); vRight = mat3(modelMatrix) * r; vOut = mat3(modelMatrix) * o; }`, 'vertexShader');
    put('float stoneHash(vec2 p)', `varying vec2 vM; varying float vSide; varying vec3 vLook; varying vec3 vRight; varying vec3 vOut; varying float vHigh;
      uniform sampler2D signMap; uniform sampler2D lattice; uniform vec3 ringY; uniform float time; uniform float far; uniform float cold; uniform float opened; uniform float hasCrack; uniform float halfWide;
      float sn(vec2 p) { vec2 i = floor(p), g = p - i; return texture2D(lattice, (i + g * g * (3.0 - 2.0 * g) + 0.5) / 256.0).r; }
      float sh2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
      // which sign stands here (found once), and how deep the wall is cut at a place of it, 0 to 1
      float cutS, sgF, sgY, sgH, sgX, sgW, sgK, sgId, sgRow;
      void findSign(vec2 m) {
        float f = floor(vSide + 0.5) * 13.0, b = floor(m.y / 6.6), y = m.y - b * 6.6, r = sh2(vec2(b, f)), y0, h;
        if (r < 0.4) { if (y < 2.2) { y0 = 0.0; h = 2.2; } else { h = 1.1; y0 = floor(y / h) * h; } }
        else if (r < 0.72) { if (y < 2.2) { h = 1.1; y0 = floor(y / h) * h; } else if (y < 5.5) { y0 = 2.2; h = 3.3; } else { y0 = 5.5; h = 1.1; } }
        else { h = 1.65; y0 = floor(y / h) * h; }
        float row = b * 7.0 + y0, w = h * (0.66 + 0.16 * sh2(vec2(row, f + 2.0))), off = sh2(vec2(row, f)), i = floor((m.x + 40.0) / w + off);
        // (each row walks through the sixty-four in steps of its own, so no sign stands beside itself)
        sgK = sh2(vec2(i, row + f)); sgId = mod(floor(sh2(vec2(5.0, row * 1.7 + f)) * 64.0) + i * (2.0 * floor(sh2(vec2(row + 3.0, f)) * 21.0) + 11.0), 64.0);
        sgF = f; sgY = b * 6.6 + y0; sgH = h; sgX = (i - off) * w - 40.0; sgW = w;
        sgRow = (sn(m * 5.3 + f) - 0.5) * 0.07 / h; // (how its edge wavers)
      }
      float cutAt(vec2 m, float lod) {
        float h = sgH, y = m.y - sgY;
        vec2 q = vec2((m.x - sgX) / sgW, y / h), at = (vec2(mod(sgId, 8.0), floor(sgId / 8.0)) + clamp((q - 0.5) * vec2(0.98, 1.1) + 0.5, 0.02, 0.98)) / 8.0;
        float s = textureLod(signMap, at, max(lod - log2(h), 0.0)).r + sgRow;
        // its edge is as sharp on a tall sign as on a small one: some three centimetres, or a pixel
        float soft = clamp((0.026 + exp2(lod) / 64.0) / (0.24 * h), 0.02, 0.10), cut = smoothstep(0.5 - soft, 0.5 + soft, s) * step(0.05, sgK);
        // a narrow cut lies in its own shade; a broad one only along its edges
        cutS = mix(1.0, 0.66 + 0.34 * smoothstep(0.5 + 0.34 / h, 0.5, s), smoothstep(1.2, 2.4, h));
        // rules between the rows, worn and broken
        float line = min(y, h - y);
        cut = max(cut, 0.6 * (1.0 - smoothstep(0.02, 0.055, line)));
        float edge = halfWide - 0.45 - abs(m.x);
        return cut * smoothstep(0.0, 0.25, edge);
      }
      // where the crack runs, and how wide it is to its left and right
      vec3 crackAt(float y) {
        float c = -0.69 + (sn(vec2(y * 0.17, 3.0)) - 0.5) * 2.4 * smoothstep(3.0, 14.0, y) + (sn(vec2(y * 0.75, 9.0)) - 0.5) * 0.45 * smoothstep(3.6, 7.0, y) + (sn(vec2(y * 3.1, 14.0)) - 0.5) * 0.16;
        float w = mix(0.24, 0.07, smoothstep(6.0, 72.0, y)) * (0.5 + 1.0 * sn(vec2(y * 0.6, 21.0)));
        vec2 r = w * (0.7 + 0.7 * vec2(sn(vec2(y * 4.3, 31.0)), sn(vec2(y * 4.7, 47.0))));
        return vec3(c, r);
      }
      float cutK, cutG = 0.0, keepK = 0.0, inCrack; vec3 crackCol; float crackNear;
      float stoneHash(vec2 p)`);
    put('// STONE_COLOUR', `diffuseColor.rgb = max(diffuseColor.rgb, diffuse * 0.42 * (1.0 - stoneWet)); // (where the map's darkest marks fall together it is still stone)
      inCrack = 0.0; crackNear = 0.0; crackCol = vec3(0.0); cutK = 0.0;
      float mpx = max(length(fwidth(vM)), 1e-4);
      if (vSide < 7.5) {
        float lod = log2(mpx * 64.0), worn = sn(vM * 0.17 + vSide * 7.0) * 0.55 + sn(vM * 0.55 + vSide * 3.0) * 0.3 + stoneS.g * 0.25;
        float keep = smoothstep(0.38, 0.56, worn) * smoothstep(2.0, 4.5, vHigh);
        keepK = keep;
        findSign(vM);
        cutG = cutAt(vM, lod); cutK = cutG * keep;
        // dust and shade lie in the cuts; long stains run down from the ledges
        diffuseColor.rgb *= 1.0 - 0.70 * cutK * cutS;
        diffuseColor.rgb *= 0.72 + 0.5 * sn(vec2(vM.x * 1.6 + vSide * 9.0, vM.y * 0.06)) * (0.7 + 0.6 * sn(vec2(vM.x * 5.0, vM.y * 0.11)));
        diffuseColor.rgb *= 1.0 - 0.5 * (smoothstep(0.7, 0.0, abs(vHigh - 27.7)) + smoothstep(0.7, 0.0, abs(vHigh - 54.6))) * step(halfWide, 90.0) * hasCrack;
      }
      if (hasCrack > 0.5 && vSide < 0.5 && abs(vM.x + 0.69) < 3.4) { // (it never strays further)
        vec3 C = crackAt(vM.y);
        float x = vM.x - C.x, off = x > 0.0 ? x - C.z : -x - C.y, high = smoothstep(${(MOUTH - 1.9).toFixed(2)}, ${(MOUTH - 0.9).toFixed(2)}, vM.y);
        // (lower down it is a real hollow, wide at the foot: cleft.js)
        off = mix(max(abs(vM.x - (${AT.toFixed(2)})) - 1.05 * pow(clamp(1.0 - vM.y / 7.6, 0.0, 1.0), 1.2), 0.0), off, high);
        crackNear = exp(-max(off, 0.0) / (0.16 + 0.34 * smoothstep(6.0, 1.0, vM.y))) * step(0.0, off) * mix(0.16 + 0.29 * smoothstep(3.0, 6.0, vM.y), 1.0, high);
        float a = smoothstep(mpx * 0.7, -mpx * 0.7, off);
        // (from far off it is thinner than a pixel: it keeps its light)
        a = max(a, clamp((C.y + C.z) / (mpx * 1.5), 0.0, 1.0) * smoothstep(mpx * 1.2, 0.0, abs(x))) * high;
        if (a > 0.0) {
          vec3 d = normalize(vLook); const float DEEP = 1.4;
          float sx = d.x / max(-d.z, 0.06); sx = abs(sx) < 1e-3 ? (sx < 0.0 ? -1e-3 : 1e-3) : sx;
          float wall = (sx > 0.0 ? C.z - x : -C.y - x) / sx, deep = clamp(wall, 0.0, DEEP), k = deep / DEEP;
          float up = vM.y + d.y / max(-d.z, 0.06) * deep, breathe = 0.86 + 0.14 * sin(time * 0.7) + 0.1 * (sn(vec2(up * 2.0 - time * 0.5, 4.0)) - 0.5);
          float rough = 0.55 + 0.9 * sn(vec2(up * 3.0, deep * 4.0)) * sn(vec2(up * 9.0, deep * 11.0 + 5.0));
          vec3 side = vec3(1.0, 0.52, 0.17) * (0.10 + 1.7 * k * k) * rough;
          // the light at its back is a bright mist that climbs; here and there it is weaker
          float hx = (x + sx * deep) * 1.1, mist = 0.6 * sn(vec2(hx * 2.2, up * 1.1 - time * 0.33)) + 0.4 * sn(vec2(hx * 5.0 + 9.0, up * 2.6 - time * 0.6));
          float body = 0.55 + 0.6 * sn(vec2(up * 0.23, 77.0));
          vec3 back = mix(vec3(1.0, 0.46, 0.13), vec3(1.0, 0.80, 0.48), clamp(body * (0.45 + 0.8 * mist), 0.0, 1.0)) * body * (0.7 + 0.9 * mist) * 1.75;
          crackCol = mix(side, back, step(DEEP - 0.01, deep)) * breathe * (0.9 + 0.5 * opened);
          inCrack = a;
        }
      }
      // STONE_COLOUR`);
    put('// STONE_NORMAL', `if (vSide < 7.5 && mpx < 0.35 && keepK > 0.0) {
        float e = max(mpx, 0.012), lod = log2(mpx * 64.0);
        float gx = cutAt(vM + vec2(e, 0.0), lod), gy = cutAt(vM + vec2(0.0, e), lod), g0 = cutG;
        vec2 lean = vec2(gx - g0, gy - g0) / e * 0.05 * keepK * smoothstep(0.35, 0.06, mpx);
        lean /= 1.0 + 0.5 * length(lean);
        vec3 wn = inverseTransformDirection(normal, viewMatrix);
        wn = normalize(wn + vRight * lean.x + vec3(0.0, lean.y, 0.0));
        normal = normalize((viewMatrix * vec4(wn, 0.0)).xyz);
      }
      // STONE_NORMAL`);
    put('#include <opaque_fragment>', `{
        vec3 wn = inverseTransformDirection(normal, viewMatrix), alb = diffuseColor.rgb;
        // the rings' light rakes over the carving as they pass
        for (int i = 0; i < 3; i++) {
          float dy = ringY[i] - vHigh, d2 = dy * dy + 9.0;
          outgoingLight += alb * vec3(0.42, 0.68, 1.0) * max(dot(wn, (vOut * 3.0 + vec3(0.0, dy, 0.0)) / sqrt(d2)), 0.0) * 17.0 / d2 * cold * step(vSide, 7.5);
        }
        // gold that comes out of the crack and catches its edges and the nearest signs
        outgoingLight += vec3(1.0, 0.54, 0.18) * crackNear * (mix(0.03, 0.12, smoothstep(4.0, 9.0, vM.y)) + 4.5 * alb) * (0.35 + 0.65 * max(dot(wn, vOut), 0.0)) * (0.55 + 0.3 * smoothstep(9.0, 1.5, vM.y)) * far;
        outgoingLight = mix(outgoingLight, crackCol * far, inCrack);
      }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'spire-9';
  return m;
};

/** Circles of light as ribbons: each { r, k (brightness) }; lie: in the plane of x and y. Never thinner than a pixel and a half. */
const circles = (list, view, wide, color, seg) => {
  const p = [], q = [], l = [], idx = [];
  for (const { r, k = 1, y = 0 } of list) {
    const b = p.length / 3;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2, a1 = a + 0.01;
      for (const s of [-1, 1]) p.push(Math.cos(a) * r, y, Math.sin(a) * r), q.push(Math.cos(a1) * r, y, Math.sin(a1) * r), l.push(s, k, a);
      if (i) { const v = b + i * 2; idx.push(v - 2, v - 1, v, v, v - 1, v + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('next', new THREE.Float32BufferAttribute(q, 3));
  g.setAttribute('look', new THREE.Float32BufferAttribute(l, 3));
  g.setIndex(idx);
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { view, wide: { value: wide }, color: { value: color }, time: { value: 0 }, drawScale },
    vertexShader: /* glsl */ `attribute vec3 next; attribute vec3 look; uniform vec2 view; uniform float wide; uniform float drawScale; varying float vE; varying float vH; varying float vK; varying float vA;
      void main() {
        vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0), b = projectionMatrix * modelViewMatrix * vec4(next, 1.0);
        vec2 way = normalize((b.xy / max(b.w, 0.02) - a.xy / max(a.w, 0.02)) * view + vec2(1e-5, 1e-4));
        float px = wide * projectionMatrix[1][1] * 0.5 * view.y / max(a.w, 0.05), least = 1.5 * drawScale;
        vH = clamp(px, least, 9.0 * drawScale) * 0.5; vK = look.y * clamp(px / least, 0.3, 1.0); vA = look.z;
        vE = look.x * (vH * 4.0 + 2.0);
        a.xy += vec2(-way.y, way.x) * vE * 2.0 / view * a.w;
        gl_Position = a;
      }`,
    fragmentShader: /* glsl */ `uniform vec3 color; uniform float time; varying float vE; varying float vH; varying float vK; varying float vA;
      void main() {
        float e = abs(vE), core = 1.0 - smoothstep(vH - 0.6, vH + 0.7, e), air = max(1.0 - e / (vH * 4.0 + 2.0), 0.0);
        // a quicker light runs round it
        float run = pow(0.5 + 0.5 * cos(vA - time), 40.0) + 0.6 * pow(0.5 + 0.5 * cos(vA + 2.1 - time * 0.6), 60.0);
        gl_FragColor = vec4(color * (core * (1.0 + 1.3 * run) + air * air * air * (0.14 + 0.3 * run)) * vK, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.onBeforeRender = (r) => {
    const rt = r.getRenderTarget();
    if (rt) view.value.set(rt.width, rt.height);
    else r.getDrawingBufferSize(view.value);
  };
  mesh.renderOrder = 2;
  return mesh;
};

export const buildSpire = ({ scene, pos, glowTex, stoneMaterial, normalMap, updaters, colliders, farDim = { value: 1 }, hush = { value: 1 } }) => {
  const LOW = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  const g = new THREE.Group();
  g.name = 'spire';
  g.position.copy(pos);
  g.rotation.y = Math.atan2(PLAIN.x - pos.x, PLAIN.z - pos.z); // local +z faces the plain
  const shared = { signMap: { value: signs() }, lattice: { value: latticeTexture() }, ringY: { value: new THREE.Vector3() }, time: { value: 0 }, far: farDim, cold: { value: 1 }, opened: { value: 0 } };
  const NU = LOW ? 18 : 30, wall = stoneGeometry(H, W0, W1, 3, NU, LOW ? 90 : 170), wp = wall.attributes.position.array.slice();
  // (where its front is, at a place across and up: the broken mouth stands on it)
  const faceZ = (x, y) => {
    let j = 0;
    while (wp[(j + 1) * (NU + 1) * 3 + 1] < y) j++;
    const at = (row) => { let i = row * (NU + 1); while (wp[(i + 1) * 3] < x) i++; const k = (x - wp[i * 3]) / (wp[(i + 1) * 3] - wp[i * 3]); return [wp[i * 3 + 1], wp[i * 3 + 2] * (1 - k) + wp[(i + 1) * 3 + 2] * k]; };
    const [y0, z0] = at(j), [y1, z1] = at(j + 1), k = Math.min(1, Math.max(0, (y - y0) / (y1 - y0)));
    return z0 + (z1 - z0) * k;
  };
  const body = new THREE.Mesh(split(wall, NU), carvedStone(shared, { crack: true, half: W1 / 2 + 0.3 }));
  body.name = 'the tower';
  g.add(body);

  // the way in, the light in the air before it, and a lamp
  const cleft = buildCleft({ low: LOW, faceZ, time: shared.time, dim: farDim, opened: shared.opened });
  g.add(cleft.body, cleft.breath);
  // (well out before it: what comes out of a cleft lights the water and the stones there, hardly the wall it comes from)
  const gold = new THREE.PointLight(0xffb060, 12, 60, 1.7);
  gold.position.set(-W0 * 0.06, 1.0, W0 / 2 + 3.3);
  g.add(gold);

  // rings of blue light around it: three pairs, each riding slowly up and down at its own pace, passing the others
  const view = { value: new THREE.Vector2(1440, 900) }, blueCol = new THREE.Color();
  const RING_COL = hdr(0.45, 0.72, 1, 2.0), RAD = W0 * 0.75 + 5.5;
  const rings = [];
  for (let i = 0; i < 3; i++) {
    const pair = circles([{ r: RAD }, { r: RAD * 0.93, k: 0.7, y: -0.6 }, { r: RAD * 1.045, k: 0.22, y: 0.35 }], view, 0.1, blueCol, LOW ? 96 : 180);
    pair.userData = { phase: i * 1.9, speed: (i % 2 ? -1 : 1) * 0.5, y0: 20 + i * 11, travel: 13 + i * 3, pace: 0.21 - i * 0.045, noShadow: true };
    g.add(pair);
    rings.push(pair);
  }
  // the great ring behind it: a fine line, a finer one within it, a graduated scale that turns, and nine points of
  // light evenly set (the circle of the enneagram)
  const RI = 33, RO = 47;
  const great = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { bright: { value: 1 }, time: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vP; void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `varying vec2 vP; uniform float bright; uniform float time;
      // a line w wide, that keeps its light when it is thinner than a pixel
      float line(float d, float w, float px) { float q = max(w, px * 0.75); return (1.0 - smoothstep(q - px * 0.6, q + px * 0.6, abs(d))) * w / q; }
      void main() {
        float r = length(vP), px = max(length(fwidth(vP)), 1e-4), a = atan(vP.x, vP.y);
        float s = 0.0, turn = a + time * 0.012;
        s += line(r - 40.0, 0.13, px) * 2.6;
        s += line(r - 38.55, 0.035, px) * 1.5 + line(r - 41.5, 0.025, px) * 0.8;
        // the scale: 180 strokes, every tenth a longer one
        float k = turn / 6.2831853 * 180.0, n = floor(k + 0.5), d = (k - n) / 180.0 * 6.2831853 * r, long10 = step(abs(mod(n + 0.5, 10.0) - 0.5), 0.1);
        float len = mix(38.95, 38.72, long10), end = mix(39.35, 39.7, long10);
        s += line(d, 0.03, px) * smoothstep(len - px, len + px, r) * smoothstep(end + px, end - px, r) * 1.6 * smoothstep(0.9, 0.25, px);
        // nine points
        float t9 = (a / 6.2831853) * 9.0, da = (t9 - floor(t9 + 0.5)) / 9.0 * 6.2831853 * 40.0, node = length(vec2(da, r - 40.0));
        s += exp(-node * node / 0.10) * 3.2 + 0.26 * exp(-node * 1.1);
        // its light in the air: strongest at the line, and truly nothing before the sheet ends
        float off = abs(r - 40.0), room = smoothstep(7.0, 1.0, off);
        s += (0.17 * exp(-off * 1.15) + 0.035 * exp(-off * 0.35)) * room * room;
        // it is brighter where it nears the ground's mist, and a slow light travels in it
        s *= 0.75 + 0.25 * cos(a * 2.0 + 0.6) + 0.35 * pow(0.5 + 0.5 * cos(a - time * 0.16), 12.0);
        gl_FragColor = vec4(vec3(0.72, 0.87, 1.0) * s * bright, 1.0);
      }`,
  });
  const halo = new THREE.Mesh(new THREE.RingGeometry(RI, RO, LOW ? 96 : 180, 1), great);
  halo.position.set(0, H * 0.66, -14);
  halo.name = 'the great ring';
  g.add(halo);

  // two lesser stones beside it, and a low dais
  const plain = stoneMaterial(normalMap, 0x6a625a, 3, { scale: 0.45, bump: 0.05 });
  for (const [x, z, h, w, s] of [[-30, 2, 28, 4.2, 11], [31, -4, 22, 3.8, 17]]) {
    const m = new THREE.Mesh(stoneGeometry(h, w, w * 0.82, s, 10, 44), carvedStone(shared, { crack: false, half: w * 0.41 }));
    m.position.set(x, -0.6, z);
    m.rotation.y = s * 0.3;
    g.add(m);
    const wp = new THREE.Vector3(x, 0, z).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(pos);
    colliders.push({ x: wp.x, z: wp.z, r: w * 0.75 });
  }
  const r = rng(91);
  const slabs = [];
  const slab = (x, z, sx, sz, y = 0.08, rot = 0) => {
    const m = new THREE.Mesh(flagstone(sx, sz, r), plain);
    m.position.set(x, y - 0.2, z);
    m.rotation.set((r() - 0.5) * 0.04, rot, (r() - 0.5) * 0.04);
    slabs.push(m);
  };
  // the dais: broken flagstones around the foot
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, d = 6 + r() * 11;
    slab(Math.sin(a) * d, Math.cos(a) * d, 2.5 + r() * 3, 2 + r() * 3, 0.18 + r() * 0.1, r());
  }
  // stepping stones toward the plain
  for (let i = 0; i < 16; i++) {
    const z = 16 + i * 3.1;
    slab((r() - 0.5) * 1.6 + Math.sin(i * 0.5) * 1.5, z, 2.6 + r() * 1.4, 1.8 + r() * 0.7, 0.12, (r() - 0.5) * 0.4);
  }
  // (the forty-two flagstones as one mesh)
  const flags = mergeMeshes(slabs);
  flags.name = 'flagstones';
  g.add(flags);

  const blue = new THREE.PointLight(0x7aa6ff, 160, 120, 1.6);
  blue.position.set(0, 26, 14);
  g.add(blue);
  scene.add(g);
  colliders.push({ x: pos.x, z: pos.z, r: W0 * 0.72 });
  let spireOpen = 0, spireOpenTarget = 0;
  updaters.push((t, dt = 0.016) => {
    spireOpen += (spireOpenTarget - spireOpen) * (1 - Math.exp(-dt));
    shared.time.value = great.uniforms.time.value = t;
    shared.opened.value = spireOpen;
    rings.forEach((p, i) => {
      const u = p.userData;
      p.rotation.set(Math.sin(t * 0.3 + u.phase) * 0.025, 0, Math.cos(t * 0.27 + u.phase) * 0.025);
      p.position.y = u.y0 + u.travel * Math.sin(t * u.pace + u.phase * 1.7);
      p.material.uniforms.time.value = t * u.speed;
      shared.ringY.value.setComponent(i, p.position.y);
    });
    // the blue light rides with the middle pair, so the carving is lit as the rings pass
    blue.position.y = rings[1].position.y;
    const b = 0.85 + 0.15 * Math.sin(t * 0.7);
    gold.intensity = 12 * b * (1 + spireOpen);
    // (these are not touched by the fog, so where the air is thick, in the forest, they are dimmed by hand)
    // (and in the ending its cold lights are hushed: `hush`. The gold at its foot stays.)
    const cold = farDim.value * hush.value;
    shared.cold.value = cold;
    great.uniforms.bright.value = cold * (1 + 0.12 * Math.sin(t * 0.25));
    blueCol.copy(RING_COL).multiplyScalar(cold);
    halo.visible = cold > 0.004;
    blue.intensity = 160 * hush.value;
  });
  // the way in: the crack of light at the stone's foot
  const facing = new THREE.Vector3(Math.sin(g.rotation.y), 0, Math.cos(g.rotation.y));
  const doorPos = new THREE.Vector3(-W0 * 0.06, 0, W0 / 2 + 1.5).applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(pos);
  return { top: H, open: () => (spireOpenTarget = 1), doorPos, facing };
};

/** A worn slab: its edges broken, its top a little hollow. */
const flagstone = (sx, sz, r) => {
  const g = new THREE.BoxGeometry(sx, 0.45, sz, 8, 1, 8), p = g.attributes.position, s = r() * 50;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / sx, z = p.getZ(i) / sz, up = p.getY(i) > 0, e = Math.max(Math.abs(x), Math.abs(z)) * 2;
    const n = fbm(x * 3 + s, z * 3 + s, 3) - 0.5, k = 1 - (up ? 0.05 : 0) * step(0.85, 1, e) + (e > 0.95 ? n * 0.22 : 0);
    p.setXYZ(i, x * sx * k, p.getY(i) + (up ? n * 0.09 - 0.07 * step(0.75, 1, e) : 0), z * sz * k);
  }
  g.computeVertexNormals();
  return g;
};
