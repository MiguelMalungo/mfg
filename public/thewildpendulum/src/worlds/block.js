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
  max, min, mix, smoothstep, exp, pow, dot, length, normalize, fract, floor, abs, sin, cos, hash, step, clamp, sqrt, atan, reflect, cross,
  output, mx_noise_float, instanceIndex, fwidth, dFdx, dFdy, sign, attribute, uv,
} from 'three/tsl';
import { C, COL, PI, fineLine, zeroLine, ease, clamp01, leaveLayers } from '../lib/look.js';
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
    handWay: uniform(new THREE.Vector3(0, 0, -1)), // and the way it points
    slant: uniform(new THREE.Vector2()), // how far the sunlight leans for a metre of height
    calm: uniform(0),
    aligned: uniform(0), // 1 when the plates stand as a stair
    restAmt: uniform(0),
    restC: uniform(new THREE.Vector2()),
    restR: uniform(0),
    restPhase: uniform(0),
  };
  const SKY = C('#C9D2CB');
  const SUNC = C('#FFEBD0');
  const HAND = 52; // how long the hand of light is
  const n2 = (v) => mx_noise_float(v).mul(0.5).add(0.5);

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
    // and the hand of light on the dial is a lamp: it goes round with the seconds and gilds what it passes
    const along = clamp(dot(p, u.handWay), 0, HAND);
    const to = u.handWay.mul(along).add(vec3(0, 0.4, 0)).sub(p);
    const far = length(to);
    const lamp = C('#E2D5BC').mul(max(dot(n, to.div(far.max(0.05))), 0).mul(0.8).add(0.14)).div(pow(far.mul(0.13).add(1), 2)).mul(1.5);
    return sky.add(sun).add(back).add(lamp);
  };
  /**
   * The air is full of dust, and the sun comes down through it: how much lit air lies along a way of length D from c.
   * It is worked out, not marched: seen along the light, the lit air is a round column (the mouth) with a square
   * hole in it (the block's shadow), and a straight way crosses both in straight pieces. The clouds let it through
   * in shafts, which lean as the sun does. (The owner's reference 09: the shaft glows round and under the block.)
   */
  const litAir = (c, d, D) => {
    const lean = d.xz.sub(u.slant.mul(d.y));
    const q0 = c.xz.add(u.slant.mul(float(HS).sub(c.y)));
    const a = dot(lean, lean).max(1e-4);
    const b = dot(q0, lean);
    const h = sqrt(max(b.mul(b).sub(a.mul(dot(q0, q0).sub((R - 5) * (R - 5)))), 0));
    const t1 = b.negate().sub(h).div(a).clamp(0, D);
    const t2 = b.negate().add(h).div(a).clamp(0, D);
    // the block's shadow, below it
    const o3 = u.blockInv.mul(vec3(c.x.add(u.slant.x.mul(float(BY).sub(c.y))), 0, c.z.add(u.slant.y.mul(float(BY).sub(c.y)))));
    const e3 = u.blockInv.mul(vec3(lean.x, 0, lean.y));
    const inv = vec2(1, 1).div(vec2(e3.x, e3.z).add(vec2(1e-5, 1e-5)));
    const s1 = vec2(-S / 2 - 2).sub(vec2(o3.x, o3.z)).mul(inv);
    const s2 = vec2(S / 2 + 2).sub(vec2(o3.x, o3.z)).mul(inv);
    const sIn = max(max(min(s1.x, s2.x), min(s1.y, s2.y)), t1);
    const top = float(BY).sub(c.y).div(max(d.y, 1e-4)).max(0);
    const sOut = min(min(min(max(s1.x, s2.x), max(s1.y, s2.y)), t2), top);
    const lit = t2.sub(t1).sub(max(sOut.sub(sIn), 0));
    const mid = t1.add(t2).mul(0.5);
    const across = q0.add(lean.mul(mid));
    const shafts = n2(vec3(across.mul(0.052), u.tau.mul(0.012))).mul(0.75).add(n2(vec3(across.mul(0.15), u.tau.mul(0.02))).mul(0.45));
    const high = clamp(c.y.add(d.y.mul(mid)).div(HS), 0, 1);
    const toSun = pow(max(dot(d, u.sun), 0), 6);
    return mix(C('#6F928A'), C('#F6E3BF'), high.mul(0.75).add(toSun.mul(0.45)).clamp(0, 1))
      .mul(float(1).sub(exp(lit.mul(-0.0062))))
      .mul(shafts.mul(shafts).mul(0.95).add(0.12))
      .mul(toSun.mul(0.9).add(0.62));
  };
  /** What a polished thing at p sees in direction d: the wall going up to the sky, and the block standing in it. */
  const seen = (p, d) => {
    const a = dot(d.xz, d.xz).max(1e-4);
    const b = dot(p.xz, d.xz);
    const t = sqrt(max(b.mul(b).sub(a.mul(dot(p.xz, p.xz).sub(R * R).min(0))), 0)).sub(b).div(a);
    const y = p.y.add(d.y.mul(t));
    const q = p.add(d.mul(t));
    const nIn = vec3(q.x.negate(), 0, q.z.negate()).div(R);
    const plate = n2(vec2(atan(q.z, q.x).mul(14), y.mul(0.15))).mul(0.9).add(0.55);
    const wall = C('#4A5F58').mul(plate).mul(lightAt(vec3(q.x, clamp(y, 0, HS), q.z), nIn));
    const all = mix(wall, C('#E9DFC8').mul(1.2), smoothstep(HS - 5, HS + 5, y));
    const o = u.blockInv.mul(p.sub(u.blockC));
    const inv = vec3(1, 1, 1).div(u.blockInv.mul(d).add(vec3(1e-5, 1e-5, 1e-5)));
    const s1 = vec3(-S / 2).sub(o).mul(inv);
    const s2 = vec3(S / 2).sub(o).mul(inv);
    const tIn = max(max(min(s1.x, s2.x), min(s1.y, s2.y)), min(s1.z, s2.z)).max(0);
    const tOut = min(min(max(s1.x, s2.x), max(s1.y, s2.y)), max(s1.z, s2.z));
    const hit = smoothstep(0, 4, tOut.sub(tIn));
    const D = mix(min(t, float(HS).sub(p.y).div(max(d.y, 1e-3))), tIn, hit);
    return mix(all, C('#4A2E20').mul(0.42), hit).add(litAir(p, d, D));
  };
  /** The hand of light as it lies on the dial: a line that thins toward its tip, with the ring a second hand carries. */
  const handLine = (p) => {
    const a = atan(p.x, p.z.negate()).div(2 * PI); // 0 at twelve (away from where you arrive), clockwise from above
    const r = length(p.xz);
    const da = fract(a.sub(u.hand).add(0.5)).sub(0.5).mul(2 * PI);
    const across = abs(sin(da)).mul(r);
    const w = float(0.17).sub(r.mul(0.0019)).max(0.07);
    const ringD = abs(length(p.xz.sub(u.handWay.xz.mul(41.5))).sub(1.75));
    const hole = smoothstep(1.55, 1.75, length(p.xz.sub(u.handWay.xz.mul(41.5))));
    const line = float(1).sub(smoothstep(w.mul(0.75), w.mul(1.35), across)).mul(max(step(0, cos(da)).mul(step(r, HAND)).mul(hole), step(cos(da), 0).mul(step(r, 9))));
    const spill = exp(across.mul(-0.55)).mul(step(0, cos(da))).mul(smoothstep(HAND + 6, HAND - 4, r)).add(exp(ringD.mul(-0.9)).mul(0.5));
    return { line: max(line, float(1).sub(smoothstep(0.1, 0.19, ringD))), spill };
  };

  /* ───────── worn metal plates ───────── */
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
    // (no plate hangs quite true: each takes the light at an angle of its own)
    const T = o.tilt ?? 0.3;
    const tilted = normalize(nrm.add(vec3(pl.tilt.sub(0.5).mul(T), fract(pl.tilt.mul(17)).sub(0.5).mul(T), fract(pl.tilt.mul(31)).sub(0.5).mul(T))));
    const glint = pow(max(dot(reflect(V.negate(), tilted), u.sun), 0), 22).mul(sunAt(p)).mul(float(1).sub(pl.rust)).mul(0.9);
    const light = lightAt(p, tilted).mul(pl.relief.add(1));
    // where a face meets the next, weather and time have rubbed it to bare metal
    const worn = o.worn ? smoothstep(0.5, 0.04, float(o.worn).sub(max(abs(q.x), abs(q.y))).add(n2(q.mul(1.7)).sub(0.5).mul(0.9))) : float(0);
    m.colorNode = mix(pl.col, C('#93A79D'), worn.mul(0.7)).mul(light).add(SUNC.mul(glint));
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
      plated(q, nIn, { w: (2 * PI * R) / 84, h: 6.5, rows: 3, seed: 11, rust0: 0.76, rust1: 1.08, dark: C('#182C27'), pale: C('#66796F'), rustA: C('#33281F'), rustB: C('#5E4632'), frame: true, tilt: 0.62, side: THREE.BackSide }),
    );
    wall.position.y = HS / 2;
    scene.add(wall);
  }

  // plates that stand off the wall, more of them and wilder toward the mouth, whose rim they leave ragged
  {
    const N = E.Q.full ? 1500 : 520;
    const RIM = Math.round(N * 0.14);
    const FELL = E.Q.full ? 330 : 130; // and those that have come down, and lie about the foot of the wall
    const m = new THREE.MeshBasicNodeMaterial();
    const h = hash(instanceIndex.add(900));
    const h2 = hash(instanceIndex.add(5200));
    const pg = positionGeometry;
    const q = pg.xy.mul(5).add(vec2(h.mul(90), h2.mul(70)));
    const metal = mix(C('#1A2E29'), C('#728479'), n2(q.mul(0.5)).mul(0.5).add(h.mul(0.42)));
    const rusty = mix(C('#3A2A20'), C('#8A5C3C'), n2(q.mul(0.9)).mul(0.7).add(h2.mul(0.3)));
    const edge = smoothstep(0.43, 0.5, max(abs(pg.x), abs(pg.y)));
    const tone = mix(metal, rusty, smoothstep(0.58, 0.8, n2(q.mul(0.27)).add(h2.sub(0.5).mul(0.5)))).mul(n2(vec2(q.x.mul(3), q.y.mul(0.6))).mul(0.5).add(0.68)).mul(edge.mul(0.7).add(1));
    const V = normalize(cameraPosition.sub(positionWorld));
    const glint = pow(max(dot(reflect(V.negate(), normalWorld), u.sun), 0), 18).mul(sunAt(positionWorld)).mul(0.7);
    m.colorNode = tone.mul(lightAt(positionWorld, normalWorld)).add(SUNC.mul(glint));
    const scales = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, N + FELL);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), at = new THREE.Vector3(), size = new THREE.Vector3();
    for (let i = 0; i < N + FELL; i++) {
      const r = (n) => {
        const x = Math.sin(i * 53.17 + n * 191.3) * 31337.713;
        return x - Math.floor(x);
      };
      const rim = i < RIM;
      const a = r(1) * 2 * PI;
      if (i >= N) {
        const rad = R - 0.6 - 4.6 * r(2) ** 1.8;
        const big = r(3) ** 3;
        size.set(0.35 + 3.4 * big, 0.3 + 2.6 * big * (0.5 + r(4)), 0.08 + 0.32 * r(5));
        // (most lie flat, some on one another, a few lean on the wall)
        const lean = r(6) > 0.8 && rad > R - 2.2 ? 0.45 + 0.5 * r(7) : (r(7) - 0.5) * 0.5;
        at.set(Math.cos(a) * rad, size.z * 0.5 + 0.5 * r(8) * (R - rad < 2.4 ? 1 : 0.25) + Math.abs(Math.sin(lean)) * size.y * 0.42, Math.sin(a) * rad);
        Eu.set(-PI / 2 + lean, -a - PI / 2 + (r(9) - 0.5) * (Math.abs(lean) > 0.4 ? 0.6 : 6), 0, 'YXZ');
        scales.setMatrixAt(i, M.compose(at, Q.setFromEuler(Eu), size));
        continue;
      }
      const y = rim ? HS - 8 + 9 * r(2) : 5 + (HS - 12) * r(2) ** 0.72;
      const wild = rim ? 1 : clamp01((y - 90) / 110) ** 1.5;
      size.set(1.1 + 5 * r(3) ** 2 + 2 * wild * r(3), (0.8 + 4.2 * r(4) ** 2) * (1 + wild * 1.8 * r(5)), 0.12 + 0.45 * r(6));
      if (rim) size.set(1.5 + 5 * r(3), 6 + 13 * r(4) ** 2, 0.3 + 0.6 * r(6));
      const off = size.z / 2 + 0.12 + 1.5 * r(7) ** 2 + wild * 5.5 * r(8) ** 3;
      at.set(Math.cos(a) * (R - off), y, Math.sin(a) * (R - off));
      Eu.set((r(9) - 0.5) * (0.16 + 0.55 * wild), -a - PI / 2 + (r(10) - 0.5) * (0.16 + 0.5 * wild), (r(11) - 0.5) * (0.05 + 0.9 * wild), 'YXZ');
      scales.setMatrixAt(i, M.compose(at, Q.setFromEuler(Eu), size));
    }
    scales.frustumCulled = false;
    scene.add(scales);
  }

  /* ───────── the floor: the dial of the watch ───────── */
  // Black enamel, polished: it holds the mouth of the shaft and the block standing in it. Into it the engraver has cut
  // what engravers cut into the dials of watches: waves about the middle, then fine rays under the hours, and the track
  // of the seconds. The hours are applied: faceted gold, and they mirror the light too.
  const polished = (p, n, f0, k = 1) => {
    if (!E.Q.full) return C('#33443F').mul(0.35 * k);
    const V = normalize(cameraPosition.sub(p));
    const F = pow(float(1).sub(max(dot(n, V), 0)), 5).mul(1 - f0).add(f0);
    const d = reflect(V.negate(), n);
    return seen(p, vec3(d.x, max(d.y, 0.004), d.z)).mul(F).mul(k);
  };
  {
    const m = new THREE.MeshBasicNodeMaterial();
    const p = positionWorld;
    const r = length(p.xz);
    const a = atan(p.x, p.z.negate()).div(2 * PI); // 0 at twelve (away from where you arrive), clockwise from above
    const light = lightAt(p, vec3(0, 1, 0));
    const bezel = smoothstep(53.6, 53.9, r);
    const stone = mix(COL.black, COL.blackLit, n2(p.xz.mul(0.16)).mul(0.7)).mul(n2(p.xz.mul(3.1)).mul(0.4).add(0.8));
    // engraved in fine gold: rings, sixty marks, twelve longer
    const ringAt = (r0, w) => float(1).sub(smoothstep(w, w * 1.8, abs(r.sub(r0))));
    const band = (r0, r1) => smoothstep(r0 - 0.05, r0 + 0.05, r).mul(smoothstep(r1 + 0.05, r1 - 0.05, r));
    const wave = fineLine(r.add(sin(a.mul(2 * PI * 24).add(r.mul(0.42))).mul(0.55)).div(0.62), 0.13);
    const rays = fineLine(a.mul(720), 0.12);
    const track = fineLine(r.div(0.31), 0.12);
    const mark = (n, w, r0, r1) => float(1).sub(smoothstep(w, w * 1.7, abs(fract(a.mul(n).add(0.5)).sub(0.5)).div(n).mul(2 * PI).mul(r))).mul(step(r0, r)).mul(step(r, r1));
    const marks = max(mark(60, 0.07, 49, 53), mark(12, 0.2, 46.4, 53));
    const rings = max(max(max(ringAt(53.4, 0.09), ringAt(48.6, 0.05)), max(ringAt(30.4, 0.1), ringAt(8, 0.06))), max(ringAt(31.0, 0.04), ringAt(46.0, 0.05)));
    const fine = wave.line.mul(wave.dim).mul(band(2.4, 30.3)).add(rays.line.mul(rays.dim).mul(band(31, 46)).mul(0.7)).add(track.line.mul(track.dim).mul(band(46.1, 48.5)).mul(0.6));
    const engraved = max(max(marks, rings), fine.mul(0.42)).mul(float(1).sub(bezel));
    const hl = handLine(p);
    const hub = float(1).sub(smoothstep(0.9, 1.1, r));
    // rest: rings run out from where you stand
    const rel = p.xz.sub(u.restC);
    const d = length(rel);
    const rr = fineLine(d.max(0.05).log().div(Math.log(1.1)).sub(u.restPhase), 0.13);
    const restRing = rr.line.mul(rr.dim).mul(smoothstep(u.restR, u.restR.mul(0.8), d)).mul(smoothstep(0.3, 1, d)).mul(exp(d.mul(-1 / 50))).mul(u.restAmt);
    // (the polish is not quite flat: what it holds wavers a little, and each cut line breaks it)
    const bump = vec2(mx_noise_float(vec3(p.xz.mul(0.23), 1.7)), mx_noise_float(vec3(p.xz.mul(0.23), 9.1))).mul(0.012).add(vec2(mx_noise_float(vec3(p.xz.mul(1.9), 4.4)), mx_noise_float(vec3(p.xz.mul(1.9), 7.7))).mul(0.006));
    const n = normalize(vec3(bump.x, 1, bump.y));
    const gleam = polished(p, n, 0.075);
    const outer = plates(vec2(a.mul(2 * PI * 58), r), { w: (2 * PI * 58) / 60, h: 4.1, rows: 2, seed: 41, rust0: 0.7, rust1: 1, dark: C('#1B2C28'), pale: C('#5F7067'), rustA: C('#3A2A20'), rustB: C('#6E4C34') });
    m.colorNode = mix(stone, outer.col, bezel)
      .mul(light)
      .add(gleam.mul(mix(float(1), float(0.25), bezel)))
      .add(COL.line.mul(engraved).mul(light.mul(1.5).add(0.26)))
      .add(COL.lit.mul(engraved).mul(gleam).mul(2.2))
      .add(COL.glow.mul(hl.spill).mul(engraved.mul(0.5).add(0.05)).mul(u.calm.mul(0.4).add(0.8)))
      .add(COL.glow.mul(max(hl.line, hub)).mul(u.calm.mul(0.5).add(0.9)))
      .add(COL.lineHi.mul(restRing).mul(0.8));
    const floorM = new THREE.Mesh(new THREE.CircleGeometry(R + 0.5, 128), m);
    floorM.rotation.x = -PI / 2;
    scene.add(floorM);
  }
  // the hours, and two hands: bars of gold with a ridge along the middle, as good watches have them
  const hands = {};
  {
    const goldOf = (tint, lift) => {
      const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
      const p = positionWorld;
      const hl = handLine(p);
      // (brushed lengthwise, out from the middle of the dial: each hair leans its own way, so the light runs in streaks)
      const outward = length(p.xz), round = atan(p.x, p.z.negate());
      const fine = smoothstep(0.9, 0.15, fwidth(round.mul(outward).mul(26)));
      const hairs = n2(vec2(round.mul(outward).mul(26), outward.mul(0.8))).sub(0.5).mul(fine);
      const T = normalize(vec3(p.x, 0, p.z));
      const n = normalize(normalWorld.add(cross(T, vec3(0, 1, 0)).mul(hairs.mul(0.22))));
      const light = lightAt(p, n);
      // metal has next to no colour of its own but what it mirrors: the mouth of the shaft, spread along the brushing
      const Hf = normalize(normalize(cameraPosition.sub(p)).add(vec3(0, 1, 0)));
      const th = dot(T, Hf);
      const streak = pow(max(float(1).sub(th.mul(th)), 0), 9).mul(pow(max(dot(n, Hf), 0), 5)).mul(hairs.mul(0.7).add(1));
      // and the watchmaker leaves a polished line along the ridge and round the foot
      const e = attribute('edge', 'float');
      const w = fwidth(e).max(0.001);
      const rim = float(1).sub(smoothstep(0.045, w.mul(1.5).add(0.045), e)).mul(float(0.1).div(w).min(1));
      const ridge = smoothstep(float(0.965).sub(w.mul(1.5)), 0.965, e).mul(float(0.1).div(w).min(1));
      m.colorNode = tint.mul(light.mul(0.3).add(lift)).mul(hairs.mul(0.55).add(1))
        .add(COL.lineHi.mul(polished(p, n, 0.62, 1.05)))
        .add(COL.lit.mul(streak).mul(light).mul(0.85))
        .add(COL.lit.mul(rim.mul(0.55).add(ridge.mul(0.7))).mul(light.mul(0.75).add(0.05)))
        .add(COL.glow.mul(max(hl.line, hl.spill.mul(0.22))));
      return m;
    };
    const tri = [], nor = [];
    const va = new THREE.Vector3(), vb = new THREE.Vector3(), vn = new THREE.Vector3();
    const face3 = (out, A, B, D) => {
      vn.crossVectors(va.subVectors(B, A), vb.subVectors(D, A)).normalize();
      if (vn.y < 0) ([B, D] = [D, B]), vn.negate();
      for (const v of [A, B, D]) out.tri.push(v.x, v.y, v.z), out.nor.push(vn.x, vn.y, vn.z), out.edge.push(v.top ? 1 : 0); // (1 on the ridge, 0 round the foot)
    };
    /** A bar from A to B on the dial, w wide, its ridge g high. */
    const bar = (out, A, B, w, g) => {
      const t = B.clone().sub(A).normalize();
      const sd = new THREE.Vector3(-t.z, 0, t.x).multiplyScalar(w / 2);
      const up = new THREE.Vector3(0, g, 0), lo = new THREE.Vector3(0, 0.02, 0);
      const [a1, a2, b1, b2] = [A.clone().sub(sd).add(lo), A.clone().add(sd).add(lo), B.clone().sub(sd).add(lo), B.clone().add(sd).add(lo)];
      // (the ridge stops short of each end, so that the ends slope too)
      const e = Math.min(w * 0.42, A.distanceTo(B) * 0.4);
      const ra = A.clone().addScaledVector(t, e).add(up), rb = B.clone().addScaledVector(t, -e).add(up);
      ra.top = rb.top = true;
      face3(out, a1, ra, b1), face3(out, b1, ra, rb), face3(out, a2, b2, ra), face3(out, b2, rb, ra), face3(out, a1, a2, ra), face3(out, b1, rb, b2);
    };
    const meshOf = (out, mat) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(out.tri, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(out.nor, 3));
      g.setAttribute('edge', new THREE.Float32BufferAttribute(out.edge, 1));
      const me = new THREE.Mesh(g, mat);
      scene.add(me);
      return me;
    };
    const hours = { tri, nor, edge: [] };
    const HT = 9.4, MID = 38.5; // how tall an hour is, and how far out its middle lies
    const WIDE = { I: 0.34, V: 0.8, X: 0.8 };
    ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((word, k) => {
      const th = (k / 12) * 2 * PI;
      const out = new THREE.Vector3(Math.sin(th), 0, -Math.cos(th)), right = new THREE.Vector3(Math.cos(th), 0, Math.sin(th));
      const total = [...word].reduce((n, ch) => n + WIDE[ch] + 0.05, -0.05);
      let x0 = -total / 2;
      const P = (x, y) => out.clone().multiplyScalar(MID + (y - 0.5) * HT).addScaledVector(right, (x0 + x) * HT * 0.82);
      const thick = 1.12, thin = 0.42, foot = 0.3;
      const serif = (x, y, w) => bar(hours, P(x - w, y), P(x + w, y), foot, 0.1);
      for (const ch of word) {
        if (ch === 'I') bar(hours, P(0.17, 0), P(0.17, 1), thick, 0.26), serif(0.17, 0, 0.15), serif(0.17, 1, 0.15);
        if (ch === 'V') bar(hours, P(0.12, 1), P(0.42, 0), thick, 0.26), bar(hours, P(0.7, 1), P(0.42, 0), thin, 0.18), serif(0.12, 1, 0.14), serif(0.7, 1, 0.12);
        if (ch === 'X') bar(hours, P(0.12, 1), P(0.68, 0), thick, 0.26), bar(hours, P(0.68, 1), P(0.12, 0), thin, 0.18), serif(0.12, 1, 0.14), serif(0.68, 1, 0.12), serif(0.12, 0, 0.12), serif(0.68, 0, 0.14);
        x0 += WIDE[ch] + 0.05;
      }
    });
    meshOf(hours, goldOf(C('#C9A664'), 0.03));
    // (dauphine hands: widest near the middle, drawn out to a point)
    const steel = goldOf(C('#B79C68'), 0.022);
    for (const [name, len, w, g] of [['hour', 29, 2.5, 0.34], ['minute', 47.5, 1.9, 0.3]]) {
      const o = { tri: [], nor: [], edge: [] };
      const v = (x, y, z) => new THREE.Vector3(x, y, z);
      const tip = v(0, 0.06, -len), tail = v(0, 0.06, 5.5), l = v(-w / 2, 0.06, -2.5), r = v(w / 2, 0.06, -2.5), top = v(0, g, -2.5);
      tip.top = tail.top = top.top = true;
      face3(o, tip, l, top), face3(o, tip, top, r), face3(o, tail, top, l), face3(o, tail, r, top);
      hands[name] = meshOf(o, steel);
    }
    const cap = new THREE.Mesh(new THREE.SphereGeometry(1.35, 48, 16, 0, 2 * PI, 0, PI / 2), steel);
    cap.scale.y = 0.42;
    cap.geometry.setAttribute('edge', new THREE.Float32BufferAttribute(new Float32Array(cap.geometry.attributes.position.count).fill(0.5), 1));
    scene.add(cap);
  }

  /* ───────── the block ───────── */
  const block = new THREE.Group();
  block.position.set(0, BY, 0);
  block.rotation.y = BYAW;
  scene.add(block);
  u.blockInv.value.setFromMatrix4(new THREE.Matrix4().makeRotationY(-BYAW));
  const windows = []; // each: where its glow is kept
  const frames = []; // the bars of the frames about them, set in one mesh when the faces are in their places
  const inside = (moment, hatch = false) => {
    // inside a window: dark, with a warm light far in that wakes as its moment comes round
    const m = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide });
    // (how far in from the block's skin, by the block's own axes)
    const bl = u.blockInv.mul(positionWorld.sub(u.blockC));
    const depth = float(S / 2).sub(max(max(abs(bl.x), abs(bl.y)), abs(bl.z))).div(6).clamp(0, 1);
    const dt = u.tau.sub(moment).div(46);
    const wake = exp(dt.mul(dt).negate()).mul(0.92).add(0.08);
    // (the hatch the stair leads to: it is awake at the stair's own moment, and then it is the brightest thing here)
    const k = hatch ? u.aligned.mul(1.1).add(1.5) : 1.5;
    m.colorNode = C('#16241F').mul(lightAt(positionWorld, normalWorld).mul(0.5)).add(mix(COL.emberLit, COL.glow, depth).mul(hatch ? depth.mul(0.7).add(0.3) : depth.mul(depth)).mul(wake).mul(k));
    return m;
  };
  /** One face of the block: plates, with square windows cut in and a dark room behind each. */
  const face = (seed, holes, rustAmt, hatch = false) => {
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
      plated(positionLocal.xy, normalWorld, { w: 7.3, h: 7.3, rows: 3, seed, rust0: 0.46 - rustAmt * 0.22, rust1: 0.74 - rustAmt * 0.22, dark: C('#1D332E'), pale: C('#566D64'), rustA: C('#5A3424'), rustB: C('#A06A44'), worn: S / 2 }),
    );
    g.add(skin);
    holes.forEach(([cx, cy, w, h], i) => {
      const moment = hatch ? T_STAIR : ((seed * 37 + i * 101) % 97) / 97 * TMAX;
      const mat = inside(moment, hatch);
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
      // a frame about it, standing proud of the skin
      const F = 0.62;
      for (const [x, y, sw, sh] of [[cx, cy + h / 2 + F / 2, w + 2 * F, F], [cx, cy - h / 2 - F / 2, w + 2 * F, F], [cx - w / 2 - F / 2, cy, F, h], [cx + w / 2 + F / 2, cy, F, h]]) frames.push({ g, x, y, sw, sh });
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
    const bottom = face(90, [[loc.x, loc.z, 5.5, 5.5]], 0.25, true);
    // (a face looks along +z; turned to look down, its y runs along the block's z)
    bottom.rotation.x = PI / 2;
    bottom.position.y = -S / 2;
    block.add(bottom);
    // the frames
    block.updateMatrixWorld(true);
    const fm = new THREE.MeshBasicNodeMaterial();
    const h = hash(instanceIndex.add(40));
    const pg = positionGeometry;
    fm.colorNode = mix(mix(C('#3C2A20'), C('#8E6446'), n2(positionWorld.mul(0.8)).mul(0.7).add(h.mul(0.3))), C('#8FA097'), smoothstep(0.36, 0.5, abs(pg.z)).mul(0.5)).mul(n2(positionWorld.mul(5)).mul(0.3).add(0.85)).mul(lightAt(positionWorld, normalWorld));
    const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), fm, frames.length);
    const M = new THREE.Matrix4(), I = new THREE.Quaternion(), at = new THREE.Vector3(), size = new THREE.Vector3();
    frames.forEach((f, i) => bars.setMatrixAt(i, M.compose(at.set(f.x, f.y, 0.1), I, size.set(f.sw, f.sh, 0.75)).premultiply(f.g.matrixWorld)));
    bars.frustumCulled = false;
    scene.add(bars);
    // the light that falls out of the hatch at the stair's own moment: it says from the floor where the stair goes
    const lm = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    lm.fog = false;
    const down = uv().y.oneMinus();
    const V = normalize(cameraPosition.sub(positionWorld));
    // (thick in the middle and nothing at its sides, as a round fall of light is; streaked by what stands in its way)
    const facing = abs(dot(normalWorldGeometry, V));
    const streak = n2(vec3(uv().x.mul(2 * PI).sin().mul(2.6), uv().x.mul(2 * PI).cos().mul(2.6), u.tau.mul(0.03))).mul(0.9).add(0.35);
    const nearBy = smoothstep(1.5, 9, length(positionWorld.sub(cameraPosition)));
    lm.colorNode = COL.lit.mul(pow(facing, 3)).mul(streak).mul(exp(down.mul(-4.2))).mul(smoothstep(1, 0.5, down)).mul(nearBy).mul(u.aligned.mul(0.2).add(0.02));
    if (E.Q.full) leaveLayers(lm);
    const LONG = 20;
    const shaftL = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 5.2, LONG, 56, 1, true), lm);
    shaftL.position.set(topStep.x, BY - S / 2 - LONG / 2, topStep.z);
    shaftL.rotation.y = BYAW;
    shaftL.renderOrder = 5;
    scene.add(shaftL);
  }
  // each plate is finished as a watchmaker finishes the plates of a watch: broad brushed stripes, each turned a little
  // to the light, a polished edge, four blued screws, and a line of gold let into it round the edge. Rust has got at it.
  // The line is dull until the moment is near; the plates you have climbed keep it bright.
  const trod = new THREE.InstancedBufferAttribute(new Float32Array(STEPS), 1);
  trod.setUsage(THREE.DynamicDrawUsage);
  const stepMat = (() => {
    const m = new THREE.MeshBasicNodeMaterial();
    const h = hash(instanceIndex.add(77));
    const h2 = hash(instanceIndex.add(1300));
    // (positionGeometry: the plate's own unit box, before it is put in its place)
    const pg = positionGeometry;
    const P = pg.mul(vec3(STEP.w, STEP.t, STEP.d)); // metres on the plate
    const q = P.xz.add(vec2(h.mul(40), h2.mul(60)));
    const ex = float(STEP.w / 2).sub(abs(P.x)), ez = float(STEP.d / 2).sub(abs(P.z));
    const e = min(ex, ez);
    const top = smoothstep(0.44, 0.49, pg.y), flat = smoothstep(0.44, 0.49, abs(pg.y));
    const metal = mix(C('#2B3A35'), C('#7C8A80'), n2(q.mul(0.8)).mul(0.6).add(h.mul(0.35))).mul(n2(vec2(q.x.mul(1.3), q.y.mul(16))).mul(0.26).add(0.86));
    const rusty = mix(C('#4A2E20'), C('#9A6844'), n2(q.mul(2.1)).mul(0.7).add(h2.mul(0.3)));
    const rust = smoothstep(0.5, 0.74, n2(q.mul(0.75)).mul(0.62).add(n2(q.mul(2.7)).mul(0.28)).add(smoothstep(0.5, 0.05, e).mul(0.16)).add(h2.sub(0.5).mul(0.24)));
    const worn = smoothstep(0.1, 0.0, e.add(n2(q.mul(3.3)).sub(0.5).mul(0.1)));
    const boltD = length(vec2(ex.sub(0.42), ez.sub(0.42)));
    const bolt = smoothstep(0.092, 0.08, boltD).mul(flat), pit = smoothstep(0.13, 0.092, boltD).mul(flat).sub(bolt).max(0);
    const slot = smoothstep(0.018, 0.012, abs(ex.sub(0.42).mul(sin(h.mul(9))).add(ez.sub(0.42).mul(cos(h.mul(9)))))).mul(bolt);
    const groove = smoothstep(0.05, 0.02, abs(e.sub(0.2))).mul(flat);
    const tone = mix(mix(metal, rusty, rust.mul(0.85)), mix(C('#A9B6AB'), C('#2F6E86'), bolt), max(worn.mul(0.35), bolt)).mul(n2(q.mul(9)).mul(0.2).add(0.86)).mul(n2(q.mul(41)).mul(0.14).add(0.93)).mul(float(1).sub(max(max(pit.mul(0.65), slot.mul(0.8)), groove.mul(0.55))));
    const lineW = fwidth(e).mul(0.7).max(0.018);
    const inlay = smoothstep(lineW.mul(1.6), lineW.mul(0.8), abs(e.sub(0.2))).mul(flat);
    // when the moment is near, the rim of every plate takes a line of gold
    const aaE = fwidth(e).max(1e-4);
    const rimW = max(float(0.08), aaE.mul(1.2));
    const rim = smoothstep(rimW.add(aaE), rimW, e).mul(smoothstep(0.2, 0.45, pg.y));
    const done = attribute('trod', 'float');
    const p = positionWorld;
    const V = normalize(cameraPosition.sub(p));
    const sheen = pow(max(dot(reflect(V.negate(), normalize(normalWorld.add(vec3(h.sub(0.5).mul(0.05), 0, h2.sub(0.5).mul(0.05))))), u.sun), 0), 26).mul(sunAt(p)).mul(float(1).sub(rust.mul(0.8))).mul(0.5);
    let shine = SUNC.mul(sheen), edge = float(1), brushed = float(1);
    if (E.Q.full) {
      // the plate's own two ways in the world, and its stripes: each band is brushed to a slope of its own
      const dpx = dFdx(p), dpy = dFdy(p), dqx = dFdx(P.xz), dqy = dFdy(P.xz);
      const turn = sign(dqx.x.mul(dqy.y).sub(dqx.y.mul(dqy.x)));
      const T = normalize(dpx.mul(dqy.y).sub(dpy.mul(dqx.y)).mul(turn).add(vec3(1e-7, 0, 0)));
      const B = normalize(dpy.mul(dqx.x).sub(dpx.mul(dqy.x)).mul(turn).add(vec3(0, 0, 1e-7)));
      const cs = Math.cos(0.6), sn = Math.sin(0.6);
      const over = P.x.mul(cs).add(P.z.mul(sn)), along = P.z.mul(cs).sub(P.x.mul(sn));
      const band = over.div(0.37).add(h.mul(7));
      const seenAs = smoothstep(0.75, 0.2, fwidth(band)); // (too far to tell the bands apart: they are one sheen)
      const grain = n2(vec2(along.mul(1.6), over.mul(64))).sub(0.5).mul(0.22).mul(smoothstep(0.9, 0.2, fwidth(over.mul(64))));
      const slope = fract(band).sub(0.5).mul(0.66).mul(seenAs).add(grain).mul(flat).mul(float(1).sub(rust));
      const nb = normalize(normalWorld.add(T.mul(cs).add(B.mul(sn)).mul(slope)));
      // (each band is paler toward one side, and which side it is changes as you go past)
      const side = dot(V, T.mul(cs).add(B.mul(sn))).clamp(-1, 1);
      brushed = float(1).add(fract(band).sub(0.5).mul(side.mul(1.5).add(0.5)).mul(seenAs).add(grain.mul(1.5)).mul(flat).mul(float(1).sub(rust.mul(0.85))).mul(0.9));
      const F = pow(float(1).sub(max(dot(nb, V), 0)), 5).mul(0.6).add(0.4);
      const d = reflect(V.negate(), nb);
      const holds = float(1).sub(rust.mul(0.92)).mul(float(1).sub(max(pit, groove).mul(0.8))).mul(top.mul(0.7).add(0.3));
      shine = seen(p, vec3(d.x, max(d.y, 0.02), d.z)).mul(C('#C4CEC4')).mul(F).mul(holds).mul(0.85);
      // (the polished edge leans outward, and gives back the light of the mouth where it faces it)
      const out = mix(B.mul(sign(P.z)), T.mul(sign(P.x)), step(ex, ez));
      edge = smoothstep(-0.1, 0.95, reflect(V.negate(), normalize(normalWorld.add(out.mul(0.75).mul(top)))).y).mul(0.85).add(0.4);
    }
    m.colorNode = tone.mul(brushed).mul(lightAt(p, normalWorld).mul(1.25))
      .add(shine)
      .add(COL.lit.mul(inlay).mul(lightAt(p, normalWorld).mul(0.5).add(u.aligned.mul(0.32)).add(done.mul(0.6))))
      .add(COL.glow.mul(rim).mul(edge).mul(u.aligned.mul(done.mul(0.45).add(0.62)).add(0.05)));
    return m;
  })();
  const stepGeo = new THREE.BoxGeometry(1, 1, 1);
  stepGeo.setAttribute('trod', trod);
  const steps = new THREE.InstancedMesh(stepGeo, stepMat, STEPS);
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
    const gold = pow(max(dot(dir, u.sun), 0), 60);
    const skyC = mix(mix(C('#75837F'), C('#F0E4CA'), cloud), C('#FFD798'), gold.mul(0.55).add(toSun.mul(0.12))).mul(float(1.0).add(toSun.mul(0.45)).add(gold.mul(0.7)));
    scene.backgroundNode = skyC.add(litAir(cameraPosition, dir, float(HS).sub(cameraPosition.y).div(up)).mul(0.55));
    // the air: thin, deep teal below, paler toward the mouth, warm toward the sun. It gives the place its size.
    const fdir = d;
    const upness = smoothstep(-0.1, 0.9, fdir.y);
    const glow = pow(max(dot(fdir, u.sun), 0), 5);
    const fcol = mix(C('#132623'), C('#6B827A'), upness.mul(upness)).add(SUNC.mul(glow).mul(0.6));
    scene.fogNode = vec4(
      mix(output.rgb, fcol, float(1).sub(exp(positionView.z.mul(0.0031)))).add(litAir(cameraPosition, d, length(positionWorld.sub(cameraPosition)))),
      output.a,
    );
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
    soft: 0.25,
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
  const s = { t: 0, tau: 0.3 * TMAX, calm: 0, stage: 0, tStage: 0, lastSec: -1, wasCalm: false, climbed: false, done: false, top: false, jolt: 0, on: -1 };
  const TXB = TX.block;
  const setTime = (tau) => {
    s.tau = Math.max(0, Math.min(TMAX, tau));
    u.tau.value = s.tau;
    u.hand.value = (s.tau / 60) % 1;
    // the sun goes once round the shaft over the whole of the place's time, high enough to come down the far wall
    const a = 0.6 + (s.tau / TMAX) * 2 * PI * 0.5;
    u.sun.value.set(Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3).normalize();
    u.slant.value.set(u.sun.value.x / u.sun.value.y, u.sun.value.z / u.sun.value.y);
    const h = u.hand.value * 2 * PI;
    u.handWay.value.set(Math.sin(h), 0, -Math.cos(h));
    // (four minutes past ten when the place's time begins: the stair stands at ten to ten past, as watches in shop windows do)
    const minutes = 4 + s.tau / 60;
    hands.minute.rotation.y = -(minutes / 60) * 2 * PI;
    hands.hour.rotation.y = -((10 + minutes / 60) / 12) * 2 * PI;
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
    s, u, stair, topStep, T_STAIR, TMAX,
    steps: 'stone',

    enter() {
      s.t = 0;
      s.stage = s.done ? 9 : 0;
      s.top = false;
      s.calm = 0;
      s.trod = -1;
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

      // the plates you have climbed keep their gold, as long as the stair stands
      const stands = u.aligned.value > 0.4, was2 = s.trod;
      s.trod = stands ? Math.max(s.trod, s.on) : -1;
      if (stands && s.trod > was2 && dt > 0) E.sfx?.tread?.(s.trod / STEPS);
      let moved = false;
      for (let k = 0; k < STEPS; k++) {
        const v = trod.array[k], to = k <= s.trod ? 1 : 0;
        if (Math.abs(to - v) > 0.002) (trod.array[k] = v + (to - v) * (1 - Math.exp(-dt * 5))), (moved = true);
      }
      if (moved) trod.needsUpdate = true;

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
      // (short of the fallen plates about the foot of the wall)
      if (far > R - 5.9) {
        p.x *= (R - 5.9) / far;
        p.z *= (R - 5.9) / far;
      }
    },
    // the floor, or the top of a plate under your feet that is level enough and not too high to step onto
    ground(x, z, y) {
      let g = 0;
      s.on = -1;
      for (let k = 0; k < STEPS; k++) {
        const st = stair[k];
        if (st.level === 0 || st.tilt > 0.12) continue;
        const top = st.pos.y + STEP.t / 2;
        if (top > y + 0.95 || top < g) continue;
        local.set(x - st.pos.x, 0, z - st.pos.z).applyAxisAngle(tmp.set(0, 1, 0), -st.yaw);
        if (Math.abs(local.x) < STEP.w / 2 + 0.25 && Math.abs(local.z) < STEP.d / 2 + 0.25) (g = top), (s.on = k);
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
