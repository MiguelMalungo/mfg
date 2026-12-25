/*
 * World 4, The Tide. Short 5: "The Peach in the Syrup."
 *
 * A tidal flat at slack water: still, shallow, a mirror, ringed far off by low gold dunes under a sky that is amber
 * above (the syrup) and steel blue at the horizon. Two things stand in it. Near where you arrive, a great heart on a
 * thin stem: an anatomical heart printed in dots, with a clock's two hands at its middle (the owner's reference 15).
 * Far across the water, on a low bar of sand, one tree with a round golden crown (reference 16: the place's space
 * and colour are that video's).
 *
 * Each heartbeat is a soft pulse through the heart: it lets go a few of its dots to the wind, and sends a ring out
 * over the water. The ring runs to the tree (the fork it bounces from), jostles its crown (Bentov's peach in its
 * syrup: the brain, moved by every beat) and comes back, fainter. Tune is the time between beats. The heart's long
 * hand goes round once for every beat; its short hand shows where in that round the echo comes home, and so moves
 * only as you tune. Bring the short hand up to twelve: echo and beat fall in step, the water stands in still rings
 * between heart and tree, and the ragged line of the dunes all round (the trace of the body's tiny motion, as he
 * measured it) grows smoother. Then be still: only while you rest does it become one clean wave. The Earth rises
 * beyond the tree, with its own slow wave beside yours: close, never the same.
 *
 * Nothing here flashes: a beat is never shorter than 1.1 s, and its light is a thin ring or a soft pulse, never the
 * whole view (PLAN.md 11). Nothing human is shown: the video's walking figure is an ember light here.
 *
 * The heart's form is sculpted (tools/tide_heart.py: clay by numbers, then the lattice of dots and the paper they
 * are printed on); the tree is grown here. The level as it was before this (a hall of teal stone) is kept in the
 * sessions' notes folder as tide-before-the-shore-round-2026-11-30.js.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, vec3, vec4, float, uv, positionWorld, positionLocal, normalLocal, normalWorld, normalWorldGeometry, cameraPosition, cameraViewMatrix,
  modelWorldMatrix, max, min, mix, smoothstep, exp, pow, dot, length, abs, sin, cos, atan, step, sqrt, clamp, normalize, fract, floor, texture, varying,
  reflector, instancedBufferAttribute, instanceIndex, hash, attribute,
} from 'three/tsl';
import { C, COL, PI, clamp01, fineLine, zeroLine, leaveLayers } from '../lib/look.js';
import { TX } from '../texts.js';

const TAU = 2 * PI;
const TURN = 1.88; // there and back: the place's own time (the hall's was the same)
const HEART = { x: 0, z: 0, yaw: 0.206, S: 6.2 }; // where its stem stands in the water, which way its front looks, metres to one of the sculpt's units
const TREE = { x: 20, z: -60 }; // the fork the ring bounces from
const DIST = Math.hypot(TREE.x - HEART.x, TREE.z - HEART.z);
const SPEED = (2 * DIST) / TURN; // how fast a ring runs (metres a second)
const MID = { x: 10, z: -30 }; // the middle of the flat
const DUNE_R = 175; // how far off the dunes stand
const WALK_R = 118; // how far from the middle you may walk
const SPAWN = [3.5, 16.7, 0, 0.08];
const LAMBDA = 3.1; // the still rings stand this far apart
const BAR = { rx: 3.4, rz: 2.6, h: 0.3 }; // the small mound of gold sand the tree stands on
const barY = (x, z) => {
  const q = ((x - TREE.x) / BAR.rx) ** 2 + ((z - TREE.z) / BAR.rz) ** 2;
  return q < 1 ? BAR.h * (1 - q) ** 2 : 0;
};

/**
 * The place's colours, as they should look on the screen. `shore` is the video's own (reference 16, measured from
 * its stills); `teal` is the same place in the game's antique gold and teal (PLAN.md 6.3). `?pal=teal` shows it.
 */
const PALETTES = {
  shore: {
    topR: '#EEA801', topL: '#BB8015', midR: '#CF9525', midL: '#8E6A37', hazeR: '#978B72', hazeL: '#6E634F',
    blueR: '#5189A4', blueL: '#3E6378', lowR: '#4D829B', lowL: '#41677D', deep: '#2E6781', strand: '#A9877E',
    sand: '#F3A50C', sandShade: '#DC8A08', farSand: '#E38F06', leafLit: '#F6AC12', leaf: '#DB7F09', leafDeep: '#A85C14', bark: '#3B2019',
    ink: '#15100B', paper: '#EDE8DD', hand: '#F3ECDD', earth: '#2F6C86', earthLit: '#6FA6BC', earthDark: '#173C4E',
  },
  teal: {
    topR: '#EFCF83', topL: '#A98D52', midR: '#CDB276', midL: '#857650', hazeR: '#8A957F', hazeL: '#55665D',
    blueR: '#3C8590', blueL: '#1B5A64', lowR: '#3A7E88', lowL: '#22636D', deep: '#0E4C56', strand: '#9A927F',
    sand: '#E7C896', sandShade: '#C29F62', farSand: '#CFAA6A', leafLit: '#F0D48C', leaf: '#D09A45', leafDeep: '#8E5A1C', bark: '#2A170C',
    ink: '#100E04', paper: '#F1E7C8', hand: '#F1EBDA', earth: '#0F5560', earthLit: '#4E979C', earthDark: '#07292E',
  },
};
/**
 * A colour given as it should look: the engine's tone curve takes a part of every colour (most of a dark one), so
 * that part is given beforehand (BUILD.md, "The tone curve makes dark greys into strong colours").
 */
const shown = (hex) => {
  const c = new THREE.Color(hex);
  const m = Math.max(0, Math.min(c.r, c.g, c.b));
  const add = m < 0.04 ? Math.sqrt(m / 6.25) - m : 0.04;
  return uniform(new THREE.Color(c.r + add, c.g + add, c.b + add));
};
const rng = (seed) => {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
};

