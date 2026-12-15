/*
 * Moves: captured movement (Mixamo's), fitted to whatever figure the engine loads.
 *
 * web/assets/moves/<move>.glb holds Mixamo's own skeleton and one clip, nothing else (web/tools/moves.py makes them from
 * the downloads in blender/moves/in/). fitMoves() turns each into a clip for our figure at the moment he loads, by bone
 * name, so a new build of the figure keeps its moves and no file of the character pipeline is touched. A figure whose
 * bones carry Mixamo's names (the prince) is matched as it is; the grey mannequin is matched through a short table.
 *
 * How a move is fitted. Our figure does not stand as Mixamo's does (his arms hang, Mixamo's are out in a T) and his
 * bones are not turned the same way inside, so nothing is copied bone to bone. Instead, for every bone and every
 * frame, take how far Mixamo's bone has turned IN THE WORLD since its T-pose, and give our bone that same turn from
 * its own matching pose:
 *
 *     ours(t) = turn(t) x fit x rest          turn(t) = theirs(t) x theirs(T-pose)^-1
 *
 * "fit" is what makes the poses match before any turning: for the limbs (thigh, shin, upper arm, forearm) it swings
 * our bone until it points where Mixamo's points in the T-pose; hands and fingers go with their forearm; the trunk,
 * the head and the feet are left as they were modelled (upright, and flat on the ground, in both). World turns are
 * then written back as each bone's turn inside its parent, which is what a clip holds.
 *
 * The hips' travel is scaled by the height of the hip joints (short legs take short bounces). Then the whole clip is
 * set down so that the lowest point of his soles over the cycle rests on the ground, his own ground speed is read from
 * the planted foot (the engine steps him by it, hero.js), and the place in the cycle where the left foot is furthest
 * forward is found, so a walk and a run can share one step.
 */
import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const FPS = 30;
const V = THREE.Vector3;
const Q = THREE.Quaternion;

/** The moves the engine asks for, by file. */
export const MOVE_FILES = ['idle', 'walk', 'run'];

// the mannequin's bones -> Mixamo's (its one spine bone carries the whole chest)
const STANDIN = {
  hips: 'Hips', spine: 'Spine2', neck: 'Neck', head: 'Head',
  upperarmL: 'LeftArm', forearmL: 'LeftForeArm', handL: 'LeftHand',
  upperarmR: 'RightArm', forearmR: 'RightForeArm', handR: 'RightHand',
  thighL: 'LeftUpLeg', shinL: 'LeftLeg', footL: 'LeftFoot',
  thighR: 'RightUpLeg', shinR: 'RightLeg', footR: 'RightFoot',
};
const mixamo = (name) => name.replace(/^mixamorig\d*:?/i, ''); // 'mixamorig10:LeftArm', 'mixamorigLeftArm' -> 'LeftArm'
const srcName = (name) => STANDIN[name.replace(/[.\s:]/g, '')] ?? mixamo(name);

// limbs: swung to point where Mixamo's point in the T-pose (bone -> the child that gives its direction)
const AIM = {
  LeftUpLeg: 'LeftLeg', LeftLeg: 'LeftFoot', RightUpLeg: 'RightLeg', RightLeg: 'RightFoot',
  LeftArm: 'LeftForeArm', LeftForeArm: 'LeftHand', RightArm: 'RightForeArm', RightForeArm: 'RightHand',
};
// left as modelled: the trunk and head stand upright in both, the feet stand flat in both
const KEEP = new Set(['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'LeftShoulder', 'RightShoulder', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase']);
const FEET = { LeftFoot: 'L', LeftToeBase: 'L', RightFoot: 'R', RightToeBase: 'R' };

