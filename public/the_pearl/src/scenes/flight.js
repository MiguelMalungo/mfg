/*
 * The flight (chapter 4): the letter, flying as an eagle, "the king of all birds", from the East down to Egypt, in
 * about a minute. Seen from the side; fast and glad; it cannot be failed.
 *
 *   const { play } = await import('../scenes/flight.js');
 *   const { seconds } = await play(E, { lines: true });
 *
 * W/S or the arrows (a thumb on the stick) climb and dive; A/D a little forward and back (the world beneath goes a
 * little faster or slower). A press is one strong beat of the wings. The far country slides beneath in painted bands
 * (flight/land.js), its light going from the East's gold through grey to a night over Sarbug, where hands of ink reach
 * up at the bird and fall away when its seal flares (flight/hands.js), to Egypt's dusk, where it stoops toward the
 * ring of black rocks in its bay and the picture goes dark. Then the chapter's own scene comes back, its camera as the stage's leave() leaves it.
 *
 * Unlike the other moments it takes over the whole picture: its own THREE.Scene, and the engine's camera set each frame
 * from a rider (after the engine's camera, before the picture). `now` is its state, for tests (try-flight.js).
 */
import * as THREE from 'three/webgpu';
import { every, until, fade, hands, clamp, smooth, ease } from './kit.js';
import { makeSound } from './sound.js';
import { LINES, OWN } from './lines.js';
import { loadSheets, lightAt } from './flight/paint.js';
import { makeLand, RING } from './flight/land.js';
import { makeEagle } from './flight/eagle.js';
import { makeHands } from './flight/hands.js';
import { makeDrops } from './flight/drops.js';
import { makeInk } from './flight/ink.js';

const ease3 = (k) => k * k * (3 - 2 * k);

const DUR = 62; // seconds from the East to Egypt at the bird's own speed
const DEPTH = 12; // the eagle's distance from the eye (m)
const V = 8; // metres a second the country goes by
const HANDS = [0.55, 0.61, 0.655, 0.695, 0.725, 0.732, 0.76, 0.766, 0.772]; // when they rise (share of the way)
const BELLS = [880, 987.8, 1174.7, 1318.5];
const PAPER = new THREE.Color(0.93, 0.89, 0.8);
const INK_DARK = new THREE.Color(0.05, 0.042, 0.036);
const INK_PALE = new THREE.Color(0.12, 0.115, 0.11);
const plateTone = new THREE.Color(1, 1, 1);
const birdTone = new THREE.Color(1, 1, 1);
const STOOP = [0.93, 1.0]; // (share of the way: it leaves the sky for the ring of rocks)
const HOLD = 2.4; // (seconds it stays on the ring before the dark)
/** How to fly, and that a press beats the wings: lines.js's own words (ours, not the poem's), as two marks. */
const howTo = (touch) => {
  const own = touch ? OWN.flightTouchBeat : OWN.flightKeysBeat;
  if (own) return own;
  const base = touch ? OWN.flightTouch : OWN.flightKeys;
  return { ...base, t: `${base.t}; ${touch ? 'tap' : 'space'} to beat your wings` };
};

/** The moment's state while it runs (and its last state after), for tests. */
export let now = null;
let runs = 0;

export default (S, beat = {}) => play(S.E, { lines: beat.lines });

