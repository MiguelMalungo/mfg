/*
 * The king's court (scene `court`, SCRIPT.md chapters 3 and 4): the feast, the service and the sleep, and by night
 * the undoing. Three calls (README.md in this folder):
 *
 *   feast(E, o)    J 32, to its target (refs/moments/M6c-feast-1): the low table near us cut from the target by its own
 *                  dark, its five plates in ink and wash; three servants with trays, the first across the table
 *                  holding his tray to him at each dish. He walks to each dish and tastes it from its own place (a
 *                  step left of it on his side, the fifth from the target boy's place at the table's right end):
 *                  its food goes from the plate and its thing rises over his head into the list (o.take: 'aim',
 *                  'pull', 'name', 'colour', 'writing'). J 32 is on the screen while he tastes. The servant goes back
 *                  to his line and the frame holds 3.6 s on the target's picture; then a dip to dark.
 *                  (Feast plate round, 12-14 night: that hold is now the key beat as its painting, as the waking's:
 *                  through the dip (veil.js) the gallery's boy-less plate (M6c-feast-1-plate, plate.js 'backdrop') with
 *                  him live and standing at the painted boy's place by the table's right end; 5 s, or a press after
 *                  1.5 s; desk a 4 % push in, a phone's full-height slice held still; the dip again, everything
 *                  given back, and play goes on. feastPlate() below.)
 *   service(E, o)  J 33. Three days (warm, greyer, dim), each: a dish of the feast in his hands, carried up the hall
 *                  to the steps below the king's throne ('carry' there) and set down, the days' dishes in a row. Then
 *                  J 34, J 35, the sleep: the court goes to night and he lies asleep. Resolves with the screen dark.
 *   undoing(E, o)  The court by night: the same court painting, its light drained and cooled (round 4: the night
 *                  painting's braziers and shining floor were another picture). It begins asleep, a gold thread
 *                  drawn through the dark. Five presses, one line of the letter each (J 43 to 47): at the first he
 *                  wakes, the mist thinning away in torn patches, and the scroll he holds out has its seal pressed,
 *                  breaks it and unrolls; each line writes its row of gold on it, which lifts off as a thin gold
 *                  stroke drawn to him. Name, aim, colour and the gold writing come back (o.give); after the last
 *                  line the day comes back over the court.
 *                  (Plate round, 12-14 night: after the fifth line the key beat, the letter reaching him and waking
 *                  him, is its painting: through play's paper (veil.js) the gallery's boy-less plate
 *                  (M5d-letter-wakes-1-plate-3, plate.js 'backdrop') with him live in it, asleep, then waking (Wake);
 *                  held 5 s, a press ending it once Wake has played; a slight push in on desk, on a phone the crop
 *                  held still; paper again, and play goes on. The code-drawn pieces are hidden while it shows; the
 *                  rows' lights (wakeThings().lift) are no longer sent: the plate is the event.)
 *                  (quick-plates-1, 12-14 23:00, both plates: veil.js's paper is now a dip through the paintings'
 *                  dark ink (the lead's ruling); a phone's crop held still, the live one, inside the painting's rows;
 *                  he at the painted boy's size under the dip (fitHero) and back after; after the dip the court as it
 *                  was before it for 1.2 s before the day (the waking) or the way out (the feast); the waking's
 *                  sleeping kinsman card no longer sharpened and less lit.)
 *   play(E, o)     feast, then service.
 *
 * People are the cast's (cast.js): none is made here. The kinsman's place is court.json's near_kinsman; where the
 * cast hands us a kinsman (o.cast.get('kinsman')), the bowl goes to him, else to a cushion at that mark.
 *
 * Debug: `debug` (this module's state: part, phase, dish, day, task, line, wrong presses, lids, the drain, and
 * `target` { x, z, word }: where to go next, also on E.chapter.debug.target).
 */
import * as THREE from 'three/webgpu';
import { every, wait, until, fade, hands, prompt, shotOf, lerp, smooth } from './kit.js';
import { LINES, OWN } from './lines.js';
import { makeSound } from './sound.js';
import { makeInk } from './court/ink.js';
import { plate as platePainting } from './plate.js';
import { paper } from './veil.js';
import { uniform, materialColor, vec3, vec4, mix, dot, texture, diffuseColor, uv, float, step as stepN } from 'three/tsl';

/** Where things stand on a stage with no marks (the stand-in hall), by the painting (u from the left, v from the top). */
export const PLACES = {
  table: { u: 0.5, v: 0.871 },
  jarFrom: { u: 0.437, v: 0.893 },
  jarTo: { u: 0.567, v: 0.905 },
  dust: [
    { u: 0.476, v: 0.906 },
    { u: 0.531, v: 0.922 },
    { u: 0.455, v: 0.925 },
  ],
};
/** The kinsman's place on the stand-in stage (u, v); in the court it is the near_kinsman mark. */
export const SEAT = { u: 0.556, v: 0.871 };

const TABLE = { len: 3.2, depth: 0.64, top: 0.5 }; // (the stand-in's table, metres)
const DISH_X = [-1.2, -0.6, 0, 0.6, 1.2];
const TAKES = ['aim', 'pull', 'name', 'colour', 'writing'];
const GIVES = ['picture', 'name', 'aim', 'colour', 'writing'];
const LETTER = ['rise', 'sonOfKings', 'rememberPearl', 'rememberGarment', 'book'];
const DO = OWN.courtDo;

/** Where to go next, as the play session's bot reads it: also mirrored on E.chapter.debug.target ({ x, z, word }). */
const aim = (E, t) => {
  debug.target = t;
  if (E.chapter) (E.chapter.debug ??= {}).target = t;
};
export const debug = { target: null, table: null, tables: [], part: null, phase: '', dish: 0, day: 0, task: '', line: 0, wrong: 0, lids: 1, drained: 0, slow: 1, things: 0, held: false, grey: 0, from: '', anim: 0, sign: null, scroll: null, strokes: [], night: 0, kin: null, tastes: [], carries: [], offering: null };
/*
 * The two targets (the lead, 12-10; briefs/court-target.md): the key beat of each moment is a picture, an edit of the
 * court's own painting (1456 x 816), and the game's frame at that beat is to be the same picture: the same things in
 * the same places at the same sizes. Its pixels, here: the feast (refs/moments/M6-feast-1) and the waking
 * (M5-letter-wakes-2). The things the target added are cut out of it (court/cut.py targets()) and laid back at these
 * pixels; the figures are ours, standing where the target's stand.
 */
const TARGET = {
  // (the gallery's second tries, 12-10: refs/moments/M6c-feast-1 and M5d-letter-wakes-1)
  feast: {
    table: [214, 730, 452, 804], // (t_feast: the low table near us, cut by its own dark, its five plates in ink and wash)
    tableD: 8.6, // (its card's depth: its legs stand on row 795)
    dishes: [[272, 740], [304, 740], [336, 740], [369, 740], [403, 739]],
    dishW: 32, // (a dish across, px)
    plate: (i) => { const [x, y] = TARGET.feast.dishes[i]; return [x - 20, y - 9, x + 20, y + 8]; }, // (t_plates' box)
    // (where he tastes each dish: on the table's near side, a step left of it, so he hides only what he has tasted;
    // the fifth from the target boy's own place at the table's right end, where the key beat holds him)
    standX: -0.55, nearZ: 0.4,
    // (a dish is tasted from its own place: the act's point a little way from where he stands toward the dish, this
    // near it; never from the place before nor from his seat across the table)
    // (12-14 evening, play's bot: at 0.35 the act's point lay past the table's edge, 0.35 m from the stand (more than
    // the radius), so standing at the stand never showed the word; 0.12 puts it in front of him, and the radius 0.2 so
    // the next dish's point, 0.29 m along, still needs its own step)
    reach: 0.12, radius: 0.2,
    boy: [476, 797], // (his feet: standing at the table's right end)
    // (three servants with trays: feet x, y and height, px)
    // (the target's three at x 720, 782, 835; ours side-on with trays held ahead, so spread to 695, 776, 858: the
    // repair pass, their arms met like a paper chain)
    servants: [[695, 752, 72], [776, 760, 90], [858, 762, 95]],
    king: [728, 652, 245], // (the vast crowned king between the dark pillars: his seat's foot and his height, px)
    whole: [728, 408], // (the frame on the whole painting)
    band: 0.5, // (repair pass: the band's most, so the king (x 730) stays in beside him at the first dish, x ~180; was 0.45) (a phone: the smallest share of the width that holds the table, him and the servants: x 210..860)
    bandAt: [560, 650], // (repair pass: the king, x 730, in the band from the first dish)
  },
  wake: {
    scroll: [387, 745, 759, 816], // (t_silk: the strip of pale silk on the floor, its marks and its gold seal, crisp)
    scrollD: 7.6, // (before him, and before the place's near-table hide shape (8.3..9.1 m), which hid its seal end)
    table: [602, 697, 702, 764], // (t_table: the low table's left end)
    lantern: [796, 696, 838, 767], // (t_lantern: the dark lantern)
    kneels: 86, // (12-22: the same youth with a real body, on his knees as painted: the painted one's height, px)
    warmth: [0.86, 0.68, 0.48], // (and the letter's light on him)
    sleeper: [736, 764, 95], // (the kinsman asleep, head on the table: his card's foot and height, px; the card's own
    // table top then stands on the target's row, 705, his head at x 730, just right of the plume)
    head: [600, 692], // (the boy's head, propped toward the table: his own head is brought over it)
    long: 110, // (the target boy's length on the floor, feet to head, px: he is scaled toward it, at most 1.3)
    readAt: [640, 802], // (the word 'read': its foot, on the silk's lower edge right of him, left of the sleeper's foot: look 2, small, beside the scroll, off him and every figure (it was 560, 734: on him))
    glow: [0.52, 0.38, 0.22], // (the lamp's warm light given to him: LAMP x 0.52)
    // (look 2: the warm light on him from the scroll and the candles, for looks' E.look.tint (proposals/waking-light.md):
    // M5d-letter-wakes-1's scroll by him 245,217,161 and the boy's lit robe and face 104,68,45, between the two)
    tint: [1.0, 0.8, 0.56],
    warm: [0.7, 0.58, 0.44], // (the kinsman's paper card by the lamp: in place of the night's tone, warm and dim; 0.92, 0.78, 0.6 until quick-plates-1 read his shirt as white highlights)
    lie: [548, 764], // (where he lies, on the floor at the silk's top edge, his head to the right, toward the table)
    facing: Math.PI / 2,
    rows: [470, 768, 730, 806], // (its marks)
    stream: [702, 750], // (where the marks lift off: the silk's right end)
    whole: [728, 408],
    band: 0.3, // (a phone's band: the share of the painting's width that holds him, the table, the silk, the stream)
    bandAt: [592, 700], // (its middle: between the silk's left end and the sleeper's back, the stream's rise)
  },
};

/** The painting's pixel (x, y) to the world: on the floor (y = floor), or d metres ahead of the eye. */
function pxWorld(run, x, y, d = null) {
  const [W, H] = run.sh.size;
  if (d == null) return run.sh.onGround(x / W, y / H, run.spots?.floor ?? run.E.chapter.ground ?? 0) ?? new THREE.Vector3();
  return run.sh.toWorld(x / W, y / H, d);
}
/** How many metres `px` pixels of the painting span, d metres ahead of the eye. */
function pxMetres(run, px, d) {
  const f = run.sh.size[0] / 2 / Math.tan((run.sh.fovH * Math.PI) / 360);
  return (px * d) / f;
}
/** How far ahead of the eye a world point lies (along its look). */
const ahead = (run, p) => p.clone().sub(new THREE.Vector3(...run.sh.eye)).dot(run.sh.fwd);

const memo = { drained: 0 }; // how much the feast has taken, 0..1: the service goes on from it; the undoing gives it back

/* ───────── his clothes' colour ───────── */
// His materials' own colour (map x colour), drained toward its grey by one shared amount: a colour node is laid on
// each material while any colour is taken (the renderer rebuilds it once), and taken off again when all is back.
const clothSat = uniform(1);
const clothDim = uniform(1); // (by night he is in the night too: never brighter than the letter)
const dressed = new Set();
/** Drains (k 1) or gives back (k 0) the colour of his clothes; dim: how much of his light the night leaves (1 all). */
function clothes(E, k, dim = clothDim.value) {
  clothSat.value = 1 - 0.85 * k;
  clothDim.value = dim;
  if (k > 0.001 || dim < 0.999)
    E.hero.model.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!m || dressed.has(m) || m.colorNode) continue;
        const c = materialColor;
        m.colorNode = mix(vec3(dot(c.rgb, vec3(0.2126, 0.7152, 0.0722))).mul(0.92), c.rgb, clothSat).mul(clothDim);
        m.needsUpdate = true;
        dressed.add(m);
      }
    });
  else {
    for (const m of dressed) {
      m.colorNode = null;
      m.needsUpdate = true;
    }
    dressed.clear();
  }
  E.hero.__courtColour = k;
}

/**
 * The lamp's warm pool on him (the waking, round 2: both figures were near-black smudges by night): his own colours
 * given back as light, warm, added over the place's light (rgb 0..: none). Taken off again at 0.
 */
const heroGlowU = uniform(new THREE.Color(0, 0, 0));
const glowing = new Map();
function heroGlow(E, rgb) {
  heroGlowU.value.setRGB(...rgb);
  const on = rgb.some((v) => v > 0.001);
  if (on && !glowing.size)
    E.hero.model.traverse((o) => {
      if (!o.isMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (!m || glowing.has(m) || !('emissiveNode' in m)) continue;
        glowing.set(m, m.emissiveNode ?? null);
        m.emissiveNode = diffuseColor.rgb.mul(heroGlowU);
        m.needsUpdate = true;
      }
    });
  else if (!on && glowing.size) {
    for (const [m, e] of glowing) (m.emissiveNode = e), (m.needsUpdate = true);
    glowing.clear();
  }
}

/* ───────── one run of a moment: its ink, its hands, its frames ───────── */
async function begin(E, part, o = {}) {
  const sh = shotOf(E);
  if (!sh) throw new Error('court: the chapter has no shot (E.chapter.shot)');
  const ink = await makeInk(E, sh, part);
  const H = hands(E);
  const S = makeSound(E);
  const inp = E.input;
  const held = inp.move;
  const run = {
    E,
    o,
    sh,
    ink,
    H,
    S,
    slow: 1,
    offered: [],
    stops: [],
    at: (p) => sh.onGround(p.u, p.v, E.chapter.ground ?? 0) ?? new THREE.Vector3(),
    every: (fn) => run.stops.push(every(E, fn)),
  };
  debug.tables = [];
  debug.table = null;
  debug.sign = null;
  debug.scroll = null;
  debug.strokes = [];
  debug.night = 0;
  run.right = new THREE.Vector3(1, 0, 0).applyQuaternion(sh.cam.quaternion);
  run.up = new THREE.Vector3(0, 1, 0).applyQuaternion(sh.cam.quaternion);
  // (a phone: the stick's corner, the lower 30 % of the left 40 %, is kept free of our words)
  run.phone = () => innerWidth < innerHeight || document.body.classList.contains('touch');
  run.ends = [];
  run.onEnd = (fn) => run.ends.push(fn);
  // our words go on the picture through ui.mark (the play session's lettering); the act's own small word for the
  // same thing (act.js: ui.word) is held back while the moment runs, so a word is never shown twice
  run.marks = new Set();
  run.pendingTakes = new Set();
  const ours = new Set(Object.values(DO).map((w) => w.t));
  const word0 = E.ui.word;
  if (typeof word0 === 'function') {
    const mine = (t, ...a) => word0.call(E.ui, t && ours.has(t) ? null : t, ...a);
    E.ui.word = mine;
    run.onEnd(() => E.ui.word === mine && (E.ui.word = word0));
  }
  /** A world point in CSS px of the page (as act.js places its words); null behind the eye. */
  const _p = new THREE.Vector3();
  run.px = (p) => {
    _p.copy(p).project(E.camera);
    if (_p.z > 1) return null;
    const r = E.canvas?.getBoundingClientRect?.() ?? { left: 0, top: 0, width: innerWidth, height: innerHeight };
    return { x: r.left + ((_p.x + 1) / 2) * r.width, y: r.top + ((1 - _p.y) / 2) * r.height };
  };
  // (his steps keep inside the painting: camera.js inFrame, whose foot margin is a few rows since 12-10, so the near
  // table's floor, rows 780..805, can be reached from the hall; play's bot, court#2)
  // the figures a word must keep off (feet and height): him, and whoever the moment stands near him
  run.figures = [() => ({ p: E.hero.pos, h: E.hero.height ?? 1.5 })];
  run.spots = spots(run);
  debug.from = run.spots.from;
  // his step, slowed by the food: the hands' move, scaled (wrapped over hands(), unwrapped before they are released)
  const slowMove = () => {
    const m = held();
    return run.slow < 0.999 && m.k ? { ...m, k: m.k * run.slow } : m;
  };
  inp.move = slowMove;
  const cam = E.shotCam;
  const leaning = !!(cam?.lean && E.chapter.shot);
  run.lean = (p, k, close) => {
    // (only a little, and only on a wide screen: a phone's tall slice already follows him closely)
    if (!leaning || innerWidth < innerHeight) return;
    if (!p) return void cam.lean(null);
    const px = cam.toPixel?.(p.x, p.y, p.z);
    if (px && Number.isFinite(px[0])) cam.lean([px[0], px[1]], k, Math.max(0.45, close));
  };
  run.end = () => {
    for (const fn of run.ends.splice(0)) {
      try {
        fn();
      } catch (e) {
        console.warn('court: an ending failed', e);
      }
    }
    for (const m of run.marks) m.remove();
    run.marks.clear();
    for (const w of run.pendingTakes) o.take?.(w); // (a word still on its way to the list when the moment ends)
    run.pendingTakes.clear();
    for (const s of run.stops) s();
    run.stops.length = 0;
    for (const a of run.offered) withdraw(E, a);
    run.offered.length = 0;
    if (inp.move === slowMove) inp.move = held;
    if (leaning) cam.lean(null);
    H.release();
    prompt(E, null);
    E.ui.figure(null);
    ink.dispose();
    debug.held = false;
    debug.things = 0;
    aim(E, null);
  };
  // the cards keep off him and what he is busy with (ui.figure: a box in CSS px)
  run.focus = [];
  const _v = new THREE.Vector3();
  run.every(() => {
    const pts = [E.hero.pos.clone(), E.hero.pos.clone().setY(E.hero.pos.y + E.hero.height), ...run.focus.filter(Boolean)];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of pts) {
      _v.copy(p).project(E.camera);
      const x = ((_v.x + 1) / 2) * innerWidth;
      const y = ((1 - _v.y) / 2) * innerHeight;
      (x0 = Math.min(x0, x)), (x1 = Math.max(x1, x)), (y0 = Math.min(y0, y)), (y1 = Math.max(y1, y));
    }
    E.ui.figure({ x: x0 - 8, y: y0 - 8, w: x1 - x0 + 16, h: y1 - y0 + 16 });
  });
  debug.part = part;
  debug.held = true;
  debug.wrong = 0;
  run.every(() => (debug.things = ink.count));
  return run;
}

