/*
 * The Pearl: the engine (M0). It owns what every chapter shares: the renderer and its draw scale, the picture
 * (picture.js), the hands (input.js), the hero (hero.js) and the follow camera (camera.js), things you can act on,
 * the words on screen (ui.js), saved progress (save.js), and the fade from one chapter to the next.
 *
 * A chapter is one module in chapters/, whose default export makes an object:
 *   name, scene                    its THREE.Scene (with its own lights)
 *   nav                            the walkable floor (nav.js), made from the `walk` mesh in its GLB
 *   blocks                         meshes the camera may not pass (named block* in its GLB)
 *   spawn: { x, z, facing }        where the hero arrives
 *   light                          optional, with follow(pos) (light.js)
 *   load()                         once, before it is first entered (fetch and build)
 *   enter(from), update(dt), leave(to)
 *
 *   shot                           optional: a fixed eye ({ eye, target, focal, principal, size } as chapters/place.js
 *                                  works it out, or { eye, target, fov_h, shift } by hand). The camera then stands
 *                                  there and never moves, and the frame is a window on that eye's whole picture which
 *                                  follows the hero (camera.js, makeShotCam; BUILD.md, "A scene as a shot")
 *
 * Address switches: ?at=<chapter> starts there, and any other name is a place by its files (assets/places/<name>.glb
 * and .json, chapters/place.js); ?webgl forces the WebGL 2 path; ?debug shows numbers and the walk
 * mesh; ?test uses the test save slot (save.js). The picture is the game's look, ink and wash on paper (look.js,
 * wash.js); ?look=film or ?look=ink draws in one of the two other candidates, ?look=plain the bare M0 picture.
 * The figure is the prince; ?hero=standin gives the grey mannequin.
 * Debug handle: window.__g (see the bottom of this file).
 */
import * as THREE from 'three/webgpu';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { makePicture } from './picture.js';
import { makeInput } from './input.js';
import { makeFollowCam, makeShotCam } from './camera.js';
import { makeHero, SPEED } from './hero.js';
import { loadMoves } from './moves.js';
import { makeUI } from './ui.js';
import { makeSave } from './save.js';
import { ahead } from './ahead.js';

const $ = (id) => document.getElementById(id);
const NOMOVE = { x: 0, y: 0, mode: 'run', k: 0 };
const NOTURN = { yaw: 0, pitch: 0 };

