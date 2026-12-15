/*
 * Chapter 4, The Letter (SCRIPT.md: chapter 4; "How it is staged", 4a to 4c).
 *
 *   east        the East resolves (Places A's `east`): he is not there (he sleeps in Egypt), so the picture is the
 *               hall's alone. The proclamation (J 37); the kings and the great ones gather; they resolve (J 39); the
 *               nobles sign; the one press of this scene is the King's hand that seals the letter. The letter rises,
 *               and the flight (4b, the special-scenes session's `flight.js`).
 *   courtnight  the court by night (the court's place, `place: 'court'`): the letter alights (W), he starts up out of
 *               sleep (J 53), takes it up and reads (J 54); the undoing (`court.js` undoing: five presses, five lines,
 *               five things given back); then hold the letter to his chest (J 55): the world's colour comes back, and
 *               he remembers (J 56). He stands a little taller from here on (8%). Down to the bay: chapter 5.
 */
import { overHead } from './common.js';
const PI = Math.PI;

const KINGS = ['kings_1', 'kings_2', 'kings_3', 'kings_4', 'kings_5', 'kings_6'];
const NOBLES = ['nobles_1', 'nobles_2'];

/** A folded letter of paper with a gold seal: the stand-in until the cast session's letter.glb. */
async function letterThing(S) {
  const THREE = S.E.THREE;
  const have = await fetch('assets/cast/letter.glb', { method: 'HEAD' }).then((r) => r.ok).catch(() => false);
  if (have) {
    const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
    const g = (await new GLTFLoader().loadAsync('assets/cast/letter.glb')).scene;
    const b = new THREE.Box3().setFromObject(g);
    const s = 0.32 / Math.max(0.001, b.max.x - b.min.x, b.max.z - b.min.z);
    g.scale.setScalar(s);
    return g;
  }
  const g = new THREE.Group();
  const paper = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.2), new THREE.MeshStandardMaterial({ color: 0xeee5cf, roughness: 1 }));
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16), new THREE.MeshStandardMaterial({ color: 0xd9b24c, emissive: 0x6b5212, roughness: 0.4, metalness: 0.4 }));
  seal.position.y = 0.012;
  g.add(paper, seal);
  return g;
}