/** Withdraws what an anchor offered: E.unusable where the engine has it, else out of reach. */
function withdraw(E, a) {
  if (typeof E.unusable === 'function') E.unusable(a);
  for (const u of a.userData.usables || []) {
    u.radius = -1;
    u.onAct = null;
  }
  a.userData.usables = [];
}

/** A figure's head as a box in CSS px (a word never crosses a face): { x0, x1, y0, y1 } or null. */
function headBox(run, q) {
  const head = run.px(q.p.clone().setY(q.p.y + q.h));
  const neck = run.px(q.p.clone().setY(q.p.y + q.h * 0.78));
  const side = run.px(q.p.clone().setY(q.p.y + q.h).addScaledVector(run.right, 0.24));
  if (!head || !neck || !side) return null;
  const hw = Math.max(10, Math.abs(side.x - head.x));
  return { x0: head.x - hw, x1: head.x + hw, y0: head.y - 8, y1: neck.y };
}
const meets = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
/** CSS px per metre at a world point, across the screen. */
function ppm(run, p) {
  const a = run.px(p);
  const b = run.px(p.clone().addScaledVector(run.right, 0.5));
  return a && b ? Math.max(4, Math.hypot(b.x - a.x, b.y - a.y) * 2) : 60;
}

/**
 * Where a task word stands: beside its thing (round 4: "the verbs float next to empty floor"), the word, the thing
 * and he one picture. thing: { p: its middle (world), w, h (metres) }. It tries the side away from him, then above it,
 * then the side toward him (on a phone above it first: a phone's metre is few pixels), and keeps off every figure's
 * head, inside the screen and, on a phone, out of the stick's corner (the lower 30 % of the left 40 %). The place it
 * took is kept while it still works, so the word does not hop. Returns { x, y (its middle foot, CSS px), k } or null.
 */
function besideAt(run, thing, mk, prev = null) {
  const E = run.E;
  const c = run.px(thing.p);
  if (!c) return null;
  const m = ppm(run, thing.p);
  const hw = (thing.w / 2) * m;
  const hh = (thing.h / 2) * m;
  const ww = mk?.el?.offsetWidth || 64;
  const wh = mk?.el?.offsetHeight || 30;
  const hero = run.px(E.hero.pos.clone().setY(E.hero.pos.y + 0.8));
  const away = hero && hero.x > c.x ? -1 : 1;
  const gap = 6;
  const C = {
    away: { x: c.x + away * (hw + gap + ww / 2), y: c.y + wh * 0.5 },
    above: { x: c.x, y: c.y - hh - 2 },
    toward: { x: c.x - away * (hw + gap + ww / 2), y: c.y + wh * 0.5 },
  };
  const heads = run.figures.map((f) => f()).filter((q) => q?.p).map((q) => headBox(run, q)).filter(Boolean);
  const phone = run.phone();
  const ok = (k) => {
    const a = C[k];
    const box = { x0: a.x - ww / 2, x1: a.x + ww / 2, y0: a.y - wh, y1: a.y };
    if (heads.some((h) => meets(box, h))) return false;
    if (box.x0 < 6 || box.x1 > innerWidth - 6 || box.y0 < 6 || box.y1 > innerHeight - 6) return false;
    if (phone && box.x0 < innerWidth * 0.4 && box.y1 > innerHeight * 0.7) return false;
    return true;
  };
  const order = phone || thing.w > thing.h * 2 ? ['above', 'away', 'toward'] : ['away', 'above', 'toward'];
  if (prev && ok(prev)) return { ...C[prev], k: prev };
  for (const k of order) if (ok(k)) return { ...C[k], k };
  // (nowhere free: above it, and on a phone lifted out of the stick's corner)
  const a = { ...C.above, k: 'above' };
  if (phone && a.x - ww / 2 < innerWidth * 0.4) a.y = Math.min(a.y, innerHeight * 0.7 - 2);
  return a;
}

/**
 * The word for a place to act, while it waits: ours, in the game's lettering (E.ui.mark, 'task': the key under it),
 * beside its thing (besideAt), pulsing faintly while he is near. Returns { off() }.
 */
function sign(run, thing, key, radius = 1.2, spotAt = null, big = false) {
  const { ink, E } = run;
  // (no pale spot under it: cast-r17's judges read the pale wash on the floor as white stickers)
  const mk = E.ui.mark(DO[key].t, { kind: 'task', key: true, inSec: 0.5, x: innerWidth / 2, y: innerHeight / 2 });
  run.marks.add(mk);
  let where = besideAt(run, thing, mk);
  if (where) mk.at(where.x, where.y);
  const wEl = mk.el?.querySelector?.('.w');
  const p = thing.p;
  debug.sign = { word: DO[key].t, x: +p.x.toFixed(3), y: +p.y.toFixed(3), z: +p.z.toFixed(3), w: thing.w, h: thing.h };
  let want = 1;
  let k = 0;
  const stop = every(E, (dt, t) => {
    k += Math.sign(want - k) * Math.min(Math.abs(want - k), dt / 0.45);
    const near = Math.hypot(E.hero.pos.x - p.x, E.hero.pos.z - p.z) < radius * 1.6;
    const pulse = near && want ? 0.5 + 0.5 * Math.sin(t * 3.4) : 0;
    // (a word far up the hall is drawn larger, so it reads where it leads: 'carry' at the steps)
    if (wEl) wEl.style.transform = `scale(${((big ? 1.45 : 1) * (1 + 0.07 * pulse)).toFixed(3)})`;
    if (want) {
      where = besideAt(run, thing, mk, where?.k) ?? where;
      if (where) mk.at(where.x, where.y);
    }
    if (want === 0 && k <= 0) stop();
  });
  run.stops.push(stop);
  return {
    off: () => {
      want = 0;
      if (debug.sign?.word === DO[key].t) debug.sign = null;
      mk.fade(0.35).then(() => run.marks.delete(mk));
    },
  };
}

/** A place to stand beside p (toward the eye, to one side), out of every table's cut. */
function standBy(run, p, side = 0) {
  const eyeX = run.sh.eye[0];
  const s = side || Math.sign(p.x - eyeX) || 1;
  const tries = [
    [0.55 * s, 0.22],
    [-0.55 * s, 0.22],
    [0, 0.5],
    [0.6 * s, -0.1],
  ];
  for (const [dx, dz] of tries) {
    const q = new THREE.Vector3(p.x + dx, run.spots.floor, p.z + dz);
    if (!debug.tables.some((tb) => Math.abs(q.x - tb.x) < tb.hx + 0.25 && Math.abs(q.z - tb.z) < tb.hz + 0.25)) return q;
  }
  return new THREE.Vector3(p.x, run.spots.floor, p.z + 0.6);
}

/**
 * The next point on his way to `go` (where he stands to act), round any of the moment's tables (debug.tables) that
 * stands across the straight way: `go` itself when the way is clear, else a corner of the table's end that makes the
 * shorter way, on the floor (nav.locate; the court's floor ends in a slant just left of the near table's left end).
 * From behind the table: first the corner on his side, then the one on the far side; from beside the end: the far
 * side's corner. Each leg is clear of the table and on the floor, or the end is not used.
 */
function wayRound(run, go) {
  const E = run.E;
  const h = E.hero.pos;
  const tbs = debug.tables;
  if (!tbs?.length) return go;
  const nav = E.chapter?.nav;
  const on = (x, z) => !nav?.locate || !!nav.locate(x, z, h.y);
  const inOne = (tb, x, z, m) => Math.abs(x - tb.x) < tb.hx + m && Math.abs(z - tb.z) < tb.hz + m;
  const inBox = (x, z, m) => tbs.some((tb) => inOne(tb, x, z, m));
  const clear = (a, b, floor = true, only = null) => {
    const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1));
    for (let k = 1; k < n; k++) {
      const x = a.x + ((b.x - a.x) * k) / n, z = a.z + ((b.z - a.z) * k) / n;
      // (through the table's block, not along its edge, where tableBlock keeps him and the stands lie)
      if ((only ? inOne(only, x, z, -0.02) : inBox(x, z, -0.02)) || (floor && !on(x, z))) return false;
    }
    return true;
  };
  if (clear(h, go, false)) return go;
  const tb = tbs.find((t) => !clear(h, go, false, t)) ?? tbs[0];
  const hs = Math.sign(h.z - tb.z) || 1;
  const gs = Math.sign(go.z - tb.z) || 1;
  const corner = (s, zs) => {
    for (const m of [0.35, 0.25, 0.15]) {
      const q = { x: tb.x + s * (tb.hx + m), z: tb.z + zs * (tb.hz + m) };
      if (on(q.x, q.z) && !inBox(q.x, q.z, 0.04)) return q;
    }
    return null;
  };
  let best = null, bestL = Infinity;
  for (const s of [-1, 1]) {
    const beside = s * (h.x - tb.x) >= tb.hx + 0.1; // (already past this end)
    const pts = beside || hs === gs ? [corner(s, gs)] : [corner(s, hs), corner(s, gs)];
    if (pts.some((q) => !q)) continue;
    const legs = [h, ...pts, go];
    let L = 0, ok = true;
    for (let i = 0; i + 1 < legs.length && ok; i++) {
      L += Math.hypot(legs[i + 1].x - legs[i].x, legs[i + 1].z - legs[i].z);
      ok = clear(legs[i], legs[i + 1], i > 0); // (the first leg from where he is: clear of the table)
    }
    if (ok && L < bestL) (bestL = L), (best = pts);
  }
  if (!best) return go;
  // (the first corner not yet reached)
  return best.find((q) => Math.hypot(q.x - h.x, q.z - h.z) > 0.25) ?? go;
}

/**
 * Offers a place to act at p, with its word; resolves when it is done. `key` names the word (OWN.courtDo). `thing`:
 * what the word stands beside ({ p, w, h }; default a small thing at p). `stand`: where he stands to do it (what the
 * bots are sent to: a dish's own point is inside the table's cut).
 */
function offer(run, p, key, { radius = 1.15, thing = null, stand = null, big = false, tag = null } = {}) {
  const E = run.E;
  const word = DO[key].t;
  const a = run.ink.anchor(p.clone().setY(E.hero.pos.y + 0.4));
  a.userData.usables = [];
  run.offered.push(a);
  const go = stand ?? p;
  // (12-15, play's rare stop at court#2: the bots are sent to where he stands to do it, and the way there goes round
  // a table between (wayRound): play's bot, sent straight at the first dish's place from the table's right end, swung
  // for minutes at the end's corner, its own table rule and the straight line taking turns; `tag` names what the
  // moment waits on, the dish's index, so a test can see the goal is always that dish's)
  const goal = { x: +go.x.toFixed(2), z: +go.z.toFixed(2), word, ...(stand ? { at: { x: +p.x.toFixed(2), z: +p.z.toFixed(2) } } : {}), ...(tag || {}) };
  let via = null;
  const lead = () => {
    const w = wayRound(run, go);
    const key2 = w === go ? '' : `${w.x.toFixed(2)},${w.z.toFixed(2)}`;
    if (key2 === via && debug.target) return;
    via = key2;
    aim(E, w === go ? goal : { ...goal, x: +w.x.toFixed(2), z: +w.z.toFixed(2), via: true, to: { x: goal.x, z: goal.z } });
  };
  lead();
  const stopLead = every(E, lead);
  run.stops.push(stopLead);
  const th = thing ?? { p: p.clone().setY(p.y + 0.15), w: 0.3, h: 0.3 };
  run.focus[2] = th.p.clone().setY(th.p.y + th.h / 2 + 0.3);
  const s = sign(run, th, key, radius, p, big);
  return new Promise((res) => {
    // (12-14 late, proof's phone stranger at the feast: "I tapped each dish ... pressed the action button short, long and
    // many times ... Nothing answered": the stand's 0.2 m and the facing asked too much. The lead's rule: a press the
    // moment asks for can always be answered where he stands. So the offered thing answers a press from anywhere in the
    // court, facing any way; the sign still shows only near it, at its own radius)
    const u = E.usable(a, {
      word,
      radius: Math.max(radius, 40),
      facing: -1,
      onAct: () => {
        // (a press from further than the thing's own radius: he is put at its stand, facing it, so the tasting or the
        // taking shows on him and on the thing (proof: "or not see which dish was taken"))
        const h = E.hero;
        stopLead();
        if (Math.hypot(h.pos.x - p.x, h.pos.z - p.z) > Math.min(radius, 0.3) + 0.1 && E.chapter?.nav) {
          const nav = E.chapter.nav;
          const f = Math.atan2((thing?.p ?? p).x - p.x, (thing?.p ?? p).z - p.z);
          // (12-15: put at this thing's own place, wherever the press came from. It was walked there along the floor
          // from where he stood, and a table between (a press from its far side or its end) stopped the walk at the
          // table's edge, away from the dish he tasted. The act point lies on the table's cut edge: where it is a hair
          // off the floor, the stand, then a step from it toward the point)
          const onFloor = (q) => !!q && !!nav.locate?.(q.x, q.z, h.pos.y);
          const from = onFloor(p) ? p : onFloor(stand) ? stand : null;
          h.place(nav, from ? from.x : h.pos.x, from ? from.z : h.pos.z, f, h.pos.y);
          // (nearest() gives a triangle's middle: walked on from there to the act point itself, along the floor)
          for (let i = 0; i < 4 && Math.hypot(h.at.x - p.x, h.at.z - p.z) > 0.02; i++) nav.move(h.at, p.x - h.at.x, p.z - h.at.z);
          h.pos.set(h.at.x, h.at.y, h.at.z);
        }
        withdraw(E, a);
        const i = run.offered.indexOf(a);
        if (i >= 0) run.offered.splice(i, 1);
        s.off();
        aim(E, null);
        run.focus[2] = null;
        res();
      },
    });
    a.userData.usables.push(u);
  });
}

/**
 * A line on the poem's card, only once the last one has gone (round 4: on the phone two lines cross-faded into a
 * smear). hasten: the one showing is hastened first (a press asked for the next).
 */
