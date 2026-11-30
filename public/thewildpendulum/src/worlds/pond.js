/*
 * World 2: The Still Pond. Short 3, "Every Piece Holds the Whole".
 * Target picture: the owner's reference 04 (refs/look/04-glass-columns-water.jpg): shallow dark water among tall
 * trunks and standing sheets of glass, low gold light coming through in shafts, and great flowers of polished
 * metal over the water on thin stems.
 *
 * How the place is made. Its materials are pictures made outside the game and laid on real shapes: bark and
 * board-cast concrete (blender/make_pond_maps.py: colour, and which way the surface leans), the bank's wet earth
 * strewn with needles and twigs (blender/build_pond_ground.py), and the forest above the walls as one all-round
 * picture (blender/build_pond_canopy.py). Where everything stands is in assets/pond/layout.json.
 * The light is worked out here, not stored, so that it can move and so that the shafts in the air and the patches
 * of sun on wall, bark and water are one and the same light: `sunAt(p)` is how much sun reaches a point (through
 * the canopy's gaps, past the trunks and the left wall), and everything asks it.
 *
 * What you do (PLAN.md section 5, world 2):
 *   1. Drop three pebbles. The rings cross in a real wave simulation; the flowers tremble as they pass.
 *      Rest tints each ring by the pebble it came from: a record, not chaos.
 *   2. A deep rest freezes the pond and raises a sheet of glass with the pattern locked in. Tune turns the sheet
 *      in the light; at the right angle three pebbles of light float in the air.
 *   3. The matching note breaks the sheet. The shards hang, and every one holds the whole picture.
 *   4. Hold a shard up to yourself: inside it is your whole light.
 *   5. The pond is calm again and cannot be seen. You find the way out by making ripples.
 */
import * as THREE from 'three/webgpu';
import {
  Fn, Loop, uniform, vec2, vec3, vec4, float, int, mrt, texture, cubeTexture, attribute, uv,
  positionWorld, positionLocal, positionView, normalWorld, normalWorldGeometry, cameraPosition, faceDirection,
  screenCoordinate, interleavedGradientNoise, equirectUV, reflector,
  max, min, mix, smoothstep, exp, pow, dot, length, normalize, cross, fract, floor, abs, sin, cos, sqrt, atan, reflect, step, clamp, select, hash,
  fog, mx_noise_float, fwidth,
} from 'three/tsl';
import { C, COL, PI, fineLine, zeroLine, ease, clamp01, leaveLayers, toHalf } from '../lib/look.js';
import { TX } from '../texts.js';
import { hzOf, noteOf, MODES } from './plain.js';
import { makeMist } from '../lib/air.js';
import { makeLeaveGround } from '../lib/leaveground.js';

const DIR = './assets/pond/';
const SIM = { x0: -24.5, z0: -32.0, size: 46.0 }; // the square the water and its waves are worked out on

/* ───────── the ground: where the water lies and where the bank rises ───────── */
const ss = (a, b, x) => ease(clamp01((x - a) / (b - a)));
const hash2 = (x, z) => {
  const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Smooth noise, 0..1, about one lump to a metre. */
const lump = (x, z) => {
  const ix = Math.floor(x), iz = Math.floor(z);
  const fx = x - ix, fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx), uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz), b = hash2(ix + 1, iz), c = hash2(ix, iz + 1), d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
};
const smin = (a, b, k = 1.2) => {
  const h = clamp01(0.5 + (0.5 * (b - a)) / k);
  return b + (a - b) * h - k * h * (1 - h);
};
/** How far into the water a point is, in metres (below nought: that far up the bank). */
export const shore = (x, z) => {
  const near = 0.9 + 0.55 * Math.sin(x * 0.33 + 0.4) + 0.25 * Math.sin(x * 0.93 + 1.7) - z;
  const right = 2.1 + 0.52 * Math.max(0, -z - 5.6) + 0.5 * Math.sin(z * 0.41) + 0.25 * Math.sin(z * 1.07 + 2) - x;
  const left = x + 21.3 + 0.5 * Math.sin(z * 0.3);
  return smin(smin(near, right), left);
};
/** The height of the ground: the pond's bed under the water (which lies at 0), the bank above it. */
export const groundH = (x, z) => {
  const f = shore(x, z);
  const lumps = (lump(x * 0.45, z * 0.45) - 0.5) * 0.1 + (lump(x * 1.6 + 7, z * 1.6) - 0.5) * 0.035;
  return f > 0 ? -0.34 * (1 - Math.exp(-f / 1.6)) + lumps * 0.5 * ss(0, 2, f) : 0.5 * (1 - Math.exp(f / 2.2)) + lumps * ss(0, -1.5, f);
};

