/*
 * World 7, The Receiver: the bare tree hung with polished metal horns, its foot in a steel cone held up on a heap
 * of roots. Target picture: the owner's reference 03.
 *
 * The tree is grown here from one seed, so it is the same tree every time: a sheaf of stems out of the cone's
 * mouth, opening like a vase; each forks four times down to twigs of a few millimetres (some thirty thousand
 * pieces). The stems and boughs are round; the twigs are ribbons that turn to face you, never thinner than most
 * of a pixel. Some 520 horns of three shapes hang among them, and four great ones are turned toward the side you
 * arrive on: the stations. The horns mirror the hall itself (hall.js, envAt), from where each one hangs.
 *
 * Its foot is made in Blender (blender/receiver_base.py and build_receiver_base.py; assets/receiver/): the cone
 * with its pipe, and some six hundred limbs of root and branch, each point with the light Cycles found for it.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, vec3, float, attribute, uv, positionWorld, positionLocal, normalWorld, cameraPosition, faceDirection, instanceIndex,
  screenCoordinate, interleavedGradientNoise,
  max, min, mix, smoothstep, exp, pow, dot, length, normalize, cross, fract, abs, sqrt, atan, reflect, step, hash,
  transformNormalToView, mx_noise_float,
} from 'three/tsl';
import { C, COL, PI, fineLine } from '../../lib/look.js';
import { loadPiece } from '../../lib/statue.js';
import { HALL } from './hall.js';

/** A small seeded dice (mulberry32): the same tree every time. */
const dice = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export const TREE = { TOP: 2.5, C: new THREE.Vector3(0, 8.6, 0) };
/** The cone's mouth (blender/receiver_base.py, CONE): the stems are gathered to pass through it, and are free above `free`. */
const MOUTH = { y: 2.87, r: 0.4, free: 3.5 };
const DIR = 'assets/receiver/';
/** The three shapes of horn: the outline that is turned (radius, height), mouth radius 1; and how long each is. */
const SHAPES = (() => {
  const rim = (y) => [[1.0, y], [1.04, y + 0.012], [1.05, y - 0.012], [1.025, y - 0.035]];
  const cone = [[0.4, 0], [0.43, 0.012], [0.41, 0.03], [0.6, 0.45], [0.8, 0.9], [0.975, 1.27], ...rim(1.3)];
  const bell = [[0.001, -0.04], [0.09, -0.03]];
  for (let i = 0; i <= 12; i++) {
    const y = (i / 12) * 1.9;
    bell.push([0.13 + 0.87 * ((Math.exp((2.7 * y) / 1.9) - 1) / (Math.exp(2.7) - 1)), y]);
  }
  bell.push(...rim(1.905).slice(1));
  const cup = [[0.001, 0], [0.4, 0], [0.74, 0.004], [0.79, 0.035], [0.9, 0.5], [0.99, 1.03], ...rim(1.05)];
  return [{ pts: cone, len: 1.3 }, { pts: bell, len: 1.9 }, { pts: cup, len: 1.05 }];
})();