/** Four layers of soft noise in one small picture that repeats at its edges (looked up, it costs next to nothing). */
function noisePic(size = 256) {
  const layer = (cells, seed) => {
    const R = rng(seed);
    const gx = new Float32Array(cells * cells);
    const gy = new Float32Array(cells * cells);
    for (let i = 0; i < cells * cells; i++) {
      const a = R() * TAU;
      gx[i] = Math.cos(a);
      gy[i] = Math.sin(a);
    }
    const g = (ix, iy, dx, dy) => {
      const k = (((iy % cells) + cells) % cells) * cells + (((ix % cells) + cells) % cells);
      return gx[k] * dx + gy[k] * dy;
    };
    const s5 = (f) => f * f * f * (f * (f * 6 - 15) + 10);
    return (x, y) => {
      const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
      const sx = s5(fx), sy = s5(fy);
      const a = g(x0, y0, fx, fy), b = g(x0 + 1, y0, fx - 1, fy), c = g(x0, y0 + 1, fx, fy - 1), d = g(x0 + 1, y0 + 1, fx - 1, fy - 1);
      const top = a + (b - a) * sx;
      return top + (c + (d - c) * sx - top) * sy;
    };
  };
  const data = new Uint8Array(size * size * 4);
  for (let ch = 0; ch < 4; ch++) {
    const l0 = layer(8, 11 + ch * 7), l1 = layer(16, 23 + ch * 5), l2 = layer(32, 37 + ch * 3);
    for (let j = 0; j < size; j++)
      for (let i = 0; i < size; i++) {
        const x = i / size, y = j / size;
        const v = l0(x * 8, y * 8) * 0.6 + l1(x * 16, y * 16) * 0.28 + l2(x * 32, y * 32) * 0.12;
        data[(j * size + i) * 4 + ch] = Math.max(0, Math.min(255, Math.round((0.5 + v * 0.95) * 255)));
      }
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

/** The heart as tools/tide_heart.py packed it: its dots (where, facing, how open) and its paper (a mesh). */
async function loadHeart(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = await res.arrayBuffer();
  const n = new Uint32Array(buf, 0, 1)[0];
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)).replace(/\0+$/, ''));
  const { dots: N, points: P, triangles: T, lo, hi } = head;
  let o = 4 + n;
  const unpack = (count) => {
    const q = new Uint16Array(buf, o, count * 3);
    o += (count * 6 + 3) & ~3;
    const nq = new Int8Array(buf, o, count * 4);
    o += count * 4;
    const pos = new Float32Array(count * 4); // x, y, z, and how open it is to the sky
    const nor = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      for (let k = 0; k < 3; k++) {
        pos[i * 4 + k] = lo[k] + (q[i * 3 + k] / 65535) * (hi[k] - lo[k]);
        nor[i * 3 + k] = nq[i * 4 + k] / 127;
      }
      pos[i * 4 + 3] = nq[i * 4 + 3] / 127;
    }
    return { pos, nor };
  };
  const dots = unpack(N);
  const paper = unpack(P);
  const tri = new Uint32Array(buf.slice(o, o + T * 12));
  return { head, dots, paper, tri };
}

/**
 * The tree, grown: a trunk in an S, then boughs that reach for points scattered through a wide round crown (each
 * point pulls the nearest twig toward it, and is used up when reached), every limb as thick as what it carries.
 * Gives the limbs as one mesh's numbers and the places where leaves hang.
 */
function growTree(seed = 5) {
  const R = rng(seed);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const nodes = [];
  const add = (p, parent) => {
    nodes.push({ p, parent, kids: [], r: 0 });
    if (parent >= 0) nodes[parent].kids.push(nodes.length - 1);
    return nodes.length - 1;
  };
  const trunk = new THREE.CatmullRomCurve3([V(0.1, -0.3, 0), V(0, 0.1, 0), V(-0.2, 0.7, 0.05), V(-0.5, 1.4, 0.12), V(-0.56, 2.0, 0.06), V(-0.36, 2.6, -0.05), V(-0.1, 3.1, -0.08), V(0.06, 3.5, 0)]).getPoints(16);
  let last = -1;
  for (const p of trunk) last = add(p, last);
  const CROWN = { c: V(0.3, 8.9, 0), r: V(8.4, 5.1, 7.6) };
  const att = [];
  while (att.length < 2400) {
    const x = R() * 2 - 1, y = R() * 2 - 1, z = R() * 2 - 1;
    const d2 = x * x + y * y + z * z;
    if (d2 > 1 || (d2 < 0.16 && R() < 0.7)) continue;
    if (y < -0.62 + 0.3 * (x * x + z * z)) continue; // (flat beneath, drooping a little at its rim)
    att.push({ p: V(CROWN.c.x + x * CROWN.r.x, CROWN.c.y + y * CROWN.r.y, CROWN.c.z + z * CROWN.r.z), near: 0, d: 1e9, alive: true });
  }
  const STEP = 0.4, REACH = 6, KILL = 0.85;
  const seen = (a, from) => {
    for (let i = from; i < nodes.length; i++) {
      const d = a.p.distanceTo(nodes[i].p);
      if (d < a.d) (a.d = d), (a.near = i);
    }
  };
  for (const a of att) seen(a, 0);
  const pull = new Map();
  for (let it = 0; it < 220; it++) {
    pull.clear();
    for (const a of att) {
      if (!a.alive || a.d > REACH) continue;
      const v = pull.get(a.near) || pull.set(a.near, V(0, 0, 0)).get(a.near);
      v.add(a.p.clone().sub(nodes[a.near].p).normalize());
    }
    if (!pull.size) break;
    const from = nodes.length;
    for (const [i, v] of pull) {
      if (nodes[i].kids.length >= 3) continue;
      v.normalize().add(V((R() - 0.5) * 0.25, 0.1 + (R() - 0.5) * 0.25, (R() - 0.5) * 0.25)).normalize();
      const q = nodes[i].p.clone().addScaledVector(v, STEP);
      if (nodes[i].kids.some((k) => nodes[k].p.distanceTo(q) < STEP * 0.5)) continue;
      add(q, i);
    }
    if (nodes.length === from) break;
    for (const a of att) {
      if (!a.alive) continue;
      seen(a, from);
      if (a.d < KILL) a.alive = false;
    }
  }
  // each limb as thick as what it carries (and a little smoothing of its line)
  for (let i = nodes.length - 1; i >= 0; i--) {
    const nd = nodes[i];
    nd.r = nd.kids.length ? Math.sqrt(nd.kids.reduce((s, k) => s + nodes[k].r ** 2, 0)) : 0.012;
  }
  for (let pass = 0; pass < 2; pass++)
    for (let i = trunk.length; i < nodes.length; i++) {
      const nd = nodes[i];
      if (nd.kids.length !== 1) continue;
      nd.p.lerp(nodes[nd.parent].p.clone().add(nodes[nd.kids[0]].p).multiplyScalar(0.5), 0.5);
    }
  const k = 0.34 / nodes[1].r;
  for (const nd of nodes) nd.r = Math.max(0.011, nd.r * k);
  const tipR = Math.min(...nodes.map((nd) => nd.r));
  // (the foot flares into the sand)
  for (let i = 0; i < 5; i++) nodes[i].r *= 1 + 0.5 * (1 - i / 5) ** 2;
  // the limbs: a ring of points round each node, joined to its parent's
  const SIDES = 6;
  const pos = [], nor = [], idx = [];
  const dir = V(0, 1, 0), a = V(0, 0, 0), b = V(0, 0, 0);
  nodes.forEach((nd, i) => {
    dir.copy(nd.parent >= 0 ? nd.p.clone().sub(nodes[nd.parent].p) : V(0, 1, 0)).normalize();
    a.set(1, 0, 0).addScaledVector(dir, -dir.x).normalize();
    b.crossVectors(dir, a);
    for (let s = 0; s < SIDES; s++) {
      const an = (s / SIDES) * TAU;
      const nx = Math.cos(an) * a.x + Math.sin(an) * b.x, ny = Math.cos(an) * a.y + Math.sin(an) * b.y, nz = Math.cos(an) * a.z + Math.sin(an) * b.z;
      pos.push(nd.p.x + nx * nd.r, nd.p.y + ny * nd.r, nd.p.z + nz * nd.r);
      nor.push(nx, ny, nz);
    }
    if (nd.parent < 0) return;
    const p0 = nd.parent * SIDES, q0 = i * SIDES;
    for (let s = 0; s < SIDES; s++) {
      const s1 = (s + 1) % SIDES;
      idx.push(p0 + s, p0 + s1, q0 + s1, p0 + s, q0 + s1, q0 + s);
    }
  });
  // the leaves: small clumps about every twig
  const leaves = [];
  for (const nd of nodes) {
    if (nd.r > tipR * 2.4 || nd.p.y < 4) continue;
    const many = nd.kids.length ? 10 : 30;
    for (let j = 0; j < many; j++) {
      const x = R() * 2 - 1, y = R() * 2 - 1, z = R() * 2 - 1;
      if (x * x + y * y + z * z > 1) continue;
      const p = V(nd.p.x + x * 0.8, nd.p.y + y * 0.55 + 0.15, nd.p.z + z * 0.8);
      // how deep in the crown it hangs (0 at its skin, 1 at its middle), for its shade
      const q = p.clone().sub(CROWN.c).divide(CROWN.r);
      leaves.push(p.x, p.y, p.z, clamp01(1 - q.length()), (p.y - CROWN.c.y) / CROWN.r.y, R(), R());
    }
  }
  return { pos, nor, idx, leaves, count: leaves.length / 7, nodes: nodes.length, top: CROWN.c.y + CROWN.r.y };
}

