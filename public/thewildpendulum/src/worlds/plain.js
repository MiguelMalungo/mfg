/*
 * World 1: The Sounding Plain. Short 2, "You Are Made of Sound".
 * Target pictures: refs/look/02-sphere-ripples.jpg (sphere, ember heart, lines on the floor)
 * and refs/look/01-two-spheres.jpg (ribbed warm-black ground).
 * Everything here is drawn the "gold line on black" way (PLAN.md 6.2): many fine lines, antique gold, warm black.
 *
 * What you do: Tune is the pitch of your note. At two notes the plate rings and the sand runs into a figure.
 * Find both. Rest shows the still lines of the figure you have not found. Then rings open under the great sphere:
 * walk in, and you are home.
 *
 * The sand is never still (the owner, 2026-11-30: "they look too static and boring"): the plate sounds a little at
 * every note, so the sand always has a figure to run toward, and the figure flows into the next as the note turns;
 * the great sphere's own note runs through the sand as slow rings; grains hop where the plate moves and walk along
 * the still lines; and your steps push the sand aside. See makeGrains.
 */
import * as THREE from 'three/webgpu';
import {
  Fn, uniform, instancedArray, instanceIndex, hash, uint, vec2, vec3, vec4, float,
  cos, sin, abs, max, min, clamp, mix, smoothstep, step, fract, floor, fwidth, length, normalize, dot, sqrt, exp, pow,
  uv, positionWorld, positionLocal, normalWorld, normalWorldGeometry, cameraPosition, transformNormalToView, mx_noise_float, faceDirection, fog, densityFogFactor, time,
} from 'three/tsl';
import { C, COL, PI, fineLine, zeroLine } from '../lib/look.js';
import { TX } from '../texts.js';
import { clouds, makeMist } from '../lib/air.js';

/** Plate side in metres: the figure is "tens of metres wide". */
export const L = 60;
/** The two figures of the short (B02Sound.tsx: MODE_A, MODE_B), each with the note that raises it. */
export const MODES = [
  { n: 1, m: 4, s: -1, hz: 196.0 },
  { n: 3, m: 7, s: 1, hz: 293.66 },
];
/** The great sphere: a horn torus (the shape of Bentov's universe) seen along its axis. R is both radii. */
export const SPHERE = { R: 5.2, y: 11.0 };
/** Your note: Tune 0..1 runs over two octaves from 110 Hz. */
export const hzOf = (n) => 110 * Math.pow(4, n);
export const noteOf = (hz) => Math.log2(hz / 110) / 2;

/** chf of the short, as shader code. p is a point on the plate, 0..1 each way. */
const chf = (p, md) =>
  cos(p.x.mul(md.n * PI)).mul(cos(p.y.mul(md.m * PI)))
    .add(cos(p.x.mul(md.m * PI)).mul(cos(p.y.mul(md.n * PI))).mul(md.s));
/** The same in plain numbers (where the plate is still: the firm ground of the finished world). */
export const chfJS = (x, y, md) => Math.cos(md.n * PI * x) * Math.cos(md.m * PI * y) + md.s * Math.cos(md.m * PI * x) * Math.cos(md.n * PI * y);

/**
 * The plate sounds a little at every note, and each note has a figure of its own. These are its figures up the two
 * octaves of Tune, simpler below and finer above, as on a real plate; the short's two are among them, and only
 * those two ring loud. Between two rungs the plate moves as a blend of both, so the still lines flow from one
 * figure into the next as the note turns.
 */
const rung = (hz, n, m, s) => ({ at: noteOf(hz), n, m, s });
export const LADDER = [
  rung(110, 1, 2, -1),
  rung(134.6, 2, 3, 1),
  rung(164.8, 2, 4, 1),
  rung(MODES[0].hz, MODES[0].n, MODES[0].m, MODES[0].s),
  rung(240, 3, 5, 1),
  rung(MODES[1].hz, MODES[1].n, MODES[1].m, MODES[1].s),
  rung(359.5, 5, 7, 1),
  rung(440, 5, 8, 1),
];
/** The two rungs a note (as Tune, 0..1) lies between, and how far it is toward the upper (0 on a rung and a little way off it). */
export const figureAt = (n) => {
  let k = 0;
  while (k < LADDER.length - 2 && n >= LADDER[k + 1].at) k++;
  const a = LADDER[k];
  const b = LADDER[k + 1];
  const t = Math.max(0, Math.min(1, ((n - a.at) / (b.at - a.at) - 0.12) / 0.76));
  return { a, b, w: t * t * (3 - 2 * t) };
};

/* ───────── the sand ───────── */

/** How the sand moves, in metres and seconds (the shader works in plate widths: all of these are divided by L there). */
const SAND = {
  still: 0.6, // sounding faintly, the plate moves a grain only where it swings more than this (of 2): wide still bands
  wave: { len: 5.5, speed: 1.4, swing: 0.25 }, // the great sphere's note in the sand: rings 5.5 m apart, running out at 1.4 m/s, each grain swung 0.25 m to and fro
  hop: { loose: 0.8, shaken: 1.5, line: 0.9, high: 0.03, low: 0.012 }, // a hop's speed lying loose, more where a loud plate moves, and along a still line; how high
  step: { reach: 1.1, push: 2.2 }, // your steps: how far from you the sand is pushed, and how fast at a walk
};

