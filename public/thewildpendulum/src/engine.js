/*
 * The Wild Pendulum: the engine.
 *
 * It owns what every place shares: the renderer and its quality levels, the picture (effects chain), the eye and
 * how you walk and look, the two actions (Tune: a value you raise and lower; Rest: you stand still), the words on
 * screen, sound, saved progress, and the move from one place to another. Each place is a "world": one file in
 * worlds/, with its own scene. The engine draws one world at a time.
 *
 * A world is an object:
 *   name, scene                         its THREE.Scene (with its own fog and backdrop)
 *   spawn: [x, z, yaw, pitch]           where you arrive
 *   post: { bloom: [strength, radius, threshold], exposure, bokeh, grain, ao, contrast, sat }
 *   arrive: { h, dur }                  you come down into it from h metres, over dur seconds
 *   walk: { speed, run }                metres a second
 *   enter(from), leave(to)              called under black
 *   update(dt)                          once a frame, after you have moved
 *   confine(pos)                        keeps you where you may be
 *   move(dt, { ix, iz, run })           instead of walking: the place carries you and sets player.pos itself (with eye: 0)
 *   ground(x, z, y) -> height           the floor under you (default 0)
 *   focus(eye, fwd) -> metres           what the lens should be sharp on
 *   reach() -> word or null             something you could act on now (shown small at the foot of the view)
 *   act()                               click, or E
 *                                       (reach() may also answer { w: word, wait: true }: not quite yet)
 *   steps                               what your feet are heard on: 'sand', 'stone', 'gravel' or 'water' (sfx.js), or a function
 *                                       of where you stand; '' for a walk with no sound; left out, you do not walk here
 *   ribbon() -> { mine, other } in Hz   the two waves to draw while you tune (or nothing)
 *   tuneScale                           how fast a scroll moves Tune here (default 1)
 *   views: [{ name, at: [x, z, yaw, pitch], prep() }]   fixed checkpoints for stills (PLAN.md section 10)
 *
 * Debug handle: window.__g (go, tp, step, shot, luma, fps, checkpoints, record). ?debug skips the title and the
 * mouse lock; ?at=<world> starts there; ?q=high|medium|lite; ?fixed holds the resolution; ?test uses a separate save.
 */
import * as THREE from 'three/webgpu';
import { pass, mrt, output, velocity, normalView, packNormalToRGB, unpackRGBToNormal, sample, renderOutput, uniform, vec3, vec4, mix, dot, float, BlendMode } from 'three/tsl';
import { bloom } from 'three/addons/tsl/display/BloomNode.js';
import { dof } from 'three/addons/tsl/display/DepthOfFieldNode.js';
import { traa } from 'three/addons/tsl/display/TRAANode.js';
import { ao } from 'three/addons/tsl/display/GTAONode.js';
import { film } from 'three/addons/tsl/display/FilmNode.js';
import { makeAudio } from './audio.js';
import { ease } from './lib/look.js';

const $ = (id) => document.getElementById(id);
export const EYE = 1.68;