/* ───────── 4a the East resolves ───────── */
const east = {
  name: 'east',
  spawn: 'king_seals',
  marks: {
    start: { x: 0.925, z: -15.5, facing: PI },
    letter_table: { x: 0.925, z: -19.5 },
    seal: { x: 0.925, z: -19.5 },
    king_seals: { x: 0.925, z: -18.6, facing: PI },
    letter_rise: { x: 0.925, z: -19.5 },
    kings_1: { x: -3.2, z: -21.0 },
    kings_2: { x: -2.0, z: -22.4 },
    kings_3: { x: -0.6, z: -23.2 },
    kings_4: { x: 2.4, z: -23.2 },
    kings_5: { x: 3.8, z: -22.4 },
    kings_6: { x: 5.0, z: -21.0 },
    nobles_1: { x: -1.2, z: -19.8 },
    nobles_2: { x: 3.0, z: -19.8 },
  },
  exits: {},
  ground: { x: [-6, 8], z: [-25, -13], tone: '#d6cbb3' },
  start: { heart: { on: false } },
  sound: { air: 0.3 },
  async setup(S) {
    // he is not in the East: the picture is theirs
    const h = S.E.hero;
    h.root.visible = false;
    S.onLeave(() => (h.root.visible = true));
    for (const id of [...KINGS, ...NOBLES]) {
      const p = await S.cast.add({ id, who: id.startsWith('kings') ? 'king_east' : 'noble', ...(id.startsWith('kings') ? { variant: 'abcdef'[+id.slice(-1) - 1], pose: 'stand' } : { variant: 'ab'[(+id.slice(-1) - 1) % 2] }), at: S.mark(id), tall: id.startsWith('kings') ? 1.75 : 1.78 });
      p.face(S.mark('letter_table'));
      p.show(false);
    }
    S.obj.letter = await letterThing(S);
    const lt = S.mark('letter_table');
    S.obj.letter.position.set(lt.x, (lt.y ?? 0) + 0.85, lt.z);
    S.obj.letter.visible = false;
    S.ch.scene.add(S.obj.letter);
  },
  beats: [
    { lock: true },
    { line: 'J37', sec: 6, wait: false },
    {
      do: async (S) => {
        // the kings of the East gather at the doors, one by one
        for (const id of KINGS) {
          S.cast.get(id).show(true);
          S.audio?.step?.('stone', 0.3);
          await S.wait(0.7);
        }
      },
    },
    { line: 'J39', sec: 6 },
    {
      do: async (S) => {
        // the letter laid out; the great ones sign it
        S.obj.letter.visible = true;
        for (const id of NOBLES) {
          const p = S.cast.get(id);
          p.show(true);
          await p.walkTo(S.mark('letter_table'), { speed: 0.9 }).catch(() => {});
          await S.wait(0.8);
          await p.walkTo(S.mark(id), { speed: 0.9 }).catch(() => {});
        }
      },
    },
    // the King's right hand seals it: the scene's one press
    {
      do: (S) => {
        S.thing({
          id: 'seal',
          at: { ...S.mark('king_seals'), y: 1.0 },
          word: 'seal',
          radius: 99, // (he is not in this picture and does not move: the press is the King's, from anywhere)
          facing: false,
          onAct: (th) => {
            th.enabled = false;
            S.audio?.chime?.();
            S.obj.letter.traverse((o) => o.material?.emissive?.setHex?.(0xa07a20));
          },
        });
      },
    },
    { act: 'seal' },
    {
      do: async (S) => {
        // it rises from the table
        const L = S.obj.letter;
        const y0 = L.position.y;
        await S.tween(2.2, (k) => {
          L.position.y = y0 + k * 2.4;
          L.rotation.y = k * PI * 1.5;
        });
        L.visible = false;
      },
    },
    // the flight: you are the letter, as the eagle (the special-scenes session's scenes/flight.js; it cannot be failed)
    { special: 'flight', opts: { lines: true } },
    { do: (S) => S.story.next('courtnight') },
  ],
};