async function say(E, line, sec, { hasten = false } = {}) {
  if (!line) return;
  if (E.ui.cardShowing) {
    if (hasten) E.ui.hasten?.();
    await until(E, () => !E.ui.cardShowing);
    await wait(E, 0.45);
  }
  E.ui.card(line, sec);
}

/**
 * The others at the court quieter than him (round 4: "a stranger can't tell which of the two figures is me"): their
 * paper's colour taken a share toward the hall's pale wash (in the hour's own tone) and a little see-through, so they
 * stand a step back in it; the prince stays the sharpest, darkest figure. Undone at the moment's end.
 */
function quiet(run, root, k = 0.42, op = 0.8) {
  if (!root) return;
  const kU = uniform(k);
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m || !m.colorNode || m.userData.courtQuiet) continue;
      const orig = m.colorNode;
      const op0 = m.opacity;
      m.colorNode = vec4(mix(orig.rgb, vec3(0.62, 0.59, 0.53).mul(materialColor.rgb), kU), orig.a);
      m.opacity = op0 * op;
      m.transparent = true;
      m.needsUpdate = true;
      m.userData.courtQuiet = true;
      run.onEnd(() => {
        m.colorNode = orig;
        m.opacity = op0;
        m.needsUpdate = true;
        delete m.userData.courtQuiet;
      });
    }
  });
}

/** Where the list slip shows `what` (the test chapter's slip, or the heart's line), CSS px. */
function slipAt(what) {
  const sel = {
    aim: ['#court-hud [data-k="aim"]', '#pl-heart .purpose'],
    pull: ['#court-hud [data-k="pull"]', '#pl-heart .purpose'],
    name: ['#court-hud [data-k="name"]', '#pl-heart .name'],
    colour: ['#court-hud [data-k="colour"]', '#pl-heart .name'],
    writing: ['#court-hud [data-k="writing"]', '#pl-heart', '#heart'],
  }[what] ?? [];
  for (const q of sel) {
    const el = document.querySelector(q);
    const r = el?.getBoundingClientRect?.();
    if (r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight) return { x: r.left + Math.min(r.width / 2, 70), y: r.bottom };
  }
  return { x: 90, y: 80 };
}

/**
 * What a dish took: its name rises from the dish in the game's rising italic (E.ui.mark 'rise') to above his head,
 * holds there about a second, drifts into the list slip and thins; as it lands the slip strikes it (o.take).
 */
function rise(run, p, i, what) {
  const E = run.E;
  // (look 2, play's word from proof: the five rising names "read as a label, not ink". One word only, the one that
  // matters: 'son of kings', the name he loses (no card at the feast says it; J 33 says it only after). The other four
  // dishes take their things from the slip as before, struck at the same moment, with no word over the picture)
  if (OWN.courtLost[i].t !== 'son of kings') {
    run.pendingTakes.add(what);
    wait(E, run.phone() ? 2.7 : 3.1).then(() => {
      if (run.pendingTakes.delete(what)) run.o.take?.(what);
    });
    return;
  }
  const dish = run.px(p.clone().setY(p.y + 0.1)) ?? { x: innerWidth / 2, y: innerHeight / 2 };
  const head = run.px(E.hero.pos.clone().setY(E.hero.pos.y + (E.hero.height ?? 1.5) + 0.1)) ?? { y: dish.y - 80 };
  // (from the dish, or from just over his head where he stands before it: a word never crosses his face)
  const from = { x: dish.x, y: Math.min(dish.y, head.y - 16) };
  const phone = run.phone();
  // (a phone, round 2: they overlapped and were tiny. Each to its own side of his head in turn, the next a line
  // higher, and drawn larger; play's lettering itself is play's)
  if (phone) (from.x += (i % 2 ? 1 : -1) * 52), (from.y -= (i % 2) * 22);
  const mk = E.ui.mark(OWN.courtLost[i].t, { kind: 'rise', key: false, inSec: 0.35, x: from.x, y: from.y });
  if (phone) {
    const w = mk.el?.querySelector?.('.w');
    if (w) (w.style.display = 'inline-block'), (w.style.transform = 'scale(1.35)');
  }
  run.marks.add(mk);
  run.pendingTakes.add(what);
  const dy = run.phone() ? 26 : 70; // (a phone: just over his head, not up in the middle of the picture: feast-r1-asks 4)
  mk.rise({ dy, sec: 1.1, hold: phone ? 0.6 : 1.0, to: slipAt(what), toSec: 1.0 })
    .then(() => {
      if (!run.pendingTakes.delete(what)) return null;
      mk.strike(true);
      run.o.take?.(what);
      return mk.fade(0.35); // (one copy, gone as it reaches the slip)
    })
    .then(() => run.marks.delete(mk));
}

/** (round 4, cast-r17: the pale pool round his feet read as a spotlight ellipse; it is gone. Kept as a no-op.) */
function pool() {
  return { set: () => {} };
}

/**
 * The court's look, stepped: each change eased over `sec` (smooth, not a jump): { sat, tone: [r, g, b], haze, slow }.
 * Where the picture draws a painted scene's painting itself, the tone goes to the painting through the picture's own
 * hour of ink (picture.tone: from tone A to tone B, toneMix of the way), re-keyed at each step; on the stand-in stage,
 * through the veil.
 */
function look(run, to) {
  const L = { sat: 1, tone: [1, 1, 1], haze: 0, slow: 1, ...to };
  const now = { ...L, tone: [...L.tone] };
  const pic = !run.ink.veil.mesh && run.E.picture?.tone && run.E.picture.shotNow?.tone === 'n' ? run.E.picture : null;
  const asTone = (v) => ({ tint: [...v.tone], sat: v.sat });
  let A = { ...now, tone: [...now.tone] };
  let k = 1;
  let sec = 1;
  if (pic) {
    pic.tone(asTone(A), asTone(L), 1);
    run.stops.push(() => pic.tone(null));
  }
  const apply = () => {
    const s = k * k * (3 - 2 * k);
    now.sat = lerp(A.sat, L.sat, s);
    now.haze = lerp(A.haze, L.haze, s);
    now.slow = lerp(A.slow, L.slow, s);
    for (let i = 0; i < 3; i++) now.tone[i] = lerp(A.tone[i], L.tone[i], s);
    const { veil, U, haze } = run.ink;
    veil.sat.value = now.sat;
    veil.tone.value.setRGB(...now.tone);
    if (pic) pic.toneMix(s);
    U.sat.value = now.sat;
    U.tone.value.setRGB(...now.tone.map((c) => Math.min(1, c * 1.1)));
    haze.op.value = now.haze;
    run.slow = now.slow;
    debug.slow = +now.slow.toFixed(2);
    debug.grey = +(1 - now.sat).toFixed(3);
  };
  apply();
  run.every((dt, t) => {
    k = Math.min(1, k + dt / sec);
    run.ink.haze.drift.value = t * 0.006;
    apply();
  });
  const go = (v, s) => {
    A = { ...now, tone: [...now.tone] };
    Object.assign(L, v);
    L.tone = [...L.tone];
    sec = Math.max(0.01, s);
    k = 0;
    if (pic) pic.tone(asTone(A), asTone(L), 0);
  };
  return {
    to: (v, s = 1.1) => go(v, s),
    snap: (v) => {
      go(v, 0.01);
      k = 1;
      apply();
    },
  };
}
/** The feast's weight at k (0 none .. 1 all five dishes), then the service's days dim it further. */
// (round 2: the target's grade is warm sepia where the place's painting is a neutral grey: its wall 0.23/0.17/0.10
// against our 0.19/0.17/0.14. The feast warms toward it as the throne's light rises, no haze)
const warm = (k) => ({ sat: 1, tone: [lerp(1, 1.12, k), lerp(1, 0.97, k), lerp(1, 0.74, k)], haze: 0, slow: 1 - 0.04 * k });
const heavy = (k, dim = 1) => ({
  sat: 1 - 0.8 * k,
  tone: [lerp(1, 0.86, k) * dim, lerp(1, 0.8, k) * dim, lerp(1, 0.7, k) * dim],
  haze: 0.26 * k * (0.7 + 0.3 * dim),
  slow: 1 - 0.32 * k - 0.4 * (1 - dim),
});

/**
 * Where everything stands: on the near floor by the scene's own marks when it has them (assets/places/court.json:
 * near_table, near_dish_1..5, near_seat, near_kinsman, near_jars, near_serve, near_sweep_1..3), else from the
 * painting (PLACES, SEAT) through its painter's eye. World points, y on the floor (dishes at the table's top).
 */
function spots(run) {
  const E = run.E;
  const M = E.chapter.marks || {};
  const raw = E.chapter.own?.marks || E.chapter.info?.marks || {};
  const ok = (n) => M[n] && Number.isFinite(M[n].x) && Number.isFinite(M[n].z);
  const at = (n, y) => new THREE.Vector3(M[n].x, y ?? M[n].y ?? 0, M[n].z);
  if (ok('near_table') && ok('near_dish_1') && ok('near_dish_5')) {
    const t = raw.near_table || {};
    const floor = M.near_table.y ?? 0;
    const table = { c: at('near_table', floor), len: t.length_m ?? 2, depth: t.depth_m ?? 0.8, height: t.height_m ?? 0.4, cut: 0.3 };
    table.top = M.near_dish_1.y ?? table.height;
    const dishes = [1, 2, 3, 4, 5].map((i) => (ok('near_dish_' + i) ? at('near_dish_' + i) : table.c.clone().setY(table.top)));
    const gap = dishes[0].distanceTo(dishes[4]) / 4 || 0.3;
    const kinsman = ok('near_kinsman') ? at('near_kinsman', floor) : table.c.clone().add(new THREE.Vector3(0.4, 0, 0.75));
    const jarFrom = ok('near_jars') ? at('near_jars', floor) : table.c.clone().add(new THREE.Vector3(7.8, 0, -0.2));
    const jarTo = ok('near_serve') ? at('near_serve', floor) : table.c.clone().add(new THREE.Vector3(1.65, 0, -0.2));
    const dust = [1, 2, 3].map((i) => (ok('near_sweep_' + i) ? at('near_sweep_' + i, floor) : table.c.clone().add(new THREE.Vector3(2 + i, 0, 0.6))));
    const toTable = Math.sign(table.c.z - kinsman.z) || -1;
    const seat = ok('near_seat') ? at('near_seat', floor) : table.c.clone().add(new THREE.Vector3(0, 0, table.depth / 2 + 0.45));
    // (where the kinsman stands: at the table's end on the boy's side, the end toward the eye's line, so he never
    // stands between the eye and a dish; near_kinsman, beside the seat, would hide the last two)
    const eyeX = E.chapter.shot?.eye?.[0] ?? 0;
    const endX = table.c.x + (Math.sign(eyeX - table.c.x) || 1) * (table.len / 2 + 0.15);
    const kinsmanAt = new THREE.Vector3(endX, floor, seat.z - 0.05); // (on the boy's own line: his scale)
    const served = new THREE.Vector3(
      THREE.MathUtils.clamp(kinsmanAt.x, table.c.x - table.len / 2 + 0.2, table.c.x + table.len / 2 - 0.2),
      table.top,
      table.c.z - toTable * (table.depth / 2 - 0.15),
    );
    const out = {
      floor,
      seat,
      kinsmanAt,
      table,
      dishes,
      dishW: Math.min(0.42, gap * 1.05),
      kinsman,
      jarFrom,
      jarTo,
      dust,
      bowl: jarFrom.clone().add(new THREE.Vector3(-0.75, 0, 0.25)),
      served,
      from: 'near',
    };
    // the feast's target: the table, its dishes and his place where the target has them (TARGET.feast)
    if (run.sh.size?.[0] === 1456) {
      const F = TARGET.feast;
      const d = F.tableD;
      const p0 = (x, y) => pxWorld({ ...run, spots: { floor } }, x, y);
      out.seat = p0(...F.boy);
      out.dishes = F.dishes.map(([x, y]) => pxWorld(run, x, y, d));
      out.dishW = pxMetres(run, F.dishW, d);
      // (the table stands where the place's own near table is, whose floor the walk is already cut round: its block
      // stays the place's, so his steps and the bot's go round the same shape; only its top is the target's)
      out.table = { ...table, top: out.dishes[0].y, card: true };
      // (he stands at its right end, as the target's boy does, just clear of the cut round it)
      out.seat.x = Math.max(out.seat.x, table.c.x + table.len / 2 + table.cut + 0.3);
      out.served = new THREE.Vector3(table.c.x + 0.3, out.table.top, table.c.z);
      // (the kinsman beside him, on his own line, the side away from the work: the table is to his left)
      out.kinsmanAt = out.seat.clone().add(new THREE.Vector3(0.62, 0, 0.05));
      out.from = 'near';
      out.target = true;
    }
    return out;
  }
  const c = run.at(PLACES.table);
  const table = { c, len: TABLE.len, depth: TABLE.depth, height: 0.456, top: TABLE.top, cut: 0.1 };
  return {
    floor: c.y,
    seat: c.clone().add(new THREE.Vector3(0, 0, TABLE.depth / 2 + 0.5)),
    table,
    dishes: DISH_X.map((x) => c.clone().add(new THREE.Vector3(x, TABLE.top, 0.06))),
    dishW: 0.56,
    kinsman: run.at(SEAT),
    jarFrom: run.at(PLACES.jarFrom),
    jarTo: run.at(PLACES.jarTo),
    dust: PLACES.dust.map((p) => run.at(p)),
    bowl: run.at(PLACES.jarFrom).add(new THREE.Vector3(-0.7, 0, 0.2)),
    served: c.clone().add(new THREE.Vector3(TABLE.len / 2 - 0.25, TABLE.top, 0.06)),
    from: 'painting',
  };
}

/** Keeps him out of the table (the court's own walk is cut round it too; the stand-in floor is not). */
function tableBlock(run, tb) {
  const E = run.E;
  const c = tb.c;
  const hx = tb.len / 2 + tb.cut;
  const hz = tb.depth / 2 + tb.cut;
  const tb0 = { x: +c.x.toFixed(2), z: +c.z.toFixed(2), hx: +hx.toFixed(2), hz: +hz.toFixed(2) };
  debug.tables.push(tb0);
  debug.table = debug.table ?? tb0;
  run.every(() => {
    const p = E.hero.pos;
    const dx = p.x - c.x;
    const dz = p.z - c.z;
    if (Math.abs(dx) >= hx || Math.abs(dz) >= hz) return;
    const ox = hx - Math.abs(dx);
    const oz = hz - Math.abs(dz);
    const nx = ox < oz ? c.x + Math.sign(dx || 1) * hx : p.x;
    const nz = ox < oz ? p.z : c.z + Math.sign(dz || 1) * hz;
    E.hero.place(E.chapter.nav, nx, nz, E.hero.facing, p.y);
  });
}

/** A person of the scene by name (the story's cast lays its paper figures in the ink layer, not the scene). */
function person(E, name) {
  return E.chapter.scene.getObjectByName(name) ?? (E.ink?.layered ? E.picture?.ink?.('stand')?.getObjectByName?.(name) : null) ?? null;
}

/** The kinsman, where the cast has him (its paper figure), or null. */
function kinsmanOf(run) {
  const E = run.E;
  const cast = run.o.cast ?? E.cast ?? E.chapter?.cast;
  const k = cast?.get?.('kinsman');
  return k?.pos ?? k?.root?.position ?? person(E, 'person_kinsman')?.position ?? null;
}

/**
 * The kinsman beside him at the near table (the cast-r11 judges: "just beside the boy, not apart at the left edge"):
 * the chapter's own figure, moved to near_kinsman. Only on the near floor (the court's marks).
 */
