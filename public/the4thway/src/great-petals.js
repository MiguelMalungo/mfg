import * as THREE from 'three';
import { rng, tileFbm, smoothstep } from './textures.js';

/*
 * The petals of the great flower at the end of the avenue. (The lake's flower and the small lamps on the water are
 * made in petal.js.) A petal here is twenty-odd metres tall and is met from two hundred metres and from six, so
 *  - every petal is a body of its own: its folds, its torn edge, the way its tip hangs, the turn that lays one
 *    edge over its neighbour and the other under it;
 *  - what light can reach it is worked out once, as the world is made, by looking at all the others: how much
 *    of the open night it sees, how much of the heart, how much of the moon (`lit`; for the doors shut and for
 *    the doors open, and the shader goes from one to the other);
 *  - its skin is one picture made in code (`petalMap`): veins, the slope of the relief, stains.
 * Outside a petal is dark slate. The heart's light is seen on the faces that look at it, in the slits between
 * the petals, and through flesh where it is thin and nothing stands before it.
 *
 * A petal's own places: vPet.x from edge to edge (-1..1), vPet.y from foot to tip (0..1), vPet.z which face
 * (1 the back, -1 the one toward the heart).
 */

const NU = 20, NV = 36; // the body's grid, each face
const CU = 2, CV = 3; // light is worked out at every second point across and every third along it

const pow = (x, k) => Math.pow(Math.max(0, x), k);
/** Half the width of a petal of length 1, foot to tip: as petal.js has it, but drawn in at the foot. */
const half = (t) => 0.4 * (0.24 + 0.09 * smoothstep(0, 0.2, t) + 0.67 * pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.72)) * pow(1 - t, 0.42);

/* ───────────────────────── one petal ───────────────────────── */

/**
 * A petal's body, in metres, standing on its foot; +z is away from the heart.
 * p: { s (length), wide, curl, twist, tilt }. Returns { pos, nor, along, pet, zc, wc } as flat arrays.
 */
const body = (p, r) => {
  const { s, wide = 1, curl, twist, tilt } = p;
  const q = () => r() * 2 - 1;
  // what makes it this one: all of it small beside its size
  const ph = Array.from({ length: 8 }, () => r() * Math.PI * 2);
  const fold = 0.011 + 0.007 * r(), wave = (0.01 + 0.012 * r()) * (curl > 0.35 ? 0.6 : 1), tip = 0.05 * q() + 0.015, side = 0.035 * q(), roll = 0.008 + 0.014 * r();
  const nicks = Array.from({ length: 2 }, () => ({ e: r() < 0.5 ? -1 : 1, t: 0.35 + 0.55 * r(), w: 0.016 + 0.016 * r(), d: 0.015 + 0.05 * r() * r() }));
  const dents = Array.from({ length: 3 }, () => ({ u: q() * 0.7, t: 0.25 + 0.6 * r(), w: 0.1 + 0.16 * r(), d: q() * 0.013 }));
  const n = (NU + 1) * (NV + 1);
  const mid = new Float32Array(n * 3), thick = new Float32Array(n), pos = new Float32Array(n * 6), nor = new Float32Array(n * 6), along = new Float32Array(n * 3), pet = new Float32Array(n * 6);
  for (let j = 0; j <= NV; j++) {
    const t = 1 - Math.pow(1 - j / NV, 1.22);
    const w = half(t) * s * wide, zc = s * (0.1 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + Math.pow(t, 2.6) * curl + tip * smoothstep(0.66, 1, t) ** 2);
    const psi = twist * (0.75 + 0.5 * t), cs = Math.cos(psi), sn = Math.sin(psi);
    const sink = j < 4 ? 2.1 * (1 - j / 4) ** 2 : 0; // (its foot bends down and goes into the stone)
    const upper = Math.min(1, Math.max(0, (t - 0.18) / 0.4)) * (1 - t * 0.5);
    for (let i = 0; i <= NU; i++) {
      const u = Math.sin(((i / NU) * 2 - 1) * Math.PI * 0.5), k = j * (NU + 1) + i, a = Math.abs(u), e = u < 0 ? -1 : 1;
      // its edge: never the same line twice, bitten here and there
      let edge = 1 + 0.045 * Math.sin(t * 7 + ph[e < 0 ? 0 : 1]) + 0.011 * Math.sin(t * 17 + ph[e < 0 ? 2 : 3]);
      for (const m of nicks) if (m.e === e) edge -= m.d * Math.exp(-(((t - m.t) / m.w) ** 2)) * smoothstep(0.55, 1, a);
      const X = u * w * edge;
      let z = (-X * X * 1.7 * (1.12 - 0.4 * t)) / s; // a shallow boat, opening toward the tip
      // long folds from foot to tip, one deep one down the middle
      const lie = smoothstep(0.02, 0.3, t) * (1 - 0.55 * smoothstep(0.75, 1, t));
      z += s * fold * lie * (0.6 * Math.cos(u * 7.6 + ph[4] + 0.7 * Math.sin(t * 3.1)) + 0.45 * Math.cos(u * 14.5 + ph[5] + 0.9 * Math.sin(t * 2.3 + 1)));
      z -= s * 0.016 * Math.exp(-u * u * 40) * (1 - t * 0.6);
      z += s * a * a * a * upper * wave * (Math.sin(t * 9 + ph[e < 0 ? 6 : 7]) + 0.2 * Math.sin(t * 17 + ph[e < 0 ? 1 : 2]));
      z += s * roll * smoothstep(0.78, 1, a) ** 2 * smoothstep(0.12, 0.45, t); // the lip turns outward
      for (const m of dents) z += s * m.d * Math.exp(-((u - m.u) ** 2 + ((t - m.t) * 2) ** 2) / (m.w * m.w));
      mid[k * 3] = X * cs - z * sn + s * side * Math.pow(t, 2.4);
      mid[k * 3 + 1] = t * s - sink * Math.cos(tilt);
      mid[k * 3 + 2] = zc + X * sn + z * cs + sink * Math.sin(tilt);
      // half its flesh: more than a metre at the foot, a hand's length at the lip, round at the edge
      thick[k] = s * (0.0085 + 0.026 * Math.pow(1 - t, 1.4)) * Math.sqrt(Math.max(0, 1 - Math.pow(a, 6))) * (1 - 0.55 * smoothstep(0.9, 1, t));
      for (const f of [0, 1]) pet.set([u, t, f ? -1 : 1], (f * n + k) * 3);
    }
  }
  // the surface's own directions at every point
  const at = (i, j, c) => mid[(Math.min(NV, Math.max(0, j)) * (NU + 1) + Math.min(NU, Math.max(0, i))) * 3 + c];
  const N = new Float32Array(n * 3);
  for (let j = 0; j <= NV; j++)
    for (let i = 0; i <= NU; i++) {
      const k = (j * (NU + 1) + i) * 3, J = Math.min(j, NV - 1); // (the tip is a point: its row takes the one before)
      const ax = at(i + 1, J, 0) - at(i - 1, J, 0), ay = at(i + 1, J, 1) - at(i - 1, J, 1), az = at(i + 1, J, 2) - at(i - 1, J, 2);
      const bx = at(i, J + 1, 0) - at(i, J - 1, 0), by = at(i, J + 1, 1) - at(i, J - 1, 1), bz = at(i, J + 1, 2) - at(i, J - 1, 2);
      let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
      const l = Math.hypot(nx, ny, nz) || 1, lb = Math.hypot(bx, by, bz) || 1, la = Math.hypot(ax, ay, az) || 1;
      N.set([nx / l, ny / l, nz / l], k);
      along.set([bx / lb, by / lb, bz / lb], k);
      // (toward the edge the two faces turn to meet each other: the lip is round, and shows its thickness)
      const u = pet[k], o = Math.pow(Math.abs(u), 14) * Math.sign(u) * 1.6;
      for (const f of [0, 1]) {
        const sg = f ? -1 : 1, K = f * n * 3 + k, th = thick[k / 3];
        let mx = (nx / l) * sg + (ax / la) * o, my = (ny / l) * sg + (ay / la) * o, mz = (nz / l) * sg + (az / la) * o;
        const m = Math.hypot(mx, my, mz) || 1;
        nor.set([mx / m, my / m, mz / m], K);
        pos.set([mid[k] + (nx / l) * sg * th, mid[k + 1] + (ny / l) * sg * th, mid[k + 2] + (nz / l) * sg * th], K);
      }
    }
  return { mid, N, pos, nor, along, pet, n };
};

