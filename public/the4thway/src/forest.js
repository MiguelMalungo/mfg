import * as THREE from 'three';
import { fbm, noise2, rng, painted } from './textures.js';
import { mergeGeos } from './monuments.js';
import { forestGround, ferns } from './floor.js';
import { buildGates } from './gates.js';
import { buildHollow } from './hollow.js';
import { buildAir } from './air.js';
import { TILE_U, TILE_V, lampUniforms, woodShared, forestBark, swap } from './bark.js';
import { LIMB, tube, coarseIndex, curveTube, grow, forkDir, limbOf } from './wood.js';
import { giveWay } from './give-way.js';

/*
 * The root tree and its forest (body), after the owner's reference film of 2026-11-28
 * (refs/forest-film-*.jpg): a flooded wood.
 *
 *  - A channel of dark water runs from the plain to the root tree, between two low banks of rock and root.
 *  - On the banks stand huge twisted trees. They lean over the water and their limbs meet overhead,
 *    so the channel is a tunnel; behind them more trees stand in rows, each fainter in the mist.
 *  - Teal mist fills the air (the fog and the sky are set in world.js), brightest round the hollow
 *    that shines at the far end.
 *  - Veins of light climb the roots and the feet of the trunks: a fine web, with brighter main veins.
 *  - Moss hangs from the limbs; small lamps stand on rocks by the water; gold leaves lie on it.
 *
 * The chapter's play is unchanged: four walls of roots across the channel that rise and sink with the
 * tree's breath, and the hollow at its foot.
 *
 * Everything is generated in code. Trees, roots and gates are one merged mesh; the banks and rocks
 * another; moss and leaves are instanced.
 */

const UP = new THREE.Vector3(0, 1, 0);

const hdr = (r, g, b, k) => new THREE.Color(r * k, g * k, b * k);
const NONE = [];
const smooth01 = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/* ───────────────────────── textures ───────────────────────── */

/** Hanging moss: a few ragged wisps of different lengths, each tapering to a point. */
const mossTexture = () => {
  const W = 128, H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const r = rng(61);
  g.fillStyle = '#fff';
  g.strokeStyle = '#fff';
  g.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    const x0 = 12 + ((k + r() * 0.8) / 6) * (W - 24);
    const len = H * (0.25 + 0.72 * Math.pow(r(), 0.7));
    const w0 = 3 + r() * 5;
    const amp = 3 + r() * 7, f = 0.012 + r() * 0.02, ph = r() * 6.28;
    // the body of the wisp: a ragged shape that thins as it falls
    g.beginPath();
    const n = 30;
    const edge = (side) => {
      for (let s = 0; s <= n; s++) {
        const t = side > 0 ? s / n : 1 - s / n;
        const y = t * len;
        const w = w0 * Math.pow(1 - t, 0.75) * (0.7 + 0.6 * r());
        const x = x0 + amp * Math.sin(y * f + ph) * t + side * w;
        if (side > 0 && s === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
    };
    edge(1);
    edge(-1);
    g.closePath();
    g.fill();
    // a few loose threads beside it
    for (let m = 0; m < 3; m++) {
      const lx = x0 + (r() - 0.5) * w0 * 3.2, ll = len * (0.3 + 0.6 * r());
      g.lineWidth = 1.6 + r() * 1.6;
      g.beginPath();
      g.moveTo(lx, 0);
      g.quadraticCurveTo(lx + (r() - 0.5) * 12, ll * 0.5, lx + (r() - 0.5) * 10, ll);
      g.stroke();
    }
  }
  const t = painted(c);
  t.anisotropy = 4;
  return t;
};

/**
 * A spray of bare twigs, rooted at the middle of the bottom edge: the fine ends of the branches,
 * drawn once and hung on flat cards high in the canopy (where no one sees that they are flat).
 */
const sprayTexture = (seed) => {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const r = rng(seed);
  g.strokeStyle = '#fff';
  g.lineCap = g.lineJoin = 'round';
  const twig = (x, y, ang, len, w, depth) => {
    const n = Math.max(3, Math.round(len / 14));
    let curl = (r() - 0.5) * 0.22;
    const kids = [];
    for (let s = 0; s < n; s++) {
      const t = s / n;
      const nx = x + Math.cos(ang) * 14, ny = y - Math.sin(ang) * 14;
      g.lineWidth = Math.max(2.2, w * (1 - 0.8 * t));
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(nx, ny);
      g.stroke();
      x = nx;
      y = ny;
      // old twigs wander, and curl at the end
      ang += curl + (r() - 0.5) * 0.24 + (t > 0.7 ? curl * 3 : 0);
      if (r() < 0.06) curl = (r() - 0.5) * 0.3;
      if (depth > 0 && s > 1 && r() < 0.34) kids.push([x, y, ang + (r() < 0.5 ? -1 : 1) * (0.45 + r() * 0.7), len * (0.4 + r() * 0.35) * (1 - t * 0.5), w * 0.62]);
    }
    for (const k of kids) twig(k[0], k[1], k[2], k[3], k[4], depth - 1);
  };
  for (let k = 0; k < 3; k++) twig(S / 2 + (r() - 0.5) * 30, S - 4, Math.PI / 2 + (k - 1) * 0.55 + (r() - 0.5) * 0.3, 300 + r() * 120, 11, 3);
  const t = painted(c);
  t.anisotropy = 4;
  return t;
};

/**
 * A whole tree as a dark shape, for the wood beyond the wood: a crooked trunk that breaks into crooked limbs, and they
 * into others, until they fill the air (as behind the trees in refs/forest-film-1.jpg). Only ever seen through mist.
 */
const farTreeTexture = (seed) => {
  const W = 512, H = 768;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const r = rng(seed);
  g.strokeStyle = '#fff';
  g.lineCap = 'round';
  const limb = (x, y, ang, len, w, depth) => {
    const n = Math.max(4, Math.round(len / 9));
    let bend = (r() - 0.5) * 0.3;
    for (let s = 0; s < n; s++) {
      const t = s / n, nx = x + Math.cos(ang) * 9, ny = y - Math.sin(ang) * 9;
      g.lineWidth = Math.max(1.5, w * (1 - 0.72 * t) * (1 + 0.2 * Math.sin(s * 1.7 + ang)));
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(nx, ny);
      g.stroke();
      (x = nx), (y = ny);
      ang += bend + (r() - 0.5) * 0.2;
      // (it keeps inside the picture: it turns back before the edge, or ends)
      const ex = (x - W / 2) / (W / 2), ey = 1 - y / H;
      if (Math.abs(ex) > 0.62) ang += Math.sign(ex) * (Math.cos(ang) * Math.sign(ex) > 0 ? 0.32 : 0) * (Math.sin(ang) >= 0 ? 1 : -1);
      if (Math.abs(ex) > 0.95 || ey > 0.97 || y > H) return;
      if (r() < 0.16) bend = -bend * (0.6 + r() * 0.7); // it turns back on itself
      ang += (Math.PI / 2 - ang) * (depth > 2 ? 0.05 : 0.012);
      if (depth > 0 && t > (depth > 3 ? 0.3 : 0.12) && r() < (depth > 3 ? 0.34 : 0.27)) limb(x, y, ang + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.8), len * (0.42 + r() * 0.3), w * (1 - 0.6 * t) * 0.58, depth - 1);
    }
  };
  // its foot, spread
  for (let k = -2; k <= 2; k++) limb(W / 2 + k * 5, H - 40, -Math.PI / 2 + k * 0.62, 50, 16, 0);
  limb(W / 2, H - 4, Math.PI / 2 + (r() - 0.5) * 0.25, 400, 34, 4);
  const t = painted(c);
  t.anisotropy = 4;
  return t;
};

/* ───────────────────────── geometry ───────────────────────── */

/** A boulder: a ball pushed about by noise and broken along flat faces, whose edges the water has not rounded yet. */
const rockGeometry = (seed, sx, sy, sz, detail = 12) => {
  const geo = new THREE.SphereGeometry(1, Math.round(detail * 2.1), Math.round(detail * 1.5));
  const pp = geo.attributes.position;
  const r = rng(Math.floor(seed * 7919) + 3);
  const cuts = [];
  for (let k = 0; k < 15; k++) {
    const n = new THREE.Vector3(r() - 0.5, r() * 0.85 + 0.05, r() - 0.5).normalize(); // (its underside stays round, and in the ground)
    cuts.push([n, (k < 5 ? 0.5 : 0.66) + r() * 0.26]);
  }
  const v = new THREE.Vector3(), face = new Array(pp.count).fill(null);
  for (let i = 0; i < pp.count; i++) {
    v.fromBufferAttribute(pp, i).normalize();
    // (the ball's seam and poles read the same noise from both sides: it is a noise of the direction)
    const k = 1 + (fbm(v.x * 1.5 + seed, v.y * 1.5 + v.z * 1.9 + seed * 0.7, 3) - 0.5) * 0.8;
    // (below its middle it goes straight down into the ground: no rock shows its underside)
    if (v.y < 0) {
      const wide = 1 / Math.max(0.5, Math.sqrt(1 - v.y * v.y));
      (v.x *= wide), (v.z *= wide), (v.y *= 2);
    }
    v.multiplyScalar(k);
    for (const [n, d] of cuts) {
      const over = v.dot(n) - d;
      if (over > 0) v.addScaledVector(n, -over * 0.98), (face[i] = n);
    }
    v.multiplyScalar(1 + (noise2(v.x * 5.1 + v.z * 3.3 + seed, v.y * 4.7 - seed + v.z) - 0.5) * 0.09);
    pp.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
  }
  geo.computeVertexNormals();
  // a broken face is flat, and its edge is an edge: smoothed over, every rock was a pebble
  const nn = geo.attributes.normal, w = new THREE.Vector3();
  for (let i = 0; i < pp.count; i++) {
    if (!face[i]) continue;
    w.set(face[i].x / sx, face[i].y / sy, face[i].z / sz).normalize();
    v.fromBufferAttribute(nn, i).multiplyScalar(0.3).addScaledVector(w, 0.7).normalize();
    nn.setXYZ(i, v.x, v.y, v.z);
  }
  return geo;
};

