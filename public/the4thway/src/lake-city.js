import * as THREE from 'three';
import { Masonry, needleTower, LANCETS } from './needles.js';
import { latticeTexture } from './lattice.js';
import { rng } from './textures.js';

/*
 * The far shore of the lake inside the lotus (refs/lotus-beam.webp): a dark city that climbs from the water up the
 * side of a hill. The slope is covered with small roofs, points and trees, row behind row, with mist at the foot of
 * each row; worn spires stand up out of them, and a few giants behind, in the mist. It is black against a night a little paler than itself. What light there is, is the pillar's, held by the mist: strong
 * where you look past the flower, gone where you look away from it. The city's own lamps are small and few, crowded
 * at the water and strung in lines up its streets.
 */

/**
 * The air: how much of the pillar's light the mist holds in the direction of P (all in the lake's own metres), and
 * the colour that gives it at P's height. The stone sinks into this colour with distance, the smoke is made of it.
 */
const AIR = /* glsl */ `
  uniform vec3 eye; uniform float power; uniform float dim;
  float airGlow(vec3 P) {
    vec2 a = normalize(P.xz - eye.xz + 1e-4), b = -eye.xz / max(length(eye.xz), 1.0);
    float x = 1.0 - clamp(dot(a, b), -1.0, 1.0);
    return (1.0 - 0.8 * smoothstep(0.08, 0.7, x)) / (1.0 + 24.0 * x);
  }
  vec3 airColour(float glow, float y) {
    float low = exp(-max(y, 0.0) / 34.0);
    return vec3(0.031, 0.028, 0.0245) * (0.75 + 0.4 * low) + (vec3(0.44, 0.255, 0.155) * low + vec3(0.13, 0.095, 0.068)) * glow * (0.45 + 0.75 * power) * dim;
  }`;

