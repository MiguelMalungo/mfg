/*
 * The three names (chapter 5, the bay): README.md in this folder says how a chapter calls it.
 *
 *   const { play } = await import('../scenes/bay.js');
 *   const { misses } = await play(E, { lines: true });
 *
 * Round 5 (briefs/bay-target.md): the key beat is the target picture, refs/moments/M2d-three-names-3.jpeg. Its head,
 * its eye, its mist stream and its gold wash are cut out of the target itself (bay/paint5.py) and laid over the game's
 * painting with soft masks; the paper and the mist banks stay our painting's.
 *
 * The serpent is the painting's own great ring of ink, cut out whole. Nothing of the target's head shows before the
 * third name (round 2). It breathes as round 4:
 *   drawing in, the ring swells about the pearl and darkens, and the mist stream is drawn back up into the mouth;
 *   breathing out, the ring sinks and the target's stream pours out of the mouth partway down toward him (only once
 *   he has spoken a name: before that nothing shows at the mouth, repair pass 12-14).
 * "Speak as it breathes out" stays until the first name lands; the word "speak" waits under the picture with its key;
 * three seals in old gold wait on a strip of paper. A name said in the out-breath: a sung note, a seal stamped, and
 * the target's gold wash rises from his mouth a third of the way into the mist; then the name's line. Out of time: it
 * stirs (the ring and its hanging head jolt), "it stirred, wait for the out-breath", and the next out-breath reaches
 * furthest. At the third: the ring's hanging tail goes and the target's head comes plainly down out of the arch to its
 * place over 2 s, the stream reaches him and the mist and the gold meet, the ring comes to rest; then its eye closes
 * from the target's half to a slit (lid5.png, the head's own ink). Never backlit (the lead, 12-14 night).
 * The key beat, once the eye has shut, is the target painting itself (plate round, 12-14 night, as the waking in
 * court.js): through play's paper (veil.js) the gallery's boy-less plate (bay/paint/names-plate.jpg, plate.js
 * 'backdrop') goes in under him, ours hidden, he live and standing where the painted boy stood; it holds 5 s (a press
 * after 1.5 s ends it); paper again, ours back, and play goes on (keyBeat()). Then the hush's line, and what is ours
 * fades (as round 4 ends). Cannot be failed.
 *
 * Everything goes through E.ink.under when the engine has it (under him), else into the chapter's scene, and all of it
 * is taken away at the end. His feet are held while it plays (the touch stick hidden, the whole screen a tap). On a
 * tall screen the frame is a band (E.shotCam.band(BAND)) leaning onto the head, the mist and him; on a wide one it
 * shows the painting's whole height (E.shotCam.lean to its middle, close 1), the target's whole view.
 *
 * The pieces: standin/ (tools/bay-ring.py) bay-under.jpg (+ -mask) the painting with the ring filled in, bay-ring.png
 * the ring; bay/ (paint4.py) pearl.png, headfill.png, bay4.json; bay/ (paint5.py) head5.png, tail5.png, eye5.png,
 * stream5.png, gold5.png, along5.png, seal5.png and bay5.json, their boxes.
 *
 * o.lines (default true): the poem's lines. o.state: an object this fills with its own debug state (tests).
 */
import * as THREE from 'three/webgpu';
import { texture, uniform, float, smoothstep, uv } from 'three/tsl';
import { every, hands, shotOf, paint, cutUV, inkMat, clamp, smooth, lerp, ease, wait } from './kit.js';
import { plate as platePainting } from './plate.js';
import { paper } from './veil.js';
import { makeSound, NAME_NOTES } from './sound.js';
import { LINES, OWN } from './lines.js';
import { arrived, soon } from '../ahead.js';

const DIR = 'src/scenes/standin/';
const DIR4 = 'src/scenes/bay/';
// the painting's pixels the pieces were cut at; their boxes are in standin/bay-ring.json, bay/bay4.json, bay/bay5.json
const W0 = 1456;
const H0 = 816;
let BOX = null;
let BOX4 = null;
let BOX5 = null;
const PEARL = [720, 524]; // (the place's `pearl` mark says it where there is one): the ring breathes about it
// the breathing by names said (0..2): seconds in, seconds out, how deep; asleep
const BREATH = [
  { in: 2.6, out: 3.8, amp: 1 },
  { in: 2.8, out: 4.0, amp: 0.92 },
  { in: 3.0, out: 4.2, amp: 0.85 },
];
const SLEEP = { in: 4.2, out: 6.5, amp: 0.3 };
const SWELL = 0.1; // the ring's scale from emptied to full (about the pearl)
// the head, at the third, comes down from its arch: from this far up (px), right (px) and small, over DOWN s
const RAISE = { dy: -78, dx: 16, s: 0.93 };
const EYE_CLOSE = 1.3; // then its eye closes from the target's half to a slit
const HX = 560; // the limb's top middle, painting px (the head is scaled about it and BOX5.anchor)
const LID = [0.33, 0.56]; // the lid's line (lid5.png, across the eye from its top): open to the target's half .. a slit
const POUR = 1.6; // seconds the out-breath's stream takes to pour to its reach
const REACH = [0.42, 0.54, 0.66]; // how far toward him it pours (share of its length) by names said
const GOLD_RISE = 1.6; // seconds a name's gold takes to rise its third
const DOWN = 2.0; // the head comes down, the mist and gold meet
const HOLD_KEY = 3.5; // (no plate: the frame held on the target picture as it is drawn)
// the key beat's plate (plate round, 12-14 night): the gallery's boy-less plate of the target, copied in by
// bay/plates.py (moved down bay5.json's 3 px, so it lies on the painting); he stays live where the painted boy stood
const PLATE = DIR4 + 'paint/names-plate.jpg';
const PLATE_TARGET = DIR4 + 'paint/names-target.jpg';
const PLATE_HOLD = 5; // seconds held (a press after PLATE_LEAST ends it sooner)
const PLATE_LEAST = 1.5;
const PUSH_AT = [430, 440]; // a desk's 4 % push in: toward the stream's middle, between his head and the serpent's
const GLANCE = { from: 400, to: 515, ease: 1.5 }; // a phone: the full-height slice from him (x) to the serpent's head
const BOY_FEET = [320, 619]; // where the painted boy stood (the plate's erased box, x 258..334, rows 541..620, moved down 3)
const HUSH = 6.5; // the hush's line on screen
const FADE = 1.4;
const NAMES_LINES = ['father', 'second', 'mother'];
// a tall screen: the band's share of the painting's width (the smallest that holds the head, the mist and him), and
// where it leans (the middle of those, painting px)
const BAND = 0.25;
const BAND_AT = [455, 430];
const SEAL_PX = 54; // a seal on the strip, CSS px
const KEY_GOLD = '#9a7a3a'; // the key's letters under "speak": old gold, not the seal red