export async function makeEngine({ audioModes }) {
  const params = new URLSearchParams(location.search);
  const DEBUG = params.has('debug');
  if (DEBUG) document.body.classList.add('debug');
  const showErr = (e) => {
    $('err').style.display = 'block';
    $('err').textContent += (e?.message || e?.reason?.message || String(e)) + '\n';
  };
  addEventListener('error', showErr);
  addEventListener('unhandledrejection', showErr);

  /* ───────── what the player has set (the list of puzzles, "Settings") ───────── */
  const OPT_KEY = 'wildpendulum.settings.1';
  const opt = { music: 1, sound: 1, look: 1, bright: 1, goals: true, slow: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
  try {
    Object.assign(opt, JSON.parse(localStorage.getItem(OPT_KEY) || '{}'));
  } catch {}

  /* ───────── quality ───────── */
  const LEVELS = {
    high: { grains: 1048576, pixels: 2.4e6, full: true, lines: 96 },
    medium: { grains: 589824, pixels: 1.5e6, full: true, lines: 96 },
    lite: { grains: 147456, pixels: 0.9e6, full: false, lines: 72, webgl: true },
  };
  let quality = params.get('q');
  if (!LEVELS[quality]) quality = navigator.gpu ? 'high' : 'lite';
  const Q = LEVELS[quality];

  const canvas = $('view');
  const renderer = new THREE.WebGPURenderer({ canvas, antialias: false, forceWebGL: !!Q.webgl, trackTimestamp: params.has('gpu') });
  await renderer.init();
  const backend = renderer.backend.isWebGPUBackend ? 'webgpu' : 'webgl';
  renderer.toneMapping = THREE.NeutralToneMapping;
  // fine lines want every pixel the screen has; a pixel budget per level keeps a large window from costing too much
  let PRfixed = 0;
  let budget = Q.pixels; // falls when frames come slowly, and climbs back when they come easily (see frame())
  const prFor = (w, h) => PRfixed || Math.max(0.5, Math.min(devicePixelRatio || 1, 2, Math.sqrt(budget / (w * h))));
  let PR = 1;

  const camera = new THREE.PerspectiveCamera(52, 1, 0.06, 1200);
  const pixelAngle = uniform(0.001); // world size of one pixel at one metre (for things drawn a pixel wide)

  /* ───────── the picture: scene, soft contact shadow, edge smoothing over time, focus, glow, grain ───────── */
  const pipeline = new THREE.RenderPipeline(renderer);
  pipeline.outputColorTransform = false;
  const focus = { dist: uniform(28), range: uniform(40), bokeh: uniform(0.5) };
  const fx = { exposure: uniform(1), fade: uniform(0), grain: uniform(0.2), flash: uniform(new THREE.Color(0, 0, 0)), contrast: uniform(0), sat: uniform(1), gamma: uniform(1 / opt.bright) };
  const scenePass = pass(new THREE.Scene(), camera);
  let picture;
  let bloomPass;
  let aoPass = null;
  if (Q.full) {
    // Behind its colour the picture keeps two more layers: which way each surface faces (for the contact shadow)
    // and how each point moved (for the smoothing over time). Left to itself three.js lets every material overwrite
    // those outright, whatever its blending. Here they follow each material's own blending instead: an opaque thing
    // writes them; a thing of light or glass, which gives them nothing (lib/look.js leaveLayers), leaves them alone.
    const layers = mrt({ output, normal: packNormalToRGB(normalView), velocity });
    layers.setBlendMode('normal', new BlendMode(THREE.MaterialBlending)).setBlendMode('velocity', new BlendMode(THREE.MaterialBlending));
    scenePass.setMRT(layers);
    const col = scenePass.getTextureNode('output');
    const nrm = scenePass.getTextureNode('normal');
    const depth = scenePass.getTextureNode('depth');
    const vel = scenePass.getTextureNode('velocity');
    aoPass = ao(depth, sample((uv) => unpackRGBToNormal(nrm.sample(uv))), camera);
    aoPass.resolutionScale = 0.5;
    aoPass.radius.value = 0.35;
    const lit = vec4(col.rgb.mul(aoPass.getTextureNode().r), col.a);
    const smooth = traa(lit, depth, vel, camera);
    const focused = dof(smooth, scenePass.getViewZNode(), focus.dist, focus.range, focus.bokeh);
    bloomPass = bloom(focused, 0.26, 0.4, 0.6);
    picture = focused.add(bloomPass);
  } else {
    bloomPass = bloom(scenePass, 0.26, 0.4, 0.6);
    picture = scenePass.add(bloomPass);
  }
  // (tone mapping and display colour are named outright, so a picture drawn into a render target for a still is the same picture)
  const graded = vec4(picture.rgb.mul(fx.exposure).mul(fx.fade).add(fx.flash), 1);
  // A place may ask for a harder print (post.contrast, 0..1: darks pressed down and lights lifted about the middle,
  // on the picture as shown) and for more or less colour (post.sat). Left alone, both do nothing.
  const shown = renderOutput(graded, THREE.NeutralToneMapping, THREE.SRGBColorSpace).rgb.clamp(0, 1);
  const hard = mix(shown, shown.mul(shown).mul(float(3).sub(shown.mul(2))), fx.contrast);
  const printed = mix(vec3(dot(hard, vec3(0.2126, 0.7152, 0.0722))), hard, fx.sat);
  // (the player's own "brightness": the darks are lifted more than the lights, and nothing is burnt out)
  pipeline.outputNode = film(vec4(printed.max(0).pow(vec3(fx.gamma)), 1), fx.grain);

  /* ───────── state ───────── */
  // device: what you hold: 'mouse' (a mouse or trackpad, the pointer held), 'pane' (the pointer not held), 'touch', 'pad'
  const state = { started: false, hold: false, paused: false, waiting: false, t: 0, frame: 0, auto: null, autoT0: 0, rest: 'auto', busy: false, fov: 0, device: 'mouse' }; // fov: a lens for one still (0: the usual) // rest: 'auto' | 'on' | 'off' (the last two for stills)
  const player = { pos: new THREE.Vector3(0, 0, 0), vel: new THREE.Vector3(), yaw: 0, pitch: 0, lookRate: 0, moved: 0 };
  /** Tune: one smooth value, 0..1. Each world gives it its meaning. vel is how fast you are turning it. */
  const tune = { n: 0.33, last: -10, vel: 0, prev: 0.33 };
  /** Rest: amt 0..1, where it began (c), how long ago (since) and how far its rings have run (r, metres). */
  const rest = { amt: 0, since: 0, r: 0, lastActive: 0, on: false, c: new THREE.Vector2() };
  const keys = {};
  const active = () => (rest.lastActive = state.t);
  const worlds = {};
  let world = null;
  let arrive = null;

  function resize(w = innerWidth, h = innerHeight, pr = prFor(w, h)) {
    // (a pane that is closed or hidden can report a window of no size: keep the last good one)
    if (w < 8 || h < 8) return;
    PR = pr;
    renderer.setPixelRatio(pr);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // tall screens get a wider angle, so what fills a wide view still fits across
    camera.fov = state.fov || (w >= h ? 52 : 72);
    camera.updateProjectionMatrix();
    pixelAngle.value = (2 * Math.tan((camera.fov * Math.PI) / 360)) / (h * pr);
  }
  resize();
  addEventListener('resize', () => (resize(), state.paused && tick(0, true)));

  function teleport(x, z, yaw = player.yaw, pitch = player.pitch, y = null) {
    // (arriving, you stand on the lowest floor there: a place may have floors above one another)
    player.pos.set(x, y ?? (world?.ground ? world.ground(x, z, 0) : 0), z);
    player.vel.set(0, 0, 0);
    player.yaw = yaw;
    player.pitch = pitch;
    world?.arrived?.();
  }

  /* ───────── input ───────── */
  let lookAcc = 0;
  const look = (dx, dy) => {
    if (!state.started || state.auto || state.busy) return;
    dx *= opt.look;
    dy *= opt.look;
    player.yaw -= dx;
    player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - dy));
    lookAcc += Math.abs(dx) + Math.abs(dy);
    if (Math.abs(dx) + Math.abs(dy) > 0.0015) active();
  };
  // What you turn is given to Tune over the next few frames, not at once, so a wheel's notches and a trackpad's small
  // steps both make one smooth movement; and near the answer a turn moves it less, so you can stop on it.
  let toTurn = 0;
  const turn = (dn) => {
    if (!state.started || state.auto || state.busy) return;
    toTurn += dn * (1 - 0.6 * (E.guide?.near ?? 0) ** 3);
    toTurn = Math.max(-tune.n, Math.min(1 - tune.n, toTurn));
    tune.last = state.t;
    active();
  };
  const retune = (dn) => turn(dn * (world?.tuneScale ?? 1));
  const act = () => {
    if (!state.started || state.busy) return;
    if (noteOpen) return void closeNote();
    world?.act?.();
  };
  let dragging = false;
  let dragMoved = 0;
  // Where the pointer cannot be held, moving the finger turns nothing, and two fingers only turn you left and right:
  // you could not look up or down at all. (The Claude app's own browser pane refuses the hold every time; a browser
  // refuses it for a second after Esc.) There you press and drag instead, and the place follows your finger as it
  // does under two fingers; a click that did not drag is then the act. Found 2026-11-29: the owner, playing in the
  // pane, "you cant pan up and down in the block universe level ... and in other levels also actually".
  // The owner, shown this: "ok as long as u give it instructions to click and drag to look. i dont want that had
  // there" (a hand for a pointer had been tried: the pointer stays as it is). So the instruction is given twice: on the
  // title, where the window is known beforehand not to hold the pointer, and at the foot of the view until the first drag.
  let noLock = false;
  let dragWord = false; // "click and drag to look" stands at the foot of the view until you have dragged once
  let dragged = false;
  let freedAt = -1e4;
  let hadLock = false;
  document.addEventListener('pointerlockerror', () => {
    // (a browser will not hold the pointer again within a moment of letting it go: the next click takes it)
    if (hadLock && performance.now() - freedAt < 2500) return;
    if (state.started && !dragged) dragWord = true;
    noLock = true;
    if (state.device === 'mouse') state.device = 'pane';
  });
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement !== canvas) {
      freedAt = performance.now();
      // (Esc gives the pointer back, and the browser keeps that key for itself: so letting go is what opens the list)
      if (!state.paused && !state.busy && !noteOpen && document.hasFocus()) E.guide?.show(true);
      return;
    }
    hadLock = true;
    noLock = false;
    dragWord = false;
    if (state.device === 'pane') state.device = 'mouse';
  });
  // (the Claude app's pane names itself, and never holds the pointer: its title says how to look before the first click)
  if (!DEBUG && /\bClaude\/\d/.test(navigator.userAgent)) {
    state.device = 'pane';
    const k = document.getElementById('key-look');
    if (k) k.textContent = 'click and drag';
  }
  const onPage = (e) => !!e.target.closest?.('.ui');
  addEventListener('mousedown', (e) => {
    if (onPage(e)) return;
    dragging = true;
    dragMoved = 0;
    if (e.button === 0 && document.pointerLockElement === canvas) act();
  });
  addEventListener('mouseup', () => {
    // (in ?debug there is no mouse lock, and where it is refused there is none either: a click that did not drag is the act)
    if ((DEBUG || noLock) && dragging && dragMoved < 4) act();
    dragging = false;
  });
  addEventListener('mousemove', (e) => {
    const locked = document.pointerLockElement === canvas;
    // a trackpad finger moves the pointer in small steps: turned up for it from the start
    if (locked) look(e.movementX * 0.0026, e.movementY * 0.0024);
    else if (dragging && (DEBUG || e.buttons & 1)) {
      dragMoved += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (DEBUG) look(e.movementX * 0.004, e.movementY * 0.004);
      else {
        // (pressed and dragged, the place comes with your finger: drag down to look up, as a picture is pulled down)
        look(-e.movementX * 0.004, -e.movementY * 0.004);
        if (dragMoved > 40) (dragged = true), (dragWord = false);
      }
    }
  });
  addEventListener(
    'wheel',
    (e) => {
      if (state.paused) return; // (the list of puzzles scrolls)
      e.preventDefault();
      const k = e.deltaMode === 1 ? 16 : 1;
      const dy = e.deltaY * k;
      const dx = e.deltaX * k;
      // two fingers up and down is Tune (a wheel notch is held to a small step); two fingers across turns you
      // (a mouse's wheel sends whole notches of 120: each is a step of its own, or it would take ninety to cross the dial)
      const notch = Math.abs(dy) > 30 && e.wheelDeltaY && Math.abs(e.wheelDeltaY) % 120 === 0;
      if (notch) retune(-Math.sign(dy) * 0.022);
      else if (Math.abs(dy) >= Math.abs(dx)) retune(-Math.sign(dy) * Math.min(Math.abs(dy), 36) * 0.0003);
      else look(dx * 0.006, 0);
    },
    { passive: false },
  );
  addEventListener('keydown', (e) => {
    if (!e.repeat && (e.code === 'Escape' || (e.code === 'KeyM' && !e.metaKey && !e.ctrlKey && !e.altKey))) E.guide?.toggle();
    if (state.paused) return;
    if (state.device === 'pad') state.device = noLock ? 'pane' : 'mouse';
    if (!e.repeat && e.code === 'KeyE') act();
    if (!e.repeat && e.code === 'KeyH' && state.started && !state.busy && world && world.name !== HOME() && e.shiftKey) go(HOME());
    if (!e.repeat && e.code === 'KeyH' && !e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey) askLeave();
    keys[e.code] = true;
    if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
  });
  addEventListener('keyup', (e) => (keys[e.code] = false));
  addEventListener('blur', () => Object.keys(keys).forEach((k) => (keys[k] = false)));
  const lock = () => {
    try {
      canvas.requestPointerLock?.()?.catch?.(() => {});
    } catch {}
  };
  canvas.addEventListener('click', () => state.started && !DEBUG && !state.paused && document.pointerLockElement !== canvas && lock());

  /* ───────── a phone: fingers ─────────
     The owner, 2026-12-01: "it doesnt work to play in the iphone". Until then no touch was read at all: a phone could
     press "begin" and nothing more. Now, as in the Fourth Way game (whose phone controls the owner played): the left
     thumb, wherever it lands, is a stick that walks (pushed a little, slowly); a finger on the right drags the place
     along to look; two fingers set down together and moved up and down are Tune, as two fingers on a trackpad; a tap is
     the act (enter, go on); standing still is Rest, as ever; the word "leave" is tapped. */
  const TOUCH = document.body.classList.contains('touch');
  if (TOUCH) state.device = 'touch';
  const touchWalk = { x: 0, y: 0 };
  let touchWord = false; // "left thumb walks · drag to look" at the foot of the view until both have been done
  if (TOUCH) {
    const stick = $('stick');
    const nub = $('nub');
    const R = 46; // px of thumb travel for full speed
    const fingers = new Map(); // id -> { kind: 'stick' | 'look' | 'tune', x0, y0, x, y, t0, moved }
    let walked = 0;
    let looked = 0;
    const ours = (e) => e.target === canvas;
    const startTune = (a, b) => {
      a.kind = b.kind = 'tune';
      touchWalk.x = touchWalk.y = 0;
      stick?.classList.remove('on');
    };
    addEventListener(
      'touchstart',
      (e) => {
        if (!ours(e)) return;
        e.preventDefault(); // (no mouse events after it, no zoom, no page dragged about)
        audio?.ctx.state === 'suspended' && audio.ctx.resume();
        if (!state.started) return;
        const now = performance.now();
        for (const t of e.changedTouches) {
          const f = { kind: 'look', x0: t.clientX, y0: t.clientY, x: t.clientX, y: t.clientY, t0: now, moved: 0 };
          // a second finger set down with the first, before either has gone anywhere: the two are Tune
          const other = [...fingers.values()].find((o) => o.kind !== 'tune' && now - o.t0 < 300 && o.moved < 14);
          if (other && fingers.size === 1) startTune(f, other);
          else if (t.clientX < innerWidth * 0.45 && ![...fingers.values()].some((o) => o.kind === 'stick')) {
            f.kind = 'stick';
            if (stick) {
              stick.style.left = `${t.clientX}px`;
              stick.style.top = `${t.clientY}px`;
              nub.style.transform = '';
              stick.classList.add('on');
            }
          }
          fingers.set(t.identifier, f);
        }
      },
      { passive: false },
    );
    addEventListener(
      'touchmove',
      (e) => {
        let tuneDy = 0;
        let tuners = 0;
        for (const t of e.changedTouches) {
          const f = fingers.get(t.identifier);
          if (!f) continue;
          const dx = t.clientX - f.x;
          const dy = t.clientY - f.y;
          f.x = t.clientX;
          f.y = t.clientY;
          f.moved += Math.abs(dx) + Math.abs(dy);
          if (f.kind === 'stick') {
            let sx = f.x - f.x0;
            let sy = f.y - f.y0;
            const l = Math.hypot(sx, sy);
            if (l > R) (sx *= R / l), (sy *= R / l);
            if (nub) nub.style.transform = `translate(${sx}px, ${sy}px)`;
            // (a small dead zone, so a resting thumb does not creep)
            const k = l < 6 ? 0 : 1;
            touchWalk.x = (k * sx) / R;
            touchWalk.y = (k * sy) / R;
            if (k) walked += Math.abs(dx) + Math.abs(dy);
          } else if (f.kind === 'look') {
            // the place comes with your finger, as with a press and drag of the mouse
            look(-dx * 0.0052, -dy * 0.0052);
            looked += Math.abs(dx) + Math.abs(dy);
          } else if (f.kind === 'tune') {
            tuneDy += dy;
            tuners++;
          }
        }
        // two fingers up raise Tune, as two fingers up a trackpad do (the mean of what the two moved)
        if (tuners) retune(-(tuneDy / tuners) * 0.0004);
        if (touchWord && walked > 20 && looked > 80) touchWord = false;
        if (ours(e) || fingers.size) e.preventDefault();
      },
      { passive: false },
    );
    const end = (e) => {
      const now = performance.now();
      for (const t of e.changedTouches) {
        const f = fingers.get(t.identifier);
        if (!f) continue;
        fingers.delete(t.identifier);
        if (f.kind === 'stick') {
          touchWalk.x = touchWalk.y = 0;
          stick?.classList.remove('on');
        }
        // a tap: the act
        if (f.kind !== 'tune' && f.moved < 12 && now - f.t0 < 400 && e.type === 'touchend') act();
      }
      // one finger of the two lifted: the other is done with too
      if (![...fingers.values()].some((o) => o.kind === 'tune')) return;
      if (fingers.size < 2) for (const o of fingers.values()) o.kind = 'done';
    };
    addEventListener('touchend', end);
    addEventListener('touchcancel', end);
    // (the field note's last line, and the title, speak of taps)
    const goOn = document.querySelector('#fieldnote .go');
    if (goOn) goOn.textContent = 'Tap to go on';
  }

  /* ───────── a gamepad ─────────
     Left stick walks, right stick looks, the two triggers turn Tune, A acts, B leaves (asked twice, as H), Start opens
     the list of puzzles. Any key or finger gives the words back to what you use then. */
  const padWalk = { x: 0, y: 0 };
  const padWas = [];
  function readPad(dt) {
    padWalk.x = padWalk.y = 0;
    const p = navigator.getGamepads?.().find((x) => x && x.connected && x.mapping === 'standard');
    if (!p) return;
    const ax = (i) => {
      const v = p.axes[i] || 0;
      return Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84;
    };
    const down = (i) => !!p.buttons[i]?.pressed;
    const hit = (i) => down(i) && !padWas[i];
    const any = p.buttons.some((b) => b.pressed) || [0, 1, 2, 3].some((i) => ax(i));
    if (any && state.device !== 'pad') state.device = 'pad';
    if (hit(9)) E.guide?.toggle();
    if (state.paused) {
      const all = [...document.querySelectorAll('#menu button:not([disabled]), #menu input')];
      const step = (hit(13) || hit(15) ? 1 : 0) - (hit(12) || hit(14) ? 1 : 0);
      if (step) all[(all.indexOf(document.activeElement) + step + all.length) % all.length]?.focus();
      if (hit(0)) document.activeElement?.click?.();
      if (hit(1)) E.guide?.show(false);
    } else if (!state.started) {
      if (hit(0) || hit(9)) begin();
    } else {
      padWalk.x = ax(0) + (down(15) ? 1 : 0) - (down(14) ? 1 : 0);
      padWalk.y = ax(1) + (down(13) ? 1 : 0) - (down(12) ? 1 : 0);
      const lx = ax(2), ly = ax(3);
      if (lx || ly) look(lx * Math.abs(lx) * 2.6 * dt, ly * Math.abs(ly) * 1.8 * dt);
      const tn = (p.buttons[7]?.value || 0) - (p.buttons[6]?.value || 0);
      if (Math.abs(tn) > 0.05) retune(tn * Math.abs(tn) * 0.22 * dt);
      if (hit(0)) act();
      if (hit(1)) askLeave();
    }
    p.buttons.forEach((b, i) => (padWas[i] = b.pressed));
  }

  /** Everything stands still (the list of puzzles is open), and goes on where it was. */
  const pause = (on) => {
    state.paused = on;
    Object.keys(keys).forEach((k) => (keys[k] = false));
    toTurn = 0;
    audio?.duck(on);
    E.music?.duck?.(on);
    if (on) document.exitPointerLock?.();
    else {
      last = performance.now();
      active();
      if (!DEBUG && !TOUCH && state.started) lock();
    }
  };

  /* ───────── sound ───────── */
  let audio = null;
  const begin = () => {
    if (state.started) return;
    state.started = true;
    $('start').classList.add('hidden');
    try {
      audio = makeAudio(audioModes, opt);
      audio.start();
    } catch (e) {
      showErr(e);
    }
    if (!DEBUG && !TOUCH) lock();
    if (TOUCH) touchWord = true;
    rest.lastActive = state.t;
    E.sfx?.begin();
    world?.began?.();
  };
  $('start').addEventListener('click', begin);
  // (put out of sight, a phone locked in a pocket: it falls silent, and comes back with the picture)
  document.addEventListener('visibilitychange', () => {
    if (!audio) return;
    if (document.hidden) audio.ctx.suspend();
    else audio.ctx.resume();
  });
  // (a browser lets sound start only after a click or a key: any later one wakes it, should the first have been missed)
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => audio?.ctx.state === 'suspended' && audio.ctx.resume());

  /* ───────── words ───────── */
  const mark = (s) =>
    String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/\*([^*]+)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  const sayEl = $('say');
  let sayUntil = 0;
  let sayQueue = [];
  /** Shows a line from the script ({ k, t, p }) for `sec` seconds. Lines wait their turn. */
  const say = (line, sec = 7) => {
    if (!line) return;
    sayQueue.push({ line, sec: sec * (opt.slow ? 1.7 : 1) });
  };
  const sayStep = () => {
    if (noteOpen) return;
    if (sayUntil && state.t > sayUntil) {
      sayEl.classList.remove('on');
      if (state.t > sayUntil + 1.6) sayUntil = 0;
      return;
    }
    if (!sayUntil && sayQueue.length) {
      const { line, sec } = sayQueue.shift();
      E.guide?.said(line);
      sayEl.querySelector('.k').innerHTML = line.k ? mark(line.k) : '';
      sayEl.querySelector('.t').innerHTML = line.t ? mark(line.t) : '';
      sayEl.querySelector('.p').innerHTML = line.p ? mark(line.p) : '';
      sayEl.classList.add('on');
      sayUntil = state.t + sec;
    }
  };
  const noteEl = $('fieldnote');
  let noteOpen = null;
  /** Shows a field note (the series' honesty card) until you click. */
  const note = (line) =>
    new Promise((resolve) => {
      sayEl.classList.remove('on');
      sayUntil = 0;
      noteEl.querySelector('.k').innerHTML = mark(line.k || 'Field note');
      noteEl.querySelector('.t').innerHTML = mark(line.t || '');
      noteEl.querySelector('.p').innerHTML = mark(line.p || '');
      noteEl.classList.add('on');
      E.sfx?.page(true);
      noteOpen = { resolve, t0: state.t };
    });
  const closeNote = () => {
    if (!noteOpen || state.t - noteOpen.t0 < 0.8) return;
    noteEl.classList.remove('on');
    E.sfx?.page(false);
    const r = noteOpen.resolve;
    noteOpen = null;
    r();
  };
  noteEl.addEventListener('click', closeNote);
  const hintEl = $('hint');
  const hintKey = hintEl.querySelector('kbd');
  const hintWord = hintEl.querySelector('.w');
  const dotEl = $('dot');
  let hintNow = '';

  /* ───────── a way out of a world ─────────
     In every place but the home room a small word stands at the top of the view: "leave". H, or a click on the word
     where the pointer is free, asks once ("leave? once more"); the same again within five seconds takes you home.
     Shift+H goes at once, as it always did. (The owner, 2026-11-30: "we must have a way to leave the world back to
     chamber if we want". Until then only Shift+H did it, and nothing on the screen said so.) */
  const leaveEl = $('leave');
  let leaveUntil = 0; // (asked once: until when, by the clock on the wall, asking again takes you home)
  let leaveShown = -1;
  const canLeave = () => state.started && !state.busy && !state.auto && !noteOpen && !!world && world.name !== HOME();
  const askLeave = () => {
    if (!canLeave()) return;
    const now = performance.now();
    if (now < leaveUntil) {
      leaveUntil = 0;
      go(HOME());
    } else leaveUntil = now + 5000;
  };
  const showLeave = () => {
    if (!leaveEl) return;
    const can = canLeave();
    if (!can) leaveUntil = 0;
    const k = can ? (performance.now() < leaveUntil ? 2 : 1) : 0;
    if (k === leaveShown) return;
    leaveShown = k;
    leaveEl.classList.toggle('on', k > 0);
    leaveEl.classList.toggle('ask', k === 2);
    const w = leaveEl.querySelector('.w');
    if (w) w.textContent = k === 2 ? 'leave? once more' : 'leave';
  };
  if (leaveEl) {
    // (a press on the word is not a press on the place: it neither acts there nor begins a look. Only the press is
    // kept from the window: the release still reaches it, or a look begun on the place and let go here would never end.)
    leaveEl.addEventListener('mousedown', (e) => e.stopPropagation());
    leaveEl.addEventListener('click', (e) => {
      e.stopPropagation();
      askLeave();
    });
  }

  /* ───────── saved progress ───────── */
  const SAVE_KEY = params.has('test') || DEBUG ? 'wildpendulum.test.1' : 'wildpendulum.save.1';
  const save = {
    data: {},
    get: (k) => save.data[k],
    set: (k, v) => {
      save.data[k] = v;
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(save.data));
      } catch {}
    },
  };
  save.clear = () => {
    save.data = {};
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {}
  };
  try {
    save.data = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}') || {};
  } catch {}
  if (params.has('fresh')) save.data = {};

  /* ───────── the three fine lines: your wave, the other, and their beat ───────── */
  const ribbon = $('ribbon');
  const rctx = ribbon.getContext('2d');
  function drawRibbon() {
    const r = world?.ribbon?.();
    const on = !!r && state.started && state.t - tune.last < 1.6;
    ribbon.classList.toggle('on', on);
    if (!r || (!on && state.t - tune.last > 3)) return;
    const W = ribbon.width;
    const H = ribbon.height;
    rctx.clearRect(0, 0, W, H);
    const ph = state.t * 2 * Math.PI;
    const wave = (fn, amp, y0, alpha, wdt) => {
      rctx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const s = x / W;
        const y = y0 + amp * Math.sin(Math.PI * s) ** 1.5 * fn(s);
        x ? rctx.lineTo(x, y) : rctx.moveTo(x, y);
      }
      rctx.strokeStyle = `rgba(190,165,110,${alpha})`;
      rctx.lineWidth = wdt;
      rctx.stroke();
    };
    const w1 = (s) => Math.sin(s * r.mine * 0.19 - ph * r.mine * 0.004);
    const w2 = (s) => Math.sin(s * r.other * 0.19 - ph * r.other * 0.004);
    wave(w1, 9, 22, 0.75, 1.4);
    wave(w2, 9, 48, 0.45, 1.4);
    wave((s) => w1(s) + w2(s), 10, 96, 0.95, 1.8);
  }

  /* ───────── a place is made ready without the picture standing still ─────────
     Every surface has a program of its own for the graphics card, and to make one takes time: for a whole place,
     seconds, the first time it is seen. Made one after another as they are first drawn, each held up the picture: as you
     came into a place it stood still for one to several seconds, and again when something new came into view. So a
     program is only asked for, and the picture goes on without that one surface until it is there (three.js leaves out
     what is not ready). `prepare` asks for all that is before you, waits for it under black, and then asks for the rest
     of the place, what is hidden or behind you, while you read the card.
     (Only what is drawn anew in every frame may be left out of one. A picture that a place draws once, a mask or a map,
     is drawn in its update, where nothing is soft.) */
  const making = new Set();
  let soft = false;
  const pipes = renderer._pipelines;
  if (pipes?.getForRender) {
    const get = pipes.getForRender;
    pipes.getForRender = function (ro, promises = null) {
      // (three.js folds a surrounding picture into its soft versions once, on first use: that is not drawn anew either)
      if (promises || !soft || renderer.getRenderTarget()?.texture?.isPMREMTexture) return get.call(this, ro, promises);
      const list = [];
      const r = get.call(this, ro, list);
      for (const p of list) {
        const it = new Promise((ok) => {
          p.then(ok, ok);
          // (under WebGL a program that is thrown away while it is being made never says that it is done, and the game
          //  would stand waiting for it)
          const look = () => (renderer.backend.has(r) ? making.has(it) && setTimeout(look, 100) : ok());
          if (backend === 'webgl') setTimeout(look, 100);
        });
        making.add(it), it.then(() => making.delete(it));
      }
      return r;
    };
  }
  const draw = () => {
    soft = true;
    try {
      pipeline.render();
    } finally {
      soft = false;
    }
  };
  /** For a picture a place takes once (what a mirror stands in): its programs are asked for and waited for, then it is drawn whole. */
  const once = async (fn) => {
    for (let i = 0; i < 8; i++) {
      soft = true;
      try {
        fn();
      } finally {
        soft = false;
      }
      if (!making.size) return;
      await made();
    }
    fn();
  };
  /** What is being made is ready, or has failed, or has taken too long: none of these may keep a player in the dark. */
  const made = () => Promise.race([Promise.allSettled([...making]), new Promise((r) => setTimeout(r, 25000))]);
  const settled = async () => {
    // (what is asked for in one frame may ask for more in the next: a mirror's picture, then what stands in it)
    for (let i = 0; i < 12; i++) {
      tick(0, true);
      if (!making.size) return;
      await made();
    }
  };
  const drawn = (o) => (o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material;
  const isShown = (o) => {
    for (let q = o; q; q = q.parent) if (!q.visible) return false;
    return true;
  };
  /**
   * Asks for the surfaces of a place, a few in each frame, so that the card moves on while they are asked for: first
   * those that are shown now, then the rest. Nothing of it is seen (the view is black). `first` is called between the two.
   */
  async function ask(w, hurry, first) {
    const all = [];
    w.scene.traverse((o) => drawn(o) && all.push(o));
    const now = all.filter(isShown);
    const later = all.filter((o) => !now.includes(o));
    // (water and wet floors see the hidden things as well once these appear, with programs of their own: so a place's
    // mirrors stand in every picture of what is still hidden)
    const mirrors = all.filter((o) => o.material.userData?.mirror);
    let n = 2;
    let t0 = performance.now();
    for (const list of [now, later]) {
      for (let i = 0; i < list.length; ) {
        const some = list.slice(i, i + n);
        i += n;
        const was = all.map((o) => [o, o.visible, o.frustumCulled]);
        const groups = new Map();
        for (const o of all) o.visible = false;
        for (const o of list === later ? [...some, ...mirrors] : some) {
          o.visible = true;
          o.frustumCulled = false;
          for (let q = o.parent; q; q = q.parent) groups.has(q) || drawn(q) || groups.set(q, q.visible), (q.visible = true);
        }
        newFrame();
        try {
          draw();
        } catch (e) {
          if (DEBUG) console.warn('not made ready:', some.map((o) => o.name || o.type).join(', '), e.message);
        }
        for (const [q, v] of groups) q.visible = v;
        for (const [o, v, f] of was) (o.visible = v), (o.frustumCulled = f);
        const took = performance.now() - t0;
        n = Math.max(1, Math.min(24, took > 30 ? n >> 1 : took < 14 ? n * 2 : n));
        if (!hurry() && i < list.length) await new Promise((r) => setTimeout(r, 0));
        t0 = performance.now();
      }
      if (list === now) await first();
    }
  }

  /* ───────── from one place to another ───────── */
  const HOME = () => (worlds.chamber ? 'chamber' : Object.keys(worlds)[0]);
  const fade = { from: 0, to: 0, t0: 0, dur: 0, done: null };
  const fadeTo = (v, sec) =>
    new Promise((resolve) => {
      fade.done?.();
      if (sec <= 0) {
        fx.fade.value = v;
        fade.to = v;
        fade.done = null;
        return resolve();
      }
      Object.assign(fade, { from: fx.fade.value, to: v, t0: state.t, dur: sec, done: resolve });
    });
  const applyPost = (w) => {
    const p = w.post || {};
    const b = p.bloom || [0.26, 0.4, 0.6];
    bloomPass.strength.value = b[0];
    bloomPass.radius.value = b[1];
    bloomPass.threshold.value = b[2];
    fx.exposure.value = p.exposure ?? 1;
    fx.grain.value = (p.grain ?? 0.2) * (opt.calm ? 0.4 : 1);
    fx.contrast.value = p.contrast ?? 0;
    fx.sat.value = p.sat ?? 1;
    focus.bokeh.value = p.bokeh ?? 0.5;
    if (aoPass) aoPass.radius.value = p.ao ?? 0.35;
  };
  /**
   * Goes to another world: the view goes dark, the place is changed, and you come down into the new one.
   * { instant } skips the fades (stills); { spawn: [x, z, yaw, pitch] } arrives somewhere else.
   */
  async function go(name, opt = {}) {
    const next = worlds[name];
    if (!next || state.busy) return false;
    state.busy = true;
    const from = world?.name ?? null;
    // (the studio's mark turns in the dark between two places, while the next one is made ready: index.html, "#loading".
    //  The owner, 2026-12-01: "It should have the logo circling when the game or levels are loading")
    const wait = world && !opt.instant ? $('loading') : null;
    if (noteOpen) closeNote(); // (a place can be chosen from the list while a field note is up)
    clearTimeout(go.rest);
    wait?.classList.add('on');
    wait?.querySelector('.mark')?.classList.add('turn');
    const card = wait ? E.guide?.open(name, HOME()) : null;
    if (wait) E.sfx?.leave();
    if (world) await fadeTo(0, opt.instant ? 0 : opt.out ?? 1.4);
    const darkAt = performance.now();
    world?.leave?.(name);
    sayQueue = [];
    sayEl.classList.remove('on');
    sayUntil = 0;
    toTurn = 0;
    E.guide?.arrived();
    world = next;
    scenePass.scene = world.scene;
    applyPost(world);
    rest.on = false;
    rest.amt = 0;
    rest.lastActive = state.t;
    const sp = opt.spawn || world.spawn || [0, 0, 0, 0];
    teleport(sp[0], sp[1], sp[2], sp[3]);
    await world.enter?.(from, opt);
    arrive = !opt.instant && world.arrive ? { t0: state.t, ...world.arrive } : null;
    // (what the place is drawn with is made here, under black: first what you will see, then, behind the card, the rest)
    let hurry = !card;
    tick(0, true, true);
    let others;
    await new Promise((seen) => (others = ask(world, () => hurry, () => settled().catch((e) => console.warn(e)).then(seen)).catch((e) => (console.warn(e), seen()))));
    if (wait) {
      // (a place that was ready at once still gives the mark a moment in the dark: it is seen whole, not as a flicker)
      const more = 800 - (performance.now() - darkAt);
      if (more > 0) await new Promise((r) => setTimeout(r, more));
    }
    if (card) {
      // (the place waits, its time not yet running, until the card has been read or put away)
      state.waiting = true;
      await card.read();
      hurry = true;
      await others;
      card.close();
      state.waiting = false;
    } else await others;
    tick(0, true);
    state.busy = false;
    last = performance.now();
    if (wait) {
      wait.classList.remove('on');
      go.rest = setTimeout(() => wait.querySelector('.mark')?.classList.remove('turn'), 900); // (it turns until it is gone)
      E.sfx?.arrive();
    }
    await fadeTo(1, opt.instant ? 0 : opt.in ?? 2.4);
    return true;
  }

  /** Into a place from the home room or the list: the Ladder goes on from the life you had come to. */
  const enter = (name, o = {}) => {
    const at = name === 'ladder' && !save.get('ladder') ? save.get('ladderAt') || 1 : 1;
    return go(at > 1 && worlds[`ladder${at}`] ? `ladder${at}` : name, o);
  };

  /* ───────── one step of everything ───────── */
  let arrowTurn = 0;
  let zxHeld = 0; // how long Z or X has been held
  let stride = 0; // steps taken, and how much of the body's rise and fall is seen
  let sway = 0;
  const fwd = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  /**
   * three.js redraws its passes once for each animation frame. A step made by hand (__g.step, a still) is not one,
   * so it has to say that a new frame has begun, or the picture stays the one from the last real frame.
   */
  const newFrame = () => {
    const nf = renderer._nodes?.nodeFrame;
    if (!nf) return;
    nf.update();
    renderer.info.frame = nf.frameId;
  };
  function tick(dt = 1 / 60, byHand = false, blind = false) {
    if (byHand) newFrame();
    state.t += dt;
    state.frame++;
    if (state.auto) state.auto(state.t - state.autoT0, dt);

    // the fade between places
    if (fade.done) {
      const k = fade.dur > 0 ? Math.min(1, (state.t - fade.t0) / fade.dur) : 1;
      fx.fade.value = fade.from + (fade.to - fade.from) * ease(k);
      if (k >= 1) {
        const d = fade.done;
        fade.done = null;
        d();
      }
    }
    if (!world) return;

    // walking
    const free = state.started && !state.auto && !state.busy && !noteOpen;
    // (keys give -1, 0 or 1; a thumb on the stick anything between)
    const clamp1 = (v) => Math.max(-1, Math.min(1, v));
    readPad(dt);
    // the arrows left and right turn you (where the pointer is not held, a hand on the keys alone can then go anywhere);
    // in a place that carries you they steer, as A and D do
    const ax = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0);
    arrowTurn += ((free && !world.move ? ax : 0) - arrowTurn) * (1 - Math.exp(-dt * 9));
    if (Math.abs(arrowTurn) > 0.01) look(arrowTurn * 1.7 * dt, 0);
    const ix = clamp1((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (world.move ? ax : 0) + touchWalk.x + padWalk.x);
    const iz = clamp1((keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0) + touchWalk.y + padWalk.y);
    const moving = free && (ix || iz);
    if (moving) active();
    const wk = world.walk || {};
    const sp = keys.ShiftLeft || keys.ShiftRight ? wk.run ?? 6.5 : wk.speed ?? 3.3;
    const sn = Math.sin(player.yaw);
    const cs = Math.cos(player.yaw);
    // (two keys at once are no faster than one; a stick pushed a little is slower)
    const il = Math.max(1, Math.hypot(ix, iz));
    tmp.set(((ix * cs + iz * sn) / il) * sp, 0, ((-ix * sn + iz * cs) / il) * sp);
    if (!moving) tmp.set(0, 0, 0);
    let gy = 0;
    if (world.move) {
      // a place that carries you its own way (a stream, a fall): it puts you where you are
      world.move(dt, { ix: free ? ix : 0, iz: free ? iz : 0, run: !!(keys.ShiftLeft || keys.ShiftRight) });
      gy = player.pos.y - 1e3;
    } else {
      if (!state.auto) {
        const vy = player.vel.y;
        player.vel.y = 0;
        player.vel.lerp(tmp, 1 - Math.exp(-dt * 9));
        player.vel.y = vy;
        player.pos.x += player.vel.x * dt;
        player.pos.z += player.vel.z * dt;
      }
      world.confine?.(player.pos);
      // the floor: you step up at once, and where there is none you sink gently
      gy = world.ground ? world.ground(player.pos.x, player.pos.z, player.pos.y) : 0;
      if (gy >= player.pos.y) player.pos.y += (gy - player.pos.y) * (1 - Math.exp(-dt * 14));
      else player.pos.y = Math.max(gy, player.pos.y - dt * (world.sink ?? 2.2));
      player.moved = Math.hypot(player.vel.x, player.vel.z);
      // your feet: a step for every 0.78 m (a longer one when you run), heard on what lies under them
      if (!state.auto && dt > 0) {
        const s0 = Math.floor(stride);
        stride += (player.moved * dt) / (0.78 + 0.09 * Math.max(0, player.moved - 3));
        const under = typeof world.steps === 'function' ? world.steps(player.pos) : world.steps;
        if (Math.floor(stride) !== s0 && player.moved > 0.6 && free && under) E.sfx?.foot(under, player.moved);
        sway += ((opt.calm || world.steps === undefined ? 0 : Math.min(1, player.moved / 3.3)) - sway) * (1 - Math.exp(-dt * 6));
      }
    }
    player.lookRate += ((dt > 0 ? lookAcc / dt : 0) - player.lookRate) * (1 - Math.exp(-dt * 6));
    lookAcc = 0;

    // Tune by the keys
    if (free) {
      // (slow at first, to be exact with; held, it gathers speed)
      const z = (keys.KeyX ? 1 : 0) - (keys.KeyZ ? 1 : 0);
      zxHeld = z ? zxHeld + dt : 0;
      if (z) retune(z * dt * (keys.ShiftLeft ? 0.012 : 0.04 + 0.13 * ease(Math.min(1, zxHeld / 1.8))));
    }
    if (toTurn) {
      const d = Math.abs(toTurn) < 1e-5 ? toTurn : toTurn * (1 - Math.exp(-dt * 18));
      tune.n = Math.max(0, Math.min(1, tune.n + d));
      toTurn -= d;
      tune.last = state.t;
    }
    if (dt > 0) tune.vel += ((tune.n - tune.prev) / dt - tune.vel) * (1 - Math.exp(-dt * 10));
    tune.prev = tune.n;

    // Rest: still for a second (or Space held)
    const still = state.rest === 'on' || (state.rest === 'auto' && state.started && !state.busy && !noteOpen && (state.t - rest.lastActive > 1.0 || keys.Space));
    if (still && !rest.on) {
      rest.on = true;
      rest.since = state.t;
      rest.r = 0;
      rest.c.set(player.pos.x, player.pos.z);
    }
    if (!still) rest.on = false;
    rest.amt += ((rest.on ? 1 : 0) - rest.amt) * (1 - Math.exp(-dt * (rest.on ? 1.3 : 7)));
    if (rest.on) rest.r = Math.min(world.restReach ?? 70, rest.r + dt * (2.2 + rest.r * 0.16));

    world.update?.(dt);

    // the eye; arriving, you come down into the place
    let lift = 0;
    let tilt = 0;
    if (arrive) {
      const k = Math.min(1, (state.t - arrive.t0) / arrive.dur);
      const e = 1 - ease(k);
      lift = arrive.h * e * e;
      tilt = -(arrive.tilt ?? 0.5) * e;
      if (k >= 1) arrive = null;
    }
    euler.set(Math.max(-1.5, player.pitch + tilt), player.yaw, 0);
    camera.quaternion.setFromEuler(euler);
    // (a place that carries you may also turn your eye its own way: a stream over a sphere banks you with it)
    if (world.orient) world.orient(camera);
    camera.position.set(player.pos.x, player.pos.y + (world.eye ?? EYE) + lift - 0.016 * sway * (0.5 + 0.5 * Math.cos(stride * 2 * Math.PI)), player.pos.z);
    camera.updateMatrixWorld();

    // focus
    camera.getWorldDirection(fwd);
    let fd = world.focus?.(camera.position, fwd);
    if (!(fd > 0)) fd = fwd.y < -0.03 ? Math.min(60, (camera.position.y - gy) / -fwd.y) : 30;
    fd = Math.max(0.35, fd);
    // (a frame made by hand with no time in it is a still: the lens is already where it should be)
    focus.dist.value += (fd - focus.dist.value) * (dt > 0 ? 1 - Math.exp(-dt * 2.5) : 1);
    focus.range.value = (world.post?.range ?? 22) + focus.dist.value * (world.post?.rangeK ?? 2.2);
    // (the lens blur is counted in pixels of the picture: keep it the same share of the view at any size)
    focus.bokeh.value = (world.bokeh ? world.bokeh(focus.dist.value) : world.post?.bokeh ?? 0.5) * (canvas.height / 1080);

    // what you could act on
    const r = free ? world.reach?.() : '';
    const now = r && !r.wait; // (a word is something a click does now; { w, wait } is said to be coming)
    const h = (r && (r.w || r)) || (free && dragWord ? 'click and drag to look' : '') || (free && touchWord ? 'left thumb walks · drag to look' : '');
    const hk = `${now ? 1 : 0}${state.device}${h}`;
    if (hk !== hintNow) {
      hintNow = hk;
      if (h) hintWord.textContent = h;
      hintKey.textContent = { touch: 'tap', pad: 'A' }[state.device] ?? 'click';
      hintEl.classList.toggle('on', !!h);
      hintEl.classList.toggle('now', !!now);
      dotEl.classList.toggle('now', !!now);
      dotEl.classList.toggle('near', !!r && !now);
    }
    dotEl.classList.toggle('on', free);
    E.guide?.frame(dt);
    showLeave();
    sayStep();
    if (!blind) draw();
  }

  /* ───────── the loop, and the frame rate as it really is ───────── */
  const times = [];
  const adapt = { t0: performance.now(), n: 0, wait: 0 };
  let last = performance.now();
  function frame() {
    const now = performance.now();
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (state.paused || !state.started) readPad(dt);
    if (state.hold || state.paused || state.waiting || innerWidth < 8 || innerHeight < 8) return;
    times.push(now);
    if (times.length > 1200) times.shift();
    tick(dt);
    if (state.frame % 2 === 0) drawRibbon();
    // automatic resolution: if two seconds ran under 48 frames a second, draw fewer pixels; after a calm while, try more again
    adapt.n++;
    if (now - adapt.t0 > 2000) {
      const rate = (adapt.n * 1000) / (now - adapt.t0);
      if (!document.hidden && adapt.n > 20 && !PRfixed && !params.has('fixed')) {
        if (rate < 48 && budget > 0.6e6) {
          budget *= 0.8;
          adapt.wait = now + 20000;
          resize();
        } else if (rate > 58.5 && budget < Q.pixels && now > adapt.wait) {
          budget = Math.min(Q.pixels, budget * 1.2);
          adapt.wait = now + 8000;
          resize();
        }
      }
      adapt.t0 = now;
      adapt.n = 0;
    }
    if (DEBUG && state.frame % 20 === 0) {
      const f = fps(1);
      $('dbg').textContent =
        `${world?.name} · ${backend} ${quality}  ${canvas.width}x${canvas.height} (pr ${PR.toFixed(2)})\n` +
        `${f.fps} fps (worst ${f.worst})${document.hidden ? '  HIDDEN' : ''}\n` +
        `at ${player.pos.x.toFixed(1)}, ${player.pos.z.toFixed(1)} (y ${player.pos.y.toFixed(1)})  yaw ${player.yaw.toFixed(2)} pitch ${player.pitch.toFixed(2)}\n` +
        `tune ${tune.n.toFixed(3)}  rest ${rest.amt.toFixed(2)}  ${world?.status?.() ?? ''}`;
    }
  }
  /** Frames a second over the last `sec` seconds of real time, and the worst single frame as a rate. */
  function fps(sec = 5) {
    const now = performance.now();
    const ts = times.filter((t) => now - t <= sec * 1000);
    if (ts.length < 3) return { fps: 0, worst: 0, frames: ts.length, hidden: document.hidden };
    let worst = 0;
    for (let i = 1; i < ts.length; i++) worst = Math.max(worst, ts[i] - ts[i - 1]);
    return { fps: +(((ts.length - 1) * 1000) / (ts[ts.length - 1] - ts[0])).toFixed(1), worst: +(1000 / worst).toFixed(1), frames: ts.length, hidden: document.hidden };
  }

  /* ───────── stills ───────── */
  /**
   * The picture as a 2D canvas of ow × oh. It is drawn into a render target and read back, because a WebGPU canvas
   * hands toBlob() the frame before the one just drawn. Time stands still meanwhile; the edge smoothing settles first.
   */
  async function grab(w, h, ow = w, oh = h) {
    state.hold = true;
    const pr = Math.max(1, Math.min(2, Math.sqrt(Q.pixels / (w * h))));
    resize(w, h, pr);
    const W = Math.floor(w * pr);
    const H = Math.floor(h * pr);
    for (let i = 0; i < 40; i++) tick(0, true);
    const rt = new THREE.RenderTarget(W, H, { depthBuffer: false });
    newFrame();
    renderer.setRenderTarget(rt);
    pipeline.render();
    renderer.setRenderTarget(null);
    const px = await renderer.readRenderTargetPixelsAsync(rt, 0, 0, W, H);
    rt.dispose();
    const full = document.createElement('canvas');
    full.width = W;
    full.height = H;
    const img = new ImageData(W, H);
    const row = px.length / H; // (rows may be padded)
    // (the WebGL fallback hands the rows back from the bottom up)
    const flip = backend === 'webgl';
    for (let y = 0; y < H; y++) img.data.set(px.subarray(y * row, y * row + W * 4), (flip ? H - 1 - y : y) * W * 4);
    full.getContext('2d').putImageData(img, 0, 0);
    // scaled down by halves, so every pixel counts (as a careful resize would)
    let src = full;
    while (src.width / 2 >= ow && src.height / 2 >= oh) {
      const half = document.createElement('canvas');
      half.width = Math.floor(src.width / 2);
      half.height = Math.floor(src.height / 2);
      const hx = half.getContext('2d');
      hx.imageSmoothingQuality = 'high';
      hx.drawImage(src, 0, 0, half.width, half.height);
      src = half;
    }
    const out = document.createElement('canvas');
    out.width = ow;
    out.height = oh;
    const ox = out.getContext('2d', { willReadFrequently: true });
    ox.imageSmoothingQuality = 'high';
    ox.drawImage(src, 0, 0, ow, oh);
    resize();
    state.hold = false;
    last = performance.now();
    adapt.t0 = last;
    adapt.n = 0;
    return out;
  }
  const post = async (name, blob, ext = 'png', dir = 'work') => fetch(`/shot?name=${encodeURIComponent(name)}&ext=${ext}&dir=${dir}`, { method: 'POST', body: blob });
  const shot = async (name, w = 1280, h = 720, dir = 'work') => {
    const c = await grab(w, h);
    const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
    await post(name, blob, 'png', dir);
    return `${name} ${w}x${h} ${blob.size}`;
  };
  /**
   * Brightness of the picture (display values, 0.2126 R + 0.7152 G + 0.0722 B, picture scaled to 96 × 96):
   * measured the same way as refs/look/palette.json (targets in PLAN.md 6.4).
   */
  const luma = async (w = 1080, h = 1080) => {
    const c = await grab(w, h, 96, 96);
    const px = c.getContext('2d').getImageData(0, 0, 96, 96).data;
    const l = [];
    for (let i = 0; i < px.length; i += 4) l.push((0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255);
    l.sort((a, b) => a - b);
    const q = (f) => +l[Math.floor(f * (l.length - 1))].toFixed(3);
    return { mean: +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(3), median: q(0.5), p90: q(0.9), p99: q(0.99) };
  };
  const waitCard = () => (renderer.backend.device ? renderer.backend.device.queue.onSubmittedWorkDone() : new Promise((r) => setTimeout(r, 30)));

  const E = {
    THREE, renderer, camera, canvas, pipeline, params, DEBUG, Q, quality, backend,
    state, player, tune, rest, keys, focus, fx, pixelAngle, worlds, save,
    say, note, go, enter, teleport, active, waitCard, begin, tick, opt, pause, turn, once,
    /** Draws Tune to a place on the dial. */
    turnTo: (n) => turn((n - tune.n) / Math.max(0.4, 1 - 0.6 * (E.guide?.near ?? 0) ** 3)),
    /** Sets one of the player's settings, and keeps it. */
    setOpt: (k, v) => {
      opt[k] = v;
      try {
        localStorage.setItem(OPT_KEY, JSON.stringify(opt));
      } catch {}
      if (k === 'bright') (fx.gamma.value = 1 / v), tick(0, true);
      if (k === 'calm' && world) applyPost(world);
      audio?.levels();
      E.music?.levels();
    },
    home: () => go(HOME()),
    get world() { return world; },
    get audio() { return audio; },
    get noteOpen() { return !!noteOpen; },
    get bloom() { return bloomPass; },
    add: (w) => ((worlds[w.name] = w), w),
  };

  /* ───────── debug handle (PLAN.md section 8) ───────── */
  window.__g = {
    E, THREE, camera, renderer, pipeline, player, state, tune, rest, focus, fx, keys, quality, backend, Q, worlds, save,
    get world() { return world; },
    get w() { return world; },
    get PR() { return PR; },
    get budget() { return budget; },
    setPR: (v) => ((PRfixed = v), resize()),
    /** Goes to a world at once (no fades), or with them if `slow`. */
    go: (name, slow = false, opt = {}) => go(name, { instant: !slow, ...opt }),
    tp: (x, z, yaw = player.yaw, pitch = player.pitch, y = null) => teleport(x, z, yaw, pitch, y),
    /** Runs n frames by hand (the pane throttles animation when it is hidden). step(0) draws again without moving time on. */
    step: (n = 1, dt = 1 / 60) => {
      if (n === 0) return void tick(0, true);
      for (let i = 0; i < n; i++) tick(dt, true);
    },
    begin,
    say, note,
    /** Rest for stills: restNow(sec) starts one already `sec` seconds old where you stand; restOff() holds it away; restAuto() gives it back. */
    restNow: (sec = 6) => {
      state.rest = 'on';
      rest.on = true;
      rest.since = state.t - sec;
      rest.amt = 1;
      rest.r = Math.min(world?.restReach ?? 70, 2.2 * sec + 0.6 * sec * sec);
      rest.c.set(player.pos.x, player.pos.z);
    },
    restOff: () => ((state.rest = 'off'), (rest.on = false), (rest.amt = 0)),
    restAuto: () => ((state.rest = 'auto'), active()),
    shot, luma, fps, grab,
    /** Takes every checkpoint of the world you are in, at 1080 × 1080, 1280 × 720 and 720 × 1280, into shots/<dir>/. */
    checkpoints: async (dir = 'work', sizes = [[1080, 1080, 'sq'], [1280, 720, 'wide'], [720, 1280, 'tall']]) => {
      const out = {};
      const g = window.__g;
      // (nothing you do with mouse or keys in the pane meanwhile may turn the eye: the stills are taken as set)
      state.auto = () => {};
      for (const v of world.views || []) {
        g.restOff();
        await v.prep?.();
        state.fov = v.fov || 0;
        teleport(v.at[0], v.at[1], v.at[2], v.at[3], v.y ?? null);
        v.after?.();
        for (const [w, h, tag] of sizes) await shot(`${world.name}-${v.name}-${tag}`, w, h, dir);
        out[v.name] = await luma(1080, 1080);
      }
      state.fov = 0;
      state.auto = null;
      g.restAuto();
      await post(`${world.name}-luma`, new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }), 'json', dir);
      return out;
    },
    /** With ?gpu: three.js's own timing of the last frame. */
    gpu: async () => {
      await renderer.resolveTimestampsAsync(THREE.TimestampQuery.COMPUTE);
      await renderer.resolveTimestampsAsync(THREE.TimestampQuery.RENDER);
      return { compute: +renderer.info.compute.timestamp.toFixed(2), render: +renderer.info.render.timestamp.toFixed(2) };
    },
    /** Milliseconds a frame, drawn back to back with the card waited for (free of the screen's 60 a second). */
    bench: async (n = 40) => {
      state.hold = true;
      for (let i = 0; i < 4; i++) tick(1 / 60, true);
      await waitCard();
      const t0 = performance.now();
      for (let i = 0; i < n; i++) {
        tick(1 / 60, true);
        if (i % 4 === 3) await waitCard();
      }
      await waitCard();
      state.hold = false;
      last = performance.now();
      return +((performance.now() - t0) / n).toFixed(2);
    },
    /** Records `sec` seconds of the view with its sound to shots/<dir>/<name>.webm. */
    record: (name = 'clip', sec = 30, dir = 'work') =>
      new Promise((resolve) => {
        const stream = canvas.captureStream(60);
        audio?.tap.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
        const rec = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9,opus', videoBitsPerSecond: 18e6 });
        const chunks = [];
        rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        rec.onstop = async () => {
          const blob = new Blob(chunks, { type: 'video/webm' });
          await post(name, blob, 'webm', dir);
          resolve(`${name}.webm ${blob.size}`);
        };
        rec.start(1000);
        setTimeout(() => rec.stop(), sec * 1000);
      }),
  };

  /** Starts the loop in the first world. */
  E.run = async (first) => {
    const at = params.get('at');
    await go(worlds[at] ? at : first, { instant: true });
    fx.fade.value = 1;
    renderer.setAnimationLoop(frame);
    $('prompt').textContent = TOUCH ? 'Tap to begin' : 'Click to begin';
    $('mark')?.classList.remove('turn'); // (the mark over the word turned while the game was made ready: now it rests)
    if (DEBUG) begin();
  };
  return E;
}