/**
 * `count` grains kept on the graphics card. Each is (x, y on the plate 0..1, height off the plate, its own random number).
 *
 * The plate's figure at this moment is a blend of two rungs of the ladder (`fa`, `fb`). Each step a grain
 *  - walks downhill on f² toward where the plate is still (the same walk as toNode() in the short). How still is
 *    still enough depends on how loud the plate is (`still`): sounding faintly it only clears the sand from where
 *    it swings most, and dark pools open in the sand; ringing loud it gathers every grain onto its own fine line;
 *  - hops: each grain in its own time, a short arc and a rest. Lying loose it hops any way, farther where the plate
 *    moves; on a still line of a loud plate it hops along the line, a few hops one way and then as it chooses;
 *  - is swung to and fro by the great sphere's note, which runs out through the sand in rings. Loose sand shows
 *    the rings themselves; sand on a line can only slide along it, and shows them as beads running down the line;
 *  - is pushed aside by your steps.
 * Nothing here is remembered but where the grain is: every other thing is worked out from the time and the
 * grain's own number, so a grain's hop or its turn along a line needs no memory.
 */
function makeGrains(count, { size = 0.02, pixelAngle }) {
  const grains = instancedArray(count, 'vec4');
  const u = {
    fa: uniform(new THREE.Vector4(PI, 4 * PI, -1, 1)), // one figure: n·π, m·π, its sign, and its share of the blend
    fb: uniform(new THREE.Vector4(3 * PI, 7 * PI, 1, 0)), // the other
    loud: uniform(0), // how loud the plate rings, 0..1 (1 on one of its two notes)
    still: uniform(SAND.still), // how much the plate may move under a grain and leave it lying
    gain: uniform(0.4), // how hard a grain is drawn to where it is still
    cap: uniform(0.22), // and how fast it may run there (1: as fast as a grain can)
    wave: uniform(new THREE.Vector4(0, 0, 0, 0)), // the sphere's rings: radians a plate width, where they are now, the swing's speed, and the drift to take back
    me: uniform(new THREE.Vector3(0.5, 0.95, 0)), // you: where on the plate, and how hard your steps push
    dt: uniform(1 / 60),
    seed: uniform(0),
    t: uniform(0),
    pix: pixelAngle, // world size of one pixel at one metre
    lightDir: uniform(new THREE.Vector3(-0.4, 0.5, -0.75).normalize()),
    dim: uniform(1),
  };

  const init = Fn(() => {
    const e = grains.element(instanceIndex);
    e.assign(vec4(hash(instanceIndex), hash(instanceIndex.add(uint(count))), 0, hash(instanceIndex.add(uint(count * 2)))));
  })().compute(count);

  const update = Fn(() => {
    const e = grains.element(instanceIndex);
    const p = e.xy.toVar();
    const rnd = e.w;
    // one figure's height here and its slope (chf and chg of the short), for whichever figure the uniform names
    const figure = (m) => {
      const cnx = cos(p.x.mul(m.x)), cmx = cos(p.x.mul(m.y)), cny = cos(p.y.mul(m.x)), cmy = cos(p.y.mul(m.y));
      const snx = sin(p.x.mul(m.x)), smx = sin(p.x.mul(m.y)), sny = sin(p.y.mul(m.x)), smy = sin(p.y.mul(m.y));
      return {
        f: cnx.mul(cmy).add(cmx.mul(cny).mul(m.z)),
        g: vec2(
          snx.mul(cmy).mul(m.x).add(smx.mul(cny).mul(m.y).mul(m.z)).negate(),
          cnx.mul(smy).mul(m.y).add(cmx.mul(sny).mul(m.x).mul(m.z)).negate(),
        ),
      };
    };
    const A = figure(u.fa);
    const B = figure(u.fb);
    const F = A.f.mul(u.fa.w).add(B.f.mul(u.fb.w)).toVar(); // how much the plate swings here
    const G = A.g.mul(u.fa.w).add(B.g.mul(u.fb.w)).toVar();
    // Each grain keeps to its own contour of the figure: most on the still line itself (f = 0), fewer on each
    // contour beside it. So a still line is drawn as one strong line of sand with finer lines either side,
    // closer together where the plate is steep and fanning out where it is flat (the look of reference 02's floor).
    const lv = fract(rnd.mul(53.7)).mul(2).sub(1);
    const level = lv.mul(lv).mul(lv).mul(5).round().mul(0.055);
    const off = F.sub(level.mul(u.loud)).toVar(); // how far this is from the grain's own contour
    // where the plate moves less than `still` under it, a grain is left lying
    const f = off.sub(clamp(off, u.still.negate(), u.still)).toVar();
    const gg = dot(G, G).add(0.02).toVar();
    // downhill on f² (a damped Newton step), no faster than a grain can run
    const stepv = G.mul(f).div(gg).negate().mul(u.dt.mul(u.gain)).toVar();
    const maxStep = u.dt.mul(float(0.03).add(rnd.mul(0.03))).mul(u.cap);
    stepv.mulAssign(min(float(1), maxStep.div(length(stepv).add(1e-7))));
    // shaken where a loud plate moves; a very little everywhere while it rings, so a line is sand and not a wire
    const i = instanceIndex.add(uint(u.seed));
    const jit = vec2(hash(i), hash(i.add(uint(count)))).sub(0.5);
    const amp = abs(f).mul(0.05).add(0.0011).mul(u.loud).mul(sqrt(u.dt));

    // along the still line here, and across it (which way these point is lost only right where two lines cross:
    // softened as the walk is, grains walking along a line would slow there and gather into a knot)
    const inv = gg.inverseSqrt();
    const unit = dot(G, G).add(1e-5).inverseSqrt();
    const across = G.mul(unit);
    const along = vec2(G.y, G.x.negate()).mul(unit);
    // how firmly the grain is on a line: only on a loud plate, and close to its own contour (0.18 m: wholly; 0.7 m: not)
    const held = u.loud.mul(smoothstep(0.003, 0.012, abs(off).mul(inv)).oneMinus()).toVar();

    // hops: each grain in its own time (1.3 to 2.8 a second), in the air for less than half of each
    const q = u.t.mul(fract(rnd.mul(17.31)).mul(1.5).add(1.3)).add(rnd.mul(61.7));
    const turn = floor(q);
    const fl = q.sub(turn).div(0.45);
    const air = fl.lessThan(1).select(fl.mul(fl.oneMinus()).mul(4), float(0)).toVar(); // the arc of the hop, 0 on the ground
    const hs = instanceIndex.mul(uint(2654435761)).add(uint(turn).mul(uint(40503)));
    const way = vec2(hash(hs), hash(hs.add(uint(977)))).sub(0.5); // this hop's own way and length
    const swing = min(abs(F), 1.5);
    // (along a line: a few hops one way, then each grain chooses its way afresh, every 1.5 to 3 s. Kept one way for
    // longer, grains walk into the places where two lines cross and stay there: which way is "along" turns about there)
    const leg = floor(u.t.mul(fract(rnd.mul(3.91)).mul(0.3).add(0.35)).add(rnd.mul(7.7)));
    const back = hash(instanceIndex.mul(uint(747796405)).add(uint(leg).mul(uint(2891336453)))).lessThan(0.5).select(float(1), float(-1));
    const hopLoose = way.mul(2).mul(swing.mul(u.loud).mul(SAND.hop.shaken / L).add(SAND.hop.loose / L));
    // (and never on into the plate's edge, where a line ends: walked into it, the sand would gather in the corners)
    const edge = p.sub(0.5).mul(2);
    const outward = vec2(abs(edge.x).greaterThan(0.97).select(edge.x, float(0)), abs(edge.y).greaterThan(0.97).select(edge.y, float(0)));
    const ahead = along.mul(back);
    const hopLine = dot(ahead, outward).greaterThan(0).select(ahead.negate(), ahead).mul(way.x.add(1)).mul(SAND.hop.line / L);
    const vHop = mix(hopLoose, hopLine, held).mul(air);

    // the great sphere's note, running out from under it through the sand
    const rel = p.sub(0.5);
    const r = length(rel).max(1e-4);
    const out = rel.div(r);
    const env = smoothstep(0.03, 0.12, r); // (nothing right under the sphere)
    const push = cos(r.mul(u.wave.x).sub(u.wave.y)).mul(u.wave.z).mul(env);
    const oa = dot(out, along);
    // a held grain slides along its line only; and what a grain riding a wave gains each time is taken back
    const vWave = out.sub(across.mul(dot(out, across)).mul(held)).mul(push)
      .sub(mix(out, along.mul(oa.mul(oa).mul(oa)), held).mul(u.wave.w.mul(env).mul(env)));

    // your steps
    const dm = p.sub(u.me.xy);
    const d2 = dot(dm, dm);
    const near = max(d2.mul((L / SAND.step.reach) ** 2).oneMinus(), 0);
    const vStep = dm.mul(d2.add(1e-9).inverseSqrt()).mul(near.mul(near)).mul(u.me.z);

    p.addAssign(stepv);
    p.addAssign(vHop.add(vWave).add(vStep).mul(u.dt));
    p.addAssign(jit.mul(amp));
    // (at the plate's edge a grain is turned back, not stopped: stopped, the sand gathers along the edge as a bright line)
    p.assign(clamp(p.sub(0.001).abs().add(0.001).sub(0.999).abs().negate().add(0.999), 0.001, 0.999));
    // off the plate: the arc of its hop, and a quick dance where a loud plate moves
    const high = air.mul(mix(swing.mul(u.loud).add(0.6).mul(SAND.hop.high), float(SAND.hop.low), held))
      .add(abs(f).mul(u.loud).mul(abs(sin(u.t.mul(float(23).add(rnd.mul(9))).add(rnd.mul(40))))).mul(0.035));
    e.assign(vec4(p, high, rnd));
  })().compute(count);

  /*
   * Drawing: each grain a small round facet that always faces you. Far off, where a grain is smaller than a pixel,
   * it is drawn a pixel wide and dimmer instead, so a far line of sand stays whole and does not shimmer.
   * (Measured 2026-11-27 on the M2: a million of these cost about 5 ms a frame. Drawing them as one-pixel points
   * instead cost 21 ms: do not go back to points.)
   */
  const e = grains.toAttribute();
  const rnd = e.w;
  const world = vec3(e.x.sub(0.5).mul(L), e.z.add(size * 0.4), e.y.sub(0.5).mul(L));
  const dist = length(world.sub(cameraPosition));
  const own = float(size).mul(float(0.55).add(fract(rnd.mul(91.7)).mul(0.9)));
  const pixel = dist.mul(u.pix).mul(1.1);
  const foot = own.div(pixel); // how many pixels wide the grain truly is
  // each grain a little facet of gold: its own tone, and a glint when its facet catches the light
  const tone = mix(COL.line, COL.lit, fract(rnd.mul(7.31)).pow(2));
  const toCam = normalize(cameraPosition.sub(world));
  const facet = normalize(vec3(fract(rnd.mul(13.7)).sub(0.5), 0.55, fract(rnd.mul(29.3)).sub(0.5)));
  const glint = pow(max(dot(facet, normalize(toCam.add(u.lightDir))), 0), 90).mul(5);
  const gold = tone.mul(float(0.62).add(glint)).mul(u.dim);

  const mat = new THREE.SpriteNodeMaterial();
  mat.transparent = false;
  mat.depthWrite = true;
  mat.positionNode = world;
  mat.scaleNode = max(own, pixel);
  const d = length(uv().sub(0.5));
  mat.opacityNode = smoothstep(0.5, 0.44, d);
  mat.alphaTest = 0.5;
  const round = sqrt(max(float(1).sub(d.mul(d).mul(4)), 0)).mul(0.5).add(0.5);
  mat.colorNode = gold.mul(round).mul(clamp(foot, 0.34, 1.0));
  const mesh = new THREE.Sprite(mat);
  mesh.count = count;
  mesh.frustumCulled = false;
  return { mesh, init, update, u, count, grains };
}