/** Grows the tree: every stem, bough and twig as a line of points with a thickness at each. */
function grow(rand, stations) {
  const out = [];
  const up = new THREE.Vector3(0, 1, 0);
  const rv = () => new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize();
  const fork = (b, level, len, lift) => {
    const n = b.pts.length - 1;
    const kids = [10, 7, 5, 3][level] + (rand() < 0.5 ? 1 : 0);
    for (let k = 0; k < kids; k++) {
      const t = (level === 0 ? 0.13 : 0.14) + (level === 0 ? 0.85 : 0.84) * ((k + rand()) / kids);
      const i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i;
      const at = b.pts[i].clone().lerp(b.pts[i + 1], f);
      const along = b.pts[i + 1].clone().sub(b.pts[i]).normalize();
      const side = rv().cross(along).normalize();
      const ang = (([22, 20, 16, 14][level] + [36, 30, 24, 20][level] * rand()) * PI) / 180;
      const cd = along.clone().multiplyScalar(Math.cos(ang)).addScaledVector(side, Math.sin(ang));
      const cl = Math.max(len * (1 - t * 0.5) * (0.4 + 0.32 * rand()), [0, 1.7, 1.2, 0.85, 0.55][level + 1]);
      const cr = (b.rad[i] + (b.rad[i + 1] - b.rad[i]) * f) * (0.5 + 0.14 * rand());
      branch(at, cd, cl, cr, level + 1, lift * 0.5 + 0.012);
    }
  };
  const branch = (start, dir, len, r0, level, lift) => {
    const n = [10, 7, 6, 5, 4][level];
    const pts = [start.clone()], rad = [r0];
    const d = dir.clone().normalize(), p = start.clone();
    const wander = [0.09, 0.13, 0.16, 0.19, 0.21][level];
    const r1 = Math.max(r0 * [0.26, 0.32, 0.38, 0.44, 0.5][level], 0.0016);
    for (let i = 1; i <= n; i++) {
      d.addScaledVector(rv(), wander).addScaledVector(up, lift + (p.y < TREE.TOP + 0.5 ? 0.18 : 0)).normalize();
      p.addScaledVector(d, len / n);
      pts.push(p.clone());
      rad.push(r0 + (r1 - r0) * (i / n));
    }
    const b = { pts, rad, level, seed: rand() };
    out.push(b);
    if (level < 4) fork(b, level, len, lift);
    return b;
  };
  // the stems: a sheaf out of the cone's mouth, the steep ones long, the low ones bending up
  const N0 = 12;
  for (let k = 0; k < N0; k++) {
    const polar = ((8 + 66 * Math.pow((k + 0.5) / N0, 0.8)) * PI) / 180;
    const az = k * 2.39996 + 0.4 * rand();
    const dir = new THREE.Vector3(Math.sin(polar) * Math.cos(az), Math.cos(polar), Math.sin(polar) * Math.sin(az));
    const start = new THREE.Vector3(Math.cos(az) * 0.2 * Math.sin(polar), TREE.TOP - 0.55, Math.sin(az) * 0.2 * Math.sin(polar));
    branch(start, dir, 10.9 - 2.9 * (polar / 1.3), 0.088 - 0.022 * (k / N0), 0, polar > 0.8 ? 0.034 : 0.004);
  }
  // a bough out to each of the four great horns
  for (const s of stations) {
    const a = new THREE.Vector3(s.axis.x * 0.2, TREE.TOP - 0.5, s.axis.z * 0.2);
    const c = new THREE.Vector3(s.throat.x * 0.42, s.throat.y + 1.5, s.throat.z * 0.42);
    const pts = [], rad = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      pts.push(a.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(c, 2 * t * (1 - t)).addScaledVector(s.throat, t * t));
      rad.push(0.07 - 0.035 * t);
    }
    const b = { pts, rad, level: 0, seed: rand() };
    out.push(b);
    fork(b, 0, 7, 0.02);
  }
  return out;
}

