/*
 * The hero: one figure seen from behind. Loads a GLB with a skeleton and clips named Idle, Walk, Run and Act, moves
 * relative to the camera, turns smoothly toward where it is going, and stays on the place's walkable floor (nav.js).
 *
 * The clips are blended by ground speed: Idle -> Walk between 0 and WALK m/s, Walk -> Run between WALK and RUN m/s,
 * each weight eased (a crossfade of about a fifth of a second). Walk and Run share one step phase, so blending them
 * never crosses the legs, and that phase advances by the ground actually covered divided by the clip's stride, so the
 * planted foot does not slide much. A clip's stride comes from the GLB: the armature's extras walkSpeed and runSpeed
 * (m/s at rate 1; blender/standin_hero.py works them out) times the clip's length.
 *
 * Captured moves (moves.js: Mixamo's idle, walk and run) take the place of the file's own Idle, Walk and Run when the
 * engine hands them in: they are fitted to this figure's bones as he stands in his file, and bring their own ground
 * speeds and the place in each cycle where the left foot leads, so the two gaits still share one step. Act stays the
 * file's own. The file's clips are kept in `own` (?moves=own plays them, for comparing).
 */
import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { fitMoves } from './moves.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const SPEED = { walk: 1.15, run: 3.0 }; // m/s on the ground (a child: quick little steps)