export default async function makeTide(E) {
  const { player, rest, state, tune } = E;
  const FULL = E.Q.full;
  const scene = new THREE.Scene();
  const P = Object.fromEntries(Object.entries(PALETTES[E.params.get('pal')] || PALETTES.shore).map(([k, v]) => [k, shown(v)]));
  const u = {
    t: uniform(0),
    ages: [uniform(-10), uniform(-10), uniform(-10)], // how long ago each of the last beats left (seconds)
    beats: uniform(0), // how many beats there have been, and how far into this one
    step: uniform(0), // 0..1: how nearly the echo and the next beat fall together
    smooth: uniform(0), // 0..1: the trace, from ragged to one clean wave
    open: uniform(0), // 0..1: the Earth, risen
    bob: uniform(0), // the heart's pulse, and the crown's jostle when the ring reaches it
    jostle: uniform(0),
    restC: uniform(new THREE.Vector2()), restR: uniform(0), restAmt: uniform(0), restPhase: uniform(0),
  };
  const [heartFile, noiseT] = [await loadHeart('assets/tide/heart.bin'), noisePic()];
  const inMirror = cameraPosition.y.lessThan(0); // (the water's mirror picture is taken from under the water)
  const HF = vec2(HEART.x, HEART.z);
  const TF = vec2(TREE.x, TREE.z);
  const MIDv = vec2(MID.x, MID.z);

  /* ───────── the sky: amber above, steel blue at the horizon, murk between; brightest to one side ───────── */
  const GLOW = new THREE.Vector3(Math.sin(0.92), 0, -Math.cos(0.92)); // the bright side: well to the right of the tree as you arrive
  const skyOf = (d) => {
    const side = dot(normalize(vec3(d.x, 0, d.z).add(vec3(1e-4, 0, 0))), uniform(GLOW)).mul(0.5).add(0.5);
    const sideS = smoothstep(0.55, 1.0, side);
    const around = atan(d.x, d.z);
    // (never quite level)
    const y = d.y.sub(sin(around.mul(3).add(1.3)).mul(0.016)).sub(sin(around.mul(7).add(u.t.mul(0.012))).mul(0.006));
    const lo = mix(float(0.12), float(0.23), sideS).add(u.open.mul(0.04)); // where the blue gives way
    const wide = mix(float(0.22), float(0.11), sideS); // and over how much of the sky the murk lies
    const blue = mix(mix(P.lowL, P.lowR, sideS), mix(P.blueL, P.blueR, sideS), smoothstep(0.0, 0.1, y));
    const haze = mix(P.hazeL, P.hazeR, sideS);
    const mid = mix(P.midL, P.midR, sideS);
    const top = mix(P.topL, P.topR, sideS);
    const a1 = mix(blue, haze, smoothstep(lo.sub(0.03), lo.add(wide.mul(0.4)), y));
    const a2 = mix(a1, mid, smoothstep(lo.add(wide.mul(0.3)), lo.add(wide), y));
    return mix(a2, top, smoothstep(lo.add(wide.mul(0.8)), 0.92, y));
  };
  scene.backgroundNode = skyOf(normalWorldGeometry);

  /* ───────── the rings a beat sends over the water: out from the heart, and back from the tree ───────── */
  const ringsAt = (dH, dT, width) => {
    let going = float(0);
    let coming = float(0);
    for (const a of u.ages) {
      const d = a.mul(SPEED);
      const xg = dH.sub(d).div(width);
      going = going.add(exp(xg.mul(xg).negate()).mul(step(0, a)).mul(exp(dH.mul(-1 / 110))));
      const back = d.sub(DIST); // how far the answer has come from the tree
      const xc = dT.sub(back).div(width);
      coming = coming.add(exp(xc.mul(xc).negate()).mul(step(0, back)).mul(exp(dT.mul(-1 / 110))));
    }
    return { going, coming };
  };
  const restRings = (p) => {
    const rr = length(p.xz.sub(u.restC));
    const ring = fineLine(rr.max(0.05).log().div(Math.log(1.1)).sub(u.restPhase), 0.14);
    return ring.line.mul(ring.dim).mul(smoothstep(u.restR, u.restR.mul(0.8), rr)).mul(smoothstep(0.3, 1, rr)).mul(exp(rr.mul(-1 / 30))).mul(u.restAmt);
  };

  /* ───────── the water: a mirror; where it is shallowest, the wet sand shows through ───────── */
  const refl = reflector({ resolutionScale: FULL ? 0.5 : 0.35 });
  refl.target.rotateX(-PI / 2);
  scene.add(refl.target);
  {
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    const toEye = cameraPosition.sub(p);
    const far = length(toEye);
    const V = toEye.div(far);
    const relH = p.xz.sub(HF);
    const relT = p.xz.sub(TF);
    const dH = length(relH);
    const dT = length(relT);
    const { going, coming } = ringsAt(dH, dT, 1.5);
    const fine = ringsAt(dH, dT, 0.17);
    // the skin of the water: a ripple under each passing ring; still rings when beat and echo fall in step
    const still = sin(dH.mul(TAU / LAMBDA)).mul(exp(dH.mul(-1 / 55))).add(sin(dT.mul(TAU / LAMBDA)).mul(exp(dT.mul(-1 / 55)))).mul(u.step);
    const slopeH = cos(dH.mul(TAU / LAMBDA)).mul(exp(dH.mul(-1 / 55))).mul(u.step).mul(0.05).add(going.mul(sin(dH.mul(2.4).sub(u.t.mul(9)))).mul(0.045).mul(u.step.oneMinus()));
    const slopeT = cos(dT.mul(TAU / LAMBDA)).mul(exp(dT.mul(-1 / 55))).mul(u.step).mul(0.05).add(coming.mul(sin(dT.mul(2.4).sub(u.t.mul(9)))).mul(0.03).mul(u.step.oneMinus()));
    // (and the faintest breathing, so that it is water and not glass)
    const breath = texture(noiseT, p.xz.mul(1 / 23).add(vec2(u.t.mul(0.004), u.t.mul(0.003)))).rg.sub(0.5).mul(0.006);
    // (the standing waves are calm close about you: the words stand over this water, and its mirror there would
    // otherwise throw bright stripes of the sky behind them)
    const tilt = relH.div(dH.max(0.01)).mul(slopeH).add(relT.div(dT.max(0.01)).mul(slopeT)).mul(smoothstep(10, 34, far)).add(breath);
    const N = normalize(vec3(tilt.x.negate(), 1, tilt.y.negate()));
    const facing = max(dot(V, N), 0);
    // where the sand lies just under: bars across the flat, the strand at the dunes' foot, the rim of the tree's bar
    const dM = length(p.xz.sub(MIDv));
    const rim = smoothstep(1.25, 1.0, length(relT.div(vec2(BAR.rx, BAR.rz))));
    const strand = smoothstep(DUNE_R - 62, DUNE_R - 48, dM);
    const bar = max(strand, rim);
    // (fine ripple marks in the sand, where you are near enough to see them)
    const rib = sin(p.x.mul(0.62).add(p.z.mul(0.78)).mul(TAU / 0.13).add(texture(noiseT, p.xz.mul(1 / 6)).b.mul(9)));
    const sand = P.strand.mul(rib.mul(0.05).mul(smoothstep(22, 5, far)).add(1)).mul(texture(noiseT, p.xz.mul(1 / 9)).a.mul(0.16).add(0.92));
    refl.uvNode = refl.uvNode.add(tilt.mul(float(1.4).div(far.mul(0.1).add(1))));
    const mirror = refl.rgb;
    const seen = mix(mix(P.deep, mirror, pow(float(1).sub(facing), 3).mul(0.7).add(0.3)), mix(sand, mirror, pow(float(1).sub(facing), 9).mul(0.3).add(0.04)), bar);
    // under the heart: the dark rings round its stem (reference 15)
    const wobble = texture(noiseT, relH.div(dH.max(0.01)).mul(0.21).add(dH.mul(0.013))).r.sub(0.5).mul(1.6);
    const dark = fineLine(dH.div(0.62).add(wobble).sub(u.t.mul(0.16)), 0.3);
    const stain = dark.line.mul(smoothstep(0.25, 0.7, dH)).mul(exp(dH.mul(-1 / 3.4))).mul(0.8).add(exp(dH.mul(dH).mul(-1 / 22)).mul(0.22));
    const crestH = fineLine(dH.div(LAMBDA).add(0.25), 0.02);
    const crestT = fineLine(dT.div(LAMBDA).add(0.25), 0.02);
    const crests = crestH.line.mul(crestH.dim).mul(exp(dH.mul(-1 / 60))).mul(smoothstep(2, 6, dH)).add(crestT.line.mul(crestT.dim).mul(exp(dT.mul(-1 / 60))).mul(smoothstep(9, 15, dT)));
    m.colorNode = seen.mul(stain.oneMinus())
      .add(COL.lit.mul(going.mul(0.16).add(coming.mul(0.09))))
      // (each ring thin and bright far off, and faint as it passes under you: the words stand over this water)
      .add(COL.glow.mul(fine.going.mul(1.25).add(fine.coming.mul(0.62))).mul(smoothstep(3, 16, far).mul(0.8).add(0.2)))
      .add(COL.glow.mul(crests).mul(u.step).mul(0.16).mul(smoothstep(14, 40, far)))
      .add(COL.lit.mul(still.mul(0.5).add(0.5)).mul(u.step).mul(0.03))
      // (Rest's rings: fine, and no brighter than this pale water and the words over it allow)
      .add(COL.lit.mul(restRings(p)).mul(0.3));
    const g = new THREE.CircleGeometry(DUNE_R + 70, 96);
    g.rotateX(-PI / 2);
    m.userData.mirror = true; // (see ask, engine.js)
    const water = new THREE.Mesh(g, m);
    water.position.set(MID.x, 0, MID.z);
    scene.add(water);
  }

  /* ───────── the dunes all round: their line is the trace, ragged, or one clean wave ───────── */
  {
    const HMAX = 16;
    const dune = (radius, far) => {
      const m = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
      const p = positionWorld;
      const rel = p.xz.sub(MIDv);
      const ang = atan(rel.x.negate(), rel.y.negate()); // (its seam is behind you as you arrive)
      const turn = ang.div(TAU);
      let h;
      if (far) h = float(8.2).add(sin(ang.mul(4).add(2)).mul(2.4)).add(sin(ang.mul(9).add(0.7)).mul(1.1)).add(sin(ang.mul(23)).mul(0.35));
      else {
        const n1 = texture(noiseT, vec2(turn.mul(12).add(u.t.mul(0.011)), 0.13)).r.sub(0.5);
        const n2 = texture(noiseT, vec2(turn.mul(41).sub(u.t.mul(0.05)), 0.37)).g.sub(0.5);
        const n3 = texture(noiseT, vec2(turn.mul(131).add(u.t.mul(0.09)), 0.71)).b.sub(0.5);
        const ragged = n1.mul(1.6).add(n2.mul(1.1)).add(n3.mul(0.5)).mul(2.0).add(sin(ang.mul(5).add(1)).mul(0.9));
        const clean = sin(ang.mul(26).sub(u.t.mul(0.25))).mul(1.5);
        h = float(4.6).add(mix(ragged, clean, u.smooth));
      }
      const up = p.y.div(h).clamp(0, 1);
      const sand = far ? mix(P.sandShade, P.farSand, up) : mix(P.sandShade, P.sand, smoothstep(0.0, 0.85, up));
      // the trace itself: a fine bright line along the crest
      m.colorNode = far ? sand : sand.add(COL.glow.mul(zeroLine(p.y.sub(h))).mul(float(0.2).add(u.smooth.mul(0.45))));
      m.opacityNode = step(p.y, h);
      m.alphaTest = 0.5;
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, HMAX, 320, 1, true), m);
      mesh.position.set(MID.x, HMAX / 2 - 0.02, MID.z);
      scene.add(mesh);
    };
    dune(DUNE_R + 48, true);
    dune(DUNE_R, false);
  }

  /* ───────── the heart: dots on a lattice, the paper they are printed on, a clock's hands ───────── */
  const heart = new THREE.Group();
  const hd = heartFile.head;
  heart.rotation.y = HEART.yaw;
  {
    const foot = new THREE.Vector3(0.118, 0, 0.045).applyAxisAngle(new THREE.Vector3(0, 1, 0), HEART.yaw).multiplyScalar(HEART.S);
    heart.position.set(HEART.x - foot.x, -hd.stemFoot * HEART.S, HEART.z - foot.z);
  }
  heart.scale.setScalar(HEART.S);
  scene.add(heart);
  const hub = new THREE.Group();
  {
    const PITCH = hd.pitch;
    const ND = hd.dots;
    const WIND = uniform(new THREE.Vector3(0.78, 0.58, -0.22).normalize()); // the way its dots are blown (its own axes): up, and to the right as you arrive
    const LV = uniform(new THREE.Vector3(-0.42, 0.52, 0.74).normalize()); // the print's light, in the eye's own axes: from over your left shoulder
    /** How much ink a point of the form takes: its facing in the eye's axes, how open it is, how high on the heart. */
    const inkOf = (vN, open, y) => {
      const lam = dot(vN, LV).mul(0.5).add(0.5);
      const light = lam.pow(2.6).mul(open.mul(0.85).add(0.15)).mul(smoothstep(-0.45, 0.5, y).mul(0.8).add(0.2));
      return float(1).sub(smoothstep(0.2, 0.72, light)).mul(0.96).add(0.04);
    };
    /** How far gone a point of the heart is: 0 whole, 1 blown away (its upper right, ragged). */
    const wob3 = (q) => sin(q.x.mul(9.1).add(q.y.mul(4.3))).mul(sin(q.y.mul(11.7).sub(q.z.mul(7.9)).add(1.3))).mul(0.5).add(sin(q.z.mul(13.3).add(q.x.mul(5.1))).mul(0.25));
    const looseAt = (q) => smoothstep(-0.14, 0.2, dot(q.sub(vec3(0.3, 0.46, 0.0)), WIND).add(wob3(q).mul(0.15)));
    /** The pulse: a soft swelling that runs down the heart from its vessels to its apex after each beat. */
    const swellAt = (y) => {
      const front = float(0.75).sub(u.ages[0].max(0).mul(2.6));
      const x = y.sub(front).div(0.24);
      return exp(x.mul(x).negate()).mul(step(0, u.ages[0])).mul(exp(u.ages[0].max(0).mul(-1.4))).mul(0.014);
    };
    /** How many pixels apart the dots stand, seen from here: too close, and they are shown as tone instead. */
    const merged = (wp) => inMirror.select(float(1), smoothstep(2.5, 1.5, float(PITCH * HEART.S).div(length(cameraPosition.sub(wp)).mul(E.pixelAngle))));

    // the paper
    {
      const g = new THREE.BufferGeometry();
      const pp = new Float32Array(hd.points * 3);
      const open = new Float32Array(hd.points);
      for (let i = 0; i < hd.points; i++) {
        pp[i * 3] = heartFile.paper.pos[i * 4];
        pp[i * 3 + 1] = heartFile.paper.pos[i * 4 + 1];
        pp[i * 3 + 2] = heartFile.paper.pos[i * 4 + 2];
        open[i] = heartFile.paper.pos[i * 4 + 3];
      }
      g.setAttribute('position', new THREE.BufferAttribute(pp, 3));
      g.setAttribute('normal', new THREE.BufferAttribute(heartFile.paper.nor, 3));
      g.setAttribute('open', new THREE.BufferAttribute(open, 1));
      g.setIndex(new THREE.BufferAttribute(heartFile.tri, 1));
      g.computeBoundingSphere();
      const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
      m.positionNode = positionLocal.add(normalLocal.mul(swellAt(positionLocal.y)));
      const vN = cameraViewMatrix.mul(vec4(normalWorld, 0)).xyz;
      const ink = inMirror.select(float(0.86), inkOf(vN, attribute('open', 'float'), positionLocal.y));
      // (the paper itself takes a little of the form's shade, as the reference's pale parts do)
      const paperTone = P.paper.mul(ink.oneMinus().mul(0.16).add(0.84));
      m.colorNode = mix(paperTone, P.ink, ink.mul(merged(positionWorld)));
      // it ends raggedly, in little squares, where the heart is blown away
      const cell = floor(positionLocal.div(PITCH * 2).add(0.5));
      const chance = hash(cell.x.add(200).mul(311).add(cell.y.add(200).mul(733)).add(cell.z.add(200).mul(1291)));
      m.opacityNode = step(looseAt(cell.mul(PITCH * 2)).add(chance.sub(0.5).mul(0.2)), 0.42);
      m.alphaTest = 0.5;
      heart.add(new THREE.Mesh(g, m));
    }

    // the dots
    {
      const aPos = instancedBufferAttribute(new THREE.InstancedBufferAttribute(heartFile.dots.pos, 4));
      const aNor = instancedBufferAttribute(new THREE.InstancedBufferAttribute(heartFile.dots.nor, 3));
      const home = aPos.xyz;
      const r1 = hash(instanceIndex);
      const r2 = hash(instanceIndex.add(ND));
      const r3 = hash(instanceIndex.add(ND * 2));
      // how far gone: a firm dot never leaves; a looser one lets go at a beat, drifts down the wind and dwindles, and
      // grows again where it was; the farthest gone are always adrift
      const loose = looseAt(home).add(r1.sub(0.5).mul(0.22));
      const L0 = 0.38;
      const ROUND = 6; // (beats: each dot's own round of letting go and growing back)
      const a = fract(u.beats.div(ROUND).sub(floor(r2.mul(ROUND)).div(ROUND)).sub(r3.mul(0.3 / ROUND))).mul(ROUND); // beats since it last let go
      const fly = clamp(loose.sub(L0).div(1 - L0), 0, 1).pow(0.6).mul(ROUND); // for how many of them it is adrift
      const adrift = step(a, fly).mul(step(L0, loose));
      const k = a.div(fly.max(0.001)).clamp(0, 1);
      const turn = vec3(sin(a.mul(1.7).add(r1.mul(40))), cos(a.mul(1.3).add(r2.mul(40))), sin(a.mul(2.1).add(r3.mul(17))));
      const drift = WIND.mul(a.mul(0.105).mul(r1.mul(0.9).add(0.6))).add(turn.mul(a.mul(0.013)));
      const at = home.add(drift.mul(adrift)).add(aNor.mul(swellAt(home.y).add(PITCH * 0.12)));
      const wp = modelWorldMatrix.mul(vec4(at, 1)).xyz;
      const vN = cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(aNor, 0))).xyz.normalize();
      const ink = inkOf(vN, aPos.w, home.y);
      const grown = smoothstep(fly, fly.add(0.7), a).max(step(loose, L0));
      const pix = length(cameraPosition.sub(wp)).mul(E.pixelAngle).div(HEART.S); // one pixel, in the heart's own units
      // (a round dot covers its share of the screen's square when its width is that share's root times 1.13; past
      // about four fifths they touch, and at full ink they overlap with no paper left between)
      const sHome = sqrt(ink).mul(1.2).mul(swellAt(home.y).mul(14).add(1)).mul(grown).mul(merged(wp).oneMinus());
      const sFly = sin(k.pow(0.6).mul(PI)).mul(r3.mul(0.5).add(0.42));
      const size = varying(mix(sHome, sFly, adrift));
      const square = varying(adrift);
      const m = new THREE.SpriteNodeMaterial();
      m.transparent = false;
      m.depthWrite = true;
      m.positionNode = at;
      m.scaleNode = inMirror.select(float(0), mix(sHome.mul(PITCH), max(sFly.mul(PITCH), pix.mul(1.3)).mul(step(0.02, sFly)), adrift));
      // round where it is small, square where the dots have grown into one another (as a printer's dots do)
      const q = abs(uv().sub(0.5)).mul(2);
      const n = mix(float(2.3), float(7), square);
      m.opacityNode = step(pow(pow(q.x, n).add(pow(q.y, n)), float(1).div(n)), 0.97).mul(step(0.01, size));
      m.alphaTest = 0.5;
      m.colorNode = P.ink;
      const dots = new THREE.Sprite(m);
      dots.count = ND;
      dots.frustumCulled = false;
      heart.add(dots);
    }

    // the clock: a hub, a long hand that goes round with every beat, a short one that shows where the echo comes home
    {
      const ivory = new THREE.MeshBasicNodeMaterial();
      const vN = cameraViewMatrix.mul(vec4(normalWorld, 0)).xyz;
      ivory.colorNode = P.hand.mul(dot(vN, LV).mul(0.5).add(0.5).pow(1.4).mul(0.62).add(0.42)).mul(inMirror.select(float(0.3), float(1)));
      const inkM = new THREE.MeshBasicNodeMaterial();
      inkM.colorNode = P.ink.mul(dot(vN, LV).max(0).pow(6).mul(6).add(1));
      const blade = (len, tail, w0, w1, round) => {
        const s = new THREE.Shape();
        s.moveTo(-w0, -tail);
        s.lineTo(w0, -tail);
        s.lineTo(w1, len);
        if (round) s.absarc(0, len, w1, 0, PI, false);
        else s.lineTo(0, len + w1 * 3);
        s.lineTo(-w1, len);
        s.lineTo(-w0, -tail);
        const g = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 2, curveSegments: 16 });
        return g;
      };
      const long = new THREE.Mesh(blade(hd.dial * 0.99, 0.07, 0.0085, 0.003, false), ivory);
      long.position.z = 0.03;
      const short = new THREE.Group();
      const sb = new THREE.Mesh(blade(hd.dial * 0.56, 0.05, 0.013, 0.0095, true), ivory);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.014, 40).rotateX(PI / 2), inkM);
      knob.position.set(0, hd.dial * 0.56 + 0.024, 0.007);
      short.add(sb, knob);
      short.position.z = 0.012;
      const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.05, 48).rotateX(PI / 2), inkM);
      boss.position.z = 0.022;
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 10, 48), ivory);
      collar.position.z = 0.046;
      hub.add(long, short, boss, collar);
      hub.position.set(hd.hub[0], hd.hub[1], hd.hub[2] + 0.03);
      hub.userData = { long, short };
      heart.add(hub);
      // the dial's ticks, set on the clay wherever it faces you
      const tick = new THREE.BoxGeometry(0.014, 0.05, 0.01);
      for (const tk of hd.ticks) {
        if (tk.z == null || tk.z < hd.hub[2] - 0.2) continue;
        const t = new THREE.Mesh(tick, ivory);
        t.position.set(tk.x, tk.y, tk.z + 0.016);
        t.rotation.z = -((tk.hour % 12) * PI) / 6;
        if (tk.hour % 3 === 0) t.scale.set(1.5, 1.35, 1);
        heart.add(t);
      }
    }
  }

  /* ───────── the tree on its bar of sand: the fork the ring comes back from, and the crown it jostles ───────── */
  {
    const tree = new THREE.Group();
    tree.position.set(TREE.x, BAR.h - 0.04, TREE.z);
    tree.rotation.y = 2.5;
    scene.add(tree);
    const grown = growTree(5);
    const lift = (y) => u.jostle.mul(0.2).mul(smoothstep(3.5, 12, y));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(grown.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(grown.nor, 3));
    g.setIndex(grown.idx);
    const bm = new THREE.MeshBasicNodeMaterial();
    bm.positionNode = positionLocal.add(vec3(0, lift(positionLocal.y), 0));
    const vN = cameraViewMatrix.mul(vec4(normalWorld, 0)).xyz;
    bm.colorNode = P.bark.mul(dot(vN, vec3(-0.35, 0.6, 0.72)).mul(0.5).add(0.5).pow(1.5).mul(1.5).add(0.45));
    tree.add(new THREE.Mesh(g, bm));
    // the leaves: flecks of gold, lighter over the top of the crown and at its skin, deeper within and beneath
    const NL = grown.count;
    const la = new Float32Array(NL * 4), lb = new Float32Array(NL * 4);
    for (let i = 0; i < NL; i++) {
      la.set(grown.leaves.slice(i * 7, i * 7 + 4), i * 4);
      lb.set(grown.leaves.slice(i * 7 + 4, i * 7 + 7), i * 4);
    }
    const aA = instancedBufferAttribute(new THREE.InstancedBufferAttribute(la, 4));
    const aB = instancedBufferAttribute(new THREE.InstancedBufferAttribute(lb, 4));
    const lm = new THREE.SpriteNodeMaterial();
    lm.transparent = false;
    lm.depthWrite = true;
    const sway = vec3(sin(u.t.mul(0.5).add(aB.y.mul(40))), 0, cos(u.t.mul(0.37).add(aB.z.mul(40)))).mul(0.025);
    lm.positionNode = aA.xyz.add(sway).add(vec3(0, lift(aA.y), 0));
    lm.scaleNode = aB.y.mul(0.2).add(0.17);
    const d = length(uv().sub(0.5).mul(vec2(1, 1.25)));
    lm.opacityNode = smoothstep(0.5, 0.44, d);
    lm.alphaTest = 0.5;
    const lit = varying(smoothstep(-0.5, 0.9, aB.x).mul(0.62).add(aA.w.oneMinus().pow(2).mul(0.38)).add(aB.z.sub(0.5).mul(0.3)));
    lm.colorNode = mix(mix(P.leafDeep, P.leaf, smoothstep(0.05, 0.5, lit)), P.leafLit, smoothstep(0.45, 0.95, lit));
    const leaves = new THREE.Sprite(lm);
    leaves.count = NL;
    leaves.frustumCulled = false;
    tree.add(leaves);

    // its bar of sand
    const ring = new THREE.RingGeometry(0.001, 1, 64, 10);
    ring.rotateX(-PI / 2);
    const rp = ring.attributes.position;
    for (let i = 0; i < rp.count; i++) {
      const x = TREE.x + rp.getX(i) * BAR.rx, z = TREE.z + rp.getZ(i) * BAR.rz;
      rp.setXYZ(i, x, barY(x, z) - 0.03, z);
    }
    const sm = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    sm.colorNode = mix(P.strand, mix(P.sandShade, P.sand, smoothstep(0.06, 0.26, p.y)), smoothstep(0.0, 0.08, p.y)).mul(texture(noiseT, p.xz.mul(1 / 7)).a.mul(0.14).add(0.93));
    scene.add(new THREE.Mesh(ring, sm));
  }

  /* ───────── an ember light walking past the tree (the video's walker: nothing human is shown here) ───────── */
  const WALK = (() => {
    const f = new THREE.Vector2(TREE.x - SPAWN[0], TREE.z - SPAWN[1]).normalize();
    return { right: new THREE.Vector2(-f.y, f.x), toward: f.clone().negate(), len: 64, speed: 1.15 };
  })();
  const walker = (() => {
    const m = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    const d = length(uv().sub(0.5)).mul(2);
    m.colorNode = COL.emberLit.mul(exp(d.mul(d).mul(-6))).mul(1.1).add(C('#FFC98A').mul(exp(d.mul(d).mul(-60))).mul(1.3));
    if (FULL) leaveLayers(m);
    const sp = new THREE.Sprite(m);
    sp.scale.setScalar(1.1);
    scene.add(sp);
    return sp;
  })();
  const walk = (t) => {
    const k = ((t * WALK.speed) % (WALK.len + 30)) - WALK.len / 2; // (a while unseen between one crossing and the next)
    const x = TREE.x + WALK.toward.x * 3.5 + WALK.right.x * k;
    const z = TREE.z + WALK.toward.y * 3.5 + WALK.right.y * k;
    const fade = clamp01((WALK.len / 2 - Math.abs(k)) / 6);
    walker.position.set(x, barY(x, z) + 1.15 + 0.03 * Math.sin(t * 5.2), z);
    walker.scale.setScalar(1.1 * fade + 0.001);
  };

  /* ───────── the Earth, beyond the tree when it rises, and the two waves side by side ───────── */
  const EARTH = { r: 170, x: MID.x + (TREE.x - HEART.x) * 6.2, z: MID.z + (TREE.z - HEART.z) * 6.2, low: -200, high: -40 };
  const earth = new THREE.Group();
  earth.position.set(EARTH.x, EARTH.low, EARTH.z);
  scene.add(earth);
  {
    // lit from the bright side of the sky, behind it: a crescent, the rest dim in the air's blue
    const m = new THREE.MeshBasicNodeMaterial();
    const q = uv();
    const sun = normalize(vec3(GLOW.x * 0.9, 0.42, GLOW.z * 0.9 - 0.25));
    const lam = max(dot(normalWorld, sun), 0);
    const V = normalize(cameraPosition.sub(positionWorld));
    const rim = pow(float(1).sub(max(dot(normalWorld, V), 0)), 3);
    const lat = fineLine(q.y.mul(9), 0.01);
    const lon = fineLine(q.x.mul(12).add(u.t.mul(0.01)), 0.01);
    const lands = smoothstep(0.52, 0.62, texture(noiseT, vec2(q.x.mul(3).add(u.t.mul(0.004)), q.y.mul(1.5))).r).mul(0.5);
    // your wave and the planet's, round its upper half (the part that has risen over the dunes): seven turns to its seven and four fifths (35 and 39 round the
    // whole globe), so they drift apart and together
    const mine = zeroLine(q.y.sub(0.8).sub(sin(q.x.mul(TAU * 35).sub(u.t.mul(1.1))).mul(0.012)).mul(400));
    const hers = zeroLine(q.y.sub(0.7).sub(sin(q.x.mul(TAU * 39).sub(u.t.mul(1.22))).mul(0.012)).mul(400));
    const body = mix(P.earthDark, mix(P.earth, P.earthLit, lands), smoothstep(0.0, 0.35, lam).mul(0.85).add(0.15));
    const lines = COL.lit.mul(max(lat.line.mul(lat.dim), lon.line.mul(lon.dim))).mul(0.3);
    const waves = mix(COL.emberLit, COL.glow, 0.6).mul(mine).mul(1.2).add(mix(P.earthLit, COL.glow, 0.5).mul(hers).mul(1.05));
    // (four hundred metres of the place's own air between: it takes on some of the blue of the low sky)
    m.colorNode = mix(body.add(lines).add(P.earthLit.mul(rim).mul(lam.mul(0.8).add(0.2)).mul(0.5)), P.blueR, 0.22).add(waves.mul(smoothstep(0.55, 1, u.open)).mul(inMirror.select(float(0.3), float(1))));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(EARTH.r, 128, 64), m);
    ball.rotation.z = 0.12;
    earth.add(ball);
    // two rings of fine gold about it
    const rm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    rm.colorNode = COL.glow.mul(0.9);
    rm.opacityNode = u.open.mul(0.28);
    if (FULL) leaveLayers(rm);
    [[1.22, 0.3, 0.1], [1.4, -0.5, 0.4]].forEach(([k, rx, rz]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(EARTH.r * k, 0.2, 6, 240), rm);
      ring.rotation.set(PI / 2 + rx, 0, rz);
      earth.add(ring);
    });
  }

  /* ───────── what you do here ───────── */
  const TXT = TX.tide;
  const s = { t: 0, stage: 0, tStage: 0, phase: 0, beats: 0, period: 1.3, ages: [-10, -10, -10], echoed: [true, true, true], jostled: [true, true, true], jostleT: 9, inStep: 0, lockT: 0, still: 0, done: false };
  const periodOf = (n) => 1.1 + 1.6 * n;
  const nOf = (T) => (T - 1.1) / 1.6;
  const tmp = new THREE.Vector3();
  const heartMid = new THREE.Vector3(HEART.x, -hd.stemFoot * HEART.S, HEART.z);
  /** Where the hands stand: the long one by how far into the beat you are, the short one by where the echo comes home. */
  const setHands = () => {
    hub.userData.long.rotation.z = -TAU * s.phase;
    hub.userData.short.rotation.z = -TAU * ((TURN / s.period) % 1);
  };

  const world = {
    name: 'tide',
    title: 'The Tide',
    scene,
    spawn: SPAWN,
    post: { bloom: [0.32, 0.5, 0.9], exposure: 1.0, bokeh: 0.05, grain: 0.1, ao: 0.02, range: 200, rangeK: 3 },
    arrive: { h: 5, dur: 3.4, tilt: 0.28 },
    walk: { speed: 3.3, run: 6.5 },
    restReach: 40,
    tuneScale: 1.2,
    s, u, TURN, TREE, HEART, heart, earth,
    steps: 'water',

    enter() {
      Object.assign(s, { t: 0, stage: 0, tStage: 0, phase: 0, beats: 0, inStep: 0, lockT: 0, still: 0, done: false, said6: false, homeAt: 0, ages: [-10, -10, -10], echoed: [true, true, true], jostled: [true, true, true], jostleT: 9 });
      tune.n = 0.12;
      tune.prev = tune.n;
      u.step.value = 0;
      u.smooth.value = 0;
      u.open.value = 0;
    },

    update(dt) {
      s.t += dt;
      s.tStage += dt;
      u.t.value = s.t;
      const live = state.started;
      u.restC.value.copy(rest.c);
      u.restR.value = rest.r;
      u.restAmt.value = rest.amt;
      u.restPhase.value = (state.t - rest.since) * 0.4;

      // Tune is the time between beats; all but found and let go, it settles onto the place's own
      const tuning = state.t - tune.last < 0.35;
      if (live && !tuning && s.stage >= 2 && Math.abs(periodOf(tune.n) - TURN) < 0.09) tune.n += (nOf(TURN) - tune.n) * (1 - Math.exp(-dt * 2));
      s.period = periodOf(tune.n);
      const off = Math.abs(s.period - TURN);
      // the heart
      for (let i = 0; i < 3; i++) if (s.ages[i] > -5) s.ages[i] += dt;
      s.phase += dt / s.period;
      if (s.phase >= 1) {
        s.phase -= 1;
        s.beats += 1;
        s.ages.unshift(0);
        s.ages.length = 3;
        s.echoed.unshift(false);
        s.echoed.length = 3;
        s.jostled.unshift(false);
        s.jostled.length = 3;
        if (dt > 0) E.sfx?.heart(1);
      }
      s.jostleT += dt;
      for (let i = 0; i < 3; i++) {
        u.ages[i].value = s.ages[i];
        // the ring is at the tree: its crown is jostled
        if (!s.jostled[i] && s.ages[i] >= TURN / 2) (s.jostled[i] = true), (s.jostleT = s.ages[i] - TURN / 2), dt > 0 && E.sfx?.leaves();
        // the echo is home again
        if (!s.echoed[i] && s.ages[i] >= TURN) {
          s.echoed[i] = true;
          if (dt > 0 && off > 0.05) E.sfx?.heart(0.42);
        }
      }
      u.beats.value = s.beats + s.phase;
      // the heart's pulse, and the crown lifted by the ring and settling
      const a0 = Math.max(0, s.ages[0]);
      u.bob.value = Math.exp(-a0 * 3.2) * Math.sin(Math.min(1, a0 * 7) * PI * 0.5);
      u.jostle.value = Math.exp(-s.jostleT * 2.6) * Math.sin(Math.min(1, s.jostleT * 6) * PI * 0.5);
      setHands();
      walk(s.t);

      // in step?
      const near = clamp01(1 - off / 0.45);
      const locked = off < 0.03;
      s.lockT = locked && s.stage >= 2 ? s.lockT + dt : 0;
      u.step.value += ((s.stage >= 3 ? 1 : near ** 3 * 0.5) - u.step.value) * (1 - Math.exp(-dt * 1.6));
      // the trace: smoother the nearer you are; one clean wave only while you are still
      const stillNow = rest.amt > 0.85;
      if (s.stage === 3) s.still = Math.max(0, s.still + (stillNow ? dt : -dt * 2));
      const want = s.stage >= 4 ? 1 : s.stage === 3 ? 0.6 + 0.4 * clamp01(s.still / 6) : near ** 2 * 0.5;
      u.smooth.value += (want - u.smooth.value) * (1 - Math.exp(-dt * 1.4));
      u.open.value += ((s.stage >= 4 ? 1 : 0) - u.open.value) * (1 - Math.exp(-dt * 0.22));
      earth.position.y = EARTH.low + (EARTH.high - EARTH.low) * u.open.value;

      const next = (k) => ((s.stage = k), (s.tStage = 0));
      const gone = Math.hypot(player.pos.x - SPAWN[0], player.pos.z - SPAWN[1]); // how far you have walked from where you arrived
      if (s.stage === 0 && s.t > 3 && live) (E.say(TXT.beat, 8), E.say(TXT.peach, 9), next(1));
      else if (s.stage === 1 && (gone > 24 || s.tStage > 30)) (E.say(TXT.lab, 9), E.say(TXT.step, 12), next(2));
      else if (s.stage === 2 && s.lockT > 1.2) (E.audio?.bell(196, 0.7), E.say(TXT.smooth, 9), next(3));
      else if (s.stage === 3 && s.still > 6) (E.audio?.bell(293.66, 0.7), next(4));
      else if (s.stage === 4 && s.tStage > 7 && !s.said6) ((s.said6 = true), E.say(TXT.hz, 12));
      else if (s.stage === 4 && s.tStage > 22 && !s.done) {
        s.done = true;
        E.note(TXT.note).then(() => {
          E.say(TXT.try, 10);
          E.save.set('tide', true);
          s.homeAt = s.t + 10.5;
        });
      }
      if (s.homeAt && s.t > s.homeAt) (s.homeAt = 0), E.home();

      E.audio?.set({ air: 0.45, airHz: 150 + 90 * u.open.value, drone: 0.3 + 0.3 * u.step.value + 0.25 * u.open.value, droneHz: 49 + 5.6 * u.open.value, rest: rest.amt * 0.5 });
    },

    confine(p) {
      const dx = p.x - MID.x, dz = p.z - MID.z;
      const far = Math.hypot(dx, dz);
      if (far > WALK_R) (p.x = MID.x + (dx * WALK_R) / far), (p.z = MID.z + (dz * WALK_R) / far);
      // (not through the heart's stem, nor the tree's trunk)
      for (const [c, r] of [[HEART, 0.8], [TREE, 1.3]]) {
        const d = Math.hypot(p.x - c.x, p.z - c.z);
        if (d < r && d > 0) (p.x = c.x + ((p.x - c.x) * r) / d), (p.z = c.z + ((p.z - c.z) * r) / d);
      }
    },
    ground: (x, z) => barY(x, z),
    ribbon: () => (s.stage >= 2 && s.stage < 4 ? { mine: 140 / s.period, other: 140 / TURN } : null),
    reach: () => (s.stage === 2 && s.tStage > 14 && s.lockT <= 0 ? (s.period < TURN ? 'tune: slower' : 'tune: faster') : s.stage === 3 && rest.amt < 0.5 && s.tStage > 6 ? 'be still' : ''),
    // sharp on the heart if you look at it, else far off
    focus(eye, f) {
      tmp.copy(heartMid).sub(eye);
      const along = tmp.dot(f);
      return along > 0 && Math.sqrt(Math.max(0, tmp.lengthSq() - along * along)) < 9 ? Math.max(4, along) : 60;
    },
    status: () => `stage ${s.stage} beat ${s.period.toFixed(2)}s (the place's ${TURN.toFixed(2)}) step ${u.step.value.toFixed(2)} smooth ${u.smooth.value.toFixed(2)} still ${s.still.toFixed(1)} open ${u.open.value.toFixed(2)}`,
    /** For stills: the stage, the time between beats (as Tune), where the last beat's ring is (seconds old), the Earth. */
    pose(stage = 1, n = 0.12, age = 0.5, open = 0) {
      world.enter();
      const T = periodOf(n);
      Object.assign(s, { stage, period: T, phase: (age / T) % 1, beats: 12, ages: [age, age + T, age + 2 * T], echoed: [true, true, true], jostled: [true, true, true], jostleT: Math.max(0, age - TURN / 2) + (age < TURN / 2 ? 9 : 0), still: stage >= 4 ? 9 : 0, done: true, said6: true });
      tune.n = n;
      for (let i = 0; i < 3; i++) u.ages[i].value = s.ages[i];
      u.beats.value = s.beats + s.phase;
      const off = Math.abs(T - TURN);
      u.step.value = stage >= 3 ? 1 : clamp01(1 - off / 0.45) ** 3 * 0.5;
      u.smooth.value = stage >= 4 ? 1 : stage === 3 ? 0.6 : clamp01(1 - off / 0.45) ** 2 * 0.5;
      u.open.value = open;
      earth.position.y = EARTH.low + (EARTH.high - EARTH.low) * open;
      s.t = 12;
      u.t.value = 12;
      setHands();
      walk(30);
    },
  };
  world.views = [
    { name: '1-heart', at: [2.9, 13.8, 0.2, 0.33], prep: () => world.pose(1, 0.12, 0.25) }, // the framing of reference 15
    { name: '2-arrive', at: [SPAWN[0], SPAWN[1], 0, 0.16], prep: () => world.pose(1, 0.12, 0.42) }, // as you arrive: the heart, a ring on its way to the tree
    { name: '3-tree', at: [14, -36, -0.245, 0.3], prep: () => world.pose(2, 0.2, 0.62) }, // the framing of reference 16
    { name: '4-ragged', at: [-26, 14, -0.8, 0.1], prep: () => world.pose(2, 0.2, 0.75) }, // the heart from its side, the tree beyond, the ragged dunes
    { name: '5-in-step', at: [-10, 14, -0.5, 0.06], prep: () => world.pose(3, nOf(TURN), 0.55) }, // still rings on the water between heart and tree
    { name: '6-earth', at: [25, 10, -0.15, 0.12], prep: () => world.pose(4, nOf(TURN), 1.2, 1) }, // the Earth risen beyond the tree
  ];
  return world;
}