function kinsmanBeside(run) {
  const E = run.E;
  const P = run.spots;
  if (P.from !== 'near') return;
  const cast = run.o.cast ?? E.cast ?? E.chapter?.cast;
  const k = cast?.get?.('kinsman');
  const root = k?.root ?? person(E, 'person_kinsman');
  // a pace from where the boy really is as the feast begins (play: his feast seat), on his left, toward the scene's own
  // kinsman mark (ch3: -7.3, -10.75), never across a table nor pressed against him (the coordinator, 12-14 late: he
  // stood 5 m off across the near table, at the target boy's place)
  const h = E.hero.pos;
  const mk = E.chapter.marks?.kinsman;
  let dx = mk ? mk.x - h.x : -1, dz = mk ? mk.z - h.z : 0;
  if (Math.hypot(dx, dz) < 0.3) (dx = -1), (dz = 0);
  const l = Math.hypot(dx, dz);
  (dx /= l), (dz /= l);
  const raw = E.chapter.own?.marks || E.chapter.info?.marks || {};
  const tables = [...debug.tables.map((t) => ({ x: t.x, z: t.z, hx: t.hx + 0.2, hz: t.hz + 0.2 }))];
  for (const [n, t] of Object.entries(raw)) if (/^table_\d$/.test(n) && t.length_m) tables.push({ x: t.x, z: t.z, hx: t.length_m / 2 + 0.35, hz: t.depth_m / 2 + 0.35 });
  const free = (x, z) => !tables.some((t) => Math.abs(x - t.x) < t.hx && Math.abs(z - t.z) < t.hz);
  let at = null;
  for (const d of [1.3, 1.1, 1.55])
    for (const turn of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) {
      if (at) break;
      const c = Math.cos(turn), sn = Math.sin(turn);
      const x = h.x + (dx * c - dz * sn) * d, z = h.z + (dx * sn + dz * c) * d;
      if (free(x, z)) at = { x, z };
    }
  at ??= { x: h.x + dx * 1.3, z: h.z + dz * 1.3 };
  if (k?.place) {
    k.place(at.x, at.z, Math.PI);
    k.face?.({ x: h.x, z: h.z });
  } else if (root) root.position.set(at.x, root.position.y, at.z);
  debug.kin = { x: +at.x.toFixed(2), z: +at.z.toFixed(2), d: +Math.hypot(at.x - h.x, at.z - h.z).toFixed(2) };
  // at the boy's scale (cast-r17: he read at half the boy's size): his card's height brought to about the boy's
  const tall = root?.userData?.tall;
  const want = (E.hero.height ?? 1.5) * 1.02;
  if (root && tall && Math.abs(tall - want) / want > 0.08) {
    const s0 = root.scale.clone();
    root.scale.multiplyScalar(want / tall);
    run.onEnd(() => root.scale.copy(s0));
  }
  if (root) run.figures.push(() => ({ p: root.position, h: 1.55 }));
  // (no quiet() on him: pulled to pale at 0.8 he read as a see-through figure pressed against the boy, cast-r27)
}

/** A figure's paper taken toward solid ink (k: how much of its own lightness is left), given back at the end. */
function inkDark(run, root, k) {
  if (!root) return;
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m || m.userData.courtDark) continue;
      m.userData.courtDark = true;
      if (m.colorNode) {
        const orig = m.colorNode;
        m.colorNode = vec4(orig.rgb.mul(k), orig.a);
        run.onEnd(() => ((m.colorNode = orig), (m.needsUpdate = true), delete m.userData.courtDark));
      } else if (m.color) {
        const c0 = m.color.clone();
        m.color.multiplyScalar(k);
        run.onEnd(() => (m.color.copy(c0), delete m.userData.courtDark));
      }
      m.needsUpdate = true;
    }
  });
}

/** A figure eased in or out (0..1) by its paper's own opacity; given back as it was at the moment's end. */
function figOp(run, root, k) {
  if (!root) return;
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m) continue;
      if (!m.userData.courtOp) {
        // (a solid body is not blended, or his far side would show through him: he comes and goes as grains of ink)
        const op0 = m.opacity, tr0 = m.transparent, ah0 = m.alphaHash, body = /^folk_|^person_/.test(root.name) && !tr0;
        m.userData.courtOp = { op0 };
        if (body) m.alphaHash = true;
        else m.transparent = true;
        m.needsUpdate = true;
        run.onEnd(() => {
          m.opacity = op0;
          m.transparent = tr0;
          m.alphaHash = ah0;
          m.needsUpdate = true;
          delete m.userData.courtOp;
        });
      }
      m.opacity = m.userData.courtOp.op0 * k;
    }
  });
}

/**
 * The servant who offers the dishes (cast.json servant, look 'a': "holding a tray out ahead"), across the table from
 * him, turned to him (face('hero')), stepping along to each dish in turn. The chapter's own if it passes one
 * (o.cast.get('servant')), else made here for the feast and taken away after it.
 */
async function servantFor(run) {
  const E = run.E;
  const P = run.spots;
  const own = (run.o.cast ?? E.cast)?.get?.('servant');
  const side = Math.sign(P.table.c.z - (P.seat?.z ?? P.table.c.z + 1)) || -1; // (the far side of the table from him)
  const z = P.table.c.z + side * (P.table.depth / 2 + 0.42);
  let p = own;
  if (!p) {
    try {
      const { makeCast } = await import('../cast.js');
      const nav = E.chapter.nav ? { nearest: (...a) => E.chapter.nav.nearest(...a) } : null;
      const cast = makeCast(E, { scene: E.chapter.scene, nav, have: [] });
      p = await cast.add({ id: 'servant', who: 'servant', variant: 'a_court', pose: 'stand', at: { x: P.table.c.x - P.table.len / 2 - 0.4, z, facing: 0 }, face: 'hero', tall: 1.6 });
      run.every((dt) => cast.update(dt));
      run.onEnd(() => cast.dispose());
    } catch (e) {
      console.warn('court: no servant could stand', e);
      return null;
    }
  }
  p.face?.('hero');
  run.figures.push(() => ({ p: p.pos ?? p.root.position, h: 1.6 }));
  return { to: (x) => p.walkTo?.({ x, z }, { speed: 0.9 }), p };
}

/** A cast of our own for the moment (cast.js), taken away again at its end. */
async function ownCast(run) {
  if (run.cast) return run.cast;
  const E = run.E;
  const { makeCast } = await import('../cast.js');
  const nav = E.chapter.nav ? { nearest: (...a) => E.chapter.nav.nearest(...a) } : null;
  run.cast = makeCast(E, { scene: E.chapter.scene, nav, have: [] });
  run.every((dt) => run.cast.update(dt));
  run.onEnd(() => run.cast.dispose());
  return run.cast;
}

/**
 * The feast's servants (the target): five of the cast's, look 'a' ("holding a tray out ahead") and 'b', standing in
 * a line beside the table where the target's stand, each at the target's height there (tallExact), quieter than he.
 */
async function servantsFor(run) {
  const out = [];
  let offerer = null, home = null;
  const P = run.spots;
  const farZ = P.table.c.z - (P.table.depth / 2 + 0.42); // (across the table from him)
  try {
    const cast = await ownCast(run);
    for (const [i, [x, y, h]] of TARGET.feast.servants.entries()) {
      const p = pxWorld(run, x, y);
      const tall = pxMetres(run, h, ahead(run, p));
      // (the first, the one nearest the throne in the target's line, offers the dishes first: across the table from
      // him, holding his tray toward him (feast-r1-asks 4); after the fifth he walks back to his place in the line)
      const first = i === 0;
      const at = first ? { x: P.dishes[0].x + 0.1, z: farZ, facing: 0 } : { x: p.x, z: p.z, facing: 0 };
      // (looks a_court and b_court, as the cast has them for the court: both carry trays; b_court serves)
      // (round 2: all three look a_court, the tray held out level; solid dark as the target's, and a little fuller:
      // the judges read b_court and the thin cards as spindly sticks with no tray)
      const sv = await cast.add({ id: `servant_${i + 1}`, who: 'servant', variant: 'a_court', pose: 'stand', at, face: null, tallExact: first ? 1.6 : tall });
      // (12-22: they have real bodies now, folk.js, in the painting's dark robes; a paper one is made fuller and darkened as before)
      if (sv.folk) run.E.look?.figure?.(sv.root, { tone: 0.6 });
      else {
        sv.root.scale.x *= 1.2; // (the target's are broad robed backs; ours side-on, so a little fuller, not so wide the trays meet)
        inkDark(run, sv.root, 0.28);
      }
      if (first) {
        sv.face?.('hero');
        offerer = sv;
        home = { x: p.x, z: p.z, tall };
      } else sv.face?.({ x: p.x, z: p.z - 6 }); // (going in toward the king, as the target's are)
      // (no quiet() on them: pulled toward pale ochre they read as "a tiny ochre statuette", the cast's judges)
      run.figures.push(() => ({ p: sv.root.position, h: tall }));
      figOp(run, sv.root, 0);
      out.push(sv);
    }
  } catch (e) {
    console.warn('court: the servants could not stand', e);
  }
  return { all: out, offerer, home, farZ };
}

/**
 * The king at the feast: the chapter's own king (play's cast: ch3 seats him on the throne at the place's king mark,
 * sized by his card's own px_per_m) is left where and as he is; the feast only holds him in the frame (12-14, the
 * lead through play: moved and rescaled to the target he stood about 3x the boy, his card hanging above the throne).
 * With no chapter king (the test chapter), ours sits at the same mark the same way.
 */
/**
 * The king (the lead, 12-14 late: "he becomes the target's"): the cast's shadow king (who 'king', look 'shadow',
 * seated, tall 1.75), between the two stones at (0, 2.181, -24.721), facing the hall, no rock, only a breath (his
 * card's y 1 +- 0.006 over 4 s about his feet). ch3 seats him itself: the chapter's king is used as he is. With none
 * (the test chapter), ours sits the same way. The target's own king, for the pair: crown y 405, seat y 650, middle
 * x 730 (M6c pixels). x 0 was measured on the pair (a point at x 0 on his depth lands at painting x 728; the place's
 * old mark x -2.22 lands at 643, over the left stone).
 */
export const KING_TARGET = { x: 730, foot: 650, top: 405 };
export const KING_AT = { x: 0, y: 2.181, z: -24.721 };
/** No rock, only the breath (as ch3 gives him): wraps the paper's update once. */
export function kingBreath(k) {
  const P = k?.paper, sway = P?.root?.children[0]?.children[0];
  if (!P?.update || !sway || P.kingBreath) return;
  P.kingBreath = true;
  const up = P.update.bind(P);
  let t = 0;
  P.update = (dt, ...rest) => {
    const r = up(dt, ...rest);
    t += dt;
    sway.rotation.z = 0;
    sway.scale.y = 1 + 0.006 * Math.sin((t * 2 * Math.PI) / 4);
    return r;
  };
}
async function kingFor(run) {
  const E = run.E;
  let k = (run.o.cast ?? E.cast ?? E.chapter?.cast)?.get?.('king');
  if (k?.root) return k;
  try {
    const cast = await ownCast(run);
    k = await cast.add({ id: 'king', who: 'king', variant: 'shadow', pose: 'seated', at: { ...KING_AT, facing: 0 }, face: 0, tall: 1.75 });
    kingBreath(k);
  } catch (e) {
    console.warn('court: no king could sit', e);
    return null;
  }
  return k;
}
/** Where the king sits: his card's own place, else the seat between the stones. */
function kingSeat(run) {
  const k = (run.o.cast ?? run.E.cast ?? run.E.chapter?.cast)?.get?.('king');
  const p = k?.root ? k.root.getWorldPosition(new THREE.Vector3()) : null;
  return p ? { x: p.x, y: p.y, z: p.z } : { ...KING_AT };
}

/**
 * The feast's table as the target has it (feast-r1-asks 2): one card cut from the target by the table's own dark
 * (t_feast: its top, legs and the shadow under it, its five plates in ink and wash; no rectangle of the target's
 * floor), and over each plate its eaten self (t_plates_e), shown as he tastes it.
 */
function targetTable(run, { eaten = 0 } = {}) {
  const { ink } = run;
  const P = run.spots;
  const F = TARGET.feast;
  const tableM = ink.mat(ink.T.t_feast, { own: false });
  const table = ink.card(tableM, F.table, F.tableD, 1);
  const ds = P.dishes.map((p, i) => {
    const m = ink.mat(ink.T.t_plates_e, { own: false, op: 0, part: [i / 5, 0, (i + 1) / 5, 1] });
    const card = ink.card(m, F.plate(i), F.tableD - 0.04, 2);
    return { i, p, m, card, k: eaten, hot: 1 };
  });
  tableBlock(run, P.table);
  const c = P.table.c;
  run.focus[0] = c.clone().add(new THREE.Vector3(-P.table.len / 2, 1, 0));
  run.focus[1] = c.clone().add(new THREE.Vector3(P.table.len / 2, 0, 0));
  let shown = 1;
  const show = (k) => {
    shown = k;
    tableM.userData.op.value = k;
    for (const d of ds) d.m.userData.op.value = k * d.k;
  };
  return {
    c,
    table,
    dishes: ds,
    tableM,
    show,
    /** dish i eaten, 0..1 (its food lifted to the plate's wash) */
    eat: (i, k) => void ((ds[i].k = k), (ds[i].m.userData.op.value = shown * k)),
  };
}

/** The low table: a real broad stroke laid on its side (court/table.png, K09-2), its cloth seen from the front. */
function inkTable(run, tb, m) {
  return run.ink.stand(m, tb.c, tb.len * 1.06, tb.height + 0.05, 0.04, 1);
}

/** The table, its dishes (or none), and the kinsman's cushion where there is no kinsman. */
function setTable(run, { dishes = true } = {}) {
  const { ink } = run;
  const P = run.spots;
  const c = P.table.c;
  if (P.target && !dishes && ink.T.t_feast_bare) {
    // (the target's table, cleared: the service's days)
    const tableM = ink.mat(ink.T.t_feast_bare, { own: false });
    const table = ink.card(tableM, TARGET.feast.table, TARGET.feast.tableD, 1);
    tableBlock(run, P.table);
    return { c, table, mat: null, dishes: [], show: (k) => void (tableM.userData.op.value = k), tableM };
  }
  const tableM = ink.mat(ink.T.table);
  const table = inkTable(run, P.table, tableM);
  const matM = ink.mat(ink.T.mat, { op: 0.9 });
  const mat = kinsmanOf(run) ? null : ink.lie(matM, P.kinsman, 0.7, 0.45);
  const ds = [];
  const eye = new THREE.Vector3(...run.sh.eye);
  if (dishes)
    P.dishes.forEach((p0, i) => {
      const p = p0.clone();
      const W = P.dishW;
      const m = ink.mat(ink.T.dishes, { part: [i / 5, 0, (i + 1) / 5, 1] });
      m.userData.sat.value = 0.7; // (their own colour, quieter: never the brightest thing on the table)
      // (no pale halo behind it: the judges read them as "stickers on white blobs", cast-r17)
      // (drawn standing on the cloth's top, a little below the table card's upper edge)
      const card = ink.stand(m, p.clone().setY(p.y - 0.085 * (P.table.height / 0.4)), W, W, 20 / 256, 2);
      const steam = !ink.T.steam ? [] : [0, 1].map((j) => {
        const sm = ink.mat(ink.T.steam, { op: 0 });
        const s = ink.stand(sm, p.clone().add(new THREE.Vector3((j - 0.5) * 0.2 * W, 0.3 * W, 0.02)), 0.4 * W, 1.3 * W, 0, 3);
        return { m: sm, s, ph: (i * 0.37 + j * 0.5) % 1 };
      });
      ds.push({ i, p, m, card, steam, hot: 1 });
    });
  // the steam rises and thins; a tasted dish's goes cold
  run.every((dt) => {
    for (const d of ds)
      for (const st of d.steam) {
        st.ph = (st.ph + dt * 0.28) % 1;
        const k = Math.sin(Math.PI * st.ph);
        st.m.userData.op.value = 0.5 * k * d.hot * tableM.userData.op.value;
        st.s.position.y = d.p.y - 0.085 + 0.2 * P.dishW + st.ph * 0.55 * P.dishW;
        st.s.scale.set(1 + st.ph * 0.7, 1 + st.ph * 0.3, 1);
      }
  });
  tableBlock(run, P.table);
  run.focus[0] = c.clone().add(new THREE.Vector3(-P.table.len / 2, P.table.height + 0.4, 0));
  run.focus[1] = c.clone().add(new THREE.Vector3(P.table.len / 2, 0, 0));
  const show = (k) => {
    tableM.userData.op.value = k;
    matM.userData.op.value = 0.9 * k;
    for (const d of ds) {
      d.m.userData.op.value = k * (d.hot ? 1 : 0.8);
    }
  };
  return { c, table, mat, dishes: ds, show, tableM };
}

/** Eases a number over game time: tween(run, from, to, sec, set) resolves when done. */
function tween(run, a, b, sec, set) {
  return new Promise((res) => {
    let k = 0;
    let on = true;
    debug.anim++; // (how many things are moving: the test's measure of a still beat)
    const stop0 = every(run.E, (dt) => {
      k = Math.min(1, k + dt / sec);
      set(lerp(a, b, k * k * (3 - 2 * k)));
      if (k >= 1) {
        stop();
        res();
      }
    });
    const stop = () => {
      if (on) (on = false), debug.anim--;
      stop0();
    };
    run.stops.push(stop);
  });
}