export async function makeHero(url, opts = {}) {
  const gltf = await new GLTFLoader().loadAsync(url);
  const root = new THREE.Group();
  root.name = 'hero';
  const model = gltf.scene;
  root.add(model);
  let rig = null;
  model.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false; // (a skinned mesh's bounds do not follow its pose)
    }
    if (o.userData?.walkSpeed) rig = o;
  });
  // his height: from his model's bounds as he stands in the file, the skin followed to its bones (the camera aims by
  // it, engine.js, so a small child and a grown figure are both framed rightly)
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(model, true);
  const tall = box.max.y - box.min.y;
  const height = Number.isFinite(tall) && tall > 0.2 ? tall : 1.1;
  const clips = Object.fromEntries(gltf.animations.map((c) => [c.name, c]));
  for (const n of ['Idle', 'Walk', 'Run', 'Act']) if (!clips[n]) throw new Error(`hero GLB has no clip named ${n}`);
  // captured moves, fitted to him as he rests here (before any clip has posed him)
  const own = { ...clips };
  let moved = null;
  if (opts.moves) {
    try {
      moved = fitMoves(model, opts.moves);
    } catch (e) {
      console.error('moves: could not be fitted to this figure; he keeps his own', e);
    }
  }
  if (moved) Object.assign(clips, moved.clips);
  const mixer = new THREE.AnimationMixer(model);
  const A = {};
  for (const n of ['Idle', 'Walk', 'Run', 'Act']) {
    const a = mixer.clipAction(clips[n]);
    a.enabled = true;
    a.setEffectiveWeight(0);
    if (n === 'Act') {
      a.setLoop(THREE.LoopOnce, 1);
      a.clampWhenFinished = true;
    } else a.play();
  }
  for (const n of ['Idle', 'Walk', 'Run', 'Act']) A[n] = mixer.existingAction(clips[n]);
  A.Idle.setEffectiveWeight(1);
  // the clips' own ground speeds, and their strides (metres a cycle)
  const nat = {
    walk: (moved?.clips.Walk && moved.speed.walk) || rig?.userData.walkSpeed || 0.8,
    run: (moved?.clips.Run && moved.speed.run) || rig?.userData.runSpeed || 2.5,
  };
  // where in each cycle the left foot leads (0 for the file's own clips, which were keyed to start there)
  const lead = { walk: (moved?.clips.Walk && moved.phase.walk) || 0, run: (moved?.clips.Run && moved.phase.run) || 0 };
  // (measured in the yard on the round-8 prince, 2026-12-09: the speed of his planted foot and toe over the ground,
  // which should be nil; these factors on the stride bring it under 0.01 m/s in the walk and about 0.02 in the run)
  const FIT = { walk: moved?.clips.Walk ? 1.02 : 1, run: moved?.clips.Run ? 0.98 : 1 };
  const stride = { walk: nat.walk * clips.Walk.duration * FIT.walk, run: nat.run * clips.Run.duration * FIT.run };

  const h = {
    root,
    model,
    height, // metres, feet to crown
    mixer,
    actions: A,
    clips,
    own, // the file's own clips, whatever plays
    moves: moved?.report ?? null, // what moves.js fitted and measured, or null when he plays his own
    nat,
    stride,
    lead,
    pos: root.position,
    vel: new THREE.Vector3(), // horizontal, m/s (as wanted, eased)
    facing: 0, // radians; forward is (sin, cos)
    speed: 0, // m/s really covered over the floor (smoothed)
    phase: 0, // 0..1 through one Walk/Run cycle
    w: { Idle: 1, Walk: 0, Run: 0, Act: 0 },
    acting: 0, // seconds of Act left
    at: null, // where on the floor: { tri, x, y, z }
    clip: 'Idle',
    lastMoveDist: 0,
    lean: { x: 0, z: 0 }, // radians: forward and into a turn
  };

  /** Puts the hero on the floor at (x, z), facing `facing`. */
  h.place = (nav, x, z, facing = h.facing, yHint = 0) => {
    h.at = nav.nearest(x, z, yHint);
    h.navOf = nav;
    h.pos.set(h.at.x, h.at.y, h.at.z);
    h.vel.set(0, 0, 0);
    h.speed = 0;
    h.facing = facing;
    root.rotation.y = facing;
  };

  /** Plays Act once; the hero stops for it. */
  h.act = () => {
    A.Act.reset();
    A.Act.play();
    h.acting = clips.Act.duration;
  };

  const want = new THREE.Vector3();
  /** move: from input (camera-relative); camYaw: the camera's yaw (camera.js); nav: the floor. */
  h.update = (dt, move, camYaw, nav) => {
    // where the hands ask to go, in the world: forward is away from the camera
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
    const rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    const busy = h.acting > 0;
    const top = move.k * (move.mode === 'walk' ? SPEED.walk : SPEED.run);
    want.set((rx * move.x + fx * move.y) * top, 0, (rz * move.x + fz * move.y) * top);
    if (busy) want.set(0, 0, 0);
    const k = 1 - Math.exp(-dt * (want.lengthSq() > h.vel.lengthSq() ? 9 : 12));
    h.vel.lerp(want, k);
    if (h.vel.lengthSq() < 1e-6 && !want.lengthSq()) h.vel.set(0, 0, 0);

    // (a floor swapped under him (a moment's own floor, the coils' disc, and back): his spot is an index into the old
    // floor's triangles, so it is found again on the new one before he walks; places B's random walks broke in nav.move)
    if (h.at && nav && h.navOf !== nav) {
      const n = nav.nearest(h.pos.x, h.pos.z, h.pos.y);
      if (n) h.at = n;
      h.navOf = nav;
    }
    // walk the floor
    let went = 0;
    if (h.at && dt > 0 && (h.vel.x || h.vel.z)) {
      const dx = h.vel.x * dt, dz = h.vel.z * dt;
      // (h.inFrame, set by the engine while a painting's window holds the view: he stays inside what the painting
      // shows. A step that would take him out of it is tried along each way alone, so he slides along the frame's
      // edge, else not taken. Outside already (a spawn), he may walk freely, so he can come back in.)
      const keep = h.inFrame;
      if (!keep) went = nav.move(h.at, dx, dz);
      else {
        const from = { ...h.at };
        const wasIn = keep(from.x, from.y, from.z);
        went = 0;
        for (const [ax, az] of [[dx, dz], [dx, 0], [0, dz]]) {
          Object.assign(h.at, from);
          const w = nav.move(h.at, ax, az);
          if (!wasIn || keep(h.at.x, h.at.y, h.at.z)) { went = w; break; }
          Object.assign(h.at, from);
        }
      }
    }
    if (h.at) h.pos.set(h.at.x, h.at.y, h.at.z);
    h.lastMoveDist = went;
    const real = dt > 0 ? went / dt : 0;
    h.speed += (real - h.speed) * (1 - Math.exp(-dt * 14));

    // turn toward where the hands point (so pressing into a wall still faces it)
    const f0 = h.facing;
    if ((move.x || move.y) && !busy && want.lengthSq() > 0) {
      const aim = Math.atan2(want.x, want.z);
      h.facing = wrap(h.facing + wrap(aim - h.facing) * (1 - Math.exp(-dt * 11)));
    }
    root.rotation.y = h.facing;
    // his body leans: forward as he speeds up and runs, back a touch as he stops, and into a turn as a running child
    // does
    if (dt > 0 && !h.noLean) {
      const acc = (h.speed - (h._s0 ?? h.speed)) / dt;
      h._s0 = h.speed;
      const turn = wrap(h.facing - f0) / dt;
      const pitch = Math.max(-0.07, Math.min(0.16, 0.045 * (h.speed / SPEED.run) + 0.012 * acc));
      const roll = Math.max(-0.14, Math.min(0.14, -0.035 * turn * Math.min(1, h.speed / SPEED.run) * 1.6));
      const kl = 1 - Math.exp(-dt * 8);
      h.lean.x += (pitch - h.lean.x) * kl;
      h.lean.z += (roll - h.lean.z) * kl;
      // (on his root, which stands where his feet meet the floor, turned first by his facing: the lean pivots at the
      // feet in his own frame and a planted foot stays put)
      root.rotation.order = 'YXZ';
      root.rotation.x = h.lean.x;
      root.rotation.z = h.lean.z;
    }

    // the clips
    if (h.acting > 0) h.acting = Math.max(0, h.acting - dt);
    const s = h.speed;
    const tRun = smooth(SPEED.walk, SPEED.run * 0.85, s);
    const tMove = smooth(0.06, 0.5, s);
    const tAct = h.acting > 0.12 ? 1 : 0;
    const target = { Idle: 1 - tMove, Walk: tMove * (1 - tRun), Run: tMove * tRun, Act: tAct };
    const kw = 1 - Math.exp(-dt / 0.07); // (about 0.2 s to cross over)
    for (const n in h.w) h.w[n] += (target[n] - h.w[n]) * kw;
    // a story pose (h.play) over everything, and his carrying (h.carry) in place of his idle and walk
    const P = h.posing;
    if (P) {
      P.w += ((P.out ? 0 : 1) - P.w) * (1 - Math.exp(-dt / P.fade));
      P.action.setEffectiveWeight(P.w);
      if (P.out && P.w < 0.01) {
        P.action.stop();
        h.posing = null;
      }
    }
    const pose = h.posing?.w ?? 0;
    h.carryK += ((h.carrying && C.Idle ? 1 : 0) - h.carryK) * (1 - Math.exp(-dt / 0.25));
    const ck = h.carryK;
    const loco = (1 - h.w.Act) * (1 - pose);
    A.Idle.setEffectiveWeight(h.w.Idle * loco * (1 - ck));
    A.Walk.setEffectiveWeight(h.w.Walk * loco * (1 - ck));
    if (C.Idle) C.Idle.setEffectiveWeight(h.w.Idle * loco * ck);
    if (C.Walk) C.Walk.setEffectiveWeight(h.w.Walk * loco * ck);
    A.Run.setEffectiveWeight(h.w.Run * loco);
    A.Act.setEffectiveWeight(h.w.Act * (1 - pose));
    // one step phase for both gaits: ground covered / stride (with a slow floor, so a creeping step still steps)
    const st = stride.walk + (stride.run - stride.walk) * tRun;
    if (s > 0.05) h.phase = (h.phase + Math.max(dt * 0.3 * tMove, (s * dt) / st)) % 1; // (the floor only for a creep)
    A.Walk.time = ((h.phase + lead.walk) % 1) * clips.Walk.duration;
    A.Run.time = ((h.phase + lead.run) % 1) * clips.Run.duration;
    A.Walk.timeScale = A.Run.timeScale = 0; // (driven by the phase above, not by the clock)
    if (C.Walk) (C.Walk.time = ((h.phase + lead.walk) % 1) * clips.CarryWalk.duration), (C.Walk.timeScale = 0); // (same footfalls as Walk)
    mixer.update(dt);
    const order = ['Act', 'Run', 'Walk', 'Idle'];
    h.clip = h.w.Act > 0.5 ? 'Act' : order.slice(1).reduce((a, b) => (h.w[b] * loco > h.w[a] * loco ? b : a));
  };
  /* the story's own clips in his file (the character session's: LookUp, Lift, Take, Drink, Don, Doff, Bow, BowHold,
     SleepTable, WakeTable, RiseTable, Wake, Rise, RaiseHand, HoldLetter, Kneel, ...): */
  const LOOPS = new Set(['CarryIdle', 'CarryWalk', 'BowHold', 'SleepTable', 'Sleep']);
  const C = {};
  if (own.CarryIdle && own.CarryWalk) {
    C.Idle = mixer.clipAction(own.CarryIdle);
    C.Walk = mixer.clipAction(own.CarryWalk);
    for (const a of [C.Idle, C.Walk]) (a.enabled = true), a.setEffectiveWeight(0), a.play();
  }
  h.carrying = false;
  h.carryK = 0;
  h.posing = null;
  h.has = (name) => !!own[name];
  /** Carries something in his arms (CarryIdle and CarryWalk in place of his idle and walk), when his file has them. */
  h.carry = (on = true) => void (h.carrying = !!on && !!C.Idle);
  /**
   * Plays one of his file's own clips over his moving: once and held on its last frame (the character session ends
   * each in a held pose), or looped for the loop clips. Resolves when a once clip has played (at once, false, when
   * his file has no such clip). `then`: a loop clip to go on into (Bow -> BowHold). h.unpose() lets him go again.
   */
  h.play = (name, { fade = 0.25, then = null, loop = LOOPS.has(name) } = {}) => {
    const clip = own[name];
    if (!clip) return Promise.resolve(false);
    if (h.posing && h.posing.action.getClip() !== clip) h.posing.action.fadeOut?.(fade), h.posing.action.stop();
    const action = mixer.clipAction(clip);
    action.reset();
    action.enabled = true;
    action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, loop ? Infinity : 1);
    action.clampWhenFinished = !loop;
    action.setEffectiveWeight(h.posing?.w ?? 0);
    action.play();
    h.posing = { name, action, w: h.posing?.w ?? 0, fade: fade / 3, out: false };
    if (loop) return Promise.resolve(true);
    return new Promise((res) => {
      const done = (e) => {
        if (e.action !== action) return;
        mixer.removeEventListener('finished', done);
        if (then && own[then]) h.play(then, { fade: 0.15 }).then(() => res(true));
        else res(true);
      };
      mixer.addEventListener('finished', done);
    });
  };
  /** Lets go of a story pose: he fades back into his own moving. */
  h.unpose = (fade = 0.3) => {
    if (h.posing) (h.posing.out = true), (h.posing.fade = fade / 3);
  };
  return h;
}