export const buildLakeCity = (r, low) => {
  const g = new THREE.Group();
  const U = { time: { value: 0 }, power: { value: 0.3 }, dim: { value: 1 }, eye: { value: new THREE.Vector3(0, 1.7, 26) }, lattice: { value: latticeTexture() } };
  const M = new Masonry();
  const TAU = Math.PI * 2;
  const ease = (x) => ((x = Math.min(1, Math.max(0, x))), x * x * (3 - 2 * x));
  // (a: round the lake, 0 the way in, pi behind the flower. Over the flower it is low, and climbs to both sides.)
  const off = (a) => Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI)));
  const wander = (n) => {
    const p = Array.from({ length: n }, () => r());
    return (a) => {
      const u = ((((a / TAU) % 1) + 1) % 1) * n, i = Math.floor(u), f = u - i, k = f * f * (3 - 2 * f);
      return p[i % n] * (1 - k) + p[(i + 1) % n] * k;
    };
  };
  const hill = wander(11), knoll = wander(37);
  const ridge = (a) => (0.3 + 0.85 * ease((off(a) - 0.12) / 0.75)) * (0.34 + 0.95 * hill(a) + 0.4 * knoll(a));
  /** How high the hill is there. */
  const SHORE = 133;
  const ground = (a, rad) => 27 * ridge(a) * Math.pow(Math.min(1, Math.max(0, (rad - SHORE) / 62)), 1.25) * (1 - 0.8 * ease((rad - 186) / 12));

  const FOOT = 8; // (added to a wall's seed: its height is counted from the ground)
  /** One worn spire: four or five uneven corners, a few steps inward, and a point, or what is left of one. */
  const spike = (x, base, z, w, h, broken, fine = false) => {
    const N = r() < 0.3 ? 5 : 4, turn = r() * TAU, seed = r() * 0.999;
    const uneven = Array.from({ length: N }, () => 0.82 + 0.36 * r()), lx = (r() - 0.5) * 0.03 * h, lz = (r() - 0.5) * 0.03 * h;
    const at = (i, R, y) => {
      const a = turn + (i / N) * TAU, q = R * uneven[((i % N) + N) % N], k = y / h;
      return [x + Math.sin(a) * q + lx * k, base + y, z + Math.cos(a) * q + lz * k];
    };
    const prof = [[w * 1.15, -3]], steps = 3 + Math.floor(r() * 2.6), body = h * (broken ? 0.92 : 0.5 + 0.2 * r());
    let R = w, y = 0;
    for (let k = 0; k < steps; k++) {
      y = body * Math.pow((k + 1) / steps, 0.8) * (k === steps - 1 ? 1 : 0.86 + 0.2 * r());
      const R0 = R * (0.86 + 0.1 * r());
      prof.push([R0, y]);
      R *= 0.66 + 0.26 * r();
      // a needle on some of the corners of each step
      if (fine) for (let i = 0; i < N; i++) if (r() < 0.6) {
        const p = at(i, R0 * 0.93, y), q = Math.max(0.16, R0 * 0.13), up = R0 * (0.7 + 1.5 * r());
        for (let j = 0; j < 3; j++) {
          const a0 = (j / 3) * TAU, a1 = ((j + 1) / 3) * TAU;
          M.tri([p[0] + Math.sin(a0) * q, p[1] - q, p[2] + Math.cos(a0) * q], [p[0] + Math.sin(a1) * q, p[1] - q, p[2] + Math.cos(a1) * q], [p[0], p[1] + up, p[2]], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], 0, 0);
        }
      }
      if (k < steps - 1) prof.push([R, y + 0.012 * h]);
    }
    for (let j = 0; j + 1 < prof.length; j++) {
      const [ra, ya] = prof[j], [rb, yb] = prof[j + 1], W0 = ra * Math.sin(Math.PI / N), W1 = rb * Math.sin(Math.PI / N), W = W0 + W1, H = yb - ya, foot = j ? 0 : ya;
      for (let i = 0; i < N; i++) M.quad(at(i, ra, ya), at(i + 1, ra, ya), at(i + 1, rb, yb), at(i, rb, yb), [-W0, foot, W, H], [W0, foot, W, H], [W1, foot + H, W, H], [-W1, foot + H, W, H], H > 2 ? 1 : 0, seed + (j ? 0 : FOOT));
    }
    const Z = [0, 0, 0, 0], top = prof[prof.length - 1];
    if (broken) {
      // a stump: its corners broken off at different heights
      const up = Array.from({ length: N }, () => 0.16 * h * r() * r());
      for (let i = 0; i < N; i++) {
        const a = at(i, top[0], top[1]), b = at(i + 1, top[0], top[1]);
        M.quad(a, b, [b[0], b[1] + up[(i + 1) % N], b[2]], [a[0], a[1] + up[i], a[2]], Z, Z, Z, Z, 0, 0);
      }
    } else {
      const tip = [x + lx, base + h, z + lz], mid = top[0] * 0.5, my = top[1] + (h - top[1]) * 0.34;
      for (let i = 0; i < N; i++) {
        M.quad(at(i, top[0], top[1]), at(i + 1, top[0], top[1]), at(i + 1, mid, my), at(i, mid, my), Z, Z, Z, Z, 0, 0);
        M.tri(at(i, mid, my), at(i + 1, mid, my), tip, Z, Z, Z, 0, 0);
      }
    }
  };

  // the giants: one great spire left of the flower, a broken mass right of it, cliffs toward the edges, some behind you
  const at = (a, rad, o) => needleTower(M, r, null, { x: Math.sin(a) * rad, z: Math.cos(a) * rad, turn: a + Math.PI + (r() - 0.5) * 0.4, base: -0.5, ...o });
  for (const [a, rad, h, w, broken] of [
    [Math.PI + 0.3, 262, 175, 13], [Math.PI - 0.29, 276, 150, 17, true], [Math.PI + 0.74, 236, 205, 18], [Math.PI - 0.82, 240, 186, 17], [Math.PI + 1.2, 280, 160, 15, true],
    [Math.PI - 1.35, 268, 150, 14], [0.75, 270, 165, 15], [-0.95, 280, 140, 14, true],
  ]) at(a, rad, { h, w, detail: low ? 0 : 1, style: broken ? 0 : 1, broken: !!broken, stages: 5 });

  // the hillside: the bare ground, and what stands on it so thick that none of the ground is seen
  const Z0 = [0, 0, 0, 0], spot = (a, rad) => [Math.sin(a) * rad, ground(a, rad) - 0.6, Math.cos(a) * rad];
  for (let i = 0; i < 150; i++)
    for (let j = 0; j < 6; j++) {
      const a = (i / 150) * TAU, b = ((i + 1) / 150) * TAU, ra = SHORE - 1 + j * 11, rb = ra + 11;
      M.quad(spot(b, ra), spot(a, ra), spot(a, rb), spot(b, rb), Z0, Z0, Z0, Z0, 0, 0);
    }
  /** The least of its houses, or a cypress: four sides and a point. */
  const thorn = (x, y, z, w, h, kept) => {
    const t = r() * TAU, k = 0.42 + 0.4 * r(), up = h * (0.3 + 0.35 * r()), lx = (r() - 0.5) * 0.12 * h, lz = (r() - 0.5) * 0.12 * h;
    const at = (i, q, dy, lean) => [x + Math.sin(t + (i / 4) * TAU) * q + lx * lean, y + dy, z + Math.cos(t + (i / 4) * TAU) * q + lz * lean];
    const low1 = [0, -1.5, 0, 0], mid1 = [0, up, 0, 0], top1 = [0, h, 0, 0];
    if (kept) for (let i = 0; i < 4; i++) {
      M.quad(at(i, w, -1.5, 0), at(i + 1, w, -1.5, 0), at(i + 1, w * k, up, 0.4), at(i, w * k, up, 0.4), low1, low1, mid1, mid1, 0, FOOT);
      M.tri(at(i, w * k, up, 0.4), at(i + 1, w * k, up, 0.4), at(0, 0, h, 1), mid1, mid1, top1, 0, FOOT);
    }
  };
  const open = (a) => Math.PI - off(a) < 0.13 && r() < 0.75; // (the way in is left more open)
  for (let i = 0; i < (low ? 1500 : 2300); i++) {
    // (a third of them on the crest, so that the hill ends in roofs)
    const a = r() * TAU, crest = i % 3 === 0, rad = crest ? 178 + 12 * r() : SHORE + 58 * Math.pow(r(), 1.35);
    if (open(a)) continue;
    const big = r();
    thorn(Math.sin(a) * rad, ground(a, rad), Math.cos(a) * rad, (crest ? 0.9 : 0.55) + 1.25 * r(), (crest ? 3 : 1.8) + 5 * big * big + (crest ? 6 : 3) * ridge(a) * r(), i % 5 < 2);
  }
  // the roofs: rows of small houses and trees, each row a little higher up the slope, so close that they hide it.
  // Each is a front and a point, no more: they are a hundred and forty metres away. (Their own dice: r stays as it was.)
  const d = rng(78);
  const house = (a, rad, w, body, roof, sort) => {
    const face = a + (d() - 0.5) * 1.3, tx = Math.cos(face), tz = -Math.sin(face), x = Math.sin(a) * rad, z = Math.cos(a) * rad, y = ground(a, rad) - 1.4, seed = d() * 0.999 + FOOT, lean = (d() - 0.5) * 0.1;
    const p = (u, v) => [x - tx * (u + lean * v), y + v, z - tz * (u + lean * v)], k = (u, v) => [u, v - 1.4, w, body];
    const part = (u0, v0, u1, v1, m) => M.quad(p(m - u0, v0), p(m + u0, v0), p(m + u1, v1), p(m - u1, v1), k(m - u0, v0), k(m + u0, v0), k(m + u1, v1), k(m - u1, v1), 0, seed);
    const point = (u0, v0, v1, m) => M.tri(p(m - u0, v0), p(m + u0, v0), p(m, v1), k(m - u0, v0), k(m + u0, v0), k(m, v1), 0, seed);
    const h = w / 2, top = body + roof;
    if (sort < 0.42) part(h, 0, h * 0.94, body, 0), point(h * 1.08, body, top, 0); // a gable
    else if (sort < 0.62) part(h * 0.55, 0, h, top * 0.36, 0), point(h, top * 0.36, top * 1.25, 0); // a cypress
    else if (sort < 0.8) part(h, 0, h * 0.9, body, 0), part(h * 0.9, body, h * 0.42, body + roof * 0.45, 0), point(h * 0.42, body + roof * 0.45, top * 1.1, 0); // a stepped roof
    else if (sort < 0.93) part(h, 0, h, body * 0.8, 0), part(h * 0.3, body * 0.8, h * 0.26, top * 1.15, h * 0.5 * (d() < 0.5 ? -1 : 1)); // a terrace with its tower
    else part(h * 0.4, 0, h * 0.34, top * 1.3, 0), point(h * 0.44, top * 1.3, top * 1.3 + roof * 1.6, 0); // a slender one
  };
  for (const rad of low ? [136, 143, 151, 160, 170, 180, 188] : [135, 139, 144, 150, 156, 163, 170, 177, 184, 190]) {
    const all = TAU * rad;
    for (let u = 0; u < all; ) {
      const a = u / rad, big = d(), k = 0.55 + 0.55 * ridge(a), w = (low ? 2 : 1.5) + 2.6 * big * big;
      u += w * (0.6 + 0.45 * d());
      if (Math.PI - off(a) < 0.13 && d() < 0.6) continue;
      house(a, rad + (d() - 0.5) * 4, w, (1.9 + 3.2 * d()) * k + 1.4, (1.1 + 2.8 * d() * d()) * k + 0.3 * w, d());
    }
  }
  // the spires, each row higher than the one before it
  const lamps = [];
  const row = (n, rad0, rad1, tall, wide, ruins, small) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + r() * 0.9) / n) * TAU;
      if (open(a)) continue;
      const rad = rad0 + (rad1 - rad0) * r(), k = ridge(a) * (0.45 + 0.8 * r() * r() + 0.25 * r()), h = Math.max(4, tall * k);
      const x = Math.sin(a) * rad, z = Math.cos(a) * rad, w = wide * (0.55 + 0.7 * r()) * Math.sqrt(Math.max(0.35, k)), y = ground(a, rad);
      spike(x, y, z, w, h, r() < ruins, !low);
      // others lean on it
      for (let j = Math.floor(r() * small); j > 0; j--) {
        const b = r() * TAU, q = w * (0.8 + 1.1 * r());
        spike(x + Math.sin(b) * q, y, z + Math.cos(b) * q, w * (0.2 + 0.34 * r()), h * (0.3 + 0.62 * r()), r() < 0.25);
      }
    }
  };
  row(low ? 46 : 84, 138, 152, 17, 1.9, 0.2, 2.6);
  row(low ? 56 : 104, 156, 176, 27, 2.9, 0.14, 3.2);
  row(low ? 30 : 60, 184, 224, 58, 5.2, 0.12, 3.6);

  const mat = new THREE.ShaderMaterial({
    fog: false,
    uniforms: U,
    vertexShader: /* glsl */ `attribute vec4 wall; attribute vec2 kind; varying vec4 vWall; varying vec2 vKind; varying vec3 vP; varying vec3 vN; varying float vD;
      void main() { vWall = wall; vKind = kind; vP = position; vN = normal; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = length(mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `varying vec4 vWall; varying vec2 vKind; varying vec3 vP; varying vec3 vN; varying float vD; uniform float time;
      ${AIR}
      ${LANCETS}
      void main() {
        vec2 round1 = normalize(vP.xz + 1e-4); // (a place round the lake, without a seam)
        float over = vKind.y > 7.5 ? max(vWall.y, 0.0) : 99.0; // (metres over its own foot)
        float seed = fract(vKind.y), px = max(fwidth(vWall.x), fwidth(vWall.y)) + 1e-3;
        // stone: near black; the side that looks at the flower has a breath of its light
        vec3 toF = normalize(vec3(0.0, 40.0, 0.0) - vP);
        float along = dot(vP.xz, normalize(vec2(vN.z, -vN.x) + 1e-4));
        float grain = 0.55 * towN1(vec2(along, vP.y) * 0.22) + 0.45 * towN1(vec2(along * 1.3, vP.y * 0.7) + 40.0);
        vec3 col = vec3(0.0066, 0.0066, 0.0058) * (0.5 + grain) + vec3(0.034, 0.022, 0.0145) * max(dot(vN, toF), 0.0) * (0.35 + 0.65 * grain) * (0.3 + power);
        // hundreds of small lights among the roofs, thick in some quarters and near the water: too far to be windows
        {
          vec2 g = vec2(along * 0.75, vP.y * 0.6) + floor(vP.xz * 0.06).x * 3.7, id = floor(g), f = fract(g) - 0.5;
          float who = towH(id * 1.31 + 7.0), quarter = smoothstep(0.42, 0.8, towN1(round1 * 7.0 + vec2(0.4, 0.9) * vP.y * 0.035 + 23.0));
          float there = step(1.0 - 0.2 * quarter * exp(-max(vP.y, 0.0) / 17.0) - 0.004, who), k = fract(who * 91.7);
          vec2 at = (vec2(fract(who * 37.0), fract(who * 53.0)) - 0.5) * 0.5;
          float s = 0.13 + 0.09 * k, e = max(fwidth(g.x), fwidth(g.y)) * 0.7;
          float dot1 = (1.0 - smoothstep(s, s + e, length(f - at))) * min(1.0, s / e);
          col += vec3(1.0, 0.42, 0.14) * there * dot1 * (0.12 + 1.7 * k * k * k) * (0.75 + 0.25 * sin(time * (1.0 + 3.0 * k) + who * 70.0)) * dim;
        }
        // and the fronts beside them, warm in patches, most of all at the water
        {
          float near = smoothstep(0.46, 0.8, towN1(round1 * 21.0 + vP.y * vec2(0.11, 0.07) + 60.0)) * exp(-max(vP.y - 1.0, 0.0) / 7.5);
          float wash = towN1(vec2(along * 1.25 + seed * 60.0, vP.y * 0.5)), fine = towN1(vec2(along * 2.7 + seed * 90.0, vP.y * 1.1));
          col += vec3(0.36, 0.13, 0.037) * near * wash * (0.12 + 1.5 * fine * fine * fine) * (0.25 + 0.75 * max(dot(vN, toF), 0.0)) * dim;
        }
        if (vKind.x > 0.5 && vKind.x < 2.5) {
          // a window here and there, crowded low down in some houses, most of them only just alight
          float bays = max(1.0, floor(vWall.z / 2.1)), cw = vWall.z / bays, ch = 4.2;
          vec2 m = vec2(vWall.x + 0.5 * vWall.z, vWall.y + 1.0), id = floor(m / vec2(cw, ch));
          vec2 q = vec2(m.x - (id.x + 0.5) * cw, m.y - (id.y + 0.5) * ch);
          float who = towH(id * 1.7 + seed * 77.0), crowd = towH(vec2(floor(seed * 9.0), floor(vP.y / 9.0)));
          float lit = step(1.0 - (0.2 * exp(-vP.y / 9.0) + 0.012) * smoothstep(0.45, 0.95, crowd) * 1.6, who), strong = towH(id + seed * 31.0);
          float a = min(0.26, cw * 0.2), hole = towC(lancet(q, a, -0.85, 0.35), px, 2.0 * a);
          float breath = 0.8 + 0.2 * sin(time * (0.8 + 2.0 * who) + who * 50.0);
          col += vec3(1.0, 0.45, 0.16) * lit * breath * dim * (hole * (0.2 + 1.5 * strong * strong) + 0.03 * exp(-length(q) * 1.3));
        }
        // the air between: thick at the water, thin above the roofs, moving slowly in banks
        float bank = 0.7 + 0.6 * towN1(round1 * 9.0 + vec2(0.35, 0.8) * vP.y * 0.03 + vec2(time * 0.01, 40.0));
        float air = 1.0 - exp(-max(vD - 122.0, 0.0) / 88.0 * (0.1 + 0.95 * exp(-max(vP.y, 0.0) / 36.0)) * bank);
        vec3 mist = airColour(airGlow(vP), vP.y);
        col = mix(col, mist * 0.8, min(air, 0.92));
        // (it lies on the ground between the houses, so that they stand out of it)
        col = mix(col, mist * 0.62, max(0.6 * smoothstep(0.35, 0.8, vN.y), 0.62 * exp(-over / 2.1)));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const stone = new THREE.Mesh(M.geometry(), mat);
  stone.matrixAutoUpdate = false;
  g.add(stone);

  // the lamps: crowds of them at the landing places, a few along the rest of the shore, and lines of them that climb
  const lamp = (a, rad, y, big = 0) => lamps.push([Math.sin(a) * rad, y, Math.cos(a) * rad, big ? 0.9 + 0.1 * r() : r() * 0.85]);
  const crowds = low ? 30 : 56;
  for (let c = 0; c < crowds; c++) {
    const a = (c + r()) / crowds * TAU, n = 10 + Math.floor(52 * r() * r()), wide = 0.02 + 0.05 * r();
    for (let i = 0; i < n; i++) lamp(a + (r() + r() - 1) * wide, 131 + 5 * r(), 0.35 + 2.6 * r() * r(), i === 0 || r() < 0.05);
    // a street up from it
    if (r() < 0.75) {
      const m = 7 + Math.floor(10 * r()), da = (r() - 0.5) * 0.14;
      for (let i = 0; i < m; i++) {
        const k = (i + r() * 0.5) / m;
        const b = a + da * k + 0.01 * Math.sin(k * 9 + c), rad = SHORE + 50 * k;
        lamp(b, rad, ground(b, rad) + 3 + 3 * r());
      }
    }
  }
  for (let i = 0; i < (low ? 260 : 620); i++) {
    const a = r() * TAU, rad = SHORE - 1 + Math.pow(r(), 1.7) * 60;
    lamp(a, rad, ground(a, rad) + 0.6 + 4 * r());
  }

  // smoke: a great bank behind the city, thinner ones between its rows, and low mist where the lake ends for you
  const smoke = (rad, tall, k, cells, near = 0) => {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(rad, rad, tall, 96, 1, true),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        // (it lets less than all of what is behind it through, as mist does: what it adds is its own light)
        blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
        fog: false,
        side: THREE.BackSide,
        uniforms: U,
        vertexShader: /* glsl */ `varying vec3 vP; void main() { vP = position + vec3(0.0, ${(tall / 2 - 1).toFixed(2)}, 0.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `uniform float time; uniform sampler2D lattice; varying vec3 vP;
          ${AIR}
          float n1(vec2 p) { vec2 i = floor(p), f = p - i; return texture2D(lattice, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0).r; }
          void main() {
            // (a place on the wall is a place on a circle in the noise: so it has no seam)
            float y = vP.y / ${tall.toFixed(1)}; vec2 c = vP.xz / ${rad.toFixed(1)}, q = c * ${cells.toFixed(1)} + vec2(0.35, 0.8) * vP.y * ${((cells / rad) * 1.7).toFixed(4)} - vec2(time * 0.012, time * 0.02);
            float w = n1(q * 0.7 + 9.0);
            float n = n1(q + w * 1.6) * 0.55 + n1(q * 2.3 - w * 2.0 + 4.0) * 0.3 + n1(q * 5.1 + w * 3.0) * 0.15;
            // it billows: each stretch of it rises to its own height
            float top = 0.28 + 0.72 * n1(c * ${(cells * 0.45).toFixed(1)} + 31.0);
            float v = smoothstep(0.0, 0.05, y) * pow(clamp(1.0 - y / top, 0.0, 1.0), 1.3) * smoothstep(0.2, 0.72, n + 0.25 * (1.0 - y / top));
            float a = clamp(v * ${k.toFixed(3)}, 0.0, 1.0);
            vec3 col = airColour(airGlow(vP), vP.y * ${near ? '4.0' : '0.8'}) * (0.75 + 0.75 * n * n * 2.0);
            gl_FragColor = vec4(col * a, a);
          }`,
      }),
    );
    m.position.y = tall / 2 - 1;
    m.renderOrder = -1;
    g.add(m);
  };
  smoke(345, 150, 0.95, 16);
  smoke(229, 62, 0.55, 15);
  smoke(180, 34, 0.42, 17);
  smoke(148, 15, 0.3, 19);
  smoke(38, 3.4, 0.22, 7, 1); // (no wall, only low mist)
  return { group: g, quay: lamps, uniforms: U };
};