/* ═════════ the feast ═════════ */
/**
 * The target's light (feast-r2 1): its own bright cloud behind the throne (t_glow) and its two black stones
 * (t_stones), cut from M6c with their own values, laid under the figures (no air: the place's air lifted the stones
 * from the target's 0.11..0.15 to 0.24..0.28). to(k): their share, eased over 1.5 s.
 */
const GLOW = { glow: [440, 340, 1012, 692], stones: [592, 352, 868, 620] };
function targetLight(run, { stones = 0 } = {}) {
  const { ink } = run;
  if (!ink.T.t_stones) return { to: () => {}, stones: () => {}, now: () => 0 };
  const gm = ink.T.t_glow ? ink.mat(ink.T.t_glow, { own: false, op: 0 }) : null;
  const sm = ink.mat(ink.T.t_stones, { own: true, op: stones }); // (own: they take the days' grey with the hall)
  if (gm) ink.card(gm, GLOW.glow, 30, 0, 'under');
  ink.card(sm, GLOW.stones, 29, 1, 'under');
  // (the glow rises and goes with the feast; the stones stay black from the feast's start through the service)
  let k = 0, to = 0, s = stones, sto = stones;
  const step = (a, b, dt) => a + Math.sign(b - a) * Math.min(Math.abs(b - a), dt / 1.5);
  run.every((dt) => {
    k = step(k, to, dt);
    s = step(s, sto, dt);
    if (gm) gm.userData.op.value = k;
    sm.userData.op.value = s;
    debug.glow = +k.toFixed(2);
  });
  return { to: (v) => (to = v), stones: (v) => (sto = v), now: () => k };
}

/** The prince backlit (E.look.backlit, the looks session's: a dark shape against the light, as the target paints him), eased. */
function backlitRide(run) {
  let to = 0, now = 0;
  const E = run.E;
  if (typeof E.look?.backlit !== 'function') return { set: () => {} };
  run.every((dt) => {
    now += (to - now) * (1 - Math.exp(-dt / 0.6));
    if (Math.abs(to - now) < 1e-3) now = to;
    /* (12-14 night, the lead: never backlit on him in any moment; he is his own picture, lit as the place lights him) */ E.look?.backlit?.(0);
    debug.backlit = +now.toFixed(2);
  });
  run.onEnd(() => E.look?.backlit?.(0));
  return { set: (v) => (to = v) };
}

/**
 * A plate kept to the band's rows (look 2, the feast on a phone): plate.js lays its card over the camera's whole
 * window, which for a band runs past the painting's top and foot onto the paper above and below; there the plate's
 * picture would smear its edge rows. Its opacity is cut to the rows the band shows (win.bandRows), so the paper stays.
 * (What plate.js would want: a `rows` option of its own; until then the moment sets it on the card.)
 */
function bandOnly(run, pl) {
  const E = run.E, sc = E.shotCam, m = pl?.mesh?.material, U = pl?.U;
  if (!m || !U?.pw || !U?.a || !sc) return;
  const H = run.sh.size[1];
  const r0 = uniform(-1e6), r1 = uniform(1e6);
  const py = U.pw.y.add(float(1).sub(uv().y).mul(U.pw.w));
  m.opacityNode = U.a.mul(stepN(r0, py)).mul(stepN(py, r1));
  m.needsUpdate = true;
  run.every(() => {
    const br = sc.bandK > 0.5 ? sc.win?.bandRows : null;
    r0.value = br ? br[0] * H : -1e6;
    r1.value = br ? br[1] * H : 1e6;
    debug.plateRows = br ? [Math.round(r0.value), Math.round(r1.value)] : null;
  });
}

/**
 * He warm from the scroll and the candles (look 2; the lead's yes to a tint for looks to give: E.look.tint(rgb, k), a
 * colour and a strength beside backlit, the caller easing it and giving 0 back; proposals/waking-light.md). Until looks
 * has it, nothing. Gives back to(k, sec).
 */
function warmRide(run, rgb) {
  const E = run.E;
  let k = 0;
  const on = () => typeof E.look?.tint === 'function';
  if (on()) run.onEnd(() => E.look?.tint?.(rgb, 0));
  debug.tint = on() ? 0 : null;
  return {
    to: (v, sec) => {
      if (!on()) return Promise.resolve();
      return tween(run, k, v, Math.max(0.01, sec), (x) => {
        k = x;
        E.look.tint(rgb, x);
        debug.tint = +x.toFixed(2);
      });
    },
  };
}

/**
 * A plate's crop held still (quick-plates-1, the judge: on a phone the crop "moves across the painting during the
 * hold"): the camera's free lean on the crop's middle at its share of the painting's height, the held figures and
 * the band let go, so neither his pose nor his size moves the frame. Kept inside the painting's rows (a plate has
 * none past its foot). `x`: another middle across (a band, whose window is no crop of the painting: the slice at the
 * painting's whole height on the band's middle, him inside it). The caller snaps the camera under the dip.
 */
function freezeCrop(run, { x = null, whole = false } = {}) {
  const E = run.E, sc = E.shotCam;
  if (!sc?.win || typeof sc.lean !== 'function') return null;
  const [, Hp] = run.sh.size;
  const w = sc.win;
  const close = whole ? 1 : Math.min(1, w.h / Hp);
  const h = close * Hp;
  let cx = x ?? w.x + w.w / 2;
  if (x != null && E.hero) {
    // (him inside the slice with the camera's own margin: a twelfth of its width past his figure)
    const c = E.canvas ?? document.querySelector('canvas');
    const asp = c && c.clientHeight ? c.clientWidth / c.clientHeight : innerWidth / innerHeight;
    const sw = Math.min(run.sh.size[0], h * asp), m = 0.08 * sw + 4;
    const f = sc.toPixel(E.hero.pos.x, E.hero.pos.y, E.hero.pos.z);
    cx = Math.max(f[0] + m - sw / 2, Math.min(f[0] - m + sw / 2, cx));
  }
  const cy = Math.min(Hp - h / 2, Math.max(h / 2, w.y + w.h / 2));
  sc.hold?.(null);
  sc.band?.(null);
  sc.lean([cx, cy], 1, close, { free: true });
  debug.crop = [Math.round(cx), Math.round(cy), +close.toFixed(3)];
  return debug.crop;
}

/**
 * He at the painted figure's size in a plate (quick-plates-1, the judge: "hard to find at once on wide"; as coils.js
 * sizes him): his model's box as the camera shows it, scaled about his feet until its height (by 'h') or its length
 * along the floor (by 'w') is the painted figure's (box: [x0, y0, x1, y1], painting pixels), then walked on the floor
 * until its foot's middle lies on the box's. Done under the dip; returns the way back (his size and place as they were),
 * also done under the dip.
 */
function fitHero(run, box, by = 'h', most = 1.8) {
  const E = run.E, h = E.hero, sc = E.shotCam;
  if (!h?.root || !h.model || !sc?.toPixel) return () => {};
  const s0 = h.root.scale.clone(), h0 = h.height, at0 = h.at ? { ...h.at } : null, p0 = h.pos.clone();
  const nav = E.chapter?.nav;
  const measure = () => {
    h.root.position.copy(h.pos);
    h.root.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(h.model, true);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const X of [b.min.x, b.max.x]) for (const Y of [b.min.y, b.max.y]) for (const Z of [b.min.z, b.max.z]) {
      const q = sc.toPixel(X, Y, Z);
      if (q[2] < 0.2) continue;
      (x0 = Math.min(x0, q[0])), (x1 = Math.max(x1, q[0])), (y0 = Math.min(y0, q[1])), (y1 = Math.max(y1, q[1]));
    }
    return { x0, x1, y0, y1 };
  };
  const walk = (x, z) => {
    if (nav && h.at) {
      for (let i = 0; i < 4 && Math.hypot(h.at.x - x, h.at.z - z) > 0.01; i++) nav.move(h.at, x - h.at.x, z - h.at.z);
      h.pos.set(h.at.x, h.at.y, h.at.z);
    } else h.pos.set(x, h.pos.y, z);
  };
  const m0 = measure();
  const want = by === 'w' ? box[2] - box[0] : box[3] - box[1];
  const now = by === 'w' ? m0.x1 - m0.x0 : m0.y1 - m0.y0;
  const k = Number.isFinite(now) && now > 2 ? Math.max(1 / most, Math.min(most, want / now)) : 1;
  h.root.scale.copy(s0).multiplyScalar(k);
  if (Number.isFinite(h0)) h.height = h0 * k;
  const m1 = measure();
  if (Number.isFinite(m1.x0)) {
    // (the box's foot middle to the painted figure's, on the floor)
    const from = pxWorld(run, (m1.x0 + m1.x1) / 2, m1.y1), to = pxWorld(run, (box[0] + box[2]) / 2, box[3]);
    walk(h.pos.x + (to.x - from.x), h.pos.z + (to.z - from.z));
  }
  const m2 = measure();
  debug.fit = { k: +k.toFixed(3), by, want, px: [m2.x0, m2.y0, m2.x1, m2.y1].map(Math.round) };
  return () => {
    h.root.scale.copy(s0);
    if (Number.isFinite(h0)) h.height = h0;
    if (at0 && h.at) Object.assign(h.at, at0);
    h.pos.copy(p0);
    debug.fit = { ...debug.fit, back: true };
  };
}

/**
 * The feast's key beat as its painting (feast plate round, 12-14 night, as the waking's plate round): the beat the
 * court test's TARGETS name for the feast, the frame held on the feast as M6c-feast-1 has it once the fifth dish is
 * tasted and the servant is back in his line. A moment after it settles play's paper comes over the picture
 * (veil.js); under it the gallery's boy-less plate (M6c-feast-1-plate: the painted boy who stood beside the low
 * table's right end, x 438..503, rows 644..798, erased; served as court/paint/feast-plate.jpg) is laid under the
 * figures (plate.js 'backdrop'), every code-drawn piece of the feast (the table and its eaten plates, the throne's
 * light and its stones) and every cast figure in the court (the servants, the king, the kinsman: the plate has its
 * own) is hidden, and he stands live at the painted boy's place (feet 476, 797), facing in toward the king, his own
 * idle. No backlit, no band. The paper lifts; the plate holds 5 s, or until a press after 1.5 s (E or a tap anywhere,
 * caught through hands().catchActs); desk: a 4 % push in toward the table, him and the king; a phone: held still
 * (quick-plates-1, 12-14 23:00): the live band's middle at the painting's whole height (a free lean: rows 0..816).
 * He is brought to the painted boy's size (fitHero) under the dip and given back his own under it after. By the
 * lead's ruling of 23:00 veil.js no longer lays play's paper: up() and down() dip through the paintings' dark ink. Paper again;
 * under it the pieces and the feast's frame come back, snapped; the paper lifts and play goes on. He is held
 * (hands().still: E.heldStill) through it and let go after.
 */
async function feastPlate(run, { servs = [], king = null, back = null, phone = false, frameFeast = () => {} } = {}) {
  const E = run.E;
  const H = run.H;
  const F = TARGET.feast;
  debug.plate = null;
  debug.plateMode = null;
  debug.plateName = 'feast-plate';
  back?.set(0);
  await wait(E, 0.8); // (the gathered frame reads a moment before the paper)
  const V = paper(E);
  debug.veil = V.state;
  run.onEnd(() => V.clear());
  H.still(true); // (E.heldStill: held through the plate; let go after)
  H.catchActs(true);
  run.onEnd(() => H.catchActs(false));
  let shown = []; // (the pieces hidden for the plate, to give back)
  const people = () => {
    const out = new Set([...servs.map((s) => s?.root), king?.root]);
    const kin = (run.o.cast ?? E.cast ?? E.chapter?.cast)?.get?.('kinsman');
    out.add(kin?.root ?? person(E, 'person_kinsman'));
    const look = (g) => g?.traverse?.((o) => /^person_/.test(o.name) && out.add(o));
    look(E.chapter.scene);
    if (E.ink?.layered) look(E.picture?.ink?.('stand'));
    return [...out];
  };
  const pieces = (on) => {
    if (!on) {
      shown = [...run.ink.made, ...people()].filter((x) => x && x !== E.hero.root && x.visible);
      for (const x of shown) x.visible = false;
    } else for (const x of shown.splice(0)) x.visible = true;
    debug.piecesHidden = !on;
  };
  run.onEnd(() => pieces(true));
  const aspect = () => {
    const c = document.querySelector('canvas');
    return c && c.clientHeight ? c.clientWidth / c.clientHeight : innerWidth / innerHeight;
  };
  const snap = () => typeof E.shotCam?.snap === 'function' && E.shotCam.snap(E.hero, aspect());
  // (the painted boy's place, his feet; facing in toward the king, as the painted boy stands, his back to us)
  const standAt = () => {
    const h = E.hero;
    const p = pxWorld(run, ...F.boy);
    const k = kingSeat(run);
    const f = Math.atan2(k.x - p.x, k.z - p.z);
    const nav = E.chapter?.nav;
    if (nav && h.place) {
      h.place(nav, p.x, p.z, f, p.y);
      // (nearest() gives a triangle's middle: walked on from there to the place itself, along the floor)
      for (let i = 0; i < 4 && Math.hypot(h.at.x - p.x, h.at.z - p.z) > 0.02; i++) nav.move(h.at, p.x - h.at.x, p.z - h.at.z);
      h.pos.set(h.at.x, h.at.y, h.at.z);
    } else h.pos.set(p.x, h.pos.y, p.z);
    h.facing = f;
    if (h.root) h.root.rotation.y = f;
    debug.plateStand = { x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), facing: +f.toFixed(2) };
  };
  let refit = () => {};
  debug.least = 1.5;
  const pl = await platePainting(E, null, {
    img: 'src/scenes/court/paint/feast-target.jpg',
    plateImg: 'src/scenes/court/paint/feast-plate.jpg',
    mode: 'backdrop',
    name: 'feast-plate',
    scene: E.chapter.scene,
    desk: { push: 0.04, at: [600, 600] }, // (between him and the table (476, 740) and the king (730, 530))
    hold: 5,
    least: 1.5,
    inSec: 0.02, // (under the paper: no dissolve)
    outSec: 0.02,
    backSec: 0.01,
    presses: () => H.acts(), // (the moment catches the presses: kit.js hands().catchActs)
    hidden: async () => {
      // (under the paper: the code-drawn pieces and the figures go, he stands at the painted boy's place, his own
      // idle; a phone's band let go and the slice set to the painting's whole height; then the paper lifts)
      pieces(false);
      standAt();
      E.hero.unpose?.(0.05);
      debug.pose = 'Idle';
      // (a phone: the crop held still through the hold (quick-plates-1), the live band's middle at the painting's
      // whole height: a band's window is no crop of the painting (plate.js lays the plate over its paper too), and
      // the camera's own rule keeps a twentieth of the frame under his feet, here at row 797, which ran a lean on him
      // 22 rows past the painting's foot (the first phone run). The camera's free lean holds rows 0..816)
      // (look 2: the judge saw the phone jump from the band to a full-height zoomed slice and back. Now the live view's
      // own band is kept, held where it is: its hold and band stay, the lean on its own middle, so his new place and
      // size do not move it; the plate is laid only on the band's rows (bandOnly, below), the paper stays paper)
      if (phone && E.shotCam?.win) {
        const w = E.shotCam.win, br = E.shotCam.bandK > 0.5 && w.bandRows ? w.bandRows : null;
        const cx = w.x + w.w / 2, cy = br ? ((br[0] + br[1]) / 2) * run.sh.size[1] : w.y + w.h / 2;
        E.shotCam.lean([cx, cy], 1);
        debug.crop = [Math.round(cx), Math.round(cy), br ? 'band' : 'slice'];
      }
      await wait(E, 0.1);
      // (he at the painted boy's size: his height, crown to feet, rows 644..798)
      refit = fitHero(run, [438, 644, 503, 798], 'h');
      snap();
      await V.down();
    },
    beforeOut: async () => {
      // (paper again; under it the pieces and the feast's frame come back, snapped, before the plate goes)
      await V.up();
      refit();
      pieces(true);
      frameFeast();
      snap();
    },
  });
  if (!pl) {
    await wait(E, 3.6);
    H.catchActs(false);
    H.still(false);
    return;
  }
  debug.plate = pl.state;
  debug.plateMode = pl.mode;
  run.onEnd(() => pl.state.phase !== 'gone' && pl.dispose());
  if (phone) bandOnly(run, pl);
  await V.up();
  await pl.play();
  pl.dispose();
  await V.down();
  H.catchActs(false);
  H.still(false);
}