/** Round wood: a ring of points at each place along a stem. */
function tubes(list, sides = 7) {
  const pos = [], nrm = [], uvs = [], idx = [];
  const t = new THREE.Vector3(), n = new THREE.Vector3(), b = new THREE.Vector3();
  for (const br of list) {
    const k0 = pos.length / 3;
    const np = br.pts.length;
    let along = 0;
    n.set(0, 0, 1);
    for (let i = 0; i < np; i++) {
      const p = br.pts[i];
      t.subVectors(br.pts[Math.min(np - 1, i + 1)], br.pts[Math.max(0, i - 1)]).normalize();
      // (the ring is carried along the stem, turned no more than the stem turns)
      n.addScaledVector(t, -n.dot(t));
      if (n.lengthSq() < 1e-6) n.set(1, 0, 0).addScaledVector(t, -t.x);
      n.normalize();
      b.crossVectors(t, n);
      if (i > 0) along += p.distanceTo(br.pts[i - 1]);
      for (let j = 0; j <= sides; j++) {
        const an = (j / sides) * 2 * PI, c = Math.cos(an), s = Math.sin(an);
        const nx = n.x * c + b.x * s, ny = n.y * c + b.y * s, nz = n.z * c + b.z * s;
        pos.push(p.x + nx * br.rad[i], p.y + ny * br.rad[i], p.z + nz * br.rad[i]);
        nrm.push(nx, ny, nz);
        uvs.push(j / sides, along);
      }
    }
    for (let i = 0; i < np - 1; i++)
      for (let j = 0; j < sides; j++) {
        const a = k0 + i * (sides + 1) + j, c = a + sides + 1;
        idx.push(a, c, a + 1, a + 1, c, c + 1);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(idx);
  return g;
}

/** Fine wood, or any fine line: two points at each place along it, drawn apart toward the eye's left and right. */
export function ribbonGeometry(list) {
  let n = 0, q = 0;
  for (const br of list) (n += br.pts.length * 2), (q += br.pts.length - 1);
  const pos = new Float32Array(n * 3), dir = new Float32Array(n * 3), side = new Float32Array(n), rad = new Float32Array(n), seed = new Float32Array(n), along = new Float32Array(n);
  const idx = new Uint32Array(q * 6);
  let v = 0, e = 0;
  for (const br of list) {
    const np = br.pts.length, k0 = v;
    for (let i = 0; i < np; i++) {
      const p = br.pts[i], a = br.pts[Math.max(0, i - 1)], c = br.pts[Math.min(np - 1, i + 1)];
      const tx = c.x - a.x, ty = c.y - a.y, tz = c.z - a.z, l = Math.hypot(tx, ty, tz) || 1;
      for (const s of [-1, 1]) {
        pos.set([p.x, p.y, p.z], v * 3);
        dir.set([tx / l, ty / l, tz / l], v * 3);
        side[v] = s;
        rad[v] = br.rad[i];
        seed[v] = br.seed ?? 0;
        along[v] = i / (np - 1);
        v++;
      }
    }
    for (let i = 0; i < np - 1; i++) {
      const a = k0 + i * 2;
      idx.set([a, a + 1, a + 2, a + 1, a + 3, a + 2], e);
      e += 6;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
  g.setAttribute('aSide', new THREE.BufferAttribute(side, 1));
  g.setAttribute('aRad', new THREE.BufferAttribute(rad, 1));
  g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  g.setAttribute('aAlong', new THREE.BufferAttribute(along, 1));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}
/** What a ribbon needs so as to face you and be lit as a round thing. `minPx`: never thinner than this much of a pixel. */
export function ribbonNodes(E, minPx = 0.6) {
  const aDir = attribute('aDir', 'vec3'), aSide = attribute('aSide', 'float'), aRad = attribute('aRad', 'float');
  const toCamV = cameraPosition.sub(positionLocal);
  const wideV = max(float(1), length(toCamV).mul(E.pixelAngle).mul(minPx).div(aRad));
  const position = positionLocal.add(normalize(cross(aDir, toCamV)).mul(aSide.mul(aRad).mul(wideV)));
  const toCam = normalize(cameraPosition.sub(positionWorld));
  const right = normalize(cross(aDir, toCam));
  const normal = normalize(right.mul(aSide.mul(0.92)).add(toCam.mul(sqrt(max(float(1).sub(aSide.mul(aSide).mul(0.85)), 0.05)))));
  const wide = max(float(1), length(cameraPosition.sub(positionWorld)).mul(E.pixelAngle).mul(minPx).div(aRad));
  return { position, normal, wide, aSide, aRad, aSeed: attribute('aSeed', 'float'), aAlong: attribute('aAlong', 'float') };
}

export async function makeTree(E, scene, hall) {
  const { u, sun, sunAt, litZone, lightAt, envAt, ways, n2, SUNC, AMB, PALE, GOLDL, VOID0, VOID1 } = hall;
  const FULL = E.Q.full;
  const [rootsP, coneP] = await Promise.all([loadPiece(DIR + 'roots.bin'), loadPiece(DIR + 'cone.bin')]);
  const rand = dice(7031977);
  const rv = () => new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize();
  const Y = new THREE.Vector3(0, 1, 0);

  /* ───────── where the four great horns hang: turned toward the side you arrive on, left to right ───────── */
  const stations = [-58, -20, 20, 58].map((deg, k) => {
    const az = (deg * PI) / 180, dip = ((24 + (k % 2) * 5) * PI) / 180;
    const axis = new THREE.Vector3(Math.sin(az) * Math.cos(dip), -Math.sin(dip), Math.cos(az) * Math.cos(dip));
    const r = 0.72, len = SHAPES[1].len * r;
    const mouth = new THREE.Vector3(Math.sin(az) * 6.3, 6.6 + (k % 2) * 0.9, Math.cos(az) * 6.3);
    return { throat: mouth.clone().addScaledVector(axis, -len), axis, r, len, type: 1, station: k, mouth };
  });

  const wood = grow(rand, stations);

  /* ───────── the stems stand in the cone as a sheaf ───────── */
  // The tree is grown as it always was (the horns hang where they hung). What is drawn is that tree with the space
  // about the cone's mouth drawn in: everything below `free` is gathered toward the middle, wholly so at the mouth.
  const gather = (p) => {
    if (p.y >= MOUTH.free) return p;
    const r = Math.hypot(p.x, p.z);
    if (r < 1e-6) return p;
    const t = Math.min(1, Math.max(0, (p.y - MOUTH.y - 0.16) / (MOUTH.free - MOUTH.y - 0.16)));
    const k = t * t * (3 - 2 * t);
    const rin = MOUTH.r * Math.tanh(r / MOUTH.r);
    const r2 = rin + (r - rin) * k;
    return new THREE.Vector3((p.x * r2) / r, p.y, (p.z * r2) / r);
  };
  const gathered = (b) => {
    if (!b.pts.some((p) => p.y < MOUTH.free)) return b;
    const pts = [], rad = [];
    for (let i = 0; i < b.pts.length - 1; i++) {
      const a = b.pts[i], c = b.pts[i + 1];
      // (more points where it now bends)
      const n = a.y < MOUTH.free || c.y < MOUTH.free ? Math.max(1, Math.ceil(a.distanceTo(c) / 0.09)) : 1;
      for (let j = 0; j < n; j++) {
        pts.push(gather(a.clone().lerp(c, j / n)));
        rad.push(b.rad[i] + (b.rad[i + 1] - b.rad[i]) * (j / n));
      }
    }
    pts.push(gather(b.pts[b.pts.length - 1]));
    rad.push(b.rad[b.rad.length - 1]);
    return { ...b, pts, rad };
  };
  // and thin stems of the sheaf's own that end low in the crown, as in the picture (their own dice: the tree is not changed)
  const sheaf = [];
  {
    const r2 = dice(1977);
    for (let k = 0; k < 18; k++) {
      const az = k * 2.39996 + 0.5 * r2(), polar = ((2 + 11 * r2()) * PI) / 180;
      const r0 = 0.07 + 0.3 * Math.sqrt(r2());
      const p = new THREE.Vector3(Math.cos(az) * r0, 2.1, Math.sin(az) * r0);
      const d = new THREE.Vector3(Math.sin(polar) * Math.cos(az), Math.cos(polar), Math.sin(polar) * Math.sin(az));
      const len = 1.9 + 2.6 * r2(), rad0 = 0.017 + 0.016 * r2(), n = 9;
      const pts = [p.clone()], rad = [rad0];
      for (let i = 1; i <= n; i++) {
        d.x += (r2() - 0.5) * 0.09;
        d.z += (r2() - 0.5) * 0.09;
        d.normalize();
        p.addScaledVector(d, len / n);
        pts.push(p.clone());
        rad.push(rad0 * (1 - 0.6 * (i / n)));
      }
      sheaf.push({ pts, rad, level: 1, seed: r2() });
      // two or three fine shoots near its top
      for (let j = 0; j < 2 + (r2() < 0.5 ? 1 : 0); j++) {
        const i = n - 1 - Math.floor(r2() * 3);
        const a2 = r2() * 2 * PI, tilt = 0.35 + 0.5 * r2();
        const kd = new THREE.Vector3(Math.sin(tilt) * Math.cos(a2), Math.cos(tilt), Math.sin(tilt) * Math.sin(a2));
        const q = pts[i].clone(), kp = [q.clone()], kr = [rad[i] * 0.5];
        const kl = 0.5 + 0.7 * r2();
        for (let e = 1; e <= 4; e++) {
          kd.x += (r2() - 0.5) * 0.3;
          kd.z += (r2() - 0.5) * 0.3;
          kd.normalize();
          q.addScaledVector(kd, kl / 4);
          kp.push(q.clone());
          kr.push(Math.max(0.0016, rad[i] * 0.5 * (1 - 0.8 * (e / 4))));
        }
        sheaf.push({ pts: kp, rad: kr, level: 3, seed: r2() });
      }
    }
  }
  const drawn = [...wood, ...sheaf].map(gathered);

  /* ───────── stems and boughs ───────── */
  {
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    const bark = n2(vec2(uv().x.mul(9), uv().y.mul(1.6))).mul(0.6).add(n2(vec2(uv().x.mul(26), uv().y.mul(9))).mul(0.4));
    const albedo = mix(C('#8E6E42'), C('#D2AE70'), bark);
    const solid = albedo.mul(lightAt(p, normalWorld));
    const line = fineLine(uv().x.mul(5), 0.2);
    // (in the golden light the tree is the brightest thing there is: white at its heart)
    m.colorNode = ways(solid, VOID0.mul(0.35), COL.black.add(COL.line.mul(line.line.mul(line.dim)).mul(0.55)), PALE.mul(3.2));
    scene.add(new THREE.Mesh(tubes(drawn.filter((b) => b.level <= 1)), m));
  }
  /* ───────── twigs ───────── */
  {
    const g = ribbonGeometry(drawn.filter((b) => b.level >= 2));
    const rb = ribbonNodes(E, 0.6);
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    m.positionNode = rb.position;
    m.normalNode = transformNormalToView(rb.normal);
    const p = positionWorld;
    const albedo = mix(C('#BC8E4C'), C('#E6BE80'), rb.aSeed);
    // (a twig widened to be seen at all is drawn a little dimmer, as so thin a thing would be)
    const thin = float(1).div(sqrt(rb.wide)).mul(0.4).add(0.6);
    const solid = albedo.mul(lightAt(p, rb.normal, sunAt(p, 1))).mul(thin);
    const fibre = VOID0.mul(0.3);
    m.colorNode = ways(solid, fibre, COL.line.mul(thin.mul(0.34)), PALE.mul(1.6));
    // (in the dream most of the twigs are gone: what is left are dark fibres among the masks, which must be seen)
    m.opacityNode = step(u.way.y.mul(0.82), rb.aSeed);
    m.alphaTest = 0.5;
    const twigs = new THREE.Mesh(g, m);
    twigs.frustumCulled = false;
    scene.add(twigs);
  }

  /* ───────── the horns ───────── */
  // where they hang: on the boughs' side shoots, clear of each other
  const horns = [...stations];
  {
    const spots = [];
    for (const b of wood) if (b.level === 2 || b.level === 3) spots.push(b.pts[1 + Math.floor(rand() * (b.pts.length - 1))]);
    for (let i = spots.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [spots[i], spots[j]] = [spots[j], spots[i]];
    }
    const WANT = 520;
    for (const sp of spots) {
      if (horns.length >= WANT + 4) break;
      // (not at the crown's outermost: there the twigs go on alone, as in the picture)
      if (sp.y < 3.5 || Math.hypot(sp.x, sp.z) < 0.9 || sp.distanceTo(TREE.C) > 6.9) continue;
      const r = 0.19 + 0.5 * Math.pow(rand(), 2.1);
      const type = rand() < 0.52 ? 0 : rand() < 0.4 ? 1 : 2; // most are plain cones, as in the picture; then cups, then bells
      const len = SHAPES[type].len * r;
      const out = sp.clone().sub(TREE.C).normalize();
      const axis = out.multiplyScalar(0.55).addScaledVector(rv(), 0.85).add(new THREE.Vector3(0, -0.2, 0)).normalize();
      const mid = sp.clone().addScaledVector(axis, len * 0.5);
      if (mid.y - r < 2.9) continue;
      let ok = true;
      for (const h of horns) {
        const hm = h.mid ?? (h.mid = h.throat.clone().addScaledVector(h.axis, h.len * 0.5));
        if (hm.distanceTo(mid) < (h.r + r) * (h.station !== undefined ? 1.5 : 1.02)) { ok = false; break; }
      }
      if (ok) horns.push({ throat: sp.clone(), axis, r, len, type, mid });
    }
  }
  for (const h of horns) h.mouth = h.mouth ?? h.throat.clone().addScaledVector(h.axis, h.len);

  /**
   * Polished metal, as the hall and the low sun make it look: the hall mirrored from where the thing hangs, the
   * sun's own glare, and on the inside the gold of light thrown from wall to wall. `inner`: what else its inside shows.
   */
  const hotU = { at: uniform(new THREE.Vector4(0, -100, 0, 1)), k: uniform(0) }; // the horn a thought is being followed back to
  const polished = (seedNode, inner = null, windNode = null) => {
    const p = positionWorld;
    const V = normalize(cameraPosition.sub(p));
    const N = normalWorld;
    const Rv = reflect(V.negate(), N);
    const sunny = sunAt(p);
    const facing = max(dot(N, V), 0);
    const fres = pow(float(1).sub(facing), 4);
    const inside = step(faceDirection, 0); // (the turned shape's own face is its outside)
    // what it mirrors: the hall, and the sunlit crown where it looks into the tree (hall.js, envAt); and, hung
    // among twigs and other horns, a little of their gold from every side, with a few twigs as thin bright lines
    const twigsSeen = pow(float(1).sub(abs(mx_noise_float(Rv.mul(4.2).add(seedNode.mul(37))))), 14);
    const others = SUNC.mul(vec3(1.0, 0.8, 0.5)).mul(litZone(p)).mul(twigsSeen.mul(0.5).mul(inside.oneMinus()).add(0.16));
    const env = envAt(p, Rv, 0.35, 1.7).add(others);
    const tint = mix(mix(vec3(1.0, 0.8, 0.5), vec3(1.0, 0.87, 0.62), seedNode.mul(0.7)), vec3(1, 0.97, 0.9), fres);
    const sd = max(dot(Rv, sun), 0);
    const glare = SUNC.mul(sunny).mul(pow(sd, 260).mul(22).add(pow(sd, 18).mul(0.38)));
    // inside, the sun is thrown from wall to wall and fills the horn with gold, deepest at the throat
    const depth = uv().y;
    const fill = SUNC.mul(vec3(1.0, 0.82, 0.5)).mul(sunny).mul(max(dot(N, sun), 0).mul(0.9).add(0.35)).mul(depth.mul(0.7).add(0.3)).mul(inside).mul(1.25);
    let solid = env.mul(tint).mul(inside.mul(-0.35).add(1)).add(glare).add(fill);
    // (a great horn shows its station deep in its throat, as an eye its pupil)
    if (inner) solid = mix(solid, inner, inside.mul(smoothstep(0.62, 0.3, depth)));
    // the horn a thought is followed back to: rings of light run up its inside from the throat, widening
    const pulse = fineLine(depth.mul(13).sub(u.t.mul(0.7)), 0.07);
    const hot = smoothstep(hotU.at.w, hotU.at.w.mul(0.85), length(p.sub(hotU.at.xyz))).mul(hotU.k).mul(inside);
    solid = solid.add(COL.glow.mul(pulse.line.mul(pulse.dim)).mul(hot).mul(depth.mul(0.6).add(0.3)).mul(0.8));
    // pattern: wound in fine gold thread, as the spheres of reference 01
    const wound = fineLine(windNode ?? uv().y.mul(26).add(uv().x.mul(2)), 0.16);
    const pat = COL.black.mul(1.3).add(COL.lit.mul(wound.line.mul(wound.dim)).mul(inside.mul(-0.5).add(0.9)));
    const lightC = mix(GOLDL, PALE, facing).mul(inside.mul(0.3).add(1.25));
    const dream = mix(VOID0, VOID1, facing.mul(0.6)).mul(0.6);
    return ways(solid, dream, pat, lightC);
  };
  const turned = SHAPES.map((s) => new THREE.LatheGeometry(s.pts.map(([r, y]) => new THREE.Vector2(r, y)), 40));
  /** In the dream the horns are gone (masks.js hangs faces in their places): they thin away as it comes. */
  const goesInDream = (m) => {
    const grainy = E.Q.full ? interleavedGradientNoise(screenCoordinate.add(u.frame.mul(5.588238))) : float(0.5);
    m.opacityNode = step(grainy, float(1).sub(u.way.y.mul(1.25)));
    m.alphaTest = 0.5;
    return m;
  };
  const hornMeshes = [];
  {
    const m = goesInDream(new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }));
    m.colorNode = polished(hash(instanceIndex.add(3)));
    const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
    for (let type = 0; type < 3; type++) {
      const mine = horns.filter((h) => h.type === type && h.station === undefined);
      const mesh = new THREE.InstancedMesh(turned[type], m, mine.length);
      mine.forEach((h, i) => {
        q.setFromUnitVectors(Y, h.axis);
        mesh.setMatrixAt(i, mx.compose(h.throat, q, sc.setScalar(h.r)));
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.frustumCulled = false;
      scene.add(mesh);
      hornMeshes.push(mesh);
    }
  }
  // the four great horns: each listens to another station, and shows it in its mouth
  const stationU = stations.map(() => uniform(0)); // how strongly each is being listened to
  {
    const q = uv();
    const ringsIn = (k) => fineLine(q.y.mul(18).sub(u.t.mul(0.35)), 0.2);
    const inners = [
      null, // the hall as it is: plain polished metal
      // the painted dream: teal with a slow curl of ember and gold
      mix(C('#0E3A44'), C('#C9772B'), smoothstep(0.35, 0.8, n2(vec2(q.x.mul(6).add(q.y.mul(2.5)).add(u.t.mul(0.02)), q.y.mul(3))))).mul(q.y.mul(0.8).add(0.25)),
      // pure pattern: gold thread on black
      COL.black.add(COL.lit.mul(ringsIn(2).line.mul(ringsIn(2).dim)).mul(0.9)),
      // golden light
      mix(C('#F0D48C'), C('#FFF1CF'), q.y.oneMinus()).mul(q.y.oneMinus().mul(1.6).add(0.7)),
    ];
    stations.forEach((s, k) => {
      const m = goesInDream(new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }));
      const lit = stationU[k];
      let inner = inners[k];
      if (inner) inner = inner.mul(lit.mul(1.0).add(0.35));
      const pulse = fineLine(q.y.mul(9).sub(u.t.mul(0.5)), 0.12);
      const heard = COL.glow.mul(pulse.line.mul(pulse.dim)).mul(step(faceDirection, 0)).mul(lit).mul(0.9);
      m.colorNode = polished(float(0.13 + 0.21 * k), inner).add(heard.mul(u.way.x.add(u.way.y).add(u.way.z)));
      const mesh = new THREE.Mesh(turned[1], m);
      mesh.position.copy(s.throat);
      mesh.quaternion.setFromUnitVectors(Y, s.axis);
      mesh.scale.setScalar(s.r);
      scene.add(mesh);
      s.mesh = mesh;
    });
  }

  /* ───────── its foot: the steel cone held up on a heap of roots (made and lit in Blender) ───────── */
  {
    const p = positionWorld, N = normalWorld;
    const c0 = attribute('c0', 'vec4'), c1 = attribute('c1', 'vec4');
    const sunD = c1.x.mul(c1.x); // how much of the low sun reaches the point, and how squarely
    const back = c1.y.mul(c1.y).mul(0.5); // what comes back to it from the lit floor and the wood about it
    const sky = c1.z; // how much of the hall it sees
    const ca = c0.z.mul(2).sub(1), sa = c0.w.mul(2).sub(1); // where round the limb (or the cone) the point is
    // the same light the hall gives everything, with Blender's shadows in it: the sun through the openings and
    // past the crown; the light thrown back, warm; the hall's own teal, as far as the point sees the hall
    const sunny = sunAt(p, 0, true);
    const tow = dot(N.xz, vec2(sun.x, sun.z)).mul(0.5).add(0.5);
    // (in among the wood the shade is the wood's own brown more than the hall's teal)
    const shade = mix(C('#5A4634'), AMB, sky.mul(0.75).add(0.1));
    const lit = SUNC.mul(sunD).mul(sunny).mul(4.0)
      .add(SUNC.mul(vec3(1.0, 0.68, 0.4)).mul(back).mul(litZone(p)).mul(5.0))
      .add(shade.mul(N.y.mul(0.22).add(0.78)).mul(tow.mul(0.55).add(0.6)).mul(sky).mul(1.25));

    // the roots and branches: bark in each limb's own brown, furrowed along its length; bare wood; sawn ends
    {
      const m = new THREE.MeshBasicNodeMaterial();
      const tone = c0.x, what = c0.y, along = c1.w.mul(8);
      const round = vec3(ca, sa, 0);
      const at = (kr, ka, shift) => round.mul(kr).add(vec3(0, 0, along.mul(ka))).add(tone.mul(shift));
      // (furrows run along a limb: the bark changes quickly round it and slowly along it)
      const streak = n2(at(1.3, 0.6, 40)).mul(0.55).add(n2(at(4.5, 2.6, 17)).mul(0.45));
      const furrow = pow(float(1).sub(abs(mx_noise_float(at(1.7, 2.6, 9)))), 7);
      const fine = n2(at(7, 38, 3));
      const patch = smoothstep(0.55, 0.75, n2(at(0.8, 1.1, 61))); // paler where the bark has weathered or come away
      const barkC = mix(mix(C('#3C271B'), C('#8A6240'), tone), C('#A08A6C'), patch.mul(0.5))
        .mul(streak.mul(0.7).add(0.62)).mul(fine.mul(0.3).add(0.85)).mul(float(1).sub(furrow.mul(0.62)));
      const bareC = mix(C('#A4835A'), C('#D6BD92'), streak).mul(fine.mul(0.16).add(0.92)).mul(float(1).sub(furrow.mul(0.2)));
      const rings = fineLine(length(vec2(ca, sa)).mul(5), 0.25);
      const cutC = C('#D8C097').mul(float(1).sub(rings.line.mul(rings.dim).mul(0.25)));
      const albedo = mix(mix(barkC, bareC, step(0.25, what)), cutC, step(0.75, what));
      const line = fineLine(atan(sa, ca).div(2 * PI).mul(3), 0.3);
      m.colorNode = ways(albedo.mul(lit), VOID0.mul(0.28), COL.black.add(COL.line.mul(line.line.mul(line.dim)).mul(0.5)), PALE.mul(1.4));
      scene.add(new THREE.Mesh(rootsP.geo, m));
    }

    // the cone: spun steel. Its fine grooves run round it, so what it mirrors is drawn out up and down its slope
    // (two looks, each frame at other tilts; the picture's smoothing over time makes one soft streak of them)
    {
      const m = new THREE.MeshBasicNodeMaterial();
      const V = normalize(cameraPosition.sub(p));
      const part = c0.y; // 0 its outside, 0.5 its inside, 1 the pipe under it
      const outside = step(part, 0.25);
      const slope = normalize(cross(N, cross(vec3(0, 1, 0), N))); // (up the slope)
      const jit = FULL ? interleavedGradientNoise(screenCoordinate.add(u.frame.mul(5.588238))) : float(0.5);
      let seen = vec3(0, 0, 0);
      for (const k of [-0.5, 0.5]) seen = seen.add(envAt(p, reflect(V.negate(), normalize(N.add(slope.mul(jit.sub(0.5).add(k).mul(0.3))))), FULL ? 0.5 : 1.6, 1.4));
      seen = seen.div(2);
      const facing = max(dot(N, V), 0);
      const fres = pow(float(1).sub(facing), 4);
      // (turned on a lathe: faint bands round it, and soft streaks where it was polished)
      const band = n2(vec2(c0.x.mul(140), 0.5)).mul(0.1).add(0.95).mul(n2(vec3(ca.mul(5), sa.mul(5), c0.x.mul(1.2))).mul(0.22).add(0.86));
      const Rv = reflect(V.negate(), N);
      const sd = max(dot(Rv, sun), 0);
      const glare = SUNC.mul(sunAt(p)).mul(pow(sd, 90).mul(5).add(pow(sd, 12).mul(0.5)));
      const steel = seen.mul(mix(vec3(0.93, 0.9, 0.84), vec3(1, 0.98, 0.94), fres)).mul(band).mul(1.12).add(glare);
      // its inside and the pipe see only the roots and the floor under them
      const shade = C('#6A6F68').mul(lit.mul(1.4));
      const solid = mix(shade, steel, outside);
      const wound = fineLine(p.y.mul(21), 0.16);
      const pat = COL.black.mul(1.3).add(COL.lit.mul(wound.line.mul(wound.dim)).mul(outside.mul(0.5).add(0.4)));
      const lightC = mix(GOLDL, PALE, facing).mul(1.25);
      m.colorNode = ways(solid, mix(VOID0, VOID1, facing.mul(0.6)).mul(0.6), pat, lightC);
      scene.add(new THREE.Mesh(coneP.geo, m));
    }
  }

  return { wood, horns, stations, stationU, hotU, hornMeshes, SHAPES };
}