export default async function makePond(E) {
  const { player, rest, state, tune } = E;
  const LAY = await (await fetch(DIR + 'layout.json')).json();
  const CAN = await (await fetch(DIR + 'canopy.json')).json();
  const scene = new THREE.Scene();
  const FULL = E.Q.full;
  const world_ = {}; // (things made early that the world hands on: see the end)

  /* ───────── the pictures ───────── */
  const tl = new THREE.TextureLoader();
  const pic = async (name, { srgb = false, repeat = true, mips = true } = {}) => {
    const t = await tl.loadAsync(DIR + name);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
    t.anisotropy = 8;
    if (!mips) {
      t.generateMipmaps = false;
      t.minFilter = THREE.LinearFilter;
    }
    return t;
  };
  const [barkA, barkN, barkO, wallA, wallN, paintT, mudA, mudN, goboT, canopyT] = await Promise.all([
    pic('bark_a.jpg', { srgb: true }), pic('bark_n.jpg'), pic('bark_o.jpg'), pic('wall_a.jpg', { srgb: true }), pic('wall_n.jpg'), pic('paint.jpg'),
    pic('mud_a.jpg', { srgb: true }), pic('mud_n.jpg'), pic('gobo.png'), pic('canopy.jpg', { mips: false }),
  ]);
  canopyT.wrapT = THREE.ClampToEdgeWrapping;

  /* ───────── what the place's light is doing ───────── */
  const SUNV = new THREE.Vector3(...LAY.sun).normalize();
  const GA = new THREE.Vector3().crossVectors(SUNV, new THREE.Vector3(0, 0, 1)).normalize();
  const GB = new THREE.Vector3().crossVectors(SUNV, GA).normalize();
  // (gobo.png is one picture of the gaps over this place, not a pattern: its middle falls on layout.json's gobo.centre;
  // blender/make_pond_maps.py works out the same offset)
  const GC = new THREE.Vector3(LAY.gobo.centre[0], 0, LAY.gobo.centre[1]);
  const GOFF = new THREE.Vector2(0.5 - GC.dot(GA) / LAY.gobo.size, 0.5 - GC.dot(GB) / LAY.gobo.size);
  const u = {
    t: uniform(0),
    frame: uniform(0),
    sun: uniform(SUNV),
    sunK: uniform(1), // how much sun there is (it goes at the end, when the pond cannot be seen)
    skyK: uniform(1),
    gA: uniform(GA),
    gB: uniform(GB),
    goboOff: uniform(GOFF.clone()),
    even: uniform(0), // 1 while a picture is taken outside the engine's own pass (the shards' picture): no grain in the shafts
    spot: uniform(new THREE.Vector4(0, 0, 0, 0)), // a gap in the canopy held open over the sheet of glass: x, z at the water, radius, how open
    restC: uniform(new THREE.Vector2()),
    restR: uniform(0),
    restAmt: uniform(0),
    restPhase: uniform(0),
  };
  const SUNC = C('#FFDEB0');
  const n2 = (v) => mx_noise_float(v).mul(0.5).add(0.5);
  const sunH = new THREE.Vector2(SUNV.x, SUNV.z).normalize(); // the way to the sun along the ground
  const RISE = SUNV.y / Math.hypot(SUNV.x, SUNV.z); // how fast a ray toward the sun climbs
  /** How much sun comes through the canopy to p (0..1). `lod`: null on a surface; a number inside a loop. */
  const canopyAt = (p, lod = null) => {
    const q = vec2(dot(p, u.gA), dot(p, u.gB)).div(LAY.gobo.size).add(u.goboOff);
    const g = lod === null ? texture(goboT, q).r : texture(goboT, q).level(lod).r;
    // the gap held open over the sheet: a round shaft down the sun's line through (spot.x, 0, spot.y)
    const rel = p.sub(vec3(u.spot.x, 0, u.spot.y));
    const off = length(rel.sub(u.sun.mul(dot(rel, u.sun))));
    return max(g, smoothstep(u.spot.z, u.spot.z.mul(0.55), off).mul(u.spot.w));
  };
  // The trunks stand upright under one sun, so the shadow each throws is the same at every height: a strip lying
  // away from the sun. All of them are worked out once, here, as a picture of the place seen from above, and a
  // point's shade is one look at it (thirteen shadows worked out for every step of every shaft cost 7 ms a frame).
  // The walls the sun stands behind do the same for the ground at their feet, but a wall has a top: a point is in
  // its shadow only below a certain height, which is the picture's second layer (in units of CEIL metres).
  const SH = 512, CEIL = 64;
  const shadeData = new Uint8Array(SH * SH * 4);
  const sunWalls = LAY.walls
    .map((w) => {
      const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], len = Math.hypot(dx, dz);
      return { ax: w.a[0], az: w.a[1], dx: dx / len, dz: dz / len, len, h: w.h, nx: -dz / len, nz: dx / len };
    })
    .filter((w) => w.nx * SUNV.x + w.nz * SUNV.z < -1e-3);
  for (let j = 0; j < SH; j++)
    for (let i = 0; i < SH; i++) {
      const x = SIM.x0 + ((i + 0.5) / SH) * SIM.size, z = SIM.z0 + ((j + 0.5) / SH) * SIM.size;
      let lit = 1, ceil = 0;
      for (const w of sunWalls) {
        // how far along the ray toward the sun the wall is crossed, where along the wall, and how high the ray is by then
        const t = ((w.ax - x) * w.nx + (w.az - z) * w.nz) / (w.nx * SUNV.x + w.nz * SUNV.z);
        if (t <= 0) continue;
        const along = (x + t * SUNV.x - w.ax) * w.dx + (z + t * SUNV.z - w.az) * w.dz;
        if (along < -0.3 || along > w.len + 0.3) continue;
        ceil = Math.max(ceil, w.h - t * SUNV.y);
      }
      for (const t of LAY.trunks) {
        const rx = t.x + (t.lean?.[0] ?? 0) * 6 - x, rz = t.z + (t.lean?.[1] ?? 0) * 6 - z;
        const along = rx * sunH.x + rz * sunH.y;
        if (along < 0.02) continue;
        const perp = Math.abs(rx * sunH.y - rz * sunH.x);
        const soft = along * 0.014 + 0.05;
        lit *= ss(t.r - soft, t.r + soft, perp);
      }
      shadeData[(j * SH + i) * 4] = Math.round(lit * 255);
      shadeData[(j * SH + i) * 4 + 1] = Math.round(clamp01(ceil / CEIL) * 255);
      shadeData[(j * SH + i) * 4 + 3] = 255;
    }
  const shadeT = new THREE.DataTexture(shadeData, SH, SH, THREE.RGBAFormat);
  shadeT.magFilter = shadeT.minFilter = THREE.LinearFilter;
  shadeT.needsUpdate = true;
  /** How much of that is left after the trunks and the walls have had their shadow. */
  const cast = (p) => {
    const s = texture(shadeT, vec2(p.x.sub(SIM.x0), p.z.sub(SIM.z0)).div(SIM.size)).level(0);
    return s.r.mul(smoothstep(-0.5, 0.7, p.y.sub(s.g.mul(CEIL))));
  };
  const sunAt = (p, lod = null) => canopyAt(p, lod).mul(cast(p)).mul(u.sunK);
  /** The light on a surface at p facing n: the sun where it reaches, the sky from above, warmth come back off the lit side. */
  const SKYC = C('#9DBDBB');
  const BOUNCE = C('#C9A46A');
  const LK = { sun: uniform(3.5), sky: uniform(0.72), back: uniform(0.2) };
  const sunOn = (p, n, sunny = null) => SUNC.mul(max(dot(n, u.sun), 0)).mul(sunny ?? sunAt(p)).mul(LK.sun);
  const skyOn = (p, n) => {
    const open = smoothstep(-2, 26, p.y).mul(0.55).add(0.45); // more sky the higher you are
    const sky = SKYC.mul(n.y.mul(0.5).add(0.5).mul(0.7).add(0.3)).mul(open).mul(LK.sky).mul(u.skyK);
    // what the sunlit far side of the pond gives back: warm, from the far left and from below
    const back = BOUNCE.mul(max(dot(n, normalize(vec3(-0.45, -0.45, -0.55))), 0).mul(0.7).add(0.1)).mul(LK.back).mul(u.sunK.mul(0.8).add(0.2));
    return sky.add(back);
  };
  const lightAt = (p, n, sunny = null) => sunOn(p, n, sunny).add(skyOn(p, n));
  /** What a smooth wet or painted face gives back of the place, near enough: sky above, the lit side warm, dark below. */
  const roundAbout = (r) => {
    const up = smoothstep(-0.05, 0.55, r.y);
    return mix(C('#0F1A16'), mix(C('#2B4A44'), SKYC.mul(1.5), up), smoothstep(-0.3, 0.1, r.y)).mul(u.skyK).add(BOUNCE.mul(max(dot(r, normalize(vec3(-0.5, 0.25, -0.6))), 0).pow(3)).mul(0.5).mul(u.sunK));
  };
  /** A picture laid twice at two sizes and patched together, so that the eye does not find its repeat. */
  const patched = (tex, q) => {
    const a = texture(tex, q);
    const b = texture(tex, q.mul(0.617).add(vec2(0.37, 0.61)));
    return mix(a, b, smoothstep(0.42, 0.58, n2(q.mul(0.21).add(5))));
  };
  /** A surface's own normal bent by its relief picture. T: the way the picture's right runs; B: its up. */
  const leaning = (rgb, T, B, N, k = 1) => {
    const xy = rgb.xy.mul(2).sub(1).mul(k);
    const z = sqrt(max(float(1).sub(dot(xy, xy)), 0.04));
    return normalize(T.mul(xy.x).add(B.mul(xy.y)).add(N.mul(z)));
  };

  /* ───────── the forest above the walls ───────── */
  const HAZE = C('#3C5E5C');
  {
    const d = normalWorldGeometry; // (for a backdrop this is the way you look; normalWorld there is turned about)
    const v = texture(canopyT, equirectUV(d)).rgb;
    // The sun is on the leaves you see from here: in reference 04 they stand bright and yellow-green against a pale
    // sky. The stored picture is truer to a wood's dark; its leaves (neither the sky nor the trunks) are lifted here.
    const lin = v.mul(v).mul(CAN.ref);
    const lum = dot(lin, vec3(0.3, 0.55, 0.15));
    const leaf = smoothstep(2.0, 1.0, lum).mul(smoothstep(0.08, 0.32, lum));
    scene.backgroundNode = lin.mul(mix(vec3(1, 1, 1), vec3(1.5, 1.5, 1.22), leaf)).mul(u.skyK.mul(0.85).add(0.15)).mul(0.47);
    scene.fogNode = fog(HAZE.mul(u.skyK.mul(0.8).add(0.2)), float(1).sub(exp(positionView.z.mul(0.0045))));
  }

  /* ───────── the walls ───────── */
  const CK = { fill: uniform(0.62) };
  const walls = [];
  for (const w of LAY.walls) {
    const a = new THREE.Vector2(...w.a), b = new THREE.Vector2(...w.b);
    const len = a.distanceTo(b);
    const d = b.clone().sub(a).normalize();
    const nrm = new THREE.Vector3(-d.y, 0, d.x); // toward the inside of the place
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    const q = vec2(uv().x.mul(len / 3.6), uv().y.mul(w.h / 3.6));
    const T = vec3(d.x, 0, d.y), Bv = vec3(0, 1, 0), N = vec3(nrm.x, 0, nrm.z);
    const V = normalize(cameraPosition.sub(p));
    // damp at the foot, where the water stands against it
    const foot = smoothstep(1.6, 0.0, p.y.add(n2(vec2(uv().x.mul(len * 0.8), 3)).mul(0.9)));
    if (w.kind === 'teal') {
      // Painted panels, as in reference 04: a deep, even teal, smooth enough to give back a little of the place;
      // fine joints, each panel a shade of its own, the paint uneven as rolled paint is, streaked where rain has run.
      const PW = len / Math.round(len / 4.6), PH = w.h / Math.round(w.h / 5.1);
      const pq = vec2(uv().x.mul(len / PW), uv().y.mul(w.h / PH));
      const cell = floor(pq);
      const f = fract(pq);
      const edge = min(min(f.x, f.x.oneMinus()).mul(PW), min(f.y, f.y.oneMinus()).mul(PH));
      const fw = fwidth(pq.x).mul(PW);
      const joint = smoothstep(max(float(0.006), fw.mul(0.6)), max(float(0.016), fw.mul(1.3)), edge);
      const shade = hash(cell.x.add(cell.y.mul(57)).add(300)).mul(0.16).add(0.92);
      const pt = patched(paintT, vec2(uv().x.mul(len / 4), uv().y.mul(w.h / 4))).rgb; // red: tone; green: gloss; blue: scuffs
      const grey = n2(vec3(p.x.mul(0.07), p.y.mul(0.09), p.z.mul(0.07)));
      const paint = mix(mix(C('#173E44'), C('#2A6068'), pt.r.mul(1.5).sub(0.25).clamp(0, 1)), C('#3F6F70'), grey.mul(0.35));
      const albedo = mix(paint, C('#7A9C98'), pt.b.mul(0.3)).mul(shade).mul(joint.mul(0.5).add(0.5)).mul(foot.mul(-0.5).add(1));
      // (a panel is never quite flat: what it gives back wavers a little from one to the next)
      const warp = vec3(hash(cell.x.add(cell.y.mul(13)).add(7)).sub(0.5), hash(cell.x.mul(3).add(cell.y).add(19)).sub(0.5), 0).mul(0.05);
      const Np = normalize(N.add(T.mul(warp.x)).add(Bv.mul(warp.y)));
      const sheen = pow(float(1).sub(max(dot(V, Np), 0)), 4).mul(0.6).add(0.035).mul(pt.g.mul(0.9).add(0.4)).mul(joint);
      m.colorNode = albedo.mul(lightAt(p, Np)).add(roundAbout(reflect(V.negate(), Np)).mul(sheen));
    } else {
      const farOff = smoothstep(9, 30, length(cameraPosition.sub(p)));
      const tex = mix(patched(wallA, q).rgb, C('#A8A08A'), farOff.mul(0.5));
      const lean = leaning(patched(wallN, q).rgb, T, Bv, N, farOff.mul(-0.6).add(0.8));
      // where rain has come down it from the top for years
      const along = uv().x.mul(len);
      const run = n2(vec2(along.mul(0.55), p.y.mul(0.04))).mul(0.7).add(n2(vec2(along.mul(1.6), p.y.mul(0.07).add(3))).mul(0.3));
      const drip = smoothstep(0.5, 0.9, run).mul(smoothstep(w.h - 13, w.h - 1, p.y).mul(0.75).add(0.25));
      const albedo = tex.mul(vec3(1.08, 1.0, 0.86)).mul(1.2).mul(drip.mul(-0.24).add(1)).mul(foot.mul(-0.5).add(1));
      // (it faces the sunlit pond and the sky over it: more comes back to it than to anything else here)
      // (not the wall behind you as you arrive: that one stands in its own shade, and every pane of glass gives it back)
      const fill = SUNC.mul(vec3(1.0, 0.95, 0.85)).mul(smoothstep(-2, 22, p.y).mul(0.6).add(0.4)).mul(w.name.startsWith('right') ? CK.fill : 0.12).mul(u.sunK.mul(0.85).add(0.15));
      m.colorNode = albedo.mul(lightAt(p, lean).add(fill));
    }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(len, w.h + 1), m);
    mesh.position.set((a.x + b.x) / 2, (w.h - 1) / 2, (a.y + b.y) / 2);
    mesh.rotation.y = Math.atan2(nrm.x, nrm.z);
    scene.add(mesh);
    // its top: a plain coping, dark against the forest
    const cap = new THREE.Mesh(new THREE.BoxGeometry(len + 0.5, 0.22, 0.5), new THREE.MeshBasicNodeMaterial());
    cap.material.colorNode = (w.kind === 'teal' ? C('#1F4447') : C('#5E584A')).mul(lightAt(p, vec3(0, 1, 0)).mul(0.6));
    cap.position.set((a.x + b.x) / 2 - nrm.x * 0.2, w.h + 0.11, (a.y + b.y) / 2 - nrm.z * 0.2);
    cap.rotation.y = mesh.rotation.y;
    scene.add(cap);
    walls.push({ ...w, a, b, d, nrm, len });
  }

  /* ───────── the ground: bank and bed ───────── */
  const GK = { earth: uniform(0.8) };
  {
    const NX = 200, NZ = 184;
    const g = new THREE.PlaneGeometry(SIM.size, 43, NX, NZ);
    g.rotateX(-PI / 2);
    g.translate(SIM.x0 + SIM.size / 2, 0, -9.75);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, groundH(pos.getX(i), pos.getZ(i)));
    g.computeVertexNormals();
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    const q = vec2(p.x, p.z.negate()).div(4);
    const tex = patched(mudA, q).rgb;
    const nm = patched(mudN, q).rgb;
    const lean = leaning(nm, vec3(1, 0, 0), vec3(0, 0, -1), normalWorld, 1.3);
    // wet by the water's edge and where water stands in the hollows: darker, and it gives the sky back
    const wetEdge = smoothstep(0.12, 0.0, p.y);
    const wet = max(wetEdge, nm.b.mul(smoothstep(0.5, 0.1, p.y)).mul(0.85));
    const V = normalize(cameraPosition.sub(p));
    const fres = pow(float(1).sub(max(dot(V, lean), 0)), 5).mul(0.7).add(0.03);
    // the stump's own shadow (too short to stand in the picture of the trunks' shadows)
    const srel = vec2(LAY.stump.x, LAY.stump.z).sub(p.xz);
    const salong = dot(srel, vec2(sunH.x, sunH.y));
    const stumpShade = smoothstep(LAY.stump.r + 0.06, LAY.stump.r - 0.04, abs(srel.x.mul(sunH.y).sub(srel.y.mul(sunH.x)))).mul(step(0.02, salong)).mul(step(salong.mul(RISE), LAY.stump.h));
    const sunny = sunAt(p).mul(stumpShade.oneMinus());
    const r = reflect(V.negate(), lean);
    const skyBack = roundAbout(r).mul(0.3).add(SUNC.mul(pow(max(dot(r, u.sun), 0), 260)).mul(sunny).mul(6));
    m.colorNode = tex.mul(GK.earth).mul(wet.mul(-0.55).add(1)).mul(lightAt(p, lean, sunny)).add(skyBack.mul(fres).mul(wet.mul(0.85).add(0.15)));
    scene.add(new THREE.Mesh(g, m));
  }

  /* ───────── the trunks ───────── */
  const TK = { gain: uniform(2.4), grey: uniform(0.66), sun: uniform(2.2), wrap: uniform(0.4), sky: uniform(1.7), pond: uniform(1.5) };
  const trunkMat = new THREE.MeshBasicNodeMaterial();
  {
    const p = positionWorld;
    const N = normalWorld;
    const T = normalize(cross(N, vec3(0, 1, 0)));
    // (the bark's picture laid twice, shifted, and patched together, so that a tall trunk does not show its repeat)
    const q = uv();
    const patch = smoothstep(0.42, 0.58, n2(q.mul(vec2(0.9, 0.33)).add(5)));
    const laid = (t) => mix(texture(t, q), texture(t, q.add(vec2(0.37, 0.61))), patch).rgb;
    const tex = laid(barkA), occ = laid(barkO); // occ: red, green: the ridges' horizon to the left and right; blue: sky seen
    const lean = leaning(laid(barkN), T, vec3(0, 1, 0), N, 1.0);
    // The bark's own shadows. Its ridges run up the trunk, so whether the sun reaches a point is a matter of how
    // high the sun stands across them: lower than the ridge beside the point, on the sun's side, and it is in shade.
    const lt = dot(u.sun, T), ln = dot(u.sun, N);
    const sunHigh = atan(ln, abs(lt)).div(PI / 2);
    const own = smoothstep(-0.06, 0.07, sunHigh.sub(select(lt.greaterThan(0), occ.g, occ.r)));
    // moss and damp low down
    const damp = smoothstep(2.6, 0.0, p.y.add(n2(p.mul(0.7)).mul(1.4)));
    // (in the sun old bark is paler and greyer than its own red: the weather has had the tops of the ridges)
    const pale = mix(tex, vec3(dot(tex, vec3(0.3, 0.5, 0.2))).mul(vec3(1.08, 0.98, 0.84)), TK.grey);
    // (long strips of it paler or darker than the rest, a hand or two wide: what you see of bark from across a pond)
    const strip = n2(vec2(q.x.mul(11.0), q.y.mul(0.45))).mul(0.55).add(n2(vec2(q.x.mul(27.0), q.y.mul(1.1).add(7))).mul(0.45));
    const albedo = mix(pale.mul(TK.gain).mul(mix(0.42, 1.75, smoothstep(0.32, 0.7, strip))), tex.mul(vec3(0.55, 0.68, 0.45)), damp.mul(0.5));
    const wrapped = max(dot(lean, u.sun).add(TK.wrap).div(TK.wrap.add(1)), 0);
    const direct = SUNC.mul(wrapped).mul(sunAt(p)).mul(own.mul(0.8).add(0.2)).mul(LK.sun).mul(TK.sun);
    // (the sunlit far side of the pond gives its warmth back to whatever bark faces it: the great trunk on the right
    // of reference 04 glows red-brown on the side toward the water, though the sun itself only grazes it)
    const fromPond = BOUNCE.mul(max(dot(lean, normalize(vec3(-0.78, -0.12, -0.61))), 0)).mul(exp(p.y.max(0).mul(-1 / 16))).mul(TK.pond).mul(u.sunK);
    trunkMat.colorNode = albedo.mul(direct.add(fromPond).add(skyOn(p, lean).mul(occ.b.mul(0.85).add(0.15)).mul(TK.sky)));
  }
  /** A trunk's outline: how far its bark stands from its axis at an angle round it and a height up it. */
  const trunkShape = (t, seed, { roots = true } = {}) => {
    const ph = [1, 2, 3, 4, 5, 6, 7].map((k) => hash2(seed, k) * 2 * PI);
    const big = clamp01((t.r - 0.45) / 0.45); // 0 for a slender trunk, 1 for a great one
    // roots: a few ridges that run out from the foot and go under, each ending in a point (reference 04's trunks
    // stand on spread feet; the first pass's were columns with a flare)
    const nR = roots ? 4 + Math.floor(hash2(seed, 11) * 3 + big * 2) : 0;
    const rts = [...Array(nR)].map((_, j) => ({
      th: ((j + 0.15 + hash2(seed, 20 + j) * 0.7) / nR) * 2 * PI,
      w: 0.15 + 0.12 * hash2(seed, 40 + j),
      reach: (0.9 + 1.3 * hash2(seed, 60 + j)) * (0.8 + 0.7 * big),
      H: (0.4 + 0.6 * hash2(seed, 80 + j)) * (0.7 + 0.9 * big),
      bend: (hash2(seed, 90 + j) - 0.5) * 0.9,
    }));
    return (th, y) => {
      const up = Math.max(0, y);
      const taper = 1 - (0.6 * up) / t.h;
      const flare = 0.34 * Math.exp(-up / 0.45) + 0.1 * Math.exp(-up / 2.6);
      const lobes = 0.5 * Math.sin(3 * th + ph[0]) + 0.35 * Math.sin(5 * th + ph[1]) + 0.2 * Math.sin(8 * th + ph[2]);
      // (a trunk is fluted: the bark's great ridges show in its outline, and deeper on a great trunk)
      const flute = (0.016 + 0.026 * big) * Math.sin(13 * th + ph[4] + y * 0.11) + (0.011 + 0.018 * big) * Math.sin(21 * th + ph[5] - y * 0.07) + 0.012 * big * Math.sin(34 * th + ph[6] + y * 0.05);
      const wob = 0.03 * Math.sin(2 * th + ph[3] + y * 0.23) + 0.02 * Math.sin(th * 5 + y * 0.6 + ph[1]) + flute;
      let out = 0;
      for (const rt of rts) {
        if (up >= rt.H) continue;
        const far = rt.reach * t.r * (1 - Math.sqrt(up / rt.H)); // how far out the root's back is at this height
        let da = th - rt.th - (rt.bend * far) / (t.r * 3);
        da = Math.atan2(Math.sin(da), Math.cos(da));
        const w = (rt.w * t.r) / (t.r + far * 0.7);
        out = Math.max(out, far * Math.exp(-((da / w) ** 2)));
      }
      return t.r * (taper * (1 + flare * (1 + 0.9 * lobes)) + wob) + out;
    };
  };
  const trunkGeo = (t, seed, { seg = 0, roots = true, simple = false } = {}) => {
    const big = clamp01((t.r - 0.45) / 0.45);
    const SEG = seg || Math.round(112 + 48 * big);
    const ys = simple ? [-1, 0, 3, 8, 15, 24, 34, 45, t.h] : [-0.7, -0.3, -0.1, 0.0, 0.06, 0.13, 0.22, 0.33, 0.46, 0.62, 0.8, 1.0, 1.25, 1.6, 2.1, 2.8, 3.8, 5.2, 7, 9.5, 13, 18, 24, 31, 40, 50, t.h];
    const tiles = Math.max(2, Math.round((2 * PI * t.r) / 1.6));
    const shape = trunkShape(t, seed, { roots });
    const offU = Math.floor(hash2(seed, 7) * tiles * 8) / 8, offV = hash2(seed, 8); // (each trunk begins the picture somewhere else)
    const pos = [], uvs = [], idx = [];
    for (let j = 0; j < ys.length; j++) {
      const y = ys[j];
      for (let i = 0; i <= SEG; i++) {
        const th = (i / SEG) * 2 * PI;
        const R = shape(th, y);
        pos.push(t.x + (t.lean?.[0] ?? 0) * y + Math.cos(th) * R, y, t.z + (t.lean?.[1] ?? 0) * y + Math.sin(th) * R);
        uvs.push((i / SEG) * tiles + offU, y / 3.2 + offV);
      }
    }
    for (let j = 0; j < ys.length - 1; j++)
      for (let i = 0; i < SEG; i++) {
        const a = j * (SEG + 1) + i, b = a + SEG + 1;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    // (the first and last of each ring are the same place: give them one normal)
    const nr = g.attributes.normal;
    for (let j = 0; j < ys.length; j++) {
      const a = j * (SEG + 1), b = a + SEG;
      const x = nr.getX(a) + nr.getX(b), y = nr.getY(a) + nr.getY(b), z = nr.getZ(a) + nr.getZ(b);
      const l = Math.hypot(x, y, z) || 1;
      nr.setXYZ(a, x / l, y / l, z / l);
      nr.setXYZ(b, x / l, y / l, z / l);
    }
    return g;
  };
  LAY.trunks.forEach((t, i) => scene.add(new THREE.Mesh(trunkGeo(t, i + 1), trunkMat)));

  // Strips of bark and thin roots hanging down the trunks, as on the great tree of reference 04: real round strands,
  // lying on the bark at both ends and swinging a little clear between, most of them on the great trunks.
  {
    const pos = [], nrm = [], idx = [];
    const SIDES = 5;
    const v = new THREE.Vector3(), tan = new THREE.Vector3(), outw = new THREE.Vector3(), side = new THREE.Vector3(), out2 = new THREE.Vector3();
    LAY.trunks.forEach((t, ti) => {
      const seed = ti + 1;
      const shape = trunkShape(t, seed);
      const big = clamp01((t.r - 0.45) / 0.45);
      const n = Math.round(2 + 3 * hash2(seed, 101) + 15 * big);
      for (let k = 0; k < n; k++) {
        const h = (j) => hash2(seed * 7.3 + k, 110 + j);
        const y0 = 3.5 + h(1) * (8 + 12 * big); // where it leaves the trunk
        const len = Math.min(y0 - 0.15 - h(2) * 1.2, 2.5 + h(3) * 10); // how far it hangs
        const th0 = h(4) * 2 * PI;
        const drift = (h(5) - 0.5) * 0.7 * (h(9) < 0.25 ? 3 : 1); // (one in four runs aslant across the trunk)
        const clear = h(6) < 0.35 ? 0.1 + 0.35 * h(7) : 0.015 + 0.05 * h(7);
        const rad = (0.014 + 0.028 * h(8)) * (0.6 + 0.7 * big);
        const steps = Math.max(6, Math.round(len / 0.35));
        const pts = [];
        for (let i = 0; i <= steps; i++) {
          const f = i / steps, y = y0 - len * f;
          const a = th0 + drift * f + 0.05 * Math.sin(f * 9 + k);
          const R = shape(a, y) + 0.012 + clear * Math.sin(Math.PI * f) ** 0.8 * (0.6 + 0.4 * Math.sin(f * 5 + k));
          pts.push(new THREE.Vector3(t.x + (t.lean?.[0] ?? 0) * y + Math.cos(a) * R, y, t.z + (t.lean?.[1] ?? 0) * y + Math.sin(a) * R));
        }
        const ring0 = pos.length / 3;
        for (let i = 0; i <= steps; i++) {
          const p = pts[i];
          tan.copy(pts[Math.min(steps, i + 1)]).sub(pts[Math.max(0, i - 1)]).normalize();
          outw.set(p.x - t.x, 0, p.z - t.z).normalize();
          side.crossVectors(tan, outw).normalize();
          out2.crossVectors(side, tan).normalize();
          const rr = rad * (1 - 0.5 * (i / steps)); // (it thins as it hangs)
          for (let c = 0; c < SIDES; c++) {
            const an = (c / SIDES) * 2 * PI;
            v.copy(side).multiplyScalar(Math.cos(an)).addScaledVector(out2, Math.sin(an));
            pos.push(p.x + v.x * rr, p.y + v.y * rr, p.z + v.z * rr);
            nrm.push(v.x, v.y, v.z);
          }
        }
        for (let i = 0; i < steps; i++)
          for (let c = 0; c < SIDES; c++) {
            const a = ring0 + i * SIDES + c, b = ring0 + i * SIDES + ((c + 1) % SIDES);
            idx.push(a, a + SIDES, b, b, a + SIDES, b + SIDES);
          }
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setIndex(idx);
    const vm = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    vm.colorNode = mix(C('#2A180E'), C('#6B4530'), n2(positionWorld.mul(vec3(9, 1.2, 9)))).mul(lightAt(positionWorld, normalWorld)).mul(1.25);
    scene.add(new THREE.Mesh(g, vm));
  }

  // The wood goes on beyond the walls: trunks standing outside them, which you see above their tops.
  const outer = [];
  {
    let sd = 4242;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const insideBy = (x, z) => Math.min(...LAY.walls.map((w) => {
      const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1];
      return ((x - w.a[0]) * -dz + (z - w.a[1]) * dx) / Math.hypot(dx, dz);
    }));
    for (let tries = 0; outer.length < 44 && tries < 5000; tries++) {
      const x = -54 + rnd() * 106, z = -62 + rnd() * 106;
      const d = insideBy(x, z); // (below nought: that far outside the walls)
      if (d > -2.2 || d < -30) continue;
      if (outer.some((o) => Math.hypot(o.x - x, o.z - z) < 4.2)) continue;
      outer.push({ x, z, r: 0.38 + rnd() * 0.5, h: 50 + rnd() * 20, lean: [(rnd() - 0.5) * 0.008, (rnd() - 0.5) * 0.008] });
    }
    outer.forEach((t, i) => scene.add(new THREE.Mesh(trunkGeo(t, 200 + i, { seg: 20, roots: false, simple: true }), trunkMat)));
  }

  /* ───────── the crowns ───────── */
  // Leaves on every trunk, inside the walls and out. Each bough of a crown carries a handful of small cards, a
  // metre or so each and turned every way, and each card one spray of small leaves with air in it (leaves.png):
  // some thirty thousand in all. They are what you see above the walls, sharp at any size, where the first pass
  // had only the all-round picture of a wood (which still stands behind them as the far wood).
  // A spray is mostly air, and far off its leaves are smaller than a pixel: so a card is not cut out along the
  // leaves but let through pixel by pixel in the measure of how much leaf there is (each pixel its own chance,
  // a new one every frame; the picture's smoothing over time makes of it the fine haze of leaves a wood is).
  // (A first version hung one dense bough on a card eight metres long: it read as great paper leaves.)
  const LFK = { sun: uniform(3.3), sky: uniform(0.55), cover: uniform(1.9) };
  {
    const leavesT = await pic('leaves.png', { repeat: false });
    const pos = [], uvs = [], nrm = [], lfa = [];
    let sd = 977;
    const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const dir = new THREE.Vector3(), ax = new THREE.Vector3(), sv = new THREE.Vector3(), cr = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), nv = new THREE.Vector3(), at = new THREE.Vector3();
    for (const t of [...LAY.trunks, ...outer]) {
      const yb = t.h * (0.42 + 0.16 * rnd()), top = t.h + 2;
      const reach = 3.6 + 3.2 * rnd() + 2 * clamp01((t.r - 0.4) / 0.5);
      for (let y = yb; y < top; y += 1.0 + rnd() * 0.7) {
        const k = (y - yb) / (top - yb); // 0 at the crown's foot, 1 at its tip
        const nb = 3 + (rnd() < 0.5 ? 1 : 0);
        const a0 = rnd() * 2 * PI;
        for (let b = 0; b < nb; b++) {
          const az = a0 + (b / nb) * 2 * PI + (rnd() - 0.5) * 0.7;
          const L = (reach * Math.pow(1 - k, 0.75) + 0.9) * (0.75 + 0.5 * rnd());
          const droop = 0.2 + 0.45 * (1 - k) + (rnd() - 0.5) * 0.2; // (how far below level the bough hangs)
          dir.set(Math.cos(az) * Math.cos(droop), -Math.sin(droop), Math.sin(az) * Math.cos(droop));
          // how much sun the bough has: more on the sun's side of the tree and toward its top
          const sunny = clamp01(0.25 + 0.5 * (Math.cos(az) * sunH.x + Math.sin(az) * sunH.y) + 0.55 * k + (rnd() - 0.5) * 0.4);
          const x0 = t.x + (t.lean?.[0] ?? 0) * y, z0 = t.z + (t.lean?.[1] ?? 0) * y;
          const n = Math.max(2, Math.round(L / 0.62));
          for (let c = 0; c < n; c++) {
            // a spray: set somewhere along the bough, pointing mostly outward along it, rolled any way
            const f = 0.18 + 0.82 * ((c + rnd()) / n);
            at.set(x0, y, z0).addScaledVector(dir, f * L);
            at.y -= f * f * L * 0.08 + rnd() * 0.25; // (a bough sags toward its tip)
            ax.copy(dir).applyAxisAngle(up, (rnd() - 0.5) * 1.5);
            ax.y -= 0.15 + rnd() * 0.5;
            ax.normalize();
            sv.crossVectors(ax, up).normalize();
            cr.crossVectors(ax, sv);
            const roll = (rnd() - 0.5) * 2.4;
            sv.multiplyScalar(Math.cos(roll)).addScaledVector(cr, Math.sin(roll));
            nv.crossVectors(sv, ax).normalize();
            const len = 1.05 + rnd() * 0.85, wid = len * 0.8;
            const tint = rnd(), phase = rnd() * 6.28, own = clamp01(sunny + (rnd() - 0.5) * 0.3);
            for (const [u2, v2] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 0], [0.5, 1], [-0.5, 1]]) {
              pos.push(at.x + sv.x * u2 * wid + ax.x * v2 * len, at.y + sv.y * u2 * wid + ax.y * v2 * len, at.z + sv.z * u2 * wid + ax.z * v2 * len);
              uvs.push(u2 + 0.5, v2);
              nrm.push(nv.x, nv.y, nv.z);
              lfa.push(own, tint, phase);
            }
          }
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    g.setAttribute('lf', new THREE.Float32BufferAttribute(lfa, 3));
    const lm = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    const tx = texture(leavesT, uv()).r;
    const lf = attribute('lf', 'vec3');
    // (on the light setting there is no smoothing over time, so there each pixel keeps its chance: a still screen, no flicker)
    const chance = interleavedGradientNoise(FULL ? screenCoordinate.add(u.frame.mul(5.588238)).add(lf.z.mul(40)) : screenCoordinate.add(lf.z.mul(40)));
    lm.opacityNode = step(chance, tx.mul(LFK.cover));
    lm.alphaTest = 0.5;
    // (the tips stir)
    lm.positionNode = positionLocal.add(vec3(0, sin(u.t.mul(0.7).add(lf.z)).mul(0.05).mul(uv().y.mul(uv().y)), 0));
    // A leaf seen on its sunny side gives the sun back; seen from the other side it lets some through, yellower.
    const facingSun = dot(normalWorld, u.sun);
    const seenLit = facingSun.mul(faceDirection);
    const direct = abs(facingSun).mul(0.75).add(0.25).mul(mix(vec3(0.66, 0.72, 0.3), vec3(1, 1, 1), step(0, seenLit)));
    const leaf = mix(C('#34492B'), C('#9AA458'), lf.y);
    lm.colorNode = leaf.mul(SUNC.mul(direct).mul(lf.x).mul(LFK.sun).mul(u.sunK).add(SKYC.mul(LFK.sky).mul(u.skyK)));
    const crowns = new THREE.Mesh(g, lm);
    crowns.frustumCulled = false;
    scene.add(crowns);
    world_.crowns = { mesh: crowns, cards: pos.length / 18 };
  }

  // the stump on the bank
  {
    const s = LAY.stump;
    const g = trunkGeo({ x: s.x, z: s.z, r: s.r, h: 400 }, 33);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setY(i, Math.min(pos.getY(i), s.h + 0.02 * Math.sin(pos.getX(i) * 9)));
    scene.add(new THREE.Mesh(g, trunkMat));
    const top = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    const rr = length(p.xz.sub(vec2(s.x, s.z)));
    const rings = sin(rr.mul(150).add(n2(p.xz.mul(6)).mul(7))).mul(0.5).add(0.5);
    top.colorNode = mix(C('#5A3A22'), C('#8A6238'), rings).mul(n2(p.xz.mul(40)).mul(0.3).add(0.8)).mul(lightAt(p, vec3(0, 1, 0)));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(s.r * 1.02, 40), top);
    disc.rotation.x = -PI / 2;
    disc.position.set(s.x, s.h + 0.005, s.z);
    scene.add(disc);
  }

  // the one who watches: an ember over the stump, where the picture's witness sits
  {
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const V = normalize(cameraPosition.sub(positionWorld));
    const rim = pow(float(1).sub(max(dot(normalWorld, V), 0)), 2);
    const lam = max(dot(normalWorld, u.sun), 0);
    m.colorNode = mix(COL.ember, COL.emberLit, lam.mul(0.6).add(0.3)).mul(float(1.5).sub(rim.mul(0.7))).mul(u.skyK.mul(0.5).add(0.5)).add(COL.glow.mul(pow(lam, 20)).mul(0.5));
    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 28), m);
    ember.position.set(LAY.stump.x, LAY.stump.h + 0.5, LAY.stump.z);
    scene.add(ember);
  }

  /* ───────── the waves ───────── */
  // A real wave simulation on a grid over the pond: each cell is pulled toward the mean of its neighbours (the wave
  // equation), so rings spread, cross each other unchanged, and come back off whatever stands in the water. There
  // are four sheets of it on the same grid: one for each of the three pebbles, and one for what you stir up
  // yourself. Waves simply add, so keeping them apart changes nothing in what you see, and lets Rest show which
  // ring came from which pebble: a record, not chaos.
  const WN = FULL ? 224 : 144;
  const cellW = SIM.size / WN;
  const WAVE = { c: 0.95, damp: 0.05, hz: 0.8 }; // metres a second; how fast they die; the splash's own rhythm
  const fields = [0, 1, 2, 3].map(() => ({ h: new Float32Array(WN * WN), v: new Float32Array(WN * WN), live: false, peak: 0 }));
  const openCells = (() => {
    const free = new Uint8Array(WN * WN);
    for (let j = 1; j < WN - 1; j++)
      for (let i = 1; i < WN - 1; i++) {
        const x = SIM.x0 + (i + 0.5) * cellW, z = SIM.z0 + (j + 0.5) * cellW;
        let ok = groundH(x, z) < -0.03;
        for (const w of LAY.walls) {
          const dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], l = Math.hypot(dx, dz);
          if (((x - w.a[0]) * -dz + (z - w.a[1]) * dx) / l < 0.1) ok = false;
        }
        for (const t of LAY.trunks) if (Math.hypot(x - t.x, z - t.z) < t.r * 1.25) ok = false;
        for (const g of LAY.glass) {
          // (a case of glass stands in the water like a hollow post: waves break on its four sides)
          const cs = Math.cos(g.turn), sn = Math.sin(g.turn);
          const lx = (x - g.x) * cs - (z - g.z) * sn, lz = (x - g.x) * sn + (z - g.z) * cs;
          const inX = Math.abs(lx) < g.w / 2 + 0.12, inZ = Math.abs(lz) < g.d / 2 + 0.12;
          const deepX = Math.abs(lx) < g.w / 2 - 0.2, deepZ = Math.abs(lz) < g.d / 2 - 0.2;
          if (inX && inZ && !(deepX && deepZ)) ok = false;
        }
        free[j * WN + i] = ok ? 1 : 0;
      }
    const list = [];
    for (let k = 0; k < WN * WN; k++) if (free[k]) list.push(k);
    const idx = new Int32Array(list);
    // for each free cell, whether each neighbour is water too (a wave gives nothing to a wall, and so comes back)
    const mk = () => new Float32Array(idx.length);
    const L = mk(), R = mk(), U = mk(), D = mk();
    idx.forEach((k, n) => {
      L[n] = free[k - 1];
      R[n] = free[k + 1];
      U[n] = free[k - WN];
      D[n] = free[k + WN];
    });
    return { free, idx, L, R, U, D };
  })();
  const freeT = new THREE.DataTexture(openCells.free.map((v) => v * 255), WN, WN, THREE.RedFormat);
  freeT.magFilter = freeT.minFilter = THREE.LinearFilter;
  freeT.needsUpdate = true;
  const drops = []; // splashes still working: { f, i, j, t, amp }
  /** Lets a pebble (or a step of yours) into the water at (x, z), on sheet f. */
  const splash = (f, x, z, amp = 1) => {
    const i = Math.round((x - SIM.x0) / cellW - 0.5), j = Math.round((z - SIM.z0) / cellW - 0.5);
    if (i < 3 || j < 3 || i > WN - 4 || j > WN - 4) return false;
    drops.push({ f, i, j, t: 0, amp });
    fields[f].live = true;
    return true;
  };
  const stepWaves = (dt) => {
    const { idx, L, R, U, D, free } = openCells;
    const K = ((WAVE.c * WAVE.c) / (cellW * cellW)) * dt;
    const keep = Math.exp(-WAVE.damp * dt);
    // a splash is a short push, down and up again a few times: that is what sends out several rings, not one
    for (let n = drops.length - 1; n >= 0; n--) {
      const d = drops[n];
      d.t += dt;
      const push = Math.sin(2 * PI * WAVE.hz * d.t) * Math.exp(-d.t / 2.2) * d.amp * 2.6 * dt;
      const v = fields[d.f].v;
      for (let b = -2; b <= 2; b++)
        for (let a = -2; a <= 2; a++) {
          const k = (d.j + b) * WN + d.i + a;
          if (free[k]) v[k] -= push * Math.exp(-(a * a + b * b) / 2.2);
        }
      if (d.t > 8) drops.splice(n, 1);
    }
    for (const fl of fields) {
      if (!fl.live) continue;
      const h = fl.h, v = fl.v;
      let peak = 0;
      for (let n = 0; n < idx.length; n++) {
        const k = idx[n], hk = h[k];
        const lap = L[n] * (h[k - 1] - hk) + R[n] * (h[k + 1] - hk) + U[n] * (h[k - WN] - hk) + D[n] * (h[k + WN] - hk);
        v[k] = (v[k] + K * lap) * keep;
      }
      for (let n = 0; n < idx.length; n++) {
        const k = idx[n];
        h[k] += v[k] * dt;
        const a = h[k] < 0 ? -h[k] : h[k];
        if (a > peak) peak = a;
      }
      fl.peak = peak;
    }
  };
  /** The four sheets as one picture for the water to read (red, green, blue: the three pebbles; alpha: your own). */
  const waveData = new Uint16Array(WN * WN * 4);
  const waveT = new THREE.DataTexture(waveData, WN, WN, THREE.RGBAFormat, THREE.HalfFloatType);
  waveT.magFilter = waveT.minFilter = THREE.LinearFilter;
  waveT.needsUpdate = true;
  const bits = fields.map((f) => new Uint32Array(f.h.buffer));
  let wavesShown = false;
  const showWaves = () => {
    const any = fields.some((f) => f.live);
    if (!any && !wavesShown) return;
    for (let f = 0; f < 4; f++) toHalf(bits[f], waveData, f, 4);
    waveT.needsUpdate = true;
    wavesShown = any;
  };
  /** The water's height and slope at a place, from all four sheets (for what floats or stands in it). */
  const waveAt = (x, z, out) => {
    const i = Math.max(1, Math.min(WN - 2, Math.round((x - SIM.x0) / cellW - 0.5))), j = Math.max(1, Math.min(WN - 2, Math.round((z - SIM.z0) / cellW - 0.5)));
    const k = j * WN + i;
    let h = 0, gx = 0, gz = 0;
    for (const fl of fields) {
      if (!fl.live) continue;
      h += fl.h[k];
      gx += fl.h[k + 1] - fl.h[k - 1];
      gz += fl.h[k + WN] - fl.h[k - WN];
    }
    out.h = h;
    out.gx = gx / (2 * cellW);
    out.gz = gz / (2 * cellW);
    return out;
  };
  const stillWaves = () => {
    for (const fl of fields) {
      fl.h.fill(0);
      fl.v.fill(0);
      fl.live = false;
      fl.peak = 0;
    }
    drops.length = 0;
    wavesShown = true;
    showWaves();
  };
  const wu = {
    tints: uniform(0), // Rest: each pebble's rings drawn in its own colour
    frozen: uniform(0), // the pond held still, as glass
    unseen: uniform(0), // the end: calm, and not to be seen but where it is stirred
    marks: [0, 1, 2].map(() => uniform(new THREE.Vector3(0, 0, 0))), // where each pebble went in (x, z) and whether it has (0 or 1)
    door: uniform(new THREE.Vector3(-6.5, -11.5, 0)), // the way out: x, z, and how far it has opened
  };
  const PEBBLE_TINT = [C('#F0D48C'), C('#C8601C'), C('#7FC4C8')];

  /* ───────── the water ───────── */
  // the bed's height as a picture, for the water to know how deep it is
  const GN = 256;
  const bedData = new Uint8Array(GN * GN);
  for (let j = 0; j < GN; j++)
    for (let i = 0; i < GN; i++) bedData[j * GN + i] = Math.round(clamp01((groundH(SIM.x0 + ((i + 0.5) / GN) * SIM.size, SIM.z0 + ((j + 0.5) / GN) * SIM.size) + 0.5) / 1.2) * 255);
  const bedT = new THREE.DataTexture(bedData, GN, GN, THREE.RedFormat);
  bedT.magFilter = bedT.minFilter = THREE.LinearFilter;
  bedT.needsUpdate = true;
  const refl = reflector({ resolutionScale: FULL ? 0.5 : 0.35 });
  refl.target.rotateX(-PI / 2);
  scene.add(refl.target);
  const WK = { mirror: uniform(0.92), bed: uniform(1.0), silt: uniform(2.2), breath: uniform(0.0012), body: uniform(0.06) };
  const waterMat = new THREE.MeshBasicNodeMaterial();
  {
    const p = positionWorld;
    const suv = vec2(p.x.sub(SIM.x0), p.z.sub(SIM.z0)).div(SIM.size);
    const depth = texture(bedT, suv).r.mul(1.2).sub(0.5).negate();
    const V = normalize(cameraPosition.sub(p));
    const far = length(cameraPosition.sub(p));
    // the waves: their height here, sheet by sheet, and the slope of all of them together
    const hs = texture(waveT, suv);
    const e = 1 / WN;
    const sum = (q) => {
      const t = texture(waveT, q);
      return t.r.add(t.g).add(t.b).add(t.a);
    };
    const slope = vec2(sum(suv.add(vec2(e, 0))).sub(sum(suv.sub(vec2(e, 0)))), sum(suv.add(vec2(0, e))).sub(sum(suv.sub(vec2(0, e))))).div(2 * cellW);
    // the faintest breathing of the surface, so that it is water and not a sheet of glass (none once it is frozen)
    // (only the faintest: in reference 04 every line the pond gives back stands straight in it. At 0.006 the
    // mirrored glass hung in the water like a curtain in a draught.)
    const breath = vec2(mx_noise_float(vec3(p.x.mul(0.3), p.z.mul(0.3), u.t.mul(0.1))), mx_noise_float(vec3(p.z.mul(0.3), p.x.mul(0.3), u.t.mul(0.08).add(9)))).mul(WK.breath).mul(wu.frozen.oneMinus());
    const tilt = slope.mul(1.7).add(breath);
    const N = normalize(vec3(tilt.x.negate(), 1, tilt.y.negate()));
    const facing = max(dot(V, N), 0);
    const fres = pow(float(1).sub(facing), 3.2).mul(0.9).add(0.1);
    // (the mirror picture is moved by the slope: less the further off, as a far ripple covers less of the view)
    refl.uvNode = refl.uvNode.add(tilt.mul(float(1.6).div(far.mul(0.12).add(1))));
    // (still, dark water is a mirror: it gives back what stands in it and over it, a little warmed by its own silt)
    const mirror = refl.rgb.mul(WK.mirror).mul(vec3(1.14, 0.96, 0.64)).add(C('#4A3A18').mul(WK.body).mul(u.skyK));
    // what lies under it: the bed, dim and green-brown, lit where the sun gets down to it
    const sunny = sunAt(p);
    const bedPic = patched(mudA, vec2(p.x, p.z.negate()).add(tilt.mul(depth.max(0)).mul(3)).div(4)).rgb;
    const clear = exp(depth.max(0).mul(-3.2));
    // (a crest gathers the sun on the bed beneath it and a trough spreads it: the bright net that moves over a shallow bed)
    const net = float(1).add(slope.x.add(slope.y).mul(9)).clamp(0.5, 1.8);
    const bedLight = lightAt(p, vec3(0, 1, 0), sunny.mul(net));
    const bed = bedPic.mul(vec3(0.9, 0.95, 0.75)).mul(bedLight).mul(clear.mul(0.6).add(0.05)).add(C('#16241A').mul(clear.oneMinus()).mul(bedLight).mul(0.4)).mul(WK.bed);
    // the sun's own glitter where it finds the water
    const r = reflect(V.negate(), N);
    const glint = pow(max(dot(r, u.sun), 0), 900).mul(sunny).mul(40);
    const shoreFade = smoothstep(0.0, 0.05, depth);
    // frozen, it is a sheet of glass: paler, duller, the pattern standing in it
    const frost = mix(C('#5F8C8E'), C('#C8D8CF'), n2(p.xz.mul(1.3)).mul(0.5).add(slope.x.add(slope.y).mul(6)).clamp(0, 1)).mul(lightAt(p, vec3(0, 1, 0), sunny)).mul(0.5);
    // Where the sun gets down to the pond it lights the silt hanging in it: the long gold streaks of reference 04,
    // brightest far off, where you look along the water and through the most of it.
    // (they lie in bands across the pond, each many metres long and a hand to a pace wide; and the patch of sun they
    // lie in is read softly, so that band joins band across the far water as in the picture)
    const streaks = smoothstep(0.22, 0.7, n2(vec2(p.x.mul(0.13), p.z.mul(2.2))).mul(0.55).add(n2(vec2(p.x.mul(0.4), p.z.mul(7.0))).mul(0.45))).mul(1.3).add(0.25);
    // (read sharp for the streaks themselves, and very soft for the glow they lie in: far off, patch joins patch)
    const lit = max(sunAt(p, 1.6), sunAt(p, 4.6).mul(1.15));
    const silt = SUNC.mul(vec3(1.0, 0.82, 0.5)).mul(lit).mul(streaks).mul(pow(float(1).sub(facing), 2.5).mul(0.85).add(0.15)).mul(WK.silt).mul(shoreFade);
    const seen = mix(mix(bed, mirror, fres.mul(shoreFade)), frost, wu.frozen.mul(0.45).mul(shoreFade)).add(silt).add(SUNC.mul(glint).mul(shoreFade));
    // Rest: every ring in the colour of the pebble it came from, as fine lines along its crests and troughs
    const rr = length(p.xz.sub(u.restC));
    const inRest = smoothstep(u.restR, u.restR.mul(0.8), rr).mul(u.restAmt);
    // (a fine line wherever a sheet of waves crosses the level of still water: two to every ring, and none where
    // the water is all but flat. How steep it is here is read from how the height changes across the screen.)
    const reach = fwidth(p.x).add(fwidth(p.z)).max(1e-5);
    const clearOf = smoothstep(0.9, 0.995, texture(freeT, suv).r); // (not along the bank, nor the foot of whatever stands in the water)
    const ringLines = (h, lo = 0.0012, hi = 0.006) => zeroLine(h).mul(smoothstep(lo, hi, fwidth(h).div(reach))).mul(clearOf);
    let record = vec3(0, 0, 0);
    [hs.r, hs.g, hs.b].forEach((h, i) => {
      record = record.add(PEBBLE_TINT[i].mul(ringLines(h)));
      // and where it went in: a small ring that stays
      const m = wu.marks[i];
      const dm = length(p.xz.sub(m.xy));
      record = record.add(PEBBLE_TINT[i].mul(smoothstep(0.05, 0.0, abs(dm.sub(0.32))).add(smoothstep(0.03, 0.0, abs(dm.sub(0.18))).mul(0.6))).mul(m.z).mul(1.4));
    });
    const own = ringLines(hs.a, 0.004, 0.014);
    const tints = max(wu.tints.mul(inRest), wu.frozen.mul(0.5));
    // the end: the pond is calm and cannot be seen. Only what stirs it shows: your own ripples, drawn in gold,
    // and under them, where they pass over it, the way out.
    const stir = COL.glow.mul(own).mul(1.2).add(record.mul(0.6));
    const dd = length(p.xz.sub(wu.door.xy));
    const ring = fineLine(dd.max(0.05).log().div(Math.log(1.2)).sub(u.t.mul(0.3)), 0.07);
    const woken = abs(hs.a).mul(260).clamp(0, 1).max(inRest.mul(0.35));
    const doorway = COL.glow.mul(ring.line.mul(ring.dim)).mul(smoothstep(4.2, 2.2, dd)).mul(smoothstep(0.25, 0.9, dd)).mul(max(woken, wu.door.z)).mul(wu.unseen.max(wu.door.z));
    waterMat.colorNode = mix(seen, C('#06100F'), wu.unseen.mul(0.985).mul(shoreFade)).add(record.mul(tints).mul(1.1).mul(shoreFade)).add(stir.mul(wu.unseen).mul(shoreFade)).add(doorway.mul(1.1));
  }
  const water = new THREE.Mesh(new THREE.PlaneGeometry(SIM.size, 43), waterMat);
  water.rotation.x = -PI / 2;
  water.position.set(SIM.x0 + SIM.size / 2, 0, -9.75);
  scene.add(water);

  /* ───────── an all-round picture of the place itself, for the metal and the glass to mirror ───────── */
  const envRT = new THREE.CubeRenderTarget(FULL ? 512 : 256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const envCam = new THREE.CubeCamera(0.3, 400, envRT);
  envCam.position.set(-1, 4.6, -14);
  const notMirrored = [water]; // what is left out of that picture
  // (in it the pond is a plain dark mirror of the sky: good enough seen in a mirror)
  const pondStandIn = new THREE.Mesh(new THREE.PlaneGeometry(SIM.size, 43), new THREE.MeshBasicNodeMaterial());
  pondStandIn.material.colorNode = mix(C('#16312F'), SKYC.mul(0.5), smoothstep(-30, 6, positionWorld.z)).mul(u.skyK.mul(0.8).add(0.2)).add(SUNC.mul(sunAt(positionWorld)).mul(0.35));
  pondStandIn.rotation.x = -PI / 2;
  pondStandIn.position.copy(water.position).setY(0.01);
  pondStandIn.visible = false;
  scene.add(pondStandIn);
  const mirrored = (dir, level = 0) => cubeTexture(envRT.texture, dir).level(level).rgb;
  const takeMirrorPicture = () => {
    // (each thing is put back as it was: shown again whether or not it had been, the shard you hold stood in the
    // water at the middle of the place from the moment you arrived, a small pale card by the near shore)
    const was = notMirrored.map((o) => o.visible);
    for (const o of notMirrored) o.visible = false;
    pondStandIn.visible = true;
    envCam.update(E.renderer, scene);
    pondStandIn.visible = false;
    notMirrored.forEach((o, i) => (o.visible = was[i]));
  };

  /* ───────── standing sheets of glass: tall cases with fine gold edges ───────── */
  const GLK = { face: uniform(0.012), giltFace: uniform(0.36), mirror: uniform(1.15), lit: uniform(0.1), gilt: uniform(0.14), frame: uniform(1.7), glow: uniform(0.3), frameInWater: uniform(1.8), giltInWater: uniform(0.55) };
  {
    const pos = [], nrm = [], met = [], siz = [], kin = [], idx = [];
    let kind = [0, 0, 0];
    const quad = (c, right, w, h, y0, n) => {
      const k = pos.length / 3;
      for (const [sx, sy] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) {
        pos.push(c.x + right.x * sx * w / 2, y0 + sy * h, c.z + right.z * sx * w / 2);
        nrm.push(n.x, 0, n.z);
        met.push((sx * 0.5 + 0.5) * w, sy * h);
        siz.push(w, h);
        kin.push(...kind);
      }
      idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    LAY.glass.forEach((g, gi) => {
      const cs = Math.cos(g.turn), sn = Math.sin(g.turn);
      const ax = new THREE.Vector3(cs, 0, -sn), az = new THREE.Vector3(sn, 0, cs);
      const c = new THREE.Vector3(g.x, 0, g.z);
      // how gilt its glass is; how far apart its bands are, and where the first one sits
      kind = [g.gilt ?? 0.3, 6.5 + 4.5 * hash2(gi + 1, 3), 2.5 + 5 * hash2(gi + 1, 5)];
      quad(c.clone().addScaledVector(az, g.d / 2), ax, g.w, g.h + 0.5, -0.5, az);
      quad(c.clone().addScaledVector(az, -g.d / 2), ax.clone().negate(), g.w, g.h + 0.5, -0.5, az.clone().negate());
      quad(c.clone().addScaledVector(ax, g.w / 2), az.clone().negate(), g.d, g.h + 0.5, -0.5, ax);
      quad(c.clone().addScaledVector(ax, -g.w / 2), az, g.d, g.h + 0.5, -0.5, ax.clone().negate());
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
    geo.setAttribute('met', new THREE.Float32BufferAttribute(met, 2));
    geo.setAttribute('siz', new THREE.Float32BufferAttribute(siz, 2));
    geo.setAttribute('kin', new THREE.Float32BufferAttribute(kin, 3));
    geo.setIndex(idx);
    const mm = attribute('met', 'vec2');
    const sz = attribute('siz', 'vec2');
    const kn = attribute('kin', 'vec3');
    // (the water's mirror picture is taken from under the water: there the eye's height is below nought. In the
    // water reference 04 has every gold edge standing bright and long, and the gilt glass darker than itself.)
    const inMirror = cameraPosition.y.lessThan(0);
    const p = positionWorld;
    const V = normalize(cameraPosition.sub(p));
    const Ng = normalWorld.mul(faceDirection);
    const T = normalize(cross(vec3(0, 1, 0), Ng));
    // rolled glass is never flat: it waves a little across its width, the same all the way up
    const wave = sin(mm.x.mul(9.0).add(n2(vec2(mm.x.mul(2.3), mm.y.mul(0.05))).mul(9))).mul(0.035).add(mx_noise_float(vec2(mm.x.mul(17), mm.y.mul(0.3))).mul(0.012).mul(smoothstep(0.03, 0.008, fwidth(mm.x))));
    const N = normalize(Ng.add(T.mul(wave)));
    const facing = max(dot(N, V), 0);
    // the panes: what they mirror, warm as gilt glass gives it back, and the sun caught in their skin
    const pane = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    pane.fog = false;
    if (FULL) leaveLayers(pane);
    // Clear glass with a breath of gilt in it, as in reference 04: face on you look straight through it; the more
    // aslant you see a pane the more of a gold mirror it is, and what it mirrors runs in long streaks up and down.
    const fres = pow(float(1).sub(facing), 3.4).mul(0.9).add(mix(GLK.face, GLK.giltFace, kn.x));
    const sunny = sunAt(p);
    // (one pattern of long streaks serves the pane's own light and what it gives back: each noise worked out costs,
    // and on the left the panes lie four and eight deep)
    const streak = n2(vec2(mm.x.mul(3.3).add(kn.y.mul(7)), mm.y.mul(0.045))).mul(0.6).add(n2(vec2(mm.x.mul(9.0), mm.y.mul(0.1).add(kn.z))).mul(0.4));
    const bars = smoothstep(0.3, 0.7, streak);
    // (the sun caught in its skin, where a shaft crosses a pane)
    const lit = SUNC.mul(vec3(1.0, 0.86, 0.6)).mul(sunny).mul(smoothstep(0.5, 0.9, streak).mul(0.8).add(0.05)).mul(pow(max(dot(reflect(V.negate(), N), u.sun), 0), 3).mul(2.0).add(0.4));
    const gilt = C('#C9A45C').mul(lightAt(p, Ng, sunny)).mul(smoothstep(0.2, 0.8, streak).mul(0.06).add(0.012));
    // (what a gilt pane gives back comes in long streaks, bright and dark by turns: the trunks behind you, the gaps between)
    const barred = mix(float(1), bars.mul(1.25).add(0.12), kn.x).mul(inMirror.select(mix(float(1), GLK.giltInWater, kn.x), float(1)));
    pane.colorNode = mirrored(reflect(V.negate(), N), 0.4).mul(mix(vec3(1.0, 0.86, 0.6), vec3(1.0, 0.7, 0.33), kn.x)).mul(fres).mul(barred).mul(GLK.mirror).add(C('#D2954A').mul(bars.mul(bars)).mul(kn.x).mul(fres).mul(GLK.glow).mul(inMirror.select(GLK.giltInWater, float(1))).mul(u.skyK.mul(0.6).add(u.sunK.mul(0.4)).pow(2))).add(lit.mul(GLK.lit).mul(kn.x.mul(1.5).add(0.5))).add(gilt.mul(GLK.gilt).mul(kn.x.mul(2).add(0.3)));
    const panes = new THREE.Mesh(geo, pane);
    panes.renderOrder = 8;
    // the frames: fine gold along every edge, and a band round the case every few metres
    // (only on the faces turned to you: the far faces' lines, seen through the case, made a cage of it)
    const frame = new THREE.MeshBasicNodeMaterial({ side: THREE.FrontSide });
    const fwx = fwidth(mm.x), fwy = fwidth(mm.y);
    const edgeX = min(mm.x, sz.x.sub(mm.x));
    const band = abs(fract(mm.y.sub(kn.z).div(kn.y).add(0.5)).sub(0.5)).mul(kn.y);
    const topE = sz.y.sub(mm.y);
    const lineX = float(1).sub(smoothstep(max(float(0.018), fwx.mul(1.0)), max(float(0.025), fwx.mul(1.6)), edgeX));
    const lineY = float(1).sub(smoothstep(max(float(0.01), fwy.mul(0.75)), max(float(0.015), fwy.mul(1.25)), band)).mul(step(0.3, topE));
    // (and one up the middle of every face: the picture's glass is a wood of upright gold lines, here and in the water)
    const lineM = float(1).sub(smoothstep(max(float(0.011), fwx.mul(0.8)), max(float(0.016), fwx.mul(1.3)), abs(mm.x.sub(sz.x.mul(0.5)))));
    frame.opacityNode = max(max(lineX, lineM), lineY);
    frame.alphaTest = 0.5;
    const gold = C('#E2AC58');
    // (polished brass: it gives back the place more than it is lit by it, and flares where the sun finds it)
    const shine = pow(max(dot(reflect(V.negate(), Ng), u.sun), 0), 6).mul(2.5);
    frame.colorNode = gold.mul(lightAt(p, Ng, sunny).mul(0.55).add(mirrored(reflect(V.negate(), Ng), 2.5).mul(1.5)).add(roundAbout(reflect(V.negate(), Ng)).mul(0.5)).add(SUNC.mul(0.22).mul(u.skyK)).add(SUNC.mul(sunny).mul(shine))).mul(GLK.frame).mul(inMirror.select(GLK.frameInWater, float(1)));
    const frames = new THREE.Mesh(geo, frame);
    scene.add(frames, panes);
    notMirrored.push(panes, frames);
  }

  /* ───────── the great flowers of polished metal ───────── */
  const flowers = [];
  const FK = { mirror: uniform(1.6), inWater: uniform(1.5), skyInWater: uniform(0.3) };
  {
    const metal = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    const p = positionWorld;
    const V = normalize(cameraPosition.sub(p));
    const N = normalWorld.mul(faceDirection);
    const R = reflect(V.negate(), N);
    const sunny = sunAt(p);
    const facing = max(dot(N, V), 0);
    // polished, but hammered: the mirror is a little soft, and softer at the brim
    const glare = SUNC.mul(sunny).mul(pow(max(dot(R, u.sun), 0), 180).mul(14).add(pow(max(dot(R, u.sun), 0), 9).mul(0.5)));
    // (pale gold, as in reference 04: warm where it gives back the trunks and the sunlit side, white-blue where the sky)
    // (and paler than the place is: polished steel with a breath of gold, not a green mirror of the leaves over it)
    const got = mirrored(R, 0.25);
    const paler = mix(got, vec3(dot(got, vec3(0.3, 0.55, 0.15))), 0.42);
    // (in the water the picture's flowers are as bright as themselves, pale and a little blue: what the pond gives back
    // of them is their underside, which has only the dark pond to mirror, so there they are given the sky's light)
    const inWater = cameraPosition.y.lessThan(0);
    metal.colorNode = paler.mul(mix(vec3(1.0, 0.92, 0.78), vec3(1, 0.97, 0.92), pow(float(1).sub(facing), 3))).mul(FK.mirror).mul(inWater.select(FK.inWater, float(1))).add(inWater.select(SKYC.mul(FK.skyInWater).mul(u.skyK), vec3(0, 0, 0))).add(glare);
    const stemMat = new THREE.MeshBasicNodeMaterial();
    stemMat.colorNode = C('#C9A45C').mul(lightAt(p, normalWorld).mul(0.8).add(mirrored(reflect(V.negate(), normalWorld), 3).mul(0.8)));
    const flowerGeo = (f) => {
      const NR = 44, NT = 224, n = f.petals;
      const ph = [1, 2, 3, 4, 5, 6].map((k) => hash2(f.seed * 3.1, k * 1.7) * 2 * PI);
      const pos = [], idx = [];
      for (let ir = 0; ir <= NR; ir++) {
        const r = ir / NR;
        for (let it = 0; it <= NT; it++) {
          const th = (it / NT) * 2 * PI;
          const lobe = Math.pow(Math.abs(Math.cos((n * th) / 2 + ph[0])), 0.5); // 1 along a petal's middle, 0 where two meet
          const out = r * f.r * (0.86 + 0.14 * lobe + 0.03 * Math.sin(3 * th + ph[1]));
          const crease = 1 - lobe;
          const z =
            0.16 * f.r * r * r -
            0.26 * f.r * Math.pow(crease, 1.5) * Math.pow(r, 1.4) +
            0.075 * f.r * r * r * Math.sin(n * th + ph[2] + 1.6 * r) +
            0.022 * f.r * r * r * r * Math.sin((2 * n + 1) * th + ph[3]) +
            0.003 * f.r * r * Math.sin(13 * th + 9 * r + ph[4]) -
            0.09 * f.r * Math.exp(-((r / 0.13) ** 2)) +
            0.03 * f.r * Math.exp(-(((r - 0.2) / 0.05) ** 2));
          pos.push(Math.cos(th) * out, Math.sin(th) * out, z);
        }
      }
      for (let ir = 0; ir < NR; ir++)
        for (let it = 0; it < NT; it++) {
          const a = ir * (NT + 1) + it, b = a + NT + 1;
          idx.push(a, b, a + 1, a + 1, b, b + 1);
        }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const nr = g.attributes.normal;
      for (let ir = 0; ir <= NR; ir++) {
        const a = ir * (NT + 1), b = a + NT;
        const x = nr.getX(a) + nr.getX(b), y = nr.getY(a) + nr.getY(b), z = nr.getZ(a) + nr.getZ(b);
        const l = Math.hypot(x, y, z) || 1;
        nr.setXYZ(a, x / l, y / l, z / l);
        nr.setXYZ(b, x / l, y / l, z / l);
      }
      return g;
    };
    for (const f of LAY.flowers) {
      const root = new THREE.Group(); // stands at the stem's foot, so that the whole flower rocks about it
      root.position.set(f.x, 0, f.z);
      const head = new THREE.Mesh(flowerGeo(f), metal);
      head.position.set(0, f.y, 0);
      head.rotation.set(-f.face[1], f.face[0], hash2(f.seed, 9) * 6.28, 'YXZ');
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, f.y + 0.6, 10, 1, true), stemMat);
      stem.position.set(0, (f.y - 0.6) / 2, -0.03);
      root.add(head, stem);
      scene.add(root);
      notMirrored.push(root);
      flowers.push({ ...f, root, head, lean: new THREE.Vector2(), vel: new THREE.Vector2() });
    }
  }

  /* ───────── the shafts: the same sun, seen in the air it passes through ───────── */
  // A box the size of the place, drawn last. For each pixel the eye's ray is walked from the eye to whatever solid
  // thing it ends on, and the sun reaching each step of the way is added up. Where the ray ends is worked out here
  // (water, walls, trunks), not read from the picture's depth: reading that in the middle of the pass (TSL's
  // viewportDepthTexture) wiped the layer the contact shadows are made from, and the whole picture went grainy.
  /** How far along a ray the air goes before something solid. */
  const rayEnd = (ro, rd) => {
    let t = float(95);
    t = min(t, rd.y.lessThan(-1e-4).and(ro.y.greaterThan(0)).select(ro.y.div(rd.y.negate()), float(1e4)));
    for (const w of walls) {
      const n = vec3(w.nrm.x, 0, w.nrm.z);
      const toward = dot(n, rd); // below nought: heading out through it
      const tw = dot(n, vec3(w.a.x, 0, w.a.y).sub(ro)).div(toward.min(-1e-4));
      const over = ro.y.add(rd.y.mul(tw)).greaterThan(w.h); // (a ray that clears the wall's top goes on into the forest)
      t = min(t, toward.lessThan(-1e-4).and(tw.greaterThan(0)).and(over.not()).select(tw, float(1e4)));
    }
    for (const tr of LAY.trunks) {
      const oc = ro.xz.sub(vec2(tr.x + (tr.lean?.[0] ?? 0) * 6, tr.z + (tr.lean?.[1] ?? 0) * 6));
      const a = dot(rd.xz, rd.xz).max(1e-6);
      const b = dot(oc, rd.xz);
      const disc = b.mul(b).sub(a.mul(dot(oc, oc).sub(tr.r * tr.r)));
      const tt = b.negate().sub(sqrt(disc.max(0))).div(a);
      t = min(t, disc.greaterThan(0).and(tt.greaterThan(0)).select(tt, float(1e4)));
    }
    return t;
  };
  // (each step of the walk costs about a quarter of a millisecond a frame on the M2: eight are enough, since the
  // picture's smoothing over time evens out where each pixel's walk begins)
  const shaftU = { k: uniform(0.0085), steps: FULL ? 6 : 5 };
  let shafts = null;
  {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.BackSide, blending: THREE.AdditiveBlending });
    m.fog = false;
    if (FULL) leaveLayers(m);
    m.colorNode = Fn(() => {
      const ro = cameraPosition;
      const toP = positionWorld.sub(ro);
      const far = length(toP);
      const rd = toP.div(far);
      const tMax = min(far, rayEnd(ro, rd));
      const under = ro.y.lessThan(0).or(u.even.greaterThan(0.5));
      // (seen in the water, the eye is under it: the air begins at the water)
      const t0 = ro.y.lessThan(0).select(ro.y.negate().div(rd.y.max(1e-4)), float(0));
      const span = tMax.sub(t0).max(0);
      const count = under.select(int(Math.ceil(shaftU.steps / 2)), int(shaftU.steps));
      const dt = span.div(float(count));
      // each pixel starts its walk at a different point (the picture's smoothing over time evens it out); the
      // water's mirror has no such smoothing, so there the walk is even and the gaps are read blurred
      const jit = under.select(float(0.5), interleavedGradientNoise(screenCoordinate.add(u.frame.mul(5.588238))));
      const lod = under.select(float(3.2), float(0.6));
      const acc = float(0).toVar();
      Loop(count, ({ i }) => {
        const p = ro.add(rd.mul(t0.add(dt.mul(float(i).add(jit)))));
        // the haze lies thickest low over the water and thins above the walls
        const thick = smoothstep(36, 16, p.y).mul(exp(p.y.max(0).mul(-0.035)).mul(0.6).add(0.4));
        acc.addAssign(sunAt(p, lod).mul(thick));
      });
      // brighter looking toward the sun than away from it
      const toward = dot(rd, u.sun);
      const phase = pow(max(toward, 0), 3).mul(1.5).add(0.72).add(toward.mul(0.12)).add(pow(max(toward.negate(), 0), 4).mul(0.25));
      // (lit air is not the sun's own gold: against the dark wall it shows pale and cool, as in reference 04)
      return mix(SUNC, C('#D5E6E2'), 0.6).mul(acc.mul(dt)).mul(phase).mul(shaftU.k);
    })();
    shafts = new THREE.Mesh(new THREE.BoxGeometry(48, 44, 44), m);
    shafts.position.set(-1.5, 21.4, -9.75);
    shafts.renderOrder = 20;
    shafts.frustumCulled = false;
    scene.add(shafts);
    notMirrored.push(shafts);
  }

  /* ───────── the air (lib/air.js; the owner asked for this kind of air in every world, 2026-11-28) ───────── */
  // mist lying low over the water and drifting between the trunks; warm and bright where the shafts cross it, cool
  // green-teal in the shade. It thins away when the pond can no longer be seen.
  const mist = await makeMist(E, {
    count: 38,
    light: SUNV.clone().multiplyScalar(400).add(new THREE.Vector3(-1, 0, -12)),
    reach: 300,
    cool: ['#2F4C46', '#7E9C90'],
    warm: ['#8A7A50', '#F6E6BC'],
    near: [5, 18],
    place: (i, r) => {
      const x = SIM.x0 + 3 + r(1) * (SIM.size - 6), z = -29 + r(2) * 34;
      const w = 6 + r(4) * 12;
      const lowMist = r(3) < 0.7;
      return { x, z, y: lowMist ? 0.4 + r(5) * 1.4 : 3 + r(5) * 9, w, h: w * (lowMist ? 0.12 + r(6) * 0.08 : 0.35 + r(6) * 0.3), op: lowMist ? 0.07 + r(7) * 0.06 : 0.035 + r(7) * 0.035, level: lowMist, amp: 2.5, warm: 0.25 + 0.6 * r(8) };
    },
  });
  scene.add(mist.mesh);
  notMirrored.push(mist.mesh);

  /* ───────── the three pebbles ───────── */
  const pebbles = [0, 1, 2].map((i) => {
    const m = new THREE.MeshBasicNodeMaterial();
    m.colorNode = mix(C('#3B3A36'), C('#6A675E'), n2(positionLocal.mul(40))).mul(lightAt(positionWorld, normalWorld)).mul(1.3);
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 14), m);
    mesh.scale.set(1, 0.62, 0.85);
    mesh.visible = false;
    scene.add(mesh);
    return { mesh, t: -1, dur: 1, from: new THREE.Vector3(), to: new THREE.Vector3(), arc: 1, sheet: i };
  });

  /* ───────── the sheet of glass that rises from the frozen pond, and the three pebbles of light ───────── */
  const SHEET = LAY.sheet;
  const hu = {
    rise: uniform(0), // how far the sheet has risen
    flare: uniform(0), // how nearly it stands at the right angle to the light
    centre: uniform(new THREE.Vector2(0, -12)), // the middle of the stretch of pond whose pattern it holds
    shat: uniform(0), // broken: 0 whole, 1 the shards hanging apart
    fade: uniform(1),
    held: uniform(-1), // the shard you hold
    heldK: uniform(0),
  };
  const SPAN = 15; // the sheet holds the pattern of this many metres of pond across (and a third more up it)
  const sheetGroup = new THREE.Group();
  sheetGroup.position.set(SHEET.x, 0, SHEET.z);
  sheetGroup.visible = false;
  scene.add(sheetGroup);
  notMirrored.push(sheetGroup);
  /** What is engraved in the glass at (a, b), each 0..1 across and up the sheet: the frozen rings, as fine lines. */
  const engraved = (ab) => {
    const q = hu.centre.add(ab.sub(0.5).mul(vec2(SPAN, SPAN * (SHEET.h / SHEET.w))));
    const quv = vec2(q.x.sub(SIM.x0), q.y.sub(SIM.z0)).div(SIM.size);
    const t = texture(waveT, quv);
    const h = t.r.add(t.g).add(t.b);
    const steep = fwidth(h).div(fwidth(ab.x).add(fwidth(ab.y)).mul(SPAN).max(1e-5));
    return zeroLine(h).mul(smoothstep(0.001, 0.005, steep)).mul(smoothstep(0.9, 0.995, texture(freeT, quv).r));
  };
  // the picture every shard holds: the whole pond with its three lights, taken once, when the sheet breaks
  const wholeRT = new THREE.RenderTarget(320, 320, { type: THREE.HalfFloatType });
  const wholeCam = new THREE.PerspectiveCamera(62, 1, 0.3, 400);
  let sheetMesh = null, shardMesh = null, heldMesh = null;
  {
    const W = SHEET.w, H = SHEET.h;
    const p = positionWorld;
    const V = normalize(cameraPosition.sub(p));
    const glassLook = (N, ab, lines) => {
      const facing = max(dot(N, V), 0);
      const fres = pow(float(1).sub(facing), 3).mul(0.7).add(0.2);
      const sunny = sunAt(p);
      const through = pow(max(dot(V.negate(), u.sun), 0), 2).mul(0.8).add(0.35); // light coming through it toward you
      return mirrored(reflect(V.negate(), N), 1.2).mul(vec3(0.9, 0.95, 0.9)).mul(fres)
        .add(SUNC.mul(sunny).mul(through).mul(0.07))
        .add(COL.glow.mul(lines).mul(sunny.mul(0.9).add(0.3)).mul(hu.flare.mul(1.3).add(0.5)));
    };
    // whole
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    m.fog = false;
    if (FULL) leaveLayers(m);
    const ab = uv();
    const edge = min(min(ab.x, ab.x.oneMinus()).mul(W), min(ab.y, ab.y.oneMinus()).mul(H));
    const rim = smoothstep(0.05, 0.0, edge);
    m.colorNode = glassLook(normalWorld.mul(faceDirection), ab, engraved(ab)).add(COL.lit.mul(rim).mul(0.5));
    sheetMesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), m);
    sheetMesh.renderOrder = 9;
    sheetGroup.add(sheetMesh);

    // broken: the same sheet cut into shards, each one free to drift and turn
    const NXS = 7, NYS = 9;
    const pts = [];
    for (let j = 0; j <= NYS; j++)
      for (let i = 0; i <= NXS; i++) {
        const jx = i === 0 || i === NXS ? 0 : (hash2(i * 3.7, j * 1.3) - 0.5) * 0.7, jy = j === 0 || j === NYS ? 0 : (hash2(i * 1.9 + 4, j * 2.3) - 0.5) * 0.7;
        pts.push([((i + jx) / NXS - 0.5) * W, ((j + jy) / NYS - 0.5) * H]);
      }
    const pos = [], cen = [], sid = [], sab = [], own = [], big = [];
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    let id = 0;
    const tri = (A, Bq, Cq) => {
      const cx = (A[0] + Bq[0] + Cq[0]) / 3, cy = (A[1] + Bq[1] + Cq[1]) / 3;
      const x0 = Math.min(A[0], Bq[0], Cq[0]), x1 = Math.max(A[0], Bq[0], Cq[0]), y0 = Math.min(A[1], Bq[1], Cq[1]), y1 = Math.max(A[1], Bq[1], Cq[1]);
      const size = Math.sqrt(Math.abs((Bq[0] - A[0]) * (Cq[1] - A[1]) - (Cq[0] - A[0]) * (Bq[1] - A[1])) / 2);
      // the round that fits inside the shard: the whole picture is shown in it
      const la = dist(Bq, Cq), lb = dist(A, Cq), lc = dist(A, Bq), per = la + lb + lc;
      const ix = (la * A[0] + lb * Bq[0] + lc * Cq[0]) / per, iy = (la * A[1] + lb * Bq[1] + lc * Cq[1]) / per;
      const rho = (size * size * 2) / per;
      for (const q of [A, Bq, Cq]) {
        pos.push(q[0], q[1], 0);
        cen.push(cx, cy, 0);
        sid.push(id);
        sab.push(q[0] / W + 0.5, q[1] / H + 0.5);
        own.push((q[0] - ix) / rho, (q[1] - iy) / rho);
        big.push(rho);
      }
      id++;
    };
    const P = (i, j) => pts[j * (NXS + 1) + i];
    for (let j = 0; j < NYS; j++)
      for (let i = 0; i < NXS; i++) {
        const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1);
        if (hash2(i * 7.1, j * 5.3) > 0.5) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); }
      }
    const SHARDS = id;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('cen', new THREE.Float32BufferAttribute(cen, 3));
    geo.setAttribute('sid', new THREE.Float32BufferAttribute(sid, 1));
    geo.setAttribute('sab', new THREE.Float32BufferAttribute(sab, 2));
    geo.setAttribute('own', new THREE.Float32BufferAttribute(own, 2));
    geo.setAttribute('big', new THREE.Float32BufferAttribute(big, 1));
    const aCen = attribute('cen', 'vec3'), aId = attribute('sid', 'float'), aAb = attribute('sab', 'vec2'), aOwn = attribute('own', 'vec2'), aBig = attribute('big', 'float');
    const h1 = hash(aId.add(11)), h2 = hash(aId.add(47)), h3 = hash(aId.add(83));
    // each drifts out from the middle of the sheet and a little toward and away from you, and turns slowly as it hangs
    const away = normalize(vec3(aCen.x, aCen.y.mul(0.35), h1.sub(0.5).mul(2.2)));
    const drift = away.mul(h2.mul(2.6).add(0.7)).add(vec3(0, sin(u.t.mul(h3.mul(0.3).add(0.2)).add(h1.mul(6.28))).mul(0.08), 0)).mul(hu.shat);
    const ang = hu.shat.mul(h1.sub(0.5).mul(2.4)).add(u.t.mul(h3.sub(0.5).mul(0.22)).mul(hu.shat));
    const local = positionLocal.sub(aCen);
    const ca = cos(ang), sa = sin(ang);
    const turned = vec3(local.x.mul(ca).add(local.z.mul(sa)), local.y, local.z.mul(ca).sub(local.x.mul(sa)));
    const sm = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    sm.fog = false;
    // (the one you hold leaves the rest and comes to you: it is drawn on its own)
    const shardAt = aCen.add(turned).add(drift).add(vec3(0, 0, abs(aId.sub(hu.held)).lessThan(0.5).select(float(1e4), float(0))));
    sm.positionNode = shardAt;
    const Ns = normalWorld.mul(faceDirection);
    // every shard holds the whole picture, in the round of its own middle; the smaller the shard, the dimmer and the softer
    const small = aBig.div(0.2).clamp(0, 1.4); // (the round in a middling shard is some 20 cm across its half)
    const round = length(aOwn);
    const wq = aOwn.mul(0.5).add(0.5);
    // (softened by hand over as much of the picture as one pixel of the screen covers, and more for a small shard:
    // the stored picture has no smaller copies of itself, and would glitter when seen small)
    const soft = fwidth(wq.x).add(fwidth(wq.y)).mul(0.8).add(float(1).sub(small.mul(0.75)).clamp(0, 1).mul(0.02)).min(0.07);
    const tap = (dx, dy) => texture(wholeRT.texture, wq.add(vec2(dx, dy).mul(soft))).level(0).rgb;
    const whole = tap(0, 0).mul(0.28).add(tap(1, 0.3).add(tap(-1, -0.3)).add(tap(0.3, -1)).add(tap(-0.3, 1)).mul(0.18));
    const bright = smoothstep(0.0, 0.3, hu.shat);
    // a fine gold line round the picture, as round a lens
    const lens = smoothstep(0.07, 0.0, abs(round.sub(0.95)));
    sm.colorNode = whole.mul(small.mul(0.6).add(0.34).clamp(0.3, 1.0)).mul(bright).add(COL.lit.mul(lens).mul(0.6));
    // (the picture is the solid part: the rest of the shard is drawn as glass, below; as they go at the end they thin away)
    sm.opacityNode = smoothstep(1.0, 0.98, round).mul(step(hash(aId.add(5)), hu.fade.mul(1.02))).mul(step(0.05, hu.shat));
    sm.alphaTest = 0.5;
    const gm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    gm.fog = false;
    if (FULL) leaveLayers(gm);
    gm.positionNode = shardAt;
    gm.colorNode = glassLook(Ns, aAb, engraved(aAb).mul(hu.shat.oneMinus())).mul(1.15).mul(hu.fade);
    const shardGlass = new THREE.Mesh(geo, gm);
    shardGlass.frustumCulled = false;
    shardGlass.renderOrder = 9;
    shardMesh = new THREE.Mesh(geo, sm);
    shardMesh.frustumCulled = false;
    shardMesh.renderOrder = 10;
    shardMesh.visible = false;
    shardMesh.add(shardGlass);
    sheetGroup.add(shardMesh);
    shardMesh.userData = { SHARDS, cen, big };

    // the shard you hold up to yourself: inside it is your whole light
    const hm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
    hm.fog = false;
    if (FULL) leaveLayers(hm);
    const q = uv().sub(0.5).mul(2);
    const rr = length(q);
    const body = smoothstep(0.62, 0.0, rr);
    const lines = fineLine(rr.mul(9).add(atan(q.y, q.x).mul(0.5)), 0.2);
    const emberIn = COL.emberLit.mul(body.mul(1.7)).add(COL.glow.mul(exp(rr.mul(rr).mul(-22))).mul(0.9)).add(COL.ember.mul(lines.line.mul(lines.dim)).mul(smoothstep(0.75, 0.3, rr)).mul(0.6));
    hm.colorNode = emberIn.mul(hu.heldK).add(mirrored(reflect(V.negate(), normalWorld.mul(faceDirection)), 1).mul(0.12)).add(COL.lit.mul(smoothstep(0.42, 0.5, max(abs(uv().x.sub(0.5)), abs(uv().y.sub(0.5))))).mul(0.25));
    // (a shard's own crooked shape)
    const hg = new THREE.BufferGeometry();
    const hp = [[-0.17, -0.2], [0.19, -0.13], [0.11, 0.22], [-0.13, 0.15]];
    hg.setAttribute('position', new THREE.Float32BufferAttribute(hp.flatMap(([x, y]) => [x, y, 0]), 3));
    hg.setAttribute('uv', new THREE.Float32BufferAttribute(hp.flatMap(([x, y]) => [x / 0.42 + 0.5, y / 0.42 + 0.48]), 2));
    hg.setIndex([0, 1, 2, 0, 2, 3]);
    hg.computeVertexNormals();
    heldMesh = new THREE.Mesh(hg, hm);
    heldMesh.renderOrder = 30;
    heldMesh.visible = false;
    scene.add(heldMesh);
    notMirrored.push(heldMesh);
  }
  // the three pebbles of light
  const lights = [0, 1, 2].map((i) => {
    const g = new THREE.Group();
    const core = new THREE.MeshBasicNodeMaterial();
    core.fog = false;
    const k = uniform(0);
    core.colorNode = mix(PEBBLE_TINT[i], C('#FFF3D6'), 0.6).mul(k.mul(5.5));
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 16), core);
    const hm = new THREE.SpriteNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    hm.fog = false;
    if (FULL) leaveLayers(hm);
    const d = length(uv().sub(0.5)).mul(2);
    hm.colorNode = mix(PEBBLE_TINT[i], C('#FFE9C0'), 0.4).mul(exp(d.mul(d).mul(-7)).mul(0.55).add(exp(d.mul(-3.2)).mul(0.12))).mul(smoothstep(1, 0.8, d)).mul(k);
    const halo = new THREE.Sprite(hm);
    halo.scale.setScalar(2.6);
    g.add(ball, halo);
    g.visible = false;
    scene.add(g);
    notMirrored.push(g);
    return { g, k, at: new THREE.Vector3() };
  });

  /* ───────── what you do here ───────── */
  const TXP = TX.pond;
  const NOTE = MODES[0].hz; // the note the sheet of glass rings at: the plate's first note of world 1
  const T_ANGLE = 0.64; // where Tune must stand for the sheet to face the light rightly
  const DOOR = new THREE.Vector2(-4.5, -10.5);
  const s = {
    t: 0, stage: 0, tStage: 0, thrown: 0, landed: 0, restHeld: 0, frozen: 0, rise: 0, angle: 0, flare: 0, lock: 0, hz: 196, inTune: 0,
    shat: 0, held: -1, heldT: 0, unseen: 0, wade: 0, leaving: false, said: {}, target: null,
  };
  const fwd = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), wv = { h: 0, gx: 0, gz: 0 };
  const say = (k, sec = 9) => {
    if (s.said[k]) return;
    s.said[k] = true;
    E.say(TXP[k], sec);
  };
  const setStage = (n) => {
    s.stage = n;
    s.tStage = s.t;
  };
  const isWater = (x, z) => {
    const i = Math.round((x - SIM.x0) / cellW - 0.5), j = Math.round((z - SIM.z0) / cellW - 0.5);
    return i > 3 && j > 3 && i < WN - 4 && j < WN - 4 && !!openCells.free[j * WN + i];
  };
  /** Where a pebble thrown the way you look would fall: on the water, as far as you look down to (or a fair throw, if you look level). */
  const aim = () => {
    E.camera.getWorldDirection(fwd);
    const eye = E.camera.position;
    const flat = Math.hypot(fwd.x, fwd.z) || 1e-6;
    let d = fwd.y < -0.03 ? Math.min(24, (eye.y / -fwd.y) * flat) : 13;
    d = Math.max(3.5, d);
    for (const k of [0, -1.5, 1.5, -3, 3, -5, 5, -7, 8, -9, 11]) {
      const dd = d + k;
      if (dd < 2.5 || dd > 27) continue;
      const x = eye.x + (fwd.x / flat) * dd, z = eye.z + (fwd.z / flat) * dd;
      if (isWater(x, z)) return tmp2.set(x, 0, z);
    }
    return null;
  };
  const throwPebble = (to, sheet) => {
    const pb = pebbles[Math.min(2, s.thrown % 3)];
    E.camera.getWorldDirection(fwd);
    tmp.crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    pb.from.copy(E.camera.position).addScaledVector(fwd, 0.45).addScaledVector(tmp, 0.24).add(new THREE.Vector3(0, -0.28, 0));
    pb.to.copy(to);
    const far = pb.from.distanceTo(pb.to);
    pb.dur = 0.55 + far * 0.04;
    pb.arc = 0.9 + far * 0.07;
    pb.t = 0;
    pb.sheet = sheet;
    pb.mesh.visible = true;
  };
  const land = (pb) => {
    pb.mesh.visible = false;
    pb.t = -1;
    splash(pb.sheet, pb.to.x, pb.to.z, 1);
    E.audio?.drip?.(0.9);
    if (pb.sheet < 3) {
      wu.marks[pb.sheet].value.set(pb.to.x, pb.to.z, 1);
      s.landed++;
    }
  };
  /** The middle of the three pebbles' places: the stretch of pond the sheet holds. */
  const markCentre = () => {
    let x = 0, z = 0, n = 0;
    for (const m of wu.marks) if (m.value.z > 0) { x += m.value.x; z += m.value.y; n++; }
    return n ? hu.centre.value.set(x / n, z / n) : hu.centre.value.set(-1, -12);
  };
  const placeLights = () => {
    // they hang beyond the sheet, down the light's way, laid out as the pebbles fell (small)
    const c = hu.centre.value;
    lights.forEach((l, i) => {
      const m = wu.marks[i].value;
      const rx = m.z > 0 ? (m.x - c.x) * 0.2 : (i - 1) * 1.1, rz = m.z > 0 ? (m.y - c.y) * 0.2 : (i - 1) * 0.5;
      l.at.set(SHEET.x + 3.4 + Math.max(-1.6, Math.min(1.6, rx)), 2.3 + 0.75 * i + 0.3 * Math.sin(i * 2.1), SHEET.z + Math.max(-2.4, Math.min(2.4, rz)));
      l.g.position.copy(l.at);
    });
  };
  const takeWholePicture = () => {
    const keepS = sheetGroup.visible;
    sheetGroup.visible = false;
    wholeCam.position.set(SHEET.x - 6.5, 2.4, SHEET.z + 7.5);
    wholeCam.lookAt(SHEET.x + 3.2, 3.0, SHEET.z - 1);
    wholeCam.updateMatrixWorld();
    const rt = E.renderer.getRenderTarget();
    u.even.value = 1;
    E.renderer.setRenderTarget(wholeRT);
    E.renderer.render(scene, wholeCam);
    E.renderer.setRenderTarget(rt);
    u.even.value = 0;
    sheetGroup.visible = keepS;
  };
  /** Everything back as you first find it. */
  const reset = () => {
    Object.assign(s, { t: 0, stage: 0, tStage: 0, thrown: 0, landed: 0, restHeld: 0, frozen: 0, rise: 0, angle: 0, flare: 0, lock: 0, inTune: 0, shat: 0, held: -1, heldT: 0, unseen: 0, wade: 0, leaving: false, said: {}, target: null });
    stillWaves();
    for (const m of wu.marks) m.value.set(0, 0, 0);
    for (const pb of pebbles) { pb.mesh.visible = false; pb.t = -1; }
    for (const l of lights) { l.g.visible = false; l.k.value = 0; }
    sheetGroup.visible = false;
    shardMesh.visible = false;
    sheetMesh.visible = true;
    heldMesh.visible = false;
    hu.rise.value = hu.flare.value = hu.shat.value = hu.heldK.value = 0;
    hu.fade.value = 1;
    hu.held.value = -1;
    wu.tints.value = wu.frozen.value = wu.unseen.value = 0;
    wu.door.value.set(DOOR.x, DOOR.y, 0);
    u.sunK.value = u.skyK.value = 1;
    u.spot.value.set(SHEET.x, SHEET.z, 3.0, 0);
    s.dim = 0;
  };
  const applyLook = () => {
    // what the stage of the level does to the place
    wu.frozen.value = s.frozen;
    u.spot.value.w = Math.max(ease(clamp01(s.rise * 1.5)), 0) * (1 - s.unseen);
    hu.rise.value = s.rise;
    sheetGroup.visible = s.rise > 0.001 && s.stage < 8 && hu.fade.value > 0.01;
    sheetGroup.rotation.y = s.angle;
    sheetGroup.position.y = -SHEET.h / 2 - 0.2 + ease(clamp01(s.rise)) * (SHEET.h + 0.25);
    hu.flare.value = s.flare;
    hu.shat.value = s.shat;
    sheetMesh.visible = s.shat < 0.001;
    shardMesh.visible = s.shat >= 0.001;
    lights.forEach((l) => {
      l.k.value = s.flare * (1 - s.unseen);
      l.g.visible = l.k.value > 0.01;
    });
    wu.unseen.value = s.unseen;
    u.sunK.value = 1 - 0.95 * s.unseen;
    u.skyK.value = 1 - 0.8 * s.unseen;
  };

  // The word "leave" at the top right of the view was faint here: dim gold over bright trees, pale walls and sky,
  // wherever you stand. So it has a dark ground under it in this place always (lib/leaveground.js; none of it
  // shows while the word does not). Shown the word over the trees and asked on 2026-11-30 "Give the "leave" word
  // the same dark ground in the pond?", the owner answered "Yes, the pond too".
  const leaveGround = makeLeaveGround();

  const world = {
    name: 'pond',
    title: 'The Still Pond',
    scene,
    spawn: [LAY.arrive.x, LAY.arrive.z, LAY.arrive.yaw, LAY.arrive.pitch],
    post: { bloom: [0.24, 0.5, 0.88], exposure: 1.28, bokeh: 0.25, grain: 0.18, ao: 0.5, range: 60, rangeK: 2.5, contrast: 0.08, sat: 1.04 },
    arrive: { h: 0.0, dur: 0.1 },
    walk: { speed: 2.6, run: 5 },
    restReach: 40,
    s, u, wu, hu, LAY, shafts, shaftU, flowers, LK, GK, TK, WK, GLK, FK, CK, LFK, mist, ...world_, water, refl, envRT, takeMirrorPicture, fields, splash, stepWaves, showWaves, stillWaves, waveAt,
    NOTE, T_ANGLE, // (the music follows these: music.js, DRIVE.pond)

    enter() {
      reset();
      applyLook();
      takeMirrorPicture();
      tune.n = 0.33;
      tune.prev = 0.33;
      leaveGround.lay(true);
    },

    update(dt) {
      s.t += dt;
      leaveGround.show(1);
      u.t.value = s.t;
      u.frame.value = (u.frame.value + 1) % 64;
      // the leaves stir: the gaps drift, very slowly
      u.goboOff.value.set(GOFF.x + Math.sin(s.t * 0.043) * 0.004, GOFF.y + Math.sin(s.t * 0.05 + 1) * 0.004);
      mist.update(s.t, dt);
      mist.strength.value = 1 - 0.85 * s.unseen;
      u.restC.value.copy(rest.c);
      u.restR.value = rest.r;
      u.restAmt.value = rest.amt;
      const calm = 1 - 0.75 * rest.amt; // time slows while you rest

      // pebbles in the air
      for (const pb of pebbles) {
        if (pb.t < 0) continue;
        pb.t += dt;
        const k = Math.min(1, pb.t / pb.dur);
        pb.mesh.position.lerpVectors(pb.from, pb.to, k);
        pb.mesh.position.y += pb.arc * 4 * k * (1 - k);
        pb.mesh.rotation.x += dt * 9;
        if (k >= 1) land(pb);
      }
      // wading: you stir the water as you go
      const inWater = groundH(player.pos.x, player.pos.z) < -0.04;
      if (inWater && player.moved > 0.3 && dt > 0 && s.frozen < 0.5) {
        s.wade += player.moved * dt;
        if (s.wade > 0.75) {
          s.wade = 0;
          splash(3, player.pos.x, player.pos.z, 0.42);
          E.audio?.drip?.(0.3);
        }
      }
      // the waves themselves (held still once the pond is frozen)
      if (dt > 0 && s.frozen < 0.5) {
        const steps = dt * calm > 1 / 45 ? 2 : 1;
        for (let k = 0; k < steps; k++) stepWaves(Math.min((dt * calm) / steps, 1 / 30));
        // a sheet that has died down is let lie flat
        if (state.frame % 30 === 0) for (const fl of fields) if (fl.live && fl.peak < 2e-5 && !drops.some((d) => fields[d.f] === fl)) { fl.h.fill(0); fl.v.fill(0); fl.live = false; }
      }
      showWaves();
      // the flowers tremble as the rings pass their stems
      for (const f of flowers) {
        waveAt(f.x, f.z, wv);
        const tx = wv.gx * 0.9 + wv.h * 2, tz = wv.gz * 0.9;
        f.vel.x += ((tx - f.lean.x) * 26 - f.vel.x * 2.2) * dt;
        f.vel.y += ((tz - f.lean.y) * 26 - f.vel.y * 2.2) * dt;
        f.lean.addScaledVector(f.vel, dt);
        f.root.rotation.z = -f.lean.x;
        f.root.rotation.x = f.lean.y;
      }

      /* the level */
      const since = s.t - s.tStage;
      if (s.stage === 0 && s.t > 3 && state.started) {
        say('pebbles', 9);
        setStage(1);
      } else if (s.stage === 1 && s.landed >= 3 && since > 0.5) {
        setStage(2);
      } else if (s.stage === 2) {
        if (since > 3.5) say('record', 10);
        // rest: each ring shows whose it is
        if (rest.amt > 0.6) s.restHeld += dt;
        if (s.restHeld > 3.2) {
          say('record', 6);
          say('freeze', 11);
          setStage(3);
        }
      } else if (s.stage === 3) {
        // a deep rest: the pond is held, and a sheet of it rises
        if (rest.amt > 0.6) s.restHeld += dt;
        if (s.restHeld > 6.2 || s.frozen > 0) {
          if (s.frozen === 0) {
            markCentre();
            placeLights();
            E.audio?.bell(98, 0.5);
          }
          s.frozen = Math.min(1, s.frozen + dt / 2.2);
          if (s.frozen >= 1) s.rise = Math.min(1, s.rise + dt / 5.5);
          if (s.rise >= 1) {
            setStage(4);
            tune.n = 0.3;
            tune.prev = 0.3;
          }
        }
      } else if (s.stage === 4) {
        // Tune turns the sheet in the light
        const near = Math.exp(-(((tune.n - T_ANGLE) / 0.045) ** 2));
        s.flare += (near - s.flare) * (1 - Math.exp(-dt * 3));
        s.lock = near > 0.86 ? s.lock + dt : 0;
        if (state.started && state.t - tune.last > 0.4 && near > 0.5) tune.n += (T_ANGLE - tune.n) * (1 - Math.exp(-dt * 2));
        if (s.lock > 1.1) {
          s.flare = 1;
          E.audio?.bell(NOTE * 2, 0.7);
          say('shard', 9);
          setStage(5);
        }
      } else if (s.stage === 5) {
        // the matching note breaks it
        s.flare = 1;
        s.hz = hzOf(tune.n);
        const cents = 1200 * Math.log2(s.hz / NOTE);
        if (state.started && state.t - tune.last > 0.35 && Math.abs(cents) < 18) tune.n += (noteOf(NOTE) - tune.n) * (1 - Math.exp(-dt * 2.2));
        s.inTune = Math.abs(cents) < 32 ? s.inTune + dt : 0;
        if (s.inTune > 1.3) {
          takeWholePicture();
          E.audio?.bell(NOTE * 4, 0.8);
          E.audio?.tick(0.9);
          setStage(6);
        }
      } else if (s.stage === 6) {
        s.shat = Math.min(1, s.shat + dt / 3.2);
        if (since > 2.5) say('hologram', 10);
        if (s.held >= 0) {
          s.heldT += dt;
          if (s.heldT > 1.2) say('cell', 10);
          if (s.heldT > 11) {
            stillWaves();
            setStage(7);
          }
        }
      } else if (s.stage === 7) {
        // the pond is calm again and cannot be seen
        s.unseen = Math.min(1, s.unseen + dt / 6);
        hu.fade.value = Math.max(0, hu.fade.value - dt / 4);
        hu.heldK.value = Math.max(0, hu.heldK.value - dt / 3);
        if (hu.heldK.value <= 0) heldMesh.visible = false;
        if (since > 5) say('differences', 11);
        const half = s.unseen > 0.5 ? 1 : 0;
        if (half !== s.dim && s.unseen >= 0.999) {
          s.dim = 1;
          takeMirrorPicture();
        }
        if (!s.leaving && s.unseen > 0.8 && Math.hypot(player.pos.x - DOOR.x, player.pos.z - DOOR.y) < 1.7) {
          s.leaving = true;
          wu.door.value.z = 1;
          E.audio?.bell(196, 0.8);
          E.note(TXP.note).then(() => {
            E.save.set('pond', true);
            E.home();
          });
        }
      }
      // the shard you hold: it comes before your eye, and shows your light
      if (s.held >= 0 && s.stage >= 6) {
        const k = ease(clamp01(s.heldT / 1.6));
        hu.heldK.value = s.stage === 6 ? k : hu.heldK.value;
        E.camera.getWorldDirection(fwd);
        tmp.copy(E.camera.position).addScaledVector(fwd, 0.62).add(tmp2.set(0, -0.03, 0));
        heldMesh.position.lerp(tmp, 1 - Math.exp(-dt * 5));
        heldMesh.quaternion.slerp(E.camera.quaternion, 1 - Math.exp(-dt * 5));
      }
      wu.tints.value = s.stage >= 1 && s.stage <= 3 ? 1 : 0;
      s.angle = 0.25 + (s.stage === 4 ? (tune.n - T_ANGLE) * 3.2 : 0);
      applyLook();

      const ringing = s.stage === 5 ? 0.55 : 0;
      E.audio?.set({ hz: s.hz, mine: s.stage === 5 ? 1 : 0, plate: [ringing, 0], air: 0.6 * (1 - 0.6 * s.unseen), airHz: 380, drone: 0.1 + 0.3 * s.unseen, droneHz: 61.7, rest: rest.amt * 0.6 });
    },

    reach() {
      if (s.stage === 1 || s.stage === 7) return s.thrown - s.landed < 1 && aim() ? TXP.ui.drop : '';
      if ((s.stage === 2 || s.stage === 3) && rest.amt < 0.3 && s.frozen === 0) return TXP.ui.freeze;
      if (s.stage === 4) return TXP.ui.shine;
      if (s.stage === 5) return TXP.ui.sound;
      if (s.stage === 6 && s.held < 0 && s.shat > 0.9 && nearShard() >= 0) return TXP.ui.hold;
      return '';
    },
    act() {
      if (s.stage === 1 && s.thrown < 3) {
        const to = aim();
        if (!to || s.thrown - s.landed >= 1) return;
        throwPebble(to, s.thrown);
        s.thrown++;
      } else if (s.stage === 7) {
        const to = aim();
        if (!to || pebbles.some((pb) => pb.t >= 0)) return;
        throwPebble(to, 3);
        s.thrown++;
      } else if (s.stage === 6 && s.held < 0 && s.shat > 0.9) {
        const k = nearShard();
        if (k < 0) return;
        s.held = k;
        s.heldT = 0;
        hu.held.value = k;
        heldMesh.visible = true;
        heldMesh.position.copy(shardPlace(k, tmp));
        heldMesh.quaternion.copy(sheetGroup.quaternion);
        E.audio?.bell(392, 0.4);
      }
    },
    ribbon() {
      return s.stage === 5 ? { mine: s.hz, other: NOTE } : null;
    },
    ground: (x, z) => groundH(x, z),
    confine(p) {
      // inside the walls, and not through a trunk or a case of glass
      for (const w of walls) {
        const dist = (p.x - w.a.x) * w.nrm.x + (p.z - w.a.y) * w.nrm.z;
        if (dist < 0.6) {
          p.x += w.nrm.x * (0.6 - dist);
          p.z += w.nrm.z * (0.6 - dist);
        }
      }
      for (const t of [...LAY.trunks, LAY.stump]) {
        const dx = p.x - t.x, dz = p.z - t.z;
        const d = Math.hypot(dx, dz), keep = t.r * 1.5 + 0.35;
        if (d < keep && d > 0) {
          p.x = t.x + (dx / d) * keep;
          p.z = t.z + (dz / d) * keep;
        }
      }
      for (const g of LAY.glass) {
        const dx = p.x - g.x, dz = p.z - g.z;
        const d = Math.hypot(dx, dz), keep = Math.max(g.w, g.d) * 0.72 + 0.3;
        if (d < keep && d > 0) {
          p.x = g.x + (dx / d) * keep;
          p.z = g.z + (dz / d) * keep;
        }
      }
    },
    focus(eye, f) {
      if (s.held >= 0 && s.stage === 6) return 0.62;
      return f.y < -0.05 ? Math.max(2, Math.min(40, eye.y / -f.y)) : 22;
    },
    bokeh: () => (s.held >= 0 && s.stage === 6 ? 1.6 : 0.25),
    leave() {
      reset();
      leaveGround.lay(false);
    },
    status: () => `stage ${s.stage} thrown ${s.thrown} rest ${s.restHeld.toFixed(1)} rise ${s.rise.toFixed(2)} flare ${s.flare.toFixed(2)} shat ${s.shat.toFixed(2)} unseen ${s.unseen.toFixed(2)}`,

    /* for stills and tests */
    /** Puts the level at a point of its course: 'still' | 'rings' | 'frozen' | 'sheet' | 'lights' | 'shards' | 'held' | 'unseen'. */
    pose: async (name = 'still') => {
      reset();
      const order = ['still', 'rings', 'frozen', 'sheet', 'lights', 'shards', 'held', 'unseen'];
      const at = order.indexOf(name);
      if (at >= 1) {
        const spots = [[-3.2, -8.5], [2.6, -12.5], [-1.0, -17.0]];
        spots.forEach(([x, z], i) => {
          splash(i, x, z, 1);
          wu.marks[i].value.set(x, z, 1);
        });
        s.thrown = s.landed = 3;
        for (let k = 0; k < 60 * 7; k++) stepWaves(1 / 60);
        setStage(2);
        s.said = { pebbles: 1, record: 1 };
      }
      if (at >= 2) {
        markCentre();
        placeLights();
        s.frozen = 1;
        setStage(3);
      }
      if (at >= 3) {
        s.rise = 1;
        setStage(4);
        tune.n = 0.42;
      }
      if (at >= 4) {
        s.flare = 1;
        tune.n = T_ANGLE;
        setStage(5);
        s.hz = hzOf(tune.n);
      }
      if (at >= 5) {
        applyLook();
        showWaves();
        takeWholePicture();
        s.shat = 1;
        setStage(6);
      }
      if (at >= 6) {
        s.held = 20;
        s.heldT = 3;
        hu.held.value = 20;
        hu.heldK.value = 1;
        heldMesh.visible = true;
        E.camera.getWorldDirection(fwd);
        heldMesh.position.copy(E.camera.position).addScaledVector(fwd, 0.62);
        heldMesh.quaternion.copy(E.camera.quaternion);
      }
      if (at >= 7) {
        stillWaves();
        s.unseen = 1;
        hu.fade.value = 0;
        hu.heldK.value = 0;
        heldMesh.visible = false;
        setStage(7);
        s.said.differences = 1;
        splash(3, DOOR.x + 1.2, DOOR.y + 1.6, 1);
        splash(3, DOOR.x - 2.5, DOOR.y + 3.2, 0.8);
        for (let k = 0; k < 60 * 4; k++) stepWaves(1 / 60);
      }
      tune.prev = tune.n;
      applyLook();
      showWaves();
      takeMirrorPicture();
    },
  };
  /** Where shard k hangs now, in the world. */
  function shardPlace(k, out) {
    const { cen } = shardMesh.userData;
    const cx = cen[k * 9], cy = cen[k * 9 + 1];
    const fr = (v) => v - Math.floor(v);
    // (the same drift as the shader gives it, near enough to find it by)
    const l = Math.hypot(cx, cy * 0.35, 1) || 1;
    out.set(cx + (cx / l) * 2 * s.shat, cy + ((cy * 0.35) / l) * 2 * s.shat, 0).applyMatrix4(sheetGroup.matrixWorld);
    return out;
  }
  /** The shard nearest the middle of your view and within reach, or -1. */
  function nearShard() {
    const { SHARDS } = shardMesh.userData;
    E.camera.getWorldDirection(fwd);
    let best = -1, bestDot = 0.9;
    for (let k = 0; k < SHARDS; k++) {
      shardPlace(k, tmp).sub(E.camera.position);
      const d = tmp.length();
      if (d > 3.6) continue;
      const dt = tmp.normalize().dot(fwd);
      if (dt > bestDot) { bestDot = dt; best = k; }
    }
    return best;
  }
  const A = LAY.arrive;
  world.views = [
    { name: '1-pond', at: [A.x, A.z, A.yaw, A.pitch], fov: A.fov, prep: () => world.pose('still') }, // the framing of reference 04
    { name: '2-rings', at: [0.4, 3.9, 0.06, -0.13], prep: () => world.pose('rings'), after: () => window.__g.restNow(7) }, // three pebbles' rings crossing; at rest, each in its own colour
    { name: '3-lights', at: [-1.5, 2.9, -0.176, 0.15], prep: () => world.pose('lights') }, // the sheet risen from the frozen pond, and the three pebbles of light
    { name: '4-shards', at: [-2.6, -1.6, -0.36, 0.3], prep: () => world.pose('shards') }, // among the shards: each holds the whole
    { name: '5-flowers', at: [1.4, -9.5, -0.1, 0.62], prep: () => world.pose('still') }, // under the great flowers
    { name: '6-unseen', at: [-1.5, -5.0, 0.5, -0.2], prep: () => world.pose('unseen') }, // the end: the pond cannot be seen but where it is stirred
  ];
  return world;
}