export async function makeEngine() {
  const params = new URLSearchParams(location.search);
  const DEBUG = params.has('debug');
  const TEST = params.has('test');
  if (DEBUG) document.body.classList.add('debug');
  const ui = makeUI();
  addEventListener('error', (e) => ui.error(e.error || e.message));
  addEventListener('unhandledrejection', (e) => ui.error(e.reason));

  /* ───────── renderer and draw scale ───────── */
  const canvas = $('view');
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, forceWebGL: params.has('webgl') });
  await renderer.init();
  const backend = renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl';
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap; // (r187's WebGPU renderer has no PCFSoft: softness is shadow.radius)
  renderer.info.autoReset = false;

  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 300);
  const picture = makePicture(renderer, camera);

  // A pixel budget keeps a big window from costing too much; a phone draws at up to twice its CSS pixels (a phone's
  // 390 x 844 at 2x is 1.3 million pixels, under the budget). The budget falls when frames come slowly.
  const BUDGET = 2.4e6;
  let budget = BUDGET;
  let PR = 1;
  const prFor = (w, h) => Math.max(0.5, Math.min(devicePixelRatio || 1, 2, Math.sqrt(budget / (w * h))));
  // about 40 degrees up a wide window; a tall one gets more, so the hero's surroundings still fit across.
  // A place may ask for its own lens while he is in it (E.lens, place.js "camera": { fov, rise }): the angle up a
  // wide window, and the picture raised by a share of its height as a painter's viewpoint is (the eye's level then
  // lies below the middle: a level camera shows the roof of a tall room and still the floor under his feet).
  // The rise asked for is the most it is raised: it gives way where it would put his feet below the picture (fitRise)
  let lens = null;
  let rose = 0; // the rise in force
  let roseSnap = true; // the next fit takes its value at once (arriving, a teleport), not eased
  const FEET = 0.95; // his feet are kept above this share of the way down the picture
  const fovFor = (aspect) => {
    const f = lens?.fov ?? 40;
    return aspect >= 1 ? f : Math.min(f * 1.55, f / Math.sqrt(aspect));
  };
  function lensUp() {
    if (shot && !held) return shotCam.snap(hero, screenShape); // (a scene's fixed eye makes its own projection)
    camera.fov = fovFor(camera.aspect);
    // (the rise is kept as the camera's own view offset, so that whoever rebuilds the projection keeps it: the
    // renderer does at its first frame. setViewOffset takes the picture's shape from its first two numbers, so they
    // are the shape and 1)
    if (rose) camera.setViewOffset(camera.aspect, 1, 0, -rose, camera.aspect, 1);
    else if (camera.view?.enabled) camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  // A raised lens gives way where it would put his feet below the picture: the camera's arm shortened by a wall,
  // the player's own zoom or tilt, a step down. Each frame the rise is the lens's own, or what keeps his feet FEET
  // of the way down, whichever is less; eased, so that the picture does not jump. (Where his feet are with no rise:
  // from the camera's own axes, so that the offset in force does not enter it. A lowered lens is left alone.)
  const _fwd = new THREE.Vector3();
  const _up = new THREE.Vector3();
  const _to = new THREE.Vector3();
  function fitRise(dt) {
    if (shot) return;
    const full = lens?.rise ?? 0;
    let want = full;
    if (full > 0) {
      _fwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
      _up.set(0, 1, 0).applyQuaternion(camera.quaternion);
      _to.copy(hero.pos).sub(camera.position);
      const depth = _to.dot(_fwd);
      if (depth > 0.3) {
        const share = 0.5 - _to.dot(_up) / depth / Math.tan((camera.fov * Math.PI) / 360) / 2;
        want = Math.min(full, Math.max(0, FEET - share));
      } else want = 0;
    }
    let r = roseSnap ? want : rose + (want - rose) * (1 - Math.exp(-dt * 6));
    roseSnap = false;
    if (Math.abs(r - want) < 5e-4) r = want;
    if (r !== rose) {
      rose = r;
      lensUp();
    }
  }
  function resize() {
    const w = innerWidth;
    const h = innerHeight;
    if (w < 8 || h < 8) return; // (a hidden pane can report no size: keep the last good one)
    PR = prFor(w, h);
    renderer.setPixelRatio(PR);
    renderer.setSize(w, h, false);
    screenShape = w / h;
    camera.aspect = w / h;
    if (hero) lensUp();
    else camera.updateProjectionMatrix();
  }
  // (what is drawn where nothing is: nothing at all, so that a scene's painting shows there: picture.js, buildShot.
  // A chapter with a background colour of its own is cleared to that, whole)
  renderer.setClearColor(0x000000, 0);
  let screenShape = 1; // the screen's width over its height
  let shot = null; // the fixed eye of the chapter on screen (ch.shot), or null: the follow camera
  let hero = null;
  const shotCam = makeShotCam(camera);
  resize();
  addEventListener('resize', resize);

  /* ───────── state ───────── */
  const state = { t: 0, frame: 0, rafFrames: 0, hold: false, busy: false, acts: 0, used: 0, calls: 0, tris: 0, started: performance.now() };
  const touchUI = () => document.body.classList.contains('touch');
  const input = makeInput({ canvas, now: () => state.t, touchUI: touchUI() });
  const save = makeSave(TEST);
  const cam = makeFollowCam(camera);
  const loader = new GLTFLoader();
  // The figure is the prince as the character session has him (assets/practice/hero.glb, until assets/hero/ holds
  // one); ?hero=standin loads the grey mannequin the engine was first built on (?hero=practice: the prince, as ever).
  // His idle, walk and run are captured moves (moves.js) fitted to whichever figure loads; ?moves=own plays the clips
  // in the figure's own file instead
  const moves = params.get('moves') === 'own' ? null : await loadMoves();
  hero = await makeHero(params.get('hero') === 'standin' ? 'assets/standin/hero.glb' : 'assets/practice/hero.glb', { moves });
  // the camera aims at the figure by his own height (hero.js measures it from his model), not at a fixed height
  const AIM = 0.85;
  cam.shoulder = hero.height * AIM;
  // the look (look.js): ink and wash on paper unless the address says otherwise (?look=film | ink: the two other
  // candidates; ?look=plain: none, the bare M0 picture)
  const askedLook = params.get('look');
  const LOOK = ['film', 'ink', 'wash'].includes(askedLook) ? askedLook : askedLook === 'plain' ? null : 'wash';
  const look = LOOK ? (await import('./look.js')).makeLook(LOOK, { renderer, camera, picture }) : null;
  if (look) {
    look.dress(hero.model);
    look.decorate(hero);
  }

  const chapters = {};
  let ch = null;
  const usables = [];

  /* ───────── a held view, for pictures ───────── */
  // __g.view({ eye, target, fovH | fov, shiftY }): the camera stays where it is put, whatever the follow camera wants,
  // until __g.view(null). fovH is the angle across the picture (degrees); shiftY raises the picture as a painter's
  // viewpoint does (Blender's shift_y: a share of the picture's width), so a place can be shown from the very eye
  // of its painting.
  let held = null;
  function holdView() {
    const v = held;
    camera.position.set(v.eye.x, v.eye.y, v.eye.z);
    camera.up.set(0, 1, 0);
    camera.lookAt(v.target.x, v.target.y, v.target.z);
    camera.updateMatrixWorld();
    camera.fov = v.fovH ? (2 * Math.atan(Math.tan((v.fovH * Math.PI) / 360) / camera.aspect) * 180) / Math.PI : v.fov ?? fovFor(camera.aspect);
    if (camera.view?.enabled) camera.clearViewOffset(); // (a held view is its own: a place's rise is not added to it)
    camera.updateProjectionMatrix();
    if (v.shiftY) {
      camera.projectionMatrix.elements[9] = 2 * v.shiftY * camera.aspect;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
  }

  /* ───────── fades ───────── */
  const fade = { from: 1, to: 1, t0: 0, dur: 0, done: null };
  const fadeTo = (v, sec) =>
    new Promise((resolve) => {
      fade.done?.();
      Object.assign(fade, { from: picture.u.fade.value, to: v, t0: state.t, dur: sec, done: resolve });
    });

  /* ───────── things you can act on ───────── */
  /** Marks an object usable: { word, onAct(u), radius (m, from the hero's centre), facing (cosine, default 70 deg) }. */
  const usable = (object, o = {}) => {
    const u = { object, word: o.word ?? 'use', onAct: o.onAct, radius: o.radius ?? 1.5, cos: o.facing ?? Math.cos((70 * Math.PI) / 180) };
    usables.push(u);
    return u;
  };
  const wp = new THREE.Vector3();
  // where a usable thing is: the middle of its mesh's bounds (a GLB object's own origin may be anywhere)
  const centre = (o, out) => {
    if (o.geometry) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      return o.geometry.boundingBox.getCenter(out).applyMatrix4(o.matrixWorld);
    }
    return o.getWorldPosition(out);
  };
  function nearUsable() {
    let best = null;
    let bestD = Infinity;
    const fx = Math.sin(hero.facing);
    const fz = Math.cos(hero.facing);
    for (const u of usables) {
      centre(u.object, wp);
      const dx = wp.x - hero.pos.x;
      const dz = wp.z - hero.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > u.radius || Math.abs(wp.y - hero.pos.y) > 2.5) continue;
      if (d > 0.01 && (dx * fx + dz * fz) / d < u.cos) continue;
      if (d < bestD) (bestD = d), (best = u);
    }
    return best;
  }

  /* ───────── a place by its name ───────── */
  /**
   * A name that is not a registered chapter is a place by its files: assets/places/<name>.glb with <name>.json beside
   * it (chapters/place.js says what is in them). Registers it on first asking; null if there is no such place.
   */
  async function placeOf(name) {
    if (typeof name !== 'string' || chapters[name]) return chapters[name] ?? null;
    const mod = await import('./chapters/place.js');
    const info = await mod.readPlaceInfo(name);
    if (!info) return null;
    return (chapters[name] = { load: async () => ({ default: (E) => mod.default(E, name, info) }), ch: null });
  }

  /* ───────── a chapter's fixed eye ───────── */
  /**
   * The shot a chapter carries, with its numbers worked out, or null. A scene's is made by chapters/place.js; a test
   * chapter may write one by hand: { eye, target, fov_h, shift: [sx, sy], size: [W, H], window } (points as [x, y, z]
   * or { x, y, z }; size 1456 x 816 if left out).
   */
  function shotFor(c) {
    const sh = c?.shot;
    if (!sh || typeof sh !== 'object') return null;
    if (sh.eye?.isVector3 && sh.target?.isVector3 && Number.isFinite(sh.focal) && Array.isArray(sh.principal) && Array.isArray(sh.size)) return sh;
    const pt = (q) => (Array.isArray(q) && q.length >= 3 ? new THREE.Vector3(q[0], q[1], q[2]) : q && Number.isFinite(q.x) && Number.isFinite(q.z) ? new THREE.Vector3(q.x, q.y ?? 0, q.z) : null);
    const eye = pt(sh.eye), target = pt(sh.target);
    const [W, H] = Array.isArray(sh.size) && sh.size.length === 2 ? sh.size : [1456, 816];
    const fovH = sh.fov_h ?? sh.fovH;
    if (!eye || !target || !(Number.isFinite(sh.focal) || (fovH > 1 && fovH < 170))) return null;
    const focal = Number.isFinite(sh.focal) ? sh.focal : W / 2 / Math.tan((fovH * Math.PI) / 360);
    const shift = Array.isArray(sh.shift) ? sh.shift : [0, sh.shiftY ?? 0];
    const M = Math.max(W, H);
    // (worked out once, and kept on the chapter in place of what was written)
    return (c.shot = { ...sh, painting: null, size: [W, H], eye, target, focal, principal: Array.isArray(sh.principal) ? sh.principal : [W / 2 - (shift[0] || 0) * M, H / 2 + (shift[1] || 0) * M], window: sh.window ?? null });
  }
  let heldYaw = null; // the camera's yaw a held direction still goes by, after a change of scene; null: the camera's own
  // the rise (E.rise): the game's last picture, the frame climbing into bare, lit paper
  let riseK = 0, rising = null; // how far it is (0..1); the move in hand: { t, sec, from, to, done }
  const riseTo = (k) => {
    riseK = k;
    // (the light comes first and the frame climbs into it: it starts a fifth of the way in, eased at both ends. Had
    // they started together, a wide frame showed bare paper above the painting's top before the light was there)
    const c = Math.min(1, Math.max(0, (k - 0.2) / 0.8));
    shotCam.rise(c * c * (3 - 2 * c));
    picture.rise?.(k);
  };

  /* ───────── from one chapter to another ───────── */
  /** Goes to a chapter: fade out, leave, load once, enter, fade in. { instant } skips the fades. */
  const READY = params.get('ready') !== 'off'; // (?ready=off: to compare)
  let making = 0; // 1: the place in hand is not drawn yet, 2: nor does its time run
  async function go(name, o = {}) {
    if (state.busy) return false;
    state.busy = true;
    try {
      const reg = chapters[name] ?? (await placeOf(name));
      if (!reg) return false;
      if (ch && !o.instant) await fadeTo(0, 0.5);
      // (the studio's mark turns while a new place is fetched, on the paper between rooms or in the dark: index.html, #pp-wait)
      if (ch) document.body.dataset.wait = ui.veiled ? 'paper' : 'dark';
      const from = o.from ?? ch?.name ?? null;
      // (a direction held across the change keeps its meaning until every direction is let go: tick)
      if (ch && input.move().k > 0.05) heldYaw = heldYaw ?? (shot ? shotCam.yaw : cam.yaw);
      if (ch) {
        ch.leave?.(name);
        ch.scene.remove(hero.root);
      }
      usables.length = 0;
      picture.inkClear();
      ui.clearCards();
      ui.prompt(null);
      await ahead.open(name); // (its files, all at once or out of memory: ahead.js)
      if (!reg.ch) {
        const mod = await reg.load();
        inkFor = []; // (ink laid while it is made is its own)
        try {
          const made = mod.default(E);
          await made.load?.();
          look?.stage(made);
          reg.ch = made;
          for (const [obj, layer] of inkFor) inkOf(made.scene)[layer].add(obj);
        } finally {
          inkFor = null;
        }
      }
      // (again: while the new place was coming the frames went on, and each laid the old one's ink back, inkSync. The
      // light of the coils lay on the water at the shore, seen 2026-12-23)
      picture.inkClear();
      ch = reg.ch;
      ch.scene.add(hero.root);
      making = READY ? 1 : 0; // (not drawn until he and everyone are there and their paints are built: picture.ready)
      picture.setScene(ch.scene);
      // the chapter's eye: fixed (a scene's shot), or the follow camera
      held = null;
      // (a new scene starts with no rise: one in hand is over, and whoever waits on it is told)
      rising?.done();
      rising = null;
      riseTo(0);
      shot = shotFor(ch);
      if (shot) {
        shotCam.set(shot);
        shot.win = shotCam.win; // (the window in force, kept up to date there: the picture reads it each frame)
      } else shotCam.off();
      look?.enter?.(ch); // (a look may keep things per chapter: the wash look's light and air)
      if (DEBUG && ch.walkMesh) ch.walkMesh.visible = true;
      // where he arrives: where the caller says; else the mark the way in names, or this scene's mark for the scene
      // he comes from; else its spawn
      const sp = o.spawn || (o.arrive && ch.marks?.[o.arrive]) || (from && ch.marks?.[`from_${from}`]) || ch.spawn;
      hero.place(ch.nav, sp.x, sp.z, sp.facing ?? ch.spawn.facing ?? 0, sp.y ?? 0);
      cam.yaw = (sp.facing ?? 0) + Math.PI;
      cam.pitch = cam.restPitch;
      if (shot) shotCam.snap(hero, screenShape);
      else {
        cam.snap(hero, ch.blocks);
        lensUp();
      }
      await ch.enter?.(from);
      if (making) {
        tick(1 / 60); // (one step, not drawn: what the place lays on the sheet in its first step changes the sheet)
        making = 2; // (and time stands still, as it did while the page stood still for them)
        await picture.ready();
        making = 0;
        adapt.t0 = performance.now(); // (the stop is not slowness: the draw scale is not to go down for it)
        adapt.n = 0;
      }
      delete document.body.dataset.wait;
      save.set('chapter', name);
      if (picture.living?.on && shot) picture.living.begin(); // (living.js: the place paints itself on the bare sheet)
      else picture.living?.whole();
      if (o.instant) {
        fade.done = null;
        picture.u.fade.value = 1;
      } else {
        picture.u.fade.value = 0;
        state.busy = false;
        await fadeTo(1, 0.8);
      }
    } finally {
      making = 0;
      state.busy = false;
      delete document.body.dataset.wait;
    }
    return true;
  }

  /* ───────── one step of everything ───────── */
  // A step made by hand (__g.step) is not an animation frame: three.js has to be told a new frame began, or the
  // picture stays the last real frame's (the same trick as the Wild Pendulum's engine).
  const newFrame = () => {
    const nf = renderer._nodes?.nodeFrame;
    if (!nf) return;
    nf.update();
    renderer.info.frame = nf.frameId;
  };
  // (a painted scene's look is shut while a story moment, a plate or a held moment is on: camera.js, update)
  const lookShut = () => !!(E.momentHold || E.heldStill || document.body.classList.contains('pp-plate') || document.body.classList.contains('pp-held'));
  const lookHint = { play: 0, shown: 0 };
  function tick(dt = 1 / 60, byHand = false) {
    if (making === 2) return; // (go: its paints are being built; a test's own steps wait as well)
    if (byHand) newFrame();
    state.t += dt;
    state.frame++;
    renderer.info.reset();
    if (fade.done) {
      const k = fade.dur > 0 ? Math.min(1, (state.t - fade.t0) / fade.dur) : 1;
      const e = k * k * (3 - 2 * k);
      picture.u.fade.value = fade.from + (fade.to - fade.from) * e;
      if (k >= 1) {
        const d = fade.done;
        fade.done = null;
        d();
      }
    }
    // (living.js: the ink starts once the old room's paper is lifting, and the frame's place on the painting is told)
    if (picture.living?.on && shot) {
      picture.living.frame(shotCam.win);
      if (picture.u.fade.value > 0.35 && !ui.veilWhole) picture.living.tick(dt);
    }
    ui.arriving = !!(picture.living?.on && shot && picture.living.arriving);
    if (!ch) return;
    const free = !state.busy;
    const hands = input.move();
    const mv = free ? hands : NOMOVE;
    const turn = input.takeLook();
    const zoom = input.takeZoom();
    const acts = input.takeActs();
    input.endFrame();
    // movement is relative to the screen: forward is away from the eye. A direction held while the scene changed
    // keeps the meaning it had until every direction is let go
    if (heldYaw !== null && hands.k < 0.05) heldYaw = null;
    if (rising) {
      // (by game time, at an even pace; before the frame is placed, so the frame and the light move as one)
      rising.t += dt;
      const k = Math.min(1, (rising.t + 1e-6) / rising.sec); // (480 steps of a sixtieth are a hair under 8 s)
      riseTo(rising.from + (rising.to - rising.from) * k);
      if (k >= 1) {
        const r = rising;
        rising = null;
        r.done();
      }
    }
    hero.inFrame = shot ? shotCam.inFrame : null; // (he stays inside what the painting shows: camera.js inFrame)
    hero.update(dt, mv, heldYaw ?? (shot ? shotCam.yaw : cam.yaw), ch.nav);
    if (shot) {
      // a fixed eye: only the frame moves (camera.js, makeShotCam)
      if (held) holdView();
      else shotCam.update(dt, hero, free ? turn : NOTURN, screenShape, state.t, input.lastLook, { px: free ? turn.px : 0, py: free ? turn.py : 0, zoom: free ? zoom : 0, moving: hands.k > 0.05, acted: acts > 0, locked: !free || lookShut(), screenW: innerWidth });
      hero.model.visible = true;
    } else {
      cam.update(dt, hero, ch.blocks, free ? turn : NOTURN, free ? zoom : 0, state.t, input.lastLook);
      if (held) holdView();
      else fitRise(dt);
      // (a wall right behind: the arm is shorter than the hero is wide, so the camera would be inside him)
      hero.model.visible = held ? true : cam.arm > 0.5;
    }

    const near = free ? nearUsable() : null;
    ui.prompt(near ? `<b>${touchUI() ? 'tap' : 'E'}</b>${near.word}` : null);
    if (acts && free) {
      state.acts += acts;
      if (near && hero.acting === 0) {
        hero.act();
        state.used++;
        near.onAct?.(near);
      }
    }
    ch.update?.(dt);
    ch.light?.follow(hero.pos);
    if (shot) {
      // the one hint for a painted scene: after 6 s of free play, until he has looked or it has been up 8 s; never over a plate or words
      const can = free && !lookShut() && !shotCam.looked && !ui.cardShowing && !ui.wordShowing;
      if (can) lookHint.play += dt;
      const on = can && lookHint.play > 6 && lookHint.shown < 8;
      if (on) lookHint.shown += dt;
      ui.hint(on ? (touchUI() ? 'drag on this side to look around' : 'drag, or two fingers, to look around') : null);
    } else ui.hint(free && !input.dragged ? (touchUI() ? 'drag to look' : 'click and drag to look') : null);
    ui.update(state.t);
    look?.update(dt);
    inkSync();
    if (!making) picture.render();
    state.calls = renderer.info.render.drawCalls;
    state.tris = renderer.info.render.triangles;
  }

  /* ───────── the loop ───────── */
  const times = [];
  const adapt = { t0: performance.now(), n: 0, wait: 0 };
  let last = performance.now();
  function frame() {
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    state.rafFrames++;
    if (state.hold || making === 2 || innerWidth < 8 || innerHeight < 8) return;
    times.push(now);
    if (times.length > 600) times.shift();
    tick(dt);
    // the draw scale follows the frame rate: under 45 a second for two seconds draws fewer pixels; easy frames for a
    // while try more again
    adapt.n++;
    if (now - adapt.t0 > 2000) {
      const rate = (adapt.n * 1000) / (now - adapt.t0);
      if (!document.hidden && adapt.n > 20 && !params.has('fixed')) {
        if (rate < 45 && budget > 0.5e6) {
          budget *= 0.8;
          adapt.wait = now + 15000;
          resize();
        } else if (rate > 58 && budget < BUDGET && now > adapt.wait) {
          budget = Math.min(BUDGET, budget * 1.2);
          adapt.wait = now + 8000;
          resize();
        }
      }
      adapt.t0 = now;
      adapt.n = 0;
    }
    if (DEBUG && state.frame % 15 === 0) ui.debug(debugText());
  }
  function fps(sec = 2) {
    const now = performance.now();
    const ts = times.filter((t) => now - t <= sec * 1000);
    return ts.length < 3 ? 0 : +(((ts.length - 1) * 1000) / (ts[ts.length - 1] - ts[0])).toFixed(1);
  }
  const debugText = () =>
    `${ch?.name} · ${backend}${LOOK ? ' · ' + LOOK : ''}  ${canvas.width}x${canvas.height} (pr ${PR.toFixed(2)})  ${fps()} fps\n` +
    `calls ${state.calls}  tris ${state.tris}\n` +
    `hero ${hero.pos.x.toFixed(2)}, ${hero.pos.y.toFixed(2)}, ${hero.pos.z.toFixed(2)}  ${hero.speed.toFixed(2)} m/s  ${hero.clip}\n` +
    `cam yaw ${cam.yaw.toFixed(2)} pitch ${cam.pitch.toFixed(2)} arm ${cam.arm.toFixed(2)}/${cam.dist.toFixed(2)}${cam.hit ? ' (blocked)' : ''}`;

  /*
   * Ink laid on the scene (E.ink): each chapter keeps its own, as it keeps its scene, in three groups. In a painted
   * scene in the wash look the groups stand in the picture's ink layers (picture.js, "Ink laid on a painted scene");
   * anywhere else in the chapter's own scene. What is laid while a chapter is being made is that chapter's too. So a
   * thing may be laid in a chapter's factory, its load(), its enter() or any time after, and is there on every arrival.
   */
  const INK_LAYERS = ['under', 'stand', 'over'];
  const INK = new WeakMap(); // a chapter's scene -> { under, stand, over }
  let inkFor = null; // while a chapter is being made: [obj, layer] laid before it has a scene to its name
  const inkOf = (scene) => {
    if (!INK.has(scene)) INK.set(scene, Object.fromEntries(INK_LAYERS.map((k) => [k, Object.assign(new THREE.Group(), { name: `ink_${k}` })])));
    return INK.get(scene);
  };
  const inkLayered = () => !!(picture.look?.wash && picture.shotNow);
  function inkLay(obj, layer, scene = null) {
    if (!obj) return obj;
    if (inkFor && !scene) inkFor.push([obj, layer]);
    else if (scene ?? ch?.scene) inkOf(scene ?? ch.scene)[layer].add(obj);
    return obj;
  }
  /** Each frame: the groups of the chapter on screen stand where they are drawn (a layer is made when first needed). */
  function inkSync() {
    const mine = ch && INK.get(ch.scene);
    if (!mine) return;
    const layered = inkLayered();
    for (const k of INK_LAYERS) {
      const g = mine[k];
      if (!g.children.length && !g.parent) continue;
      const home = layered ? picture.ink(k) : ch.scene;
      if (g.parent !== home) home.add(g);
    }
  }

  /* ───────── what chapters get ───────── */
  const E = {
    THREE, renderer, camera, canvas, picture, params, DEBUG, TEST, backend, state, input, hero, cam, ui, save, SPEED, look, LOOK,
    usable, go, shotCam,
    /**
     * Ink laid on the scene as it is (picture.js, "Ink laid on a painted scene"): unlit things, drawn ungraded and
     * with no brush line. under(obj): on the painting, under him and his shadow; stand(obj): in the world, hidden by
     * whatever is nearer (he, the place's hide* shapes), over him where it is nearer, and in the scene's air with
     * distance; over(obj): over everything. Each returns obj; take it away with obj.removeFromParent(). The ink is the
     * chapter's own, like what is in its scene: laid at any time, there on every arrival. Where the chapter is no
     * painted scene in the wash look it is drawn in the chapter's own scene. A second argument names another
     * chapter's scene. For the hour, tint a thing by E.toneAt(point).
     */
    ink: {
      under: (obj, scene = null) => inkLay(obj, 'under', scene),
      stand: (obj, scene = null) => inkLay(obj, 'stand', scene),
      over: (obj, scene = null) => inkLay(obj, 'over', scene),
      /** Makes layers ahead of their first use (in a chapter's enter(), behind the fade): the first thing laid in a new layer otherwise costs a long frame. */
      ready(layers = INK_LAYERS) {
        if (inkLayered()) for (const k of layers) if (INK_LAYERS.includes(k)) picture.ink(k);
      },
      /** Whether ink is laid in layers of its own here (a painted scene in the wash look) or in the chapter's scene. */
      get layered() {
        return inkLayered();
      },
    },
    /**
     * The hour's ink at a point of a painted scene, for an unlit thing that stands there (a paper figure): a colour
     * to multiply its own by. White as painted; by night, what the night leaves of the painting round that point,
     * channel by channel. null where the chapter is no painted scene. The same object every call: copy it.
     */
    toneAt: (p) => look?.toneAt?.(p) ?? null,
    /**
     * The hour of the scene on screen: its tone of that name (its file's `tones`: 'night', 'dawn'), reached over
     * `seconds` (0: at once); null, or a name it has no tone for: as painted. Returns whether it has such a tone.
     */
    tone: (name, seconds = 0) => look?.tone?.(name, seconds) ?? false,
    /** A light the hero carries ('heart_gold' or 'pearl'), 0..1: the material of that name on him shines by it. */
    glow: (name, v) => look?.glow?.(name, v) ?? false,
    /**
     * The rise, the game's last picture ("the frame rises into the light"): over `seconds` of game time the frame
     * climbs and the painting thins to bare, lit paper from the top of the screen down; the figures and everything
     * laid on the painting go into it. Gives a promise that settles when it is there (with how far it is, 0..1). It
     * stays until the next scene (E.go), which starts with none, or E.rise(0, 0): back at once (E.rise(2, 0): back
     * over two seconds). `to` below 1 stops part of the way. In a scene with no painting the promise still waits
     * its seconds and nothing is drawn. A second call takes over from where the first had got to.
     */
    rise: (seconds = 8, to = 1) =>
      new Promise((done) => {
        rising?.done();
        rising = null;
        const end = Math.min(1, Math.max(0, Number.isFinite(to) ? to : 1));
        if (!(seconds > 0)) {
          riseTo(end);
          done(end);
          return;
        }
        rising = { t: 0, sec: seconds, from: riseK, to: end, done: () => done(end) };
      }),
    /** The fixed eye of the chapter on screen (its shot, worked out), or null where the follow camera has him. */
    get shot() {
      return shot;
    },
    /** A place's own lens while he is in it ({ fov, rise }), or null for the engine's. */
    lens: (l = null) => {
      lens = l && (Number.isFinite(l.fov) || Number.isFinite(l.rise)) ? { fov: Number.isFinite(l.fov) ? l.fov : undefined, rise: Number.isFinite(l.rise) ? l.rise : 0 } : null;
      rose = lens?.rise ?? 0;
      roseSnap = true;
      if (!held) lensUp();
    },
    /** The lens as it stands: what the place asked for, the rise in force, and the share his feet are kept above. */
    get lensNow() {
      return { fov: camera.fov, rise: rose, asked: lens?.rise ?? 0, feet: FEET };
    },
    get chapter() {
      return ch;
    },
    loadGLB: (url) => loader.loadAsync(url),
    ahead, // (the next place's files, brought early: ahead.js)
    /** Registers a chapter: load() returns its module (a dynamic import). */
    add: (name, load) => (chapters[name] = { load, ch: null }),
    start: async (first) => {
      // ?at=<chapter>, or ?at=<a place's name> (placeOf); anything else, or a place that will not load, starts at `first`
      const at = params.get('at');
      let there = false;
      if (at) {
        try {
          there = await go(at, { instant: true });
          if (!there) console.warn(`?at=${at}: no chapter of that name, and no assets/places/${at}.json`);
        } catch (e) {
          console.error(`?at=${at} would not load:`, e);
        }
      }
      if (!there) await go(first, { instant: true });
      $('loading').classList.add('off');
      renderer.setAnimationLoop(frame);
    },
  };

  /* ───────── debug handle ───────── */
  const snapshot = () => ({
    chapter: ch?.name ?? null,
    backend,
    look: LOOK,
    t: +state.t.toFixed(3),
    frames: state.frame,
    rafFrames: state.rafFrames,
    hero: {
      x: +hero.pos.x.toFixed(3), y: +hero.pos.y.toFixed(3), z: +hero.pos.z.toFixed(3),
      facing: +hero.facing.toFixed(3), speed: +hero.speed.toFixed(3), clip: hero.clip, tri: hero.at?.tri ?? -1,
      height: +hero.height.toFixed(3),
      weights: Object.fromEntries(Object.entries(hero.w).map(([k, v]) => [k, +v.toFixed(2)])),
    },
    camera: {
      x: +camera.position.x.toFixed(3), y: +camera.position.y.toFixed(3), z: +camera.position.z.toFixed(3),
      yaw: +cam.yaw.toFixed(3), pitch: +cam.pitch.toFixed(3), arm: +cam.arm.toFixed(3), dist: +cam.dist.toFixed(3), blocked: cam.hit,
      aim: +cam.shoulder.toFixed(3), aimAt: +(cam.target.y - hero.pos.y).toFixed(3), // (set, and where it now is, above his feet)
      rise: +rose.toFixed(4), // (the lens's rise in force: a share of the picture's height)
    },
    // (a scene's fixed eye: the window in force, in its painting's pixels, and the yaw his movement goes by)
    shot: shot ? { x: +shotCam.win.x.toFixed(2), y: +shotCam.win.y.toFixed(2), w: +shotCam.win.w.toFixed(2), h: +shotCam.win.h.toFixed(2), zoom: +shotCam.zoom.toFixed(4), yaw: +shotCam.yaw.toFixed(4), size: shot.size, held: heldYaw } : null,
    acts: state.acts,
    used: state.used,
    prompt: ui.promptShowing,
    hint: ui.hintShowing,
    card: ui.cardShowing,
    heart: ui.heart(),
    draw: { calls: state.calls, triangles: state.tris, pr: +PR.toFixed(2), w: canvas.width, h: canvas.height, fov: +camera.fov.toFixed(1) },
    save: save.key,
    fade: +picture.u.fade.value.toFixed(3),
  });
  // (the look lays a wash under every other figure that stands, wash.js figuresUpdate: in the ink under the figures)
  look?.useInk?.(E.ink);
  window.__g = {
    E, THREE, hero, cam, camera, renderer, input, save, ui, state, picture, look,
    get chapter() {
      return ch;
    },
    get nav() {
      return ch?.nav;
    },
    /** Advances the game n steps of dt seconds each, without animation frames (a hidden window gets none). */
    step: (dt = 1 / 60, n = 1) => {
      for (let i = 0; i < n; i++) tick(dt, true);
      return snapshot();
    },
    state: snapshot,
    /** Goes to a chapter at once (or with its fades if `slow`; those advance with game time, so step them). */
    go: (name, slow = false) => go(name, { instant: !slow }),
    /** Holds a key (a KeyboardEvent.code, e.g. 'KeyW', 'ShiftLeft', 'Space') for `sec` seconds of game time. */
    press: (code, sec = 0.1) => input.press(code, sec),
    /** Stops the animation-frame loop from moving the game (tests drive it with step), or lets it go again. */
    hold: (v = true) => {
      state.hold = v;
      last = performance.now();
    },
    /** Puts the hero at (x, z) facing `facing`, with the camera behind. */
    tp: (x, z, facing = hero.facing) => {
      hero.place(ch.nav, x, z, facing, hero.pos.y);
      cam.yaw = facing + Math.PI;
      cam.pitch = cam.restPitch;
      if (shot) shotCam.snap(hero, screenShape);
      else cam.snap(hero, ch.blocks);
      roseSnap = true;
      return snapshot();
    },
    /** Holds the camera at a view for pictures ({ eye, target, fovH | fov, shiftY }), or lets it follow again (null). */
    view: (v = null) => {
      held = v && v.eye && v.target ? v : null;
      if (shot) {
        // (a scene's eye lets the camera go while a view is held, and takes it back)
        if (held) shotCam.pause();
        else shotCam.resume(shot), shotCam.snap(hero, screenShape);
      } else if (!held) lensUp();
      return !!held;
    },
    fps,
    debugText,
    /** Shows or hides the ?debug extras (numbers in the corner, the walk mesh), e.g. for a clean picture. */
    debug: (on) => {
      document.body.classList.toggle('debug', on);
      if (ch?.walkMesh) ch.walkMesh.visible = on;
      if (on) ui.debug(debugText());
    },
  };
  return E;
}