/** The triangles of one petal: its back, then its face. step 2: a quarter of them, for one far away. */
const faces = (base, step = 1) => {
  const idx = [], n = (NU + 1) * (NV + 1);
  for (const f of [0, 1])
    for (let j = 0; j < NV; j += step)
      for (let i = 0; i < NU; i += step) {
        const a = base + f * n + j * (NU + 1) + i, b = a + step, c = a + step * (NU + 1), d = c + step;
        if (!f) idx.push(a, b, c, c, b, d);
        else idx.push(a, c, b, c, d, b);
      }
  return idx;
};

/* ───────────────────────── what light can reach it ───────────────────────── */

const MOON = new THREE.Vector3(0, 400, -900).normalize();
const SKY = [];
for (const [el, n, off] of [[0.1, 6, 0.3], [0.75, 4, 0.8], [1.45, 1, 0]])
  for (let i = 0; i < n; i++) {
    const a = off + (i / n) * Math.PI * 2;
    SKY.push(new THREE.Vector3(Math.sin(a) * Math.cos(el), Math.sin(el), Math.cos(a) * Math.cos(el)));
  }

/** The petals seen from far off along `d`: what stands nearest, on a grid of half a metre. */
const DM = 128, REACH = 36, SPREAD = [0, 0, 1.4, 0.6, -0.6, 1.4, -1.4, -0.6, 0.6, -1.4];
const depthFrom = (d, P, quads) => {
  const up = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
  const X = new THREE.Vector3().crossVectors(up, d).normalize(), Y = new THREE.Vector3().crossVectors(d, X);
  const k = DM / (2 * REACH), o = DM / 2, map = new Float32Array(DM * DM).fill(-1e9), n = P.length / 3, V = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1] - 14, z = P[i * 3 + 2];
    V[i * 3] = (x * X.x + y * X.y + z * X.z) * k + o;
    V[i * 3 + 1] = (x * Y.x + y * Y.y + z * Y.z) * k + o;
    V[i * 3 + 2] = x * d.x + y * d.y + z * d.z; // (nearer the light: greater)
  }
  for (let q = 0; q < quads.length; q += 3) {
    const a = quads[q] * 3, b = quads[q + 1] * 3, c = quads[q + 2] * 3;
    const ax = V[a], ay = V[a + 1], bx = V[b], by = V[b + 1], cx = V[c], cy = V[c + 1];
    const den = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (Math.abs(den) < 1e-6) continue;
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx, cx))), x1 = Math.min(DM - 1, Math.ceil(Math.max(ax, bx, cx)));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by, cy))), y1 = Math.min(DM - 1, Math.ceil(Math.max(ay, by, cy)));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - ax, py = y + 0.5 - ay;
        const v = (px * (cy - ay) - (cx - ax) * py) / den, w = ((bx - ax) * py - px * (by - ay)) / den;
        if (v < -0.05 || w < -0.05 || v + w > 1.05) continue;
        const z = V[a + 2] + v * (V[b + 2] - V[a + 2]) + w * (V[c + 2] - V[a + 2]), i = y * DM + x;
        if (z > map[i]) map[i] = z;
      }
  }
  /** How much of `d` a point sees (0..1); near: closer than this in front of it is itself. */
  return (x, y, z, near) => {
    y -= 14;
    const gx = (x * X.x + y * X.y + z * X.z) * k + o - 0.5, gy = (x * Y.x + y * Y.y + z * Y.z) * k + o - 0.5, h = x * d.x + y * d.y + z * d.z + near;
    let seen = 0;
    for (let i = 0; i < 5; i++) {
      const cx = Math.round(gx + SPREAD[i * 2]), cy = Math.round(gy + SPREAD[i * 2 + 1]);
      if (cx < 0 || cy < 0 || cx >= DM || cy >= DM || map[cy * DM + cx] < h) seen++;
    }
    return seen / 5;
  };
};