/* ───────── the plate ───────── */

/**
 * The plate: warm black, finely ribbed like the ground of reference 01, with a thread of old gold on each rib.
 * Drawn on it in fine gold line: the rings of Rest, from where you stand (reference 02's floor); the still lines
 * of the figure you have not found, while you rest; and at the end the rings that open under the great sphere.
 */
function makePlate() {
  const u = {
    restC: uniform(new THREE.Vector2(0, 0)),
    restR: uniform(0), // how far the rings have run, metres
    restAmt: uniform(0),
    restPhase: uniform(0),
    hintWhich: uniform(0), // 0: figure A, 1: figure B
    hintAmt: uniform(0),
    door: uniform(0), // the rings under the sphere, 0..1
    doorR: uniform(0),
    doorPhase: uniform(0),
  };
  const RIB = 0.034;
  const mat = new THREE.MeshStandardNodeMaterial();
  const p = positionWorld;
  const ribs = p.x.div(RIB);
  const fw = fwidth(ribs);
  const fade = float(1).sub(smoothstep(0.22, 0.75, fw));
  const ph = ribs.mul(2 * PI);
  const crest = pow(cos(ph).mul(0.5).add(0.5), 18);
  // (the plane lies in local XY, turned flat: local x is world x, local z is up)
  mat.normalNode = transformNormalToView(normalize(vec3(sin(ph).mul(0.42).mul(fade), 0, 1)));
  const blot = mx_noise_float(vec2(p.x.mul(0.21), p.z.mul(0.21))).mul(0.5).add(0.5);
  const streak = mx_noise_float(vec2(p.x.mul(9.0), p.z.mul(0.35))).mul(0.5).add(0.5);
  const base = mix(COL.black, COL.blackLit, blot.mul(0.3).add(streak.mul(0.15))).mul(0.8);
  const thread = COL.line.mul(crest).mul(fade).mul(float(0.04).add(streak.mul(0.06)));
  // far off, where the ribs are finer than a pixel, the thread becomes an even faint sheen
  const sheen = COL.line.mul(float(1).sub(fade)).mul(0.008);
  mat.colorNode = base.add(thread).add(sheen);
  mat.roughnessNode = float(0.38).add(streak.mul(0.25)).add(blot.mul(0.1));
  mat.metalnessNode = float(0.55);

  // each ring a fixed part wider than the one inside it: from its centre they look evenly drawn, out to the horizon
  const GROW = Math.log(1.13);
  const rings = (centre, phase) => {
    const rel = p.xz.sub(centre);
    const d = length(rel);
    const dir = rel.div(d.add(1e-4));
    // a little uneven, like lines drawn by hand
    const wob = mx_noise_float(vec3(dir.mul(1.7), d.mul(0.11))).mul(0.42).add(mx_noise_float(vec3(dir.mul(5.0), d.mul(0.3))).mul(0.12));
    const ring = fineLine(d.max(0.05).log().div(GROW).add(wob).sub(phase), 0.15);
    return { d, glow: ring.line.mul(ring.dim) };
  };
  // rest: rings from where you stand
  const r1 = rings(u.restC, u.restPhase);
  const inRest = smoothstep(u.restR, u.restR.mul(0.8), r1.d);
  const env = inRest.mul(exp(r1.d.mul(-1 / 60))).mul(smoothstep(0.3, 1.0, r1.d)).mul(u.restAmt);
  // rest shows what is hidden: the still lines of the figure you have not found
  const puv = p.xz.div(L).add(0.5);
  const onPlate = step(0, puv.x).mul(step(puv.x, 1)).mul(step(0, puv.y)).mul(step(puv.y, 1));
  const fHint = mix(chf(puv, MODES[0]), chf(puv, MODES[1]), u.hintWhich);
  const hint = zeroLine(fHint).mul(onPlate).mul(inRest).mul(u.hintAmt);
  // the way home: rings under the sphere, running inward
  const r2 = rings(vec2(0, 0), u.doorPhase.negate());
  const door = r2.glow.mul(smoothstep(u.doorR, u.doorR.mul(0.7), r2.d)).mul(smoothstep(0.4, 1.5, r2.d)).mul(u.door);
  mat.emissiveNode = COL.lineHi.mul(r1.glow.mul(env).mul(1.1).add(hint.mul(0.9)).add(door.mul(1.25)));

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat);
  mesh.rotation.x = -PI / 2;
  return { mesh, u };
}

