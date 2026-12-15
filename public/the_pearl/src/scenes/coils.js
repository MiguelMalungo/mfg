/*
 * The spiral (scene `coils`, SCRIPT.md chapter 5's end): he walks the coils inward and takes the pearl. Its key frame
 * is its target picture, refs/moments/M3-pearl-taken-1.jpeg (briefs/coils-target.md, briefs/target-method.md): the
 * great pearl gone, a pale hollow at the spiral's heart, the boy kneeling in it from the side with a small white light
 * in his two hands. README.md in this folder says how a chapter calls it:
 *
 *   const { seconds } = await (await import('../scenes/coils.js')).play(E, { lines: true });
 *
 * How it plays, one thing at a time:
 *   1. A paler line is drawn along one strand, from his rock round and in to the pearl: the path, the only ground there
 *      is (a walk mesh of its own). He walks the coils inward; whoever heads straight across is carried round by them.
 *   2. At the middle, one press ('take'): the pearl's light goes into his hands and the pearl itself thins away (1 s).
 *   3. The key beat is its plate (plate round, 12-14 night, as the court's waking): once he has lifted it, play's
 *      paper comes over (veil.js); under it the gallery's boy-less plate (plate.js 'backdrop',
 *      refs/moments/M3-pearl-taken-1-plate.jpeg: the target with the painted boy and his pearl erased, x 701..768,
 *      rows 403..500; coils/plates.py serves it as coils/paint/pearl-plate.jpg) goes in under the figures and every
 *      code-drawn piece is hidden; he is at the painted boy's place at his size, kneeling (his own KneelHold, held),
 *      the moment's own light in his cupped hands. No backlit. The paper lifts; it holds 5 s, or until a press after
 *      1.5 s (desk: a 4 % push in; a phone: the slice at the painting's whole height eases to him and the pearl over
 *      1.5 s and back). Paper again; under it the pieces come back (the hollow open, the pearl gone: as the plate) and
 *      the take's frame (the whole view; a phone, the tall slice SLICE); the paper lifts on play.
 *   4. Then J 61; he rises, the light goes into the worn pearl; ink spreads from the pearl's place over the picture, he
 *      is back on his rock, and it resolves.
 *   He is held from the press to the end (hands().still: E.momentHold).
 *
 * Options: lines (default true: the poem's line), back (default true: he is put back where he stood, the chapter's
 * own floor under him again), sea (the sea's level; default the chapter's shot.sea, or 2 m below his feet), moment
 * (an object the moment keeps its debug state in: phase, beat, s, length, near, ...; tests read it).
 *
 * What stays: the painting as the moment leaves it, the pearl gone and the target's hollow where it lay (two cards in
 * a group named 'coils-after'). A later run takes them away first and starts from the painting as painted.
 * Everything else it added is removed and disposed before it resolves.
 */
import * as THREE from 'three/webgpu';
import { makeNav } from '../nav.js';
import { every, hands, prompt, shotOf, fade, paint, wait, smooth, lerp } from './kit.js';
import { plate as platePainting } from './plate.js';
import { paper } from './veil.js';
import { makeSound, NAME_NOTES } from './sound.js';
import { LINES, OWN } from './lines.js';
import { makePath } from './coils/path.js';
import { loadInk, holeCard, seaCopy, pathInk, wake, pearl, endWash } from './coils/ink.js';
import { loadTarget, hollowCard, lightCard } from './coils/target.js';

// the painted pearl: its middle (u, v) and radius (share of the painting's height), measured on 11-serpent-3
const PEARL = { u: 739 / 1456, v: 448 / 816, r: 28 / 816 };
// What the moment lays on the painting goes through the picture's ink layers where it has them (E.ink: a painted
// scene in the wash look, drawn as it is, ungraded, with no brush line): `under` on the painting, under him; `over`
// on top of all. Elsewhere into the chapter's own scene.
const lay = (E, layer, obj) => (E.ink?.[layer] ? E.ink[layer](obj) : E.chapter.scene.add(obj), obj);
// the changed painting a run leaves (its 'coils-after' group), until the next run takes it away
const AFTER = new Set();

// the frame's middle at the start (the painting's pixels): above the column's foot, with the pearl in
const COLUMN_AT = [680, 190];
const TAKE_REACH = 2.2; // (m from the pearl's edge to his middle, seen from above)
// How big he is in the frame while walking (PLAN.md section 11; coils-round3.md): at least a tenth of the wide frame's
// height (aimed a little over, for the camera's easing); on a phone at least about 44 CSS px.
const WALK_SHARE = 0.125;
const PHONE_PX = 46;
const PHONE_RATE = 2.5; // (1/s: how fast the frame follows him on a phone; WIDE_RATE on a wide screen, a slower hand)
const WIDE_RATE = 0.8; // (round 2: the walk's camera swings less)
const CARRY_SPEED = 3.0; // (m/s: the coils carry him round at a run's pace, the frame held)
// the take, to the target: on a tall screen the tall slice (the lead's rule, 12-14: no band where the key things fit
// one), the painting's whole height with its middle here, so that the hollow (box 620..890), the boy kneeling in it
// (705..763) and the dark coil rising above (its trunk 480..760) are all in it (532..908 on 390 x 844); the hold on
// the target picture, his kneel's share of his height before it is measured, his backlit dark's easing (as promise.js)
const SLICE = [720, 408];
const SHRINK = 0.45; // (s: the great pearl gathers into the light in his hands, from the press: no big glossy ball)
// the plate (plate round): when the paper comes (s from the press: the pearl gathered and lifted), the hold, a press's
// earliest, the desk's push toward (painting px: between the boy's middle, 734, 446, and the light, 715, 436), the
// phone's glance's ease, and the beat after the paper lifts on play before he rises
// (judge round 1: "it starts on a low close-up of the whirlpool ... then the painting's wide view": from the press the
// frame now eases over `open` s to the view the plate shows, and the dark comes on that view at `at`)
const PLATE = { at: 2.4, open: 1.8, hold: 5, least: 1.5, toward: [728, 444], ease: 1.5, rise: 0.8, img: 'src/scenes/coils/paint/pearl-plate.jpg' };
const KNEEL_GUESS = 0.78; // (his kneel, held upright: about 0.78 of his height, measured as he kneels)
const BACK_EASE = 0.8;
const FACE_LEFT = -Math.PI / 2; // (the target's boy kneels from the side, facing left)
// round 2: the light in his hands, its card this much larger than the target's (the ball and its glow); his kneel is
// his own Kneel clip's settled legs with his own Don clip's upper body at its end (upright, both hands at his chest):
// two of his own frames, his outline unchanged (tools: briefs/coils-state.md)
const LIGHT_SCALE = 1.3;
const RAISE = { legs: 2.5, upper: 2.3, sec: 0.8 };
// (12-14 late: his own upright kneel, KneelHold (both knees down, back upright, head bowed, hands cupped together at
// his chest, still from 2.4 s), and KneelRise back up, from the character session, in place of the made KneelRaise
// where his file has them; the light in his cupped hands)
const CUP = { fwd: 0.05, still: 2.4 }; // (fwd: past the middle of his two hand bones, metres at his own size)

