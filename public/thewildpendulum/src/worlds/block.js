/*
 * World 5: The Watch That Stops. Short 6. Its place is the owner's reference 09 (refs/look/09-block-cube.jpg):
 * a vast rusted block hanging in a round shaft of worn metal, open to a clouded sky; you are small on its floor.
 *
 * The floor of the shaft is the watch: a dial engraved in fine gold lines, with a second hand of light.
 * The block is time seen from outside: every moment already there (the block universe; the owner's idea, see texts.js).
 *
 * What you do: Tune is time itself. Turn it and everything runs forward or back: the hand, the sun round the
 * shaft, the clouds, and the plates that come loose from the block's underside and sink to the floor. Left alone,
 * time runs on; the calmer you are (slow, smooth, or standing still) the slower it runs, until it stops.
 * At one moment the sinking plates stand as a stair. Find that moment (Rest shows it in gold line), grow calm,
 * and climb between two seconds into the block.
 *
 * Nothing here is stored light: sky, sun and the block's shadow are worked out in the shader, so they can move.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, vec3, vec4, float, mrt, positionWorld, positionLocal, positionGeometry, normalWorldGeometry, normalWorld, cameraPosition, positionView,
  max, min, mix, smoothstep, exp, pow, dot, length, normalize, fract, floor, abs, sin, cos, hash, step, clamp, sqrt, atan, reflect,
  fog, mx_noise_float, instanceIndex, fwidth,
} from 'three/tsl';
import { C, COL, PI, fineLine, ease, clamp01, leaveLayers } from '../lib/look.js';
import { TX } from '../texts.js';
import { makeMist } from '../lib/air.js';

const R = 62; // the shaft's radius, metres
const HS = 210; // its height
const S = 44; // the block's side
const BY = 58; // the height of the block's middle (its underside is at BY - S/2 = 36)
const BYAW = 0.5; // how the block is turned
const TMAX = 600; // Tune 0..1 is this many seconds of the place's time
const T_STAIR = 0.58 * TMAX; // the moment the plates stand as a stair
const STEPS = 70;

export default async function makeBlock(E) {
  const { player, rest, state, tune } = E;
  const scene = new THREE.Scene();
  const u = {
    tau: uniform(0), // the place's time, seconds
    sun: uniform(new THREE.Vector3(0.4, 0.8, 0.3).normalize()),
    blockInv: uniform(new THREE.Matrix3()), // world to the block's own axes
    blockC: uniform(new THREE.Vector3(0, BY, 0)),
    hand: uniform(0), // the second hand's angle
    calm: uniform(0),
    aligned: uniform(0), // 1 when the plates stand as a stair
    restAmt: uniform(0),
    restC: uniform(new THREE.Vector2()),
    restR: uniform(0),
    restPhase: uniform(0),
  };
  const SKY = C('#C9D2CB');
  const SUNC = C('#FFEBD0');

  /* ───────── light, worked out where it falls ───────── */
  /** How much of the sun reaches p: through the shaft's mouth, and past the block. */
  const sunAt = (p) => {
    const s = u.sun;
    // the mouth: follow the ray up to the rim
    const t = float(HS).sub(p.y).div(s.y.max(0.05));
    const q = p.xz.add(s.xz.mul(t));
    const mouth = smoothstep(R + 5, R - 9, length(q));
    // the block: the length of the ray's path inside it (a soft edge where it only clips a corner)
    const o = u.blockInv.mul(p.sub(u.blockC));
    const d = u.blockInv.mul(s);
    const inv = vec3(1, 1, 1).div(d);
    const t1 = vec3(-S / 2).sub(o).mul(inv);
    const t2 = vec3(S / 2).sub(o).mul(inv);
    const tmin = max(max(min(t1.x, t2.x), min(t1.y, t2.y)), min(t1.z, t2.z)).max(0);
    const tmax = min(min(max(t1.x, t2.x), max(t1.y, t2.y)), max(t1.z, t2.z));
    const shade = smoothstep(0, 9, tmax.sub(tmin));
    return mouth.mul(float(1).sub(shade));
  };
  /** Light arriving at p on a surface facing n. */
  const lightAt = (p, n) => {
    // the sky, seen through the mouth from this deep (the view factor from a cylinder's wall to its end)
    const Z = float(HS).sub(p.y).max(0).div(2 * R);
    const F = Z.mul(Z).add(0.5).div(sqrt(Z.mul(Z).add(1))).sub(Z);
    const up = n.y.mul(0.5).add(0.5);
    // (the haze is itself a lamp: it is never as dark down here as the bare sum says)
    const bright = normalize(vec3(u.sun.x, 0.3, u.sun.z));
    const toward = max(dot(n, bright), 0);
    // the sky is brighter on the sun's side: what faces that way is lit, what faces away is left dark
    const sky = SKY.mul(F.mul(2.6).add(0.24)).mul(mix(float(0.55), float(1.3), up)).mul(toward.mul(toward).mul(1.5).add(0.45));
    const sun = SUNC.mul(max(dot(n, u.sun), 0)).mul(sunAt(p)).mul(1.5);
    // what comes back off everything else: a little, bluer, more from below than you would think
    const back = C('#1E3531').mul(mix(float(0.7), float(0.35), up)).mul(F.mul(2.5).add(0.62));
    return sky.add(sun).add(back);
  };

  /* ───────── worn metal plates ───────── */
  const n2 = (v) => mx_noise_float(v).mul(0.5).add(0.5);
  /**
   * Plates on a surface whose own two axes are q (metres): big plates cut into smaller ones, seams between them,
   * each a shade of its own, rust where the weather has been, a few with louvres. Returns colour and a relief term.
   */
  const plates = (q, o) => {
    const big = vec2(o.w, o.h);
    const c = floor(q.div(big)).add(512); // (kept above nought: a hash of a number below it is not to be trusted)
    const f = fract(q.div(big));
    const h1 = hash(c.x.add(c.y.mul(113)).add(o.seed + 5000));
    const cut = vec2(floor(h1.mul(3)).add(1), floor(fract(h1.mul(7.31)).mul(o.rows)).add(1));
    const g = f.mul(cut);
    const sc = floor(g);
    const sf = fract(g);
    const h2 = hash(c.x.add(c.y.mul(113)).add(sc.x.mul(7)).add(sc.y.mul(29)).add(o.seed + 9000));
    const h3 = fract(h2.mul(41.3));
    const size = big.div(cut);
    const ex = min(sf.x, sf.x.oneMinus()).mul(size.x);
    const eTop = sf.y.oneMinus().mul(size.y);
    const eBot = sf.y.mul(size.y);
    const e = min(ex, min(eTop, eBot));
    // far off, seams are finer than a pixel: let them go rather than shimmer
    const fw = fwidth(q.x).add(fwidth(q.y));
    const near = float(1).sub(smoothstep(0.2, 0.9, fw));
    const seam = float(1).sub(smoothstep(0.025, 0.07, e)).mul(near);
    // relief, lit from above: the top edge of a plate that stands proud catches light, the under edge is in shade
    const proud = h2.sub(0.5).mul(2);
    const relief = smoothstep(0.3, 0.0, eTop).sub(smoothstep(0.26, 0.0, eBot)).mul(proud).mul(near).mul(0.55);
    // smaller work inside a plate: a second, finer cutting, and louvres on a few
    const fq = q.div(vec2(0.62, 0.93));
    const fc = floor(fq).add(2048);
    const ff = fract(fq);
    const hf = hash(fc.x.add(fc.y.mul(271)).add(o.seed + 333));
    const fseam = float(1).sub(smoothstep(0.03, 0.09, min(min(ff.x, ff.x.oneMinus()), min(ff.y, ff.y.oneMinus())))).mul(float(1).sub(smoothstep(0.08, 0.4, fw)));
    const small = hf.sub(0.5).mul(0.22).mul(step(0.35, h3)).mul(float(1).sub(smoothstep(0.1, 0.5, fw)));
    const louvre = step(h2, 0.13).mul(pow(sin(sf.y.mul(size.y).mul(9)).mul(0.5).add(0.5), 3)).mul(smoothstep(0.1, 0.3, ex)).mul(near);
    // the frame the plates hang on: ribs up the shaft and rings round it
    const rib = o.frame ? float(1).sub(smoothstep(0.1, 0.22, abs(fract(q.x.div(o.w * 2).add(0.5)).sub(0.5)).mul(o.w * 2))) : float(0);
    const beam = o.frame ? float(1).sub(smoothstep(0.12, 0.26, abs(fract(q.y.div(o.h * 3).add(0.5)).sub(0.5)).mul(o.h * 3))) : float(0);
    const pc = floor(q.x.div(2.3)).add(1024);
    const pipe = o.frame ? step(0.72, hash(pc.add(o.seed + 71))).mul(float(1).sub(smoothstep(0.05, 0.13, abs(fract(q.x.div(2.3)).sub(hash(pc.add(o.seed + 99)).mul(0.6).add(0.2))).mul(2.3)))).mul(step(0.3, n2(vec2(pc.mul(7.7), q.y.mul(0.02))))) : float(0);
    const frame = max(max(rib, beam), pipe).mul(float(1).sub(smoothstep(0.3, 1.4, fw)));
    // weather: grime in runs down from the seams, and rust in stains
    const stain = n2(q.mul(0.045)).mul(0.65).add(n2(q.mul(0.19)).mul(0.35));
    const runs = n2(vec2(q.x.mul(0.8), q.y.mul(0.05)));
    const rust = smoothstep(o.rust0, o.rust1, stain.add(runs.mul(0.25)).add(h1.sub(0.5).mul(0.3)));
    const grit = n2(q.mul(2.3)).mul(0.28).add(n2(q.mul(11)).mul(0.12)).add(0.76);
    // most plates a dark grey-teal, each its own shade; a few pale, a few nearly black
    const shade = stain.mul(0.5).add(0.15).add(h2.sub(0.5).mul(0.22));
    const metal = mix(o.dark, o.pale, shade).mul(mix(float(1), float(1.4), step(0.95, h3))).mul(mix(float(1), float(0.5), step(h3, 0.08)));
    const rusty = mix(o.rustA ?? C('#3A2219'), o.rustB ?? C('#6A4634'), n2(q.mul(0.7)).mul(0.6).add(h2.mul(0.4)));
    const col = mix(metal, rusty, rust)
      .mul(grit)
      .mul(small.add(1))
      .mul(runs.mul(0.4).add(0.72))
      .mul(float(1).sub(max(seam.mul(0.75), fseam.mul(0.3))))
      .mul(float(1).sub(louvre.mul(0.45)))
      .mul(float(1).sub(frame.mul(0.6)));
    return { col, relief, tilt: h2, rust };
  };
  /** A surface of plates, lit. `nrm` is its normal; a plate glints when its own slight tilt throws the sun at you. */
  const plated = (q, nrm, o) => {
    const m = new THREE.MeshBasicNodeMaterial({ side: o.side ?? THREE.FrontSide });
    const pl = plates(q, o);
    const p = positionWorld;
    const V = normalize(cameraPosition.sub(p));
    const tilted = normalize(nrm.add(vec3(pl.tilt.sub(0.5).mul(0.16), fract(pl.tilt.mul(17)).sub(0.5).mul(0.16), fract(pl.tilt.mul(31)).sub(0.5).mul(0.16))));
    const glint = pow(max(dot(reflect(V.negate(), tilted), u.sun), 0), 22).mul(sunAt(p)).mul(float(1).sub(pl.rust)).mul(0.9);
    const light = lightAt(p, nrm).mul(pl.relief.add(1));
    m.colorNode = pl.col.mul(light).add(SUNC.mul(glint));
    return m;
  };

  // the shaft's wall
  {
    const p = positionWorld;
    const ang = atan(p.z, p.x);
    const q = vec2(ang.mul(R), p.y);
    const nIn = vec3(p.x.negate(), 0, p.z.negate()).div(R);
    const wall = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, HS, 192, 1, true),
      plated(q, nIn, { w: (2 * PI * R) / 84, h: 6.5, rows: 3, seed: 11, rust0: 0.8, rust1: 1.1, dark: C('#142622'), pale: C('#566860'), rustA: C('#2A2520'), rustB: C('#4A4037'), frame: true, side: THREE.BackSide }),
    );
    wall.position.y = HS / 2;
    scene.add(wall);
  }

  /* ───────── the floor: the dial of the watch ───────── */
  {
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    const r = length(p.xz);
    const a = atan(p.x, p.z.negate()).div(2 * PI); // 0 at twelve (away from where you arrive), clockwise from above
    const light = lightAt(p, vec3(0, 1, 0));
    const stone = mix(COL.black, COL.blackLit, n2(p.xz.mul(0.16)).mul(0.7)).mul(n2(p.xz.mul(3.1)).mul(0.4).add(0.8));
    // engraved in fine gold: rings, sixty marks, twelve longer
    const ringAt = (r0, w) => float(1).sub(smoothstep(w, w * 1.8, abs(r.sub(r0))));
    const fine = fineLine(r.div(0.62), 0.13);
    const mark = (n, w, r0, r1) => float(1).sub(smoothstep(w, w * 1.7, abs(fract(a.mul(n).add(0.5)).sub(0.5)).div(n).mul(2 * PI).mul(r))).mul(step(r0, r)).mul(step(r, r1));
    const marks = max(mark(60, 0.07, 49, 53), mark(12, 0.16, 44, 53));
    const rings = max(max(ringAt(53.4, 0.09), ringAt(48.6, 0.05)), max(ringAt(30, 0.06), ringAt(8, 0.06)));
    const engraved = max(max(marks, rings), fine.line.mul(fine.dim).mul(0.3).mul(step(r, 53.4)));
    // the second hand: a line of light from the middle, with a short tail the other way
    const da = fract(a.sub(u.hand).add(0.5)).sub(0.5).mul(2 * PI);
    const across = abs(sin(da)).mul(r);
    const hand = float(1).sub(smoothstep(0.09, 0.2, across)).mul(max(step(0, cos(da)).mul(step(r, 52)), step(cos(da), 0).mul(step(r, 9))));
    const hub = float(1).sub(smoothstep(0.9, 1.1, r));
    // rest: rings run out from where you stand
    const rel = p.xz.sub(u.restC);
    const d = length(rel);
    const rr = fineLine(d.max(0.05).log().div(Math.log(1.1)).sub(u.restPhase), 0.13);
    const restRing = rr.line.mul(rr.dim).mul(smoothstep(u.restR, u.restR.mul(0.8), d)).mul(smoothstep(0.3, 1, d)).mul(exp(d.mul(-1 / 50))).mul(u.restAmt);
    m.colorNode = stone
      .mul(light)
      .add(COL.line.mul(engraved).mul(light.mul(1.4).add(0.3)))
      .add(COL.glow.mul(max(hand, hub)).mul(u.calm.mul(0.5).add(0.9)))
      .add(COL.lineHi.mul(restRing).mul(0.8));
    const floorM = new THREE.Mesh(new THREE.CircleGeometry(R + 0.5, 128), m);
    floorM.rotation.x = -PI / 2;
    scene.add(floorM);
  }

  /* ───────── the block ───────── */
  const block = new THREE.Group();
  block.position.set(0, BY, 0);
  block.rotation.y = BYAW;
  scene.add(block);
  u.blockInv.value.setFromMatrix4(new THREE.Matrix4().makeRotationY(-BYAW));
  const windows = []; // each: where its glow is kept
  const inside = (moment) => {
    // inside a window: dark, with a warm light far in that wakes as its moment comes round
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    // (how far in from the block's skin, by the block's own axes)
    const bl = u.blockInv.mul(positionWorld.sub(u.blockC));
    const depth = float(S / 2).sub(max(max(abs(bl.x), abs(bl.y)), abs(bl.z))).div(6).clamp(0, 1);
    const dt = u.tau.sub(moment).div(46);
    const wake = exp(dt.mul(dt).negate()).mul(0.92).add(0.08);
    m.colorNode = C('#16241F').mul(lightAt(positionWorld, normalWorld).mul(0.5)).add(mix(COL.emberLit, COL.glow, depth).mul(depth.mul(depth)).mul(wake).mul(1.5));
    return m;
  };
  /** One face of the block: plates, with square windows cut in and a dark room behind each. */
  const face = (seed, holes, rustAmt) => {
    const g = new THREE.Group();
    const shape = new THREE.Shape();
    shape.moveTo(-S / 2, -S / 2);
    shape.lineTo(S / 2, -S / 2);
    shape.lineTo(S / 2, S / 2);
    shape.lineTo(-S / 2, S / 2);
    shape.closePath();
    for (const [cx, cy, w, h] of holes) {
      const hole = new THREE.Path();
      hole.moveTo(cx - w / 2, cy - h / 2);
      hole.lineTo(cx - w / 2, cy + h / 2);
      hole.lineTo(cx + w / 2, cy + h / 2);
      hole.lineTo(cx + w / 2, cy - h / 2);
      hole.closePath();
      shape.holes.push(hole);
    }
    const skin = new THREE.Mesh(
      new THREE.ShapeGeometry(shape),
      plated(positionLocal.xy, normalWorld, { w: 7.3, h: 7.3, rows: 3, seed, rust0: 0.46 - rustAmt * 0.22, rust1: 0.74 - rustAmt * 0.22, dark: C('#1D332E'), pale: C('#566D64'), rustA: C('#5A3424'), rustB: C('#A06A44') }),
    );
    g.add(skin);
    holes.forEach(([cx, cy, w, h], i) => {
      const moment = ((seed * 37 + i * 101) % 97) / 97 * TMAX;
      const mat = inside(moment);
      const D = 6;
      const add = (pw, ph, pos, rot) => {
        const pm = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), mat);
        pm.position.set(...pos);
        pm.rotation.set(...rot);
        g.add(pm);
      };
      add(w, h, [cx, cy, -D], [0, 0, 0]);
      add(D, h, [cx - w / 2, cy, -D / 2], [0, PI / 2, 0]);
      add(D, h, [cx + w / 2, cy, -D / 2], [0, -PI / 2, 0]);
      add(w, D, [cx, cy + h / 2, -D / 2], [PI / 2, 0, 0]);
      add(w, D, [cx, cy - h / 2, -D / 2], [-PI / 2, 0, 0]);
      windows.push({ moment });
    });
    return g;
  };
  const sides = [
    [[-12, 9, 11, 11], [13, -8, 9, 9]],
    [[10, 11, 10, 10], [-14, -6, 8, 12]],
    [[-9, -10, 12, 9], [12, 12, 8, 8], [-15, 14, 6, 6]],
    [[0, 6, 13, 10], [16, -14, 7, 7]],
  ];
  sides.forEach((holes, k) => {
    const f = face(20 + k * 7, holes, 1);
    f.rotation.y = (k * PI) / 2;
    f.position.set(Math.sin((k * PI) / 2) * (S / 2), 0, Math.cos((k * PI) / 2) * (S / 2));
    block.add(f);
  });
  const topF = face(70, [], 0.4);
  topF.rotation.x = -PI / 2;
  topF.position.y = S / 2;
  block.add(topF);

  /* ───────── the stair of plates ───────── */
  // At T_STAIR the plates stand as a stair that winds up to a hatch in the block's underside.
  const RISE = (BY - S / 2 - 0.9 - 0.2) / (STEPS - 1); // the first plate lies almost on the dial; the last is just under the hatch
  const HELIX = 15;
  const stair = [];
  for (let k = 0; k < STEPS; k++) {
    const th = 2.2 + k * (1.55 / HELIX);
    const rnd = (n) => {
      const x = Math.sin(k * 127.1 + n * 311.7) * 43758.5453;
      return x - Math.floor(x);
    };
    stair.push({
      at: new THREE.Vector3(Math.cos(th) * HELIX, 0.2 + k * RISE, Math.sin(th) * HELIX),
      yaw: -th,
      v: 0.1 + 0.16 * rnd(1), // metres it sinks in a second of the place's time
      drift: new THREE.Vector2((rnd(2) - 0.5) * 0.5, (rnd(3) - 0.5) * 0.5),
      spin: new THREE.Vector3((rnd(4) - 0.5) * 0.02, (rnd(5) - 0.5) * 0.012, (rnd(6) - 0.5) * 0.02),
      pos: new THREE.Vector3(),
      level: 1,
    });
  }
  const STEP = { w: 3.4, d: 2.3, t: 0.28 };
  const topStep = stair[STEPS - 1].at;
  // the underside of the block, with the hatch the stair leads to (in the block's own axes)
  {
    const loc = topStep.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), -BYAW);
    const bottom = face(90, [[loc.x, loc.z, 5.5, 5.5]], 0.25);
    // (a face looks along +z; turned to look down, its y runs along the block's z)
    bottom.rotation.x = PI / 2;
    bottom.position.y = -S / 2;
    block.add(bottom);
  }
  const stepMat = (() => {
    const m = new THREE.MeshBasicNodeMaterial();
    const h = hash(instanceIndex.add(77));
    // (positionGeometry: the plate's own unit box, before it is put in its place)
    const pg = positionGeometry;
    const q = pg.xz.mul(vec2(STEP.w, STEP.d)).add(h.mul(40));
    const tone = mix(C('#43342A'), C('#7A6452'), n2(q.mul(0.9)).mul(0.7).add(h.mul(0.3))).mul(n2(q.mul(6)).mul(0.3).add(0.8));
    const edge = smoothstep(0.5, 0.44, max(abs(pg.x), abs(pg.z)));
    // when the moment is near, the rim of every plate takes a line of gold
    const rim = smoothstep(0.455, 0.485, max(abs(pg.x), abs(pg.z))).mul(smoothstep(0.2, 0.45, pg.y));
    m.colorNode = tone.mul(edge.mul(0.5).add(0.5)).mul(lightAt(positionWorld, normalWorld)).add(COL.glow.mul(rim).mul(u.aligned).mul(0.7));
    return m;
  })();
  const steps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), stepMat, STEPS);
  steps.frustumCulled = false;
  scene.add(steps);
  const CEIL = BY - S / 2 - STEP.t / 2 - 0.02;
  const m4 = new THREE.Matrix4();
  const quat = new THREE.Quaternion();
  const eul = new THREE.Euler();
  const scl = new THREE.Vector3(STEP.w, STEP.t, STEP.d);
  /** Where every plate is at the place's time tau. Before its time a plate is still part of the block's underside. */
  const placeSteps = (tau) => {
    const dt = tau - T_STAIR;
    for (let k = 0; k < STEPS; k++) {
      const s = stair[k];
      let y = s.at.y - s.v * dt;
      let lev = 1;
      let x = s.at.x + s.drift.x * s.v * dt;
      let z = s.at.z + s.drift.y * s.v * dt;
      let tumble = dt;
      if (y >= CEIL) {
        // not yet come loose: it lies flat in the underside, at the place it will leave from
        const dtLoose = (s.at.y - CEIL) / s.v;
        x = s.at.x + s.drift.x * s.v * dtLoose;
        z = s.at.z + s.drift.y * s.v * dtLoose;
        y = CEIL;
        tumble = 0;
        lev = 0;
      } else if (y <= STEP.t / 2) {
        // come to rest on the dial, as it fell
        const dtLand = (s.at.y - STEP.t / 2) / s.v;
        x = s.at.x + s.drift.x * s.v * dtLand;
        z = s.at.z + s.drift.y * s.v * dtLand;
        y = STEP.t / 2 + 0.02 * (k % 5);
        tumble = dtLand * 0.25;
        lev = 2;
      }
      s.pos.set(x, y, z);
      s.level = lev;
      eul.set(s.spin.x * tumble, s.yaw + s.spin.y * tumble, s.spin.z * tumble, 'YXZ');
      quat.setFromEuler(eul);
      s.tilt = Math.abs(s.spin.x * tumble) + Math.abs(s.spin.z * tumble);
      m4.compose(s.pos, quat, scl);
      steps.setMatrixAt(k, m4);
    }
    steps.instanceMatrix.needsUpdate = true;
  };

  // other pieces adrift round the block: they give the air its depth
  const SHARDS = E.Q.full ? 150 : 70;
  const shardMat = new THREE.MeshBasicNodeMaterial();
  {
    const h = hash(instanceIndex.add(300));
    shardMat.colorNode = mix(C('#3A2A1E'), C('#5E5246'), h).mul(lightAt(positionWorld, normalWorld));
  }
  const shards = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), shardMat, SHARDS);
  shards.frustumCulled = false;
  scene.add(shards);
  const shardSeed = [];
  for (let i = 0; i < SHARDS; i++) {
    const r = (n) => {
      const x = Math.sin(i * 91.7 + n * 47.3) * 24634.6345;
      return x - Math.floor(x);
    };
    shardSeed.push({ rad: 34 + 26 * r(1), a0: r(2) * 6.283, y0: 20 + 130 * r(3) ** 1.3, w: (r(4) - 0.5) * 0.004, vy: 0.02 + 0.08 * r(5), size: [0.5 + 3 * r(6) ** 2, 0.08 + 0.3 * r(7), 0.4 + 2 * r(8) ** 2], sp: [(r(9) - 0.5) * 0.03, (r(10) - 0.5) * 0.03] });
  }
  const sv = new THREE.Vector3();
  const ss = new THREE.Vector3();
  const placeShards = (tau) => {
    for (let i = 0; i < SHARDS; i++) {
      const d = shardSeed[i];
      const a = d.a0 + d.w * tau;
      const y = ((((d.y0 - d.vy * tau) % 140) + 140) % 140) + 14;
      sv.set(Math.cos(a) * d.rad, y, Math.sin(a) * d.rad);
      eul.set(d.sp[0] * tau, a, d.sp[1] * tau);
      quat.setFromEuler(eul);
      ss.set(d.size[0], d.size[1], d.size[2]);
      m4.compose(sv, quat, ss);
      shards.setMatrixAt(i, m4);
    }
    shards.instanceMatrix.needsUpdate = true;
  };

  /* ───────── Rest shows the stair: where each plate will stand, and the way it has to go ───────── */
  const ghostMat = new THREE.LineBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const ghostOp = uniform(0);
  ghostMat.colorNode = COL.glow.mul(1.3).mul(ghostOp);
  if (E.Q.full) leaveLayers(ghostMat);
  ghostMat.fog = false;
  const ghostGeo = new THREE.BufferGeometry();
  {
    const v = [];
    const corner = new THREE.Vector3();
    for (const s of stair) {
      const c = [];
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        corner.set((sx * STEP.w) / 2, STEP.t / 2, (sz * STEP.d) / 2).applyAxisAngle(new THREE.Vector3(0, 1, 0), s.yaw).add(s.at);
        c.push(corner.clone());
      }
      for (let i = 0; i < 4; i++) v.push(c[i].x, c[i].y, c[i].z, c[(i + 1) % 4].x, c[(i + 1) % 4].y, c[(i + 1) % 4].z);
    }
    ghostGeo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  }
  const ghost = new THREE.LineSegments(ghostGeo, ghostMat);
  ghost.frustumCulled = false;
  scene.add(ghost);
  const pathGeo = new THREE.BufferGeometry();
  pathGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(STEPS * 6), 3));
  const paths = new THREE.LineSegments(pathGeo, ghostMat);
  paths.frustumCulled = false;
  scene.add(paths);

  /* ───────── sky and air ───────── */
  {
    // clouds over the mouth: they drift with the place's time
    const d = normalize(positionWorld.sub(cameraPosition));
    const dir = normalWorldGeometry; // (for a backdrop this is the way you look; normalWorld there is turned about)
    const up = dir.y.max(0.05);
    const cuv = dir.xz.div(up).mul(0.55).add(vec2(u.tau.mul(0.004), u.tau.mul(0.0017)));
    const cl = n2(cuv).mul(0.5).add(n2(cuv.mul(2.3)).mul(0.27)).add(n2(cuv.mul(5.1)).mul(0.14)).add(n2(cuv.mul(11.7)).mul(0.09));
    const cloud = smoothstep(0.34, 0.7, cl);
    const toSun = pow(max(dot(dir, u.sun), 0), 4);
    // an overcast sky: grey cloud with cream light breaking through, brightest toward the sun
    scene.backgroundNode = mix(C('#7E8B88'), C('#F0E4CA'), cloud).mul(float(1.05).add(toSun.mul(0.6)));
    // the air: thin, deep teal below, paler toward the mouth, warm toward the sun. It gives the place its size.
    const fdir = d;
    const upness = smoothstep(-0.1, 0.9, fdir.y);
    const glow = pow(max(dot(fdir, u.sun), 0), 5);
    const fcol = mix(C('#132623'), C('#6B827A'), upness.mul(upness)).add(SUNC.mul(glow).mul(0.6));
    scene.fogNode = fog(fcol, float(1).sub(exp(positionView.z.mul(0.0031))));
  }

  {
    // light spilling over the rim into the haze: a soft glow about the mouth
    const gm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    gm.fog = false;
    const rr = length(positionLocal.xy).div(R);
    gm.colorNode = C('#F3E6CC').mul(exp(rr.sub(1).max(0).mul(-2.2))).mul(smoothstep(0.55, 1.0, rr).mul(0.5).add(0.12)).mul(0.5);
    if (E.Q.full) leaveLayers(gm);
    const halo = new THREE.Mesh(new THREE.CircleGeometry(R * 2.6, 64), gm);
    halo.rotation.x = PI / 2;
    halo.position.y = HS - 6;
    halo.renderOrder = 4;
    scene.add(halo);
  }

  // mist in the shaft (lib/air.js; the owner's reference 09 has it): cloud spilling in over the rim of the mouth, banks
  // of it hanging in the height of the shaft, and a little lying on the floor. Lit from above, on the sun's side.
  const mist = await makeMist(E, {
    count: 58,
    light: new THREE.Vector3(0.4, 0.8, 0.3).normalize().multiplyScalar(900).add(new THREE.Vector3(0, HS, 0)),
    cool: ['#0E2421', '#577A72'],
    warm: ['#6E7D77', '#F1E6CE'],
    near: [10, 40],
    place: (i, r) => {
      const a = r(1) * 2 * PI;
      if (i < 20) {
        // about the mouth
        const rad = 30 + r(2) * 30;
        const w = 40 + r(4) * 36;
        return { x: Math.cos(a) * rad, z: Math.sin(a) * rad, y: 172 + r(3) * 32, w, h: w * (0.4 + r(5) * 0.3), op: 0.2 + r(7) * 0.14, amp: 6, warm: 0.75 + 0.25 * r(6) };
      }
      if (i < 44) {
        // in the height of the shaft (clear of the block)
        const y = 64 + r(3) * 96;
        const rad = y < 96 ? 42 + r(2) * 16 : 12 + r(2) * 44;
        const w = 30 + r(4) * 34;
        return { x: Math.cos(a) * rad, z: Math.sin(a) * rad, y, w, h: w * (0.4 + r(5) * 0.3), op: 0.12 + r(7) * 0.12, amp: 5, warm: 0.08 + 0.3 * (y - 64) / 96 };
      }
      // on the floor
      const rad = 8 + r(2) * 48;
      const w = 26 + r(4) * 26;
      return { x: Math.cos(a) * rad, z: Math.sin(a) * rad, y: 1.2 + r(3) * 3, w, h: w * (0.1 + r(5) * 0.08), op: 0.1 + r(7) * 0.1, level: true, amp: 6, warm: 0 };
    },
  });
  scene.add(mist.mesh);

  /* ───────── what you do here ───────── */
  const s = { t: 0, tau: 0.3 * TMAX, calm: 0, stage: 0, tStage: 0, lastSec: -1, wasCalm: false, climbed: false, done: false, top: false, jolt: 0 };
  const TXB = TX.block;
  const setTime = (tau) => {
    s.tau = Math.max(0, Math.min(TMAX, tau));
    u.tau.value = s.tau;
    u.hand.value = (s.tau / 60) % 1;
    // the sun goes once round the shaft over the whole of the place's time, high enough to come down the far wall
    const a = 0.6 + (s.tau / TMAX) * 2 * PI * 0.5;
    u.sun.value.set(Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3).normalize();
    placeSteps(s.tau);
    placeShards(s.tau);
  };
  const pp = pathGeo.attributes.position;
  const drawPaths = () => {
    for (let k = 0; k < STEPS; k++) {
      const st = stair[k];
      pp.setXYZ(k * 2, st.pos.x, st.pos.y, st.pos.z);
      pp.setXYZ(k * 2 + 1, st.at.x, st.at.y, st.at.z);
    }
    pp.needsUpdate = true;
  };
  const tmp = new THREE.Vector3();
  const local = new THREE.Vector3();

  const world = {
    name: 'block',
    title: 'The Watch That Stops',
    scene,
    spawn: [-28, 48, -0.53, 0.5],
    post: { bloom: [0.32, 0.65, 0.8], exposure: 1.0, bokeh: 0.35, grain: 0.22, ao: 0.5, range: 60, rangeK: 2.5 },
    arrive: { h: 26, dur: 4.6, tilt: 0.25 },
    walk: { speed: 3.3, run: 6.5 },
    tuneScale: 0.5,
    restReach: 60,
    sink: 1.3,
    s, u, stair, T_STAIR, TMAX,

    enter() {
      s.t = 0;
      s.stage = s.done ? 9 : 0;
      s.top = false;
      s.calm = 0;
      tune.n = s.tau / TMAX;
      setTime(s.tau);
    },

    update(dt) {
      s.t += dt;
      mist.update(s.t);
      // how calm you are: slow and smooth, or still. A sudden turn or a run breaks it at once.
      const rough = player.lookRate > 2.6 || player.moved > 4.2;
      const gentle = player.lookRate < 1.1 && player.moved < 3.6;
      if (rough) s.calm = Math.max(0, s.calm - dt * 4);
      else if (gentle) s.calm = Math.min(1, s.calm + dt * (rest.on ? 0.9 : 0.4));
      // time: Tune is time itself; left alone it runs on, slower the calmer you are, and at full calm it stops
      const tuning = state.t - tune.last < 0.25;
      if (tuning) s.tau = tune.n * TMAX;
      else if (state.started && !state.auto) {
        const rate = (1 - s.calm) ** 2;
        s.tau = Math.min(TMAX, s.tau + dt * rate);
        // all but on the moment, and calm: time settles onto it
        if (Math.abs(s.tau - T_STAIR) < 2.5 && s.calm > 0.3) s.tau += (T_STAIR - s.tau) * (1 - Math.exp(-dt * 1.5));
        tune.n = s.tau / TMAX;
        tune.prev = tune.n;
      }
      setTime(s.tau);
      u.calm.value = s.calm;
      const was = u.aligned.value;
      u.aligned.value = clamp01((4 - Math.abs(s.tau - T_STAIR)) / 3);
      if (was < 0.6 && u.aligned.value >= 0.6 && dt > 0) E.audio?.bell(146.8, 0.7);
      // the second hand ticks
      const sec = Math.floor(s.tau);
      if (sec !== s.lastSec) {
        if (s.lastSec >= 0 && dt > 0 && !tuning) E.audio?.tick(0.35);
        s.lastSec = sec;
      }

      // rest: rings on the dial, and the stair shown in gold line with the way each plate has to go
      u.restC.value.copy(rest.c);
      u.restR.value = rest.r;
      u.restAmt.value = rest.amt;
      u.restPhase.value = (state.t - rest.since) * 0.4;
      ghostOp.value = rest.amt * 0.75;
      ghost.visible = paths.visible = rest.amt > 0.01;
      if (rest.amt > 0.01) drawPaths();

      // the level
      const near = Math.abs(s.tau - T_STAIR);
      if (s.stage === 0 && s.t > 5 && state.started) {
        E.say(TXB.watch, 7);
        E.say(TXB.follow, 9);
        s.stage = 1;
      } else if (s.stage === 1 && s.calm > 0.92) {
        E.say(TXB.hover, 9);
        s.stage = 2;
      } else if (s.stage === 2 && player.pos.y > 6) {
        E.say(TXB.index, 10);
        s.stage = 3;
      }
      // the first time the plates stand as a stair: every moment was already there
      if (!s.saidBlock && u.aligned.value > 0.9 && state.started) {
        s.saidBlock = true;
        E.say(TXB.own.block, 9);
      }
      // the hatch: at the top of the stair, between two seconds. Beyond it is the beach.
      if (!s.top && player.pos.y > topStep.y - 0.6 && near < 4) {
        s.top = true;
        s.stage = 8;
        if (E.worlds.beach) E.go('beach', { out: 2.6, in: 3.4 });
        else
          E.note(TXB.note).then(() => {
            s.done = true;
            E.save.set('block', true);
            E.home();
          });
      }

      const scrub = Math.min(1, Math.abs(tune.vel) * 9);
      E.audio?.set({ air: 0.75, airHz: 150 + 180 * (1 - s.calm), drone: 0.5, droneHz: 36.7, whirr: tuning ? scrub : 0, whirrHz: 300 + 900 * scrub, rest: Math.max(rest.amt * 0.6, s.calm * 0.35) });
    },

    confine(p) {
      const far = Math.hypot(p.x, p.z);
      if (far > R - 1.2) {
        p.x *= (R - 1.2) / far;
        p.z *= (R - 1.2) / far;
      }
    },
    // the floor, or the top of a plate under your feet that is level enough and not too high to step onto
    ground(x, z, y) {
      let g = 0;
      for (const st of stair) {
        if (st.level === 0 || st.tilt > 0.12) continue;
        const top = st.pos.y + STEP.t / 2;
        if (top > y + 0.95 || top < g) continue;
        local.set(x - st.pos.x, 0, z - st.pos.z).applyAxisAngle(tmp.set(0, 1, 0), -st.yaw);
        if (Math.abs(local.x) < STEP.w / 2 + 0.25 && Math.abs(local.z) < STEP.d / 2 + 0.25) g = top;
      }
      return g;
    },
    focus(eye, f) {
      tmp.set(0, BY, 0).sub(eye);
      const along = tmp.dot(f);
      const off = Math.sqrt(Math.max(0, tmp.lengthSq() - along * along));
      if (along > 0 && off < S * 0.75) return Math.max(10, along - S * 0.5);
      return f.y < -0.03 ? Math.max(3, Math.min(120, eye.y / -f.y)) : 60;
    },
    status: () => `time ${s.tau.toFixed(1)} (stair at ${T_STAIR})  calm ${s.calm.toFixed(2)}  stage ${s.stage}`,
    /** For stills: the place's time, and how calm. */
    pose: (tau = T_STAIR, calm = 1) => {
      s.calm = calm;
      tune.n = tau / TMAX;
      tune.prev = tune.n;
      setTime(tau);
      u.calm.value = calm;
      u.aligned.value = clamp01((4 - Math.abs(tau - T_STAIR)) / 3);
      drawPaths();
      ghost.visible = paths.visible = true;
    },
  };

  const onStep = (k) => {
    const st = stair[k];
    return { at: [st.at.x, st.at.z], y: st.at.y + STEP.t / 2 };
  };
  world.views = [
    // the framing of reference 09: from the floor near the wall, looking up at the block against the mouth
    { name: '1-block', at: [-28, 48, -0.53, 0.72], fov: 74, prep: () => world.pose(250, 0) },
    { name: '2-dial', at: [1.5, 33, PI - 0.05, -0.14], prep: () => world.pose(330, 0) }, // along the second hand to the minute marks
    { name: '3-stair', at: [-24, 22, -0.95, 0.5], prep: () => world.pose(T_STAIR, 1) },
    { name: '4-rest', at: [-30, 14, -1.25, 0.4], prep: () => world.pose(T_STAIR - 60, 1), after: () => window.__g.restNow(8) },
    { name: '5-climb', at: [onStep(30).at[0], onStep(30).at[1], 2.4, 0.5], y: onStep(30).y, prep: () => world.pose(T_STAIR, 1) },
    { name: '6-from-above', at: [onStep(62).at[0], onStep(62).at[1], Math.atan2(onStep(62).at[0], onStep(62).at[1]), -0.95], y: onStep(62).y, fov: 70, prep: () => world.pose(T_STAIR, 1) }, // the dial seen from high on the stair
  ];
  setTime(s.tau);
  return world;
}