export async function feast(E, o = {}) {
  const run = await begin(E, 'feast', o);
  try {
    const lines = o.lines !== false;
    memo.drained = 0;
    debug.drained = 0;
    debug.dish = 0;
    debug.tastes = [];
    debug.offering = null;
    debug.phase = 'laid';
    const L = look(run, heavy(0));
    const P = run.spots;
    const F = TARGET.feast;
    const T = P.target ? targetTable(run) : setTable(run);
    const G = P.target ? targetLight(run) : { to: () => {} };
    G.to(0.3);
    G.stones?.(1);
    kinsmanBeside(run);
    // (the target: the servants with trays, one of them across the table offering each dish; else the one servant)
    const S = P.target ? await servantsFor(run) : { all: [], offerer: null };
    const servs = S.all;
    const king = P.target ? await kingFor(run) : null;
    // (repair pass: he read as a pale grey ghost: the place's air mixes 0.13 of the bright cloud round him into a far
    // figure; his own paper taken near-black first, so he lands near the target's 0.13)
    if (king?.root) inkDark(run, king.root, 0.3);
    const serv = !P.target && P.from === 'near' ? await servantFor(run) : null;
    const back = backlitRide(run);
    const phone = run.phone();
    // the frame. Wide: the whole painting, the target's view. A phone: the smallest band that holds the table, the
    // servants and him (x 210..860 of the painting: 0.45 of its width), leaning on their middle, held on the king
    const held = [];
    if (typeof E.shotCam?.hold === 'function') {
      // (never the place's old king mark, x -2.22 over the left stone: the king himself, else his seat at x 0)
      if (king?.root) held.push(king.root);
      else held.push({ ...KING_AT, h: 1.45 });
      if (P.from === 'near' && P.seat && !phone) {
        const tb = P.table;
        held.push({ x: tb.c.x - tb.len / 2 - 0.3, y: P.floor, z: tb.c.z + tb.depth / 2 + F.nearZ * 0.5, h: 1.2 });
        held.push({ x: tb.c.x + tb.len / 2 + 0.2, y: P.floor, z: tb.c.z + tb.depth / 2 + F.nearZ * 0.5, h: 1.2 });
      }
      if (servs.length && !phone) held.push(servs[servs.length - 1].root);
      if (held.length) run.onEnd(() => E.shotCam.hold(null));
    }
    if (P.target && phone && typeof E.shotCam?.band === 'function') run.onEnd(() => E.shotCam.band(null));
    // (as a function: the plate's way back sets it again under the paper)
    const frameFeast = () => {
      if (held.length) E.shotCam.hold(held);
      if (P.target && phone && typeof E.shotCam?.band === 'function') E.shotCam.band(F.band);
      if (P.target) E.shotCam?.lean?.(phone ? F.bandAt : F.whole, 1, phone ? undefined : 1);
    };
    frameFeast();
    run.onEnd(() => E.shotCam?.lean?.(null));
    // the way in, eased over 1.5 s: the table and the servants come in together (no hard cut)
    T.show(0);
    if (!P.target) run.lean(T.c.clone().setY(0.6), 0.55, 0.7);
    await tween(run, 0, 1, 1.5, (k) => {
      T.show(k);
      for (const sv of servs) figOp(run, sv.root, k);
    });
    if (lines) say(E, OWN.feastHow, 4);
    serv?.to(P.table.c.x - P.table.len / 2 - 0.4);
    // J 32 is on the screen while he tastes: it comes as he reaches the first dish
    let guiled = !lines;
    run.every(() => {
      if (guiled || !T.dishes[0]) return;
      const d0 = T.dishes[0].p;
      if (Math.hypot(E.hero.pos.x - d0.x, E.hero.pos.z - d0.z) < 2.0) {
        guiled = true;
        say(E, LINES.guile, 16, { hasten: true });
      }
    });
    const notes = [523.25, 466.16, 415.3, 369.99, 329.63];
    const eyeX = run.sh.eye[0];
    const nearZ = P.table.c.z + P.table.depth / 2 + F.nearZ; // (his side of the table, just clear of the walk's cut)
    for (const d of T.dishes) {
      debug.phase = 'dish';
      debug.dish = d.i;
      // where he stands to taste it: a step left of it on his side of the table, so he hides only the dishes he has
      // tasted; the fifth from the target boy's place at the table's right end (the key beat holds him there)
      let stand;
      if (P.target) {
        // (the fifth: the target boy's feet, x 476 px, at the near floor's row: beside the table's end, not before it)
        stand = d.i < 4 ? new THREE.Vector3(d.p.x + F.standX, P.floor, nearZ) : new THREE.Vector3(P.table.c.x + P.table.len / 2 + P.table.cut + 0.2, P.floor, nearZ - 0.15);
      } else stand = P.seat ? new THREE.Vector3(d.p.x + 0.5 * (Math.sign(d.p.x - eyeX) || -1), P.floor, P.seat.z) : null;
      // the servant across the table holds his tray toward him at this dish
      if (S.offerer) {
        S.offerer.face?.('hero');
        S.offerer.walkTo?.({ x: d.p.x + 0.12, z: S.farZ }, { speed: 0.9 });
        debug.offering = d.i;
      }
      const thing = { p: d.p.clone().setY(d.p.y + P.dishW * 0.25), w: P.dishW, h: P.dishW * 0.6 };
      // (the fifth's point is his place itself, a short reach: he tastes it from the table's end, where the key beat holds him)
      const ap = P.target ? stand.clone().addScaledVector(d.p.clone().sub(stand).setY(0).normalize(), d.i < 4 ? F.reach : 0.05).setY(d.p.y) : d.p;
      await offer(run, ap, 'taste', { radius: P.target ? (d.i < 4 ? F.radius : 0.32) : 1.25, thing, stand, tag: { dish: d.i } });
      {
        const q = S.offerer?.root?.position;
        debug.tastes.push({ d: +Math.hypot(E.hero.pos.x - d.p.x, E.hero.pos.z - d.p.z).toFixed(2), x: +E.hero.pos.x.toFixed(2), z: +E.hero.pos.z.toFixed(2), sv: q ? +Math.hypot(q.x - d.p.x, q.z - d.p.z).toFixed(2) : null });
      }
      // he tastes: the dish's food goes from its plate; its thing rises from over his head into the list
      run.H.still(true);
      d.hot = 0;
      if (T.eat) tween(run, 0, 1, 1.0, (v) => T.eat(d.i, v));
      else if (d.m) d.m.userData.sat.value = 0.25;
      run.S.bell(notes[d.i], 0.05);
      const what = TAKES[d.i];
      rise(run, d.p.clone(), d.i, what);
      const k = (d.i + 1) / 5;
      memo.drained = k;
      debug.drained = k;
      // (the court keeps its own colours at the feast: the target's frame; the service's days take them)
      L.to(P.target ? warm(k) : heavy(k), 1.5);
      G.to(0.3 + 0.7 * k); // (the light behind the throne rises over the feast, whole at the fifth)
      if (what === 'colour') tween(run, 0, 1, 2.5, (v) => clothes(E, v));
      back.set(d.i === 4 ? 1 : 0.4 + 0.15 * d.i); // (darker against the rising light, whole at the fifth, as the target's boy)
      await wait(E, 1.3 + d.i * 0.15);
      run.H.still(false);
    }
    if (P.target) {
      // the servant goes back up to his place in the line, then the frame holds on the feast as the target has it,
      // 3 s and more (wide: the whole painting; a phone: the band on the table, the servants, him and the king)
      E.ui.hasten?.();
      if (S.offerer && S.home) {
        debug.phase = 'gather';
        debug.offering = null;
        S.offerer.face?.(null);
        debug.anim++;
        const tall0 = 1.6;
        const from = S.offerer.root.position.clone();
        const dist = Math.hypot(S.home.x - from.x, S.home.z - from.z);
        const sc0 = S.offerer.root.scale.clone();
        // (he walks at 2 m/s; his card eased from the table's size to the line's, so he stands at the target's height)
        const go = S.offerer.walkTo?.({ x: S.home.x, z: S.home.z }, { speed: 2.0 });
        const stopSc = every(E, () => {
          const q = S.offerer.root.position;
          const f = 1 - Math.min(1, Math.hypot(S.home.x - q.x, S.home.z - q.z) / Math.max(0.01, dist));
          S.offerer.root.scale.copy(sc0).multiplyScalar(lerp(1, S.home.tall / tall0, f));
        });
        run.stops.push(stopSc);
        await Promise.race([go, wait(E, 5)]);
        stopSc();
        S.offerer.face?.({ x: S.home.x, z: S.home.z - 6 });
        debug.anim--;
      }
      debug.phase = 'target';
      await feastPlate(run, { servs, king, back, phone, frameFeast });
      // (after the dip the court as it was before it (quick-plates-1: "after differs from before"): the way out waits)
      await wait(E, 1.2);
    }
    // the way out, eased over 1.5 s, no dark between (round 2: a black frame read as a cut): the servants and the
    // throne's light go, and the service's first day goes on from this light where he stands
    debug.phase = 'cleared';
    back.set(0);
    G.to(0);
    if (!P.target) await tween(run, 1, 0, 1.4, T.show);
    else await tween(run, 1, 0, 1.5, (k) => servs.forEach((sv) => figOp(run, sv.root, k)));
    debug.phase = 'done';
    return {};
  } finally {
    run.end();
  }
}

/* ═════════ the service ═════════ */
/** Each day's light (round 4): the first warm, the second greyer, the third dim, as he forgets. */
const DAYLIGHT = [
  { sat: 0.42, tone: [1.0, 0.86, 0.66], haze: 0.24, slow: 0.68 },
  { sat: 0.14, tone: [0.74, 0.73, 0.71], haze: 0.22, slow: 0.5 },
  { sat: 0.05, tone: [0.5, 0.5, 0.53], haze: 0.14, slow: 0.36 },
];

/**
 * The sleep (J 34, 35), as little as can be (the targets, 12-10: no blur, no iris): the court goes to night (its night
 * painting), and he lies asleep where the waking will find him; then the picture goes dark (the next scene).
 */
/**
 * A plain dimmer (round 2): the picture's exposure eased to `to` over `sec`, given back at the run's end. The wash's
 * fade (u.fade) floods the sheet with ink blots, which the judges read as hard dark smoke; a dip uses this instead.
 */
function dim(run, to, sec = 1.5) {
  const u = run.E.picture?.u?.exposure;
  if (!u) return Promise.resolve();
  if (run.exp0 == null) {
    run.exp0 = u.value;
    run.onEnd(() => (u.value = run.exp0));
  }
  const from = u.value;
  let k = 0;
  return new Promise((res) => {
    const stop = every(run.E, (dt) => {
      k = Math.min(1, k + dt / Math.max(0.01, sec));
      u.value = from + (to - from) * k * k * (3 - 2 * k);
      debug.exposure = +u.value.toFixed(2);
      if (k >= 1) stop(), res();
    });
  });
}

async function fallAsleep(run, lines) {
  const { E } = run;
  debug.phase = 'lids';
  // (round 2: no black frame. The picture dims to a fifth over 1.5 s, he lies down in it, and the night comes in
  // over the court as it opens again, both over 1.5 s)
  if (run.phone() && run.banded) E.shotCam?.band?.(null); // (the service's band lets go as the lids close, eased by the camera)
  await dim(run, 0.45, 1.5); // (never darker than the night's own dark)
  nightFall(run, 1.5);
  const lie = lieDown(run);
  run.onEnd(() => debug.lying && lie.up());
  debug.lids = 0;
  await dim(run, 1, 1.5);
  debug.phase = 'sleep';
  if (lines) say(E, LINES.sleep, 6);
  run.S.breath('in', 2, 0.8);
  await wait(E, 2.2);
  run.S.breath('out', 2.2, 0.8);
  await wait(E, 1.6);
  // (dark by the dimmer first, so the wash's ink blots close over black, unseen; the picture is left shut by the
  // fade, as the waking expects, and the exposure given back under it)
  await dim(run, 0.03, 0.9); // (short: the sleep's dark stays under 5.5 s)
  await fade(E, 0, 0.3);
  E.picture.u.exposure && (E.picture.u.exposure.value = run.exp0 ?? 1);
  lie.up();
  E.picture.u.fade.value = 0; // (shut: the picture stays dark into the next scene)
}

/**
 * Where a dish is carried to: the floor at the foot of the steps below the king's throne (feast-r1-asks 5: 'carry'
 * pointed at a jar far from him), on the walk.
 */
function stepsSpot(run) {
  const E = run.E;
  const P = run.spots;
  const ks = kingSeat(run); // (below the king himself, between the stones: x 0, not the place's old mark)
  let x = ks.x, z = ks.z + 4.1; // (the steps rise to the dais over the last ~3.5 m before the throne)
  const at = E.chapter.nav?.nearest?.(x, z, 0);
  if (at && Math.abs(at.y) < 0.2) (x = at.x ?? x), (z = at.z ?? z);
  return new THREE.Vector3(x, P.floor, z);
}

export async function service(E, o = {}) {
  const run = await begin(E, 'service', o);
  try {
    const lines = o.lines !== false;
    debug.day = 0;
    debug.phase = 'day';
    debug.carries = [];
    const k0 = Math.max(memo.drained, 1); // (called alone, it is still after the feast)
    const P0 = run.spots;
    const L = look(run, P0.target ? warm(1) : heavy(k0)); // (where the feast left the court's light: no jump)
    const P = run.spots;
    // the feast's table, its plates eaten (the target's table: the place's walk is cut round it)
    const T = P.target ? targetTable(run, { eaten: 1 }) : setTable(run, { dishes: false });
    T.show(1);
    const G = P.target ? targetLight(run, { stones: 1 }) : null; // (the black stones as the feast left them)
    if (P.target) inkDark(run, (await kingFor(run))?.root, 0.3); // (the shadow king, near-black as at the feast)
    // a phone keeps the feast's band through the service (it lets go as the lids close): no pop to the tall slice
    if (P.target && run.phone() && typeof E.shotCam?.band === 'function') {
      E.shotCam.band(TARGET.feast.band);
      E.shotCam.lean?.([620, 650], 0.6);
      run.banded = true;
      run.onEnd(() => (E.shotCam.band(null), E.shotCam.lean?.(null)));
    }
    if ((E.hero.__courtColour ?? 0) < 1) clothes(E, 1);
    const { ink } = run;
    const R = run.right;
    const F = TARGET.feast;
    // the dish he carries: a plate of the feast's, in ink and wash (t_plates), the size it is on the table; no tray
    // under it (feast-r1-asks 2: a pale slab under the carried dish)
    const PW = P.target ? pxMetres(run, 40, F.tableD) : 0.36;
    const plateTex = ink.T.t_plates ?? ink.T.dishes;
    const plate = (i) => ink.stand(ink.mat(plateTex, { own: false, part: [i / 5, 0, (i + 1) / 5, 1] }), new THREE.Vector3(), PW, PW * (17 / 40), 0, 3);
    const to = stepsSpot(run);
    debug.steps = { x: +to.x.toFixed(2), z: +to.z.toFixed(2) };
    let carried = null;
    const eye = new THREE.Vector3(...run.sh.eye);
    run.every(() => {
      if (!carried) return;
      const h = E.hero.pos;
      const toEye = new THREE.Vector3().subVectors(eye, h).setY(0).normalize();
      // (held out at his right side at his hands' height, a little toward the eye: seen beside him as he walks)
      carried.position.set(h.x, h.y + (E.hero.height ?? 1.34) * 0.56, h.z).addScaledVector(toEye, 0.12).addScaledVector(R, 0.24);
      carried.quaternion.copy(run.sh.cam.quaternion);
      run.focus[3] = carried.position.clone().setY(h.y + 1.2);
    });
    // where he begins each day: at the table's right end, where the feast left him
    // (a step clear of the table's end, so the way up the hall does not run along its cut)
    const start = P.target ? new THREE.Vector3(P.table.c.x + P.table.len / 2 + P.table.cut + 0.6, P.floor, P.table.c.z + P.table.depth / 2 + F.nearZ - 0.2) : null;
    const begin1 = (n) => {
      if (start && E.chapter.nav) E.hero.place(E.chapter.nav, start.x, start.z, Math.PI, P.floor);
      carried = plate([4, 2, 0][n]);
    };
    if ((E.picture.u.fade.value ?? 1) < 0.01) begin1(0);
    else {
      // (straight on from the feast, where he stands: the dish comes into his hands over a second)
      carried = plate(4);
      tween(run, 0, 1, 1.0, (v) => carried && (carried.material.userData.op.value = v));
    }
    if ((E.picture.u.fade.value ?? 1) < 0.99) await fade(E, 1, 1.5);
    // each day: its line, then the dish carried up the hall to the steps below the king's throne and set down there,
    // where the days' dishes stand in a row; each day dimmer and his step slower
    // (round 2: the days go grey one step at a time from the feast's own light, each change over 1.5 s; no warm
    // orange day between gold and grey)
    const LIGHT = [
      { sat: 0.72, tone: [1.0, 0.92, 0.8], haze: 0.05, slow: 0.85 },
      { sat: 0.45, tone: [0.84, 0.82, 0.79], haze: 0.1, slow: 0.74 },
      { sat: 0.22, tone: [0.68, 0.67, 0.66], haze: 0.14, slow: 0.64 },
    ];
    if (lines) say(E, LINES.servant, 7);
    for (let n = 0; n < 3; n++) {
      debug.day = n + 1;
      debug.phase = 'day';
      debug.task = 'carry';
      if (n > 0) {
        // between days: a short dip to dark; he is back at the table with the next dish
        debug.phase = 'night';
        L.to(LIGHT[n], 2.4);
        await dim(run, 0.5, 1.2); // (dimmed, never darker than the night's own dark; the dimmer, not the wash's ink-blot fade)
        begin1(n);
        await wait(E, 0.3);
        await dim(run, 1, 1.2);
        debug.phase = 'day';
      } else L.to(LIGHT[0], 1.5);
      say(E, OWN.serviceDay(n), 2.6);
      await wait(E, 0.6);
      const at = to.clone().addScaledVector(R, (n - 1) * 0.38);
      await offer(run, at, 'carry', { radius: 1.3, thing: { p: at.clone().setY(at.y + 0.1), w: 0.5, h: 0.22 }, stand: at.clone().setZ(at.z + 0.7), big: true });
      debug.carries.push({ x: +E.hero.pos.x.toFixed(2), z: +E.hero.pos.z.toFixed(2) });
      // set down on the floor at the steps' foot: it stays, the days' dishes in a row
      const c = carried;
      carried = null;
      run.focus[3] = null;
      c.position.copy(at).setY(at.y + 0.01);
      run.S.bell(330, 0.035);
      await wait(E, 0.6);
    }
    // the sleep
    debug.phase = 'forgat';
    debug.task = '';
    if (lines) say(E, LINES.forgat, 6.5, { hasten: true });
    run.H.still(true);
    // (toward the night painting's warm dark, not a blue grey: the night that follows is warm)
    L.to({ ...LIGHT[2], tone: [0.52, 0.46, 0.39], sat: 0.3, slow: 0 }, 2);
    await wait(E, 1.4);
    await fallAsleep(run, lines);
    debug.phase = 'done';
    return {};
  } finally {
    run.end();
  }
}

