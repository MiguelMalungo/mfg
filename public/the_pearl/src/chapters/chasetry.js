/*
 * A chase tried in its real scene, from the painter's eye (the chasers session's test chapter; the story's chapters,
 * the play session's, make the same two calls):
 *
 *   ?test&at=chasetry&scene=sarbug           2c: the walls of Sarbug by night, from the left to the boundary stone
 *   ?test&at=chasetry&scene=sarbug&run=6b    6b: walked the other way, the letter as his lamp, the `sleeper6b` set
 *   ?test&at=chasetry&scene=egypt            3a by night: the chase on the shore (the scene in its night tone)
 *   &dress                                   he wears their dress
 *
 * The scene is the places session's, opened as the engine opens any place (chapters/place.js, untouched); this file
 * only lays the jump (../sleepers/jump.js addJump) and the chase (../sleepers/chase.js makeChase) over it. Which
 * lamps keep the sleepers off, and how far, is the scene's line in ../sleepers/tune.js (TUNE.scenes).
 *
 * Debug handle: __g.sleepers, as in the test place (state(), energy(v), S, B, J, C).
 */
import makePlace, { readPlaceInfo, readScene, readPlace, placeFiles } from './place.js';
import { addJump } from '../sleepers/jump.js';
import { makeChase } from '../sleepers/chase.js';
import { TUNE } from '../sleepers/tune.js';

const NIGHT = { egypt: 'night' }; // (scenes whose chase is by night in a painting of the day)

export default function makeChaseTry(E) {
  const name = E.params.get('scene') || 'sarbug';
  const six = E.params.get('run') === '6b';
  const ch = { name: 'chasetry', scene: null, nav: null, blocks: [] };
  let J = null, C = null, place = null, kinsmanAt = null;

  ch.load = async () => {
    const file = await readPlaceInfo(name);
    place = makePlace(E, name, file || {});
    for (const [k, v] of Object.entries(place)) if (!['load', 'enter', 'update', 'leave', 'name'].includes(k)) ch[k] = v;
    ch.sceneName = name;
    const glb = placeFiles(name).glb;
    await (ch.shot?.painting ? readScene(E, ch, glb) : readPlace(E, ch, glb));
    const info = file || {};
    if (six && info.spawn_reverse) ch.spawn = { ...info.spawn_reverse };
    // (a chase there and back starts at its own light: TUNE.scenes[scene].start)
    const SC = TUNE.scenes?.[name] ?? {};
    const sl = !six && SC.start && (info.lights || []).find((l) => l.name === SC.start);
    if (sl) ch.spawn = { x: sl.x, y: 0, z: sl.z + 0.6, facing: SC.startFacing ?? Math.PI / 2 };
    // broken places: the file's `pits` boxes, as the story reads them (story.js), and any `gap` mark (centre and the way
    // over only: it reaches across the whole road unless it says how wide)
    const marks = Array.isArray(info.marks) ? info.marks : Object.entries(info.marks || {}).map(([k, m]) => ({ ...m, name: k }));
    kinsmanAt = marks.find((m) => m.name === 'kinsman') ?? null;
    const gaps = [
      ...(info.pits || []).map((p) => {
        const wx = p.x[1] - p.x[0], wz = p.z[1] - p.z[0], alongX = wx < wz;
        return { x: (p.x[0] + p.x[1]) / 2, z: (p.z[0] + p.z[1]) / 2, across: alongX ? Math.PI / 2 : 0, len: alongX ? wx : wz, wide: alongX ? wz : wx };
      }),
      ...(info.pits?.length ? [] : marks.filter((m) => /^gap/.test(m.name))).map((m) => ({ x: m.x, z: m.z, across: m.across ?? 0, len: m.len ?? 1.4, wide: m.wide ?? 30 })),
    ];
    J = await addJump(E, ch, { gaps });
    C = await makeChase(E, ch, info, {
      jump: J,
      scene: name,
      set: six ? 'sleeper6b' : 'sleeper',
      bottles: six ? 'bottle6b' : 'bottle',
      spawn: six ? info.spawn_reverse : undefined,
    });
  };

  const toned = () => {
    const t = NIGHT[name] && ch.tones?.[NIGHT[name]];
    // (E.tone sets the picture and tells the look the hour, so the figures are lit for the night and the lamps count
    // as lit; the looks session, 12-10)
    if (t && !(typeof E.tone === "function" && E.tone(NIGHT[name]))) E.picture.tone(t);
  };
  let tonedOnce = false;
  ch.enter = () => {
    place.enter.call(ch);
    J.enter();
    C.enter();
    C.dressed = E.params.has('dress');
    if (six) C.letter(true);
    toned();
    tonedOnce = false;
    window.__g && (window.__g.sleepers = handle);
  };
  ch.leave = () => {
    C.leave();
    J.leave();
    place.leave.call(ch);
    E.hero.model.rotation.set(0, 0, 0);
    E.hero.model.position.set(0, 0, 0);
  };
  ch.update = (dt) => {
    if (!tonedOnce) (tonedOnce = true), toned(); // (the engine hands the picture its shot as he arrives)
    J.update(dt);
    C.update(dt);
    // (the story's share, for this test ground: seven seconds with the kinsman after the watch, as ch3's "speak")
    const km = shareAt();
    if (km && !shared && C.state?.().turnAt?.left <= 0) {
      const near = Math.hypot(E.hero.pos.x - km.x, E.hero.pos.z - km.z) < 1.5;
      talked = near ? talked + dt : talked;
      if (talked > 7) (shared = true), C.offer('kinsman');
    }
  };
  let shared = false, talked = 0;
  const shareAt = () => kinsmanAt;

  const handle = {
    get S() {
      return C.S;
    },
    get B() {
      return C.B;
    },
    get J() {
      return J;
    },
    get C() {
      return C;
    },
    get life() {
      return C.life;
    },
    energy: (v) => (v === undefined ? C.energy : (C.energy = v)),
    jump: () => J.request(),
    state: () => ({
      scene: name,
      run: six ? '6b' : '2c',
      ...C.state(),
      air: J.air,
      fell: J.fell,
      lights: C.lights.filter((l) => !l.moving).map((l) => +l.reach.toFixed(2)),
      sleepers: C.S.all.map((s) => ({ kind: s.kind, state: s.state, x: +s.at.x.toFixed(2), z: +s.at.z.toFixed(2) })),
    }),
  };
  return ch;
}