/* ───────── the great sphere ───────── */

/**
 * A sphere drawn in many fine gold lines with a small ember sphere at its heart.
 * It is a horn torus: each line is a circle round the axis, and they crowd together where the surface dips to the heart,
 * as in reference 02. The group turns slowly so that its axis looks at you.
 */
export function makeSphere({ lines = 96, R = SPHERE.R, y = SPHERE.y, lamp = true, inside = 0.5 } = {}) {
  const group = new THREE.Group();
  group.position.set(0, y, 0);
  const u = { glow: uniform(1), beat: uniform(0) };

  const geo = new THREE.TorusGeometry(R, R * 0.9985, 288, 256);
  const mat = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
  mat.fog = false;
  const tu = uv().x;
  const tv = uv().y;
  // drawn by hand: each line wanders a little
  const wob = sin(tu.mul(2 * PI * 3).add(tv.mul(57))).mul(0.0005).add(mx_noise_float(vec2(tu.mul(26), tv.mul(lines * 0.61))).mul(0.0009));
  const q = tv.add(wob).mul(lines);
  const ln = fineLine(q, 0.17);
  mat.opacityNode = ln.line;
  mat.alphaTest = 0.5;
  const V = normalize(cameraPosition.sub(positionWorld));
  const Nf = normalWorld.mul(faceDirection);
  // lit from low and to one side of wherever you stand, as the reference is
  const side = normalize(vec3(V.z, 0, V.x.negate()));
  const Ld = normalize(V.mul(0.55).add(side.mul(-0.5)).add(vec3(0, -0.62, 0)));
  const lam = max(dot(Nf, Ld), 0);
  const graze = pow(float(1).sub(max(dot(Nf, V), 0)), 3);
  // the near shell is the drawing; the inside of it is fainter, and the far half fainter still (or the two sets of lines fight)
  // (`inside`: how bright the inside of the shell is drawn beside the outside; world 3's pulse asks for less, to read as one fine shell)
  const back = faceDirection.lessThan(0).select(float(inside), float(1));
  const farHalf = smoothstep(-0.55 * R, 0.25 * R, positionLocal.z).mul(0.86).add(0.14);
  const toHeart = length(positionLocal).div(R * 2);
  const heartGlow = exp(toHeart.mul(-5.5));
  const gold = mix(COL.line, COL.glow, lam.mul(0.6).add(graze.mul(0.2)));
  const lineCol = gold.mul(float(0.2).add(lam.mul(1.15)).add(graze.mul(0.25))).mul(back).mul(farHalf).mul(ln.dim.mul(0.75).add(0.25));
  mat.colorNode = lineCol.add(COL.emberLit.mul(heartGlow).mul(1.2)).mul(u.glow);
  const torus = new THREE.Mesh(geo, mat);
  group.add(torus);

  // the heart: an ember, itself finely lined
  const er = R * 0.3;
  const emat = new THREE.MeshBasicNodeMaterial();
  emat.fog = false;
  const eN = normalWorld;
  const eV = normalize(cameraPosition.sub(positionWorld));
  const eSide = normalize(vec3(eV.z, 0, eV.x.negate()));
  const eL = normalize(eV.mul(0.6).add(eSide.mul(-0.7)).add(vec3(0, 0.25, 0)));
  const eLam = max(dot(eN, eL), 0);
  const rim = pow(float(1).sub(max(dot(eN, eV), 0)), 2.2);
  const eq = uv().y.mul(46);
  const efw = fwidth(eq);
  const eline = float(1).sub(smoothstep(0.1, float(0.1).add(efw), abs(fract(eq).sub(0.5)))).mul(float(1).sub(smoothstep(0.3, 0.9, efw)));
  const ember = mix(COL.emberShade, mix(COL.ember, COL.emberLit, 0.55), eLam.pow(0.9)).mul(float(1).sub(rim.mul(0.75))).mul(float(1).sub(eline.mul(0.22)));
  emat.colorNode = ember.mul(float(0.82).add(u.beat.mul(0.38))).add(COL.glow.mul(pow(eLam, 24)).mul(0.3));
  const heart = new THREE.Mesh(new THREE.SphereGeometry(er, 72, 48), emat);
  heart.rotation.x = PI / 2; // its lines circle the same axis as the sphere's
  group.add(heart);

  // the heart's light on the plate beneath
  const light = new THREE.PointLight(new THREE.Color('#C8741E'), 90, 70, 2);
  if (lamp) group.add(light);

  return { group, torus, heart, light, u };
}