/**
 * How much of the heart's light a point of petal p gets past the others, which stand as `where` says: asked for one
 * point at a time. heart: its places, seen from the flower's middle.
 */
const pastPetals = (bodies, where, heart) => {
  const back = where.map((M) => M.clone().invert().elements), T = 40, np = bodies.length;
  const local = (e, x, y, z, o) => ((o[0] = e[0] * x + e[4] * y + e[8] * z + e[12]), (o[1] = e[1] * x + e[5] * y + e[9] * z + e[13]), (o[2] = e[2] * x + e[6] * y + e[10] * z + e[14]), o);
  const H = heart.map((h) => back.map((e) => local(e, h.x, h.y, h.z, [0, 0, 0]))), out = where.map((M) => [M.elements[12], M.elements[14]]);
  // each one's middle line and the width of it, by height
  const line = bodies.map((b) => {
    const z = new Float32Array(T + 1), x = new Float32Array(T + 1), w = new Float32Array(T + 1), bow = new Float32Array(T + 1), row = NU + 1;
    for (let i = 0, j = 0; i <= T; i++) {
      while (j < NV - 1 && b.pet[(j + 1) * row * 3 + 1] < i / T) j++;
      const a = (j * row + NU / 2) * 3, l = j * row * 3, r = (j * row + NU) * 3;
      z[i] = b.mid[a + 2];
      x[i] = b.mid[a];
      w[i] = Math.max(0.05, (b.mid[r] - b.mid[l]) / 2);
      bow[i] = ((b.mid[l + 2] + b.mid[r + 2]) / 2 - z[i]) / (w[i] * w[i]);
    }
    return { z, x, w, bow, s: b.s };
  });
  const V = [0, 0, 0];
  return (p, x, y, z, soft) => {
    let sum = 0;
    for (let h = 0; h < heart.length; h++) {
      let k = 1;
      for (let o = 0; o < np && k > 0.02; o++) {
        if (o === p || x * out[o][0] + z * out[o][1] < 0) continue; // (across the flower)
        const A = H[h][o], L = line[o];
        local(back[o], x, y, z, V);
        if (V[2] < A[2]) continue; // (on the heart's side of that petal)
        // where the line from the heart passes through it, and how far inside its edge
        let was = 0;
        for (let e = 0; e <= 8; e++) {
          const q = (e / 8) * 0.94, Y = (A[1] + (V[1] - A[1]) * q) / L.s, X = A[0] + (V[0] - A[0]) * q, Z = A[2] + (V[2] - A[2]) * q;
          const n = Math.min(T, Math.max(0, Math.round(Y * T))), dx = X - L.x[n], now = Z - (L.z[n] + L.bow[n] * Math.min(dx * dx, L.w[n] * L.w[n]));
          if (e && was < 0 && now >= 0) {
            if (Y > -0.02 && Y < 1.05) k *= 1 - 0.68 * smoothstep(-soft, soft, L.w[n] - Math.abs(dx)) * (1 - smoothstep(0.7, 1.05, Y));
            break;
          }
          was = now;
        }
      }
      sum += k / heart.length;
    }
    return sum;
  };
};

/**
 * For all petals standing as `where` says (a matrix each): at the light's own points, on both faces, how much of the
 * night they see, of the heart and of the moon.
 */
const lightOn = (bodies, where, past) => {
  const cu = NU / CU + 1, cv = NV / CV + 1, nc = cu * cv, np = bodies.length;
  const P = new Float32Array(np * nc * 3), Q = new Float32Array(np * nc * 3), quads = [];
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  bodies.forEach((b, p) => {
    nm.setFromMatrix4(where[p]);
    for (let j = 0; j < cv; j++)
      for (let i = 0; i < cu; i++) {
        const k = (j * CV * (NU + 1) + i * CU) * 3, c = (p * nc + j * cu + i) * 3, a = p * nc + j * cu + i;
        v.fromArray(b.mid, k).applyMatrix4(where[p]).toArray(P, c);
        v.fromArray(b.N, k).applyMatrix3(nm).toArray(Q, c);
        // (half as fine again is enough to cast a soft shadow)
        if (i % 2 === 0 && j % 2 === 0 && i + 2 < cu && j + 2 < cv) quads.push(a, a + 2, a + 2 * cu, a + 2 * cu, a + 2, a + 2 * cu + 2);
      }
  });
  const sky = SKY.map((d) => depthFrom(d, P, quads)), moon = depthFrom(MOON, P, quads);
  const out = new Uint8Array(np * nc * 4); // the night on its back, the night on its face, the heart, the moon
  for (let p = 0; p < np; p++)
    for (let c = 0; c < nc; c++) {
      const i = p * nc + c, x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], nx = Q[i * 3], ny = Q[i * 3 + 1], nz = Q[i * 3 + 2];
      for (let g = 1; g >= -1; g -= 2) {
        let a = 0, sum = 1e-3;
        for (let k = 0; k < SKY.length; k++) {
          const c1 = g * (nx * SKY[k].x + ny * SKY[k].y + nz * SKY[k].z);
          if (c1 <= 0.02) continue;
          sum += c1;
          a += c1 * sky[k](x + nx * g * 0.9, y + ny * g * 0.9, z + nz * g * 0.9, 0.8);
        }
        out[i * 4 + (g > 0 ? 0 : 1)] = (255 * a) / sum;
      }
      out[i * 4 + 2] = 255 * past(p, x, y, z, 1);
      out[i * 4 + 3] = 255 * moon(x, y, z, 1.6);
    }
  return { out, nc, cu, cv };
};