const geo = () => new THREE.PlaneGeometry(1, 1);

export async function play(E, o = {}) {
  const ch = E.chapter;
  const sh = shotOf(E);
  if (!sh) throw new Error('bay: the chapter has no shot');
  const lines = o.lines !== false;
  const st = o.state || {};
  const S = makeSound(E);

  /* ───────── where things go on the painting ───────── */
  const px = (p) => {
    const q = sh.project(p);
    return [q.u * W0, q.v * H0, q.d];
  };
  const mark = (n) => {
    const m = ch.marks?.[n] ?? ch.info?.marks?.[n] ?? ch.own?.marks?.[n];
    return m && Number.isFinite(m.x) && Number.isFinite(m.z) ? new THREE.Vector3(m.x, m.y ?? 0, m.z) : null;
  };
  const pearlM = mark('pearl');
  const pearlPx = pearlM ? px(pearlM) : [...PEARL, Infinity];
  const heroD = sh.project(E.hero.pos.clone()).d;
  const backD = ch.backdrop ? sh.project(ch.backdrop.position.clone()).d : Infinity;
  // the pieces' plane: at the pearl (behind him), never behind a painting card
  const D = Math.min(backD * 0.9, Number.isFinite(pearlPx[2]) ? Math.max(pearlPx[2], heroD + 4) : Math.max(heroD * 2.5, 40));
  const mppAt = (d) => sh.toWorld(1, 0.5, d).distanceTo(sh.toWorld(0, 0.5, d)) / W0;
  const mpp = new Map();
  const qz = new THREE.Quaternion();
  const zAxis = new THREE.Vector3(0, 0, 1);
  /** Lays a unit card at painting px (x, y) (its middle), w x h px, turned `rot` (anticlockwise), d from the eye. */
  const place = (m, x, y, w, h, rot = 0, d = D) => {
    m.position.copy(sh.toWorld(x / W0, y / H0, d));
    qz.setFromAxisAngle(zAxis, rot);
    m.quaternion.copy(sh.cam.quaternion).multiply(qz);
    if (!mpp.has(d)) mpp.set(d, mppAt(d));
    const k = mpp.get(d);
    m.scale.set(Math.max(1e-4, w * k), Math.max(1e-4, h * k), 1);
  };
  const placeBox = (m, [x0, y0, x1, y1], dx = 0, dy = 0) => place(m, (x0 + x1) / 2 + dx, (y0 + y1) / 2 + dy, x1 - x0, y1 - y0);

  /* ───────── the pieces ───────── */
  BOX ??= await fetch(DIR + 'bay-ring.json').then((r) => r.json());
  BOX4 ??= await fetch(DIR4 + 'bay4.json').then((r) => r.json());
  BOX5 ??= await fetch(DIR4 + 'bay5.json').then((r) => r.json());
  E.ink?.ready?.(['under']);
  const G = geo();
  const made = []; // everything laid
  const texs = [];
  const tex = async (name) => {
    const t = await paint(name);
    if (!t) throw new Error(`bay: ${name} would not load`);
    texs.push(t);
    return t;
  };
  const [tUnder, tUnderMask, tRing, tPearl, tHeadFill, tHead, tTail, tLid, tStream, tGold, tAlong] = await Promise.all(
    [DIR + 'bay-under.jpg', DIR + 'bay-under-mask.png', DIR + 'bay-ring.png', DIR4 + 'pearl.png', DIR4 + 'headfill.png',
      DIR4 + 'head5.png', DIR4 + 'tail5.png', DIR4 + 'lid5.png', DIR4 + 'stream5.png', DIR4 + 'gold5.png', DIR4 + 'along5.png'].map(tex),
  );
  for (const t of [tUnderMask, tTail, tAlong]) t.colorSpace = THREE.NoColorSpace; // (data, not colour)
  // the painting's tone (a night scene darkens its painting; the ink laid on it follows)
  const tone = ch.backdrop?.material?.color ? ch.backdrop.material.color.clone() : new THREE.Color(1, 1, 1);
  /** Lays a thing: through E.ink when the engine has it, else in the chapter's scene. */
  const lay = (obj) => {
    obj.userData.within = true; // (on a phone the pieces end at the painting's torn edge: picture.js, su.inkIn)
    if (E.ink?.under) E.ink.under(obj);
    else ch.scene.add(obj);
    return obj;
  };
  const add = (name, mat, order) => {
    const m = new THREE.Mesh(G, mat);
    m.name = 'bay:' + name;
    m.renderOrder = order;
    m.frustumCulled = false;
    made.push(lay(m));
    return m;
  };
  /** An unlit material over a painted texture: its colour times `col`, see-through by `op(t)` (t: its texture node). */
  const nodeMat = (tx, op) => {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false });
    m.fog = false;
    const t = texture(tx);
    const c = uniform(tone.clone());
    m.colorNode = t.rgb.mul(c);
    m.opacityNode = op(t).clamp(0, 1);
    m.userData.col = c;
    return m;
  };
  // the painting with the ring filled in, only where it differs (soft edges)
  const [ux0, uy0, ux1, uy1] = BOX.under;
  cutUV(tUnder, ux0 / W0, uy0 / H0, ux1 / W0, uy1 / H0);
  cutUV(tUnderMask, ux0 / W0, uy0 / H0, ux1 / W0, uy1 / H0);
  const under = add('under', inkMat({ map: tUnder, color: tone }), 1);
  under.material.alphaMap = tUnderMask;
  under.material.needsUpdate = true;
  const headFill = add('headfill', inkMat({ map: tHeadFill, color: tone }), 2);
  // the ring, whole; its hanging tail is taken away as the target's head comes down in its place, and comes back as
  // ours fades
  const uIn = uniform(0); // how far the tail is taken away (0 .. 1)
  const ring = add('ring', nodeMat(tRing, (t) => t.a.mul(float(1).sub(texture(tTail).r.mul(uIn)))), 3);
  // the pearl, still, over it (the painting's own, with a rim of the ring's ink)
  const pearl = add('pearl', inkMat({ map: tPearl, color: tone }), 4);
  // the target's head, its half-closed eye in it: nothing of it shows before the third name
  const head = add('head', inkMat({ map: tHead, color: tone, opacity: 0 }), 5);
  head.visible = false;
  // its lid: the head's own ink over the eye, coming down from the top to a slit (its line follows the eye's tilt)
  const uShut = uniform(LID[0]);
  const uLidOp = uniform(0);
  const lid = add('lid', nodeMat(tLid, (t) => {
    const q = float(1).sub(uv().y).add(uv().x.sub(0.5).mul(0.74));
    return t.a.mul(float(1).sub(smoothstep(uShut.sub(0.03), uShut.add(0.01), q))).mul(uLidOp);
  }), 6);
  lid.visible = false;
  // the stream of mist from the mouth toward him, poured to `uFront` of its length (0 at the mouth .. 1 at him)
  const uFront = uniform(0);
  const uOp = uniform(0);
  const uSOp = uniform(0); // (repair pass: the stream, nothing of it at the mouth before he has spoken)
  const grainOf = () => texture(tAlong).g.sub(0.5).mul(0.07);
  const stream = add('stream', nodeMat(tStream, (t) => {
    const s = texture(tAlong).r.add(grainOf());
    return t.a.mul(float(1).sub(smoothstep(uFront.sub(0.2), uFront.add(0.02), s))).mul(uSOp); // (a soft front)
  }), 7);
  // the gold wash, risen from his mouth (at 1) back to `uGold` along the stream
  const uGold = uniform(1.1);
  const gold = add('gold', nodeMat(tGold, (t) => {
    const s = texture(tAlong).r.add(grainOf());
    return t.a.mul(smoothstep(uGold.sub(0.05), uGold.add(0.03), s)).mul(uOp);
  }), 8);

  // the count: three seals in old gold on the game's own strip of paper, stamped full as the names are said
  const count = document.createElement('div');
  count.id = 'bay-count';
  count.className = 'pp-strip pp-own';
  count.style.cssText =
    `position:fixed;left:0;top:0;z-index:4;pointer-events:none;display:flex;gap:10px;padding:6px 18px;opacity:0;transition:opacity .8s ease`;
  const seals = [0, 1, 2].map(() => {
    const s = document.createElement('img');
    s.src = soon(DIR4 + 'seal5.png');
    s.alt = '';
    s.style.cssText = `width:${SEAL_PX}px;height:${SEAL_PX}px;opacity:.16;display:block`;
    count.append(s);
    return s;
  });
  const sealAt = [-1, -1, -1]; // when each was stamped
  document.body.append(count);
  let speakMark = null; // the word "speak", its key under it (play's ui.mark)

  /* ───────── state ───────── */
  const t0 = E.state.t;
  const br = { dir: 'in', k: 0, dur: BREATH[0].in, said: false, b: -1, amp: 1, shown: -1, ampShown: 1, n: 0 };
  let names = 0; // names said (heard)
  let landed = 0; // golds that have risen their third
  let misses = 0;
  let stirT = -99; // when it last stirred
  let pendingSpeak = false; // a press out of time, answered as the next out-breath starts
  let againAt = -99; // when "it stirred" was last shown
  let bigNext = false; // the next out-breath, after a miss, reaches furthest
  let reachNow = REACH[0]; // this out-breath's reach
  let washes = 0; // out-breaths poured
  let front = 0; // the stream's front as shown
  let goldShown = 0; // 0 .. 1: thirds of the gold risen
  let shut = 0; // the eye: 0 the target's half .. 1 a slit
  let backNow = 0; // his backlit dark, as sent to the look (always 0 since 12-14 night)
  let spokeT = -1; // when his first name was heard (the stream shows only after it)
  // rule (its line is read), wait (names), last (the third's gold rises), down (the head comes down, 2 s; its eye
  // closes to a slit), plate (the key beat: through paper, the target's plate with him live in it), asleep (the
  // hush), end (what is ours fades)
  let phase = 'rule';
  let ruleSeen = -1;
  let landT = -1; // when the third's gold had risen
  let fadeOut = 0; // 0..1 at the very end
  let plateOn = false; // (the plate is in: every piece of ours hidden under it)
  let afterT = -1; // when play came back from the plate (the hush runs from it)
  let PL = null; // the plate (plate.js), while it plays
  // (judge round 1: a phone holds the live view's own crop through the plate, the band kept, no glance)
  let glance = innerHeight > innerWidth ? false : null; // a phone's ease toward the serpent's head (none since round 1)
  const V = paper(E);
  const flights = []; // a name's gold rising: { i, t0, from: [x, y] }
  const hd = hands(E);
  hd.catchActs(true);
  hd.still(true); // (his feet are held while it plays: the touch stick goes, the whole screen is the tap)
  // a tall screen: a band, leaning onto the head, the mist and him
  const tall = innerHeight > innerWidth;
  const banding = tall && typeof E.shotCam?.band === 'function';
  if (banding) E.shotCam.band(BAND);
  // (a wide one shows the target's whole view: the painting's whole height, from its middle)
  const leaning = typeof E.shotCam?.lean === 'function';
  if (leaning) E.shotCam.lean(tall ? BAND_AT : [W0 / 2, H0 / 2], 1, tall ? null : 1);
  Object.assign(st, { phase, names, misses, breath: br, released: false, leaning, banding, band: banding ? BAND : null, washes, key: false });

  if (lines) E.ui.card(LINES.charm, 5);
  E.ui.card(OWN.namesHow, 600); // (until the first name lands)
  const awake = () => phase === 'rule' || phase === 'wait' || phase === 'last';
  const startBreath = () => {
    const B = awake() ? BREATH[Math.min(2, names)] : SLEEP;
    br.dur = br.dir === 'in' ? B.in : B.out;
    br.said = false;
    br.amp = B.amp;
    br.n++;
    if (br.dir === 'out' && awake()) {
      reachNow = Math.min(0.9, REACH[Math.min(2, names)] + (bigNext ? 0.12 : 0));
      bigNext = false;
      washes++;
    }
    S.breath(br.dir, br.dur, Math.max(0.25, br.amp) * (awake() ? 1 : 0.6));
  };
  startBreath();

  // the breath as a move of painting px: the ring swells about the pearl drawing in, sinks breathing out
  let full = 0; // 0 emptied .. 1 full, as shown
  let still = 0; // 0 breathing .. 1 at rest (the ring is the painting)
  const sOf = () => 1 + SWELL * br.ampShown * (1 - still) * (full - 0.5);
  const breathOf = (x, y, jx = 0, jy = 0) => {
    const s = sOf();
    return [pearlPx[0] + (x - pearlPx[0]) * s + jx, pearlPx[1] + (y - pearlPx[1]) * s + jy, s];
  };

  /** His head (0.9 of his height) on the screen, CSS px. */
  const heroCss = () => {
    const c = E.canvas ?? document.querySelector('canvas');
    const w = E.shotCam?.win;
    const h = E.hero.height || 1.35;
    if (!c || !w?.w || typeof E.shotCam.toPixel !== 'function') return [innerWidth * 0.22, innerHeight * 0.66];
    const p = E.shotCam.toPixel(E.hero.pos.x, E.hero.pos.y + h * 0.9, E.hero.pos.z);
    const r = c.getBoundingClientRect();
    return [r.left + ((p[0] - w.x) / w.w) * r.width, r.top + ((p[1] - w.y) / w.h) * r.height];
  };

  const stir = (t) => {
    misses++;
    stirT = t;
    S.stir(0.3);
    // it draws in at once; the out-breath after it reaches furthest
    br.dir = 'in';
    br.k = 0;
    startBreath();
    bigNext = true;
    if (t - againAt > 6) {
      againAt = t;
      E.ui.clearCards();
      E.ui.card(OWN.namesAgain, 4.5);
      if (landed === 0) E.ui.card(OWN.namesHow, 600);
    }
  };

  const speak = (t) => {
    if (E.hero.acting === 0) E.hero.act();
    const inTime = br.dir === 'out' && !br.said && t - stirT > 0.6;
    // (12-14 late, the lead: a press can always be answered where he stands. One out of time is no longer a miss that
    // draws the breath in again (pressed often, as a hurried player or proof's machine player does, it never reached
    // an out-breath); it waits and is answered as the next out-breath starts)
    if (!inTime) {
      pendingSpeak = true;
      return;
    }
    br.said = true;
    const i = names++;
    if (spokeT < 0) spokeT = t;
    S.sing(NAME_NOTES[i], 2.4, 0.16);
    flights.push({ i, t0: t, from: BOX5.boy_mouth.slice() });
    sealAt[i] = t;
    seals[i].style.opacity = '0.95';
    // a name heard: the "it stirred" line goes at once
    if (E.ui.cardShowing === OWN.namesAgain) {
      E.ui.clearCards();
      if (landed === 0) E.ui.card(OWN.namesHow, 600);
      againAt = -99;
    }
    if (names === 3) phase = 'last';
  };

  /* ───────── each frame ───────── */
  let resolve;
  const done = new Promise((r) => (resolve = r));
  const stop = every(E, (dt, t) => {
    const lt = t - t0;
    if (phase === 'rule') {
      if (ruleSeen < 0 && E.ui.cardShowing === OWN.namesHow) ruleSeen = t;
      if ((ruleSeen >= 0 && t - ruleSeen > 2.2) || lt > 16) phase = 'wait';
    }
    // the presses (before the rule is read, and after the third name, they are let fall)
    const n = phase === 'plate' ? 0 : hd.acts(); // (the plate counts its own presses)
    if (n && phase === 'wait') for (let j = 0; j < n; j++) speak(t);
    if (pendingSpeak && phase === 'wait' && br.dir === 'out' && !br.said && t - stirT > 0.6) (pendingSpeak = false), speak(t);
    if (phase === 'wait' && !speakMark && E.ui.mark) {
      speakMark = E.ui.mark('speak', { kind: 'task', x: innerWidth / 2, y: innerHeight - 16 });
      const el = speakMark.el;
      if (el) {
        el.style.setProperty('--pp-seal', KEY_GOLD);
        el.style.maxWidth = 'none';
        const w = el.querySelector('.w'), k = el.querySelector('.k');
        if (w) (w.style.fontSize = '27px'), (w.style.fontWeight = '600');
        if (k) (k.style.fontSize = '15px'), (k.style.fontWeight = '700');
      }
    }
    if (phase !== 'wait' && speakMark) {
      const m = speakMark;
      speakMark = null;
      m.fade?.(0.6) ?? m.remove();
    }

    // the breath
    br.k += dt / br.dur;
    if (br.k >= 1) {
      br.k = 0;
      br.dir = br.dir === 'in' ? 'out' : 'in';
      startBreath();
    }
    const e = smooth(0, 1, br.k);
    br.b = br.dir === 'in' ? lerp(-1, 1, e) : lerp(1, -1, e); // +1 full (in), -1 emptied (out)
    br.shown = ease(br.shown, br.b, 7, dt);
    br.ampShown = ease(br.ampShown, br.amp, awake() ? 1.2 : 0.7, dt);
    full = (1 + br.shown) / 2;
    const ts = t - stirT;
    const jolt = ts < 1.4 ? Math.exp(-ts * 3.5) : 0;
    // (a stir: the ring and its hanging head jolt plainly)
    const jx = jolt * 15 * Math.sin(ts * 41);
    const jy = jolt * 10 * Math.sin(ts * 33 + 1);

    // a name's gold: rises its third from his mouth into the mist
    for (let f = flights.length - 1; f >= 0; f--) {
      const F = flights[f];
      const k = clamp((t - F.t0) / GOLD_RISE);
      goldShown = Math.max(goldShown, (F.i + smooth(0, 1, k)) / 3);
      if (k >= 1) {
        flights.splice(f, 1);
        landed = Math.max(landed, F.i + 1);
        S.bell(NAME_NOTES[F.i] * 2, 0.05);
        if (F.i === 0) E.ui.clearCards(); // ("speak as it breathes out" has done its work)
        // (12-14 late, the lead, SOURCES.md 6: one line a name in the book's order, the earlier ones kept on screen, so
        // the whole clause stands when the third is said; a line never replaces the one before it)
        if (lines) {
          const so = NAMES_LINES.slice(0, F.i + 1).map((k) => LINES[k].t).join('\n');
          E.ui.card({ ...LINES[NAMES_LINES[F.i]], t: so }, F.i === 2 ? 7 : 30);
        }
        if (F.i === 2) {
          landT = t;
          phase = 'down';
        }
      }
    }
    // the third: the head comes down, the eye half-closes, the stream reaches him, the ring comes to rest; held
    const downK = landT >= 0 ? smooth(0, DOWN, t - landT) : 0;
    shut = landT >= 0 ? smooth(DOWN, DOWN + EYE_CLOSE, t - landT) : 0;
    const DONE = DOWN + EYE_CLOSE;
    // the key beat, once its eye has shut: the plate (keyBeat, below); play goes on from its end
    if (phase === 'down' && t - landT >= DONE) {
      phase = 'plate';
      keyBeat().then(() => {
        afterT = E.state.t;
        phase = 'asleep';
        if (lines) E.ui.card(LINES.hushed, HUSH);
      });
    }
    if (phase === 'plate' && PL && glance !== false && tall && PL.state.phase === 'hold') {
      // (a phone: the slice, at the painting's whole height, eases toward the serpent's head over GLANCE.ease s, holds,
      // and eases back to where it was by the hold's end; he always wins in the camera, so it goes as far as he lets it)
      const w0 = E.shotCam.win;
      glance ??= { c: [w0.x + w0.w / 2, w0.y + w0.h / 2], close: Math.min(1, w0.h / H0), from: [w0.x, w0.y, w0.w, w0.h].map(Math.round) };
      const th = PL.state.held;
      const e = smooth(0, 1, th / GLANCE.ease) * (1 - smooth(0, 1, (th - (PLATE_HOLD - GLANCE.ease)) / GLANCE.ease));
      glance.e = +e.toFixed(3);
      glance.x = Math.round(w0.x + w0.w / 2);
      E.shotCam.lean([glance.c[0] + (GLANCE.to - glance.c[0]) * e, glance.c[1]], 1, glance.close);
    }
    if (phase === 'asleep' && t - afterT >= (lines ? HUSH : 1)) {
      phase = 'end';
      fadeOut = 0.0001;
    }
    if (fadeOut > 0) fadeOut = Math.min(1, fadeOut + dt / FADE);
    const keep = keepOf();
    const inK = smooth(0, 1.2, lt) * keep; // (ours comes in over the painting, and goes)
    // (the head, at the third, comes in as the ring's tail goes under it: a slow crossing, no cut at its neck)
    const headIn = landT >= 0 ? smooth(0, 0.9, t - landT) * keep : 0;
    uIn.value = landT >= 0 ? smooth(0.1, 1.2, t - landT) * keep : 0;
    // (12-14 night, the lead: never backlit on him in any moment; he is his own picture, lit as the place lights him)
    backNow = 0;
    E.look?.backlit?.(backNow);
    still = landT >= 0 ? smooth(0, DOWN * 0.8, t - landT) * (phase === 'asleep' || phase === 'end' ? 0.85 : 1) : 0;

    // the ring: swelling about the pearl and darkening as it draws in, sinking as it breathes out
    const amp = br.ampShown * (1 - still);
    const [rx0, ry0, rx1, ry1] = BOX.ring;
    const [bx, by, s] = breathOf((rx0 + rx1) / 2, (ry0 + ry1) / 2, jx, jy);
    place(ring, bx, by, (rx1 - rx0) * s, (ry1 - ry0) * s, jolt * 0.022 * Math.sin(ts * 37));
    ring.material.userData.col.value.copy(tone).multiplyScalar(1 - 0.3 * full * amp);
    place(under, (ux0 + ux1) / 2, (uy0 + uy1) / 2, ux1 - ux0, uy1 - uy0);
    placeBox(pearl, BOX4.pearl, pearlPx[0] - 720, pearlPx[1] - 525);
    placeBox(headFill, BOX4.headfill);
    under.material.opacity = keep;
    headFill.material.opacity = keep;
    pearl.material.opacity = keep;

    // the head: at the third it comes down out of its arch (from up, a little right and smaller) to its place in
    // the target, as the ring's hanging tail goes; then its eye closes from the target's half to a slit
    const up = landT >= 0 ? downK : 0; // (0 up in the arch .. 1 at its place)
    const A = BOX5.anchor;
    const hs = lerp(RAISE.s, 1, up), hdx = lerp(RAISE.dx, 0, up), hdy = lerp(RAISE.dy, 0, up);
    const hp = (x, y) => [HX + (x - HX) * hs + hdx, A + (y - A) * hs + hdy]; // (scaled about the limb's top)
    head.visible = lid.visible = landT >= 0 && !plateOn;
    for (const m of made) if (m !== head && m !== lid) m.visible = !plateOn;
    {
      const [hx0, hy0, hx1, hy1] = BOX5.head;
      const [cx, cy] = hp((hx0 + hx1) / 2, (hy0 + hy1) / 2);
      place(head, cx, cy, (hx1 - hx0) * hs, (hy1 - hy0) * hs);
      head.material.opacity = headIn;
      const [ex0, ey0, ex1, ey1] = BOX5.eye;
      const [ex, ey] = hp((ex0 + ex1) / 2, (ey0 + ey1) / 2);
      place(lid, ex, ey, (ex1 - ex0) * hs, (ey1 - ey0) * hs);
      uShut.value = lerp(LID[0], LID[1], shut);
      uLidOp.value = headIn;
    }
    // the stream: poured from the mouth partway toward him breathing out, drawn back up into it breathing in; at the
    // third it reaches him. Its top follows the mouth (drawn up, breathing); its foot, at him, stays.
    let want;
    if (landT >= 0) want = lerp(Math.max(front, 0.3), 1.3, downK);
    else if (br.dir === 'out') want = reachNow * smooth(0, POUR / br.dur, br.k) * (1 - 0.15 * smooth(0.75, 1, br.k));
    else want = (phase === 'rule' && br.n < 2 ? 0 : reachNow) * (1 - smooth(0, 0.7, br.k));
    front = landT >= 0 ? want : ease(front, want, 9, dt);
    uFront.value = front;
    uGold.value = 1.08 - goldShown * 0.74;
    uOp.value = inK;
    uSOp.value = spokeT >= 0 ? inK * smooth(0, 1.0, t - spokeT) : 0;
    {
      const [sx0, sy0, sx1, sy1] = BOX5.stream;
      const [mx, my] = BOX5.mouth;
      const [mx2, my2] = breathOf(mx, my, jx, jy); // (the head comes down onto it at the third)
      const dx = (mx2 - mx) * 0.5;
      const top = sy0 + (my2 - my);
      place(stream, (sx0 + sx1) / 2 + dx, (top + sy1) / 2, sx1 - sx0, sy1 - top);
      place(gold, (sx0 + sx1) / 2 + dx, (top + sy1) / 2, sx1 - sx0, sy1 - top);
    }

    // the seals: each stamped down when its name is said; the strip goes as the head comes down
    for (let i = 0; i < 3; i++) {
      if (sealAt[i] < 0) continue;
      const k = smooth(0, 0.22, t - sealAt[i]);
      seals[i].style.transform = `scale(${lerp(1.6, 1, k).toFixed(3)}) rotate(${((1 - k) * (i % 2 ? 9 : -9)).toFixed(1)}deg)`;
    }
    // ... near him, large: on a wide screen left of him at his head's height (the word, the strip under it); on a tall
    // one under the band, below him
    if (phase !== 'rule') {
      const cw = count.offsetWidth || 3 * SEAL_PX + 56;
      const chh = count.offsetHeight || SEAL_PX + 12;
      const [hx, hy] = heroCss();
      let x, y;
      if (!tall) {
        const mx = Math.max(cw / 2 + 12, hx - 0.11 * innerWidth);
        speakMark?.at(mx, hy);
        x = mx - cw / 2;
        y = hy + 10;
      } else {
        const band = E.shotCam?.bandRect;
        const foot = band ? band.bottom : innerHeight * 0.72;
        const mx = Math.min(innerWidth - cw / 2 - 10, Math.max(cw / 2 + 10, hx));
        speakMark?.at(mx, foot + 52);
        x = mx - cw / 2;
        y = foot + 60;
      }
      count.style.left = `${Math.round(x)}px`;
      count.style.top = `${Math.round(y)}px`;
      count.style.opacity = String(keep * (1 - downK));
    }

    // he faces the serpent's head
    if (E.hero.acting === 0) {
      const mid = sh.toWorld(BOX5.eye_at[0] / W0, BOX5.eye_at[1] / H0, D);
      const want2 = Math.atan2(mid.x - E.hero.pos.x, mid.z - E.hero.pos.z);
      const d = Math.atan2(Math.sin(want2 - E.hero.facing), Math.cos(want2 - E.hero.facing));
      E.hero.facing += d * (1 - Math.exp(-dt * 3));
      E.hero.root.rotation.y = E.hero.facing;
    }

    Object.assign(st, {
      phase, names, landed, misses, washes, lt: +lt.toFixed(2), full: +full.toFixed(2),
      front: +front.toFixed(2), streamOp: +uSOp.value.toFixed(2), gold: +goldShown.toFixed(2), lid: +shut.toFixed(2), up: +up.toFixed(3), still: +still.toFixed(2),
      head: head.visible, backlit: +backNow.toFixed(2), backlitCall: !!E.look?.backlit,
      ink: +(1 - 0.3 * full * amp).toFixed(2), ringOpacity: ring.material.opacity,
      key: phase === 'plate' && PL?.state.phase === 'hold', plate: PL ? { ...PL.state } : null, plateMode: PL?.mode ?? null,
      veil: { ...V.state }, piecesHidden: plateOn, pose: E.hero.clip, glance: glance ? { ...glance } : null, flights: flights.map((F) => ({ i: F.i, from: F.from })),
    });
    if (fadeOut >= 1) finish();
  });
  function keepOf() {
    return 1 - smooth(0, 1, fadeOut);
  }

  /**
   * The key beat (plate round, 12-14 night, the lead's rulings, as the waking in court.js): the names landing, the third
   * heard and the serpent's eye shut, is the target painting, through paper. Play's paper comes over the picture
   * (veil.js); under it the gallery's boy-less plate (plate.js 'backdrop') goes in under the figures and every piece of
   * ours (the ring, the head, the stream, the gold, the seals' strip) is hidden; he stays live where the painted boy
   * stood (feet on the rock, his head at the mist's tip), standing (Idle; never backlit). The paper lifts; the plate
   * holds PLATE_HOLD s, or until a press after PLATE_LEAST s (desk: a 4 % push in; a phone: the slice at the
   * painting's whole height, eased to the serpent's head and back). Paper again; under it everything is put back and
   * the frame snapped; the paper lifts, and play goes on (the hush). He is held throughout (hands().still).
   */
  // (a phone, judge round 1: the room's painting takes the plate's picture under the dark, and gives it back)
  let roomSwap = null;
  const plateImP = typeof Image === 'undefined' || !tall ? Promise.resolve(null) : (async () => {
    const im = new Image();
    im.src = await arrived(PLATE);
    return im.decode().then(() => im, () => null);
  })();
  let plateIm = null;
  plateImP.then((im) => (plateIm = im));
  function swapRoom(pl) {
    const tex = ch.shot?.tex;
    const [w, h] = ch.shot?.size || [0, 0];
    if (!tex?.image || !plateIm || plateIm.naturalWidth !== w || plateIm.naturalHeight !== h) return false;
    roomSwap ??= { tex, orig: tex.image };
    tex.image = paperHeld(roomSwap.orig, plateIm);
    tex.needsUpdate = true;
    if (pl?.mesh) pl.mesh.visible = false;
    st.room = 'plate';
    return true;
  }
  function unswapRoom() {
    if (!roomSwap) return;
    roomSwap.tex.image = roomSwap.orig;
    roomSwap.tex.needsUpdate = true;
    roomSwap = null;
    st.room = 'own';
  }
  // (look 2: the dip lies only on the band now (veil.js), so the band's paper is seen as the room's painting takes the
  // plate's picture. The bay names its own paper, a patch of its painting at shot.paper.own (0.94, 0.127, the sky's
  // top right; picture.js reads it at its 16th size), and there the gallery's plate is darker than the warmed bay.jpg:
  // the paper stepped from 214 to 150 in full view. The room takes a copy of the plate with that patch (160 px, well
  // outside the phone's band, which shows x of about 0..900) laid from the room's own picture, so its paper is read
  // the same. Made once, at the first swap)
  let plateHeld = null;
  function paperHeld(own, plate) {
    if (plateHeld) return plateHeld;
    const at = ch.shot?.paper?.own;
    if (!Array.isArray(at) || at.length !== 2 || typeof document === 'undefined') return (plateHeld = plate);
    try {
      const W = plate.naturalWidth, H = plate.naturalHeight;
      const c = document.createElement('canvas');
      (c.width = W), (c.height = H);
      const g = c.getContext('2d');
      g.drawImage(plate, 0, 0);
      const r = 80, x = Math.round(at[0] * W), y = Math.round(at[1] * H);
      const x0 = Math.max(0, x - r), y0 = Math.max(0, y - r), x1 = Math.min(W, x + r), y1 = Math.min(H, y + r);
      g.drawImage(own, (x0 / W) * (own.naturalWidth || own.width), (y0 / H) * (own.naturalHeight || own.height), ((x1 - x0) / W) * (own.naturalWidth || own.width), ((y1 - y0) / H) * (own.naturalHeight || own.height), x0, y0, x1 - x0, y1 - y0);
      c.naturalWidth = W; // (as an image's: the swap's checks and the picture's levels read these)
      c.naturalHeight = H;
      st.paperHeld = [x0, y0, x1, y1];
      return (plateHeld = c);
    } catch (e) {
      console.warn('bay: paper not held', e);
      return (plateHeld = plate);
    }
  }
  async function keyBeat() {
    hd.still(true);
    const aspect = () => {
      const c = E.canvas ?? document.querySelector('canvas');
      return c && c.clientHeight ? c.clientWidth / c.clientHeight : innerWidth / innerHeight;
    };
    const snap = () => typeof E.shotCam?.snap === 'function' && E.shotCam.snap(E.hero, aspect());
    const frameBack = () => {
      if (banding) E.shotCam.band(BAND);
      if (leaning) E.shotCam.lean(tall ? BAND_AT : [W0 / 2, H0 / 2], 1, tall ? null : 1);
    };
    const hide = (on) => {
      plateOn = on;
      head.visible = lid.visible = !on && landT >= 0;
      for (const m of made) if (m !== head && m !== lid) m.visible = !on;
      count.style.visibility = on ? 'hidden' : '';
    };
    let pl = null;
    try {
      pl = await platePainting(E, null, {
        img: PLATE_TARGET,
        plateImg: PLATE,
        mode: 'backdrop',
        name: 'names-plate',
        scene: ch.scene,
        desk: { push: 0.04, at: PUSH_AT },
        hold: PLATE_HOLD,
        least: PLATE_LEAST,
        inSec: 0.02, // (under the paper: no dissolve)
        outSec: 0.02,
        backSec: 0.01,
        presses: () => hd.acts(), // (the moment catches the presses: kit.js hands().catchActs)
        // (he stands where the painted boy stood: the `names` mark, where the story brings him within a metre and
        // try-bay sets him; moved there under the paper, only if that mark shows within 20 px of the boy's feet)
        standAt: () => {
          const n = mark('names');
          if (!n) return null;
          const [x, y] = px(new THREE.Vector3(n.x, E.hero.pos.y, n.z));
          return Math.hypot(x - BOY_FEET[0], y - BOY_FEET[1]) < 20 ? { x: n.x, z: n.z } : null;
        },
        hidden: async () => {
          // (under the paper: ours goes, he stands (Idle), the frame settles; then the paper lifts)
          hide(true);
          E.hero.acting = 0;
          // (judge round 1, a phone: "the game is a torn band ... the painting arrives full-height and zoomed in ...
          // slides left": now the band and the crop the live view had when the dark came stay as they are, still. The
          // plate card lies in the ink under the figures, over the band's paper, so on a phone the room's own painting
          // takes the plate's picture instead (as the promise's room does) and the card is not drawn: the band's
          // paper and its torn edges lie over it as over the painting)
          if (tall) swapRoom(pl);
          else {
            await wait(E, 0.1);
            snap();
          }
          await V.down();
        },
        beforeOut: async () => {
          // (paper again; under it everything of ours and the moment's frame come back, snapped, before the plate goes)
          await V.up();
          unswapRoom();
          hide(false);
          if (!tall) {
            frameBack();
            snap();
          }
        },
      });
    } catch (err) {
      console.warn('bay: no plate', err);
      pl = null;
    }
    if (!pl) {
      // (no plate: the frame held on the target picture as it is drawn, as before)
      await wait(E, HOLD_KEY);
      return;
    }
    PL = pl;
    await V.up();
    await pl.play();
    pl.dispose();
    await V.down();
  }

  let finished = false;
  function finish() {
    if (finished) return;
    finished = true;
    stop();
    hd.release();
    E.look?.backlit?.(0);
    unswapRoom();
    V.clear();
    if (PL && PL.state.phase !== 'gone') PL.dispose();
    if (leaning) E.shotCam.lean(null);
    if (banding) E.shotCam.band(null);
    speakMark?.remove();
    count.remove();
    for (const m of made) {
      m.removeFromParent();
      m.material.map = null;
      m.material.alphaMap = null;
      m.material.dispose();
    }
    G.dispose();
    for (const t of texs) t.dispose();
    Object.assign(st, { phase: 'done', released: true });
    resolve({ misses });
  }
  return done;
}