/** Warm black all round, a shade lighter at the horizon where the haze is. Never blue. */
function backdrop() {
  const y = normalWorldGeometry.y; // (the way you look)
  const horizon = exp(abs(y).mul(-9));
  const top = smoothstep(0.1, 0.9, y);
  const c = mix(C('#0C0A03'), C('#0B0D0A'), top);
  // (a breath of smoke low in the dark, caught by the sphere's gold: lib/air.js. The owner's picture for this place is
  // clean black, so it is only just there)
  const d = normalize(vec3(normalWorldGeometry.x, abs(y), normalWorldGeometry.z));
  const cl = clouds(d, time, vec3(0, 0.6, -0.8), { scale: 2.4, bend: 0.6, low: -0.1, high: 0.6 });
  const smoke = C('#3A2C12').mul(cl.cloud).mul(cl.lit.mul(0.8).add(0.2)).mul(exp(abs(y).mul(-3.2))).mul(0.22);
  return c.add(C('#1C170A').mul(horizon).mul(0.55)).add(smoke);
}

/* ───────── the world ───────── */

export default async function makePlain(E) {
  const { renderer, player, tune, rest, state } = E;
  const scene = new THREE.Scene();
  scene.backgroundNode = backdrop();
  scene.fogNode = fog(C('#15110a'), densityFogFactor(0.0125));
  const plate = makePlate();
  scene.add(plate.mesh);
  const grains = makeGrains(E.Q.grains, { pixelAngle: E.pixelAngle });
  scene.add(grains.mesh);
  const sphere = makeSphere({ lines: E.Q.lines });
  scene.add(sphere.group);
  // a low warm light from beyond the sphere: it runs along the ribs of the plate toward you
  const key = new THREE.DirectionalLight(new THREE.Color('#E7C896'), 0.14);
  key.position.set(-30, 16, -70);
  scene.add(key);
  scene.add(new THREE.HemisphereLight(new THREE.Color('#2a2414'), new THREE.Color('#0b0903'), 0.22));
  await renderer.computeAsync(grains.init);

  // what the plate is doing, and how far you have come
  // (`ear`: the note the plate is answering, as Tune: it follows yours a moment behind, and the sand's figure is read from it)
  const s = {
    hz: 0, drive: [0, 0], ring: [0, 0], formed: [0, 0], moving: 0, ear: tune.n, turning: 0, wave: 0, woken: 0,
    stage: 0, tStage: 0, t: 0, found: [false, false], door: 0, yaw: 0, leaving: false,
  };
  const TXP = TX.plain;
  const WAVE = { k: (2 * PI) / SAND.wave.len, w: (2 * PI * SAND.wave.speed) / SAND.wave.len };
  /** One step of the sand, `dt` seconds of its own time. */
  const runSand = (dt) => {
    const gu = grains.u;
    const loud = Math.min(1, s.ring[0] + s.ring[1]);
    const { a, b, w } = figureAt(s.ear);
    gu.fa.value.set(a.n * PI, a.m * PI, a.s, 1 - w);
    gu.fb.value.set(b.n * PI, b.m * PI, b.s, w);
    gu.loud.value = loud;
    // faint, the plate leaves wide bands of sand lying and clears only where it swings most; loud, every grain finds its line
    gu.still.value = SAND.still * (1 - loud) ** 2;
    // (as you arrive the sand lies as it fell for a moment, and then your note begins to move it: `woken`)
    const woken = Math.max(0, s.woken);
    gu.gain.value = 1.6 * (0.25 * woken + 0.75 * loud);
    gu.cap.value = 0.22 * woken + 0.78 * loud;
    // the great sphere's rings: each grain is swung `swing` metres to and fro. A grain riding a wave is carried a
    // little way with it each time (swing² · w · k / 2 a second): that is taken back, or the sand would creep to the plate's edge
    s.wave = (s.wave + dt * WAVE.w) % (2 * PI);
    const swing = SAND.wave.swing;
    gu.wave.value.set(WAVE.k * L, s.wave, (swing * WAVE.w) / L, (swing * swing * WAVE.w * WAVE.k) / 2 / L);
    gu.me.value.set(player.pos.x / L + 0.5, player.pos.z / L + 0.5, (SAND.step.push * Math.min(2, (player.moved || 0) / 3.3)) / L);
    gu.dt.value = dt;
    gu.t.value += dt;
    gu.seed.value = Math.floor(Math.random() * 4e9);
    if (dt > 0) renderer.compute(grains.update);
  };
  /** One step of the plate: how it answers your note. */
  const runPlate = (dt) => {
    s.hz = hzOf(tune.n);
    s.woken = Math.min(1, s.woken + dt / 5);
    const was = s.ear;
    s.ear += (tune.n - s.ear) * (1 - Math.exp(-dt * 3));
    if (dt > 0) s.turning += (Math.abs(s.ear - was) / dt - s.turning) * (1 - Math.exp(-dt * 4));
    let sounding = 0;
    MODES.forEach((md, i) => {
      const cents = 1200 * Math.log2(s.hz / md.hz);
      s.drive[i] = Math.exp(-((cents / 42) ** 2));
      // the plate takes a moment to ring up, and longer to die away
      s.ring[i] += (s.drive[i] - s.ring[i]) * (1 - Math.exp(-dt * (s.drive[i] > s.ring[i] ? 2.4 : 1.1)));
      s.formed[i] += (s.ring[i] - s.formed[i]) * (1 - Math.exp(-dt * 0.3));
      sounding += Math.abs(s.ring[i] - s.formed[i]);
    });
    // how much the sand is running, for its hiss: a figure forming, the note being turned, and always a little
    s.moving = Math.min(1, Math.max(sounding * 1.6, s.turning * 9, 0.07));
  };
  const tmp = new THREE.Vector3();

  // a little dust hanging low over the plain, gold where the sphere's light reaches it (lib/air.js)
  const mist = await makeMist(E, {
    count: 22,
    light: new THREE.Vector3(0, SPHERE.y, 0),
    reach: 26,
    cool: ['#090702', '#2A2010'],
    warm: ['#3A290E', '#BE9650'],
    near: [3, 12],
    place: (i, r) => {
      const a = r(1) * 2 * PI;
      const R = 9 + r(2) * 60;
      const w = 12 + r(4) * 16;
      return { x: Math.cos(a) * R, z: Math.sin(a) * R, y: 0.5 + r(3) * 1.6, w, h: w * (0.08 + r(5) * 0.08), op: 0.07 + r(7) * 0.09, level: true, amp: 3 };
    },
  });
  scene.add(mist.mesh);

  const world = {
    name: 'plain',
    title: 'The Sounding Plain',
    scene,
    spawn: [0, 27, 0, 0.3],
    steps: 'sand',
    post: { bloom: [0.26, 0.4, 0.6], exposure: 1, bokeh: 0.5, grain: 0.2 },
    arrive: { h: 22, dur: 4.2, tilt: 0.55 },
    restReach: 70,
    s, plate, grains, sphere, MODES, L,

    enter() {
      s.t = 0;
      s.leaving = false;
      if (!s.found[0] && !s.found[1]) {
        s.stage = 0;
        tune.n = 0.33;
      }
      s.ear = tune.n;
      s.turning = 0;
      s.woken = -0.7; // (the plate begins to answer your note 3.5 s after you come, and answers fully 5 s after that)
    },
    arrived() {
      s.yaw = Math.atan2(player.pos.x, player.pos.z); // (the sphere is already looking at you there)
    },

    update(dt) {
      s.t += dt;
      mist.update(s.t);
      // your note; when you have all but found a plate note and let go, it settles on it: the beat slows to nothing
      if (state.started && !state.auto && state.t - tune.last > 0.35) {
        for (const md of MODES) {
          const cents = 1200 * Math.log2(hzOf(tune.n) / md.hz);
          if (Math.abs(cents) < 16) tune.n += (noteOf(md.hz) - tune.n) * (1 - Math.exp(-dt * 2.2));
        }
      }
      runPlate(dt);

      // the level: find one figure, then the other; then the way home opens
      const done = (i) => s.formed[i] > 0.72;
      if (s.stage === 0 && s.t > 4.5 && state.started) {
        E.say(TXP.arrive, 8);
        s.stage = 1;
      } else if (s.stage === 1 && (done(0) || done(1))) {
        s.found[done(0) ? 0 : 1] = true;
        E.audio?.bell(MODES[done(0) ? 0 : 1].hz * 2, 0.6);
        E.say(TXP.draws, 9);
        s.stage = 2;
        s.tStage = s.t;
      } else if (s.stage === 2 && s.t - s.tStage > 14) {
        E.say(TXP.change, 8);
        s.stage = 3;
      } else if ((s.stage === 2 || s.stage === 3) && done(s.found[0] ? 1 : 0)) {
        s.found = [true, true];
        E.audio?.bell(MODES[1].hz * 2, 0.6);
        E.say(TXP.standing, 9);
        s.stage = 4;
        s.tStage = s.t;
      } else if (s.stage === 4 && s.t - s.tStage > 12) {
        s.stage = 5;
        E.note(TXP.note).then(() => {
          s.stage = 6;
          E.say(TXP.vibratory, 10);
          E.save.set('plain', true);
        });
      }
      const open = s.stage >= 6;
      s.door += ((open ? 1 : 0) - s.door) * (1 - Math.exp(-dt * 0.5));
      plate.u.door.value = s.door;
      plate.u.doorR.value = 3 + 34 * s.door;
      plate.u.doorPhase.value = s.t * 0.22;
      // under the sphere, the rings take you home
      if (open && !s.leaving && Math.hypot(player.pos.x, player.pos.z) < 3.4) {
        s.leaving = true;
        E.home();
      }

      // rest: rings run out from where you stand, and the figure you have not found shows faintly
      plate.u.restC.value.copy(rest.c);
      plate.u.restR.value = rest.r;
      plate.u.restAmt.value = rest.amt;
      plate.u.restPhase.value = (state.t - rest.since) * 0.35;
      const want = !s.found[0] && !s.found[1] ? (Math.abs(tune.n - noteOf(MODES[0].hz)) <= Math.abs(tune.n - noteOf(MODES[1].hz)) ? 0 : 1) : s.found[0] ? 1 : 0;
      plate.u.hintWhich.value = want;
      plate.u.hintAmt.value = s.found[0] && s.found[1] ? 0 : rest.amt;
      const slow = 1 - 0.7 * rest.amt; // time slows while you rest

      runSand(Math.min(dt, 1 / 30) * slow);

      // the great sphere keeps its axis on you, slowly; its heart swells with the plate's ring
      const to = Math.atan2(player.pos.x, player.pos.z);
      let dy = to - s.yaw;
      dy = Math.atan2(Math.sin(dy), Math.cos(dy));
      s.yaw += dy * (1 - Math.exp(-dt * 0.7));
      sphere.group.rotation.y = s.yaw;
      const ringing = Math.max(s.ring[0], s.ring[1]);
      sphere.u.beat.value = Math.min(1.6, ringing + s.door * 0.8);
      sphere.u.glow.value = 1 + 0.25 * s.door;
      sphere.light.intensity = 90 * (0.85 + 0.35 * ringing + 0.9 * s.door);

      E.audio?.set({ hz: s.hz, mine: 1, plate: s.ring, sand: s.moving, rest: rest.amt, air: 0.05, airHz: 180 });
    },

    confine(p) {
      // stay on the plain, and outside the great sphere until it opens
      const far = Math.hypot(p.x, p.z);
      if (far > 150) p.multiplyScalar(150 / far);
      const keep = s.stage >= 6 ? 0 : 7;
      if (far < keep && far > 0) {
        p.x *= keep / far;
        p.z *= keep / far;
      }
    },

    // sharp on the sphere if you look at it, else on the ground you look at
    focus(eye, fwd) {
      tmp.copy(sphere.group.position).sub(eye);
      const along = tmp.dot(fwd);
      const off = Math.sqrt(Math.max(0, tmp.lengthSq() - along * along));
      if (along > 0 && off < SPHERE.R * 2.1) return along;
      return fwd.y < -0.03 ? Math.max(2.5, Math.min(60, eye.y / -fwd.y)) : 30;
    },

    ribbon() {
      const near = Math.abs(Math.log2(s.hz / MODES[0].hz)) < Math.abs(Math.log2(s.hz / MODES[1].hz)) ? MODES[0] : MODES[1];
      return { mine: s.hz, other: near.hz };
    },
    status: () => `note ${s.hz.toFixed(1)} Hz  ring ${s.ring.map((v) => v.toFixed(2)).join(' ')}  stage ${s.stage}`,

    /* for stills and tests */
    /** Sets your note in Hz (or 'A' / 'B' for the two figures' notes). */
    note: (hz) => ((tune.n = noteOf(hz === 'A' ? MODES[0].hz : hz === 'B' ? MODES[1].hz : hz)), (tune.last = state.t), tune.n),
    /** Lets the sand run for `sec` seconds of its own time at once, the plate already ringing as it would for your note. */
    settle: async (sec = 8) => {
      const was = state.hold;
      state.hold = true;
      for (let i = 0; i < sec * 30; i++) {
        MODES.forEach((md, j) => (s.ring[j] = s.drive[j] = Math.exp(-(((1200 * Math.log2(hzOf(tune.n) / md.hz)) / 42) ** 2))));
        s.ear = tune.n;
        runSand(1 / 30);
        // (in small batches: hundreds of steps sent at once choke the card)
        if (i % 20 === 19) await E.waitCard();
      }
      s.formed = [...s.ring];
      state.hold = was;
    },
    /** The plate and the sand for `sec` seconds as the game runs them (sixty steps a second), with nothing drawn. */
    run: async (sec = 1, dt = 1 / 60) => {
      const was = state.hold;
      state.hold = true;
      for (let i = 0; i < Math.round(sec / dt); i++) {
        runPlate(dt);
        runSand(dt);
        if (i % 20 === 19) await E.waitCard();
      }
      state.hold = was;
    },
    /** Scatters the sand again, and forgets what was found. */
    scatter: () => {
      renderer.compute(grains.init);
      s.ring = [0, 0];
      s.formed = [0, 0];
      s.found = [false, false];
      s.stage = 1;
      s.door = 0;
      tune.n = 0.33;
      s.ear = tune.n;
      s.turning = 0;
      s.woken = 1;
    },
    faceSphere: (a) => (s.yaw = a),
    field: (x, z, i = 0) => chfJS(x / L + 0.5, z / L + 0.5, MODES[i]),
  };

  const fig = (f) => async () => {
    if (world._fig === f) return;
    world.scatter();
    if (f) {
      world.note(f);
      await world.settle(12);
    }
    world._fig = f;
  };
  world.views = [
    { name: '1-sphere', at: [0, 27, 0, 0.16], prep: fig('A') }, // the framing of reference 02
    { name: '2-rest', at: [0, 27, 0, 0.1], prep: fig('B'), after: () => window.__g.restNow(9) }, // standing still: rings run out over the floor
    { name: '3-sand-near', at: [9, 15, 0.95, -0.42], prep: fig('B') }, // the sand at your feet
    { name: '4-across', at: [-21, 22, -0.78, -0.03], prep: fig('B'), after: () => world.faceSphere(0) }, // across the figure; the sphere seen from the side
    { name: '5-scattered', at: [-6, 25, -0.25, -0.1], prep: fig(null) }, // before any note: the sand lies as it fell
    { name: '6-beneath', at: [5, 11, 0.45, 0.62], prep: fig('A') }, // close under the sphere
  ];
  return world;
}
