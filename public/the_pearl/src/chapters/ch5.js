/*
 * Chapter 5, The Serpent and the Pearl (SCRIPT.md: chapter 5; "How it is staged", 5a and 5b).
 *
 *   bay    the bay at first light (Places A/B's `bay`, painting 11-serpent-4): out along the rocks to the crest over
 *          the sea; the three names, each on the serpent's out-breath (the special-scenes session's `bay.js`, which
 *          shows the poem's lines J 58-59 and W itself). Then off the rock's right lip, toward the coils.
 *   coils  the heart of the coils (painting 11-serpent-3; on the scenes session's stand-in stage until its place is
 *          built): the coils lie down as a spiral path; he walks it in and takes the pearl (`coils.js`, J 61).
 *          Then back to the shore at dawn: chapter 6.
 *
 * Both moments count raw presses (`pass: true`). Each beat's `goal` tells the story's robot what to do: press on the
 * out-breath; walk the path's points inward; press when the pearl is in reach.
 */
const PI = Math.PI;

/* what the two moments keep of their own state (bay.js `o.state`, coils.js `o.moment`) */
const bayState = {};
const coilsState = {};

/* ───────── 5a the bay ───────── */
const bay = {
  name: 'bay', words: 'light', // (night: pale ink)
  wears: ['dress'],
  grown: true,
  spawn: 'spawn',
  marks: {
    spawn: { x: -7.22, z: -20.32, facing: PI },
    names: { x: -7.61, z: -22.41 },
    onLip: { x: -6.261, z: -20.668 },
  },
  // until the bay's place is built: the scenes session's stand-in stage, its ground round the painted figure
  stage: 'bay',
  stageMarks: { spawn: { x: -1.2, z: 1.0, facing: PI }, names: { x: 0, z: 0 }, onLip: { x: 2.4, z: -0.6 } },
  exits: { on: { mark: 'onLip', to: 'coils', r: 0.7 } },
  ground: { x: [-12, -2], z: [-27, -16], tone: '#cbc4b4' },
  start: { heart: { on: true, gold: true, bright: 1, name: 'son of kings', pull: 'names' } },
  sound: { air: 0.35, water: 0.7 },
  beats: [
    // out along the rocks, to the crest over the sea
    { reach: 'names', r: 1.1 },
    { heart: { pull: null } },
    // the three names (it cannot be failed)
    {
      special: 'bay',
      fn: 'play',
      opts: { state: bayState },
      pass: true,
      word: 'speak',
      goal: () => {
        const b = bayState.breath;
        const now = bayState.phase === 'wait' && !!b && b.dir === 'out' && b.k > 0.2 && b.k < 0.75 && !b.said;
        return { type: 'press', now, route: [] };
      },
    },
    // it sleeps: off the rock's lip, toward the middle of the coils
    { heart: { pull: 'onLip' } },
    { exit: 'on' },
  ],
};

/* ───────── 5b the heart of the coils ───────── */
const coils = {
  name: 'coils', words: 'light', // (night: pale ink)
  wears: ['dress'],
  stage: 'coils', // (scenes/stage.js STAGES.coils, until a place `coils` is built)
  grown: true,
  spawn: 'start',
  marks: { start: { x: 0, z: 0, facing: PI } },
  exits: {},
  ground: { x: [-3, 3], z: [-3, 3], tone: '#c8c2b6' },
  start: { heart: { on: true, gold: true, bright: 1, name: 'son of kings' } },
  sound: { air: 0.3, water: 0.8 },
  setup(S) {
    if (S.ch.shot) S.ch.shot.sea ??= -2; // (the painter stood on a cliff: his rock's top is y 0, the sea 2 m below)
    S.noJump = true; // (the path is the only ground there is: no jumping off it; story.js keeps it off)
    if (S.jump) S.jump.enabled = false;
  },
  beats: [
    {
      special: 'coils',
      fn: 'play',
      opts: { moment: coilsState },
      pass: true,
      word: 'take',
      goal: () => {
        const d = coilsState;
        if (d.near) return { type: 'press', now: true, route: [] };
        if (d.phase === 'walk' && Array.isArray(d.path) && d.path.length) {
          // the path's points still ahead of him, in order, to the pearl
          const s = d.s ?? 0;
          const route = d.path.map((p, i) => ({ mark: `coil${i}`, x: p[0], z: p[2], s: p[3] })).filter((p) => p.s > s + 0.4);
          // (the path's last sample can lie just outside the take's reach (2.2 m from the pearl's edge: the bot stood at
          // 2.2x for minutes), so the aim runs a metre on along its last leg, toward the pearl, or to the pearl itself)
          const last = d.path[d.path.length - 1], prev = d.path[d.path.length - 2] || last;
          const lx = last[0] - prev[0], lz = last[2] - prev[2], ll = Math.hypot(lx, lz) || 1;
          const aim = d.pearlAt || { x: last[0] + lx / ll, z: last[2] + lz / ll };
          return { type: 'reach', mark: 'pearl', x: aim.x, z: aim.z, r: 0.3, route };
        }
        return { type: 'press', now: false, route: [] };
      },
    },
    { do: (S) => S.E.save.set('pearl', true) },
    { do: (S) => import('../wear.js').then(({ wear }) => wear(S.E, 'pearl', true)).then(() => S.E.glow?.('pearl', 0.8)) }, // (in his right hand from now, and shining: the look lights it only when asked)
    // back to the shore at dawn (chapter 6)
    { do: (S) => S.story.next('shore') },
  ],
};

export default { n: 5, title: 'The Serpent and the Pearl', scenes: [bay, coils] };
