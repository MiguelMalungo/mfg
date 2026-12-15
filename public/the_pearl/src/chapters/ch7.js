/*
 * Chapter 7, The Gate (SCRIPT.md: chapter 7; "How it is staged", 7a and 7b).
 *
 *   stairup   the last stair (the place `stair`, chapter 1's, now climbed): in the robe, J 98, up from its foot to
 *             the gate, and through it onto the landing.
 *   received  received (Places A's `received`): to the stop before the great forms; hold to bow (J 99, J 100);
 *             J 102, J 103; the frame rises with J 105 (the looks session's rise when there is one: ink until then);
 *             the end card with the sources (title.js showEnd, through story.onEnd).
 */
import * as THREE from 'three/webgpu';
import { overHead } from './common.js';

const PI = Math.PI;
const ease = (k) => k * k * (3 - 2 * k);

/* ───────── 7a the last stair ───────── */
const stairup = {
  name: 'stairup',
  place: 'stair',
  wears: ['robe'],
  bare: ['dress'],
  grown: true,
  spawn: 'start_climb',
  marks: {
    start_climb: { x: 0, z: 22.0, facing: PI },
    mid: { x: 0, z: 11.0, facing: PI },
    gateNear: { x: 0, z: -4.2, facing: PI },
    gateIn: { x: 0, z: -5.4, facing: PI },
  },
  exits: { top: { mark: 'gateIn', to: 'received', r: 1.2 } },
  ground: { x: [-3, 3], z: [-7, 23], tone: '#e2d7c0' },
  start: { heart: { on: true, gold: true, bright: 1, name: 'son of kings', pull: 'mid' } },
  sound: { air: 0.4 },
  // (12-15, the chapter-7 phone stranger: pushing straight up the stair got no movement for 10 commands. The stair's walk
  // narrows at the post at its head (z -0.25) to a gap 0.3 m wide at x 0.3..0.6, east of the middle; a push up the
  // middle (x -0.5..0.2) ran into the post and slid nowhere. So a push that goes up the stair's last metres is led
  // toward that gap, gently, along the floor: no push to either side is needed)
  update(S, dt) {
    const hero = S.E.hero, nav = S.ch.nav, mv = S.E.input?.move?.();
    if (!hero?.at || !nav || !mv || mv.k < 0.2 || mv.y < 0.2) return;
    const z = hero.pos.z;
    if (z > 2.2 || z < -0.6) return;
    const dx = 0.45 - hero.pos.x;
    if (Math.abs(dx) < 0.02) return;
    const step = Math.sign(dx) * Math.min(Math.abs(dx), 1.6 * dt * (z < 0.8 ? 1.5 : 1));
    nav.move(hero.at, step, 0);
    hero.pos.set(hero.at.x, hero.at.y, hero.at.z);
  },
  beats: [
    { line: 'J98', sec: 7, wait: false },
    { reach: 'mid', r: 2.0 },
    { heart: { pull: 'gateNear' } },
    // (for the bot, in its place: east of the small painted post at the stair's head; places A)
    { reach: 'gateNear', r: 1.6, placeRoute: [{ x: 0.6, z: 0.4 }, { x: 0.6, z: -1.3 }] },
    { exit: 'top', placeRoute: [{ x: 0.6, z: 0.4 }, { x: 0.6, z: -1.3 }] },
  ],
};

/* ───────── 7b received ───────── */
const received = {
  name: 'received',
  wears: ['robe'],
  bare: ['dress'],
  grown: true,
  spawn: 'from_stair',
  marks: {
    from_stair: { x: 0, z: -6.26, facing: PI },
    stop: { x: 0, z: -10.32, facing: PI },
  },
  exits: {},
  ground: { x: [-6, 6], z: [-20, -4], tone: '#efe6d2' },
  start: { heart: { on: true, gold: true, bright: 1, name: 'son of kings', pull: 'stop' } },
  sound: { air: 0.35 },
  async setup(S) {
    // the great forms: light in the cloud on the thrones and between them (special scenes' formLight, the same light as
    // the end of the hall), quiet until they come forward
    const { formLight } = await import('../scenes/promise.js');
    const M = S.ch.marks;
    const SIZE = { father: 12, mother: 12, brother: 7 };
    // (a mark is where a form sits or stands; a light's `at` is its middle)
    const mid = (m, n) => ({ x: m.x, y: (m.y ?? 0) + SIZE[n] * (m.y > 1 ? 0.3 : 0.5), z: m.z });
    S.obj.lights = {};
    for (const n of ['father', 'mother', 'brother']) {
      const m = M['form_' + n];
      if (!m) continue;
      const L = formLight(S.E, { at: mid(m, n), size: SIZE[n], kind: n, scene: S.ch.scene });
      L.wake(2.5, 0.45);
      S.obj.lights[n] = { L, near: M[`form_${n}_near`] ? mid(M[`form_${n}_near`], n) : null };
    }
    S.onLeave(() => Object.values(S.obj.lights || {}).forEach((o) => o.L.remove()));
  },
  beats: [
    { reach: 'stop', r: 1.0 },
    { heart: { pull: null } },
    { lock: true },
    // hold to bow
    {
      do: (S) =>
        S.thing({
          id: 'bow',
          at: overHead(S),
          word: 'bow',
          hold: 1.6,
          radius: 3,
          facing: false,
          onAct: (th) => {
            th.enabled = false;
            S.audio?.chime?.();
          },
        }),
    },
    { act: 'bow' },
    // he bows, and stays bowed while the lines are said (Bow, then BowHold, from his own file)
    { do: (S) => void S.E.hero.play('Bow', { then: 'BowHold' }) },
    { line: 'J99', sec: 7 },
    { line: 'J100', sec: 7 },
    // the forms rise from their thrones and come forward to meet him, the brother between them, brightening, and stop
    // short of him (the lead's staging, 2026-12-09); on a tall screen the band holds all three and him
    { line: 'J102', sec: 7, wait: false },
    {
      do: async (S) => {
        const lights = Object.values(S.obj.lights || {});
        if (!lights.length) return S.wait(7);
        const sc = S.E.shotCam;
        if (innerWidth < innerHeight && sc?.band) {
          sc.lean?.([727, 466], 1);
          sc.band(0.5);
        }
        // (places A's form_*_near: risen from the thrones, before the plinths, 3.5 m short of him; brighter as they come)
        await Promise.all(lights.map(({ L, near }) => Promise.all([near ? L.moveTo(near, 7) : Promise.resolve(), L.wake(7, 1)])));
      },
    },
    { line: 'J103', sec: 7 },
    { do: (S) => S.E.hero.unpose(0.8) },
    // the frame rises toward a greater light (ink until the looks session gives the rise)
    { do: (S) => (S.E.shotCam?.band?.(null), S.E.shotCam?.lean?.(null)) },
    // (the mist comes down from the top first, where the words sit: they come once it is there, so they are dark ink on
    // pale paper and stay readable as the whole frame turns to cream)
    { do: (S) => ((S.obj.rising = typeof S.E.rise === 'function' ? S.E.rise(9) : S.tween(9, (k) => S.E.ui.ink?.(k))), S.E.ui.cardTone?.('dark')) },
    { wait: 2.4 },
    { line: 'J105', sec: 8, wait: false },
    { do: (S) => S.obj.rising },
    // the end card, with the sources
    { do: (S) => S.story.next('fin') },
  ],
};

export default { n: 7, title: 'The Gate', scenes: [stairup, received] };
