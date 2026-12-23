/*
 * The promise at the hall's end (scene `hallend`, chapter 1's last beat), built to its target painting
 * (briefs/promise-target.md, briefs/target-method.md): refs/moments/M1d-promise-1.jpeg. Play calls it in its beats:
 *
 *   import { promise } from '../scenes/promise.js';
 *   const P = promise(E, { scene: chapter.scene, marks: chapter.marks }); // in setup: lays nothing yet
 *   await P.wake();     // 1 he walks to the foot of the steps (where the target's boy stands); the cloud round the
 *                       //   slabs wakes, a little light at a time, until it is the target's (about 3 s)
 *   await P.lift();     // 2 on his "let go": the frame dissolves (0.8 s) into the target painting itself, a plate
 *                       //   (plate.js; refs/moments/M1d-promise-1.jpeg, served as promise/paint/target.jpg), held
 *                       //   about 5 s (or to a press) with one slow move (desk: a 4 % push in; phone: from the boy
 *                       //   to the robe and back, at full height); his robe comes off and he stands at the plate's
 *                       //   figure's place; back to the live frame (0.8 s); then the view closes in on him (0.45)
 *   await P.write();    // 3 the word to go shows on the steps ahead of him (1.5 s); then his hands are given back
 *   await P.release();  // 4 as the last line shows: the robe goes into the cloud, the light settles (1.5 s); the word
 *                       //   stays until leave()
 *   P.leave();          // takes away everything it laid (the mark too)
 *
 * Round 11 (the lead, after three tries at drawing the event in code were judged pasted): nothing 3D or code-drawn
 * stands in for the event at any beat; the plate is the event. plate.js 'auto': the gallery's boy-less plate
 * (promise/plates.py copies variant 1 to paint/target-plate.jpg) is drawn under him and he stays live; without it the
 * target is drawn whole over everything and he fades with the dissolve. Backlit: one E.look.backlit(0) at its start and
 * at leave. He is held from his stop to the end of write() (15 s at most), the tall slice on a phone until the plate.
 * Round 10's pieces (the painted robe, its glow, the marks) are left in promise/, unused.
 *
 * Each step may be skipped or called alone; `P.done` says how far it has gone ('', 'wake', 'lift', 'write',
 * 'release', 'left'). `P.state` is its debug state (for tests). The Brother is not shown at all.
 *
 * formLight(E, { at, size, kind, scene }) is still exported (promise/light.js): chapter 7's received uses it.
 */
import * as THREE from 'three/webgpu';
import { every, wait, smooth } from './kit.js';
import { makeSound } from './sound.js';
import { formLight } from './promise/light.js';
import { freeRobe, gild, preloadRobe } from './promise/robe.js';
import { makeWriting, preload as preloadThread } from './promise/thread.js';
import { targetLight, preloadTarget, targetInfo } from './promise/target.js';
import { plate } from './plate.js';
import { arrived } from '../ahead.js';

export { formLight };

const short = (n) => n.replace(/^mixamorig\d*:?/i, '');
// his feet: where the target's boy stands (round 11: the plate's figure; he is there when the live frame comes back)
const FOOT_PX = [719, 684];
// the view after the plate: this share of the painting's height, on him (the coordinator: about 0.45)
const CLOSE = 0.45;
// where the painted robe hangs, at both sizes (round 10, the lead): large between the two slabs (593..678 and
// 765..830, tops 146 and 159, feet about 360), about half a slab tall: its collar's middle and its height, painting px
const HANG = { px: 721, top: 166, tall: 132 };
// the steps' line (the word to go leans toward it)
const STEPS_X = 721;
// the tall slice: the painting's whole height, its middle on the steps' line (the slabs 593..830 and he at 720 inside
// the 377 px a 390 x 844 screen shows)
const SLICE = [721, 408];
// the wake: the light spreads in three breaths, each held a moment (about 3 s in all)
const WAKE = [[0.38, 0.65], [0.7, 0.65], [1, 0.85]];
const EASE = 1.5; // (every change: round 9, the lead, "no hard cuts")

const tallNow = (E) => {
  const c = E.canvas;
  return c ? c.clientWidth < c.clientHeight : innerWidth < innerHeight;
};

