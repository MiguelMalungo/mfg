/*
 * Chapter 6, The Way Home and the Robe (SCRIPT.md: chapter 6; "How it is staged", 6a to 6c).
 *
 *   shore     Egypt's harbour at dawn (the place `egypt`, its dawn tone): J 62, one press, and their dress falls
 *             (left in their land); the writing on his chest blazes. J 63, and east along the shore to the road.
 *   homeroad  Sarbug walked the other way (the place `sarbug`): J 64-65, the letter flies ahead as his lamp (the
 *             chasers session's `C.letter(true)`), the last and biggest chase (their `sleeper6b` set, `bottle6b`
 *             bottles, from `spawn_reverse`); J 69 on the way; out at the left edge toward Maishan.
 *   robe      the robe (painting 12-robe-mirror-1; the scenes session's stand-in stage until its place is built):
 *             J 70-71, J 75; the twin treasurers; the mirror (`robe.js`: J 76, 78, 95, 97, and the pour); then
 *             what the robe says, J 80, 86, 88-89, 91 and W. Up to the last stair: chapter 7.
 *
 * (In the script the robe speaks before it reaches for him; robe.js runs the mirror, the reach and the pour as one
 * moment, so its speech is laid after the pour here. One place to change if the scenes session gives a hook.)
 */
import { overHead } from './common.js';
const PI = Math.PI;

/* the picture's tone: the place's own dawn when the looks session gives `E.tone`; until then nothing (by day) */
function tone(S, name, sec = 2.5) {
  if (typeof S.E.tone === 'function') return S.E.tone(name === 'day' ? null : name, sec);
  if (typeof S.ch.tone === 'function') return S.ch.tone(name, sec);
  return null;
}

/* ───────── 6a the shore at dawn ───────── */
const shore = {
  name: 'shore',
  place: 'egypt',
  wears: ['dress'],
  grown: true,
  spawn: 'strip_robe',
  marks: {
    strip_robe: { x: -0.11, z: -17.99, facing: PI / 2 },
    lookout: { x: 9.28, z: -20.45 },
    roadEdge: { x: 9.6, z: -17.99, facing: PI / 2 },
  },
  exits: { road: { mark: 'roadEdge', to: 'homeroad', r: 1.4 } },
  ground: { x: [-10.6, 10.6], z: [-21.2, -15.2], tone: '#e0d3b8' },
  start: { heart: { on: true, gold: true, bright: 0.22, name: 'son of kings' } },
  sound: { air: 0.3, water: 0.5 },
  async setup(S) {
    await tone(S, 'dawn', 0.1);
    S.onLeave(() => tone(S, 'day', 0.1));
  },
  beats: [
    { lock: true },
    { line: 'J62', sec: 6, wait: false },
    // one press: their dress falls, and is left in their land
    {
      do: (S) =>
        S.thing({
          id: 'strip',
          at: overHead(S),
          word: 'take off',
          radius: 3,
          facing: false,
          onAct: async (th) => {
            th.enabled = false;
            S.E.hero.play('Doff').then(() => S.E.hero.unpose());
            // (off 0.95 s into Doff, his arms straight up over his head: the change hidden; character r2)
            await S.wait(0.95);
            const { wear } = await import('../wear.js');
            await wear(S.E, 'dress', false);
            // what falls: a heap of their cloth at his feet (a stand-in until the character session's dress can fall)
            const { bundle } = await import('./common.js');
            const heap = bundle(0x3e342a);
            heap.scale.set(0.9, 0.35, 0.9);
            const h = S.E.hero.pos;
            heap.position.set(h.x + 0.35, h.y, h.z + 0.25);
            S.ch.scene.add(heap);
            S.story.dressed = false;
            S.E.save.set('dressed', false);
            // the writing on his chest blazes
            S.heart.set({ bright: 1 });
            S.audio?.chime?.();
          },
        }),
    },
    { act: 'strip' },
    { lock: false },
    { line: 'J63', sec: 7, wait: false },
    { heart: { pull: 'roadEdge' } },
    { exit: 'road' },
  ],
};