export async function play(E, o = {}) {
  const st = (now = {
    run: ++runs, phase: 'in', p: 0, seconds: 0, ex: 0, ey: 0, beats: 0, presses: 0, flares: 0, cast: false,
    hands: { spawned: 0, touched: 0, live: 0, most: 0 }, lines: [], climbed: 0, dived: 0, highest: -9, lowest: 9, disposed: false,
    bloomAge: 9, zoom: 1, landed: null, birdPx: null, ringPx: null, surges: 0,
  });
  // (let a chapter's own fade in finish first)
  {
    const t0 = E.state.t;
    await until(E, () => (!E.state.busy && E.picture.u.fade.value > 0.99) || E.state.t - t0 > 2.5);
  }
  const ch = E.chapter;
  const sheets = await loadSheets();
  const q = new URLSearchParams(location.search);
  // (?test&flightp=0.6: start that far along the way, to look at one stretch of it; tests only)
  const startAt = q.has('test') ? clamp(+q.get('flightp') || 0, 0, 0.99) : 0;
  const hand = hands(E);
  hand.still(true); // (his feet held in the chapter behind ...)
  hand.catchActs(true);
  // (... but the flight steers by the stick: still() hides it, so it is shown again; release() gives it back)
  const stickEl = document.getElementById('stick');
  const stickVis = stickEl?.style.visibility;
  if (stickEl) stickEl.style.visibility = '';
  const touch = document.body.classList.contains('touch');
  await fade(E, 0, 0.6);

  /* ───────── its own world ───────── */
  const scene = new THREE.Scene();
  scene.name = 'flight';
  scene.background = new THREE.Color(0x14110d);
  const land = makeLand(scene, sheets, { metresPerP: V * DUR });
  const drops = makeDrops(scene, sheets);
  const eagle = makeEagle(scene, sheets);
  const ink = makeInk(scene, sheets);
  const reach = makeHands(scene, sheets, drops);
  st.cast = eagle.cast;
  E.picture.setScene(scene);
  // (a scene's painting as the picture: the wash look draws the painting and only figures from the scene; the flight
  // is its own picture, so that is off while it flies, and the chapter's own is set again after)
  const hadShot = !!E.picture.shotNow;
  if (hadShot) E.picture.shot?.(null);
  // (the camera: the engine's shot eye lets it go while the flight holds it, and takes it back after)
  const cam = E.camera;
  const kept = { pos: cam.position.clone(), quat: cam.quaternion.clone(), fov: cam.fov, aspect: cam.aspect, near: cam.near, far: cam.far };
  E.shotCam?.pause?.();
  const project = () => THREE.PerspectiveCamera.prototype.updateProjectionMatrix.call(cam);
  const snd = makeSound(E);
  const wind = snd.wind();
  const light = lightAt(0);

  st.p = startAt;
  const fly = { hold: 0, x: -0.4, y: 0.2, vy: 0, fwd: 0, boost: 0, surge: 0, camX: -0.15, camY: 0.1, shed: 0, next: HANDS.findIndex((h) => h >= startAt), said: startAt >= 0.53, kicked: false };
  if (fly.next < 0) fly.next = HANDS.length;
  // the frame as it would be without the close-in at the end (the paintings are laid by it), and the ring's place
  const frameCam = { fov: 30, aspect: 1, position: new THREE.Vector3() };
  const ringW = new THREE.Vector3();
  const _d = new THREE.Vector3();
  const _n = new THREE.Vector3();
  const _q = new THREE.Quaternion();
  const FWD = new THREE.Vector3(0, 0, -1);
  const _seal = new THREE.Vector3();
  const _c = new THREE.Color();
  const _sp = new THREE.Vector3();
  let ended = false;
  let flyPos = new THREE.Vector3();

  function frame(dt, t) {
    st.seconds += dt;
    /* the hands on the keys or the stick */
    let mx = 0;
    let my = 0;
    if (st.phase === 'fly') {
      const mv = hand.move();
      const k = mv.k ?? 1;
      mx = clamp(mv.x * k, -1, 1);
      my = clamp(mv.y * k, -1, 1);
      const presses = hand.acts();
      if (presses) {
        st.presses += presses;
        fly.vy += 1.6; // (one strong beat: up, and a little faster)
        fly.boost = 0.3;
        eagle.kick();
      }
    } else hand.acts();
    const stoop = smooth(STOOP[0], STOOP[1], st.p);
    const arrive = ease3(stoop);
    const free = 1 - smooth(STOOP[0] - 0.03, STOOP[0], st.p);
    mx *= free;
    my *= free;
    if (my > 0.3) st.climbed += dt;
    if (my < -0.3) st.dived += dt;

    /* how fast the way goes: a beat is a surge for half a second */
    fly.fwd = ease(fly.fwd, mx, 3, dt);
    fly.boost = ease(fly.boost, 0, 1.5, dt);
    fly.surge = Math.max(0, fly.surge - dt / 0.5);
    const speed = (1 + 0.25 * fly.fwd + fly.boost + 0.7 * fly.surge * fly.surge) * (1 - 0.55 * stoop);
    if (st.phase === 'fly') st.p = Math.min(1, st.p + (dt * speed) / DUR);

    /* where the bird is: climbs and dives as asked, drifts a little on its own */
    const idle = 0.35 * Math.sin(t * 0.55) * (1 - Math.min(1, Math.abs(my) * 3));
    fly.vy = ease(fly.vy, my * 2.9 + idle, 3.5, dt);
    fly.y += fly.vy * dt;
    const top = 2.0;
    const bottom = -1.9;
    if (fly.y > top) fly.y = ease(fly.y, top, 8, dt);
    if (fly.y < bottom) fly.y = ease(fly.y, bottom, 8, dt);
    fly.x = ease(fly.x, -0.4 + 1.5 * fly.fwd, 1.8, dt);
    st.highest = Math.max(st.highest, fly.y);
    st.lowest = Math.min(st.lowest, fly.y);
    const climbing = clamp(fly.vy / 2.9, -1, 1);

    /* the eye: a window on the bird's world, wide on a wide screen, tall on a phone; on a tall screen the bird and the
       hands are kept in its upper part (the words and the stick are at its foot) */
    const aspect = innerWidth / Math.max(1, innerHeight);
    const Hm = Math.max(7.6, 6.9 / aspect); // the frame's height at the bird's distance
    const tall = aspect < 1;
    if (stoop <= 0) {
      fly.camX = ease(fly.camX, fly.x * (tall ? 0.8 : 0.3), 2.5, dt);
      fly.camY = ease(fly.camY, fly.y * (tall ? 0.35 : 0.45), 2.5, dt);
    }
    const lift = tall ? 0.14 * Hm : 0;
    const fov0 = (2 * Math.atan(Hm / 2 / DEPTH) * 180) / Math.PI;
    frameCam.fov = fov0;
    frameCam.aspect = aspect;
    frameCam.position.set(fly.camX, fly.camY - lift, 0);
    // the close-in at the end: the frame turns toward the ring of rocks and closes on it (at most about twice)
    const zoom = 1 + (tall ? 0.2 : 0.4) * arrive;
    st.zoom = zoom;
    cam.position.copy(frameCam.position);
    if (arrive > 0 && st.ringSeen) {
      _d.copy(ringW).sub(cam.position).normalize();
      _q.setFromUnitVectors(FWD, _d);
      cam.quaternion.identity().slerp(_q, 0.6 * arrive);
    } else cam.quaternion.identity();
    if (cam.view?.enabled) cam.clearViewOffset();
    cam.fov = fov0 / zoom;
    cam.aspect = aspect;
    cam.near = 0.1;
    cam.far = 1000;
    project();
    cam.updateMatrixWorld();

    /* the country beneath */
    const bump = (a, b, c, d) => smooth(a, b, st.p) * (1 - smooth(c, d, st.p));
    // the owner's three paintings of the way, one after another: the East, through grey cloud, Sarbug, then Egypt;
    // each comes in through a wash of blots over the last (which stays whole under it), under a passing bank of mist
    const cloud = bump(0.3, 0.37, 0.43, 0.5);
    plateTone.setRGB(1, 1, 1).lerp(light.mist, 0.35 * cloud);
    land.veilTone.value.copy(light.mist).lerp(PAPER, 0.62);
    reach.wash.value.copy(light.mist).lerp(PAPER, 0.45);
    lightAt(st.p, light);
    land.update(dt, V * speed * dt, light, st.p + fly.hold * 0.004, {
      east: 1 - smooth(0.435, 0.44, st.p),
      sarbug: smooth(0.36, 0.43, st.p) * (1 - smooth(0.875, 0.88, st.p)),
      egypt: smooth(0.8, 0.87, st.p),
      mistFar: 0.3 + 0.5 * cloud,
      mistMid: 0.25 + 0.5 * cloud,
      mistLow: 0.3 + 0.4 * cloud,
      front: 0.3 + 0.4 * cloud + 0.25 * (1 - smooth(0.02, 0.08, st.p)),
      bank: 0.75 * (bump(0.0, 0.01, 0.04, 0.07) + bump(0.32, 0.36, 0.44, 0.48) + bump(0.79, 0.82, 0.86, 0.89)),
      veil: 0.9 * bump(0.5, 0.55, 0.79, 0.84),
    }, frameCam, plateTone);
    land.ways.egypt.point(RING[0], RING[1], ringW);
    st.ringSeen = st.p > 0.8;

    /* the bird: its flight, and at the end down to the ring's arch, smaller as it goes, alighting there */
    flyPos.set(fly.x, fly.y, -DEPTH);
    const pos = _sp.copy(flyPos);
    let scale = tall ? 0.82 : 1;
    if (arrive > 0 && st.ringSeen) {
      // (the ring as seen now, at the bird's distance along the same line of sight)
      _n.copy(ringW).project(cam);
      _d.set(_n.x, _n.y, 0.5).unproject(cam).sub(cam.position).normalize();
      const fwd = FWD.clone().applyQuaternion(cam.quaternion);
      const target = _n.copy(cam.position).addScaledVector(_d, DEPTH / Math.max(0.2, _d.dot(fwd)));
      pos.lerp(target, ease3(smooth(0, 0.92, arrive)));
      scale *= 1 - 0.5 * arrive;
    }
    st.ex = pos.x;
    st.ey = pos.y;
    // (a dark rim, a halo, round it: none. It reads by its own paper and ink.)
    const pose = {
      x: pos.x, y: pos.y, z: pos.z, scale,
      pitch: (0.3 * climbing) * (1 - stoop) - 0.4 * Math.sin(Math.PI * Math.min(1, stoop * 1.1)),
      roll: (-0.12 * climbing + 0.04 * Math.sin(t * 0.8)) * (1 - stoop),
      flap: stoop > 0.02 || climbing < -0.35 ? 0 : 1,
      rate: 0.45 + 0.7 * Math.max(0, climbing) + 0.3 * fly.boost,
    };
    // (it opens its wings to stop as it comes down on the ring)
    if (!fly.kicked && stoop > 0.94) (fly.kicked = true), eagle.kick();
    birdTone.copy(light.bird);
    { const l = 0.3 * birdTone.r + 0.59 * birdTone.g + 0.11 * birdTone.b; birdTone.lerp(_c.setRGB(l, l, l), 0.6); }
    if (eagle.update(dt, pose, birdTone, t)) {
      snd.wing(0.12 + 0.06 * Math.max(0, climbing));
      st.beats = eagle.st.beats;
      if (st.phase === 'fly' && stoop < 0.5) {
        // the beat: ink thrown back off the wings, and the way surges by
        fly.surge = 1;
        st.surges++;
        const night = smooth(0.46, 0.53, st.p) * (1 - smooth(0.8, 0.86, st.p));
        const col = _c.copy(INK_DARK).lerp(INK_PALE, night);
        const span = eagle.spanWorld();
        _seal.set(pos.x - 0.12 * span, pos.y + 0.12 * span, pos.z);
        ink.spray(_seal, span * (0.45 + Math.random() * 0.2), col, 0.5);
      }
    }

    /* ink shed from its tail */
    fly.shed -= dt;
    if (fly.shed <= 0 && st.phase === 'fly' && stoop < 0.3) {
      fly.shed = 0.25 + Math.random() * 0.4;
      drops.shed(eagle.drip(), new THREE.Vector3(0, -0.3, 0), 0.08 + Math.random() * 0.1, 1.1 + Math.random() * 0.6);
    }
    drops.color.copy(light.land).lerp(new THREE.Color(0.04, 0.035, 0.03), 0.6);
    drops.update(dt, 2.6 * speed);

    /* Sarbug: hands of ink rising from below at the bird; the seal blooms red in their faces */
    if (!fly.said && st.p >= 0.53) {
      fly.said = true;
      if (o.lines !== false) say(LINES.sarbug, 8, 'sarbug');
    }
    const halfW = (Hm * aspect) / 2;
    while (fly.next < HANDS.length && st.p >= HANDS[fly.next]) {
      const i = fly.next++;
      // (from the lower third of a wide frame; on a tall one from under the bird's two thirds, above the words)
      const bottomY = tall ? fly.camY - lift - Hm * 0.1 : fly.camY - (Hm / 2) * 0.95;
      const spread = (i * 0.37) % 1;
      reach.spawn({ x: fly.camX + halfW * (tall ? -0.75 + 1.3 * spread : -0.55 + 1.0 * spread), bottom: bottomY, reach: 2.2 + ((i * 0.53) % 1) * 1.0 });
      st.hands.spawned++;
    }
    reach.tint.value.setRGB(1, 1, 1).lerp(light.land, 0.2);
    const _tg = new THREE.Vector3();
    eagle.sealWorld(_seal);
    reach.update(dt, t, {
      drift: 0.9 * speed,
      target: (h) => eagle.belly(h.i, _tg),
      onTouch: () => {
        st.hands.touched++;
        st.flares++;
        // a bloom of the seal's red, a third of the frame across and more, from the letter
        const fw = Hm * aspect;
        ink.flare(_seal, Math.max(fw * (tall ? 0.75 : 0.52), 3.2), eagle.spanWorld() * 0.32);
        snd.bell(BELLS[st.flares % BELLS.length], 0.13);
      },
    });
    ink.update(dt, _seal, V * speed, light.bird);
    st.bloomAge = ink.bloomAge;
    st.hands.live = reach.live.length;
    st.hands.most = Math.max(st.hands.most, reach.live.filter((h) => h.state === 'rise').length);

    /* sound; the words stay at the foot (on a tall screen the bird is kept above them) */
    wind.set(0.45 + 0.35 * (speed - 0.6) + 0.2 * Math.abs(climbing), clamp(0.4 + 0.12 * pos.y + 0.2 * fly.fwd - 0.3 * stoop));
    E.ui.figure?.(null);
    for (const m of marks) if (m.until <= st.seconds && !m.going) (m.going = true), m.h.fade(0.8);

    if (st.p >= 1 && st.phase === 'fly') st.phase = 'stoop';
    if (st.phase === 'stoop') {
      // (on the ring of black rocks, a breath held before the dark)
      fly.hold += dt;
      if (fly.hold > HOLD && !ended) {
        ended = true;
        // (for the test: where it stands, and the arch, on the screen)
        const px = (v) => {
          const n = v.clone().project(cam);
          return [((n.x + 1) / 2) * innerWidth, ((1 - n.y) / 2) * innerHeight];
        };
        st.birdPx = px(eagle.root.position);
        st.ringPx = px(ringW);
        st.landed = Math.hypot(st.birdPx[0] - st.ringPx[0], st.birdPx[1] - st.ringPx[1]);
      }
    }
  }
  const marks = [];
  const say = (line, sec, name) => {
    E.ui.card(line, sec);
    st.lines.push(name);
  };

  const stop = every(E, frame);
  frame(0, E.state.t); // (the first picture already the bird's)
  st.phase = 'fly';
  {
    // how to fly: our own words on the picture, large, at the top of the frame (clear of the bird and the stick),
    // each part with its key under it
    const own = howTo(touch);
    const partsT = own.t.split(/;\s*/);
    const keys = touch ? ['drag', 'tap'] : ['W  S', 'space'];
    if (E.ui.mark) {
      // (each measured first, then laid one under the other from just under the top: they never overlap)
      const opt = (i) => ({ x: innerWidth / 2, y: -999, kind: 'task', key: keys[i] ?? false, call: true });
      // (on a wide screen at the upper right, clear of the bird; on a tall one across the top, above it)
      let y = touch ? 96 : 56; // (under the test sign)
      const x = touch ? innerWidth / 2 : innerWidth * 0.8;
      partsT.forEach((txt, i) => {
        const h = E.ui.mark(txt, opt(i));
        y += h.el.offsetHeight + (i ? 4 : 0);
        h.at(x, y);
        marks.push({ h, until: 9 });
      });
    } else E.ui.card(own, 9);
    st.lines.push(touch ? 'flightTouch' : 'flightKeys');
  }
  if (o.lines !== false) say(LINES.eagle, 6.5, 'eagle');
  await fade(E, 1, 0.5);
  await until(E, () => ended);
  wind.stop();
  await fade(E, 0, 1.3);

  /* ───────── give everything back ───────── */
  stop();
  E.picture.setScene(E.chapter?.scene ?? ch.scene);
  cam.clearViewOffset();
  cam.position.copy(kept.pos);
  cam.quaternion.copy(kept.quat);
  cam.fov = kept.fov;
  cam.aspect = innerWidth / innerHeight;
  cam.near = kept.near;
  cam.far = kept.far;
  project();
  cam.updateMatrixWorld();
  E.lens(null);
  if (E.shotCam?.on && E.shot) E.shotCam.resume(E.shot);
  if (hadShot) E.look?.enter?.(E.chapter ?? ch);
  E.ui.figure?.(null);
  for (const m of marks) m.h.remove();
  reach.dispose();
  ink.dispose();
  eagle.dispose();
  drops.dispose();
  land.dispose();
  st.left = scene.children.length;
  st.disposed = true;
  if (stickEl) stickEl.style.visibility = stickVis ?? '';
  hand.release();
  E.ui.prompt(null);
  st.phase = 'out';
  await fade(E, 1, 0.8);
  st.phase = 'done';
  return { seconds: +st.seconds.toFixed(2) };
}