export function promise(E, o = {}) {
  const scene = o.scene || E.chapter.scene;
  const marks = o.marks || E.chapter.marks || {};
  const hero = E.hero;
  const M = { done: '', phase: 'set', beat: '', robe: 'worn', robeOff: false, robeBack: false, robe3d: false, written: 0, glow: 0, light: 0, frame: null, gold: false, walked: null, held: 0, t: 0, stopT: null, freeT: null, releaseT: null };
  const stops = [];
  const ride = (fn) => {
    const s = every(E, fn);
    stops.push(s);
    return s;
  };
  ride((dt) => (M.t += dt)); // (game time, for the moment's own clock)
  let S = null;
  const sound = () => (S ??= makeSound(E));
  let light = null;
  let robe = null; // (the painted robe in the air)
  let solid = null; // (robe.glb's copy, only while it is taken off him: never in the air)
  let pl = null; // (the plate: plate.js)
  // round 13: the room's own painting in its second state (Places A: hallend.jpg is the promise painting empty,
  // hallend-plate.jpg the same with the robe and the ray). The plate card dissolves it in, then the room's own
  // painting texture takes the plate's picture (the washes go on over it) and the card goes; the scene's cleanup puts
  // the first picture back, so a replay or a reload starts empty. Loaded as the moment starts.
  const ROOM_PLATE = 'assets/paintings/hallend-plate.jpg';
  // (look 2, the lead: a tall screen holds its crop on him and the stair, so places A's phone plate has the painted
  // robe moved by hand into the shaft over the stair (x 665..774, rows 159..304), inside that crop. Used on a tall
  // screen for the dissolve and the swap, only where it is there on the same grid (1456 x 816); else hallend-plate.jpg)
  const PHONE_PLATE = 'assets/paintings/hallend-plate-phone.jpg';
  const GRID = [1456, 816];
  let roomSwap = null; // { tex, orig } while the room shows the plate
  const load = async (src) => {
    const im = new Image();
    im.src = await arrived(src);
    return im.decode().then(() => im, () => null);
  };
  // ({ im, src }: the plate this screen uses)
  const roomPlateP = typeof Image === 'undefined' ? Promise.resolve({ im: null, src: ROOM_PLATE }) : (async () => {
    if (tallNow(E)) {
      const im = await load(PHONE_PLATE);
      if (im && im.naturalWidth === GRID[0] && im.naturalHeight === GRID[1]) return { im, src: PHONE_PLATE };
    }
    return { im: await load(ROOM_PLATE), src: ROOM_PLATE };
  })();
  const swapRoom = async () => {
    const tex = E.chapter?.shot?.tex;
    const { im } = await roomPlateP;
    if (!tex?.image || !im || left) return false;
    const [w, h] = E.chapter.shot.size || [0, 0];
    if ((im.naturalWidth && w && im.naturalWidth !== w) || (im.naturalHeight && h && im.naturalHeight !== h)) return false; // (not the same grid)
    roomSwap ??= { tex, orig: tex.image };
    tex.image = im;
    tex.needsUpdate = true;
    M.room = 'plate';
    return true;
  };
  const unswapRoom = () => {
    if (!roomSwap) return;
    roomSwap.tex.image = roomSwap.orig;
    roomSwap.tex.needsUpdate = true;
    roomSwap = null;
    M.room = 'empty';
  };
  let glowW = null; // (the soft wash round the robe)
  let writing = null;
  let mark = null;
  let left = false;
  let glow = 0;
  let glowOn = false;
  let wakeP = null;
  let swayStop = null;
  let started = false;
  preloadTarget();
  preloadThread();
  preloadRobe(E);
  gild(E).then((v) => (M.gold = v)).catch(() => {});

  // his size (judge round 1: he was about 3/4 of the painted boy): while the plate shows he is the boy's height in it,
  // eased in under the dissolve and back as the moment ends (as coils.js sizes him: his root's scale and hero.height;
  // his outline is not touched)
  const scale0 = hero.root ? hero.root.scale.x : 1;
  const height0 = hero.height || 1.34;
  let sizeK = 1;
  const setScale = (k) => {
    if (!hero.root) return;
    sizeK = k;
    hero.root.scale.setScalar(scale0 * k);
    hero.height = height0 * k;
    M.scale = +k.toFixed(3);
  };
  /* the size at which he stands the painted boy's height (boyH painting px) where he stands now */
  const sizeFor = (boyH) => {
    if (!sc?.on || !hero.root) return 1;
    const f = sc.toPixel(hero.pos.x, hero.pos.y, hero.pos.z);
    const h = sc.toPixel(hero.pos.x, hero.pos.y + height0, hero.pos.z);
    const px = f[1] - h[1];
    M.ownPx = +px.toFixed(1);
    return px > 4 && f[2] > 0.2 ? Math.min(2, Math.max(1, boyH / px)) : 1;
  };
  let sizeTo = 1;
  const grow = (to, sec) => {
    const k0 = sizeK;
    return tween(sec, (k) => setScale(k0 + (to - k0) * smooth(0, 1, k)));
  };

  const sc = E.shotCam;
  const fm = new THREE.Vector3(marks.forms?.x ?? 4.35, marks.forms?.y ?? 13.1, marks.forms?.z ?? -57.5);
  /* a pixel of the painting (px, py) as a world point d metres ahead of the eye, and metres per pixel there */
  const atDepth = (px, py, d) => {
    const k = d / sc.focal;
    return { p: sc.eye.clone().addScaledVector(sc.fwd, d).addScaledVector(sc.right, (px - sc.px) * k).addScaledVector(sc.up, (sc.py - py) * k), mPerPx: k };
  };
  const depthOf = (p) => p.clone().sub(sc.eye).dot(sc.fwd);
  const atPx = (px, py, ref = fm) => (sc?.on && sc.eye ? atDepth(px, py, depthOf(ref)) : null);
  /* the foot of the steps, where the target's boy stands, on the floor */
  const footAt = () => onFloor(FOOT_PX[0], FOOT_PX[1]);

  /* (look 2: "the prince jumps from mid-stair and small to the foot of the stair and larger at the change". The walk's
   * end was the ray to the boy's feet met with the plane at his height as he set out (the hall's floor, below the
   * stair's foot), so it lay farther on, up the stair; the plate's place was the same ray met at his height on the
   * stair, nearer: a jump. Now both are where that ray meets the walkable floor itself (nav.js), found along the ray) */
  const onFloor = (px, py) => {
    if (!sc?.on) return null;
    const nav = hero.navOf || E.chapter?.nav;
    const dir = atDepth(px, py, 1).p.sub(sc.eye).normalize();
    if (!nav?.locate) {
      if (dir.y >= 0) return null;
      return sc.eye.clone().addScaledVector(dir, (hero.pos.y - sc.eye.y) / dir.y);
    }
    // (how far above the floor the ray is at t metres along it; null where no floor lies under it)
    const over = (t) => {
      const q = sc.eye.clone().addScaledVector(dir, t);
      const at = nav.locate(q.x, q.z, q.y);
      return at ? q.y - at.y : null;
    };
    let t0 = 0.5, f0 = over(t0);
    for (let t = 0.75; t < 300; t += 0.25) {
      const f = over(t);
      if (f !== null && f0 !== null && f0 > 0 && f <= 0) {
        let a = t0, b = t;
        for (let i = 0; i < 24; i++) {
          const m = (a + b) / 2, fm = over(m);
          if (fm !== null && fm > 0) a = m;
          else b = m;
        }
        const p = sc.eye.clone().addScaledVector(dir, b);
        p.y = p.y - (over(b) ?? 0);
        return p;
      }
      (t0 = t), (f0 = f);
    }
    if (dir.y >= 0) return null;
    return sc.eye.clone().addScaledVector(dir, (hero.pos.y - sc.eye.y) / dir.y);
  };
  /* the size at which he stands boyH painting px tall at the floor point p (his own size: height0) */
  const sizeAt = (p, boyH) => {
    if (!sc?.on || !hero.root || !p) return 1;
    const f = sc.toPixel(p.x, p.y, p.z);
    const h = sc.toPixel(p.x, p.y + height0, p.z);
    const px = f[1] - h[1];
    return px > 4 && f[2] > 0.2 ? Math.min(2, Math.max(1, boyH / px)) : 1;
  };

  /* the floor under the painting's pixel (px, py) (look 2: the walkable floor itself, onFloor) */
  const floorAt = (px, py) => onFloor(px, py);

  /* his chest (world): the bone at his breast, else two thirds of his height */
  let chestBone;
  const chest = (out = new THREE.Vector3()) => {
    if (chestBone === undefined) {
      chestBone = null;
      hero.model?.traverse((b) => b.isBone && !chestBone && short(b.name) === 'Spine2' && (chestBone = b));
    }
    if (chestBone) {
      chestBone.updateWorldMatrix(true, false);
      return chestBone.getWorldPosition(out);
    }
    return out.set(hero.pos.x, hero.pos.y + hero.height * 0.66, hero.pos.z);
  };

  const tween = (sec, fn) =>
    new Promise((res) => {
      let k = 0;
      if (left) return res();
      const stop = ride((dt) => {
        k = Math.min(1, k + dt / sec);
        fn(k, dt);
        if (k >= 1 || left) stop(), res();
      });
    });

  /* framing: one for the whole moment. Wide: the hall's whole view (the target's). Tall: the slice of the painting's
   * whole height leaned to the steps (no band, no hold: he always wins in the camera, and the slice holds the rest) */
  const tall = () => {
    const c = E.canvas;
    return c ? c.clientWidth < c.clientHeight : innerWidth < innerHeight;
  };
  const momentFrame = () => {
    if (!sc?.on) return;
    sc.hold(null);
    if (tall()) sc.lean(SLICE, 1, 1);
    else sc.lean(null);
    M.frame = 'moment';
    M.tall = tall();
  };
  const endFraming = () => {
    if (sc?.on && M.frame) sc.hold(null), sc.lean(null);
    M.frame = null;
  };
  /* round 10: no backlit on him from this moment; one 0 as it starts (it may have been set elsewhere) and one as it is
   * left */
  const unlit = () => {
    E.look?.backlit?.(0);
    M.backlitCall = !!E.look?.backlit;
  };
  // (12-14 22:05, looks on the lead's word and proof's judge: backlit(1) is now the judged rule for a backlit room, his
  // dark side and lit side down by the room's tone, his tunic kept his lightest part. The hall's end is lit from behind
  // him: eased in over 1.5 s as the moment starts, kept while it lasts, 0 given back as it is left)
  // (judge round 1: "reads front-lit". It was set only while it eased in, then left alone: anything that gave the look
  // 0 meanwhile (wash.enter on an arrival) left him front-lit to the end. Now it is said again every frame while the
  // moment lasts. M.litOff (tests only) gives 0 for a look at the difference)
  let litK = 0;
  const BACKLIT = 1.43;
  const backlitIn = () =>
    ride((dt) => {
      if (left) return;
      litK = Math.min(1, litK + dt / 1.5);
      // (22:57, looks: backlit may go past 1 to 1.43, the old whole, toward the target's dark boy, with an edge light;
      // the promise's painting is a dark figure against the light, so it asks for the whole)
      E.look?.backlit?.(M.litOff ? 0 : BACKLIT * litK * litK * (3 - 2 * litK));
      M.backlit = M.litOff ? 0 : +litK.toFixed(2);
    });

  const holdGlow = () => {
    if (glowOn) return;
    glowOn = true;
    ride(() => {
      E.glow?.('heart_gold', glow);
      M.glow = +glow.toFixed(3);
    });
  };

  /* he walks to the foot of the steps by himself (his own walk: the hands are steered, then given back) */
  async function walkToFoot() {
    const to = footAt();
    if (!to || !E.input) return;
    const far = Math.hypot(to.x - hero.pos.x, to.z - hero.pos.z);
    M.walked = 0;
    // (look 2: he grows to the painted boy's height as he walks there, a share of it each step he takes, so nothing
    // changes at the plate's dissolve; where he is already there, over the turn below)
    let info = null;
    try {
      info = await targetInfo();
    } catch {}
    sizeTo = info?.boy?.h ? sizeAt(to, info.boy.h) : 1;
    M.sizeTo = +sizeTo.toFixed(3);
    const k0 = sizeK;
    const growWalk = ride(() => {
      if (left || far <= 0.3) return;
      const d = Math.hypot(to.x - hero.pos.x, to.z - hero.pos.z);
      const e = smooth(0, 1, Math.max(0, Math.min(1, 1 - d / far)));
      setScale(Math.max(sizeK, k0 + (sizeTo - k0) * e));
    });
    if (far > 0.3) {
      M.beat = 'walk';
      const move0 = E.input.move;
      const yaw = sc?.on ? sc.yaw : Math.PI;
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      let arrived = false;
      const steer = () => {
        const dx = to.x - hero.pos.x;
        const dz = to.z - hero.pos.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.06 || arrived) return (arrived = true), { x: 0, y: 0, mode: 'walk', k: 0 };
        const ux = dx / d, uz = dz / d;
        return { x: ux * rx + uz * rz, y: ux * fx + uz * fz, mode: 'walk', k: Math.min(1, 0.35 + d / 0.5) };
      };
      E.input.move = steer;
      let t = 0;
      await new Promise((res) => {
        const stop = ride((dt) => {
          t += dt;
          if (arrived || left || t > far / 0.6 + 3) stop(), res();
        });
      });
      if (E.input.move === steer) E.input.move = move0;
      M.walked = +far.toFixed(2);
    }
    growWalk();
    // (then he turns to the slabs, as the target's boy stands; what is left of his growth with it)
    const f0 = hero.facing;
    const turn = Math.atan2(Math.sin(Math.PI - f0), Math.cos(Math.PI - f0));
    const growing = Math.abs(sizeTo - sizeK) > 0.002 ? grow(sizeTo, far > 0.3 ? 0.5 : 1.5) : null;
    if (Math.abs(turn) > 0.05) await tween(0.5, (k) => (hero.facing = f0 + turn * smooth(0, 1, k)));
    await growing;
    M.footErr = +Math.hypot(to.x - hero.pos.x, to.z - hero.pos.z).toFixed(3);
  }

  /* ───────── 1. he comes to the foot of the steps; the cloud wakes ───────── */
  function wake() {
    return (wakeP ??= (async () => {
      if (left) return P;
      M.phase = 'wake';
      if (!started) (started = true), unlit(), backlitIn();
      M.gold = await gild(E);
      const wg = hero.worn?.robe?.group;
      if (wg) {
        const bx = new THREE.Box3().setFromObject(wg, true);
        M.wornH = +((bx.max.y - bx.min.y) / (hero.height || 1.34)).toFixed(2);
        M.wornW = +((Math.max(bx.max.x - bx.min.x, bx.max.z - bx.min.z)) / (hero.height || 1.34)).toFixed(2);
      }
      momentFrame();
      await walkToFoot();
      if (left) return P;
      M.stopT ??= +M.t.toFixed(2); // (he stands at the foot: the held time counts from here)
      M.beat = 'wake';
      light ??= await targetLight(E, scene, { plate: (await roomPlateP).src });
      sound().stir(0.22);
      sound().sing(196, 3.2, 0.05);
      for (const [k, sec] of WAKE) {
        if (left || !light) break;
        await light.to(k, sec);
        M.light = k;
        await wait(E, 0.2);
      }
      M.done = 'wake';
      return P;
    })());
  }

  /* ───────── 2. on his "let go": the frame becomes the target painting itself, a plate (round 11, the lead) ───────── */
  async function lift() {
    if (left) return P;
    await (wakeP || wake());
    if (left) return P;
    M.phase = 'lift';
    M.stopT ??= +M.t.toFixed(2);
    if (!light) (light = await targetLight(E, scene, { plate: (await roomPlateP).src })), light?.to(1, EASE);
    if (M.frame !== 'moment') momentFrame();
    const info = await targetInfo();
    const boy = info.boy;
    // where the plate's figure stands (its feet), in the world: he is there when the live frame comes back
    // (look 2: where he already stands there (his walk ended on it), he is not moved at all)
    const standAt = () => {
      const p = floorAt(boy.x, boy.foot);
      if (!p) return null;
      if (Math.hypot(p.x - hero.pos.x, p.z - hero.pos.z) < 0.15) return { x: hero.pos.x, z: hero.pos.z, facing: hero.facing };
      return { x: p.x, z: p.z, facing: Math.PI };
    };
    const robeOff = async (fadeSec = 0) => {
      const W = await import('../wear.js');
      if (fadeSec > 0) {
        // (plate mode, he is seen: robe.glb's own copy in his pose thins off him as it is taken off; never in the air)
        solid = await freeRobe(E, { scene });
        // (judge round 1: "patterned to white in a single frame": the copy is now the worn robe as he wore it (ink 0,
        // the worn gold), so nothing changes as it takes his robe's place, and it thins off him over fadeSec; it
        // follows him as he grows under the dissolve)
        solid?.ink?.(0);
        M.robe3d = !!solid;
      }
      await W.wear(E, 'robe', false);
      M.robeOff = !hero.worn?.robe;
      ride(() => {
        if (hero.worn?.robe && !left) M.robeBack = true;
      });
      if (solid) {
        const S = solid;
        await tween(fadeSec, (k) => {
          if (S.root && hero.model) {
            hero.model.updateMatrixWorld(true);
            hero.model.matrixWorld.decompose(S.root.position, S.root.quaternion, S.root.scale);
          }
          S.gone(smooth(0, 1, k));
        });
        S.dispose();
        if (solid === S) solid = null;
        M.robe3d = false;
      }
      M.robe = 'gone';
    };
    pl = await plate(E, { ride }, {
      img: 'src/scenes/promise/paint/target.jpg',
      plateImg: (await roomPlateP).src, // (round 13: the room's own second picture, Places A's; look 2: a phone's own)
      swap: swapRoom, // (round 13: at the dissolve's end the room's painting becomes it and the card goes)
      name: 'promise-plate',
      // (round 12: form b, the backdrop, him kept live; proof preferred it; ?plate=whole for a test of the other)
      mode: (typeof location !== 'undefined' && new URLSearchParams(location.search).get('plate')) || 'backdrop',
      scene,
      // (round 12, the lead's ruling: the promise is a change of the room's own backdrop, not a plate held and taken
      // away; it dissolves in about a second and stays, the robe and the shaft hanging there to the scene's end, no
      // dissolve back. A desk holds still (no push). A phone's slice eases toward the robe as it appears (1.5 s),
      // holds through the verse, and eases back to him (1.5 s); 12d: he is held still, so the slice may leave him
      // for the glance (the camera's free lean). The room's backdrop may become the plate painting with the event
      // erased: nothing changes here)
      stay: true,
      inSec: 1,
      desk: { push: 0 },
      // (look 2: no glance. "In frames 9-11 the view slides up and right to show the floating garment, the prince
      // drops out of the frame, and then it slides back": a phone holds its crop on him and the stair, still; the
      // phone plate hangs the robe inside it)
      hold: 4, // (with the second in: the verse's 5 s, LINES.yellowRobe in try-promise and play)
      standAt,
      hidden: async () => {
        // (whole mode: he is not seen under the plate; his robe comes off and he stands at the figure's place)
        if (pl?.mode === 'whole') await robeOff(0);
        M.beat = 'held';
        holdGlow();
        tween(1.5, (k) => (glow = Math.max(glow, smooth(0, 1, k))));
      },
      beforeOut: async () => {
        M.beat = 'back';
      },
    });
    if (!pl) {
      // (no shot: nothing stands in for the event; the robe comes off and the moment goes on)
      await robeOff(0);
      M.done = 'lift';
      return P;
    }
    M.plateMode = pl.mode;
    M.plate = pl.state;
    M.beat = 'plate';
    M.robe = 'leaving';
    sound().breath('in', 2.6, 0.3);
    if (pl.mode === 'backdrop') robeOff(0.6); // (he is seen: the robe thins off him as the plate comes)
    // (judge round 1) the cloud's light is not laid over the robe and the ray once the room has its second picture;
    // he grows to the painted boy's height; both under the dissolve
    light?.spare?.(1, 1);
    // (look 2: he has grown on his walk; this only finishes what is left, where lift() came with no walk)
    sizeTo = Math.max(sizeK, sizeFor(info.boy.h));
    M.sizeTo = +sizeTo.toFixed(3);
    if (Math.abs(sizeTo - sizeK) > 0.002) grow(sizeTo, 1);
    await pl.play();
    sound().bell(659, 0.03);
    M.beat = 'live';
    // (the plate stays as the room's backdrop; the moment's own framing again, where the glance came back to (no
    // move); round 11's close-in on him (to keep the empty sky out) is gone with the stay: nothing else moves)
    if (pl.state.phase === 'stay') momentFrame();
    else closeIn();
    M.done = 'lift';
    return P;
  }

  /* the view closes in on him (close 0.45 of the painting's height), following him to the steps */
  let closing = null;
  function closeIn() {
    if (!sc?.on || closing) return;
    M.frame = 'close';
    // (from the frame as it is, its middle and its share of the painting's height, to him at CLOSE, eased over 1.5 s:
    // round 11 started from no lean at all, and the frame first slid back to its rest (proof: "the ceiling band and
    // pillars shift up with no walking") before closing in)
    const w0 = sc.win;
    const c0 = [w0.x + w0.w / 2, w0.y + w0.h / 2];
    const z0 = Math.min(1, w0.h / sc.H);
    let t = 0;
    const follow = (dt = 0) => {
      t += dt;
      const e = smooth(0, 1, Math.min(1, t / 1.5));
      const f = sc.toPixel(hero.pos.x, hero.pos.y + (hero.height || 1.34) * 0.5, hero.pos.z);
      sc.lean([c0[0] + (f[0] - c0[0]) * e, c0[1] + (f[1] - c0[1]) * e], 1, z0 + (CLOSE - z0) * e);
    };
    follow();
    closing = ride(follow);
  }

  /* the marks on his back, one by one (about 2.3 s) */
  async function writeMarks() {
    writing ??= await makeWriting(E, { scene });
    const Wr = writing;
    if (!Wr || M.written >= Wr.parts.length) return;
    holdGlow();
    const c = new THREE.Vector3();
    Wr.set(chest(c), hero.facing);
    for (let i = M.written; i < Wr.parts.length; i++) {
      if (left) break;
      sound().bell(784 + i * 98, 0.035);
      await tween(0.45, (k) => {
        Wr.write(i, smooth(0, 1, k));
        glow = Math.max(glow, (i + k) / Wr.parts.length);
      });
      M.written = Wr.written ?? i + 1;
      await wait(E, 0.12);
    }
    glow = 1;
  }

  /* ───────── 3. the word to go shows on the steps ahead of him; then his hands are given back ───────── */
  async function write() {
    if (left) return P;
    M.phase = 'write';
    // (round 11: no marks drawn on his back; nothing code-drawn stands in for the event; the heart's gold is lit)
    holdGlow();
    glow = Math.max(glow, 1);
    M.beat = 'way';
    const Wr = writing;
    const showing = showWay();
    await tween(EASE, (k) => Wr?.fade(1 - 0.5 * smooth(0, 1, k)));
    await showing;
    if (!M.frame) momentFrame();
    M.freeT ??= +M.t.toFixed(2);
    M.heroAt = [+hero.pos.x.toFixed(2), +hero.pos.z.toFixed(2)];
    M.heldSec = M.stopT !== null ? +(M.freeT - M.stopT).toFixed(2) : null;
    M.done = 'write';
    return P;
  }

  /* the way on: only the word to go, on the steps' line a little above his head, up toward the cloud (round 10: no
   * pale wash) */
  // (look 2, proof via play: a press word "read as a label, not ink". It shows only while the press is wanted: once he
  // sets off up the steps it fades and does not come back; small (a task's word, not a call), beside him, off him)
  let wayDone = false;
  async function showWay() {
    if (left || mark || wayDone || !E.ui?.mark) return;
    const toCss = (px, py) => {
      const r = E.canvas?.getBoundingClientRect?.() || { left: 0, top: 0, width: innerWidth, height: innerHeight };
      const w = sc.win;
      return [r.left + ((px - w.x) / w.w) * r.width, r.top + ((py - w.y) / w.h) * r.height];
    };
    const goPx = () => {
      const h = sc.toPixel(hero.pos.x, hero.pos.y + (hero.height || 1.34), hero.pos.z);
      // (beside his head, a little out from him  its foot at his head's row: play's
      // verse lies over the cloud above him as he goes (J 12), and the page keeps a word off the verse and off him, so
      // a word over his head was pushed up onto the robe; beside him it goes with him)
      const f = sc.toPixel(hero.pos.x, hero.pos.y, hero.pos.z);
      const tallPx = Math.max(20, f[1] - h[1]);
      return [h[0] + tallPx * 0.42, h[1] + tallPx * 0.02];
    };
    const [x, y] = toCss(...goPx());
    mark = E.ui.mark('go', { x, y, kind: 'task', key: { desk: 'W', touch: '' }, inSec: EASE });
    const mk = mark;
    const stopGo = ride(() => {
      if (mark !== mk) return stopGo();
      mark.at(...toCss(...goPx()));
      if (M.freeT !== null && (hero.speed || 0) > 0.3) {
        wayDone = true;
        M.wayGone = +M.t.toFixed(2);
        mark = null;
        stopGo();
        mk.fade(0.6).then(() => mk.remove());
      }
    });
    await wait(E, EASE);
  }

  /* ───────── 4. as the last line shows: the robe goes into the cloud; the light settles ───────── */
  async function release(sec = EASE) {
    if (left) return P;
    M.phase = 'release';
    M.beat = 'release';
    M.releaseT ??= +M.t.toFixed(2);
    const Wr = writing;
    const jobs = [
      tween(sec, (k) => {
        Wr?.fade(Math.min(Wr.level ?? 1, 0.5) - 0.1 * smooth(0, 1, k));
        if (glowOn) glow = 1 - 0.25 * k;
      }),
      robeGone(sec),
    ];
    if (light) jobs.push(light.fade(0.55, sec));
    if (!mark) jobs.push(showWay());
    await Promise.all(jobs);
    if (!M.frame) momentFrame();
    M.beat = 'sent';
    M.done = 'release';
    return P;
  }

  /* the cloud takes the robe: it thins away raggedly, its glow with it */
  async function robeGone(sec = EASE) {
    if (solid) solid.dispose(), (solid = null), (M.robe3d = false);
    const R = robe;
    if (!R) return;
    M.robe = 'going into the cloud';
    await Promise.all([R.gone(1, sec), glowW?.to(0, sec)]);
    swayStop?.();
    swayStop = null;
    R.dispose();
    if (robe === R) robe = null;
    M.robe = 'gone';
  }

  /* ───────── everything it laid, taken away ───────── */
  /* the moment's light goes out of the place, softly (a test's ending inside its scene; play leaves with the scene) */
  async function fadeOut(sec = EASE) {
    if (left) return P;
    M.beat = 'fading';
    const Wr = writing;
    const w0 = Wr?.level ?? 0.4;
    mark?.fade?.(sec * 0.6);
    mark = null;
    const jobs = [
      tween(sec, (k) => {
        Wr?.fade(w0 * (1 - smooth(0, 1, k)));
        if (glowOn) glow = 0.75 * (1 - smooth(0, 1, k));
      }),
      robeGone(sec),
    ];
    if (light) jobs.push(light.fade(0, sec));
    if (sizeK !== 1) jobs.push(grow(1, sec)); // (judge round 1: back to his own size as the moment ends)
    await Promise.all(jobs);
    M.beat = 'faded';
    return P;
  }

  /* keepFrame: the moment's framing stays until the scene is left (play leaves the moment with its scene) */
  function leave({ keepFrame = false } = {}) {
    if (left) return;
    left = true;
    unswapRoom();
    if (hero.root) hero.root.scale.setScalar(scale0);
    hero.height = height0;
    sizeK = 1;
    for (const s of stops.splice(0)) s();
    if (!keepFrame) endFraming();
    for (const x of [writing, robe, solid, glowW, light, pl]) x?.dispose();
    writing = robe = solid = glowW = light = pl = null;
    unlit();
    mark?.remove();
    mark = null;
    M.phase = 'left';
    M.done = 'left';
  }

  /* the moment's framing at once (a test, or play arriving): snap, else eased in from where the frame is */
  function take(snap = false) {
    momentFrame();
    if (snap && sc?.on && sc.snap) {
      const c = E.canvas;
      sc.snap(hero, c ? c.clientWidth / Math.max(1, c.clientHeight) : innerWidth / innerHeight);
    }
    return P;
  }

  const P = {
    take,
    fadeOut,
    wake,
    lift,
    write,
    release,
    leave,
    get done() {
      return M.done;
    },
    state: M,
    chest,
    get writing() {
      return writing;
    },
    get robe() {
      return robe; // (the painted robe in the air: .mesh, .box, .U)
    },
    get solid() {
      return solid; // (robe.glb's copy, only while it is taken off him)
    },
    get glowWash() {
      return glowW;
    },
    get plate() {
      return pl; // (the plate: .mode, .state { a, phase, pw, held, pressed, travel })
    },
    get light() {
      return light;
    },
    get mark() {
      return mark;
    },
    footPx: FOOT_PX,
    hang: HANG,
    footAt,
  };
  return P;
}