/**
 * The two petals the walker sees the light through, with the doors shut: where one lies over the other its edge is seen
 * through the flesh, so for them the heart's light is worked out finely. One picture, the first below the second.
 */
const SW = 64, SH = 96;
const seenThrough = (bodies, where, past, two) => {
  const data = new Uint8Array(SW * SH * 2).fill(255), v = new THREE.Vector3(), row = NU + 1;
  two.forEach((p, m) => {
    const b = bodies[p];
    for (let y = 0; y < SH; y++) {
      const t = y / (SH - 1);
      let j = 0;
      while (j < NV - 1 && b.pet[(j + 1) * row * 3 + 1] < t) j++;
      const t0 = b.pet[j * row * 3 + 1], fy = (t - t0) / (b.pet[(j + 1) * row * 3 + 1] - t0);
      for (let x = 0; x < SW; x++) {
        const X = ((Math.asin((x / (SW - 1)) * 2 - 1) / Math.PI) + 0.5) * NU, i = Math.min(NU - 1, Math.floor(X)), fx = X - i, k = (j * row + i) * 3;
        const at = (c) => (b.mid[k + c] * (1 - fx) + b.mid[k + 3 + c] * fx) * (1 - fy) + (b.mid[k + row * 3 + c] * (1 - fx) + b.mid[k + row * 3 + 3 + c] * fx) * fy;
        v.set(at(0), at(1), at(2)).applyMatrix4(where[p]);
        data[(m * SH + y) * SW + x] = 255 * past(p, v.x, v.y, v.z, 0.28);
      }
    }
  });
  const map = new THREE.DataTexture(data, SW, SH * 2, THREE.RedFormat);
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.unpackAlignment = 1;
  map.needsUpdate = true;
  return map;
};

/* ───────────────────────── its skin ───────────────────────── */

let skin = null;
/**
 * Edge to edge across, foot to tip up. r: veins; g, b: the slope of the relief across and along it; a: stains
 * (0.5 is the petal's own colour).
 */