export async function play(E, o = {}) {
  const ch = E.chapter;
  const scene = ch.scene;
  const shot = shotOf(E);
  if (!shot) throw new Error('coils: the chapter has no shot');
  const dbg = o.moment || {};
  Object.assign(dbg, { phase: 'start', beat: '', s: 0, length: 0, near: false, took: false, stray: 0, carried: 0, toldCarry: false, kneel: null, wearDist: null, worn: null, hollow: 0, light: 0, scale: 1 });
  const t0 = E.state.t;
  const S = makeSound(E);
  const [T, TT] = await Promise.all([loadInk(), loadTarget()]);
  const paintingTex = ch.shot?.tex || ch.backdrop?.material?.map || (await paint(shot.painting));
  const TI = TT.info;
  const [PW, PH] = TI.size;
  dbg.target = { boy: TI.boy, box: TI.box, light: TI.light };

  // a run before this one left the painting changed: start from the painting as painted
  for (const old of [...AFTER, scene.getObjectByName('coils-after')]) {
    if (!old) continue;
    old.removeFromParent();
    old.traverse((x) => x.isMesh && (x.geometry.dispose(), x.material.dispose()));
    AFTER.delete(old);
  }

  /* ───────── where things are ───────── */
  // (never the jump's own floor, should he be in the air as it starts: the place's walk floor, once he is down)
  for (let i = 0; i < 180 && !Array.isArray(ch.nav?.tris); i++) await wait(E, 1 / 60);
  const hero = E.hero;
  const feet = { x: hero.pos.x, y: hero.pos.y, z: hero.pos.z };
  const facing0 = hero.facing;
  const scale0 = hero.root ? hero.root.scale.x : 1;
  const height0 = hero.height || 1.34;
  // the pearl, and the sea it rests on. In the real place (assets/places/coils.json) its marks say them: `pearl` its
  // middle, lifted its own radius off the whirl's level (the walk's plane, where he stands too), and the coils
  // begin at once round him. On a stand-in stage: the painted pearl as a sphere resting on the sea, its middle along
  // the ray through the painted middle, at the distance where its painted radius is its height above the sea; the
  // coils begin below his rock
  const mk = ch.marks?.pearl;
  let sea, R, C, P;
  if (mk && Number.isFinite(+mk.x)) {
    R = Number.isFinite(+mk.lift_m) ? +mk.lift_m : +mk.y;
    sea = o.sea ?? +mk.y - R;
    C = new THREE.Vector3(+mk.x, sea, +mk.z);
    P = makePath({ feet, C, sea, pearlR: R, turns: 2, gap: 4 });
  } else {
    sea = o.sea ?? ch.shot?.sea ?? (ch.ground ?? feet.y) - 2;
    const ray = shot.ray(PEARL.u, PEARL.v);
    const ang = PEARL.r * 2 * Math.tan((shot.fovV * Math.PI) / 360);
    const eye = shot.cam.position; // (a shot may give its eye as [x, y, z] or { x, y, z })
    const tP = (eye.y - sea) / (ang * ray.dot(shot.fwd) - ray.y);
    const pc = eye.clone().addScaledVector(ray, tP);
    R = pc.y - sea;
    C = new THREE.Vector3(pc.x, sea, pc.z);
    P = makePath({ feet, C, sea, pearlR: R });
  }
  dbg.real = !!mk;
  dbg.C = [+C.x.toFixed(2), +C.z.toFixed(2)];
  dbg.length = +P.length.toFixed(1);
  dbg.R = +R.toFixed(2);
  // (12-14 late, play's bot: the path's very last point is always kept, and the pearl's middle is published)
  dbg.path = P.pts.filter((_, i, a) => i % 4 === 0 || i === a.length - 1).map((p) => [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +p.s.toFixed(1)]);
  // where the target's boy kneels: his feet's pixel on the sea's plane
  const spot = shot.onGround(TI.boy.x / PW, TI.boy.foot / PH, sea) || new THREE.Vector3(C.x, sea, C.z + R + 0.8);
  dbg.spot = [+spot.x.toFixed(2), +spot.z.toFixed(2)];
  // (painting px a metre, at a depth: the painter's focal length in the painting's pixels)
  const focal = PW / 2 / Math.tan((shot.fovH * Math.PI) / 360);
  const depthOf = (p) => p.clone().sub(shot.cam.position).dot(shot.fwd);

  /* ───────── the things ───────── */
  E.ink?.ready?.(['under', 'over']); // (the layers built ahead: no hitch as it starts)
  const group = new THREE.Group();
  group.name = 'coils-moment';
  lay(E, 'under', group);
  // the pearl: on the painting (`under`, no air on it, so it is exactly the painted pearl; where he passes behind it
  // the place's hide_pearl hides him)
  const standing = new THREE.Group();
  standing.name = 'coils-moment-pearl';
  lay(E, 'under', standing);
  const after = new THREE.Group(); // (what stays: the pearl's place without it, and the target's hollow)
  after.name = 'coils-after';
  // (just before the pearl: a place's hide_pearl, depth only, would hide a card behind it)
  const holeD = C.clone().setY(sea + R).sub(shot.cam.position).dot(shot.fwd) - R - 0.1;
  const hole = holeCard(shot, T, holeD);
  after.add(hole);
  const hollow = hollowCard(shot, TT, T, holeD - 0.05);
  after.add(hollow);
  lay(E, 'under', after);
  AFTER.add(after);
  dbg.after = () => ({ live: AFTER.size, kids: after.children.map((k) => k.name).join('+'), layered: !!E.ink?.layered });
  const seaInk = seaCopy(shot, T, C, paintingTex, R);
  group.add(seaInk.mesh);
  const line = pathInk(P, T);
  group.add(line.mesh);
  const walk = P.walkMesh();
  walk.visible = !!E.DEBUG;
  scene.add(walk); // (the tests' wireframe: in the chapter's own scene)
  dbg.showWalk = (on) => void (walk.visible = on);
  // the pearl: the painting's own, on a card facing the eye, at the front of the pearl
  const P0 = new THREE.Vector3(C.x, sea + R, C.z);
  const pl = pearl(paintingTex, shot, P0, R, T);
  pl.mesh.position.copy(P0).addScaledVector(shot.fwd, -R);
  pl.mesh.scale.setScalar(R);
  pl.mesh.quaternion.copy(shot.cam.quaternion);
  standing.add(pl.mesh);
  const pearlPx = (() => {
    const q = shot.project(P0);
    return [q.u * shot.size[0], q.v * shot.size[1]];
  })();
  // the light that goes into his hands: the target's own (shown only from the take)
  const light = lightCard(TT);
  light.visible = false;
  const lightLayer = new THREE.Group();
  lightLayer.name = 'coils-moment-light';
  lightLayer.add(light);
  lay(E, 'over', lightLayer);
  const wk = wake(P, T);
  group.add(wk.mesh);

  /* ───────── the floor: the path is the only ground while it runs ───────── */
  const nav0 = ch.nav;
  const nav = makeNav(walk);
  ch.nav = nav;
  hero.place(nav, feet.x, feet.z, facing0, feet.y);
  const H = hands(E);
  H.still(true);
  // (at the take: a floor round the middle, so that he can walk in to where the target's boy kneels)
  const discMesh = new THREE.Mesh(new THREE.CircleGeometry(9, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial());
  discMesh.position.set(C.x, sea, C.z);
  discMesh.updateMatrixWorld(true);
  const discNav = makeNav(discMesh);

  /* ───────── the frame: the moment's own while it runs ───────── */
  // Every frame the moment asks the shot window for a middle and a height (lean(point, 1, close)): a target worked
  // out below and eased slowly (a film camera's hand), held still while the coils carry him. Wide: he stands at
  // least WALK_SHARE of the frame's height, the frame leaning toward the pearl's side as far as keeps him in its
  // middle half. Tall (a phone): he stands at least PHONE_PX CSS px, in the middle third across. From the take it
  // opens out to the target's whole view (on a phone, the tall slice SLICE), eased over OPEN s as he walks in.
  const SC = E.shotCam;
  const tall = () => !!SC?.win && SC.win.w < SC.win.h;
  const screenH = () => {
    const c = typeof document !== 'undefined' ? document.querySelector('canvas') : null;
    return (c && c.clientHeight) || (typeof innerHeight !== 'undefined' ? innerHeight : 720);
  };
  const fullOf = () => {
    const a = SC.win.w / SC.win.h;
    return a >= SC.W / SC.H ? { w: SC.W, h: SC.W / a, a } : { w: SC.H * a, h: SC.H, a };
  };
  const heroPx = () => {
    const f = SC.toPixel(hero.pos.x, hero.pos.y, hero.pos.z);
    const h = SC.toPixel(hero.pos.x, hero.pos.y + (hero.height || 1.34), hero.pos.z);
    return { x: f[0], feet: f[1], head: h[1], hh: Math.max(4, f[1] - h[1]), mid: (f[1] + h[1]) / 2 };
  };
  const cam = { x: 0, y: 0, wh: 0, set: false }; // (the eased frame: its middle and its height, painting pixels)
  let holdFrame = 0; // (0..1: how far the frame is held still, while he is carried)
  let pearlHeld = false; // (the pearl held in the window with him: shotCam.hold)
  const frameTo = (want, dt, rate = 1.1) => {
    if (!SC) return;
    if (!cam.set) Object.assign(cam, want, { set: true });
    const k = 1 - Math.exp(-dt * rate);
    const kp = k * (1 - holdFrame);
    cam.x += (want.x - cam.x) * kp;
    cam.y += (want.y - cam.y) * kp;
    cam.wh += (want.wh - cam.wh) * k;
    SC.lean([cam.x, cam.y], 1, Math.min(1, cam.wh / SC.H));
  };
  // what the frame wants now
  const wantFrame = (kind) => {
    const F = fullOf();
    const hp = heroPx();
    const tallNow = F.a < 1;
    let wh = tallNow ? (hp.hh * screenH()) / PHONE_PX : hp.hh / WALK_SHARE;
    wh = Math.min(F.h, Math.max(0.22 * SC.H, wh));
    const ww = wh * F.a;
    if (kind === 'calm') {
      // (the column rising out of the vortex above, him at the foot of the frame but not on its edge)
      const whC = tallNow ? wh : Math.min(F.h, hp.hh / 0.1);
      return { x: (hp.x + COLUMN_AT[0]) / 2, y: hp.feet - (tallNow ? 0.28 : 0.38) * whC, wh: whC };
    }
    const lx = tallNow ? 0.3 : 0.3;
    const room = tallNow ? ww / 10 : ww * 0.12;
    const ox = Math.max(-room, Math.min(room, (pearlPx[0] - hp.x) * lx));
    const oy = Math.max(-0.12 * wh, Math.min(0.12 * wh, (pearlPx[1] - hp.mid) * 0.3));
    // (a tall slice is narrow: aim where he will be, past both easings (this one's and the window's own, 3.2/s), so
    // that he stays in its middle third as he runs)
    let lead = 0;
    if (tallNow && hero.vel && hero.speed > 0.2) {
      const L = 1 / PHONE_RATE + 1 / 3.2;
      const a = SC.toPixel(hero.pos.x + hero.vel.x * L, hero.pos.y, hero.pos.z + hero.vel.z * L);
      if (a[2] > 0.2) lead = Math.max(-ww / 3, Math.min(ww / 3, a[0] - hp.x));
    }
    return { x: hp.x + lead + ox, y: hp.mid + oy, wh };
  };
  // the guide's words, laid on the picture through play's E.ui.mark: above the band when there is one, else high on
  // the picture (never on the path or by the stick at the foot of a phone)
  const marks = [];
  const say = (text, sec) => {
    const r = SC?.bandRect;
    const W = typeof innerWidth !== 'undefined' ? innerWidth : 1280;
    const Hs = typeof innerHeight !== 'undefined' ? innerHeight : 720;
    const y = r ? Math.max(48, r.top - 14) : Math.round(Hs * (tall() ? 0.2 : 0.16));
    const mk = E.ui.mark?.(text, { x: W / 2, y, kind: 'task', key: false });
    if (mk) marks.push({ mk, until: tAll + sec });
    else E.ui.card({ kind: 'own', t: text }, sec);
  };
  // the act's word by the pearl, large, with its key under it, while he is near enough to take it
  let takeMark = null;
  const pxToScreen = (px, py) => {
    const c = typeof document !== 'undefined' ? document.querySelector('canvas') : null;
    const cw = (c && c.clientWidth) || 1280;
    const chh = (c && c.clientHeight) || 720;
    return [((px - SC.win.x) / SC.win.w) * cw, ((py - SC.win.y) / SC.win.h) * chh];
  };
  const showTake = (on) => {
    if (!on) {
      takeMark?.fade?.(0.3);
      takeMark = null;
      return;
    }
    if (takeMark || !SC || !E.ui.mark) return;
    const rPx = (R * focal) / Math.max(1, depthOf(P0));
    const [x, y] = pxToScreen(pearlPx[0], pearlPx[1] - rPx * 1.25);
    takeMark = E.ui.mark('take', { x, y: Math.max(40, y), kind: 'task', key: true });
    if (takeMark) marks.push({ mk: takeMark, until: Infinity });
  };

  // his backlit dark: the look's own call where there is one (proposals/backlit.patch); nothing else stands in for it
  let backTo = 0;
  let backNow = 0;
  const backStep = (dt) => {
    if (!backTo && !backNow) return;
    backNow += (backTo - backNow) * (1 - Math.exp(-dt / BACK_EASE));
    if (Math.abs(backTo - backNow) < 1e-3) backNow = backTo;
    /* (12-14 night, the lead: never backlit on him in any moment; he is his own picture, lit as the place lights him) */ E.look?.backlit?.(0);
    dbg.backlit = +backNow.toFixed(3);
    dbg.backlitCall = !!E.look?.backlit;
  };

  /* ───────── one frame ───────── */
  let phase = 'calm';
  let tp = 0; // (seconds in this phase)
  let tAll = 0;
  let idx = -1;
  let freed = false;
  let told = false;
  let ended = null;
  let tk = null; // (the take: its clock and its steps)
  const bonePos = new THREE.Vector3();
  const lightAt = new THREE.Vector3();
  // his right palm: the hand bone the worn pearl (wear.js, pearl.glb) is bound to
  let palm = null;
  hero.model?.traverse((b) => {
    if (!palm && b.isBone && String(b.name).replace(/[\s[\].:/]/g, '') === 'mixamorigRightHand') palm = b;
  });
  let palmL = null;
  hero.model?.traverse((b) => {
    if (!palmL && b.isBone && String(b.name).replace(/[\s[\].:/]/g, '') === 'mixamorigLeftHand') palmL = b;
  });
  // (between his two hands, held out a little in front of them: where the light is held, as the target's boy holds it;
  // `toRight` 0..1 moves it into his right palm, where the worn pearl is bound)
  const cupV = new THREE.Vector3();
  const handsAt = (v, toRight = 0, cup = 0) => {
    palmAt(v);
    const k = hero.root ? hero.root.scale.x / scale0 : 1;
    if (palmL) v.lerp(palmL.getWorldPosition(new THREE.Vector3()), 0.5 * (1 - toRight));
    v.x += Math.sin(hero.facing) * 0.07 * k * (1 - toRight);
    v.z += Math.cos(hero.facing) * 0.07 * k * (1 - toRight);
    v.y -= 0.015 * k * (1 - toRight);
    // (kneeling in KneelHold: in his cupped hands, between his two hand bones and a little out past them toward the
    // fingers; the clip's own 0.657 m, 16 cm point from his root left the light floating in front of his hands, as
    // his root stays at his knees while he sits back onto his heels)
    if (cup > 0 && palm && palmL) {
      palm.getWorldPosition(cupV).lerp(palmL.getWorldPosition(new THREE.Vector3()), 0.5);
      dbg.cupAt = { up: +((cupV.y - hero.pos.y) / k).toFixed(3), fwd: +(((cupV.x - hero.pos.x) * Math.sin(hero.facing) + (cupV.z - hero.pos.z) * Math.cos(hero.facing)) / k).toFixed(3) };
      cupV.x += Math.sin(hero.facing) * CUP.fwd * k;
      cupV.z += Math.cos(hero.facing) * CUP.fwd * k;
      v.lerp(cupV, cup * (1 - toRight));
    }
    return v;
  };
  // his kneel, held: the Kneel clip's settled legs, the Don clip's upright upper body (two of his own frames), eased
  // from the one to the other in RAISE.sec (a clip of its own, made once, added to his own clips)
  const raiseClip = () => {
    const own = hero.own;
    if (!own?.Kneel || !own?.Don) return null;
    if (own.KneelRaise) return 'KneelRaise';
    const LOWER = /(Hips|UpLeg|Leg|Foot|ToeBase|Toe_End)$/;
    const at = (clip, name, t) => {
      const tr = clip.tracks.find((x) => x.name === name);
      if (!tr) return null;
      const it = tr.createInterpolant();
      return Array.from(it.evaluate(Math.min(t, clip.duration - 1e-3)));
    };
    const tracks = [];
    for (const tr of own.Kneel.tracks) {
      const bone = tr.name.split('.')[0];
      const a = at(own.Kneel, tr.name, RAISE.legs);
      const b = LOWER.test(bone) ? a : at(own.Don, tr.name, RAISE.upper) || a;
      tracks.push(new tr.constructor(tr.name, [0, RAISE.sec], [...a, ...b]));
    }
    own.KneelRaise = new THREE.AnimationClip('KneelRaise', RAISE.sec, tracks);
    return 'KneelRaise';
  };
  const palmAt = (v) => {
    if (palm) return palm.getWorldPosition(v);
    const h = hero.height || 1.35;
    return v.set(hero.pos.x + Math.sin(hero.facing) * 0.32, hero.pos.y + h * 0.33, hero.pos.z + Math.cos(hero.facing) * 0.32);
  };
  const camQ = new THREE.Quaternion();
  S.stir(0.28);
  S.breath('out', 5.5, 1);
  let carried = 0; // (seconds the coils have been carrying him round)
  let carryK = 0; // (0..1, eased: how much the coil is seen to carry him)
  let toldCarry = false;
  let stall = 0, sBest = 0, forcedT = 0; // (s he has pushed without gaining the path)
  let prevX = hero.pos.x, prevZ = hero.pos.z, prevAt = hero.at ? { ...hero.at } : null; // (where he stood at the end of the last step: what his own step did)
  const inward = new THREE.Vector3();
  const share = { min: Infinity, minPx: Infinity, frames: 0, offMid: 0 };
  let wash = null; // (the ending's ink)
  const setScale = (k) => {
    if (!hero.root) return;
    hero.root.scale.setScalar(scale0 * k);
    hero.height = height0 * k;
    dbg.scale = +k.toFixed(3);
  };
  /* ───────── the key beat's plate (plate round, 12-14 night) ───────── */
  // (under the paper: the code-drawn pieces hidden, and given back after; the light in his hands stays)
  const hiddenPieces = [];
  const pieces = (on) => {
    if (!on) {
      for (const x of [group, standing, after, walk]) if (x.visible) (x.visible = false), hiddenPieces.push(x);
    } else for (const x of hiddenPieces.splice(0)) x.visible = true;
    dbg.piecesHidden = !on;
  };
  const aspect = () => {
    const c = typeof document !== 'undefined' ? document.querySelector('canvas') : null;
    return c && c.clientHeight ? c.clientWidth / c.clientHeight : typeof innerWidth !== 'undefined' ? innerWidth / innerHeight : 16 / 9;
  };
  const snap = () => typeof SC?.snap === 'function' && SC.snap(hero, aspect());
  // the take's frame after the plate: the target's whole view; a phone, the tall slice SLICE (the painting's height)
  const frameTake = () => SC && SC.lean(tall() ? SLICE : [SC.W / 2, SC.H / 2], 1, 1);
  // the plate's own view (judge round 1): wide, the target's whole view; a phone, the painting's whole height about him
  // and the pearl (PLATE.toward), never past the painting's sides
  const plateView = () => {
    if (!tall()) return [SC.W / 2, SC.H / 2];
    const w = SC.win.h > 0 ? (SC.H * SC.win.w) / SC.win.h : SC.H * 0.46;
    return [Math.max(w / 2, Math.min(SC.W - w / 2, PLATE.toward[0])), SC.H / 2];
  };
  // he kneels where the target's boy kneels, at his size: his own KneelHold at its held end (else the made KneelRaise,
  // else Kneel), turned to the side as the boy kneels; his kneel measured, and he is sized and moved so that his middle
  // lands on the boy's and he kneels the boy's height (in two short steps of game time, under the paper)
  const kneelAtBoy = async () => {
    hero.carry?.(false);
    hero.place(discNav, spot.x, spot.z, FACE_LEFT, sea);
    if (hero.root) hero.root.rotation.y = FACE_LEFT;
    setScale(tk.size);
    const clip = hero.has?.('KneelHold') ? 'KneelHold' : raiseClip() || (hero.has?.('Kneel') ? 'Kneel' : null);
    tk.kneel = !!clip;
    dbg.kneel = tk.kneel;
    dbg.raise = clip;
    if (clip) {
      hero.play(clip, { fade: 0.05 });
      const Q = hero.posing;
      if (Q) {
        // (at once at its held last frame: under the paper there is no kneeling down to watch)
        Q.w = 1;
        Q.fade = 0.01;
        Q.action.setEffectiveWeight(1);
        Q.action.time = Math.max(0, Q.action.getClip().duration - 1 / 120);
      }
    } else hero.act();
    tk.holdAt = -10; // (the light in his cupped hands, at once)
    await wait(E, 0.1);
    if (hero.model && hero.root) {
      hero.root.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(hero.model, true);
      const k = hero.root.scale.x / scale0;
      const hk = (bx.max.y - bx.min.y) / k; // (his kneel's height at his own size, metres)
      const px1 = (hk * focal) / Math.max(1, depthOf(hero.pos));
      const size1 = Number.isFinite(px1) && px1 > 2 ? TI.boy.h / px1 : tk.size;
      dbg.kneelShare = +(hk / height0).toFixed(3);
      // (his middle where the target's boy's is: the shape's middle across, not his feet; at the size he is going to)
      const mid = SC ? SC.toPixel((bx.min.x + bx.max.x) / 2, hero.pos.y, (bx.min.z + bx.max.z) / 2) : null;
      const f0 = SC ? SC.toPixel(hero.pos.x, hero.pos.y, hero.pos.z) : [0, 0];
      const dxThen = (mid ? mid[0] - f0[0] : 0) * (size1 / tk.size);
      const shiftPx = (TI.boy.box[0] + TI.boy.box[2]) / 2 - (TI.boy.x + dxThen);
      const right = new THREE.Vector3(1, 0, 0).applyQuaternion(shot.cam.quaternion).setY(0).normalize();
      const to = hero.pos.clone().addScaledVector(right, (shiftPx * depthOf(hero.pos)) / focal);
      dbg.centre = { dxThen: +dxThen.toFixed(1), shiftPx: +shiftPx.toFixed(1) };
      tk.size = size1;
      setScale(size1);
      hero.place(discNav, to.x, to.z, FACE_LEFT, sea);
    }
    await wait(E, 0.05);
  };
  // (where he kneels and how big, painting px, for the test against the target's boy)
  const kneelMeasure = () => {
    if (!hero.model || !hero.root) return;
    hero.root.updateMatrixWorld(true);
    const bx = new THREE.Box3().setFromObject(hero.model, true);
    const f = SC ? SC.toPixel(hero.pos.x, hero.pos.y, hero.pos.z) : [0, 0];
    const top = SC ? SC.toPixel(hero.pos.x, bx.max.y, hero.pos.z) : [0, 0];
    const lp = SC ? SC.toPixel(lightAt.x, lightAt.y, lightAt.z) : [0, 0];
    const md = SC ? SC.toPixel((bx.min.x + bx.max.x) / 2, hero.pos.y, (bx.min.z + bx.max.z) / 2) : [0, 0];
    dbg.kneelPx = { feet: [+f[0].toFixed(1), +f[1].toFixed(1)], mid: +md[0].toFixed(1), h: +(f[1] - top[1]).toFixed(1), light: [+lp[0].toFixed(1), +lp[1].toFixed(1)], lightPx: dbg.lightPx, scale: dbg.scale, pose: dbg.raise, cup: dbg.cupAt };
  };
  let V = null; // (the paper)
  let PLT = null; // (the plate)
  // The beat, from the paper coming to the paper lifting on play (async; the frame loop below leaves the frame to it
  // while it runs). Without a shot camera or the plate's file: he is set kneeling at the boy's place, no paper.
  const plateBeat = async () => {
    V = paper(E);
    dbg.veil = V.state;
    try {
      PLT = SC?.on
        ? await platePainting(E, null, {
            img: 'src/scenes/coils/paint/target.jpg',
            plateImg: PLATE.img,
            mode: 'backdrop',
            name: 'pearl-plate',
            scene,
            desk: { push: 0.04, at: PLATE.toward },
            hold: PLATE.hold,
            least: PLATE.least,
            inSec: 0.02, // (under the paper: no dissolve)
            outSec: 0.02,
            backSec: 0.01,
            presses: () => H.acts(), // (the moment catches the presses: hands().catchActs)
            hidden: async () => {
              pieces(false);
              await kneelAtBoy();
              // (the frame: wide, the target's whole view; a phone, the painting's whole height about where the take's
              // frame was, from where the slice eases to him and the pearl)
              if (SC) SC.lean(plateView(), 1, 1); // (the view the frame eased to before the dark: judge round 1)
              await wait(E, 0.1);
              snap();
              await V.down();
            },
            beforeOut: async () => {
              // (look 2: no dip here. The judge saw this dip as "a second full black frame cut into the middle of the
              // hold" (the live view after it was the plate's picture again), then the ending's ink as "a large dark
              // diagonal ghost band". Now the plate stays while the moment ends on it: J 61, he rises, the light goes
              // into the worn pearl (the frame loop, from tk.after); then the ONE dip out, and the moment ends under
              // it wholly dark: nothing live shows until it has)
              tk.after = tp;
              dbg.beat = 'after';
              if (!dbg.kneelPx) kneelMeasure();
              await new Promise((res) => {
                const st = every(E, () => phase === 'end' && (st(), res()));
              });
              await V.up();
              tk.dark = true;
              dbg.dark = true;
            },
          })
        : null;
    } catch (e) {
      console.warn('coils: the plate did not come; he kneels at the boy\'s place without it', e);
      PLT = null;
    }
    if (!PLT) {
      await kneelAtBoy();
      hollow.userData.u.k.value = 1;
      frameTake();
      snap();
      return;
    }
    dbg.plate = PLT.state;
    dbg.plateMode = PLT.mode;
    tk.P = PLT.state;
    H.catchActs(true);
    await V.up();
    await PLT.play();
    PLT?.dispose();
    PLT = null;
    // (look 2: the dip stays up: the moment ends under it, and it lifts only once the place is back (the end, below))
  };

  const stop = every(E, (dt) => {
    tAll += dt;
    tp += dt;
    dbg.phase = phase;
    E.camera.getWorldQuaternion(camQ);
    backStep(dt);
    // (12-14 night, places B's random walks: 6 of 80 ended off the floor. The story's jump stays live here (story.js
    // sets J.enabled every step, over ch5's setup that turns it off), and in the air his floor is the jump's own, the
    // place's whole whirl: a jump could land him beside the path, his spot on one of the place's triangles. Once down
    // he is put back on the moment's own floor: where he stands if it is under him, else at the path's nearest point.
    // From the press on, no jump at all: hero.acting is held a hair above 0 (jump.js takes off only at 0; under 0.12 his
    // Act pose is not played))
    const ownFloor = ch.nav === nav || ch.nav === discNav ? ch.nav : null; // (null: in the air, the jump's floor)
    if (ownFloor && hero.at && hero.navOf !== ownFloor) {
      const L = ownFloor.locate(hero.pos.x, hero.pos.z, hero.pos.y);
      if (L) (hero.at = L), (hero.navOf = ownFloor), hero.pos.set(L.x, L.y, L.z);
      else if (ownFloor === nav) {
        const q = P.pts[P.near(hero.pos.x, hero.pos.z, hero.pos.y, Math.max(0, idx))];
        hero.place(nav, q.x, q.z, hero.facing, q.y);
      } else hero.place(ownFloor, hero.pos.x, hero.pos.z, hero.facing, hero.pos.y);
      dbg.relanded = (dbg.relanded || 0) + 1;
    }
    if (phase === 'take' || phase === 'end') hero.acting = Math.max(hero.acting || 0, 0.1);

    // the path is drawn out from the rock to the pearl (3.5..7.5 s)
    line.u.reveal.value = P.feet + (P.length - P.feet + 4) * smooth(3.5, 7.5, tAll);
    if (!freed && tAll >= 4.5) {
      freed = true;
      H.still(false);
      phase = 'walk';
      tp = 0;
    }
    if (!told && tAll >= 4.8) {
      told = true;
      say(OWN.spiralHow.t, 5);
    }
    for (const m of marks) if (!m.gone && tAll >= m.until) (m.gone = true), m.mk.fade(0.6);

    // where he is along it
    idx = P.near(hero.pos.x, hero.pos.z, hero.pos.y, idx);
    const s = P.pts[idx].s;
    dbg.s = +s.toFixed(1);
    dbg.pearlAt = { x: +C.x.toFixed(2), z: +C.z.toFixed(2), reach: +(R + TAKE_REACH).toFixed(2) };
    line.u.hero.value = s;
    const dPearl = Math.hypot(hero.pos.x - C.x, hero.pos.z - C.z) - R;
    dbg.dist = +dPearl.toFixed(2);

    // why not straight: whoever heads across the coils for the pearl is carried round by them, along the way; the
    // frame holds still and the coil is seen to move under him: its ink streams along, drawn out behind him
    // (12-15, the phone stranger who never closed in: the path is 2.6 m wide between bare gaps, and a push toward the
    // pearl runs across it, into its edge, where the wall slid him BACK along the path as often as on. So a push that
    // is not backward along the path, or that has a component toward the pearl, carries him along it inward at a
    // run's pace, whatever his own sliding does: what his step did against the way is undone, and his own step
    // forward counts when it is more. Walking the path as it runs is his own: nothing is added.)
    let pushing = false;
    if (phase === 'walk') {
      const own = { x: hero.pos.x - prevX, z: hero.pos.z - prevZ };
      const mv = E.input.move();
      let railed = false, heldNow = false;
      heldNow = !!(mv && mv.k > 0.2 && (mv.x || mv.y));
      if (mv && mv.k > 0.2 && (mv.x || mv.y) && hero.at && prevAt && Math.hypot(own.x, own.z) < 1) {
        const yaw = SC?.yaw ?? 0;
        const wx = Math.cos(yaw) * mv.x - Math.sin(yaw) * mv.y;
        const wz = -Math.sin(yaw) * mv.x - Math.cos(yaw) * mv.y;
        const wl = Math.hypot(wx, wz) || 1;
        inward.set(C.x - hero.pos.x, 0, C.z - hero.pos.z).normalize();
        const pt = P.pts[idx];
        const along = (wx * pt.tx + wz * pt.tz) / wl; // (his push along the path, inward = +)
        const toward = (wx * inward.x + wz * inward.z) / wl;
        const V = CARRY_SPEED * mv.k;
        const comp = (own.x * pt.tx + own.z * pt.tz) / Math.max(dt, 1e-4); // (his own pace along the path, m/s)
        // (a push that gains no ground along the path in 1 s, wall or backward alike: the coils take him on, the way a push that goes
        // against them is only stubbornness: backing out along the path stays his own while he moves)
        if (pt.s > sBest + 0.3) (sBest = pt.s), (stall = 0);
        else stall += dt;
        if (stall > 1) forcedT = 2.5;
        forcedT = Math.max(0, forcedT - dt);
        const rail = (forcedT > 0 || along > (carried > 0.3 ? -0.995 : -0.93) || toward > 0.3) && dPearl > TAKE_REACH - 0.1 && idx < P.pts.length - 2;
        pushing = rail && comp < 0.6 * V; // (what is seen: the ink streaming; his own walk along the path shows none)
        railed = rail;
        if (rail) {
          carried += dt;
          // (his own step is taken back and made again as the path's: along it the carry's pace, or his own if more;
          // across it his own, so he may still stand to either side of the strip. Left as it was, the wall slid him
          // back along the edge of a bend as fast as the carry went on: he stood still, 'carried' counting)
          const v = Math.max(V * smooth(0, 0.4, carried), comp);
          const lat = own.x * -pt.tz + own.z * pt.tx; // (his own way across: the path's left normal (-tz, tx))
          Object.assign(hero.at, prevAt);
          ch.nav.move(hero.at, pt.tx * v * dt - pt.tz * lat, pt.tz * v * dt + pt.tx * lat);
          hero.pos.set(hero.at.x, hero.at.y, hero.at.z);
          if (pushing) dbg.carried = +(dbg.carried + dt).toFixed(2);
          const rr = Math.max(2, Math.hypot(hero.pos.x - C.x, hero.pos.z - C.z));
          if (pushing) seaInk.u.carry.value -= (dt * (0.6 + 1.6 * V)) / rr;
          if (pushing) wk.u.flow.value += dt * (0.8 + 2.2 * V);
          if (pushing && !toldCarry && carried > 0.6) {
            toldCarry = true;
            say('the coils carry you round; walk them', 4);
            dbg.toldCarry = true;
          }
        }
      }
      if (!heldNow) (stall = 0), (forcedT = 0), (sBest = P.pts[idx].s);
      if (!railed) carried = Math.max(0, carried - dt * 2);
    }
    prevX = hero.pos.x;
    prevZ = hero.pos.z;
    if (hero.at) prevAt = { ...hero.at };
    carryK += ((pushing ? 1 : 0) - carryK) * (1 - Math.exp(-dt * (pushing ? 3 : 1.2)));
    seaInk.u.hero.value.set(hero.pos.x, sea, hero.pos.z);
    seaInk.u.carryOn.value = 0.9 * carryK;
    wk.u.on.value = carryK;
    wk.u.hero.value = s;
    if (carryK > 0.02) wk.u.flow.value += dt * 0.6;

    // the frame
    if (SC && phase !== 'take' && phase !== 'end') {
      const want = wantFrame(phase === 'calm' || tAll < 5.5 ? 'calm' : 'walk');
      // (held while he is carried: but on a phone only so far as keeps him in the middle third)
      let holdWant = carryK > 0.05 ? 1 : 0;
      if (cam.set) {
        const hx = heroPx().x;
        const ww = cam.wh * fullOf().a;
        if (Math.abs(hx - cam.x) > ww * (tall() ? 0.12 : 0.26)) holdWant = 0;
      }
      holdFrame += (holdWant - holdFrame) * (1 - Math.exp(-dt * 4));
      frameTo(want, dt, phase === 'calm' ? 2 : tall() ? PHONE_RATE : WIDE_RATE);
      // (the pearl kept in the window with him (shotCam.hold): always on a wide screen; on a phone while the two fit in
      // its slice, so that it never asks for a band of its own and he stays findable)
      if (phase === 'walk') {
        let want = !tall();
        if (!want) {
          const hp = heroPx();
          const rp = (R * focal) / Math.max(1, depthOf(P0));
          const span = Math.max(hp.x, pearlPx[0] + rp) - Math.min(hp.x, pearlPx[0] - rp);
          // (against the slice the moment asks for, not the window the hold has widened: else the hold feeds itself and
          // he shrinks to a speck)
          const askW = (cam.wh || SC.win.h) * fullOf().a;
          want = span < askW * (pearlHeld ? 0.8 : 0.66);
          // (and never so wide, with the hold's own margins (0.05 of the painting's height a side), that the camera
          // would lay a band for it: 12-14, no band on a phone)
          if (want && span + 0.1 * SC.H > fullOf().w * 0.95) want = false;
        }
        if (want !== pearlHeld) {
          pearlHeld = want;
          SC.hold?.(want ? [{ x: C.x, y: sea, z: C.z, h: 2 * R }] : null);
        }
        dbg.pearlHeld = pearlHeld;
      }
    }
    // (how big he stands, and where, while walking: for the test and the notes)
    if (SC && phase === 'walk' && tAll > 7) {
      const hp = heroPx();
      const w = SC.win;
      share.frames++;
      share.min = Math.min(share.min, hp.hh / w.h);
      share.minPx = Math.min(share.minPx, (hp.hh * screenH()) / w.h);
      if (Math.abs(hp.x - (w.x + w.w / 2)) > w.w / 4) share.offMid++; // (round 2: the middle half, the camera slower)
      // (the pearl wholly in what is seen: its two sides and its top)
      const rq = R * 0.98;
      if (SC.inView?.(C.x - rq, sea + R, C.z, 0) && SC.inView?.(C.x + rq, sea + R, C.z, 0) && SC.inView?.(C.x, sea + 2 * rq, C.z, 0)) share.pearlIn = (share.pearlIn || 0) + 1;
      dbg.share = { min: +share.min.toFixed(3), minPx: +share.minPx.toFixed(1), frames: share.frames, offMid: share.offMid, pearlIn: share.pearlIn || 0, now: +(hp.hh / w.h).toFixed(3) };
    }

    // near the pearl: the press is ours
    // (the path's end counts as near too: it ends about at the reach, and a step short of it must not leave him waiting)
    const near = phase === 'walk' && (dPearl < TAKE_REACH || idx >= P.pts.length - 2);
    // (from the press on the presses stay the moment's: the plate's hold ends on one; release() gives them back)
    if (near !== dbg.near && (phase === 'walk' || near)) H.catchActs(near);
    dbg.near = near;
    showTake(near);
    if (near) {
      prompt(E, 'take the pearl');
      if (H.acts() > 0) {
        phase = 'take';
        tp = 0;
        H.still(true);
        prompt(E, null);
        showTake(false);
        hero.facing = Math.atan2(C.x - hero.pos.x, C.z - hero.pos.z);
        if (pearlHeld) (SC?.hold?.(null), (pearlHeld = false));
        // (a floor round the middle from now: the boy's place is on it)
        ch.nav = discNav;
        hero.place(discNav, hero.pos.x, hero.pos.z, hero.facing, sea);
        tk = {
          cam0: { x: cam.x, y: cam.y, wh: cam.wh || SC?.win.h || 816 },
          // (his size at the target's: the target's boy kneels TI.boy.h px tall; his kneel's share of his height is
          // guessed, then measured under the plate's paper)
          size: TI.boy.h / Math.max(1, KNEEL_GUESS * ((height0 * focal) / Math.max(1, depthOf(spot)))),
          trail: [],
        };
        dbg.took = true;
        dbg.beat = 'thin';
        // (he reaches for it: his own Take clip, where he has one)
        if (hero.has?.('Take')) hero.play('Take', { fade: 0.25 });
        light.visible = true;
        hole.userData.u.op.value = 1; // (under the pearl's card, which shows the same pearl: seen as it thins)
        S.breath('in', 2.2, 0.6);
        S.bell(784, 0.1);
      }
    }

    // the take (seconds from the press)
    if (phase === 'take') {
      const T1 = tp;
      // 2. the taking: over about a second the pearl's light gathers into his hands (the light swells there, in his
      // hands, as the pearl whitens and fades away)
      const kG = smooth(0.15, 1.25, T1);
      // (12-14 night, the coordinator: the great pearl lingered as a large pale glassy ball over the hollow, the earlier
      // judges' "chrome ball", while it whitened at full size. Now it gathers at once: it shrinks to the light's size and
      // goes to his hands over SHRINK s, softening into the warm light, and is gone as the light in his hands takes over)
      const kS = smooth(0, SHRINK, T1);
      pl.u.white.value = 0.35 * smooth(0.0, SHRINK, T1);
      pl.u.op.value = 1 - smooth(SHRINK * 0.4, SHRINK * 1.2, T1);
      pl.u.glow.value = 1 + 0.6 * Math.sin(Math.PI * smooth(0, SHRINK * 1.2, T1));
      handsAt(lightAt, tk.rose ? smooth(tk.rose, tk.rose + 0.6, T1) : 0, tk.holdAt != null ? smooth(tk.holdAt + 0.6, tk.holdAt + CUP.still, T1) : 0);
      palmAt(bonePos);
      light.position.copy(lightAt);
      light.quaternion.copy(camQ);
      // (it swells past its size, then settles; its card's size in painting px, at the target's light's size and half again)
      const swell = kG < 1 ? 0.15 + 1.15 * Math.sin((Math.PI / 2) * kG) * (1 + 0.25 * Math.sin(Math.PI * kG)) : 1.15 - 0.15 * smooth(1.25, 1.9, T1);
      const lpx = swell * LIGHT_SCALE * light.userData.px;
      const lw = (lpx * Math.max(1, depthOf(lightAt))) / focal;
      light.scale.set(lw, lw, 1);
      if (kS < 1) {
        // (the card's pearl is 1/1.5 of it: at the end of its gathering, the pearl the light card's own size)
        const rTo = Math.max(0.02, lw / 3);
        pl.mesh.scale.setScalar(R * Math.pow(rTo / R, kS));
        pl.mesh.position.copy(P0).addScaledVector(shot.fwd, -R).lerp(lightAt, kS);
      }
      dbg.pearlR = +pl.mesh.scale.x.toFixed(3);
      light.userData.u.op.value = smooth(0.1, 0.6, T1) * (tk.worn == null ? 1 : 1 - smooth(tk.worn, tk.worn + 0.7, T1));
      dbg.light = +light.userData.u.op.value.toFixed(2);
      dbg.lightPx = +lpx.toFixed(1);
      line.u.fade.value = 1 - smooth(0.6, 2.2, T1);
      // (the light against his right hand bone, every frame once it is in his hands: the test reads its last half second
      // before the worn pearl shows; in metres at his own size)
      if (tk.worn == null && kG >= 1) tk.trail.push([+T1.toFixed(3), +(lightAt.distanceTo(bonePos) / (hero.root ? hero.root.scale.x / scale0 : 1)).toFixed(3)]);

      // 3. the key beat, its plate: once he has lifted it, paper, and under it the plate with him kneeling in it
      // (plateBeat, above); the frame is the plate's while it runs
      if (T1 >= PLATE.at && tk.plateAt == null) {
        tk.plateAt = T1;
        dbg.beat = 'plate';
        plateBeat()
          .catch((e) => console.warn('coils: the plate', e))
          .finally(() => {
            if (tk.after == null) {
              tk.after = tp;
              dbg.beat = 'after';
            }
            if (!dbg.kneelPx) kneelMeasure();
          });
      }
      if (SC) {
        holdFrame = 0;
        if (tk.plateAt == null) {
          // (from the press's frame to the plate's own view, eased: wide, the target's whole view; a phone, the
          // painting's whole height about him and the pearl, where the plate holds it)
          const e = smooth(0, PLATE.open, T1);
          const to = plateView();
          SC.lean([tk.cam0.x + (to[0] - tk.cam0.x) * e, tk.cam0.y + (to[1] - tk.cam0.y) * e], 1, Math.min(1, (tk.cam0.wh + (SC.H - tk.cam0.wh) * e) / SC.H));
          dbg.open = +e.toFixed(3);
        }
        else if (tk.after != null) {
          // (look 2: while the plate still shows, the frame stays where the hold left it)
          if (!PLT) frameTake();
        }
        else if (tk.P?.phase === 'hold') {
          if (!tk.heldAt) {
            tk.heldAt = T1;
            dbg.beat = 'held';
            kneelMeasure();
          }
          // (a phone: the slice at the painting's whole height eases to him and the pearl over PLATE.ease s, holds, and
          // eases back by the hold's end; its height kept, only x moves)
          if (tall()) {
            if (!tk.g) {
              const w0 = SC.win;
              tk.g = { c: [w0.x + w0.w / 2, w0.y + w0.h / 2], to: PLATE.toward[0], close: Math.min(1, w0.h / SC.H) };
              dbg.glanceFrom = [w0.x, w0.y, w0.w, w0.h].map(Math.round);
            }
            const t = tk.P.held;
            const e = smooth(0, 1, t / PLATE.ease) * (1 - smooth(0, 1, (t - (PLATE.hold - PLATE.ease)) / PLATE.ease));
            dbg.glance = +e.toFixed(3);
            SC.lean([tk.g.c[0] + (tk.g.to - tk.g.c[0]) * e, tk.g.c[1]], 1, tk.g.close);
          }
        }
      }
      // 4. a beat after the paper lifts on play: J 61, he rises, the light goes into the worn pearl
      if (tk.after != null) {
        if (T1 >= tk.after + PLATE.rise && !tk.rose) {
          tk.rose = T1;
          dbg.beat = 'rise';
          for (const f of NAME_NOTES) S.sing(f, 5, 0.07);
          if (o.lines !== false) E.ui.card(LINES.pearl, 7);
          // (his own KneelRise back up where he knelt in KneelHold, then his own moving)
          if (tk.holdAt != null && hero.has?.('KneelRise')) hero.play('KneelRise', { fade: 0.3 }).then(() => hero.unpose?.(0.3));
          else hero.unpose?.(0.8);
        }
        if (tk.rose && T1 >= tk.rose + 1.2 && tk.worn == null) {
          tk.worn = T1;
          const last = tk.trail.filter(([t]) => t >= T1 - 0.5);
          dbg.wearDist = palm ? Math.max(...last.map(([, d]) => d)) : null;
          dbg.handTrail = { frames: last.length, max: dbg.wearDist, first: tk.trail[0], all: tk.trail.length };
          import('../wear.js').then(({ wear }) => wear(E, 'pearl', true)).then((ok) => void (dbg.worn = !!ok));
        }
        if (tk.rose && T1 >= tk.rose + 4.2) {
          phase = 'end';
          tp = 0;
        }
      }
    }

    // the end: ink spreads from the pearl's empty place across the picture, bleeding into the paper
    if (phase === 'end') {
      light.userData.u.op.value = 0;
      // (look 2: with the plate the moment ends under its one dip out, wholly dark; no ink spreads over the picture)
      if (PLT || tk?.dark) {
        if (tk?.dark) ended = true;
        return;
      }
      if (!wash) {
        wash = endWash(shot, T, [PEARL.u, PEARL.v], C.clone().setY(sea + R).sub(shot.cam.position).dot(shot.fwd) - 2);
        lay(E, 'over', wash.mesh);
      }
      // (its reach measured on the window shown: from nothing to the frame's farthest corner, then a little past)
      if (wash.reach == null) {
        const w = SC?.win || { x: 0, y: 0, w: shot.size[0], h: shot.size[1] };
        const [px, py] = pearlPx;
        wash.reach = Math.max(...[[w.x, w.y], [w.x + w.w, w.y], [w.x, w.y + w.h], [w.x + w.w, w.y + w.h]].map(([x, y]) => Math.hypot(x - px, y - py))) / shot.size[1];
      }
      // (the blot is a little under 0.8 of its card across: the card made wide enough that, grown, it covers the frame)
      wash.u.size.value = Math.max(0.3, wash.reach * 2.6);
      const k = smooth(0, 3.2, tp);
      wash.u.r.value = Math.pow(k, 0.8);
      wash.u.full.value = smooth(2.7, 3.4, tp);
      if (tp >= 3.4) ended = true;
    }
  });

  /* ───────── the end ───────── */
  await new Promise((res) => {
    const st = every(E, () => {
      if (ended) {
        st();
        res();
      }
    });
  });
  const dark = !!tk?.dark; // (look 2: under the dip, wholly dark)
  if (o.back !== false) await fade(E, 0, dark ? 0 : 0.4); // (the look's own fade, under the wash that already covers the picture)
  stop();
  E.look?.backlit?.(0);
  pieces(true);
  if (!dark) V?.clear();
  if (PLT) PLT.dispose();
  hero.acting = 0;
  SC?.lean?.(null);
  if (pearlHeld) SC?.hold?.(null);
  H.catchActs(false);
  prompt(E, null);
  H.release();
  for (const m of marks) m.mk.remove();
  // the painting as the moment leaves it: the pearl gone, the target's hollow where it lay
  hole.userData.u.op.value = 1;
  hollow.userData.u.k.value = 1;
  for (const g of [group, standing, lightLayer, walk, wash?.mesh, discMesh]) {
    if (!g) continue;
    g.removeFromParent();
    g.traverse((x) => {
      if (!x.isMesh) return;
      x.geometry.dispose();
      x.material.dispose();
    });
  }
  // (the place's own floor again; he is placed on it below, from his own point where it is under him (nav.nearest
  // finds the point itself first); hero.update's own net finds his spot again too)
  ch.nav = nav0;
  hero.unpose?.(0.3);
  setScale(1);
  hero.height = height0;
  if (o.back !== false) {
    hero.place(nav0, feet.x, feet.z, facing0, feet.y);
    if (o.fadeIn !== false) await fade(E, 1, dark ? 0 : 1.0); // (fadeIn: false leaves the picture under the ink for the caller)
  } else hero.place(nav0, hero.pos.x, hero.pos.z, hero.facing, hero.pos.y);
  // (look 2: the dip lifts on the place; with fadeIn false the picture stays shut under it, and the dip goes at once)
  if (dark) {
    if (o.back !== false && o.fadeIn === false) V?.clear();
    else await V?.down();
  }
  dbg.phase = 'done';
  const seconds = +(E.state.t - t0).toFixed(1);
  dbg.seconds = seconds;
  return { seconds };
}