/** Reads one move file into frames of world turns (Mixamo's skeleton, sampled 30 times a second). */
function readMove(scene, clip) {
  scene.updateMatrixWorld(true);
  const bones = new Map();
  scene.traverse((o) => {
    const k = mixamo(o.name);
    if (k !== o.name && !bones.has(k)) bones.set(k, o);
  });
  if (!bones.has('Hips')) throw new Error(`move ${clip.name}: no Mixamo skeleton in the file`);
  const keys = [...bones.keys()];
  const p = new V(), q = new Q(), s = new V();
  const ref = new Map(); // the T-pose the file rests in
  for (const [k, o] of bones) {
    o.matrixWorld.decompose(p, q, s);
    ref.set(k, { p: p.clone(), q: q.clone() });
  }
  // a Mixamo loop ends on its first frame again, so one cycle is every key but the last
  const n = Math.max(1, Math.round(clip.duration * FPS));
  const quat = new Float32Array(n * keys.length * 4);
  const hips = new Float32Array(n * 3);
  const mixer = new THREE.AnimationMixer(scene);
  mixer.clipAction(clip).play();
  for (let i = 0; i < n; i++) {
    mixer.setTime(i / FPS);
    scene.updateMatrixWorld(true);
    keys.forEach((k, j) => {
      bones.get(k).matrixWorld.decompose(p, q, s);
      q.toArray(quat, (i * keys.length + j) * 4);
      if (k === 'Hips') p.toArray(hips, i * 3);
    });
  }
  mixer.stopAllAction();
  mixer.uncacheRoot(scene);
  let about = null;
  scene.traverse((o) => {
    if (o.userData?.source) about = o.userData.source;
  });
  return { name: clip.name, n, seconds: n / FPS, keys, index: new Map(keys.map((k, j) => [k, j])), ref, quat, hips, about };
}

/** Loads the move files. A file that will not load is left out with a warning; the figure keeps his own clip for it. */
export async function loadMoves(dir = 'assets/moves/', files = MOVE_FILES) {
  const loader = new GLTFLoader();
  const out = {};
  await Promise.all(
    files.map(async (f) => {
      try {
        const g = await loader.loadAsync(`${dir}${f}.glb`);
        if (!g.animations[0]) throw new Error('no clip in it');
        const m = readMove(g.scene, g.animations[0]);
        out[m.name] = m;
      } catch (e) {
        console.warn(`moves: ${f}.glb was not used; the figure keeps his own`, e?.message ?? e);
      }
    }),
  );
  return out;
}

/**
 * The points of the figure's feet that can touch the ground: every vertex that goes mostly with a foot or toe bone
 * (thinned to a few hundred a side), each kept in its bone's own frame so it can be followed through a move.
 * Returns { points: [{ side, e (the bone's entry), at }], ground (the lowest of them as he stands in his file) }.
 */
function soles(model, toModel, of) {
  const pts = { L: [], R: [] };
  const v = new V(), m = new THREE.Matrix4();
  model.traverse((o) => {
    if (!o.isSkinnedMesh || !o.geometry?.attributes?.skinIndex) return;
    const { position, skinIndex, skinWeight } = o.geometry.attributes;
    m.multiplyMatrices(toModel, o.matrixWorld);
    for (let i = 0; i < position.count; i++) {
      let best = 0, bw = -1;
      for (let c = 0; c < 4; c++) {
        const w = skinWeight.getComponent(i, c);
        if (w > bw) {
          bw = w;
          best = skinIndex.getComponent(i, c);
        }
      }
      const e = of.get(o.skeleton.bones[best]);
      const side = e && FEET[e.src];
      if (!side) continue;
      v.fromBufferAttribute(position, i).applyMatrix4(m);
      pts[side].push({ e, p: v.clone() });
    }
  });
  const out = [];
  let ground = Infinity;
  for (const side of ['L', 'R']) {
    const all = pts[side];
    if (!all.length) continue;
    for (const a of all) ground = Math.min(ground, a.p.y);
    const every = Math.ceil(all.length / 300);
    const keep = new Set(all.filter((_, i) => i % every === 0));
    // and the ends of the foot, whatever the thinning dropped
    for (const pick of [(a, b) => b.p.y < a.p.y, (a, b) => b.p.z < a.p.z, (a, b) => b.p.z > a.p.z, (a, b) => b.p.x < a.p.x, (a, b) => b.p.x > a.p.x]) {
      keep.add(all.reduce((a, b) => (pick(a, b) ? b : a)));
    }
    for (const a of keep) out.push({ side, e: a.e, at: a.p.clone().sub(a.e.p).applyQuaternion(a.e.q.clone().invert()) });
  }
  return { points: out, ground: Number.isFinite(ground) ? ground : 0 };
}