const petalMap = () => {
  if (skin) return skin;
  const W = 512, H = 1024, N = W * H, r = rng(6021);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = '#000';
  g.fillRect(0, 0, W, H);
  g.lineCap = 'round';
  g.globalCompositeOperation = 'lighten';
  const X = (u) => (0.5 + 0.5 * u) * W, Y = (t) => t * H;
  /** One vein from t0 to t1 along u(t), thinning as it goes. */
  const vein = (u, t0, t1, w0, w1, a) => {
    const n = Math.max(3, Math.round((t1 - t0) * 34));
    for (let i = 0; i < n; i++) {
      const ta = t0 + ((t1 - t0) * i) / n, tb = t0 + ((t1 - t0) * (i + 1)) / n, k = i / n;
      const v = Math.round(255 * a * (1 - 0.55 * k));
      g.strokeStyle = `rgb(${v},${v},${v})`;
      g.lineWidth = w0 + (w1 - w0) * k;
      g.beginPath();
      g.moveTo(X(u(ta)), Y(ta));
      g.lineTo(X(u(tb)), Y(tb));
      g.stroke();
    }
  };
  // a fan of them from the foot; each sends others off between itself and the next, and those fork once more
  const COUNT = 15;
  for (let k = -COUNT; k <= COUNT; k++) {
    const u0 = (k + (k ? (r() - 0.5) * 0.7 : 0)) / (COUNT + 0.7), a = r() * 6.28, b = 0.004 + 0.008 * r();
    const main = (t) => u0 * (1 + 0.05 * Math.sin(t * 5 + a)) + 0.012 * Math.sin(t * 7 + a * 2) + b * Math.sin(t * 17 + a);
    const end = 1 - 0.32 * Math.pow(Math.abs(u0), 3) - 0.05 * r(), strong = k ? 0.3 + 0.5 * r() * r() + 0.1 * r() : 0.9;
    vein(main, 0, end, k ? 2.2 + 1.5 * r() : 5, 0.9, strong);
    for (let m = 0; m < 5; m++) {
      const t0 = 0.06 + 0.16 * m + 0.1 * r(), way = (r() < 0.5 ? -1 : 1) * (0.34 + 0.3 * r()) / COUNT, t1 = Math.min(0.99, t0 + 0.24 + 0.4 * r()), f = r() * 6.28;
      const off = (t) => main(t) + way * (1 - Math.exp(-(t - t0) * 13)) + 0.004 * Math.sin(t * 31 + f);
      vein(off, t0, t1, 1.6, 0.8, 0.22 + 0.24 * r());
      if (r() < 0.75) {
        const t2 = t0 + (t1 - t0) * (0.25 + 0.4 * r()), w2 = -way * (0.35 + 0.25 * r());
        vein((t) => off(t) + w2 * (1 - Math.exp(-(t - t2) * 16)), t2, Math.min(0.99, t2 + 0.14 + 0.24 * r()), 1.2, 0.8, 0.16 + 0.16 * r());
      }
    }
  }
  // and the fine net that ties them together
  g.lineWidth = 1;
  for (let i = 0; i < 1500; i++) {
    const u = (r() * 2 - 1) * 0.97, t = 0.05 + 0.92 * r(), v = Math.round(255 * (0.08 + 0.13 * r()));
    g.strokeStyle = `rgb(${v},${v},${v})`;
    g.beginPath();
    g.moveTo(X(u), Y(t));
    g.quadraticCurveTo(X(u) + 4 + r() * 5, Y(t) + 4 + r() * 6, X(u) + (r() < 0.5 ? -1 : 1) * (8 + r() * 13), Y(t) + 14 + r() * 22);
    g.stroke();
  }
  const img = g.getImageData(0, 0, W, H).data, V = new Float32Array(N);
  for (let i = 0; i < N; i++) V[i] = img[i * 4] / 255;
  const blur = (src, R) => {
    const a = new Float32Array(N), b = new Float32Array(N), k = 1 / (2 * R + 1);
    for (let y = 0; y < H; y++) {
      const o = y * W;
      let sum = 0;
      for (let x = -R; x <= R; x++) sum += src[o + Math.min(W - 1, Math.max(0, x))];
      for (let x = 0; x < W; x++) {
        a[o + x] = sum * k;
        sum += src[o + Math.min(W - 1, x + R + 1)] - src[o + Math.max(0, x - R)];
      }
    }
    for (let x = 0; x < W; x++) {
      let sum = 0;
      for (let y = -R; y <= R; y++) sum += a[Math.min(H - 1, Math.max(0, y)) * W + x];
      for (let y = 0; y < H; y++) {
        b[y * W + x] = sum * k;
        sum += a[Math.min(H - 1, y + R + 1) * W + x] - a[Math.max(0, y - R) * W + x];
      }
    }
    return b;
  };
  const soft = blur(V, 1), wide = blur(blur(V, 5), 6);
  // the skin between them: cloudy, streaked from foot to tip, bruised in patches
  const cloud = tileFbm(4, 5, 311), streak = tileFbm(24, 3, 97), grain = tileFbm(48, 3, 17);
  const tone = new Float32Array(N), height = new Float32Array(N);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x, u = x / W, t = y / H, C = cloud(u * 0.75, t) - 0.5, S = streak(u, t * 0.0833) - 0.5, G = grain(u, t * 2) - 0.5;
      const bruise = smoothstep(0.1, 0.19, cloud(t * 0.9 + 0.31, u * 0.7 + 0.13) - 0.5 + 0.35 * G);
      tone[i] = 0.52 + 0.7 * C + 0.42 * S + 0.22 * G - 0.17 * bruise;
      height[i] = 1.05 * soft[i] - 0.55 * wide[i] + 0.2 * G + 0.5 * C;
    }
  const data = new Uint8Array(N * 4), byte = (v) => Math.max(0, Math.min(255, Math.round(v)));
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x, xl = Math.max(0, x - 1), xr = Math.min(W - 1, x + 1), yl = Math.max(0, y - 1), yr = Math.min(H - 1, y + 1);
      data[i * 4] = byte(255 * Math.min(1, soft[i] * 1.15));
      data[i * 4 + 1] = byte(128 + 127 * ((height[y * W + xr] - height[y * W + xl]) / 0.5));
      data[i * 4 + 2] = byte(128 + 127 * ((height[yr * W + x] - height[yl * W + x]) / 0.25));
      data[i * 4 + 3] = byte(255 * tone[i]);
    }
  skin = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  skin.wrapS = skin.wrapT = THREE.MirroredRepeatWrapping;
  skin.magFilter = THREE.LinearFilter;
  skin.minFilter = THREE.LinearMipmapLinearFilter;
  skin.generateMipmaps = true;
  skin.anisotropy = 8;
  skin.needsUpdate = true;
  return skin;
};

/* ───────────────────────── how it is lit ───────────────────────── */

/**
 * U: pHeart (vec3, world), pAge (seconds since the heart beat), pBeat, pPower (its steady light), pLit (the ending),
 * pDoor (0 shut, 1 open), pMoon (its colour, as strong as it falls here), pSize (how much larger than itself it stands:
 * its light goes as far through it as through the flower of its own size).
 */