/* ───────── 6b the road home through Sarbug ───────── */
const homeroad = {
  name: 'homeroad', words: 'light', // (night: pale ink)
  place: 'sarbug',
  bare: ['dress'],
  grown: true,
  spawn: 'spawn_reverse',
  marks: {
    spawn_reverse: { x: 13.45, z: -41.85, facing: -PI / 2 },
    letter_1: { x: 7.42, z: -29.98 },
    letter_2: { x: -0.58, z: -29.98 },
    letter_3: { x: -8.58, z: -29.98 },
    letter_4: { x: -16.22, z: -29.98 },
    westEdge: { x: -16.383, z: -28.677, facing: -PI / 2 },
  },
  exits: { back: { mark: 'westEdge', to: 'robe', r: 1.8, sameEdge: true } },
  ground: { x: [-22, 19], z: [-43, -18], tone: '#bdb4a2' },
  start: { heart: { on: true, gold: true, bright: 1, name: 'son of kings', pull: 'letter_1' } },
  sound: { air: 0.4, drone: 0.25 },
  async setup(S) {
    const { chase } = await import('./common.js');
    const info = S.ch.info || {};
    // the last chase: every sleeper on the road turns toward him; the letter's light is a ring they will not enter
    S.obj.chase = await chase(S, {
      set: 'sleeper6b',
      bottleSet: 'bottle6b',
      spawn: info.marks?.spawn_reverse ?? S.mark('spawn_reverse'),
      lights: [],
      sleepers: [],
      bottles: [],
    });
    S.obj.chase?.letter?.(true);
  },
  beats: [
    { lock: true },
    { line: 'J64', sec: 5 },
    { line: 'J65', sec: 7, wait: false },
    { lock: false },
    { reach: 'letter_1', r: 2.2, skipIf: (S) => !!S.obj.chase?.letterMet?.(1) }, // (met by passing it at any depth: the prince starts 12 m deeper than its marks; chasers, proof r10)
    // (Sarbug's added crack is gone (places B, 12-10 evening): the walk back is one piece)
    { heart: { pull: 'letter_3' } },
    { reach: 'letter_2', r: 2.2, skipIf: (S) => !!S.obj.chase?.letterMet?.(2) }, // (met by passing it at any depth: the prince starts 12 m deeper than its marks; chasers, proof r10)
    { line: 'J69', sec: 5, wait: false },
    { reach: 'letter_3', r: 2.2, skipIf: (S) => !!S.obj.chase?.letterMet?.(3) }, // (met by passing it at any depth: the prince starts 12 m deeper than its marks; chasers, proof r10)
    { heart: { pull: 'westEdge' } },
    { reach: 'letter_4', r: 2.4, skipIf: (S) => !!S.obj.chase?.letterMet?.(4) }, // (met by passing it at any depth: the prince starts 12 m deeper than its marks; chasers, proof r10)
    { exit: 'back' },
  ],
};

/* ───────── 6c the robe ───────── */
const robeState = {};
let robeStill = null; // (the robe held still between its mirroring and its reaching)
const robe = {
  name: 'robe',
  stage: 'robe', // (scenes/stage.js STAGES.robe, until a place `robe` is built)
  bare: ['dress'],
  grown: true,
  spawn: 'start',
  marks: { start: { x: 0, z: 0.8, facing: PI }, treasurerA: { x: -1.7, z: -0.6 }, treasurerB: { x: 1.7, z: -0.6 } },
  stageMarks: { start: { x: 0, z: 0.8, facing: PI }, treasurerA: { x: -1.7, z: -0.6 }, treasurerB: { x: 1.7, z: -0.6 } },
  exits: {},
  ground: { x: [-3, 3], z: [-3.5, 2], tone: '#d6ccb8' },
  start: { heart: { on: true, gold: true, bright: 1, name: 'son of kings' } },
  sound: { air: 0.3 },
  async setup(S) {
    // the twin treasurers are in the painting itself (places A's robe, 12-robe-mirror-1): two, yet one shape upon both
  },
  beats: [
    { lock: true },
    { line: 'J70', sec: 5 },
    { line: 'J71', sec: 5 },
    { line: 'J75', sec: 7 },
    { lock: false },
    // the robe as his mirror (J76, J78); it stops, still, facing him, and he is held (scenes/robe.js mirror)
    {
      special: 'robe',
      fn: 'mirror',
      opts: { moment: robeState },
      pass: true,
      word: 'raise',
      // (scenes/robe.js's moments now: come (he walks in under the robe, to M.spot), arrive, raise (the press: his hand
      // up), form, beat, still)
      goal: (S) => {
        const M = robeState;
        if (M.phase === 'come' && M.spot) return { type: 'reach', mark: 'robe', x: M.spot[0], z: M.spot[2], r: 0.1, route: [] };
        return { type: 'press', now: M.phase === 'raise' && !(M.raised > 0), route: [] };
      },
    },
    { do: (S) => void (robeStill = S.result) },
    // the poem's order: the treasurers, then the robe ready to speak and speaking, then its reaching
    { lock: true },
    { line: 'J80', sec: 6 },
    { line: 'J86', sec: 6 },
    { line: 'J88_89', sec: 7 },
    { line: 'J91', sec: 7 },
    { line: 'W_grew', sec: 6 },
    { lock: false },
    // it reaches (J95), he runs to it, it pours over him (J97)
    {
      special: 'robe',
      fn: () => robeStill?.reach?.() ?? null,
      opts: { moment: robeState },
      pass: true,
      goal: (S) => {
        const M = robeState;
        if (M.phase === 'reach') {
          const h = S.E.hero.pos;
          return { type: 'reach', mark: 'robe', x: h.x, z: h.z - (M.dist ?? 1), r: 0.3, route: [] };
        }
        return { type: 'press', now: false, route: [] };
      },
    },
    { do: (S) => S.E.save.set('robe', true) },
    { do: (S) => import('../wear.js').then(({ wear }) => wear(S.E, 'robe', true)) }, // (his again: J 96 on)
    // up to the last stair (chapter 7)
    { do: (S) => S.story.next('stairup') },
  ],
};

export default { n: 6, title: 'The Way Home and the Robe', scenes: [shore, homeroad, robe] };