/* ═════════ the undoing ═════════ */
/** The night (the stand-in stage, which has no night painting): its light drained and cooled. */
const NIGHT = { tint: [0.42, 0.44, 0.5], sat: 0.14 };

/**
 * The night over the court: the place's own night painting (court.json tones.night: court_night.jpg, through the
 * engine's hour, E.tone), reached over `sec`; on a stage with none, the day drained and cooled. Gives back day(sec).
 */
function nightFall(run, sec = 0) {
  const E = run.E;
  if (typeof E.tone === 'function' && E.tone('night', sec)) {
    debug.night = 1;
    return { day: (s = 2.6) => (E.tone(null, s), (debug.night = 0)) };
  }
  const step = (k) => ({ sat: lerp(NIGHT.sat, 1, k), tone: NIGHT.tint.map((c) => lerp(c, 1, k)), haze: 0, slow: 1 });
  const L = look(run, step(1));
  L.to(step(0), Math.max(0.01, sec));
  debug.night = 1;
  return { day: (s = 2.6) => (L.to(step(1), s), (debug.night = 0)) };
}

/**
 * He lies asleep where the target's boy lies (TARGET.wake.lie), at the silk's top edge, his head toward the low table.
 * Round 2 of the waking (the judges: a near-black smudge, a grey tangle): a clear asleep pose, measured, not guessed:
 * his Wake clip's first frame if it is him lying on the floor (so the waking is that clip played on), else his Sleep
 * clip; turned the way (of 16) that lays him longest across the frame with his head to the right; brought toward the
 * target boy's length (at most 1.3 times his size); his head over the target's. Gives back stir(i) (a small stir as
 * each line is read), wakeUp() (the Wake clip played through: he lifts his head and sits up), rise() (his Rise clip,
 * then his own moving again) and up() (let go at once).
 */
function lieDown(run) {
  const E = run.E;
  const h = E.hero;
  const Wk = TARGET.wake;
  const p = pxWorld(run, ...Wk.lie);
  const f0 = h.facing;
  const s0 = h.root ? h.root.scale.clone() : null;
  const put = (x, z, f) => {
    if (E.chapter.nav) h.place(E.chapter.nav, x, z, f, p.y);
    else (h.pos.set(x, p.y, z), (h.facing = f), h.root && (h.root.rotation.y = f));
    if (h.root) h.root.rotation.y = f;
  };
  put(p.x, p.z, Wk.facing);
  let clip = h.has?.('Wake') ? 'Wake' : 'Sleep';
  h.play?.(clip, { fade: 0.01 });
  let act = clip === 'Wake' ? h.posing?.action : null;
  if (act) (act.paused = true), (act.time = 0);
  debug.lying = { x: +p.x.toFixed(2), z: +p.z.toFixed(2), clip };
  let done = false;
  const up = () => {
    if (done) return;
    done = true;
    if (act) act.paused = false;
    h.unpose?.(0.3);
    h.facing = f0;
    if (s0) h.root.scale.copy(s0);
    if (h.root) h.root.rotation.z = 0;
    debug.lying = null;
  };
  const settle = async () => {
    await wait(E, 0.6);
    const model = h.model ?? h.root;
    if (!model || !E.shotCam?.toPixel) return;
    let head = null;
    const feet = [];
    model.traverse((o) => {
      if (!o.isBone) return;
      if (!head && /head$/i.test(o.name)) head = o;
      if (/(foot|toebase)$/i.test(o.name)) feet.push(o);
    });
    if (!head || !feet.length) return;
    const V = new THREE.Vector3();
    const at = (o) => (o.getWorldPosition(V), E.shotCam.toPixel(V.x, V.y, V.z));
    const measure = () => {
      h.root.updateMatrixWorld(true);
      const hp = at(head);
      const fp = feet.map(at);
      const fx = fp.reduce((s, q) => s + q[0], 0) / fp.length;
      const floor = E.shotCam.toPixel(h.pos.x, h.pos.y, h.pos.z);
      return { hp, fx, floorY: floor[1] };
    };
    const standPx = ((h.height ?? 1.5) * run.sh.size[0]) / 2 / Math.tan((run.sh.fovH * Math.PI) / 360) / Math.max(1, ahead(run, p));
    const pick = () => {
      let best = null;
      for (let i = 0; i < 16; i++) {
        const f = (i / 16) * Math.PI * 2;
        put(p.x, p.z, f);
        const m = measure();
        const reach = (m.hp[0] - m.fx) / standPx;
        if (!best || reach > best.reach) best = { f, reach, lift: (m.floorY - m.hp[1]) / standPx };
      }
      return best;
    };
    if (act) {
      act.time = 0;
      act.getMixer?.().update(0);
    }
    let best = pick();
    const wake0 = { lift: +best.lift.toFixed(2), reach: +best.reach.toFixed(2) };
    if (act && (best.lift > 0.3 || best.reach < 0.25) && h.has?.('Sleep')) {
      // (his Wake clip does not begin lying down: his Sleep clip, and the Wake clip played from it when he wakes)
      clip = 'Sleep';
      h.play('Sleep', { fade: 0.01 });
      act = null;
      await wait(E, 0.5);
      best = pick();
    }
    put(p.x, p.z, best.f);
    // (toward the target boy's length, never smaller than he is and at most 1.3 times)
    const k = Math.min(1.3, Math.max(1, Wk.long / Math.max(1, best.reach * standPx)));
    if (s0) h.root.scale.copy(s0).multiplyScalar(k);
    const m0 = measure();
    const dx = Wk.head[0] - m0.hp[0];
    const shift = run.right.clone().setY(0).normalize().multiplyScalar(pxMetres(run, dx, ahead(run, p)));
    put(p.x + shift.x, p.z + shift.z, best.f);
    const m = measure();
    debug.lying = { clip, wake0, x: +h.pos.x.toFixed(2), z: +h.pos.z.toFixed(2), facing: +best.f.toFixed(2), scale: +k.toFixed(2), lift: +best.lift.toFixed(2), reach: +best.reach.toFixed(2), head: m.hp.slice(0, 2).map(Math.round), feetX: Math.round(m.fx), standPx: Math.round(standPx) };
  };
  /** a small stir as a line is read: a little way into his Wake clip and back (or a breath of a roll on his side) */
  const stir = () =>
    new Promise((res) => {
      let t = 0;
      const dur = act ? act.getClip().duration : 1;
      const stop = every(E, (dt) => {
        t = Math.min(1, t + dt / 1.4);
        const k = Math.sin(t * Math.PI);
        if (act) act.time = dur * 0.07 * k;
        else if (h.root) h.root.rotation.z = 0.06 * k;
        if (t >= 1) (stop(), res());
      });
    });
  /** the Wake clip played through from his sleep: he lifts his head and sits up. Resolves when it is done */
  const wakeUp = async () => {
    if (!h.has?.('Wake')) return;
    if (act) {
      act.paused = false;
      act.timeScale = 1;
      const left = Math.max(0, act.getClip().duration - act.time);
      await wait(E, left + 0.1);
    } else {
      clip = 'Wake';
      await h.play('Wake', { fade: 0.4 });
      act = h.posing?.action ?? null;
    }
  };
  /** his Rise clip, if he has one, then his own moving again */
  const rise = async () => {
    if (h.has?.('Rise')) {
      act = null;
      await h.play('Rise', { fade: 0.35 });
    }
    up();
  };
  /** his Sleep clip, looped (lying on his side, curled, breathing; Wake begins from it): the plate's held pose */
  const sleep = () => {
    if (!h.has?.('Sleep')) return;
    act = null;
    clip = 'Sleep';
    h.play('Sleep', { fade: 0.01 });
  };
  return { d: ahead(run, p), p, up, settle, stir, wakeUp, rise, sleep };
}

/**
 * The waking's things as the target has them: the low table and the lantern (t_table) with the kinsman asleep at it;
 * the letter unrolled on the floor beside him (t_scroll), unrolling from its seal's end; and its writing lifting off
 * as small lights (fleck2..5: short gold marks of G1, each one whole, only moved), a few at a time from its rows,
 * up and to the right, as the target has them.
 */
async function wakeThings(run, dHero) {
  const { ink, E } = run;
  const Wk = TARGET.wake;
  // the kinsman asleep at the low table: the cast's own asleep card (kinsman look a, 'asleep': the youth, his head on
  // his folded arms at the table's end), at the target's place and height. The chapter's standing kinsman and its king
  // step out of the frame for the waking (the target shows neither) and are given back after it.
  const kg = pxWorld(run, Wk.sleeper[0], Wk.sleeper[1]);
  const dK = ahead(run, kg);
  const cast0 = run.o.cast ?? E.cast ?? E.chapter?.cast;
  for (const id of ['kinsman', 'king']) {
    const f = cast0?.get?.(id);
    const root = f?.root ?? (id === 'kinsman' ? person(E, 'person_kinsman') : null);
    if (root && root.visible) {
      root.visible = false;
      run.onEnd(() => (root.visible = true));
    }
  }
  let k = null;
  // (his paper lit by the lamp in place of the night's tone, which left him a black shape; back to the hour's tone as
  // the day comes)
  const kinLamp = uniform(new THREE.Color(...Wk.warm));
  const kinK = uniform(1);
  const kinMats = [];
  try {
    const cast = await ownCast(run);
    k = await cast.add({ id: 'kinsman_asleep', who: 'kinsman', variant: 'a', body: 'a_low', pose: 'asleep', at: { x: kg.x, z: kg.z, facing: 0 }, face: null });
    // (its card's own height as drawn, measured, brought to the target's)
    const r = k.root;
    r.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(r);
    const hNow = box.isEmpty() ? r.userData.tall : box.max.y - box.min.y;
    if (hNow > 0.05) r.scale.multiplyScalar(pxMetres(run, k.folk ? Wk.kneels : Wk.sleeper[2], dK) / hNow);
    // (lit by the lamp as the target's youth is: the card's hour tone times a warm light, so his shirt, arms and head
    // read; its ink stays ink)
    // (12-22: with a real body, folk.js, he is on his knees at the low table as the painting has him, and the letter
    // before him lights the side of him that is turned to it; its light goes with the night)
    if (k.folk) {
      const letter = { x: kg.x - 0.7, z: kg.z + 1.5, y: 1.1, reach: 2.4, tone: Wk.warmth, lit: 1 };
      E.look?.lamps?.([letter]);
      run.every(() => void (letter.lit = kinK.value));
      run.onEnd(() => E.look?.lamps?.(null));
    } else r.traverse((o) => {
      if (!o.isMesh || !o.material?.map) return;
      const m = o.material;
      // (quick-plates-1, the judge: "a hard-edged model with white highlights": no sharpening of his card (it read
      // -0.5 of a level finer), and the lamp on him lower (TARGET.wake.warm), so his shirt is no white patch)
      m.colorNode = texture(m.map).mul(vec4(mix(uniform(m.color), kinLamp, kinK), 1));
      m.needsUpdate = true;
      kinMats.push(m);
    });
  } catch (e) {
    console.warn('court: no kinsman could sleep', e);
  }
  const tableM = ink.mat(ink.T.t_table, { own: false });
  ink.card(tableM, Wk.table, dK + 0.25, 0);
  const lanternM = ink.mat(ink.T.t_lantern, { own: false });
  ink.card(lanternM, Wk.lantern, ahead(run, pxWorld(run, (Wk.lantern[0] + Wk.lantern[2]) / 2, Wk.lantern[3] - 4)), 1);
  // the silk: before him on the floor (he lies at its top edge), unrolled from its left end, the seal's
  const dS = Wk.scrollD;
  const scrollM = ink.mat(ink.T.t_silk ?? ink.T.t_scroll, { own: false, tint: [1.04, 1.03, 1.0] });
  scrollM.userData.rev.value = 0;
  const scroll = ink.card(scrollM, Wk.scroll, dS, 2);
  const [x0, y0, x1, y1] = Wk.scroll;
  const centre = pxWorld(run, (x0 + x1) / 2, (y0 + y1) / 2, dS);
  const thing = { p: centre, w: pxMetres(run, x1 - x0, dS), h: pxMetres(run, y1 - y0, dS) };
  // the small lights: a pool of them, made once and sent again and again (nothing made per line). Round 2 of the
  // waking (the judges: "a thin scatter of dots"): a plume, as the target's fountain and M5c's fuller stream, many
  // short pale strokes rising from the silk's right end in a column that widens, leans a little right and thins away
  const texs = ['fleck2', 'fleck3', 'fleck4', 'fleck5'].map((n) => ink.T[n]).filter(Boolean);
  const N = 130;
  const lights = [];
  for (let i = 0; i < N && texs.length; i++) {
    const m = ink.mat(texs[i % texs.length], { own: false, op: 0, tint: [1.62, 1.58, 1.46] }); // (pale light)
    m.userData.sat.value = 0.22; // (pale, as the target's: the gold's own colour kept only as a warmth)
    const o = ink.stand(m, centre.clone(), 1, 1, 0.5, 4, 'over');
    lights.push({ m, o, t: 1, life: 1, from: [0, 0], by: [0, 0], len: 10, spin: 0, sx: 0 });
  }
  let rows = 0; // (how many rows have been read: the lights come from those)
  let stream = 0; // (how many leave a second, between the lines' own bursts)
  const send = (L) => {
    const far = Math.random() < 0.08; // (now and then one carried far, up and to the right, as the target's)
    L.from = [Wk.stream[0] + (Math.random() - 0.5) * 30, Wk.stream[1] + (Math.random() - 0.5) * 6];
    L.by = far ? [150 + Math.random() * 200, -(220 + Math.random() * 140)] : [10 + Math.random() * 16, -(100 + Math.random() * 110)];
    L.sx = (Math.random() - 0.5) * 2;
    L.t = 0;
    L.life = far ? 3.4 + Math.random() * 1.2 : 1.7 + Math.random() * 1.1;
    L.len = 13 + Math.random() * 13;
    L.spin = far ? -0.9 : (Math.random() - 0.5) * 0.5;
  };
  let acc = 0;
  run.every((dt) => {
    acc += dt * stream;
    for (const L of lights) {
      if (L.t >= 1) {
        if (acc >= 1) (acc -= 1), send(L);
        else {
          L.m.userData.op.value = 0;
          continue;
        }
      }
      L.t = Math.min(1, L.t + dt / L.life);
      const e = 1 - (1 - L.t) * (1 - L.t);
      // (the column widens as it rises: 28 px each side at its top)
      const x = L.from[0] + L.by[0] * e + L.sx * 28 * e + Math.sin(L.t * 6 + L.spin * 9) * 4;
      const y = L.from[1] + L.by[1] * e;
      L.o.position.copy(pxWorld(run, x, y, dS - 0.3));
      const s = pxMetres(run, L.len * (1 - 0.5 * L.t), dS - 0.3);
      L.o.scale.set(s, s * 0.3, 1);
      L.o.quaternion.copy(run.sh.cam.quaternion);
      L.o.rotateZ(1.4 + L.spin + L.sx * 0.25); // (near upright, as they rise)
      L.m.userData.op.value = Math.min(1, Math.min(1, L.t * 10) * Math.pow(1 - L.t, 1.3) * 2.1);
    }
    debug.lights = lights.filter((L) => L.t < 1).length;
  });
  debug.scroll = { x: +centre.x.toFixed(3), y: +centre.y.toFixed(3), z: +centre.z.toFixed(3), w: +thing.w.toFixed(3), h: +thing.h.toFixed(3), px: Wk.scroll };
  return {
    scroll,
    thing,
    kinsman: k,
    // (quick-plates-2: the left-to-right reveal read as "a hard straight vertical wipe edge"; the silk now comes up
    // whole out of the dark, soft, over the same 1.4 s)
    unroll: (v) => void ((scrollM.userData.rev.value = 1.2), (scrollM.userData.op.value = v)),
    fadeAll: (v) => {
      scrollM.userData.op.value = v;
      tableM.userData.op.value = v;
      // (the kinsman's lamp light goes with the night)
      kinK.value = v;
    },
    /** row i's writing lifts off: a burst of lights from it, and a steady few from every row read so far */
    lift(i) {
      rows = Math.max(rows, i + 1);
      stream = 10 + i * 7.5; // (a second: 10 at the first line, 40 at the fifth)
      let n = 0;
      for (const L of lights) if (L.t >= 1 && n < 18) (send(L), n++);
    },
    stop: () => void (stream = 0),
  };
}