const skinMaterial = (U, shade) => {
  const m = new THREE.MeshLambertMaterial({ color: 0xffffff }); // (its gleam is worked out below: of the moon alone)
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U, { petMap: { value: petalMap() }, petShade: { value: shade } });
    const put = (k, from, to) => {
      if (!sh[k].includes(from)) throw new Error('great petals: not in the shader: ' + from);
      sh[k] = sh[k].replace(from, to);
    };
    const VARY = 'varying vec3 vPet; varying vec4 vLit; varying vec3 vAlong; varying vec3 vPW; varying vec3 vOwn; varying vec2 vHeart;';
    put('vertexShader', '#include <common>', `#include <common>
      attribute vec3 pet; attribute vec3 along; attribute vec3 own; attribute vec4 litA; attribute vec4 litB;
      uniform vec3 pHeart; uniform float pAge; uniform float pBeat; uniform float pPower; uniform float pDoor; uniform float pSize; ${VARY}`);
    put('vertexShader', '#include <project_vertex>', `#include <project_vertex>
      vPet = pet; vOwn = own; vLit = mix(litA, litB, pDoor); vAlong = normalMatrix * along;
      vPW = cameraPosition + transpose(mat3(viewMatrix)) * mvPosition.xyz;
      {
        // the beat runs out through the flower: the near petals and the feet of the far ones first
        float d = distance(vPW, pHeart) / pSize, age = pAge - d * 0.016; age += age < 0.0 ? 1.15 : 0.0;
        vHeart.x = pPower + pBeat * (exp(-age * 4.5) * smoothstep(0.0, 0.17, age) * 1.4 + 0.35 * exp(-abs(age - 0.31) * 18.0));
        // (across the plain, through two hundred metres of mist: a dark shape, and its light a lamp's)
        vHeart.y = smoothstep(75.0, 170.0, -mvPosition.z);
      }`);
    put('fragmentShader', '#include <common>', `#include <common>
      ${VARY}
      uniform sampler2D petMap; uniform sampler2D petShade; uniform vec3 pHeart; uniform float pLit; uniform float pDoor; uniform vec3 pMoon; uniform float pSize;
      const vec3 TO_MOON = vec3(${MOON.toArray().map((x) => x.toFixed(5)).join(', ')});
      vec4 petM; float petFlesh, petStain, petLip;`);
    put('fragmentShader', '#include <color_fragment>', `#include <color_fragment>
      {
        float u = vPet.x, t = clamp(vPet.y, 0.0, 1.0), a = abs(u), inside = step(vPet.z, 0.0);
        petM = texture2D(petMap, vec2(0.5 + 0.5 * u * vOwn.y, t * 0.985 + 0.005));
        petStain = texture2D(petMap, vec2(t * 0.47 + vOwn.x * 3.1, u * 0.13 + vOwn.x * 7.0)).a;
        petLip = smoothstep(0.86, 1.0, a) * smoothstep(0.03, 0.2, t) + smoothstep(0.93, 1.0, t);
        // its flesh: a trunk at the foot, a leaf at the edge and the tip
        petFlesh = mix(1.0, 0.3, smoothstep(0.0, 0.6, t)) * (1.0 - 0.5 * smoothstep(0.5, 1.0, a)) * (1.0 - 0.4 * smoothstep(0.75, 1.0, t)) + 0.16 * petM.r + 0.12 * (0.5 - petM.a);
        // outside slate, with the dusk of the flesh under it; inside the petal's own rose
        vec3 slate = mix(vec3(0.150, 0.142, 0.158), vec3(0.205, 0.158, 0.172), smoothstep(0.35, 0.95, t) * 0.7 + 0.3 * petStain);
        vec3 rose = mix(vec3(0.42, 0.155, 0.08), vec3(0.40, 0.225, 0.185), smoothstep(0.05, 0.75, t));
        vec3 c = mix(slate, rose, inside);
        c *= 0.35 + 0.9 * petM.a + 0.42 * petStain;
        c *= 1.0 - (0.62 - 0.3 * inside) * petM.r;
        // worn at the edge: the skin gone thin and pale, rust where it was torn
        float worn = petLip * smoothstep(0.36, 0.62, petStain + 0.35 * (petM.a - 0.5) + 0.12 * a);
        c = mix(c, vec3(0.30, 0.275, 0.27) * (0.6 + 0.8 * petM.a), 0.75 * worn);
        c *= mix(vec3(1.0), vec3(0.8, 0.52, 0.4), smoothstep(0.44, 0.3, petStain) * smoothstep(0.55, 1.0, a) * 0.8);
        diffuseColor.rgb = c;
      }`);
    put('fragmentShader', '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        // the veins stand out of the back and are pressed into the face
        vec3 T = normalize(vAlong - normal * dot(vAlong, normal)), X = cross(T, normal) * vPet.z;
        vec2 s = (petM.gb - 0.502) * vec2(vOwn.y * 1.15, 0.42);
        normal = normalize(normal - vPet.z * (s.x * X + s.y * T));
      }`);
    // (the world's lamps reach it softly, and the warm air of the avenue leaves its slate cold)
    put('fragmentShader', '#include <aomap_fragment>', `#include <aomap_fragment>
      {
        float open = vPet.z > 0.0 ? vLit.x : vLit.y;
        vec3 L = reflectedLight.indirectDiffuse * (0.12 + 0.88 * open * open) + reflectedLight.directDiffuse * 0.3 * (0.25 + 0.75 * open);
        // (the mist is brightest under the moon: what turns away from the walker, a fold or a side, takes more of it)
        L *= 0.62 + 1.5 * smoothstep(-1.0, 0.45, dot(inverseTransformDirection(normal, viewMatrix), TO_MOON));
        float l = dot(L, vec3(0.3, 0.59, 0.11));
        reflectedLight.indirectDiffuse = (vPet.z > 0.0 ? mix(L, l * mix(vec3(0.84, 0.98, 1.22), vec3(1.3, 0.72, 0.42), pLit), 0.8) : 0.55 * L) * (1.0 - 0.8 * pLit) * (1.0 - 0.3 * vHeart.y);
        reflectedLight.directDiffuse = vec3(0.0);
      }`);
    put('fragmentShader', '#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      {
        float u = vPet.x, t = clamp(vPet.y, 0.0, 1.0), a = abs(u);
        vec3 Nw = inverseTransformDirection(normal, viewMatrix), Vw = normalize(cameraPosition - vPW);
        vec3 q = (vPW - pHeart) / pSize; float d2 = dot(q, q);
        float shut = 1.0 - (vPet.z > 0.0 ? vLit.x : vLit.y), toward = -dot(Nw, q) / sqrt(d2 + 1e-4);
        float I = vHeart.x * (1.0 + (1.9 - 0.6 * pLit) * vHeart.y) / (1.0 + d2 * 0.03) * (1.0 - 0.45 * pLit);
        // through the flesh: ember where it is thick, rose where it is thin
        // (what stands between takes the light and gives back a little of the red)
        float past = vLit.z, fine = fwidth(a), rim = smoothstep(1.0 - max(0.05, fine * 1.3), 1.0, a) * smoothstep(0.03, 0.2, t);
        float lip = rim * min(1.0, 0.2 / max(fine, 1e-3)); // (seen edge-on it is thinner than a dot of the picture, and would break into beads)
        if (vOwn.z > 0.5) past = mix(texture2D(petShade, vec2(0.5 + 0.5 * u * (63.0 / 64.0), (vOwn.z - 1.0) * 0.5 + (0.5 + t * 95.0) / 192.0)).r, past, pDoor);
        vec3 E = exp(-vec3(0.5, 2.1, 3.7) * petFlesh * 1.5) * pow(vec3(past + 1e-3), vec3(1.5, 2.4, 3.2)) * (0.25 + 0.75 * smoothstep(0.3, -0.7, toward)) * 0.7;
        if (vPet.z > 0.0 && vOwn.z < 0.5) E *= 0.7 - 0.2 * vHeart.y; // (the great ones outside stay stone)
        // (across the plain its light is rose, as in the key art, and lies along the edges and in the tips: the backs dark)
        float far = vHeart.y * (1.0 - pLit);
        E *= mix(vec3(1.0), vec3(1.16, 0.62, 0.67) * (vPet.z > 0.0 ? 0.25 + 0.75 * max(smoothstep(0.45, 0.95, a), smoothstep(0.55, 0.95, t)) : 1.0), far);
        E += mix(vec3(1.0, 0.46, 0.17), vec3(2.5, 0.92, 0.62), far) * lip * max(past, 0.4 * far) * (0.1 + 0.5 * petStain);
        // on the side that looks at the heart: strongest where it stands up to the light, and low down
        float on = smoothstep(-0.25, 1.0, toward);
        E += diffuseColor.rgb * mix(vec3(1.0, 0.52, 0.26), vec3(1.3, 0.44, 0.31), far) * vLit.z * (0.03 + 0.97 * on * sqrt(on)) * 0.85;
        // and what is thrown back and forth in the narrow places between the petals
        E += diffuseColor.rgb * vec3(1.0, 0.4, 0.14) * shut * shut * (vPet.z > 0.0 ? 1.7 : 0.55);
        totalEmissiveRadiance += E * I;
        // the candles on the water, low on its back: warm at the foot, cold from there up
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.44, 0.17) * step(0.0, vPet.z) * vLit.x * exp(-max(vPW.y - 3.0, 0.0) * 0.36) * (0.6 - 0.4 * Nw.y) * 0.42 * (1.0 - 0.7 * pLit);
        // the moon behind the flower: full on what looks at it, cold through what is thin, and along the lips
        float thin = exp(-petFlesh * 3.6);
        float md = dot(Nw, TO_MOON), edge = pow(clamp(1.0 - abs(dot(Nw, Vw)), 0.0, 1.0), 3.0);
        vec3 M = diffuseColor.rgb * max(md, 0.0) * 0.9;
        M += thin * (0.2 + 0.8 * smoothstep(0.35, -0.6, md)) * (vPet.z > 0.0 ? 0.2 : 0.1) * (0.35 + 1.3 * petM.a) * (1.0 - 0.6 * vHeart.y - 0.25 * far);
        // (where the edge turns away within a dot of the picture, that line would come and go from dot to dot)
        float turns = 1.0 / (1.0 + 3.5 * dot(fwidth(Nw), vec3(1.0)));
        M += (0.16 * edge * turns + 0.42 * lip * min(1.0, 0.12 / max(fine, 1e-3)) * turns * (0.3 + 1.2 * petStain) * (1.0 + 0.5 * far)) * smoothstep(0.25, -0.65, dot(Vw, TO_MOON));
        totalEmissiveRadiance += M * pMoon * vLit.w;
        // the ending: a pillar of light stands in the middle of the flower. Bright on what looks at it; through all the
        // rest rust and rose, dark along the veins and dark against the light behind; a line of it along every lip
        if (pLit > 0.0) {
          float rho = length(q.xz), at = -dot(Nw.xz, q.xz) / max(rho, 0.1);
          vec3 P = diffuseColor.rgb * vec3(1.0, 0.6, 0.32) * smoothstep(-0.15, 1.0, at) * (0.3 + 0.7 * vLit.z) * 30.0 / (6.0 + rho);
          float from = smoothstep(0.45, -0.5, at);
          // (a leaf held up to a lamp: its veins seen broad and dark, the flesh between them never of one thickness)
          float vein = texture2D(petMap, vec2(0.5 + u * 0.21 + (vOwn.x - 0.5) * 0.4, 0.05 + t * 0.4)).r, flesh = texture2D(petMap, vec2(u * 0.3 + vOwn.x * 5.3, t * 0.16 + vOwn.x * 3.7)).a;
          P += exp(-vec3(0.45, 2.5, 4.5) * (petFlesh * 1.2 + 0.3 + 0.4 * vein)) * (0.25 + 0.75 * vLit.z) * from * (0.45 + 0.75 * smoothstep(0.1, -0.95, at))
            * (0.6 + 0.8 * smoothstep(0.36, 0.7, flesh)) * (1.08 - 0.68 * smoothstep(0.1, 0.5, vein)) * (vOwn.z > 0.5 ? 16.0 : 23.0) / (8.0 + rho);
          P += vec3(1.0, 0.5, 0.22) * (0.8 * rim * (vPet.z > 0.0 ? from : 1.0) + 0.12 * edge * from) * 6.0 / (4.0 + rho); // (the rim on both its sides, or it is a row of dark dots against the light)
          totalEmissiveRadiance += P * pLit;
        }
      }`);
    // (it stands clearer than other things so far off, and its own red haze hangs behind it, not before it)
    let mist = THREE.ShaderChunk.fog_fragment;
    for (const [from, to] of [['exp(-(tau + mist))', 'exp(-(tau * 0.62 + mist))'], ['+ glow * 0.05 *', '+ glow * 0.014 *']]) {
      if (!mist.includes(from)) throw new Error('great petals: not in the mist: ' + from);
      mist = mist.replace(from, to);
    }
    put('fragmentShader', '#include <fog_fragment>', mist);
  };
  m.customProgramCacheKey = () => 'great-petals-16';
  return m;
};