/* ───────────────────────── the forest ───────────────────────── */

export const buildTree = async ({ scene, pos, glowTex, stoneMaterial, normalMap, updaters, colliders, hush = { value: 1 }, depthFirst = true, lite = false }) => {
  const g = new THREE.Group();
  g.name = 'forest';
  g.position.copy(pos);
  const r = rng(23);
  const late = []; // none of this can be made out from where the game begins: the first picture does not wait for it (main.js)
  // the wood, tree by tree: { a, o: where it stands (along and across the channel), geos }
  const woods = [];
  let geos = null;
  const tree = (a, o, own = false) => woods.push({ a, o, own, geos: (geos = []) });
  // The channel runs from the tree out to the plain: `out` along it, `across` to its right as you leave.
  // It runs almost due south. (It used to aim at the player's starting point, which laid its west bank
  // across the lotus avenue's outer towers and its mouth across the sleepers' outer circles.)
  const out = new THREE.Vector3(6, 0, 184).normalize();
  const across = new THREE.Vector3().crossVectors(UP, out);
  const pathA = Math.atan2(out.x, out.z); // (turned by this, a thing's x lies across the channel and its z runs out of the forest)
  const shared = woodShared(pos, out);
  const bark = forestBark(shared, 0.75, { near: !lite });
  /** A point given along the channel (metres from the tree) and across it, in the group's own space. */
  const at = (along, off, y = 0) => new THREE.Vector3().addScaledVector(out, along).addScaledVector(across, off).setY(y);

  /* ── the lie of the land: water in the channel and round the root tree, low banks under the trees ── */
  const chanW = (a) => 5.2 + 0.8 * Math.sin(a * 0.21 + 1.3) + 0.45 * Math.sin(a * 0.47 + 0.4) + Math.max(0, a - 84) * 0.4; // half-width of the water
  const mounds = []; // [along, across, height, radius]: the ground heaped at the feet of the great trees
  const landAt = (a, o) => {
    const ao = Math.abs(o), d = Math.hypot(a, o);
    const ringLand = 1 - smooth01((d - 48) / 12);
    const corridor = a > 0 ? (1 - smooth01((ao - 30) / 12)) * (1 - smooth01((a - 87) / 9)) : 0;
    let L = Math.max(ringLand, corridor);
    if (a > 0) L *= smooth01((ao - chanW(a) + 1.2) / 2.4);
    // (no ground under the lotus avenue's towers, to the west)
    const xw = pos.x + out.x * a + across.x * o, zw = pos.z + out.z * a + across.z * o;
    L *= Math.max(smooth01((xw - 48) / 7), smooth01((zw + 88) / 8));
    return L * smooth01((d - 15.5) / 3.5);
  };
  /** Whether a tree may stand here: not among the lotus avenue's towers. */
  const clearOfAvenue = (a, o) => pos.x + out.x * a + across.x * o > 52 || pos.z + out.z * a + across.z * o > -84;
  const groundLocal = (a, o) => {
    const L = landAt(a, o);
    if (L <= 0) return -0.6;
    let h = -0.6 + L * (1.25 + 0.7 * (fbm(a * 0.13 + 4, o * 0.13 + 9, 3) - 0.5));
    for (const [ma, mo, mh, mr] of mounds) {
      const d2 = (a - ma) * (a - ma) + (o - mo) * (o - mo);
      if (d2 < mr * mr * 6) h += mh * Math.exp(-d2 / (mr * mr)) * L;
    }
    return h;
  };

  /** A trunk runs out into a point: seen from the plain, a flat top looked sawn off. */
  const endOf = (t) => (t < 0.72 ? 1 : Math.max(0.18, 1 - Math.pow((t - 0.72) / 0.28, 1.5)));

  /* ── where the trees stand ── */
  const heroes = [];
  for (const a0 of [20, 32, 44, 56, 68, 80, 91]) {
    for (const side of [-1, 1]) {
      const a = a0 + (r() - 0.5) * 2.4;
      heroes.push({ a, o: side * (8.9 + r() * 1.2), side, H: 16 + r() * 6, lean: 3 + r() * 2.5, rb: 1.5 + r() * 0.6 });
    }
  }
  for (const T of heroes) mounds.push([T.a, T.o, 0.55, 3.8]);
  let backs = [];
  for (const side of [-1, 1]) {
    for (let a = 13 + r() * 4; a < 97; a += 8 + r() * 3.5) backs.push({ a, o: side * (18.5 + r() * 6), H: 14 + r() * 7, rb: 0.95 + r() * 0.5 });
    for (let a = 16 + r() * 6; a < 94; a += 11 + r() * 6) backs.push({ a, o: side * (29 + r() * 9), H: 13 + r() * 8, rb: 0.85 + r() * 0.5 });
  }
  // and a looser ring all round the root tree, so it stands in a wood
  for (let i = 0; i < 30; i++) {
    const ang = r() * Math.PI * 2;
    if (Math.abs(((ang - pathA + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.75) continue;
    const d = 27 + r() * 30;
    const p = new THREE.Vector3(Math.sin(ang) * d, 0, Math.cos(ang) * d);
    backs.push({ a: p.dot(out), o: p.dot(across), H: 14 + r() * 9, rb: 0.95 + r() * 0.6 });
  }

  backs = backs.filter((T) => clearOfAvenue(T.a, T.o));

  const mossPts = []; // [x, y, z, length]: where moss hangs
  const sprays = []; // [x, y, z, yaw, size]: where a spray of twigs grows
  const still = new THREE.Vector3(), nowhere = [];
  const hang = (L, from, chance, moved = nowhere) => {
    for (let i = from; i < L.pts.length; i += 2) {
      const p = L.pts[i];
      if (p.y < 5 || r() > chance) continue;
      const m = moved[i] ?? still;
      const long = Math.min(p.y - 2.6, 0.8 + r() * r() * 3.6);
      // (none on the thin ends at the top: from the plain it hung there in the empty sky)
      mossPts.push([p.x + m.x, p.y + m.y - L.rad[i] * 0.6, p.z + m.z, p.y > 11 && L.rad[i] < 0.12 ? 0.01 : long]);
    }
  };
  const tangentAt = (L, i) => new THREE.Vector3().subVectors(L.pts[Math.min(L.pts.length - 1, i + 1)], L.pts[Math.max(0, i - 1)]).normalize();
  /** Sprays of twigs along a limb, from `from` (0..1) to its tip. */
  const spray = (L, count, from, size, moved = nowhere) => {
    for (let k = 0; k < count; k++) {
      const i = Math.min(L.pts.length - 1, Math.round((from + (1 - from) * (count > 1 ? k / (count - 1) : 1)) * (L.pts.length - 1)));
      const p = L.pts[i];
      if (p.y < 6) continue;
      const tg = tangentAt(L, i), m = moved[i] ?? still;
      sprays.push([p.x + m.x, p.y + m.y, p.z + m.z, Math.atan2(tg.x, tg.z) + Math.PI / 2 + (r() - 0.5) * 1.6, size * (0.75 + r() * 0.5)]);
    }
  };
  /** A limb seen from some way off keeps a width its tip can be seen by, or the twigs at its end hang in the empty sky. */
  const seenThin = (w, q, all) => Math.max(w, 0.05 * (1 - q / all.length));
  /** Where a root comes out of its trunk the light on it runs over from the trunk's, or the line where they meet shows as a cut. */
  const flowInto = (geo, pts, rad, shape, perM, y0) => {
    const p = geo.attributes.position, nn = geo.attributes.normal, v = new THREE.Vector3(), n_ = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      const row = Math.round((p.getY(i) - y0) * perM);
      if (row < 1 || row >= pts.length - 1) continue;
      const C = pts[row];
      v.set(p.getX(i) - C.x, 0, p.getZ(i) - C.z);
      const d = v.length() || 1, k = 1 - smooth01((d - rad[row] * shape(Math.atan2(-v.z, v.x), row)) / 0.5);
      if (k <= 0) continue;
      const flare = (rad[row - 1] - rad[row + 1]) * perM * 0.5;
      n_.set(v.x / d, flare, v.z / d).normalize().multiplyScalar(k * 0.9);
      v.fromBufferAttribute(nn, i).multiplyScalar(1 - k * 0.9).add(n_).normalize();
      nn.setXYZ(i, v.x, v.y, v.z);
    }
  };
  const r4 = rng(8807);
  /** Real twigs at a limb's end, where it hangs low enough to be looked at. */
  const twigsOn = (D) => {
    const n = D.pts.length;
    if (D.pts[n - 1].y > 9.5) return;
    for (let k = 0; k < 4; k++) {
      const i = Math.min(n - 2, Math.round(n * (0.62 + 0.11 * k)));
      const tg = new THREE.Vector3().subVectors(D.pts[i + 1], D.pts[i - 1]).normalize();
      const G = grow(r4, D.pts[i], forkDir(r4, tg, 0.5 + r4() * 0.6), 0.9 + r4() * 1.3, Math.max(0.018, D.rad[i] * 0.55), 0.006, { step: 0.22, wander: 0.9, curl: 1.5, droop: 0.2, floor: 4.0 });
      geos.push(tube(G.pts, G.rad, 4, 1, null, LIMB));
    }
  };
  const r2 = rng(4021); // for whatever was added later: the numbers of `r` decide the approved wood
  const raised = []; // [x, z, thickness]: where they are still above it, by their trunk (no rock lies on one)
  const laid = []; // [x, z, thickness]: where roots lie on the ground (no rock stands in one)
  /* ── the great trees of the banks ── */
  for (const T of heroes) {
    tree(T.a, T.o);
    const base = at(T.a, T.o, groundLocal(T.a, T.o));
    const leanDir = across.clone().multiplyScalar(-T.side).addScaledVector(out, (r() - 0.5) * 0.5).normalize();
    const N = Math.round(T.H / 0.36);
    const w1 = r() * 6.28, w2 = r() * 6.28, w3 = r() * 6.28;
    const pts = [], rad = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, y = t * T.H;
      const p = base.clone();
      p.y += y - 1.3; // it starts under the ground
      p.addScaledVector(leanDir, T.lean * Math.pow(t, 1.5));
      // the bends of an old trunk: a long S, and a shorter twist on top of it
      p.x += Math.sin(t * 5.2 + w1) * 1.25 * t + Math.sin(t * 13 + w3) * 0.3 * t;
      p.z += Math.cos(t * 4.1 + w2) * 1.25 * t + Math.cos(t * 11 + w3) * 0.3 * t;
      pts.push(p);
      rad.push(T.rb * (1 + 1.2 * Math.exp(-y / 1.6)) * (1 - 0.74 * Math.pow(t, 0.9)) * endOf(t));
    }
    r(); // (a number that is no longer needed: taken all the same, for it keeps the wood as it was approved)
    const lph = r() * 6.28, tw = (r() - 0.5) * 1.6;
    // the roots, first as numbers: each buttress of the trunk runs out into one of them
    const nr = 6 + Math.floor(r() * 3);
    const roots = [];
    for (let k = 0; k < nr; k++) roots.push({ a: (k / nr) * Math.PI * 2 + r() * 0.7, len: 2.6 + r() * 3.4, bend: (r() - 0.5) * 2.4, ph: r() * 6.28, rr: 0.55 + r() * 0.3 });
    const shape = (a, i) => {
      const y = (i / N) * T.H;
      const butt = Math.exp(-y / 2.3); // the buttresses die out by five or six metres up
      let fin = 0;
      for (const R of roots) {
        // (an angle round the tube, for a way over the ground: tube() starts at x and turns toward -z)
        const d = Math.atan2(Math.sin(a - R.a + Math.PI / 2 + y * 0.05), Math.cos(a - R.a + Math.PI / 2 + y * 0.05));
        fin = Math.max(fin, Math.exp(-((d / 0.36) ** 2)) * (0.75 + R.rr * 0.4));
      }
      // the rope-like twist of the wood, all the way up
      const turn = a * 6 + y * tw + lph + noise2(Math.cos(a) * 1.1 + lph, Math.sin(a) * 1.1 + y * 0.22) * 5;
      const rope = (1 - Math.abs(Math.sin(turn / 2)) * 1.6) * 0.1 * (0.5 + 0.5 * Math.min(1, y / 3)) + Math.sin(a * 15 - y * tw * 1.6 + lph * 2) * 0.02;
      const lump = (noise2(Math.cos(a) * 1.3 + lph, Math.sin(a) * 1.3 + y * 0.5) - 0.5) * 0.42;
      return 1 + butt * (fin * 0.8 - 0.22) + rope + lump * (1 - 0.5 * butt);
    };
    geos.push(tube(pts, rad, lite ? 24 : 38, Math.max(2, Math.round((2 * Math.PI * T.rb * 1.7) / TILE_V)), shape));
    const wp = base.clone().add(pos);
    colliders.push({ x: wp.x, z: wp.z, r: T.rb * 1.75, tree: true });
    // roots: they leave the heart of the flare, run over the bank and go under, some into the water
    const over = (p) => Math.max(groundLocal(p.dot(out), p.dot(across)), -0.25);
    for (const R of roots) {
      const dirH = new THREE.Vector3(Math.sin(R.a), 0, Math.cos(R.a)), side = new THREE.Vector3(dirH.z, 0, -dirH.x);
      const len = R.len * 1.25 + T.rb * 0.8;
      const rp = [];
      for (let m = 0; m <= 9; m++) {
        const u = m / 9;
        const p = base.clone().addScaledVector(dirH, T.rb * 0.25 + u * len).addScaledVector(side, Math.sin(u * Math.PI) * R.bend * 0.8 + (Math.sin(u * 7 + R.ph) * 0.45 + Math.sin(u * 15 + R.ph * 2) * 0.16) * u);
        p.y = over(p) + 2.2 * Math.pow(1 - u, 4.2) + (0.16 + 0.12 * Math.sin(u * 11 + R.ph)) * (1 - u) - u * u * 0.55 - 0.06;
        rp.push(p);
      }
      const n = lite ? 18 : 30, cp = new THREE.CatmullRomCurve3(rp).getPoints(n);
      for (let i = 0; i < Math.round(n * 0.25); i++) raised.push([cp[i].x, cp[i].z, R.rr]);
      for (let i = Math.round(n * 0.25); i < n; i++) laid.push([cp[i].x, cp[i].z, R.rr * (1 - (0.85 * i) / n)]);
      const rg = tube(cp, cp.map((_, i) => R.rr * (0.12 + 0.88 * Math.pow(1 - i / n, 0.85))), lite ? 8 : 11, 1, (a, i) => 1 + 0.17 * Math.sin(a * 3 + i * 0.35 + R.ph) + (noise2(Math.cos(a) * 1.4 + R.ph, Math.sin(a) * 1.4 + i * 0.4) - 0.5) * 0.5);
      flowInto(rg, pts, rad, shape, N / T.H, base.y - 1.3);
      geos.push(rg);
      // and thin ones that leave it and creep over the bank
      for (let k = 0; k < (lite ? 1 : 3); k++) {
        let i0 = Math.round(n * (0.3 + 0.35 * r2()));
        while (i0 < n - 3 && cp[i0].y - over(cp[i0]) > 0.35) i0++; // (from where the root already lies on the ground)
        i0 = Math.min(n - 2, i0 + k * 3);
        const p = cp[i0].clone();
        let h = R.a + (r2() < 0.5 ? -1 : 1) * (0.5 + r2() * 0.6), turnBy = (r2() - 0.5) * 0.3;
        const steps = 7 + Math.floor(r2() * 6), w0 = 0.07 + r2() * 0.09, tp = [];
        for (let m = 0; m <= steps; m++) {
          const u = m / steps, q = p.clone();
          q.y = over(p) + (m === 0 ? -0.14 : 0.03 + 0.08 * Math.max(0, Math.sin(m * 1.3 + R.ph)) - u * u * 0.3);
          tp.push(q);
          h += turnBy + (r2() - 0.5) * 0.7;
          p.x += Math.sin(h) * 0.36;
          p.z += Math.cos(h) * 0.36;
        }
        {
          const thin = curveTube(tp, w0, (u) => (1 - 0.85 * u) * Math.min(1, 0.1 + u * 5), steps * 2, 5, 1);
          const tu = thin.attributes.uv;
          for (let q = 0; q < tu.count; q++) tu.setX(q, tu.getX(q) + LIMB); // (no veins on so thin a thing: one that crosses it lights its whole width)
          geos.push(thin);
        }
      }
    }
    // limbs: the first reach over the water toward the far bank; the rest go where they will
    const nl = 5 + Math.floor(r() * 2), trunk = { pts, rad };
    for (let b = 0; b < nl; b++) {
      const t0 = 0.34 + (b / nl) * 0.5 + r() * 0.05;
      const i0 = Math.round(t0 * N);
      const toWater = b < 3 || r() < 0.3;
      const az = Math.atan2(leanDir.x, leanDir.z) + (toWater ? (b - 1) * 0.55 + (r() - 0.5) * 0.5 : Math.PI * (0.55 + r() * 0.9));
      const elev = 0.15 + r() * 0.5;
      const dir = new THREE.Vector3(Math.sin(az) * Math.cos(elev), Math.sin(elev), Math.cos(az) * Math.cos(elev));
      const len = (toWater ? 12 + r() * 7 : 7 + r() * 6) * (1 - (t0 - 0.34) * 0.45);
      const r0 = rad[i0] * 0.7;
      const L = grow(r, pts[i0], dir, len, r0, 0.1, { step: 0.7, wander: 0.24, curl: 1.2, trop: toWater ? leanDir : null, tropK: 0.04, lift: 0.05, droop: 0.12, floor: 4.6 });
      const near_ = toWater && !lite, D = limbOf(L, still, tangentAt(trunk, i0), rad[i0], near_);
      const lg = tube(D.pts, D.rad, r0 > 0.45 ? 10 : 8, Math.max(1, Math.round((2 * Math.PI * r0) / TILE_V)), (a, i) => 1 + Math.sin(a * 5 + i * (near_ ? 0.25 : 0.5)) * 0.06, LIMB);
      flowInto(lg, pts, rad, shape, N / T.H, base.y - 1.3);
      geos.push(lg);
      hang(L, 3, toWater ? 0.42 : 0.25, D.moved);
      spray(L, 3, 0.45, 6.5, D.moved);
      if (!lite) twigsOn(D);
      const ns = 3 + Math.floor(r() * 3);
      for (let s = 0; s < ns; s++) {
        const i = Math.min(L.pts.length - 2, Math.floor((0.25 + 0.7 * r()) * L.pts.length));
        const S2 = grow(r, L.pts[i], forkDir(r, tangentAt(L, i), 0.6 + r() * 0.7), 4 + r() * 4.5, L.rad[i] * 0.62, 0.035, { step: 0.6, wander: 0.36, curl: 2, lift: 0.04, droop: 0.18, floor: 4.2 });
        const E = limbOf(S2, D.moved[i], tangentAt(L, i), L.rad[i]);
        geos.push(tube(E.pts, E.rad, 6, 1, null, LIMB));
        hang(S2, 2, 0.3, E.moved);
        spray(S2, 2, 0.6, 4.5, E.moved);
        if (!lite && toWater) twigsOn(E);
      }
    }
    // the crown: the trunk's top breaks into a few thin leaders
    const top = { pts, rad };
    for (let k = 0; k < 3; k++) {
      const i = N - 1 - k * 3;
      const C = grow(r, pts[i], forkDir(r, tangentAt(top, i), 0.35 + r() * 0.5, 1), 4 + r() * 4, rad[i] * 0.7, 0.03, { step: 0.6, wander: 0.3, curl: 2, droop: 0.12 });
      const E = limbOf(C, still, tangentAt(top, i), rad[i]);
      E.rad = E.rad.map((w, q) => Math.max(w, 0.075 * (1 - q / E.rad.length))); // (thinner, it was not seen from the plain, and its twigs hung in the sky)
      geos.push(tube(E.pts, E.rad, 6, 1, null, LIMB));
      spray(C, 2, 0.5, 5, E.moved);
    }
    await giveWay();
  }

  /* ── the trees behind them: simpler, fainter in the mist ── */
  for (const T of backs) {
    tree(T.a, T.o);
    const base = at(T.a, T.o, Math.max(groundLocal(T.a, T.o), -0.2));
    const leanDir = new THREE.Vector3(r() - 0.5, 0, r() - 0.5).normalize();
    const N = Math.round(T.H / 0.7);
    const w1 = r() * 6.28, w2 = r() * 6.28, lean = 1 + r() * 3.5;
    const pts = [], rad = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, y = t * T.H;
      const p = base.clone();
      p.y += y - 1;
      p.addScaledVector(leanDir, lean * Math.pow(t, 1.6));
      p.x += Math.sin(t * 4.6 + w1) * 1.2 * t;
      p.z += Math.cos(t * 3.7 + w2) * 1.2 * t;
      pts.push(p);
      rad.push(T.rb * (1 + 1.1 * Math.exp(-y / 1.4)) * (1 - 0.78 * Math.pow(t, 0.9)) * endOf(t));
    }
    const lph = r() * 6.28;
    const round = (a, i) => 1 + Math.exp(-((i / N) * T.H) / 1.8) * (Math.pow(0.5 + 0.5 * Math.cos(a * 5 + lph), 1.4) * 0.55 - 0.14) + Math.sin(a * 7 + i * 0.35 + lph) * 0.07;
    geos.push(tube(pts, rad, 12, Math.max(1, Math.round((2 * Math.PI * T.rb) / TILE_V)), round));
    const wp = base.clone().add(pos);
    colliders.push({ x: wp.x, z: wp.z, r: T.rb * 1.65, tree: true });
    for (let k = 0; k < 3; k++) {
      const a = r() * Math.PI * 2;
      const rp = [];
      for (let m = 0; m <= 4; m++) {
        const u = m / 4;
        rp.push(base.clone().add(new THREE.Vector3(Math.sin(a) * (T.rb * 0.2 + u * 5.2), 1.9 * Math.pow(1 - u, 2) - 0.25 - u * 0.4, Math.cos(a) * (T.rb * 0.2 + u * 5.2))));
      }
      geos.push(curveTube(rp, T.rb * 0.42, (u) => 1 - u * 0.85, 8, 6, 1));
    }
    const nl = 4 + Math.floor(r() * 2), trunk = { pts, rad };
    for (let b = 0; b < nl; b++) {
      const i0 = Math.round((0.36 + (b / nl) * 0.54) * N);
      const az = r() * Math.PI * 2, elev = 0.15 + r() * 0.55;
      const dir = new THREE.Vector3(Math.sin(az) * Math.cos(elev), Math.sin(elev), Math.cos(az) * Math.cos(elev));
      const L = grow(r, pts[i0], dir, 7 + r() * 8, rad[i0] * 0.7, 0.06, { step: 0.85, wander: 0.26, curl: 1.5, lift: 0.04, droop: 0.12, floor: 4 });
      const D = limbOf(L, still, tangentAt(trunk, i0), rad[i0]);
      const lg = tube(D.pts, D.rad.map(seenThin), 7, 1, null, LIMB);
      flowInto(lg, pts, rad, round, N / T.H, base.y - 1);
      geos.push(lg);
      if (Math.abs(T.o) < 28) hang(L, 3, 0.3, D.moved);
      spray(L, 3, 0.4, 6, D.moved);
      for (let s = 0; s < 2; s++) {
        const i = Math.min(L.pts.length - 2, Math.floor((0.3 + 0.65 * r()) * L.pts.length));
        const S2 = grow(r, L.pts[i], forkDir(r, tangentAt(L, i), 0.6 + r() * 0.7), 3 + r() * 4, L.rad[i] * 0.6, 0.025, { step: 0.75, wander: 0.38, curl: 2, droop: 0.18, floor: 3.6 });
        const E = limbOf(S2, D.moved[i], tangentAt(L, i), L.rad[i]);
        geos.push(tube(E.pts, E.rad.map(seenThin), 5, 1, null, LIMB));
        spray(S2, 1, 1, 4.5, E.moved);
      }
    }
    await giveWay();
  }

  /* ── the root tree itself: flared buttresses, twisting ridges, a hollow broken crown ── */
  const H = 46;
  {
    tree(0, 0, true);
    const trunkGeo = new THREE.CylinderGeometry(1, 1, 1, 96, 72, true);
    trunkGeo.userData.grid = { rows: 73, cols: 97, flip: true };
    const pp = trunkGeo.attributes.position;
    for (let i = 0; i < pp.count; i++) {
      const a = Math.atan2(pp.getX(i), pp.getZ(i));
      // more rows of the mesh low on the trunk, where the buttresses flare and you stand
      const h = Math.pow(pp.getY(i) + 0.5, 1.6);
      const ca = Math.cos(a), sa = Math.sin(a);
      let R = 3.9 + 6.2 * Math.exp(-h * 7.0) + 1.4 * (1 - h);
      // the hollow: a deep niche in the foot of the trunk, facing the channel
      let da = a - pathA;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      const niche = Math.exp(-Math.pow(da / 0.46, 2)) * (1 - smooth01((h - 0.13) / 0.09));
      const twist = a * 9 + h * 2.6 + fbm(ca * 1.5 + 3, sa * 1.5 + h * 2.2, 3) * 5;
      R *= 1 + (0.22 * Math.sin(twist) * (1 - h * 0.45) + (fbm(ca * 3.1 + 7, sa * 3.1 + h * 8, 4) - 0.5) * 0.4) * (1 - niche);
      R *= 1 - 0.42 * niche;
      let y = h * H;
      if (h > 0.8) {
        const k = (h - 0.8) / 0.2;
        const spike = Math.pow(noise2(ca * 2.4 + 5, sa * 2.4 + 1.3), 2);
        y += k * k * spike * 20 - k * 3;
        R *= 1 - k * 0.5 * (1 - spike * 0.6);
      }
      pp.setXYZ(i, sa * R + h * h * 3.2, y - 0.8, ca * R - h * h * 1.2);
    }
    trunkGeo.computeVertexNormals();
    const uv = trunkGeo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (Math.pow(uv.getY(i), 1.6) * H) / TILE_U, uv.getX(i) * 16);
    geos.push(trunkGeo);
    await giveWay();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + r() * 0.3;
      // keep the roots off the channel, so you can walk up to the hollow
      if (Math.abs(((a - pathA + Math.PI * 3) % (Math.PI * 2)) - Math.PI) < 0.5) continue;
      const len = 10 + r() * 11, h0 = 5 + r() * 4, lift = 0.8 + r() * 1.6;
      const w1 = r() * 6.28, w2 = r() * 6.28, sway = 0.1 + r() * 0.1;
      const rp = [];
      for (let k = 0; k <= 8; k++) {
        const u = k / 8;
        // they snake from side to side as they go, and rise once or twice before they sink
        const side = (Math.sin(u * Math.PI * 1.6 + w1) * sway + Math.sin(u * Math.PI * 4.1 + w2) * 0.035) * len * u;
        const d = 3 + u * len;
        rp.push(new THREE.Vector3(Math.sin(a) * d + Math.cos(a) * side, h0 * Math.pow(1 - u, 1.9) + Math.sin(u * Math.PI) * lift + Math.sin(u * 9 + w2) * 0.25 * u - u * 1.5 - 0.3, Math.cos(a) * d - Math.sin(a) * side));
      }
      const rr = 1.15 + r() * 0.6;
      const cp = new THREE.CatmullRomCurve3(rp).getPoints(44);
      const lph = r() * 6.28;
      geos.push(
        tube(
          cp,
          cp.map((_, k) => rr * (0.12 + 0.88 * Math.pow(1 - k / 44, 0.8))),
          12,
          Math.max(1, Math.round((2 * Math.PI * rr * 0.7) / TILE_V)),
          (ang, k) => 1 + 0.16 * Math.sin(ang * 3 + k * 0.35 + lph) + (noise2(Math.cos(ang) * 1.4 + lph, Math.sin(ang) * 1.4 + k * 0.3) - 0.5) * 0.4,
        ),
      );
    }
  }
  /*
   * The wood is drawn in stands: the trees of one stretch of one bank together (and the root tree by
   * itself). A stand that is out of sight is not drawn; the near ones are drawn first, so they hide
   * the far ones before those are shaded; and a stand far off is drawn from a quarter of its
   * triangles. As one block the whole forest (267,000 triangles) was drawn twice over in every
   * frame, and twice again in the water, from anywhere on the plain.
   */
  const STAND = 24; // metres of bank to a stand
  const stands = [];
  {
    const groups = new Map();
    for (const W of woods) {
      const key = W.own ? 'root' : `${Math.floor(W.a / STAND)}${W.o < 0 ? 'w' : 'e'}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(...W.geos);
    }
    // A plain copy of a near stand that writes only depth is drawn before any bark: after it the
    // costly bark is shaded once for each pixel, on the surface that shows (limb behind limb behind
    // trunk otherwise). Where the graphics chip does that sorting by itself (phones, tablets, Apple's
    // computers: world.js tells) it is left out: there it would only be the same triangles twice.
    const depthOnly = new THREE.MeshBasicMaterial({ colorWrite: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 });
    for (const [key, list] of groups) {
      await giveWay();
      const fine = mergeGeos(list);
      const coarse = new THREE.BufferGeometry();
      for (const n of ['position', 'normal', 'uv']) coarse.setAttribute(n, fine.attributes[n]);
      coarse.setIndex(coarseIndex(list));
      fine.computeBoundingSphere();
      coarse.boundingSphere = fine.boundingSphere.clone();
      const mesh = new THREE.Mesh(fine, bark);
      mesh.name = 'wood ' + key;
      mesh.userData.noShadow = true; // the mist hides the moon in here
      g.add(mesh);
      let pre = null;
      if (depthFirst) {
        pre = new THREE.Mesh(fine, depthOnly);
        pre.name = 'wood depth ' + key;
        pre.renderOrder = -1;
        pre.userData.noShadow = true;
        pre.visible = false;
        g.add(pre);
      }
      stands.push({ mesh, pre, fine, coarse, centre: fine.boundingSphere.center.clone().add(pos), radius: fine.boundingSphere.radius, far: false, plain: false });
    }
  }

  await giveWay();
  /* ── the fine ends of the branches: sprays of twigs on flat cards, high in the canopy ── */
  {
    const card = new THREE.PlaneGeometry(1, 1);
    card.translate(0, 0.5, 0); // rooted at the middle of its bottom edge
    const d = new THREE.Object3D();
    d.rotation.order = 'YXZ';
    for (let v = 0; v < 2; v++) {
      const mine = sprays.filter((_, i) => i % 2 === v);
      const mat = new THREE.MeshBasicMaterial({ map: sprayTexture(71 + v * 13), color: 0x040a08, alphaTest: 0.4, side: THREE.DoubleSide });
      // (from far off a fine twig is thinner than a point of its picture and would be left out: the canopy fell into crumbs)
      mat.onBeforeCompile = (sh) => {
        // (and a card that turns its edge to you thins out: seen from the side it was a dark bar in the sky)
        sh.vertexShader = swap(swap(sh.vertexShader, '#include <common>', '#include <common>\nvarying float vFace;'), '#include <project_vertex>', '#include <project_vertex>\n{ mat4 at = modelMatrix * instanceMatrix; vFace = abs(dot(normalize(at[2].xyz), normalize(cameraPosition - at[3].xyz))); }');
        sh.fragmentShader = swap(swap(sh.fragmentShader, '#include <common>', '#include <common>\nvarying float vFace;'), '#include <alphatest_fragment>', 'vec2 tw = fwidth(vMapUv) * 512.0;\n diffuseColor.a *= (1.0 + 0.3 * clamp(log2(max(1.0, max(tw.x, tw.y))), 0.0, 4.0)) * smoothstep(0.18, 0.5, vFace);\n#include <alphatest_fragment>');
      };
      mat.customProgramCacheKey = () => 'forest-twigs-v2';
      const mesh = new THREE.InstancedMesh(card, mat, mine.length);
      mine.forEach(([x, y, z, yaw, size], i) => {
        d.position.set(x, y, z);
        d.rotation.set((r() - 0.5) * 0.9, yaw, (r() - 0.5) * 1.3);
        d.scale.set(size * (r() < 0.5 ? -1 : 1), size, 1);
        d.updateMatrix();
        mesh.setMatrixAt(i, d.matrix);
      });
      mesh.name = 'twigs';
      mesh.layers.set(1); // (not in the water's mirror: what the ripples leave of them there cannot be told apart)
      mesh.userData.noShadow = true;
      g.add(mesh);
    }
  }

  const farTrees = [];
  await giveWay();
  /* ── the wood beyond the wood: dark shapes in the mist, where the sky stood empty between the last trees ── */
  {
    const spots = [];
    const r3 = rng(1907);
    const put = (a, o) => {
      if (!clearOfAvenue(a, o)) return;
      for (const T of backs) if (Math.hypot(a - T.a, o - T.o) < 3.5) return;
      spots.push([a, o, 21 + r3() * 11, r3()]);
    };
    for (const side of [-1, 1]) {
      for (let a = -8; a < 98; a += 7 + r3() * 5) put(a, side * (38 + r3() * 9));
    }
    for (let k = 0; k < 17; k++) {
      // round the root tree, all but the way in
      const an = pathA + 0.62 + ((Math.PI * 2 - 1.24) * (k + r3() * 0.8)) / 17, d = 38 + r3() * 22;
      const p = new THREE.Vector3(Math.sin(an) * d, 0, Math.cos(an) * d);
      put(p.dot(out), p.dot(across));
    }
    const card = new THREE.PlaneGeometry(1, 1);
    card.translate(0, 0.5, 0);
    const d = new THREE.Object3D();
    for (let v = 0; v < 2; v++) {
      const mine = spots.filter((_, i) => i % 2 === v);
      const dark = new THREE.MeshBasicMaterial({ map: farTreeTexture(37 + v * 19), color: 0x050c0a, alphaTest: 0.45, side: THREE.DoubleSide, transparent: true, depthWrite: false });
      // (a shape for the mist: before you are near enough to see that it is flat it has thinned away)
      dark.onBeforeCompile = (sh) => {
        sh.vertexShader = swap(swap(sh.vertexShader, '#include <common>', '#include <common>\nvarying float vFoot;'), '#include <project_vertex>', '#include <project_vertex>\nvFoot = length((modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz);');
        sh.fragmentShader = swap(swap(sh.fragmentShader, '#include <common>', '#include <common>\nvarying float vFoot;'), '#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.a = smoothstep(24.0, 42.0, vFoot);\nif (diffuseColor.a < 0.01) discard;');
      };
      dark.customProgramCacheKey = () => 'forest-far-v1';
      const mesh = new THREE.InstancedMesh(card, dark, mine.length);
      mesh.renderOrder = -1; // (before the mist and the motes, which lie over them)
      mine.forEach(([a, o, h, q], i) => {
        d.position.copy(at(a, o, -0.6 - h * 0.05));
        // each faces the nearest stretch of the channel, where the eye is
        const along = Math.max(12, a);
        const to = at(along, 0).sub(d.position);
        d.rotation.set(0, Math.atan2(to.x, to.z) + (q - 0.5) * 0.5, 0);
        d.scale.set(h * 0.72 * (q < 0.5 ? -1 : 1), h, 1);
        d.updateMatrix();
        mesh.setMatrixAt(i, d.matrix);
      });
      mesh.name = 'far trees';
      mesh.layers.set(1); // (not in the water's mirror)
      farTrees.push(mesh);
      mesh.userData.noShadow = true;
      g.add(mesh);
    }
  }

  await giveWay();
  /* ── the banks and their rocks ── */
  const lamps = []; // { p: Vector3 (group space), seed }
  const ground = forestGround();
  {
    const parts = [];
    // the banks: a grid over the whole wood, the cells that lie wholly under water left out
    // (close-meshed along the water, where you walk past it, and wider under the trees behind)
    const across_ = [];
    for (let o = -62; o < 62; ) (across_.push(o), (o += Math.abs(o + 0.4) < 14.5 ? (lite ? 1.0 : 0.72) : Math.abs(o) < 32 ? 2.2 : 3.4));
    const CELL = lite ? 1.4 : 1.15, A0 = -62, A1 = 100;
    const na = Math.round((A1 - A0) / CELL), no = across_.length - 1;
    let hgt = new Float32Array((na + 1) * (no + 1));
    let bp = new Float32Array((na + 1) * (no + 1) * 3), buv = new Float32Array((na + 1) * (no + 1) * 2);
    for (let i = 0; i <= na; i++)
      for (let j = 0; j <= no; j++) {
        const a = A0 + i * CELL, o = across_[j];
        const k = i * (no + 1) + j;
        let h = groundLocal(a, o);
        // lumps of earth and hidden root (too small for the feet to know of)
        if (h > -0.5) h += (fbm(a * 0.9 + 31, o * 0.9 + 7, 2) - 0.5) * 0.3 * smooth01((h + 0.4) / 0.6);
        hgt[k] = h;
        const p = at(a, o, h);
        bp.set([p.x, p.y, p.z], k * 3);
        buv.set([a * 0.1, o * 0.1], k * 2);
      }
    // The cells the water's edge runs through are meshed finer, and lumpy: along the wide ones the shore was ruled with a
    // straight edge. The lumps die away toward the wide cells round them, so the two meet without a gap.
    const FINE = lite ? 3 : 4, EDGE = 0.28, row = no + 1;
    const walked = new Float32Array(hgt.length); // 1 where you come by (the channel and the pool), 0 far off
    for (let i = 0; i <= na; i++)
      for (let j = 0; j <= no; j++) {
        const a = A0 + i * CELL, o = across_[j];
        walked[i * row + j] = Math.max((1 - smooth01((Math.abs(o) - 11.5) / 2.5)) * (a > 0 ? 1 : 0), 1 - smooth01((Math.hypot(a, o) - 24) / 4));
      }
    const lump = (a, o, h, near) => h + near * (1 - smooth01((Math.abs(h) - 0.1) / (EDGE - 0.1))) * ((fbm(a * 0.75 + 3, o * 0.75 + 17, 2) - 0.5) * 0.62 + (noise2(a * 2.9 + 1, o * 2.9 + 8) - 0.5) * 0.2);
    const known = new Map(), added = [];
    /** The number of the point u, v (in FINE parts) of the cell i, j. */
    const fineAt = (i, j, u, v) => {
      if (u === FINE) (i++, (u = 0));
      if (v === FINE) (j++, (v = 0));
      const k = i * row + j;
      if (!u && !v) return k;
      const key = (i * FINE + u) * 8192 + j * FINE + v;
      if (!known.has(key)) {
        const s = u / FINE, t = v / FINE, di = u ? row : 0, dj = v ? 1 : 0;
        const mid = (A) => (1 - s) * (1 - t) * A[k] + s * (1 - t) * A[k + di] + (1 - s) * t * A[k + dj] + s * t * A[k + di + dj];
        const a = A0 + (i + s) * CELL, o = across_[j] * (1 - t) + across_[j + dj] * t;
        known.set(key, hgt.length + added.length);
        added.push([a, o, lump(a, o, mid(hgt), mid(walked))]);
      }
      return known.get(key);
    };
    const bi = [];
    for (let i = 0; i < na; i++)
      for (let j = 0; j < no; j++) {
        const k = i * row + j, four = [hgt[k], hgt[k + 1], hgt[k + row], hgt[k + row + 1]], hi = Math.max(...four);
        if (hi < -0.3) continue;
        // (it faces up: it faced down before, and so was never seen)
        const cell = (p, q, s, t) => bi.push(p, s, q, s, t, q);
        if (Math.min(...four) < EDGE && hi > -EDGE && Math.max(walked[k], walked[k + 1], walked[k + row], walked[k + row + 1]) > 0) {
          for (let u = 0; u < FINE; u++) for (let v = 0; v < FINE; v++) cell(fineAt(i, j, u, v), fineAt(i, j, u, v + 1), fineAt(i, j, u + 1, v), fineAt(i, j, u + 1, v + 1));
        } else cell(k, k + 1, k + row, k + row + 1);
      }
    // (the wide cells' own corners get their lumps last: the points between them are reckoned from the bare slope)
    for (let i = 0; i <= na; i++) for (let j = 0; j <= no; j++) if (walked[i * row + j] > 0) hgt[i * row + j] = bp[(i * row + j) * 3 + 1] = lump(A0 + i * CELL, across_[j], hgt[i * row + j], walked[i * row + j]);
    const longer = (A, more) => { const B = new Float32Array(A.length + more.length); B.set(A); B.set(more, A.length); return B; };
    bp = longer(bp, added.flatMap(([a, o, h]) => at(a, o, h).toArray()));
    buv = longer(buv, added.flatMap(([a, o]) => [a * 0.1, o * 0.1]));
    hgt = longer(hgt, added.map((p) => p[2]));
    const bank = new THREE.BufferGeometry();
    bank.setAttribute('position', new THREE.BufferAttribute(bp, 3));
    bank.setAttribute('uv', new THREE.BufferAttribute(buv, 2));
    bank.setIndex(bi);
    bank.computeVertexNormals();
    parts.push(bank);
    await giveWay();
    /** Whether something of this size would stand in a trunk or a root. */
    const taken = (a, o, s) => {
      for (const T of heroes) if (Math.hypot(a - T.a, o - T.o) < T.rb * (s > 0.5 ? 2.2 : 1.75) + s * 0.6) return true;
      for (const T of backs) if (Math.hypot(a - T.a, o - T.o) < T.rb * 1.6 + s * 0.6) return true;
      const p = at(a, o);
      for (const [x, z, w] of laid) if (Math.hypot(p.x - x, p.z - z) < w * 0.8 + s * (s > 0.6 ? 0.75 : 0.45)) return true;
      for (const [x, z, w] of raised) if (Math.hypot(p.x - x, p.z - z) < w * 0.8 + s * 0.6) return true;
      return false;
    };
    const rock = (a, o, size, sink = 0.35, flat = 0.62, must = false) => {
      const s = size * (0.75 + r() * 0.5);
      const geo = rockGeometry(r() * 100, s * (0.8 + r() * 0.5), s * flat * (0.8 + r() * 0.5), s * (0.8 + r() * 0.5), size > 0.9 ? 14 : 10);
      geo.rotateY(r() * Math.PI * 2);
      let low = groundLocal(a, o);
      if (!must) for (const [da, do_] of [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]]) low = Math.min(low, 0.5 * low + 0.5 * groundLocal(a + da * s, o + do_ * s)); // (on a slope it sits by its lower side)
      const y = Math.max(low, -0.25) + s * flat * (0.4 - sink);
      const p = at(a, o, y);
      // its top, near the middle (for whatever stands on it)
      const gp = geo.attributes.position;
      let top = -9;
      for (let i = 0; i < gp.count; i++) if (Math.hypot(gp.getX(i), gp.getZ(i)) < 0.25 * s) top = Math.max(top, gp.getY(i));
      const gone = !must && taken(a, o, s);
      geo.translate(p.x, p.y, p.z);
      geo.userData.foot = [Math.max(groundLocal(a, o), 0), s]; // (where it stands: dark and damp there)
      if (!gone) parts.push(geo);
      return { p, top: y + top, s, gone };
    };
    // along the water's edge on both banks
    for (const side of [-1, 1])
      for (let a = 11; a < 97; a += 1.4 + r() * 1.9) {
        if (r() < 0.2) continue;
        const big = r() < 0.25;
        const R = rock(a, side * (chanW(a) + (r() - 0.35) * 1.7), big ? 0.75 + r() * 0.5 : 0.3 + r() * 0.45);
        if (big && R.s > 0.95 && !R.gone) {
          const wp = R.p.clone().add(pos);
          colliders.push({ x: wp.x, z: wp.z, r: R.s * 0.8 });
        }
      }
    await giveWay();
    // heaped at the feet of the great trees, and scattered over the banks
    for (const T of heroes) for (let k = 0; k < 5; k++) rock(T.a + (r() - 0.5) * 8, T.o + (r() - 0.5) * 6 - T.side * 1.6, 0.4 + r() * 0.9);
    for (let k = 0; k < 110; k++) {
      const a = r() * 96, o = (r() < 0.5 ? -1 : 1) * (7 + r() * 28);
      if (landAt(a, o) > 0.6) rock(a, o, 0.25 + r() * r() * 1.1, 0.45);
    }
    // round the pool at the root tree's foot
    for (let k = 0; k < 26; k++) {
      const ang = r() * Math.PI * 2, d = 17 + r() * 3.5;
      const p = new THREE.Vector3(Math.sin(ang) * d, 0, Math.cos(ang) * d);
      const a = p.dot(out), o = p.dot(across);
      if (a > 6 && Math.abs(o) < chanW(a) + 1) continue;
      rock(a, o, 0.4 + r() * 0.9);
    }
    // the lamps' own rocks: flat-topped, at the water's edge
    for (const [a, side] of [[23.5, -1], [21.5, 1], [45, 1], [57.5, -1], [70.5, 1], [83, -1], [92.5, 1]]) {
      const o = side * (chanW(a) + 0.15);
      const R = rock(a, o, 1.0, 0.3, 0.55, true);
      lamps.push({ p: at(a, o, R.top), seed: r() });
    }
    await giveWay();
    // earth: 1 on the banks, 0 on the rocks; and how dark it is there, close under a root or a trunk
    const whole = mergeGeos(parts), nb = bank.attributes.position.count, earth = new Float32Array(whole.attributes.position.count * 2);
    // (what is laid on the ground, sorted into squares: a point asks only its own square and the eight round it)
    const squares = new Map(), SQ = 1.62, square = (x, z) => Math.floor(x / SQ) * 8192 + Math.floor(z / SQ);
    for (const L of laid) {
      const k = square(L[0], L[1]);
      if (!squares.has(k)) squares.set(k, []);
      squares.get(k).push(L);
    }
    const near_ = [...heroes, ...backs].map((T) => ({ x: at(T.a, T.o).x, z: at(T.a, T.o).z, r: T.rb * 1.75 })), x_ = (i) => bp[i * 3], z_ = (i) => bp[i * 3 + 2];
    for (let i = 0; i < earth.length / 2; i++) {
      earth[i * 2] = i < nb ? 1 : 0;
      let gap = 9;
      if (i < nb && hgt[i] > -0.4) {
        const x = bp[i * 3], z = bp[i * 3 + 2], mine = square(x, z);
        for (let q = 0; q < 9; q++)
          for (const [lx, lz, w] of squares.get(mine + (((q / 3) | 0) - 1) * 8192 + (q % 3) - 1) ?? NONE) {
            const dx = lx - x, dz = lz - z;
            if (dx * dx + dz * dz < 2.6) gap = Math.min(gap, Math.sqrt(dx * dx + dz * dz) - w * 0.9);
          }
      }
      if (i < nb) for (const T of near_) gap = Math.min(gap, Math.hypot(x_(i) - T.x, z_(i) - T.z) - T.r);
      earth[i * 2 + 1] = 0.35 + 0.65 * smooth01(gap / 0.6);
    }
    for (let k = 1, i = nb; k < parts.length; k++) {
      const p = parts[k].attributes.position, [foot, s] = parts[k].userData.foot, h = 0.16 + 0.3 * s;
      for (let q = 0; q < p.count; q++, i++) earth[i * 2 + 1] = 0.45 + 0.55 * smooth01((p.getY(q) - foot + 0.04) / h);
    }
    whole.setAttribute('earth', new THREE.BufferAttribute(earth, 2));
    const land = new THREE.Mesh(whole, ground);
    land.name = 'banks';
    land.userData.noShadow = true;
    g.add(land);
  }

  await giveWay();
  /* ── ferns, at the feet of the trees and here and there on the banks ── */
  {
    const at_ = [];
    const plant = (a, o, size) => {
      const h = groundLocal(a, o);
      if (h < 0.12 || Math.abs(o) < chanW(a) + 0.5) return;
      for (const T of heroes) if (Math.hypot(a - T.a, o - T.o) < T.rb * 1.7) return;
      for (const T of backs) if (Math.hypot(a - T.a, o - T.o) < T.rb * 1.6) return;
      const p = at(a, o, h - 0.05);
      at_.push([p.x, p.y, p.z, size]);
    };
    const k = lite ? 0.4 : 1;
    for (const T of heroes)
      for (let c = 0; c < 3; c++) {
        // they stand in families
        const an = r2() * 6.28, d = T.rb * 1.8 + 0.5 + r2() * 1.8, n = Math.round((3 + r2() * 5) * k);
        for (let q = 0; q < n; q++) plant(T.a + Math.cos(an) * d + (r2() - 0.5) * 2.2, T.o + Math.sin(an) * d + (r2() - 0.5) * 2.2, 0.45 + r2() * 0.65);
      }
    for (let q = 0; q < 150 * k; q++) plant(12 + r2() * 84, (r2() < 0.5 ? -1 : 1) * (6.5 + r2() * r2() * 16), 0.35 + r2() * 0.6);
    const F = ferns(at_);
    g.add(F.mesh);
    late.push(F.mesh);
    updaters.push((t) => (F.uniforms.fernTime.value = t));
  }

  await giveWay();
  /* ── the lamps on the rocks ── */
  const lampGlows = [];
  {
    const frame = [], glass = [];
    const box = (list, w, h, d, x, y, z) => {
      const b = new THREE.BoxGeometry(w, h, d);
      b.translate(x, y, z);
      list.push(b);
    };
    for (const L of lamps) {
      const { x, y, z } = L.p;
      const base = new THREE.CylinderGeometry(0.1, 0.12, 0.04, 8);
      base.translate(x, y + 0.02, z);
      frame.push(base);
      for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(frame, 0.016, 0.26, 0.016, x + dx * 0.075, y + 0.17, z + dz * 0.075);
      const cap = new THREE.ConeGeometry(0.14, 0.1, 4);
      cap.rotateY(Math.PI / 4);
      cap.translate(x, y + 0.35, z);
      frame.push(cap);
      const ring = new THREE.TorusGeometry(0.045, 0.008, 5, 12);
      ring.translate(x, y + 0.44, z);
      frame.push(ring);
      box(glass, 0.13, 0.24, 0.13, x, y + 0.17, z);
    }
    const frameMesh = new THREE.Mesh(mergeGeos(frame), new THREE.MeshStandardMaterial({ color: 0x4a3826, metalness: 0.6, roughness: 0.5 }));
    frameMesh.userData.noShadow = true;
    g.add(frameMesh);
    const glassMesh = new THREE.Mesh(mergeGeos(glass), new THREE.MeshBasicMaterial({ color: hdr(1.0, 0.6, 0.24, 2.0), fog: false }));
    g.add(glassMesh);
    late.push(frameMesh, glassMesh);
    lamps.forEach((L, i) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: hdr(1.0, 0.56, 0.2, 1.0), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
      s.position.copy(L.p).setY(L.p.y + 0.2);
      s.scale.setScalar(0.95);
      g.add(s);
      lampGlows.push(s);
      lampUniforms.fLampPos.value[i].copy(L.p).add(pos).setY(L.p.y + 0.25);
    });
  }

  await giveWay();
  /* ── hanging moss: ragged wisps that sway ── */
  {
    const strand = new THREE.PlaneGeometry(1, 1, 1, 5);
    strand.translate(0, -0.5, 0);
    const mossMat = new THREE.MeshLambertMaterial({ map: mossTexture(), color: 0x202c25, alphaTest: 0.45, side: THREE.DoubleSide });
    const sway = { value: 0 };
    mossMat.onBeforeCompile = (sh) => {
      sh.uniforms.sway = sway;
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float sway;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n float mossD = -position.y;\n transformed.x += sin(sway + instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.4) * 0.16 * mossD * mossD;');
    };
    mossMat.defines = { LOCAL_LAMPS: '' };
    mossMat.customProgramCacheKey = () => 'forest-moss-v2';
    const moss = new THREE.InstancedMesh(strand, mossMat, mossPts.length * 2);
    const d = new THREE.Object3D();
    let k = 0;
    for (const [x, y, z, len] of mossPts) {
      const yaw = r() * Math.PI;
      // two crossed planes, so a wisp has some body from every side
      for (let m = 0; m < 2; m++) {
        d.position.set(x, y, z);
        d.rotation.set(0, yaw + m * (Math.PI / 2) + (r() - 0.5) * 0.5, 0);
        d.scale.set((0.6 + r() * 0.6) * (r() < 0.5 ? -1 : 1), len * (0.8 + r() * 0.3), 1);
        d.updateMatrix();
        moss.setMatrixAt(k++, d.matrix);
      }
    }
    moss.name = 'moss';
    moss.layers.set(1);
    moss.userData.noShadow = true;
    g.add(moss);
    updaters.push((t) => (sway.value = t * 0.6));
  }

  await giveWay();
  /* ── leaves on the water: gold where a lamp finds them ── */
  const leafU = { time: { value: 0 }, lampPos: { value: new THREE.Vector3(0, -100, 0) }, lampK: { value: 0 }, ambient: { value: new THREE.Color(0.026, 0.034, 0.024) } };
  {
    const N = 3400;
    const quad = new THREE.PlaneGeometry(1, 1);
    quad.rotateX(-Math.PI / 2);
    const seeds = new Float32Array(N), bake = new Float32Array(N);
    const leafMat = new THREE.ShaderMaterial({
      fog: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]),
      vertexShader: /* glsl */ `
        attribute float seed; attribute float bake; uniform float time;
        varying vec2 vUv; varying float vSeed; varying float vBake; varying vec3 vW;
        #include <common>
        #include <fog_pars_vertex>
        void main() {
          vUv = uv; vSeed = seed; vBake = bake;
          vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0);
          // they hardly move: a slow slide, and the water's own small rise and fall
          w.x += sin(time * 0.05 + seed * 40.0) * 0.3;
          w.z += cos(time * 0.04 + seed * 17.0) * 0.3;
          w.y += sin(time * 0.9 + seed * 60.0) * 0.005;
          vW = w.xyz;
          vec4 mvPosition = viewMatrix * w;
          gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 lampPos; uniform float lampK; uniform vec3 ambient;
        varying vec2 vUv; varying float vSeed; varying float vBake; varying vec3 vW;
        #include <common>
        #include <fog_pars_fragment>
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          // a pointed leaf with a midrib
          float kind = fract(vSeed * 7.31), bent = (fract(vSeed * 3.7) - 0.5) * 0.5;
          p.x += bent * (p.y * p.y - 0.4); // (none of them quite straight)
          float halfW = 0.62 * pow(max(0.0, 1.0 - p.y * p.y), 0.8) * (1.0 - 0.25 * p.y) * (1.0 + 0.1 * sin(p.y * (19.0 + 9.0 * kind) + vSeed * 40.0));
          if (abs(p.x) > halfW) discard;
          vec3 base = kind < 0.45 ? mix(vec3(0.4, 0.19, 0.05), vec3(0.62, 0.36, 0.1), kind * 2.2) : kind < 0.85 ? mix(vec3(0.72, 0.46, 0.13), vec3(0.95, 0.7, 0.26), kind * 2.5 - 1.1) : vec3(0.34, 0.33, 0.14);
          float side = p.x > 0.0 ? 1.0 : -1.0;
          float rib = 1.0 - smoothstep(0.0, 0.07, abs(p.x));
          float veins = smoothstep(0.32, 0.5, abs(fract(p.y * 4.0 - abs(p.x) * 2.6) - 0.5));
          base *= (1.0 + 0.24 * side) * (1.0 - 0.22 * veins) * (0.72 + 0.28 * smoothstep(halfW, halfW * 0.7, abs(p.x))) + 0.35 * rib;
          base *= 0.75 + 0.5 * fract(vSeed * 91.7);
          vec3 toL = lampPos - vW;
          float d2 = dot(toL, toL);
          vec3 light = ambient + vec3(1.0, 0.6, 0.26) * (lampK / (1.0 + d2 * 0.35) + vBake);
          gl_FragColor = vec4(base * light, 1.0);
          #include <fog_fragment>
        }`,
    });
    Object.assign(leafMat.uniforms, leafU);
    const leaves = new THREE.InstancedMesh(quad, leafMat, N);
    const d = new THREE.Object3D();
    let k = 0, guard = 0;
    while (k < N && guard++ < N * 30) {
      // in the channel, on the pool round the tree, and a few drifting out past the mouth
      const inPool = r() < 0.12;
      let a, o;
      if (inPool) {
        const ang = r() * Math.PI * 2, dd = 13.5 + r() * 6;
        const p = new THREE.Vector3(Math.sin(ang) * dd, 0, Math.cos(ang) * dd);
        a = p.dot(out);
        o = p.dot(across);
      } else {
        a = 10 + r() * 98;
        o = (r() - 0.5) * 2 * (chanW(a) + 1.5);
      }
      if (groundLocal(a, o) > -0.12) continue;
      // they gather in drifts, and against the banks
      const drift = smooth01((fbm(a * 0.16 + 2, o * 0.16 + 7, 3) - 0.38) / 0.25);
      const edge = smooth01((Math.abs(o) - chanW(a) + 2.6) / 2.2);
      if (r() > 0.1 + 0.9 * Math.max(drift, edge * 0.8)) continue;
      const p = at(a, o, 0.012);
      d.position.copy(p);
      d.rotation.set(0, r() * Math.PI * 2, 0);
      const s = 0.065 + r() * 0.085;
      d.scale.set(s * (0.55 + r() * 0.3), 1, s);
      d.updateMatrix();
      leaves.setMatrixAt(k, d.matrix);
      seeds[k] = r();
      let b = 0;
      for (const L of lamps) b += 1.5 / (1 + p.distanceToSquared(L.p) * 0.35);
      bake[k] = b;
      k++;
    }
    leaves.count = k;
    quad.setAttribute('seed', new THREE.InstancedBufferAttribute(seeds, 1));
    quad.setAttribute('bake', new THREE.InstancedBufferAttribute(bake, 1));
    leaves.name = 'leaves';
    g.add(leaves);
    late.push(leaves);
  }

  await giveWay();
  /* ── the hollow at the root tree's foot, facing the channel (hollow.js) ── */
  const doorWorld = out.clone().multiplyScalar(7.6).add(pos).setY(0);
  const door = buildHollow({ shared, out, yaw: pathA, lite, hush });
  g.add(door.group);
  late.push(door.group);
  // the mist round it, lit from within: this is the bright end of the tunnel
  const glow = (r_, g_, b_, w, h, p, fog = false) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(r_, g_, b_), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog }));
    // (it is gone before the water cuts it, or a straight line lies across the channel)
    s.material.onBeforeCompile = (sh) => {
      sh.vertexShader = swap(swap(sh.vertexShader, 'void main() {', 'varying float vOver;\nvoid main() {'), 'gl_Position = projectionMatrix * mvPosition;', 'gl_Position = projectionMatrix * mvPosition; vOver = (inverse(viewMatrix) * mvPosition).y;');
      sh.fragmentShader = swap(swap(sh.fragmentShader, 'void main() {', 'varying float vOver;\nvoid main() {'), '#include <alphatest_fragment>', 'diffuseColor.a *= smoothstep(0.0, 1.5, vOver);\n#include <alphatest_fragment>');
    };
    s.material.customProgramCacheKey = () => 'glow-over-water';
    s.scale.set(w, h, 1);
    s.position.copy(p);
    g.add(s);
    return s;
  };
  const doorHalo = glow(0.2, 0.9, 0.66, 11, 13, door.at.clone().addScaledVector(out, 0.9), true);
  const doorMist = glow(0.1, 0.62, 0.5, 74, 52, door.at.clone().addScaledVector(out, 1).setY(8.2));
  // Seen from the plain the wood has the plain's thin air in it. So its own light is hung among the trees for whoever
  // stands outside: soft and small, in many places, so the trunks stand dark before it and no patch has an edge.
  const inner = [];
  for (const [a, o, y, w, h, k] of [[90, 0, 3, 26, 13, 1], [78, -4, 5, 34, 19, 0.9], [66, 5, 6, 38, 22, 0.8], [52, -2, 7, 42, 26, 0.8], [38, 3, 8, 44, 28, 0.8], [20, 0, 9, 50, 34, 1], [70, -20, 4, 30, 16, 0.5], [70, 20, 4, 30, 16, 0.5]]) {
    const s = glow(0.05, 0.3, 0.245, w, h, at(a, o, y));
    s.userData.k = k;
    s.layers.enable(0);
    inner.push(s);
  }

  /* teal light on the wood near the hollow */
  const light = new THREE.PointLight(0x86ecd2, 34, 60, 1.6);
  light.position.copy(out.clone().multiplyScalar(13)).setY(5);
  g.add(light);
  await giveWay();
  /* what drifts, winks, falls and drips (air.js) */
  const air = buildAir({ shared, glowTex, origin: pos, out, across, chanW, lite });
  scene.add(air.group);

  /*
   * The forest chapter's puzzle (body: timing and movement): walls of roots across the channel that
   * rise on the tree's in-breath and sink into the water on its out-breath, in a wave that runs
   * toward the tree (gates.js). Sunk until the doors open; sunk for good once the tree has woken.
   */
  const GATE_ALONG = [74, 62, 50, 38];
  const roots = buildGates({ shared, alongs: GATE_ALONG, out, yaw: pathA, lite });
  g.add(roots.group);
  const gates = roots.gates;
  let gatesActive = false;
  let solved = false;
  let surge = 0;
  let wokeAt = -1;
  let leadTo = 200; // how far in the wood is awake (metres from the tree along the channel): it follows the roots crossed
  const _l = new THREE.Vector3();
  // What the water mirrors is drawn a second time, and its ripples blur it: there the coarse wood is enough, with bark
  // that leaves out what only shows close up.
  const waterBark = lite ? bark : forestBark(shared, 0.75, { near: false });
  {
    // (hidden, so that this bark too is made ready when the game loads)
    const seed = new THREE.Mesh(stands[0].coarse, waterBark);
    seed.visible = false;
    Object.assign(seed.userData, stands[0].mesh.userData, { soon: true });
    g.add(seed);
  }
  const api = {
    late,
    /** Called round the drawing of the water's mirror (world.js): on before it, off after. */
    mirrored(on) {
      for (const S of stands) {
        S.mesh.geometry = on || S.far ? S.coarse : S.fine;
        S.mesh.material = on || S.plain ? waterBark : bark;
      }
    },
    out,
    across,
    pos: pos.clone(),
    doorPos: doorWorld,
    entrance: pos.clone().addScaledVector(out, 88),
    gates,
    gateHalfWidth: 8.5,
    /** The water (water.js), for the rings of whatever falls into it: world.js gives it. */
    water: null,
    /** How far inside the wood the eye is, 0 to 1 (world.js). */
    here: 0,
    /** Gate k has been crossed: the light in the wood comes on as far as it, and runs along the bank as it does. */
    crossed(k) {
      if (GATE_ALONG[k] >= leadTo) return;
      leadTo = GATE_ALONG[k];
      shared.lead.value = Math.min(shared.lead.value, GATE_ALONG[k] + 22);
      shared.flash.value = 1;
      air.stir();
    },
    /** Somebody stands before gate G and pushes at it: x, how far across the channel. */
    pushed(G, x) {
      G.touchX = x;
      G.push = Math.min(1, G.push + 0.12);
    },
    /** Testing: keep the root gates sunk (for pictures of the channel). */
    hold: false,
    /** Testing: the stands of trees ({ mesh, fine, coarse, far, ... }); `lod` = 'fine' | 'coarse' overrides the distance rule. */
    stands,
    lod: null,
    /** The height of the forest's own ground at a point of the world (its banks); below zero where it is water. */
    groundAt(x, z) {
      _l.set(x - pos.x, 0, z - pos.z);
      const a = _l.dot(out), o = _l.dot(across);
      if (a < -64 || a > 102 || Math.abs(o) > 64) return -1;
      return groundLocal(a, o);
    },
    /** The player's lantern, for the leaves on the water: where it is, and how bright (0..1). */
    setLamp(p, k) {
      leafU.lampPos.value.copy(p);
      leafU.lampK.value = k;
    },
    /** The doors of the three places open: the hollow brightens and the roots start to breathe. */
    open() {
      gatesActive = true;
    },
    /** The tree wakes: a surge of light, and the roots sink for good. */
    wake() {
      solved = true;
      surge = 1;
      wokeAt = shared.barkTime.value;
      leadTo = 0;
      air.wake();
    },
    get solved() {
      return solved;
    },
  };

  scene.add(g);
  // (the buttresses reach about 13 m from the heart of the trunk at the waterline)
  colliders.push({ x: pos.x, z: pos.z, r: 13.2 });
  // (measured: from 94 m the coarse wood differs from the fine in one pixel in a thousand, along the limbs' edges)
  // (inside the wood the mist hides the difference much sooner)
  // (the coarse wood of today has about the triangles the fine one had when that was measured, so it serves from nearer)
  const FAR_ON = 64, FAR_OFF = 56, FAR_IN = 42, DEPTH_WITHIN = 46;
  updaters.push((t, dt = 0.016, camera = null) => {
    shared.barkTime.value = t;
    // each stand by how far its near edge is: the coarse wood beyond about a hundred metres, the depth
    // copy only for the stands round you (they are what hides the rest)
    if (camera) {
      for (const S of stands) {
        const d = Math.hypot(camera.position.x - S.centre.x, camera.position.z - S.centre.z) - S.radius;
        const far = api.lod ? api.lod === 'coarse' : S.far ? d >= FAR_OFF - (FAR_ON - FAR_IN) * api.here : d > FAR_ON - (FAR_ON - FAR_IN) * api.here;
        if (far !== S.far) {
          S.far = far;
          S.mesh.geometry = far ? S.coarse : S.fine;
        }
        if (S.pre) S.pre.visible = d < DEPTH_WITHIN;
        // (what the near bark adds has faded out eleven metres away: beyond that the plainer one gives the same picture)
        const plain = d > 12;
        if (plain !== S.plain) {
          S.plain = plain;
          S.mesh.material = plain ? waterBark : bark;
        }
      }
    }
    // (in the ending the forest's light is hushed: world.js)
    for (const m of [bark, waterBark, door.bark, ...gates.map((G) => G.bark)]) m.userData.veinPower.value = m.userData.veinBase * hush.value;
    leafU.time.value = t;
    roots.update(t, dt, { active: gatesActive && !solved && !api.hold, water: api.water, eye: camera?.position, hush: hush.value });
    surge = Math.max(0, surge - dt * 0.25);
    // the wood wakes as you come: behind you it is alight, and the edge of that light runs on with each root crossed
    shared.lead.value += (leadTo - shared.lead.value) * (1 - Math.exp(-dt * 0.9));
    shared.flash.value *= Math.exp(-dt * 0.5);
    if (wokeAt >= 0) shared.wake.value = Math.min(160, 0.01 + (t - wokeAt) * 11);
    door.power.value += (((gatesActive ? (solved ? 1.25 : 1.1) : 0.55) + surge * 0.6) * hush.value - door.power.value) * (1 - Math.exp(-dt * 2));
    door.open.value += ((solved ? hush.value : 0) - door.open.value) * (1 - Math.exp(-dt * 0.8));
    door.update(dt);
    // the lit mist round the hollow is the far end of the tunnel: up close it would only wash the picture out
    const dCam = camera ? Math.hypot(camera.position.x - doorWorld.x, camera.position.z - doorWorld.z) : 60;
    doorHalo.material.opacity = (0.02 + door.power.value * 0.04) * (1 + 2.6 * smooth01((dCam - 22) / 34));
    doorMist.material.opacity = (0.1 + door.power.value * 0.13) * (0.25 + 0.75 * smooth01((dCam - 14) / 40));
    for (const m of farTrees) m.visible = api.here > 0.45; // (from outside, in the plain's thin air, they are only cut-outs)
    for (const s of inner) {
      s.material.opacity = (1 - smooth01(api.here * 1.6)) * s.userData.k * hush.value * (gatesActive ? 0.55 : 0.4);
      s.visible = s.material.opacity > 0.01;
    }
    const b = 0.5 + 0.5 * Math.sin(t * 0.75) + surge * 1.1;
    shared.breath.value = b;
    light.intensity = 26 + Math.min(b, 1.3) * 20;
    // the lamps flicker, each to itself
    lamps.forEach((L, i) => {
      const f = 0.86 + 0.09 * Math.sin(t * (7 + L.seed * 5) + L.seed * 40) + 0.05 * Math.sin(t * (17 + L.seed * 9));
      lampUniforms.fLampPow.value[i] = 2.2 * f;
      lampGlows[i].material.opacity = 0.9 * f;
    });
    air.update(t, dt, camera, api.here * hush.value, api.water);
  });
  return api;
};