export async function undoing(E, o = {}) {
  const run = await begin(E, 'undoing', o);
  try {
    const lines = o.lines !== false;
    debug.line = 0;
    debug.phase = 'shut';
    debug.plate = null;
    debug.plateMode = null;
    debug.plateName = 'waking-plate';
    const { H } = run;
    // (quick-plates-2, look 2: the way in is ONE dip. In the story the court by night opens on the day's picture, and
    // the night came over it at once, a change between two views that do not match. Now the dip comes first and the
    // night, his sleep and the frame are set under it; it lifts on the night court. From the service's dark (try-court)
    // the picture is already shut: no dip, the lids open as before)
    const V0 = (E.picture?.u?.fade?.value ?? 0) > 0.5 ? paper(E) : null;
    if (V0) {
      debug.veil = V0.state;
      run.onEnd(() => V0.clear());
      await V0.up();
    }
    // the night court (court_night.jpg), and he asleep on the floor, the kinsman asleep at the low table
    const night = nightFall(run, 0);
    H.still(true);
    H.catchActs(true);
    clothes(E, Math.max(E.hero.__courtColour ?? 0, 1), 1);
    run.onEnd(() => clothes(E, E.hero.__courtColour ?? 0, 1));
    // (lit by the lamp's warm pool, as the target's boy is: never a dark smudge on the dark floor)
    heroGlow(E, TARGET.wake.glow);
    run.onEnd(() => heroGlow(E, [0, 0, 0]));
    // (look 2: warm on him from the scroll and the candles, through looks' E.look.tint when it is there:
    // proposals/waking-light.md; in as the letter unrolls, held through the plate, gone with the night)
    const warmth = warmRide(run, TARGET.wake.tint);
    const lie = lieDown(run);
    run.onEnd(() => debug.lying && lie.up());
    // (repair pass: a phone opens on the waking's own band from its first frame, set at once as he lies down; it had
    // shown the chapter's crop and eased in over the first second. The band and lean are asked again below, with the hold)
    // (the lead, 12-14 late: no band where the key things fit a tall slice: the waking is a tall slice on a phone, the
    // boy and the silk filling it; the service's band has let go as the lids closed, eased, so this lands in the dark)
    if (run.phone() && typeof E.shotCam?.snap === 'function') {
      E.shotCam.lean?.(TARGET.wake.bandAt, 1);
      const c = document.querySelector('canvas');
      E.shotCam.snap(E.hero, c && c.clientHeight ? c.clientWidth / c.clientHeight : innerWidth / innerHeight);
    }
    const W = await wakeThings(run, lie.d);
    await lie.settle();
    // the frame: wide, the target's whole view; a phone, the smallest band that holds him, the table, the silk and its
    // stream (the silk's left end x 382 to its right end and the sleeper's back, x 800: 0.3 of the width), leaning on
    // their middle, so the band shows the waking's things and not him alone
    const phone = run.phone();
    // (as a function: the plate's way back sets it again under the paper)
    const frameWake = () => {
    if (typeof E.shotCam?.hold === 'function') {
      const [x0] = TARGET.wake.scroll;
      const held = [E.hero.root ?? { x: lie.p.x, y: lie.p.y, z: lie.p.z, h: 0.6 }];
      // (a phone: the tall slice, the lead's rule (12-14 late). The camera bands by itself where the held things are
      // wider than a slice (its holdBand), so a phone holds him and the silk's middle only, x 592: the silk's ends
      // (382..800) are wider than a slice's ~377 px and run off its sides)
      if (phone) held.push({ ...pxWorld(run, 592, 790), h: 0.2 });
      else {
        held.push({ ...pxWorld(run, x0, 790), h: 0.2 }, { ...pxWorld(run, TARGET.wake.lantern[2], 767), h: 0.9 });
        if (W.kinsman?.root) held.push(W.kinsman.root);
      }
      E.shotCam.hold(held.map((v) => (v.isObject3D ? v : { x: v.x, y: v.y ?? 0, z: v.z, h: v.h ?? 1 })));
    }
    E.shotCam?.lean?.(phone ? TARGET.wake.bandAt : TARGET.wake.whole, 1, phone ? undefined : 1);
    };
    frameWake();
    if (typeof E.shotCam?.hold === 'function') run.onEnd(() => E.shotCam.hold(null));
    if (V0) {
      // (the frame set at once under the dip, then the dip lifts on the night court)
      const c = document.querySelector('canvas');
      if (typeof E.shotCam?.snap === 'function') E.shotCam.snap(E.hero, c && c.clientHeight ? c.clientWidth / c.clientHeight : innerWidth / innerHeight);
      await V0.down();
    }
    debug.lids = 0;
    await fade(E, 1, 0.8);
    // the letter comes: it unrolls on the floor beside him, from its seal
    debug.phase = 'letter';
    run.S.bell(523.25, 0.04);
    warmth.to(1, 1.4);
    await tween(run, 0, 1, 1.4, W.unroll);
    debug.lids = 1;
    say(E, OWN.undoingHow, 4);
    let reading = true; // (the word to read by, until the fifth line: not over the plate)
    run.every(() => reading && prompt(E, 'read'));
    // the word to read by, in the game's lettering, over the silk's middle (round 2: it sat small on a pillar's flame)
    let readMk = null;
    const readAt = () => {
      const w = E.shotCam?.win;
      const [px, py] = TARGET.wake.readAt;
      if (!w) return { x: innerWidth / 2, y: innerHeight * 0.8 };
      return { x: ((px - w.x) / w.w) * innerWidth, y: ((py - w.y) / w.h) * innerHeight };
    };
    const readWord = (on) => {
      if (on && !readMk) {
        const at = readAt();
        readMk = E.ui.mark(DO.read.t, { kind: 'task', key: true, inSec: 0.6, x: at.x, y: at.y });
        run.marks.add(readMk);
      } else if (!on && readMk) {
        const m = readMk;
        readMk = null;
        if (debug.sign?.word === DO.read.t) debug.sign = null;
        m.fade(0.3).then(() => run.marks.delete(m));
      }
    };
    run.every(() => {
      if (!readMk) return;
      const at = readAt();
      readMk.at(at.x, at.y);
      const th = W.thing;
      debug.sign = { word: DO.read.t, x: +th.p.x.toFixed(3), y: +th.p.y.toFixed(3), z: +th.p.z.toFixed(3), w: th.w, h: th.h };
    });
    let ready = E.state.t + 1.2;
    const notes = [392.0, 440.0, 493.88, 523.25, 587.33];
    for (let i = 0; i < 5; i++) {
      debug.phase = i ? 'reading' : 'shut';
      debug.line = i;
      // one press, once the last line has been on the screen long enough to read
      await until(E, () => {
        const soon = E.state.t < ready || (lines && i > 0 && E.ui.cardShowing === LINES[LETTER[i - 1]] && E.state.t < ready + 1.5);
        readWord(!soon);
        const n = H.acts();
        if (!n) return false;
        if (soon) {
          // (too soon: only the line being read is hastened: play's rule, a press hastens it)
          debug.wrong++;
          E.ui.hasten?.();
          return false;
        }
        return true;
      });
      readWord(false);
      if (lines) say(E, LINES[LETTER[i]], i < 4 ? 4.4 : 6.5, { hasten: true });
      run.S.sing(notes[i], 2.4, 0.12);
      const what = GIVES[i];
      o.give?.(what);
      // he stirs in his sleep (plate round: the rows' lights, W.lift(i), are no longer sent; the plate is the event)
      lie.stir();
      if (what === 'colour') tween(run, 0, 1, 2.5, (v) => clothes(E, 1 - v, 1));
      memo.drained = 1 - (i + 1) / 5;
      debug.drained = memo.drained;
      ready = E.state.t + 2.4;
    }
    readWord(false);
    reading = false;
    prompt(E, null);
    // the key beat (plate round, 12-14 night, the lead's rulings): the letter reaching him and waking him is the target
    // painting, through paper. A second after the fifth line (its card stays) play's paper comes over the picture
    // (veil.js, #pp-veil: the court's far view is not its painting, so no dissolve over the live frame); under it the
    // gallery's boy-less plate (plate.js 'backdrop': M5d-letter-wakes-1-plate, the target with the boy who lay asleep
    // on the floor, x 492..620, rows 671..769, erased; served as court/paint/wake-plate.jpg) is laid under the figures
    // and every code-drawn piece of the waking (the silk, the table, the lantern, the kinsman's card, the mist) is
    // hidden; he stays live, asleep in that box in his Sleep pose (curled on his side on the floor; the youth at the
    // table is the plate's own). The paper lifts; the plate holds 5 s
    // with one slow move (desk: a slight push in toward the boy and the letter; a phone (quick-plates-1): held still,
    // the live crop; was: the slice eases to the letter
    // over 1.5 s, holds, eases back by the hold's end; no slide, no snap), and through it he wakes (Wake, 2.9 s, from
    // 1 s in: the event), so a press ends it only once Wake has played. Then paper again; under it the pieces and the
    // frame come back (snapped), and the paper lifts on play.
    debug.phase = 'target';
    await wait(E, 1.0);
    W.stop();
    debug.anim++;
    const Wk = TARGET.wake;
    const clipSec = (n, d) => E.hero.own?.[n]?.duration ?? d;
    const wakeClip = 'Wake';
    const WAKE_AT = 1.0; // (s into the hold: asleep first, then the waking)
    const least = WAKE_AT + clipSec(wakeClip, 2.9) + 0.3;
    const holdSec = Math.max(5, least + 0.8);
    debug.least = +least.toFixed(2);
    const V = paper(E);
    debug.veil = V.state;
    run.onEnd(() => V.clear());
    let woke = null;
    let shown = []; // (the pieces hidden for the plate, to give back)
    const pieces = (on) => {
      if (!on) {
        shown = [...run.ink.made, W.kinsman?.root].filter((x) => x && x.visible);
        for (const x of shown) x.visible = false;
      } else for (const x of shown.splice(0)) x.visible = true;
      debug.piecesHidden = !on;
    };
    run.onEnd(() => pieces(true));
    const aspect = () => {
      const c = document.querySelector('canvas');
      return c && c.clientHeight ? c.clientWidth / c.clientHeight : innerWidth / innerHeight;
    };
    const snap = () => typeof E.shotCam?.snap === 'function' && E.shotCam.snap(E.hero, aspect());
    H.still(true); // (E.heldStill: held through the plate; run.end releases him)
    let refit = () => {};
    const pl = await platePainting(E, null, {
      img: 'src/scenes/court/paint/wake-target.jpg',
      plateImg: 'src/scenes/court/paint/wake-plate.jpg',
      mode: 'backdrop',
      name: 'waking-plate',
      scene: E.chapter.scene,
      desk: { push: 0.04, at: [575, 735] }, // (between the boy (head 595, 700) and the letter's middle)
      hold: holdSec,
      least,
      inSec: 0.02, // (under the paper: no dissolve)
      outSec: 0.02,
      backSec: 0.01,
      presses: () => H.acts(), // (the moment catches the presses: kit.js hands().catchActs)
      hidden: async () => {
        // (under the paper: the code-drawn pieces go, his sleeping pose, the frame settled; then the paper lifts)
        pieces(false);
        lie.sleep();
        debug.pose = 'Sleep';
        // (a phone: the crop the live view had as the dip came, held still through the hold (quick-plates-1: it moved
        // across the painting, frames 4, 5 and 6 each with other pillars), kept inside the painting's rows: the
        // waking's hold on the silk's middle, row 790, kept the live slice 15 rows past the foot, which a plate has
        // no rows for. The waking's frame is given back with frameWake() under the dip after)
        if (phone && E.shotCam?.win) freezeCrop(run);
        await wait(E, 0.1);
        // (he at the painted boy's size, quick-plates-1 ("hard to find at once on wide"): the boy lay at x 492..620,
        // rows 671..769; his length along the floor brought to it, his place to its middle)
        refit = fitHero(run, [492, 671, 620, 769], 'w');
        snap();
        await V.down();
      },
      beforeOut: async () => {
        // (paper again; under it the pieces and the waking's frame come back, snapped, before the plate goes)
        await V.up();
        refit();
        pieces(true);
        frameWake();
        // (quick-plates-2, look 2: the dip out lifts on the day, not on the same night picture ("drops to a blank and
        // returns to the same picture") with the day then dissolving over it ("a double exposure"): the day, the
        // letter and the lamp's light going, his glow and warmth off, all at once under the dark)
        night.day(0.01);
        heroGlow(E, [0, 0, 0]);
        W.fadeAll(0);
        warmth.to(0, 0.01);
        await wait(E, 0.05);
        snap();
      },
    });
    if (pl) {
      debug.plate = pl.state;
      debug.plateMode = pl.mode;
      run.onEnd(() => pl.state.phase !== 'gone' && pl.dispose());
      await V.up();
      // (the hold's own clock: asleep, then the waking from WAKE_AT; a phone's crop held still, quick-plates-1)
      run.every(() => {
        const st = pl.state;
        if (st.phase !== 'hold') return;
        if (!woke && st.held >= WAKE_AT) {
          debug.pose = wakeClip;
          woke = lie.wakeUp();
        }
      });
      await pl.play();
      pl.dispose();
      await V.down();
    } else woke = lie.wakeUp();
    // he is woken (the plate holds through his waking); the marks stop rising
    debug.phase = 'rise';
    await woke;
    if (!pl) {
      // (no plate: the day comes back over the court, a crossfade over 1.8 s, the letter and the lamp's light going)
      night.day(1.8);
      tween(run, 1, 0, 1.8, (v) => heroGlow(E, TARGET.wake.glow.map((c) => c * v)));
      tween(run, 1, 0, 1.8, W.fadeAll);
      warmth.to(0, 1.8);
    }
    // (with the plate the day came under its dip out (look 2), so the dip lifts on the day: he gets up in it)
    await lie.rise();
    debug.anim--;
    E.shotCam?.lean?.(null);
    if (E.shotCam?.hold) E.shotCam.hold(null);
    E.shotCam?.band?.(null);
    await wait(E, 1.0);
    debug.phase = 'done';
    return {};
  } finally {
    run.end();
  }
}

/** Opens the picture again after service() without the undoing (the chapter's choice). */
export async function openEyes(E, sec = 2) {
  memo.drained = 0;
  await fade(E, 1, sec);
}

export async function play(E, o = {}) {
  await feast(E, o);
  return service(E, o);
}