/* ───────────────────────── the flower ───────────────────────── */

/**
 * places: [{ s, tilt, turn, roll, r, y, wide, curl, twist, seed, ring, open? }]: `open` is where a petal stands with
 * the doors open (those are drawn each by itself, so that they can move). Everything is seen from the flower's middle.
 * Returns { group, swing(i, place), far(on) }: swing puts the i-th of the parting petals somewhere.
 */
export const greatPetals = ({ places, uniforms, heart }) => {
  const r = rng(4177);
  const e = new THREE.Euler(0, 0, 0, 'YXZ'), q = new THREE.Quaternion(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const stand = (p, M = new THREE.Matrix4()) => M.compose(v.set(Math.sin(p.turn) * p.r, p.y, Math.cos(p.turn) * p.r), q.setFromEuler(e.set(p.tilt, p.turn, p.roll || 0)), one);
  const bodies = places.map((p) => Object.assign(body(p, r), { s: p.s }));
  const asShut = places.map((p) => stand(p)), asOpen = places.map((p) => stand(p.open || p)), past = pastPetals(bodies, asShut, heart);
  const shut = lightOn(bodies, asShut, past), open = lightOn(bodies, asOpen, pastPetals(bodies, asOpen, heart));
  const front = places.map((p, i) => i).filter((i) => places[i].open && !places[i].ring);
  const material = skinMaterial(uniforms, seenThrough(bodies, asShut, past, front)), group = new THREE.Group(), moving = [];
  group.name = 'petals';
  let away = false;

  /** Some of the petals as one mesh (M: put in place already). */
  const make = (list, placed) => {
    const n = bodies[0].n * 2, A = (k, C = Float32Array) => new C(list.length * n * k);
    const pos = A(3), nor = A(3), along = A(3), pet = A(3), own = A(3), litA = A(4, Uint8Array), litB = A(4, Uint8Array), near = [], far = [];
    const M = new THREE.Matrix4(), N = new THREE.Matrix3();
    list.forEach((k, m) => {
      const b = bodies[k], o = m * n, nf = b.n;
      if (placed) stand(places[k], M);
      N.setFromMatrix4(M);
      for (let i = 0; i < n; i++) {
        v.fromArray(b.pos, i * 3).applyMatrix4(M).toArray(pos, (o + i) * 3);
        v.fromArray(b.nor, i * 3).applyMatrix3(N).toArray(nor, (o + i) * 3);
        v.fromArray(b.along, (i % nf) * 3).applyMatrix3(N).toArray(along, (o + i) * 3);
        own.set([places[k].seed, places[k].seed > 0.5 ? -1 : 1, front.indexOf(k) + 1], (o + i) * 3);
      }
      pet.set(b.pet, o * 3);
      // the light, drawn out from its own points to every one of the body's
      for (const [L, to] of [[shut, litA], [open, litB]])
        for (let j = 0; j <= NV; j++)
          for (let i = 0; i <= NU; i++) {
            const x = i / CU, y = j / CV, x0 = Math.min(L.cu - 2, Math.floor(x)), y0 = Math.min(L.cv - 2, Math.floor(y)), fx = x - x0, fy = y - y0, c = (k * L.nc + y0 * L.cu + x0) * 4;
            for (let h = 0; h < 4; h++) {
              const w = (L.out[c + h] * (1 - fx) + L.out[c + 4 + h] * fx) * (1 - fy) + (L.out[c + L.cu * 4 + h] * (1 - fx) + L.out[c + L.cu * 4 + 4 + h] * fx) * fy;
              for (const f of [0, 1]) to[(o + f * nf + j * (NU + 1) + i) * 4 + h] = w;
            }
          }
      for (const [list1, step] of [[near, 1], [far, 2]]) for (const x of faces(o, step)) list1.push(x);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('along', new THREE.BufferAttribute(along, 3));
    geo.setAttribute('pet', new THREE.BufferAttribute(pet, 3));
    geo.setAttribute('own', new THREE.BufferAttribute(own, 3));
    geo.setAttribute('litA', new THREE.BufferAttribute(litA, 4, true));
    geo.setAttribute('litB', new THREE.BufferAttribute(litB, 4, true));
    geo.setIndex(near.concat(far));
    geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, material);
    // (the same corners, a quarter of the faces: from afar, in the water, and to cast a shadow)
    const draw = (less) => geo.setDrawRange(less ? near.length : 0, less ? far.length : near.length);
    mesh.onBeforeRender = (renderer, scene, camera) => draw(away || camera.matrixWorld.elements[13] < 0);
    mesh.onBeforeShadow = () => draw(true);
    group.add(mesh);
    return mesh;
  };
  const still = places.map((p, i) => i).filter((i) => !places[i].open);
  make(still, true);
  places.forEach((p, i) => {
    if (!p.open) return;
    const mesh = make([i], false);
    mesh.matrixAutoUpdate = false;
    stand(p, mesh.matrix);
    mesh.matrixWorldNeedsUpdate = true;
    moving.push(mesh);
  });
  return {
    group,
    swing(i, p, seen = true) {
      moving[i].visible = seen;
      stand(p, moving[i].matrix);
      moving[i].matrixWorldNeedsUpdate = true;
    },
    /** Seen from far off: fewer faces. */
    far(on) {
      away = on;
    },
  };
};