/**
 * Fits the moves to a figure. model: his loaded scene (as he rests in his file, before any clip plays).
 * Returns { clips: { Idle, Walk, Run }, speed: { walk, run } (m/s at rate 1), phase: { walk, run } (where in the cycle
 * the left foot is furthest forward, 0..1), report } or null when he has no bones the moves know.
 */
/** How much of a walk's or a run's arm swing comes through (character session, 2026-12-09: about 50 to 60%). */
const ARM_DAMP = { LeftArm: 0.55, RightArm: 0.55, LeftForeArm: 0.6, RightForeArm: 0.6 };

export function fitMoves(model, moves) {
  if (!moves || !Object.keys(moves).length) return null;
  model.updateMatrixWorld(true);
  const toModel = new THREE.Matrix4().copy(model.matrixWorld).invert();
  const m4 = new THREE.Matrix4(), s3 = new V();
  const restOf = (o) => {
    const p = new V(), q = new Q();
    m4.multiplyMatrices(toModel, o.matrixWorld).decompose(p, q, s3);
    return { p, q };
  };
  // his bones, parents first, as they rest (in the model's own space)
  const T = [], of = new Map();
  model.traverse((o) => {
    if (!o.isBone) return;
    const r = restOf(o);
    const upRest = o.parent && o.parent !== model.parent ? restOf(o.parent) : { p: new V(), q: new Q() };
    const e = { j: T.length, bone: o, src: srcName(o.name), p: r.p, q: r.q, up: of.get(o.parent) ?? null, upRest };
    const inv = upRest.q.clone().invert();
    e.off = e.p.clone().sub(upRest.p).applyQuaternion(inv); // where he sits in his parent
    e.loc = inv.clone().multiply(e.q); // and how he is turned in it
    of.set(o, e);
    T.push(e);
  });
  const hipsE = T.find((e) => e.src === 'Hips');
  if (!hipsE) return null;
  const sole = soles(model, toModel, of);
  const nb = T.length;
  const out = { clips: {}, speed: {}, phase: {}, report: { bones: nb, fitted: 0, ground: +sole.ground.toFixed(4), footPoints: sole.points.length, moves: {} } };
  const qs = new Q(), qw = new Q(), qu = new Q(), ql = new Q(), prev = new Q();
  const p = new V(), pu = new V();

  for (const move of Object.values(moves)) {
    const has = (e) => !!e.src && move.index.has(e.src);
    if (!has(hipsE)) continue;
    // the fitting turn of each bone, and what it makes of his rest
    for (const e of T) {
      e.A = null;
      if (!has(e)) continue;
      if (AIM[e.src]) {
        const kid = T.find((c) => c.up === e && c.src === AIM[e.src]);
        const a = move.ref.get(e.src), b = move.ref.get(AIM[e.src]);
        e.A = kid && b ? new Q().setFromUnitVectors(kid.p.clone().sub(e.p).normalize(), b.p.clone().sub(a.p).normalize()) : new Q();
      } else if (KEEP.has(e.src)) e.A = new Q();
      else e.A = e.up?.A ?? new Q();
      e.B = e.A.clone().multiply(e.q);
      e.refInv = move.ref.get(e.src).q.clone().invert();
      e.k = move.index.get(e.src);
    }
    out.report.fitted = T.filter((e) => e.A).length;
    // short legs, short bounces: the hips travel by the ratio of the hip joints' heights
    const legT = T.find((e) => e.src === 'LeftUpLeg' && e.A), legS = move.ref.get('LeftUpLeg');
    const refHips = move.ref.get('Hips').p;
    const k = legT && legS ? (legT.p.y - sole.ground) / legS.p.y : (hipsE.p.y - sole.ground) / refHips.y;

    const n = move.n, nk = move.keys.length;
    const QW = new Float32Array(n * nb * 4), PW = new Float32Array(n * nb * 3);
    for (let i = 0; i < n; i++) {
      for (const e of T) {
        if (e.A) qw.copy(qs.fromArray(move.quat, (i * nk + e.k) * 4)).multiply(e.refInv).multiply(e.B);
        else if (e.up) qw.fromArray(QW, (i * nb + e.up.j) * 4).multiply(e.loc);
        else qw.copy(e.q);
        qw.toArray(QW, (i * nb + e.j) * 4);
        if (e === hipsE) p.fromArray(move.hips, i * 3).sub(refHips).multiplyScalar(k).add(e.p);
        else if (e.up) p.copy(e.off).applyQuaternion(qu.fromArray(QW, (i * nb + e.up.j) * 4)).add(pu.fromArray(PW, (i * nb + e.up.j) * 3));
        else p.copy(e.p);
        p.toArray(PW, (i * nb + e.j) * 3);
      }
    }
    // set him down: the lowest his soles come over the cycle is the ground
    const lowOf = (i, side) => {
      let low = Infinity;
      for (const s of sole.points) {
        if (side && s.side !== side) continue;
        const y = p.copy(s.at).applyQuaternion(qu.fromArray(QW, (i * nb + s.e.j) * 4)).y + PW[(i * nb + s.e.j) * 3 + 1];
        if (y < low) low = y;
      }
      return low;
    };
    // A move that never leaves the ground (a walk, a stand) is set down frame by frame, so that a foot is always on
    // it: his feet are shorter than Mixamo's, and feet turned the same way would both hang in the air between steps.
    // A move with a flight in it (a run) is set down once, by its lowest frame.
    let drop = 0, planted = false;
    if (sole.points.length) {
      const low = new Float32Array(n), fix = new Float32Array(n);
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < n; i++) {
        low[i] = lowOf(i) - sole.ground;
        lo = Math.min(lo, low[i]);
        hi = Math.max(hi, low[i]);
      }
      planted = hi - lo < 0.045;
      if (planted) {
        const K = [1, 2, 3, 2, 1]; // (eased over five frames, so the hips do not jerk)
        for (let i = 0; i < n; i++) {
          let sum = 0;
          K.forEach((w, d) => (sum += w * low[(i + d - 2 + n) % n]));
          fix[i] = -sum / 9;
        }
        let worst = 0;
        for (let i = 0; i < n; i++) worst = Math.min(worst, low[i] + fix[i]);
        for (let i = 0; i < n; i++) fix[i] -= worst; // (never through the ground)
      } else fix.fill(-lo);
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < nb; j++) PW[(i * nb + j) * 3 + 1] += fix[i];
        drop += fix[i] / n;
      }
    }

    // the clip: every fitted bone's turn inside its parent, and the hips' place
    const times = new Float32Array(n + 1);
    for (let i = 0; i <= n; i++) times[i] = i / FPS;
    const tracks = [];
    for (const e of T) {
      if (!e.A) continue;
      const vals = new Float32Array((n + 1) * 4);
      for (let i = 0; i < n; i++) {
        if (e.up) qu.fromArray(QW, (i * nb + e.up.j) * 4);
        else qu.copy(e.upRest.q);
        ql.copy(qu).invert().multiply(qw.fromArray(QW, (i * nb + e.j) * 4)).normalize();
        if (i && ql.dot(prev) < 0) ql.set(-ql.x, -ql.y, -ql.z, -ql.w); // (the short way round between frames)
        prev.copy(ql);
        ql.toArray(vals, i * 4);
      }
      // the loop closes on its first frame, the short way round from the last
      ql.fromArray(vals, 0);
      if (ql.dot(prev) < 0) ql.set(-ql.x, -ql.y, -ql.z, -ql.w);
      ql.toArray(vals, n * 4);
      // in a walk or a run his arms swing a little over half as far as Mixamo's (with his wide sleeves the full swing
      // reads as a flail): each frame is drawn toward the arm's mean turn over the cycle
      if (ARM_DAMP[e.src] && /walk|run/i.test(move.name)) {
        const mean = new Q(0, 0, 0, 0), f = new Q();
        for (let i = 0; i < n; i++) {
          f.fromArray(vals, i * 4);
          const sg = i && f.dot(qs.fromArray(vals, 0)) < 0 ? -1 : 1;
          mean.set(mean.x + sg * f.x, mean.y + sg * f.y, mean.z + sg * f.z, mean.w + sg * f.w);
        }
        mean.normalize();
        for (let i = 0; i <= n; i++) mean.clone().slerp(f.fromArray(vals, i * 4), ARM_DAMP[e.src]).toArray(vals, i * 4);
      }
      tracks.push(new THREE.QuaternionKeyframeTrack(`${e.bone.name}.quaternion`, times, vals));
    }
    {
      const e = hipsE, vals = new Float32Array((n + 1) * 3);
      const inv = e.bone.parent ? m4.multiplyMatrices(toModel, e.bone.parent.matrixWorld).clone().invert() : new THREE.Matrix4();
      for (let i = 0; i <= n; i++) p.fromArray(PW, ((i % n) * nb + e.j) * 3).applyMatrix4(inv).toArray(vals, i * 3);
      tracks.push(new THREE.VectorKeyframeTrack(`${e.bone.name}.position`, times, vals));
    }
    const clip = new THREE.AnimationClip(move.name, n / FPS, tracks);
    out.clips[move.name] = clip;

    // what the fitted move does, measured: for the engine (speed, phase) and for the checks
    const at = (e, i, c) => PW[(((i % n) + n) % n) * nb * 3 + e.j * 3 + c];
    const feet = { L: T.find((e) => e.src === 'LeftFoot' && e.A), R: T.find((e) => e.src === 'RightFoot' && e.A) };
    const hands = [T.find((e) => e.src === 'LeftHand' && e.A), T.find((e) => e.src === 'RightHand' && e.A)].filter(Boolean);
    const rep = { frames: n, seconds: +(n / FPS).toFixed(4), from: move.about, hipScale: +k.toFixed(3), setDown: +drop.toFixed(4), planted };
    const range = (f) => {
      let lo = Infinity, hi = -Infinity;
      for (let i = 0; i < n; i++) {
        const x = f(i);
        lo = Math.min(lo, x);
        hi = Math.max(hi, x);
      }
      return hi - lo;
    };
    rep.bob = +range((i) => at(hipsE, i, 1)).toFixed(3); // how far the hips rise and fall
    rep.armSwing = +Math.max(0, ...hands.map((h) => range((i) => at(h, i, 2) - at(hipsE, i, 2)))).toFixed(3); // wrist, fore and aft
    if (feet.L && feet.R) {
      rep.step = +range((i) => at(feet.L, i, 2) - at(feet.R, i, 2)).toFixed(3); // ankles, fore and aft of each other
      rep.lift = +Math.max(range((i) => at(feet.L, i, 1)), range((i) => at(feet.R, i, 1))).toFixed(3); // how high a foot comes
      // where in the cycle the left foot is furthest forward (the first wave of ankle-before-ankle)
      let C = 0, S = 0;
      for (let i = 0; i < n; i++) {
        const f = at(feet.L, i, 2) - at(feet.R, i, 2), a = (2 * Math.PI * i) / n;
        C += f * Math.cos(a);
        S += f * Math.sin(a);
      }
      rep.phase = +((((Math.atan2(S, C) / (2 * Math.PI)) % 1) + 1) % 1).toFixed(4);
      // his ground speed: how fast the planted foot goes back under him
      if (sole.points.length) {
        const back = [];
        let float = 0;
        for (let i = 0; i < n; i++) {
          let any = false;
          for (const side of ['L', 'R']) {
            if (lowOf(i, side) > sole.ground + 0.03) continue;
            any = true;
            const v = (-(at(feet[side], i + 1, 2) - at(feet[side], i - 1, 2)) * FPS) / 2;
            if (v > 0) back.push(v);
          }
          if (!any) float++;
          rep.highest = Math.max(rep.highest ?? 0, lowOf(i) - sole.ground);
          // (millimetres above the ground, left then right, frame by frame: for the checks)
          if (n <= 64) (rep.soles ??= []).push(Math.round((lowOf(i, 'L') - sole.ground) * 1000), Math.round((lowOf(i, 'R') - sole.ground) * 1000));
        }
        back.sort((a, b) => a - b);
        rep.speed = back.length ? +back[back.length >> 1].toFixed(3) : 0;
        rep.inTheAir = +(float / n).toFixed(3); // the share of the cycle with neither foot down
        rep.highest = +rep.highest.toFixed(3); // the most his lower sole leaves the ground
      }
    }
    out.report.moves[move.name] = rep;
    const low = move.name.toLowerCase();
    if (rep.speed) out.speed[low] = rep.speed;
    if (rep.phase !== undefined) out.phase[low] = rep.phase;
  }
  return Object.keys(out.clips).length ? out : null;
}