/* ───────── 4c the court by night ───────── */
const SLEEPERS = ['table_1_seat_3', 'table_2_seat_1', 'table_2_seat_4', 'table_3_seat_2', 'table_4_seat_3'];
const courtnight = {
  name: 'courtnight', words: 'light', // (night: pale ink)
  wears: ['dress'],
  place: 'court',
  spawn: 'sleep',
  marks: {
    start: { x: 0, z: -7.72, facing: PI },
    sleep: { x: -5.7, z: -10.75, facing: PI },
    kinsman: { x: -7.3, z: -10.75 },
    letter_alight: { x: -5.25, z: -11.15 },
    table_1_seat_3: { x: -7.3, z: -12.25 },
    table_2_seat_1: { x: 5.7, z: -10.75 },
    table_2_seat_4: { x: 7.3, z: -12.25 },
    table_3_seat_2: { x: -5.7, z: -15.75 },
    table_4_seat_3: { x: 5.7, z: -17.25 },
    bayEdge: { x: 0, z: -6.9, facing: 0 },
  },
  exits: { bay: { mark: 'bayEdge', to: 'bay', r: 1.6 } },
  ground: { x: [-9.5, 9.5], z: [-26, -6.5], tone: '#9a917f' },
  start: { heart: { on: true, bright: 0, gold: false, name: 'servant' } },
  sound: { air: 0.2, drone: 0.15 },
  async setup(S) {
    // the court asleep: the sleepers at the tables, the kinsman with his head on his arms
    // (each its own look, asleep at its own table: the cast's five cards)
    for (const [i, id] of SLEEPERS.entries()) await S.cast.add({ id, who: 'courtier', variant: 'abcde'[i % 5], pose: 'asleep', at: S.mark(id), tall: 1.2 });
    await S.cast.add({ id: 'kinsman', who: 'kinsman', variant: 'a', at: S.mark('kinsman'), tall: 1.2 });
    // his lantern, dark, standing beside him (the lead, 12-10: the light he was first seen by on the shore; ours, not
    // the poem's). The cast's card when there is one; until then a small made one, unlit
    await darkLantern(S, S.mark('kinsman'));
    S.obj.letter = await letterThing(S);
    S.obj.letter.visible = false;
    S.ch.scene.add(S.obj.letter);
    S.onLeave(() => S.E.picture?.u?.fade && (S.E.picture.u.fade.value = 1));
  },
  beats: [
    // the letter comes down out of the dark beside him
    {
      do: async (S) => {
        const L = S.obj.letter;
        const a = S.mark('letter_alight');
        L.visible = true;
        await S.tween(2.4, (k) => L.position.set(a.x, 3.2 - 2.6 * k, a.z));
      },
    },
    { line: 'W_alight', sec: 6 },
    { line: 'J53', sec: 5 },
    { line: 'J54a', sec: 5 },
    { line: 'J54b', sec: 5 },
    // the letter read, line by line: each gives back what a dish took (the special-scenes session's)
    {
      special: 'court',
      fn: 'undoing',
      pass: true,
      word: 'read', // (on the act button while the letter waits for its press)
      skip: (S) => ['picture', 'name', 'aim', 'colour', 'writing'].forEach((w) => S.heart.give(w)),
      missing: (S) => ['picture', 'name', 'aim', 'colour', 'writing'].forEach((w) => S.heart.give(w)),
    },
    { do: (S) => S.E.picture?.u?.fade && (S.E.picture.u.fade.value = Math.max(S.E.picture.u.fade.value, 1)) },
    // hold the letter to his chest: the writing on it and the writing on him are the same writing
    {
      do: (S) => {
        S.thing({
          id: 'letter',
          at: overHead(S),
          word: 'hold',
          hold: 1.6,
          radius: 1.5,
          facing: false,
          onAct: (th) => {
            th.enabled = false;
            S.obj.letter.visible = false;
          },
        });
      },
    },
    { act: 'letter' },
    { line: 'J55', sec: 6, wait: false },
    {
      do: async (S) => {
        S.heart.set({ on: true, gold: true, bright: 1, name: 'son of kings' });
        if (typeof S.E.tone === 'function') S.E.tone(null, 3);
        // no longer small
        const h = S.E.hero.root;
        const s0 = h.scale.x;
        if (!S.story.grown) {
          S.story.grown = true;
          S.E.save.set('grown', true);
          await S.tween(2.5, (k) => h.scale.setScalar(s0 * (1 + 0.08 * k)));
        }
      },
    },
    { line: 'J56', sec: 6 },
    { heart: { pull: 'bayEdge' } },
    { exit: 'bay' },
  ],
};

export default { n: 4, title: 'The Letter', scenes: [east, courtnight] };

/* the kinsman's lantern, unlit, on the floor at his side */
async function darkLantern(S, k) {
  const THREE = S.E.THREE;
  const at = { x: k.x + 0.55, y: k.y ?? 0, z: k.z + 0.15 };
  try {
    const c = await S.cast.add({ id: 'kin_lantern', who: 'lantern', variant: 'dark', pose: 'stand', at, tall: 0.42 });
    if (c && !c.standin) return c;
    c?.show(false);
  } catch {}
  const g = new THREE.Group();
  g.name = 'kin_lantern';
  const wood = new THREE.MeshStandardMaterial({ color: 0x2a2219, roughness: 0.9 });
  const paper = new THREE.MeshStandardMaterial({ color: 0x6d6352, roughness: 1 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.24, 12, 1, true), paper);
  body.position.y = 0.17;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 12), wood);
  top.position.y = 0.3;
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 12), wood);
  foot.position.y = 0.04;
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 16, Math.PI), wood);
  loop.position.y = 0.32;
  g.add(body, top, foot, loop);
  g.traverse((o) => o.isMesh && (o.castShadow = true));
  g.position.set(at.x, at.y, at.z);
  S.ch.scene.add(g);
  return g;
}
