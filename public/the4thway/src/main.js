import * as THREE from 'three';
import './atmosphere.js'; // patches fog before any material compiles
import { buildWorld, heightAt, START } from './world.js';
import { createSleepers } from './sleepers.js';
import { loadPeople, fetchPeople } from './people.js';
import { buildLantern } from './lantern.js';
import { glowTexture, drawScale } from './textures.js';
import { makePost, Sound } from './fx.js';
import { NOTES } from './lotus-interior.js';
import { hz, BEAT } from './sound.js';
import { SONGS } from './songs.js';
import { buildFinale } from './finale.js';
import { createLastCard, createOfferingMarks } from './lastcard.js';
import { loadArm, fetchArm } from './arm.js';
import { fieldOfView } from './lens.js';
import { mapsMade } from './maps.js';
import { giveWay } from './give-way.js';
import { createAhead } from './ahead.js';
import { watchForLoss } from './lost.js';
import { LEVELS, NAMES, loadPlace, savePlace, forgetPlace, settings, saveSettings, chooseChapter, chosenChapter } from './save.js';
import { createInput } from './input.js';
import { createWords, readTime, inHand } from './words.js';
import { createMaskWords } from './mask-words.js';
import { createTeach } from './teach.js';
import { createMenu } from './menu.js';
import { createOpening } from './start.js';
import { keepInFront, behindTheHand } from './held.js';
import { createFlight } from './flight.js';
import { carved } from './menhir.js';
import { createAsks, stonesLeft, masksLeft, withSide } from './asks.js';
import { WALK, HURRY, FADING, holdRate, pace, strideOf, createLongWay, createTouch, createWayRound, createForgetting, createSleep, createTurn } from './acts.js';

/*
 * The Fourth Way: the plain of sleepers.
 * Walk, keep your presence, read the stones, and wake the companion with your light.
 * There is no failure: losing presence only costs time and distance.
 */

const DEBUG = new URLSearchParams(location.search).has('debug');
// a visitor's page: it opens on the title, teaches, and remembers the place. (?debug&start: the same, for tests)
const VISIT = !DEBUG || new URLSearchParams(location.search).has('start');
// testing only: ?debug&seed gives every load the same dice, and ?debug&freeze (window.__freeze) stops
// the clock except for the test's own steps, so two builds can be compared frame for frame (tools/views.js)
if (DEBUG && new URLSearchParams(location.search).has('freeze')) window.__freeze = true;
if (DEBUG && new URLSearchParams(location.search).has('seed')) {
  let s = 20261128;
  Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}
// phones and tablets: touch controls, and a lighter render
const TOUCH = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
if (TOUCH) document.body.classList.add('touch');
const $ = (id) => document.getElementById(id);

// (the studio's mark is drawn, and set turning while all this loads, by the small script in index.html)

/* The big files start coming down now, before anything is built, so they travel while the world is
   being made. (They used to start one after another, each waiting for the one before it.) */
const peopleFiles = fetchPeople();
const armFiles = peopleFiles.then(fetchArm, fetchArm); // (after the people's: these the first picture does not need)
armFiles.catch(() => {}); // (loadArm hears of it; reported here as well, the page said that the game could not start)
// (how long each part of the loading took: performance.getEntriesByType('mark') in the console)
const mark = (name) => performance.mark('fw:' + name);
mark('code loaded');

/* ── renderer ── */
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
/*
 * Phones draw 1.5 pixels to each point of the screen. (They drew 1 until 2026-11-30, and the look was
 * made there: drawScale keeps it, and the glow (picture.js) counts in parts of the view.) adapt() below steps down when frames are
 * slow. To compare on a phone: ?sharp=1 draws as before, ?sharp=2 finer still, and any ?sharp shows a
 * small readout of what is being held.
 */
const ASKED = new URLSearchParams(location.search).get('sharp');
const SHARP = TOUCH ? Math.min(devicePixelRatio, 2, Math.max(1, +ASKED || 1.5)) : 0; // 0: a computer
renderer.setPixelRatio(SHARP || Math.min(devicePixelRatio, 1.5));
// (on a phone, drawn pixels for each pixel of a one-to-a-point picture)
// (and on a computer, of a picture as sharp as it starts out: what is sized in pixels keeps its size when adapt() lowers it)
const FULL = SHARP ? 1 : renderer.getPixelRatio();
const rescale = () => (drawScale.value = Math.floor(innerWidth * renderer.getPixelRatio()) / Math.floor(innerWidth * FULL) || 1);
rescale();
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.debug.checkShaderErrors = DEBUG; // (asked for every shader, that alone holds the first picture up)
document.body.prepend(renderer.domElement);

/*
 * A phone may take the graphics away from a game left in the background, and give them back when you
 * return. three.js sends the shapes and pictures up again by itself; what was drawn once into a buffer
 * (the far crowd's pictures, the sky's reflection in the lantern) has to be drawn again. (three.js's
 * own listener was added first, so by now it has set itself up anew.) If it happens while the game is
 * still loading, it is done once everything is built.
 */
let built = false, redrawDue = false;
const redraw = () => {
  stale = true; // (behind the menu too)
  world.restore();
  people?.restore();
  shadowTick = 0;
  // everything the graphics card had made ready went with the old graphics
  ahead.forget();
  makeRest();
};
renderer.domElement.addEventListener('webglcontextrestored', () => {
  if (built) redraw();
  else redrawDue = true;
});

watchForLoss(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(fieldOfView(innerWidth / innerHeight || 1), innerWidth / innerHeight || 1, 0.05, 4000);
camera.layers.enable(1); // the threads: drawn for the eye, not in the water's mirror
scene.add(camera);

const post = makePost(renderer, scene, camera, { mist: !TOUCH });
// on a phone the depth of field costs more than it gives
if (TOUCH) post.dof.enabled = false;
// (600: what is cut in the stones. They come from another house, and nothing waits for them but the cutting: where that
// house does not answer, the stones are cut in the letters there are, after six seconds)
const letters = Promise.race([
  (async () => {
    const sheet = $('type');
    if (sheet?.media === 'print') await new Promise((go) => ['load', 'error'].forEach((e) => sheet.addEventListener(e, go)));
    document.body.offsetWidth; // (so that the page has taken the sheet in)
    await Promise.all(['500', '600'].map((w) => document.fonts.load(w + ' 64px "Cormorant Garamond"')));
  })().catch(() => {}),
  new Promise((go) => setTimeout(go, 6000)),
]);

const glowTex = glowTexture();
const building = buildWorld(scene, renderer, letters);
// (the lens's own shaders meanwhile: the graphics card has nothing else to do yet)
const soon = () => new Promise((go) => setTimeout(go, 4));
const lensReady = post.makeReady(soon);
const world = await building;
let wordsCut = false;
world.wordsCut.then(() => (wordsCut = true));
if (!VISIT) await world.wordsCut;
mark('world built');
/** The places; only the one you are in is drawn. (Those that cannot be seen from the plain are built further down.) */
const PLACES = [world.outdoor];
// (the crowd, the ending and the scanned people belong to the plain: see world.outdoor)
const sleepers = createSleepers(world.outdoor, glowTex);
const offering = createOfferingMarks();
const finale = buildFinale({ scene: world.outdoor, glowTex, sleepers, solids: world.colliders });
const lantern = buildLantern(glowTex);
camera.add(lantern.group);
await giveWay();
/*
 * Every lamp of the plain is there now, so the graphics card can begin on its shaders: by far the longest part of a
 * first visit (ahead.js). What the first picture shows comes first. While the card works, the page builds the places
 * that cannot be seen from the plain, and unpacks the people.
 */
const ahead = createAhead({ renderer, scene, camera, into: post.composer.renderTarget1, asIn });
// (the first picture's eye, as start.js has it, and a little wider)
const first = new THREE.PerspectiveCamera(camera.fov * 1.2, camera.aspect, camera.near, camera.far);
first.position.set(START.x, 2.4, START.z + 0.4);
first.rotation.x = 0.08;
first.updateMatrixWorld();
scene.updateMatrixWorld();
world.settle(first);
const showLate = ahead.hold(world.late), showLantern = ahead.hold([lantern.group]); // (it waits below the picture: start.js)
const readied = async (place, things, turn = soon, atOnce = Infinity) => {
  await ahead.ask(place, things, turn, atOnce);
  await ahead.make(place, things, turn);
};
const plainReady = readied(world.outdoor, ahead.list(world.outdoor, [world.outdoor], first));
await giveWay();
await world.buildHidden();
PLACES.push(world.interior.group, world.lotusIn.group, world.cutscene.group);
const before = new Set(world.outdoor.children);
const people = await loadPeople(world.outdoor, glowTex, renderer, sleepers, peopleFiles, world.waterObj.uniforms).catch((e) => {
  console.warn('scanned people unavailable, using simple figures', e);
  return null;
});
mark('people ready');
const peopleReady = readied(world.outdoor, ahead.list(world.outdoor, world.outdoor.children.filter((c) => !before.has(c))));
sleepers.setSolids(world.colliders, (x, z) => world.forest.groundAt(x, z));
// stones at the thresholds of the three places: what each one teaches
{
  const F = world.forest;
  const fe = F.entrance.clone().addScaledVector(F.across, -4.4).addScaledVector(F.out, -2.5);
  await giveWay();
  world.addStele(fe.x, fe.z, Math.atan2(F.out.x, F.out.z) + 0.75, ['The moving centre', 'learns by imitation', 'and works faster', 'than thought. Let the', 'body keep the time.'], { symbol: 'moving' });
  const S = world.spire;
  const se = S.doorPos.clone().addScaledVector(S.facing, 26).addScaledVector(new THREE.Vector3(S.facing.z, 0, -S.facing.x), 5);
  await giveWay();
  world.addStele(se.x, se.z, Math.atan2(S.facing.x, S.facing.z), ['Essence: what you', 'were born with.', 'Personality: what', 'you were given.', 'Real I can grow', 'only from essence.'], { symbol: 'essence' });
  await giveWay();
  world.addStele(-9, -90, 0, ['The heart, the breath,', 'the day, a life:', 'everything that lives', 'has its rhythm.', 'The lotus keeps time', 'for all of them.'], { symbol: 'rhythm' });
  await giveWay();
  world.addStele(9, -91, 0, ['Nothing goes straight.', 'Where the line bends,', 'only a shock', 'keeps it true.'], { symbol: 'octave' });
  // where the ways to the three places part: what the Fourth Way is (after Ouspensky, In Search of the
  // Miraculous, ch. 2: the fakir's way of the body, the monk's of feeling, the yogi's of the mind;
  // the fourth works on all three at once, and asks no withdrawal from life)
  await giveWay();
  world.addStele(-8, -44, Math.atan2(8, 78), ['Three ways: of body,', 'heart, mind.', 'The fourth works', 'on all three at once,', 'in the midst of life.'], { symbol: 'ways' });
  // it stands on the way and reads like the plain's own, so it counts like them: any six stones will do
  world.steles.at(-1).counts = true;
}
// the Lantern-Bearer herself and the sleepers round her, for the end of the tower's trial
if (people) world.cutscene.cast(people);
/*
 * The arm, last of all: before the player wakes nobody sees it, so the first picture does not wait for its file
 * (if it is still on its way then, the lantern comes up a little later: start.js).
 * It was modelled in Blender; if it can't be loaded, the hand built from the scan in code stands in. (Its skin is
 * Nathan's: the same maps the scanned people wear, not a second copy of them.)
 */
// (from the first picture on the game must go on moving: two shaders at a time, and a few frames between two things)
const gently = VISIT ? [() => new Promise((go) => afterFrames(3, go)), 2] : [];
let armModel = null, hand = null, pictured;
const firstPicture = new Promise((go) => (pictured = go));
const armThere = (async () => {
  armModel = await loadArm(armFiles, people?.maps.nathan).catch((e) => {
    console.warn('modelled arm unavailable, using the scan-built hand', e);
    return null;
  });
  // (two large files more: if they do not come either, the lantern hangs there alone)
  if (!armModel) hand = await Promise.race([Promise.resolve(people?.buildHand()).catch(() => null), new Promise((go) => setTimeout(go, 20000, null))]);
  if (armModel) lantern.attachArm(armModel);
  if (hand) lantern.attachHand(hand);
  keepInFront(renderer, camera, lantern.group);
  const arm = (armModel ?? hand)?.root, showArm = ahead.hold(arm ? [arm] : []);
  await firstPicture; // (its shaders and the lantern's are heavy ones: they come after all that the first picture waits for)
  await readied(world.outdoor, ahead.list(world.outdoor, [lantern.group]), ...gently).finally(() => (showLantern(), showArm()));
  mark('arm ready');
})().finally(() => opening.armed(state.t)); // (whatever happened to it: the lantern must come up)
{
  const add = lantern.addSeed;
  lantern.addSeed = (c) => (add(c), keepInFront(renderer, camera, lantern.group));
}
const sound = new Sound();

/* ── sparks for the waking ── */
const SPARKS = 140;
const sparkPos = new Float32Array(SPARKS * 3);
const sparkVel = [];
const sparks = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sparkPos, 3)),
  new THREE.PointsMaterial({ map: glowTex, color: new THREE.Color(3, 1.9, 0.8), size: 0.038, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
);
sparks.frustumCulled = false;
scene.add(sparks);
let sparkAge = -1;
// the way, shown while you remember yourself: a slender column of light, brightest low down, gone at the top
const beamTexture = () => {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 256;
  const g = c.getContext('2d');
  const d = g.createImageData(64, 256);
  for (let y = 0; y < 256; y++) {
    const up = 1 - y / 255; // 0 at the foot
    const tall = Math.min(1, up / 0.06) * Math.pow(1 - up, 1.6);
    for (let x = 0; x < 64; x++) {
      const u = Math.abs((x - 31.5) / 32);
      const a = (Math.exp(-u * u * 150) + 0.32 * Math.exp(-u * u * 14)) * Math.max(0, 1 - u) * tall;
      d.data.set([255, 255, 255, Math.round(255 * Math.min(1, a))], (y * 64 + x) * 4);
    }
  }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
const guide = new THREE.Sprite(new THREE.SpriteMaterial({ map: beamTexture(), color: new THREE.Color(2.4, 1.6, 0.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }));
guide.renderOrder = 10;
behindTheHand(renderer, guide);
scene.add(guide);

/* ── state ── */
const player = { pos: START.clone(), vel: new THREE.Vector3(), push: new THREE.Vector3(), yaw: 0, pitch: -0.04, stride: 0, lastStep: 0, gait: 0, ground: 0, breath: 0 };
const longWay = createLongWay(), touching = createTouch(), wayRound = createWayRound(), forgetting = createForgetting(), sleep = createSleep(), turn = createTurn(), asks = createAsks(), asksHer = createAsks(), asksLamp = createAsks(); // (acts.js, asks.js)
const state = { both: 0, said: null, goalFar: 0, guideClear: 1, carried: [1, 1, 1], stone: null, card: 0, pressAt: -99, yawWas: null, lotusDone: false, gems: 0, cut: false, towerDone: false, aimed: null, doorsOpen: false, doorsAt: 0, passed: [false, false, false, false], prevAlong: null, hollow: 0, forestDone: false, free: false, goalText: '', goalUntil: 0, started: false, presence: 1, sleep: 0, asleepFor: 0, raise: 0, raiseVel: 0, breathing: 0, ended: false, t: 0, lastBeat: 0 };
const keys = {};
let mouseDown = false;
/** A line of its own for a while, before what to do next: what has just happened. */
const say = (text, sec = 5) => (state.said = { text, until: state.t + sec });
/* Things that happen a little later run on the game's own clock, not the wall clock,
   so they stay in order when the tab is hidden, the frame rate drops, or a test steps the game. */
const pending = [];
const later = (sec, fn) => pending.push({ at: state.t + sec, fn });
/* Things that wait for the picture to catch up: they run once n more frames have gone by. A place just
   arrived at may have shaders to build on its first frame, and that frame can take a second or more
   on a phone; the dark is lifted only after it, not over a picture of the place just left. */
const waiting = [];
const afterFrames = (n, fn) => waiting.push({ n, fn });

/* ── the start, the hands, the words and the menu (each in its own small file) ── */
const opening = createOpening();
const words = createWords({ touch: TOUCH });
const maskWords = createMaskWords();
let leaving = false; // starting over: the page being left must not save its place again
let paused = false; // the menu is open: nothing moves, nothing sounds
let stale = false; // the window changed its shape meanwhile: one picture is due
const playing = () => state.started && !state.ended && !paused;

/** Turns the view, in radians. */
const look = (dx, dy) => {
  if (!playing() || state.sleep > 0.5) return;
  player.yaw -= dx;
  player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - dy));
};
/** The lantern asked up, or let down. */
const light = (on) => {
  if (on && !playing()) return;
  mouseDown = on;
  if (!on) return;
  state.vain = state.t - state.pressAt < 3 && !state.working ? (state.vain || 0) + 1 : 1; // raised again and again, for nothing
  state.pressAt = state.t; // when the lantern was raised: the lotus judges your timing by it
  lookToward();
};
/*
 * How far the raised light reaches (metres): as far as a thing looks near enough to raise it to. Whoever raised it
 * at a stone that filled the narrow window, or at the great hollow, from a few steps too far got no answer at all.
 */
const REACH = 8.5, GLIMPSE = 12; // a stone: read from here; from further off its words only begin, and ask you nearer
const OFFERING = 12; // from the middle of the rings: finale.js takes the three acts within this
const CALL = 13; // the companion is stopped from here (and woken close by)
const HOLLOW = 25; // from anywhere past the last root: it stands before you there, and fills an upright picture
/** In an upright picture what you look at comes to stand a little to the left: on the right the lantern would hide it. */
const asideOf = () => (camera.aspect < 1 ? Math.atan(0.2 * Math.tan((camera.fov * Math.PI) / 360) * camera.aspect) : 0);
/** How far to the left of where you look a place lies (radians; to the right is less than nothing). */
const bearing = (p) => {
  const a = Math.atan2(player.pos.x - p.x, player.pos.z - p.z) - player.yaw;
  return Math.atan2(Math.sin(a), Math.cos(a));
};
/** Whether you stand before the hollow's mouth, which looks down the water, and not beside the trunk. */
const beforeHollow = () => {
  const F = world.forest, x = player.pos.x - F.doorPos.x, z = player.pos.z - F.doorPos.z;
  return x * F.out.x + z * F.out.z > 0.42 * Math.hypot(x, z);
};
/** The eyes stay with someone who may still be walking, unless you have just looked elsewhere yourself. */
const stayWith = (p) => {
  const off = bearing(p) - asideOf();
  if (state.t - (state.lookedAt || 0) < 0.6) return;
  if (turn.on) turn.aim(player.yaw + off);
  else if (Math.abs(off) > 0.15) turn.to(player.yaw + off, 0.02, { at: state.t, rate: 1.4, slack: 0.07 });
};
/**
 * Raising the light by something it can work on, the eyes go to it, unhurried: it need not be aimed at. Looking or
 * a quick turn of your own ends that (a hand that only trembles on the button does not).
 */
const lookToward = () => {
  const c = sleepers.companion, F = world.forest;
  let best = null;
  const aside = asideOf(), half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
  const offer = (p, reach, high, wide = 1.5, by = 0) => {
    const d = Math.hypot(p.x - player.pos.x, p.z - player.pos.z);
    const yaw = Math.atan2(player.pos.x - p.x, player.pos.z - p.z) - by;
    const off = Math.abs(Math.atan2(Math.sin(yaw - player.yaw), Math.cos(yaw - player.yaw)));
    if (d < reach && off < wide && (!best || off < best.off)) best = { yaw, off, pitch: Math.atan2(high - player.ground - 1.66, Math.max(1, d)) };
  };
  if (world.outdoor.visible) {
    // (near by also what is beside you; further off only what you see)
    for (const s of world.steles) if (!s.read && s.face > 0.3) offer(s.pos, GLIMPSE, s.pos.y, s.d < 7 ? 1.5 : half, aside);
    if (c.awake <= 0 && state.gems >= gemsNeeded()) offer(c.pos, CALL, player.ground + 1.45, 1.5, aside);
    if (state.doorsOpen && !F.solved && state.passed.every(Boolean) && beforeHollow()) offer(F.doorPos, HOLLOW + 1, player.ground + 2.2, 1.5, aside);
  } else if (world.interior.contains(player.pos)) {
    // (a mask only when it is nearly aimed at: finding them is the player's part. Or the one you were just shown)
    const N = state.maskNext, shown = N && !N.faced && state.t - (state.shownAt ?? -9) < 3 && state.t - (state.lookedAt || 0) > 0.6;
    for (const S of shown ? [N] : world.interior.special) if (!S.faced) offer(S.m.getWorldPosition(_lp), world.interior.reach, _lp.y, shown ? 1.5 : TOUCH ? 0.42 : 0.32, aside);
  } else if (world.lotusIn.contains(player.pos)) {
    // (whoever walked past the waiting lamp is asked to keep its time: so they see it)
    const L = world.lotusIn.trial;
    const lamp = world.lotusIn.lampWorld(L.active < 7 ? L.active : 0), off = bearing(lamp);
    // (in view, and not behind the lantern: the view stays with the player, and with the beat)
    if (!L.done && !(off < 0.85 * half && off > (aside ? -0.2 : -0.6) * half)) offer(lamp, world.lotusIn.reach, 1.25, Math.PI, aside);
  }
  if (best && (best.off > 0.06 || Math.abs(best.pitch - player.pitch) > 0.08)) turn.to(best.yaw, best.pitch, { at: state.t + 0.15, rate: 1.7, slack: 0.07 });
};
/** What the raised light is held out to and does not reach: a stone, the one on the gold thread, a mask, a lamp. (`on`: metres nearer than need be) */
const tooFarFor = (on) => {
  const c = sleepers.companion, I = world.interior, L = world.lotusIn;
  const far = (p, from, till) => {
    const d = Math.hypot(p.x - player.pos.x, p.z - player.pos.z);
    return d > from - on && d < till && Math.abs(bearing(p)) < 0.9 ? p : null;
  };
  if (I.contains(player.pos)) return !state.aimed && state.maskNext && !state.maskNext.faced ? far(state.maskNext.m.getWorldPosition(_lp), I.reach - 1, 60) : null;
  if (L.contains(player.pos)) {
    // (a tap on the beat is not a light held out; and in the drift the lamp is not what is asked for)
    const T = L.trial, lamp = L.lampWorld(T.active < 7 ? T.active : 0);
    const flower = Math.hypot(L.centre.x - player.pos.x, L.centre.z - player.pos.z);
    return T.done || T.phase === 'drift' || state.t - state.pressAt < 0.8 ? null : far(lamp, L.reach, Math.min(16, flower + 1));
  }
  if (!world.outdoor.visible) return null;
  if (finale.phase) return far(finale.mark, OFFERING - 1.5, 60);
  if (state.gems >= gemsNeeded()) return c.awake <= 0 ? far(c.pos, 4.8, CALL) : null;
  const s = state.before;
  return s && !s.read && s.d > REACH - on ? s.pos : null;
};
/**
 * On an upright phone the lantern hangs where the right thumb lies, so it is itself the light's button: a ring round
 * its glass, and Remember beside it on the dark water (index.html, body.atlantern). Found once for each shape of the
 * window, as the lantern hangs at rest. A phone held sideways has room for two buttons beside it.
 */
let ringedFor = '';
const ringTheLantern = () => {
  const shape = `${innerWidth}x${innerHeight}`;
  if (shape === ringedFor || !opening.over || state.raise > 0.01 || player.gait > 0.02 || state.reading > 0.02) return;
  ringedFor = shape;
  const upright = camera.aspect < 0.8, up = Math.tan((camera.fov * Math.PI) / 360);
  document.body.classList.toggle('atlantern', upright);
  if (!upright) return;
  const f = lantern.flameAt;
  document.body.style.setProperty('--lx', `${((0.5 - f.x / f.z / up / camera.aspect / 2) * innerWidth).toFixed(1)}px`);
  document.body.style.setProperty('--ly', `${((0.5 + f.y / f.z / up / 2) * innerHeight).toFixed(1)}px`);
};
const input = createInput({ canvas: renderer.domElement, touch: TOUCH, keys, settings, playing, listening: () => state.started && !paused, look, light, menu: () => pause(true) });
const { lock, move: touchMove } = input;
const teach = createTeach({ touch: TOUCH, input, settings, saveSettings });

let tasteUntil = 0; // the menu's bell may ring until then
/* The sound stands still with the game. (A phone lets it go on again only at a touch: see `hear` below.) */
const hear = () => {
  const c = sound.ctx;
  if (!c) return;
  if ((paused && performance.now() > tasteUntil) || document.hidden) c.suspend?.()?.catch?.(() => {});
  else if (c.state !== 'running') c.resume?.()?.catch?.(() => {});
};
for (const e of ['touchend', 'mouseup', 'keyup']) addEventListener(e, () => state.started && hear());
/* (an iPhone takes the sound away for a call or an alarm, without hiding the page, and says when that is over) */
const listenOn = () => sound.ctx && (sound.ctx.onstatechange = () => state.started && sound.ctx.state !== 'running' && hear());
/* The screen stays lit while you play: some of it is watching, without a touch. */
let awakeLock = null;
const stayAwake = async () => {
  if (!VISIT || document.hidden || (awakeLock && !awakeLock.released)) return;
  try {
    awakeLock = await navigator.wakeLock?.request('screen');
  } catch {}
};

const menu = createMenu({
  touch: TOUCH,
  onOpen: () => {
    paused = true;
    input.release();
    document.exitPointerLock?.();
    keepPlace();
    hear();
  },
  onClose: () => {
    paused = false;
    lock();
    hear();
    stayAwake();
  },
  // (one bell, so that the loudness is chosen by ear)
  onSound: (v) => {
    sound.volume?.(v);
    if (performance.now() < tasteUntil - 1900) return;
    tasteUntil = performance.now() + 2200;
    // (it can only be asked for when the sound goes again)
    Promise.resolve(sound.ctx?.resume?.()).then(() => sound.bell(hz(0), 0.09, 1.6, 0.05), () => {});
    setTimeout(hear, 2250); // (the wall's clock: the game's stands still here)
  },
  onChapter: (level) => {
    chooseChapter(level);
    location.href = location.pathname;
  },
  onRestart: () => {
    leaving = true;
    forgetPlace();
    location.href = location.pathname; // from the very beginning (and without any test jumps)
  },
});
const pause = (on) => {
  if (on && !playing()) return;
  menu.toggle(on, state.goalText ? inHand(state.goalText, TOUCH) : '');
};

/* H, P or Esc: the menu, and back. The browser takes Esc to give the mouse back, so losing it opens the menu too. */
addEventListener('keydown', (e) => {
  if (!state.started || state.ended || e.repeat || e.metaKey || e.ctrlKey) return;
  if (e.code === 'KeyH' || e.code === 'KeyP' || e.code === 'Escape') pause(!paused);
});
document.addEventListener('pointerlockchange', () => {
  document.body.classList.toggle('locked', input.locked());
  if (!input.locked()) pause(true);
});
renderer.domElement.addEventListener('click', () => {
  if (playing() && !input.locked()) lock();
});
$('tPause').addEventListener('click', () => pause(true));
/* Gone to another tab, or the phone was put away: the game waits, and is saved. */
document.addEventListener('visibilitychange', () => {
  if (!VISIT || !state.started) return;
  if (document.hidden) {
    keepPlace();
    pause(true);
    input.release();
  } else stayAwake();
  hear();
});
addEventListener('pagehide', () => VISIT && state.started && keepPlace());

/** Play begins. known: the player comes back to a place, and needs no teaching. */
const begin = (known = false) => {
  if (state.started) return;
  state.started = true;
  state.goalUntil = state.t + 8; // (its time ran out behind the title)
  $('start').classList.add('hidden');
  document.activeElement?.blur?.();
  sound.start();
  sound.volume?.(settings.sound);
  hear();
  stayAwake();
  state.knowsBoth = settings.both;
  if (VISIT) teach.begin(state.t, known);
};

// (not before the first picture is up: until then the mark is still turning)
let ready = DEBUG && !VISIT, entering = false;
let bound = false; // for a later place, and not there yet: no song begins on the way
let landed = 0; // (and for some seconds after it the forest is still closing in)
/** From the title into the game. where: a level's name, a saved place, or nothing for the beginning. */
const enter = (where = null) => {
  if (!ready || state.started || entering) return;
  lock();
  sound.start(); // (now, while the browser counts this as the player's own press)
  listenOn();
  if (!where || where === 'plain') {
    opening.wake(state.t);
    begin();
    return;
  }
  entering = bound = true;
  $('start').classList.add('hidden');
  $('fade').style.opacity = '1';
  later(0.8, () => {
    if (typeof where === 'string') jumpTo(where);
    else takeUp(where);
    bound = false;
    landed = state.t;
    {
      const F = world.forest, x = player.pos.x - F.pos.x, z = player.pos.z - F.pos.z, along = Math.max(0, Math.min(95, x * F.out.x + z * F.out.z));
      song.song = Math.hypot(x - along * F.out.x, z - along * F.out.z) < 41 ? 'forest' : 'plain'; // (as in world.js, which comes to it slowly)
    }
    showLate();
    opening.skip();
    shadowTick = 0;
    // (on a first visit nothing of this place has been drawn yet: the page stood still for it, five seconds in all, and
    // half of that after the dark had lifted. Now it is made ready in the dark, which says so if it takes a while)
    state.noRender = world.noRender = true;
    $('fade').classList.add('wait');
    afterFrames(1, () =>
      Promise.race([readyHere(), new Promise((go) => setTimeout(go, 12000))])
        .catch((e) => console.warn('this place could not be made ready ahead', e))
        .then(() => {
          state.noRender = world.noRender = false;
          $('fade').classList.remove('wait');
          begin(typeof where !== 'string'); // (a chapter chosen on a first visit still teaches the hands)
          afterFrames(2, () => ($('fade').style.opacity = '0'));
        }),
    );
  });
};
const saved = VISIT ? loadPlace() : null;
if (saved) {
  $('wakeWord').textContent = 'Continue';
  $('where').textContent = NAMES[saved.at];
  document.body.classList.add('saved');
  document.querySelector('#levels [data-level=plain]').textContent = 'From the beginning';
}
// (a press just beside a chapter's name is not a press on Continue)
$('start').addEventListener('click', (e) => e.target.closest('#levels') || enter(saved));
addEventListener('keydown', (e) => {
  if ((e.code !== 'Space' && e.code !== 'Enter') || e.repeat || e.target.closest?.('button')) return;
  if (!state.started) enter(saved);
  else if (state.ended) state.card ? closeCard() : $('again').click();
  else return;
  e.preventDefault();
});
$('again').addEventListener('click', () => {
  state.card = 0;
  // the end card is only a pause: the plain stays open to explore, with the companion awake
  $('end').classList.add('hidden');
  document.activeElement?.blur?.();
  state.ended = false;
  state.free = true;
  if (world.cutscene.active) {
    // out of the thread scene, and out of the tower: you come to yourself on the plain, before the lotus's avenue
    travel(new THREE.Vector3(0, 0, -84), 0, {
      then: () => {
        world.cutscene.stop(camera);
        state.cut = false;
        lantern.group.visible = true;
        const c = sleepers.companion;
        c.free = new THREE.Vector3(-2.6, 0, -93);
        c.goal = new THREE.Vector3(-4, 0, -138); // to the lotus's door
      },
    });
  }
  lock();
});
/*
 * The card between two levels: a few words over the living picture. It closes itself, or at any press, and keeps
 * the mouse; nothing turns behind it.
 */
const card = (title, small, prompt) => {
  $('endTitle').textContent = title;
  $('endSmall').textContent = small;
  $('endPrompt').textContent = prompt;
  $('again').textContent = 'Continue';
  $('end').classList.add('brief');
  state.ended = true;
  $('end').classList.remove('hidden');
  const shown = (state.card = state.t);
  later(6.5, () => state.card === shown && closeCard());
};
const closeCard = () => {
  if (!state.card || state.t - state.card < 1.2) return;
  state.card = 0;
  state.cardAt = state.t; // (the woken root waits a moment after it, so that its words are read)
  state.goalUntil = state.t + readTime(state.goalText); // (its time ran out behind the card)
  $('again').click();
};
for (const e of ['keydown', 'mousedown', 'touchstart']) addEventListener(e, (ev) => !ev.repeat && closeCard());

const fit = () => {
  // (a pane folded away has no size: nothing can be reckoned with that, and what turns the view would keep the nonsense)
  if (!innerWidth || !innerHeight) return;
  camera.aspect = innerWidth / innerHeight;
  camera.fov = fieldOfView(camera.aspect);
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  rescale();
  post.resize();
  stale = true;
};
addEventListener('resize', fit);
// (a phone turned on its side may tell its new size only a moment after saying that it turned)
addEventListener('orientationchange', () => setTimeout(fit, 350));

/* ── physics: heightfield ground, circle colliders, soft pushes from sleepers ── */
const READ_FROM = 3.2; // metres from a stone's middle
const collide = (p) => {
  if (world.lotusIn.contains(p)) {
    world.lotusIn.collide(p);
    return;
  }
  // inside the tower its own walls, piers and dais hold you
  if (world.interior.contains(p)) {
    world.interior.collide(p);
    return;
  }
  for (const c of world.colliders) {
    const dx = p.x - c.x;
    const dz = p.z - c.z;
    const d = Math.hypot(dx, dz);
    const min = c.r + 0.35;
    if (d < min && d > 1e-4) {
      p.x = c.x + (dx / d) * min;
      p.z = c.z + (dz / d) * min;
    }
  }
  // before a carved face you come to a halt where its words can be read whole, not with your nose to the stone
  for (const s of world.steles) {
    const dx = p.x - s.pos.x, dz = p.z - s.pos.z, d = Math.hypot(dx, dz);
    if (d > READ_FROM || d < 1e-4) continue;
    const min = 1.45 + (READ_FROM - 1.45) * THREE.MathUtils.smoothstep(Math.abs(dx * s.facing.x + dz * s.facing.z) / d, 0.45, 0.85);
    if (d < min) {
      p.x = s.pos.x + (dx / d) * min;
      p.z = s.pos.z + (dz / d) * min;
    }
    if (d < min + 0.08 && !s.read && Math.abs(dx * s.facing.x + dz * s.facing.z) > 0.6 * d) state.beforeWords = state.t;
  }
  const sp = sleepers.positions;
  for (let i = 0; i < sleepers.count; i++) {
    const dx = p.x - sp[i * 2];
    const dz = p.z - sp[i * 2 + 1];
    const d2 = dx * dx + dz * dz;
    if (d2 < 0.5 && d2 > 1e-6) {
      const d = Math.sqrt(d2);
      p.x = sp[i * 2] + (dx / d) * 0.71;
      p.z = sp[i * 2 + 1] + (dz / d) * 0.71;
    }
  }
  const r = Math.hypot(p.x, p.z);
  // far enough to walk into the forest, up to the tower's dais and the lotus
  if (r > 188) {
    p.x *= 188 / r;
    p.z *= 188 / r;
  }
};

/* ── the diamonds: one for each teaching stone of the plain read with the raised lantern ── */
const gemsNeeded = () => world.steles.filter((s) => s.required).length;
// the stones can be read in any order; the guide points to the nearest one still unread
const counts = (s) => s.required || !!s.counts;
/** The next stone to go to: the nearest, but one you see before a little nearer one that you do not; kept while you remember yourself. */
let nextStone = null;
const nearestUnread = () => {
  if (nextStone && !nextStone.read && state.breathing > 0.2) return nextStone;
  nextStone = null;
  for (const s of world.steles) if (counts(s) && !s.read && (!nextStone || s.far < nextStone.far)) nextStone = s;
  return nextStone;
};
const drawGems = (pop) => words.gems(gemsNeeded(), state.gems, pop);
drawGems(false);

/*
 * The song, frame by frame (songs.js): whose it is, how far things are there (it opens with them), how much of it there
 * is just now, and the lotus's heartbeat where it goes with that. It is silent in the thread scene and in the lake's
 * silence, and draws back where the ending has its own scale to climb.
 */
const song = { song: 'plain', done: 0, rest: 1, heart: null, lean: 0 };
const songNow = (inside, inLotus) => {
  const t = state.t, I = world.interior.trial, L = world.lotusIn.trial, end = finale.phase;
  const wood = world.forestAmt > (song.song === 'forest' ? 0.35 : 0.5) || (song.song === 'forest' && t - landed < 6);
  song.song = state.lotusDone ? 'ending' : state.towerDone || inLotus ? 'lotus' : inside ? 'tower' : wood ? 'forest' : state.forestDone ? 'tower' : 'plain';
  // the stones; the roots crossed, and the tree; the masks; the lamps; the three acts, and all given back
  if (song.song === 'plain') song.done = state.doorsOpen ? 1 : (0.9 * state.gems) / gemsNeeded();
  else if (song.song === 'forest') song.done = world.forest.solved ? 1 : 0.2 * state.passed.filter(Boolean).length;
  else if (song.song === 'tower') song.done = I.count / world.interior.special.length;
  else if (song.song === 'lotus') song.done = !inLotus ? 0 : L.done ? 1 : L.active / 8;
  else song.done = end >= 4 ? 1 : end === 3 ? 0.6 : end === 2 ? 0.2 * (finale.acts[0] + finale.acts[1] + finale.acts[2]) : 0;
  const still = state.cut || (inLotus && L.phase === 'silence') || t < (state.songFrom ?? 0);
  song.rest = still ? 0 : state.walk || end === 3 ? 0.45 : state.ended && end >= 7 ? 0.55 : 1;
  song.heart = song.song !== 'lotus' ? null : !inLotus ? t % BEAT : L.phase === 'beat' || L.done ? (t - L.beatOrigin) % BEAT : null;
  song.lean = inLotus && L.phase === 'drift' ? L.lean : 0;
  return song;
};

/* ── moving between places: fade to black, move, fade back ── */
/** light: the colour of the light walked into (without it, the dark). then: called while nothing is seen. */
const travel = (to, yaw, { light = '#000', then = null } = {}) => {
  state.fading = true;
  turn.stop();
  $('fade').style.background = light;
  $('fade').style.opacity = '1';
  sound.cue('gone');
  later(0.75, () => {
    player.pos.set(to.x, 0, to.z);
    player.vel.set(0, 0, 0);
    player.push.set(0, 0, 0);
    player.yaw = yaw;
    player.pitch = 0.02;
    state.prevAlong = state.yawWas = null;
    then?.();
    shadowTick = 0;
    afterFrames(2, () => {
      $('fade').style.opacity = '0';
      later(0.9, () => {
        state.fading = false;
        $('fade').style.background = '#000';
      });
    });
  });
};
/**
 * The lotus is done: out onto the plain, at the avenue's mouth. You see the flower burning first; then, unless you
 * move or look for yourself, the view turns slowly to where the sleepers walk.
 */
const HOME = new THREE.Vector3(0, 0, -100), LOTUS_DOOR = new THREE.Vector3(0, 0, -144);
const comeHome = () => {
  state.lotusDone = true;
  const c = sleepers.companion;
  // she stands before the flower, and then walks back beside you
  c.free = new THREE.Vector3(-3, 0, HOME.z - 6);
  c.goal = null;
  later(5, () => (c.goal ??= new THREE.Vector3(-4.5, 0, 3)));
  turn.to(Math.PI, 0.02, { at: state.t + 3.4, rate: 0.8 }); // (also under one who walks on at once: they went on among the towers, away from everything)
};
/** What to do at the waiting lamp; from the third on, in fewer words. */
const lotusLine = (n, T) => (n < 2 ? `Each time a ring of fire reaches the lamp, raise your light. (${T.hits} of 3)` : `${NOTES[n][0]}: with the beat. (${T.hits} of 3)`);
const leaveLotus = () => {
  if (state.lotusDone) return; // (walked out by the lane before it carried you)
  state.lotusDone = true;
  travel(HOME, 0, { then: comeHome });
  later(0.9, () => finale.start(state.t));
};

/* ── the forest chapter: the breathing roots across the path, and the hollow ── */
const _rel = new THREE.Vector3(), _fr = new THREE.Vector3();
const forestFrame = () => {
  const F = world.forest;
  _rel.subVectors(player.pos, F.pos);
  return { F, along: _rel.dot(F.out), acr: _rel.dot(F.across) };
};
const forestPath = (dt) => {
  const { F, along: a0, acr } = forestFrame();
  let along = a0;
  const prev = state.prevAlong ?? along;
  if (Math.abs(acr) < F.gateHalfWidth) {
    for (const G of F.gates) {
      // remembering yourself before a root calms it: it sinks, and stays down a while
      if (state.breathing > 0.5 && Math.abs(along - G.along) < 9) G.calm = state.t + 4;
      if (G.up < 0.2 || Math.abs(along - G.along) > 4.4) continue;
      // a raised wall of roots: you stay on the side you came from, a step back from it, wherever it reaches out
      // to you. (If it rises under you it carries you back softly.)
      const s = prev >= G.along ? 1 : -1;
      const short = G.keep(s, acr) - (along - G.along) * s;
      if (short > 0) {
        along += s * Math.min(short, 6 * dt);
        const into = -s * player.vel.dot(F.out);
        if (into > 0) player.vel.addScaledVector(F.out, s * into);
        // the roots answer whoever leans on them: they tighten, creak, and the water trembles at their feet
        if (into > 0.3) {
          F.pushed(G, acr);
          state.leaning = state.t; // (and the line says at once what can be done)
          if (state.t > (G.creakAt || 0)) {
            G.creakAt = state.t + 2.6;
            sound.root(true, 0.55);
            _lp.copy(F.pos).addScaledVector(F.out, G.along + s * 0.9).addScaledVector(F.across, acr);
            world.waterObj.drop(_lp.x, _lp.z, 0.5, 1.2);
          }
        }
      }
    }
  }
  if (along !== a0) player.pos.copy(F.pos).addScaledVector(F.out, along).addScaledVector(F.across, acr);
  if (state.doorsOpen && !F.solved) {
    // Going past a root toward the tree counts, whether through it or by the bank, and in any order: nobody
    // is sent back. Whoever stands at the pool has come the whole way.
    const pool = Math.hypot(player.pos.x - F.doorPos.x, player.pos.z - F.doorPos.z) < 14;
    let crossed = -1;
    F.gates.forEach((G, k) => {
      if (!state.passed[k] && (pool || (Math.abs(acr) < 30 && prev > G.along && along <= G.along))) crossed = k;
    });
    if (crossed >= 0) {
      for (let k = 0; k <= crossed; k++) state.passed[k] = true;
      state.gateAt = state.t;
      sound.cue('gate' + crossed);
      F.crossed(crossed); // the wood behind you wakes as far as here
      // the water answers from bank to bank
      if (!pool) world.waterObj.ring(player.pos.x, player.pos.z, 2.6, 0.8);
    }
    // the roots are heard, so that their time can be learnt with the eyes elsewhere
    for (const G of F.gates) {
      const high = G.up > (G.high ? 0.75 : 0.3);
      if (high !== !!G.high) {
        G.high = high;
        sound.root(high, Math.max(0, 1 - Math.hypot(along - G.along, acr) / 26));
      }
    }
  }
  state.prevAlong = along;
  if (state.doorsOpen && !F.solved) leadIn(F, along, acr);
  else {
    sleepers.companion.brisk = 0; // (the quick step is for a phone's forest only)
    if (state.leadKey) (state.leadKey = null), (state.leadDirect = false);
  }
};
/**
 * The companion shows how it is done (the moving centre learns by imitation): she waits before the next root, goes
 * over when it has just sunk, and turns round on the other side to wait for you.
 */
const _cp = new THREE.Vector3();
const mouthSide = () => (camera.aspect < 1 ? -2.2 : 3.5); // (where she waits before the wood: seen from the plain, clear of the lantern)
const leadIn = (F, along, acr) => {
  const c = sleepers.companion;
  if (!c.free || c.awake < 1) return;
  // (she keeps to the left of the way: on the right the lantern and the arm would hide her)
  // (an upright picture is narrow: there she stands nearer the middle of the way, and a little further on, or she would
  // wait outside it. She keeps beside the player's own line, sets off sooner, and goes over quicker, so as to stay ahead)
  const upright = camera.aspect < 1, beside = Math.max(-3.6, Math.min(2.4, acr - 0.8)), over = upright ? beside : -2.3, on = upright ? 6.5 : 4.2;
  const here = along < (upright ? 102 : 97) && Math.abs(acr) < 30;
  let key = 'mouth', to = 88, side = mouthSide(), direct = false;
  if (here) {
    const G = F.gates.find((g) => g.along < along);
    const at = _cp.subVectors(c.free, F.pos).dot(F.out);
    if (!G) (key = 'pool'), (to = upright ? 16 : 17.5), (side = upright ? beside - 0.4 : -3.4);
    else if (at < G.along - 0.5 && at > G.along - 9) (key = 'past' + G.k), (to = G.along - on), (side = over), (direct = at > G.along - 3.4);
    else if ((G.up < 0.12 && G.left > 0.8 && at < G.along + 4.5) || (state.leadKey === 'over' + G.k && G.up < 0.2)) (key = 'over' + G.k), (to = G.along - on), (side = over), (direct = true);
    else (key = 'before' + G.k), (to = G.along + (upright ? 1.9 : 2.7)), (side = upright ? beside : -2.4);
  }
  c.brisk = upright ? 2.9 : 0;
  state.leadDirect = direct; // (straight over: not round the root, as she would walk round a stone)
  // (on her way there she still keeps by the player's line, wherever they go on the water)
  if (key === state.leadKey) return void (upright && here && c.goal && !c.arrived && c.goal.copy(F.pos).addScaledVector(F.out, to).addScaledVector(F.across, side));
  state.leadKey = key;
  c.goal = F.pos.clone().addScaledVector(F.out, to).addScaledVector(F.across, side);
};
const flight = createFlight();
scene.add(flight.sparks);
/** A light leaves `from` (`size` metres wide) and comes to the lantern in `sec` seconds; then something happens. */
const fly = (from, color, sec, then, size = 1.3) => flight.start(from, color, sec, then, size, camera.position);
/** The seed of a finished level joins the flame. */
const seedHome = () => {
  lantern.addSeed(flight.color.clone());
  sound.cue('seed');
};
const _lp = new THREE.Vector3();
const _lampCol = new THREE.Color();
const _crowdCol = new THREE.Color();
const _sp = new THREE.Vector3();
// the end of the game: a line of Gurdjieff's and the credits the project owes
const FINAL_LINE = 'Remember yourself always and everywhere.<br><span style="opacity:0.7;letter-spacing:0.3em">G. I. Gurdjieff</span>';
const CREDITS = [
  'A game by Soul Spiral Studio',
  'Scanned people: Renderpeople (Nathan, Sophia)',
  'The Moon: NASA Scientific Visualization Studio, LRO colour mosaic',
  'Built with three.js',
].join('<br>');

const lastCard = createLastCard({
  again: () => {
    leaving = true; // (else, pressed at once, the title offered to go on with the ending)
    forgetPlace();
    location.reload();
  },
  chapter: (level) => {
    chooseChapter(level);
    location.href = location.pathname;
  },
  // back among the woken: out of the light, and they are looking at you
  stay: () => {
    lock();
    state.ended = false;
    state.free = true;
    player.pos.set(0, 0, -87);
    player.vel.set(0, 0, 0);
    player.yaw = Math.PI;
    player.pitch = 0.02;
    state.yawWas = null;
    finale.stay();
    state.goalUntil = state.t + 12;
    if (sleepers.companion) sleepers.companion.goal = new THREE.Vector3(-2.2, 0, -84);
    afterFrames(2, () => Object.assign($('fade').style, { transition: 'opacity 3s', opacity: '0' }));
    later(3.1, () => Object.assign($('fade').style, { background: '#000', transition: '' }));
  },
});
/* ── autofocus: the distance to whatever is at the centre of the view ── */
const _fd = new THREE.Vector3();
let focusDist = 10;
const autofocus = (dt) => {
  camera.getWorldDirection(_fd);
  const o = camera.position;
  let best = Infinity;
  // sleepers: a cylinder around each body
  const sp = sleepers.positions;
  for (let i = 0; i < sleepers.count; i++) {
    const vx = sp[i * 2] - o.x;
    const vz = sp[i * 2 + 1] - o.z;
    const vy = -0.5;
    const t = vx * _fd.x + vy * _fd.y + vz * _fd.z;
    if (t < 0.8 || t > best) continue;
    const px = vx - _fd.x * t, py = vy - _fd.y * t, pz = vz - _fd.z * t;
    if (px * px + pz * pz < 0.45 && Math.abs(py) < 1.0) best = t;
  }
  // stones and monuments: vertical cylinders
  const l2 = Math.hypot(_fd.x, _fd.z);
  if (l2 > 1e-3) {
    const dx = _fd.x / l2, dz = _fd.z / l2;
    for (const c of world.colliders) {
      const ox = c.x - o.x, oz = c.z - o.z;
      const tc = ox * dx + oz * dz;
      if (tc <= 0) continue;
      const d2 = ox * ox + oz * oz - tc * tc;
      if (d2 > c.r * c.r) continue;
      const th = (tc - Math.sqrt(c.r * c.r - d2)) / l2;
      if (th > 0 && th < best) best = th;
    }
  }
  // the ground or water, when looking down
  if (_fd.y < -0.01) best = Math.min(best, (o.y - 0.0) / -_fd.y);
  let target = Math.min(120, Math.max(1.6, best === Infinity ? 80 : best));
  // over the lotus's lake, keep the flower and the pillar sharp
  if (world.lotusIn.contains(o)) target = Math.max(25, target);
  // in the tower, on the mask in your light or before you, or else far down the hall
  if (world.interior.contains(o)) {
    target = 80;
    for (const S of world.interior.special) {
      const d = _lp.copy(S.m.position).add(world.interior.origin).sub(o).length();
      if (!S.faced && (S === state.aimed || _lp.dot(_fd) > 0.985 * d)) target = Math.min(target, Math.max(1.6, d));
    }
  }
  // ease, faster toward near things, like an eye
  focusDist += (target - focusDist) * (1 - Math.exp(-dt * (target < focusDist ? 6 : 3)));
  post.dof.uniforms.focus.value = focusDist;
};

/* ── loop ── */
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const _gaze = new THREE.Vector3();
const wish = new THREE.Vector3(), _was = new THREE.Vector3();
let last = performance.now();
let shadowTick = 0;
renderer.shadowMap.autoUpdate = false;

const tick = (now) => {
  // never negative: __g.step() can run the clock ahead of the next animation frame
  const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
  last = Math.max(last, now);
  state.t += dt;
  const t = state.t;
  for (let i = pending.length - 1; i >= 0; i--) {
    if (pending[i].at <= t) pending.splice(i, 1)[0].fn();
  }
  const active = state.started && !state.ended;

  /* input → desired motion */
  forward.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  right.set(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  wish.set(0, 0, 0);
  const controlled = state.sleep > 0.5;
  const yawWas = player.yaw, pitchWas = player.pitch;
  if (active && !controlled && !state.cut && !state.walk) {
    if (keys.KeyW) wish.add(forward);
    if (keys.KeyS) wish.sub(forward);
    if (keys.KeyD) wish.add(right);
    if (keys.KeyA) wish.sub(right);
    if (touchMove.mag > 0.12) {
      wish.addScaledVector(forward, -touchMove.y);
      wish.addScaledVector(right, touchMove.x);
    }
  }
  input.update(dt, active && !controlled && !state.cut && !state.walk, player.pitch);
  // (did the player look round by hand this frame, or walk? then nothing turns the view for them)
  // (null: set down somewhere else since the last frame)
  if (state.yawWas !== null && (player.yaw !== state.yawWas || player.pitch !== state.pitchWas || player.yaw !== yawWas || player.pitch !== pitchWas)) state.lookedAt = t;
  turn.update(player, t, dt, state.lookedAt === t, wish.lengthSq() > 0, Math.abs(player.yaw - (state.yawWas ?? player.yaw)) + Math.abs(player.pitch - (state.pitchWas ?? player.pitch)));
  {
    // the light held out to something that is some steps too far for it: your feet follow (any step of your own ends that)
    const to = active && !controlled && !state.cut && !state.walk && (!finale.phase || finale.phase === 2) && mouseDown && state.raise > 0.6 && wish.lengthSq() === 0 ? tooFarFor(state.drawn ? 0.7 : 0) : null;
    state.drawn = !!to;
    if (to) wish.subVectors(to, player.pos).setY(0);
  }
  if (finale.locked) wish.set(0, 0, 0); // the spiral and the star: watch (you can still look round)
  {
    // (looked round by hand: from then on the view is the player's own)
    if (finale.watching && state.lookedAt === t && state.yawWas !== null) state.ownLook = (state.ownLook || 0) + Math.abs(player.yaw - state.yawWas) + Math.abs(player.pitch - state.pitchWas);
    if (state.ownLook > 0.12) finale.release();
    const lift = finale.phase ? finale.tilt(camera.position, camera.fov) : null;
    if (lift !== null) player.pitch += (lift - player.pitch) * Math.min(1, dt * 0.8);
  }
  // as the lights leave the lantern the view is turned, gently, to where they go: the lotus (north)
  if (finale.turn) player.yaw += Math.atan2(Math.sin(-player.yaw), Math.cos(-player.yaw)) * Math.min(1, dt * 1.4);
  if (state.walk && !state.cut) {
    // walking into the last mask: steady, unhurried, eyes on it
    const W = state.walk;
    const want = Math.atan2(-(W.at.x - player.pos.x), -(W.at.z - player.pos.z));
    let dy = want - player.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    player.yaw += dy * Math.min(1, dt * 2.5);
    player.pitch += (0.12 - player.pitch) * Math.min(1, dt * 2);
    forward.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    wish.copy(forward);
  }
  const hurry = !controlled && !state.walk && (keys.ShiftLeft || keys.ShiftRight);
  if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(state.walk ? 1.1 : hurry ? HURRY : WALK);
  // the thumbstick walks slower when only pushed a little
  if (touchMove.mag > 0.12 && !controlled && !state.walk) wish.multiplyScalar(Math.max(0.35, touchMove.mag));
  // into the last mask: a good step at first, slower as it opens
  if (state.walk) wish.multiplyScalar(1.05 + 0.9 * THREE.MathUtils.smoothstep(Math.hypot(state.walk.at.x - player.pos.x, state.walk.at.z - player.pos.z), 6, 10));
  // asleep, you are walked: with the others, as they walk
  if (controlled && active && !state.walk && !state.cut) sleep.drift(player, wish, sleepers, world.outdoor.visible, dt);
  // straight on along a long way your own stride grows by itself
  const own = !controlled && !hurry && !state.walk;
  const longer = longWay({ dt, yaw: player.yaw, more: finale.phase && finale.phase < 6 ? 0.8 : 0.4,  far: world.outdoor.visible ? state.goalFar : 0, ahead: own && wish.dot(forward) > 0.9 * wish.length() && (touchMove.mag > 0.9 || (keys.KeyW && !keys.KeyS)) });
  if (own) wish.multiplyScalar(longer);
  // sleepers are walked round even when met head on
  let crowd = 0, close = Infinity;
  if (world.outdoor.visible) {
    const sp = sleepers.positions;
    for (let i = 1; i < sleepers.count; i++) {
      const d2 = (player.pos.x - sp[i * 2]) ** 2 + (player.pos.z - sp[i * 2 + 1]) ** 2;
      if (d2 < close) close = d2;
      if (d2 < 20 && sleepers.state[i]?.awake < 0.5) crowd++;
    }
  }
  const onward = wish.dot(forward); // (what is asked of the feet, before what stands in the way bends it)
  if (world.outdoor.visible && !state.walk && wayRound.ask(wish)) {
    // past the trees and the sleepers, before you are upon them
    for (const o of world.colliders) if (o.tree) wayRound.offer(o, o.x, o.z, o.r + 0.35, 1.5, 4.5, player.pos);
    const sp = sleepers.positions;
    if (!controlled) for (let i = 1; i < sleepers.count; i++) wayRound.offer(i, sp[i * 2], sp[i * 2 + 1], 0.35, 0.75, 2.4, player.pos);
    const o = wayRound.now;
    if (o !== null) wayRound.lead(wish, typeof o === 'number' ? _lp.set(sp[o * 2] - player.pos.x, 0, sp[o * 2 + 1] - player.pos.z) : _lp.set(o.x - player.pos.x, 0, o.z - player.pos.z), t);
    // (the plain ends in hills that were made to be seen from afar: nobody is led up them)
    const out = Math.hypot(player.pos.x, player.pos.z);
    if (out > 204) {
      _lp.set(player.pos.x / out, 0, player.pos.z / out);
      const off = wish.dot(_lp);
      if (off > 0) wish.addScaledVector(_lp, -off * THREE.MathUtils.smoothstep(out, 204, 216));
    }
  }
  touching.bend(wish, t, close < 0.8, !finale.phase && t - (state.beforeWords ?? -9) < 0.3);
  pace(player.vel, player.push, wish, dt);
  player.pos.addScaledVector(player.vel, dt);
  touching.meet(player.pos, player.vel, collide, t);
  forestPath(dt);
  const speed = player.vel.length();
  const moving = Math.min(1, speed / 2);

  /* presence: drains with movement, refills when you stop and remember yourself */
  const breathing = active && !controlled && keys.Space && speed < 0.6;
  state.breathing += ((breathing ? 1 : 0) - state.breathing) * (1 - Math.exp(-dt * 3));
  if (finale.phase) state.presence = 1; // in the ending nothing drains
  const cp = sleepers.companion;
  if (active && !controlled && state.asleepFor <= 0 && !state.cut && !state.walk && !state.fading) {
    const drain = forgetting.rate({
      dt, speed, hurry, crowd, yaw: player.yaw, pitch: player.pitch,
      friend: cp.awake > 0.9 && Math.hypot(player.pos.x - cp.pos.x, player.pos.z - cp.pos.z) < 8,
      taken: !!state.aimed && state.both < 0.5,
    });
    state.presence = Math.max(0, Math.min(1, state.presence + (breathing ? 0.3 : -drain) * dt));
    if (state.presence <= 0) {
      state.asleepFor = sleep.fall(player);
      sound.cue('asleep');
    }
  }
  if (state.asleepFor > 0 && active) {
    state.asleepFor -= dt;
    let hands = (mouseDown ? 1 : 0) + (touchMove.mag > 0.12 ? 1 : 0);
    for (const k in keys) if (keys[k]) hands++;
    // (a press of your own wakes you, and so does a friend who has reached you)
    const roused = sleep.pressed(hands, dt) || cp.reached || (keys.Space && state.asleepFor < 8.3); // (Space held is what the line asks for, also when the hold began as sleep came)
    cp.reached = false;
    if (roused || state.asleepFor <= 0) {
      // you wake where you have been walked to, facing where you faced
      state.asleepFor = 0;
      state.presence = roused ? 0.5 : 0.35;
      turn.to(sleep.yaw, sleep.pitch, { rate: 3 });
      sound.cue('awake');
      if (world.outdoor.visible) world.waterObj.ring(player.pos.x, player.pos.z, 1.4, 0.7);
      if (sleep.times === 1) say('You forgot yourself, and walked asleep. Nothing is lost, only time.', 6);
    }
  }
  const targetSleep = state.asleepFor > 0 ? 1 : 0;
  state.sleep += (targetSleep - state.sleep) * (1 - Math.exp(-dt * (targetSleep ? 2.2 : 5)));

  /* the lantern */
  const wantRaise = active && mouseDown && !controlled;
  // lifting is a movement of the arm, not a switch: it gathers speed, then settles (a critically damped spring)
  for (let n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n, i = 0; i < n; i++) {
    state.raiseVel += (((wantRaise ? 1 : 0) - state.raise) * 121 - 22 * state.raiseVel) * h;
    state.raise = Math.min(1, Math.max(0, state.raise + state.raiseVel * h));
  }

  /* attention two ways at once: the light held out, and yourself remembered. Whatever the light works on goes faster */
  state.both += ((state.raise > 0.6 && state.breathing > 0.5 && !controlled ? 1 : 0) - state.both) * (1 - Math.exp(-dt * 5));
  // (said once in a life, and never over what a mask or the lotus is saying)
  if (state.both > 0.8 && state.working && !state.knowsBoth && world.outdoor.visible) {
    state.knowsBoth = true;
    sound.cue('twoWays');
    if (!finale.phase) say('Two ways at once: out to what you see, and back to yourself.', 5);
  }
  if (state.knowsBoth && !settings.both) (settings.both = true), saveSettings();

  /* camera */
  const inside = world.interior.contains(player.pos);
  const inLotus = world.lotusIn.contains(player.pos);
  // on the plain you walk on the still water's surface, like the sleepers
  // (and in the forest, on its banks)
  const ground = inLotus ? 0 : inside ? world.interior.groundAt(player.pos) : Math.max(heightAt(player.pos.x, player.pos.z), world.forest.groundAt(player.pos.x, player.pos.z), world.lotus.groundAt(player.pos.x, player.pos.z), 0);
  // (steps are climbed, not jumped)
  player.ground += (ground - player.ground) * (Math.abs(ground - player.ground) > 1.5 ? 1 : 1 - Math.exp(-dt * 11));
  player.stride += strideOf(speed, dt);
  // the step in the eye: lowest as each foot comes down, a little to that foot's side; it fades in and out
  // with the walk, so starting and stopping never jolt
  player.gait += (Math.min(1.25, speed / WALK) - player.gait) * (1 - Math.exp(-dt * 7));
  const g = player.gait, sway = Math.cos(player.stride) * 0.008 * g;
  player.breath += dt * (1.3 + 0.5 * state.breathing);
  const breath = Math.sin(player.breath) * (0.005 + 0.006 * state.breathing);
  camera.position.set(player.pos.x + right.x * sway, player.ground + 1.66 - Math.cos(player.stride * 2) * 0.013 * g + breath, player.pos.z + right.z * sway);
  camera.rotation.set(player.pitch - Math.sin(player.stride * 2) * 0.0012 * g, player.yaw, -Math.cos(player.stride) * 0.0022 * g, 'YXZ');
  opening.camera(t, camera);

  /* the tower's trial: find the masks that speak, face them, look into the mirror */
  if (inside && active && !state.cut) {
    state.aimed = null;
    for (const ev of world.interior.updateTrial(t, dt, { camera, raise: state.raise, rate: holdRate('mask', state.both), asked: state.maskNext })) {
      if (ev.type === 'aim') {
        state.aimed = ev.mask;
        if (state.aimedBell !== ev.mask) sound.cue('aim');
        state.aimedBell = ev.mask;
        // what speaks draws you: looking only at it, the view goes to it by itself. Remembering yourself, or
        // looking elsewhere, ends that
        if (state.both < 0.5 && t - (state.lookedAt || 0) > 0.4) {
          const m = ev.mask.m.getWorldPosition(_lp);
          const d = Math.atan2(-(m.x - player.pos.x), -(m.z - player.pos.z)) - player.yaw;
          const off = Math.atan2(Math.sin(d), Math.cos(d));
          player.yaw += Math.sign(off) * Math.min(Math.abs(off), 0.2 * dt);
        }
      }
      if (ev.type === 'faced') {
        sound.cue('mask' + (world.interior.trial.count - 1));
        // what it held of you comes back to your lantern (its words stay a little: mask-words.js)
        fly(ev.mask.m.getWorldPosition(_sp), new THREE.Color(2.4, 1.3, 0.45), 2.1, () => {}, ev.mask.mask.size);
      }
      if (ev.type === 'allFaced') sound.cue('masks');
      if (ev.type === 'walkThrough') {
        // you are walked, slowly, into the last mask of light
        state.walk = { at: ev.at, flashed: false };
        world.interior.passing = true;
        sound.cue('through');
      }
    }
  }
  maskWords.update(dt, inside && active && !state.cut ? state.aimed : null, camera, inside && active && !state.cut);
  if (state.walk) {
    const W = state.walk;
    const dx = W.at.x - player.pos.x, dz = W.at.z - player.pos.z;
    const d = Math.hypot(dx, dz);
    if (d < 1.2 && !W.flashed) {
      W.flashed = true;
      // through it, into the light, and the thread is cut
      state.cut = true;
        $('fade').style.background = '#fff';
        $('fade').style.opacity = '1';
        sound.cue('white');
        later(0.9, () => {
          world.cutscene.start();
          lantern.group.visible = false;
          afterFrames(2, () => {
            $('fade').style.opacity = '0';
            later(0.9, () => ($('fade').style.background = '#000'));
          });
          state.walk = null;
          world.interior.passing = false;
        });
    }
  }
  if (world.cutscene.active) {
    const ct = world.cutscene.update(t, dt, camera);
    if (world.cutscene.cutTo) post.blink();
    if (ct > world.cutscene.cutAt && !state.cutChimed) {
      state.cutChimed = true;
      sound.cue('thread');
    }
    if (ct > world.cutscene.endAt && !state.towerDone) {
      state.towerDone = true;
      lantern.addSeed(new THREE.Color(0.6, 1.0, 2.4)); // the mind's seed, blue
      // (said over the scene itself; then you wake on the plain: see $('again'))
      card('THE TOWER', 'What you were taught is not who you are', 'Next: the lotus');
    }
  }

  /* the lotus's trial: keep the heart's time, light the octave, give the shocks */
  if (inLotus && active && !state.cut) {
    const L = world.lotusIn;
    const half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); // (the false light comes up inside the picture)
    for (const ev of L.updateTrial(t, dt, { pos: player.pos, pressAt: state.pressAt, breathing: state.breathing, still: speed < 0.6, yaw: player.yaw, half, up: (camera.fov * Math.PI) / 360, quiet: t - (state.lookedAt ?? -9) })) {
      if (ev.type === 'beat') {
        sound.thump(0.2 * (0.4 + 0.6 * L.trial.help), true);
        // the lamps you have lit play their notes in turn, on the beat
        if (ev.sing >= 0) sound.bell(NOTES[ev.sing][1], 0.024, 2.6);
      }
      // each time you keep, the lamp's own note comes nearer
      if (ev.type === 'kept') sound.bell(NOTES[ev.i][1], (0.05 + 0.02 * ev.n) * (0.7 + 0.6 * ev.fine), 2.4);
      if (ev.type === 'off') sound.bell(hz(-24), 0.03, 0.5); // early or late: a dull knock
      if (ev.type === 'missed') sound.bell(hz(-24), 0.03, 0.8);
      if (ev.type === 'false') sound.bell(hz(13), 0.012 * ev.k, 0.7); // the false light's own beat, a half step off
      if (ev.type === 'arrive') turn.to(ev.yaw, ev.pitch, { at: t, rate: 0.6, walk: true }); // the lamp whole, and where its rings come from
      if (ev.type === 'twin') turn.to(ev.yaw, ev.pitch, { at: t + 0.3, rate: 0.8, walk: true }); // what is new draws the eye
      if (ev.type === 'lit') {
        state.litAt = t;
        // the lamp joins the others: its note, and then all that are lit, from do up to it
        sound.bell(NOTES[ev.i][1], 0.13, 7);
        sound.bell(NOTES[ev.i][1] / 2, 0.05, 7, 0.1);
        for (let k = 0; k < ev.i; k++) sound.bell(NOTES[k][1], 0.035, 3, 0.45 + k * 0.11);
        state.goalUntil = t + 5;
      }
      // the drift is not announced: no sound, no words (that is the point)
      if (ev.type === 'hollow') {
        sound.bell(hz(-25), 0.06, 0.6); // a dull thud, a little flat: more of the same does nothing
        // (and the eyes stay with what has changed, not with the lamp)
        if (ev.yaw !== undefined) turn.to(ev.yaw, ev.pitch, { at: t + 0.1, rate: 0.8, walk: true });
      }
      if (ev.type === 'silence') {
        sound.cue('silence');
        state.goalUntil = t + 30;
        turn.to(ev.yaw, ev.pitch, { at: t + 0.5, rate: 0.7, walk: true }); // nobody should miss the light going out
      }
      if (ev.type === 'own') sound.thump(ev.ok ? 0.32 : 0.2); // your raise sounds as the heart
      if (ev.type === 'pulse') sound.thump(0.05); // the faint pulse that returns to help
      if (ev.type === 'answer') sound.thump(0.12); // your ring has reached the heart
      if (ev.type === 'remembered') sound.bell(hz(24), 0.03, 1.5);
      if (ev.type === 'shock') {
        sound.cue('shock');
        // (come back to yourself, you look at your own lamp again)
        if (ev.yaw !== undefined) turn.to(ev.yaw, ev.pitch, { at: t + 0.5, rate: 0.9, walk: true });
        state.goalUntil = t + 5;
      }
      if (ev.type === 'complete') {
        // the octave closes on the high do; the heart opens and gives its seed
        sound.cue('octave');
        fly(_sp.copy(L.centre).setY(L.heartY + 1), new THREE.Color(2.4, 0.6, 0.45), 2.4, seedHome, 1.6);
        // you are turned to see it: the lamps run up the scale, the flower opens, the pillar stands whole
        turn.to(Math.atan2(player.pos.x - L.centre.x, player.pos.z - L.centre.z), 0.3, { at: t + 0.3, rate: 0.9 });
        // the last level: back out onto the plain, to give it all back
        later(11, leaveLotus);
      }
    }
  }

  /* through the tower's crack of light, and back out by the doorway */
  if (active && !state.fading && !state.cut) {
    const S = world.spire;
    const dS = Math.hypot(player.pos.x - S.doorPos.x, player.pos.z - S.doorPos.z);
    // the lotus's front petals part as you come near; its stair leads in between them
    const open = state.doorsOpen && state.towerDone && !state.lotusDone;
    world.lotus.doorWanted = open && !inLotus && Math.hypot(player.pos.x, player.pos.z + 144) < 34;
    if (world.lotus.doorWanted && !state.petalBell) {
      state.petalBell = true;
      sound.cue('doors', 0.8);
    }
    // The three places are entered in order: the forest (body), then the tower, then the lotus.
    // The lotus leads straight into the ending, which gathers all three seeds, so it must come last;
    // once its octave is whole it stays shut (its pillar now burns on the plain).
    if (open && !inside && !inLotus && world.lotus.entered(player.pos)) travel(world.lotusIn.entry, 0, { light: '#e9a050' });
    else if (inLotus && world.lotusIn.atExit(player.pos)) world.lotusIn.trial.done ? leaveLotus() : travel(new THREE.Vector3(0, 0, -139), Math.PI);
    else if (!inside && !inLotus && state.doorsOpen && state.forestDone && dS < 3.4) travel(world.interior.entry, 0);
    else if (inside && world.interior.atExit(player.pos)) {
      const out = S.doorPos.clone().addScaledVector(S.facing, 4.5);
      travel(out, Math.atan2(-S.facing.x, -S.facing.z));
    } else if (!inside && !inLotus && state.forestDone && !state.towerDone) {
      /*
       * The woken hollow is a way through: the root goes under the plain to the tower. It asks for a walk into it:
       * some steps on, with the light let down, after the tree's card; never while you stand there lighting it.
       */
      const F = world.forest;
      const dF = Math.hypot(player.pos.x - F.doorPos.x, player.pos.z - F.doorPos.z);
      const at = onward > 1 && forward.dot(_lp.subVectors(F.doorPos, player.pos).setY(0).normalize()) > 0.75;
      state.into = dF < 7.4 && at && state.raise < 0.4 && t - (state.cardAt ?? -9) > 1.6 ? (state.into || 0) + dt : 0;
      if (state.into > 0.45) {
        state.into = 0;
        travel(S.doorPos.clone().addScaledVector(S.facing, 34), Math.atan2(S.facing.x, S.facing.z), {
          light: '#a9d8c4',
          then: () => {
            const c0 = sleepers.companion;
            c0.free = S.doorPos.clone().addScaledVector(S.facing, 24).addScaledVector(new THREE.Vector3(S.facing.z, 0, -S.facing.x), -3);
            c0.goal = S.doorPos.clone().addScaledVector(S.facing, 6).addScaledVector(new THREE.Vector3(S.facing.z, 0, -S.facing.x), -3);
          },
        });
      }
    }
  }

  /* footsteps: two per stride cycle */
  if (active && moving > 0.2 && Math.floor(player.stride / Math.PI) !== player.lastStep) {
    player.lastStep = Math.floor(player.stride / Math.PI);
    const foot = player.lastStep % 2 ? -1 : 1; // right, left
    sound.step(inside ? 'stone' : ground < 0.03 ? 'water' : 'earth', Math.min(1, speed / HURRY) * (controlled ? 0.4 : 1), foot);
    // each of your steps touches the water too
    if (!inside && ground < 0.03) {
      (inLotus ? world.lotusIn.waterObj : world.waterObj).drop(player.pos.x + right.x * 0.13 * foot + forward.x * 0.2, player.pos.z + right.z * 0.13 * foot + forward.z * 0.2, 0.24, 0.8 + 0.25 * speed);
    }
  }

  /* inscriptions appear in the lantern's light: one stone at a time, the one you stand before and look at */
  let nearUnread = false;
  {
    camera.getWorldDirection(_gaze);
    // it has to be in the picture: on an upright phone that is a narrower look than on a wide window
    const cone = Math.min(0.42, Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect));
    let best = null, ask = null;
    for (const s of world.steles) {
      Object.assign(s, s.from(camera.position, _gaze)); // d, off (radians from the middle of the view), face
      s.rank = s.off + (s.d < REACH ? 0 : 1); // (one you can read, sooner than one further off behind it)
      if (s.d < (state.raise > 0.6 && !s.read ? GLIMPSE : REACH) && s.off < cone && s.face > 0.3 && (!best || s.rank < best.rank)) best = s;
      // (the line speaks of a stone you see, sooner than of a nearer one behind your back)
      s.far = s.d + (s.off < cone ? 0 : state.raise > 0.6 ? 40 : 8);
      if (counts(s) && !s.read && (!ask || s.far < ask.far)) ask = s;
    }
    if (!active || inside || inLotus || state.cut) best = null;
    state.before = best;
    // the raised light reads it in three seconds, and faster still if you remember yourself as you look;
    // without it the words come slowly, close by
    const rate = state.raise > 0.6 ? holdRate('stone', state.both) : best?.d < 6.8 ? 0.09 : 0;
    for (const s of world.steles) {
      // (what was read so far is kept for a while if you lower the light or look away; and the last word comes by itself)
      // (from 0.7 on every line of it can be read, the last half lit: whoever let go there had read it, and was told to raise the light again)
      if (!s.read) s.progress = Math.max(0, Math.min(1, s.progress + (s !== best ? -0.05 : s.progress > 0.7 ? Math.max(rate, 0.3) : s.d < REACH || s.progress < 0.3 ? rate : 0) * dt));
      // read, its words stay lit while you are near; from afar only the symbol keeps its light
      const want = !s.read ? s.progress : s.d < 10 || t - s.readAt < 7 ? 1 : 0.36;
      s.reveal += (want - s.reveal) * (1 - Math.exp(-dt * (want > s.reveal ? 5 : 0.8)));
      s.light(s.reveal * (0.985 + 0.015 * Math.sin(t * 9.1) * Math.sin(t * 5.3)));
      if (!s.seen && s.reveal > 0.12) {
        s.seen = true;
        sound.cue('seen');
      }
      if (!s.read && s.progress >= 1) {
        s.read = true;
        s.readAt = t;
        // the stone answers: a ring on the water from its foot, and its light comes to you
        world.waterObj.ring(s.pos.x, s.pos.z, 1.5, 0.8);
        state.readAt = t;
        if (counts(s) && state.gems < gemsNeeded()) {
          sound.cue('stone' + Math.min(5, state.gems));
          state.gems++;
          state.goalUntil = t + 6;
          fly(s.pos, new THREE.Color(2.8, 2.1, 1.3), 1.5, () => drawGems(true));
        } else {
          // the others ask for nothing; they give you back to yourself
          sound.cue('stoneMore');
          fly(s.pos, new THREE.Color(2.4, 1.6, 0.6), 1.5, () => (state.presence = 1));
        }
      }
    }
    nearUnread = !!best && !best.read;
    // what the line at the top should ask for: read, turn to it, go round it, go up to it (null: none near)
    // (and a stone just read is left to be read: nothing is asked for a few seconds)
    // (one beside you needs no turning to: the eyes go to it as the light is raised)
    // (the light held up to one too far for it is answered from anywhere: go up to it. From a few steps off you are taken there)
    const raw = !ask || ask.d > (state.raise > 0.6 ? 45 : 12) || t - (state.readAt ?? -99) < 5 ? null : ask.d > REACH && !(state.drawn && ask === best) ? (ask.off < cone && !best?.read ? 'go' : null) : ask.off > 1.4 ? 'behind' : ask.face <= 0.3 ? 'round' : ask === best ? 'read' : 'beside';
    const asked = asks.settle(raw, t, speed < 1);
    state.stoneAsk = t - (state.readAt ?? -99) < 5 ? null : asked;
    // how far the lantern is held aside, off the words
    state.reading = (state.reading || 0) + ((best ? 1 + 0.8 * Math.max(0, Math.min(1, (3.6 - best.d) / 1.4)) : 0) - (state.reading || 0)) * (1 - Math.exp(-dt * 3.5));
  }

  // on a phone, the Light button pulses while there is something in reach to raise it to: an unread stone, the
  // sleeping companion, the hollow
  {
    const F = world.forest, her = sleepers.companion;
    state.lightAsked = world.outdoor.visible && ((her.awake <= 0 && state.gems >= gemsNeeded() && Math.hypot(player.pos.x - her.pos.x, player.pos.z - her.pos.z) < 5.5) || (state.doorsOpen && !F.solved && state.passed.every(Boolean) && Math.hypot(player.pos.x - F.doorPos.x, player.pos.z - F.doorPos.z) < HOLLOW));
  }
  if (TOUCH) $('tLight').classList.toggle('pulse', (nearUnread || state.lightAsked) && teach.over && state.raise < 0.5 && !state.cut);

  /* waking the companion */
  const c = sleepers.companion;
  c.hold = inside || inLotus || !!state.cut; // places she does not enter: she waits where she is
  c.direct = finale.phase > 0 || !!state.leadDirect;
  c.beside = speed;
  c.keep = camera.aspect < 1 ? 1 : 0; // (on the right of an upright picture the lantern would hide her)
  if (active && c.awake < 0.01) {
    const dx = c.pos.x - player.pos.x, dz = c.pos.z - player.pos.z, d = Math.hypot(dx, dz);
    // (from a few steps off it reaches them already, and stops them; to wake them you go up to them)
    // (and before the six stones are read it can only make them stir: a little more with each)
    const enough = state.gems >= gemsNeeded(), most = enough ? 1 : 0.06 * state.gems;
    const lit = d < CALL && (d < 5 || c.waking < 0.35) && state.raise > 0.6 && state.presence > 0.1 && (enough || (state.gems > 1 && state.reading < 0.4));
    // she wakes before your eyes: while you look away your light is not on her, but what it has done stays done
    const facing = dx * forward.x + dz * forward.z > d * 0.6;
    c.waking = Math.max(0, Math.min(Math.max(most, c.waking - 0.03 * dt), c.waking + (lit ? (facing ? holdRate('companion', state.both) : 0) : d < CALL ? -0.03 : -0.3) * dt));
    c.lit = lit && facing;
    // (she is still in her step as the light falls on her, and may be beside you: the eyes stay with her)
    if (enough && lit) stayWith(c.pos);
    if (!enough && c.lit && c.waking >= most && !(t - state.notYet < 40)) {
      state.notYet = t;
      say('They stir, and sleep on. Read the other stones first.', 5);
    }
    if (c.waking >= 1) {
      c.awake = 0.011;
      sound.cue('waken');
      if (world.outdoor.visible) world.waterObj.ring(c.pos.x, c.pos.z, 2, 1);
      sparkAge = 0;
      const way = sleepers.threadWay(0, new THREE.Vector3()), tie = sleepers.crownAt(0, new THREE.Vector3());
      for (let i = 0; i < SPARKS; i++) {
        // from the crown, where the thread parts, up along where it was
        const up = Math.random() * Math.random() * 3.2;
        sparkPos[i * 3] = tie.x + way.x * up + (Math.random() - 0.5) * 0.08;
        sparkPos[i * 3 + 1] = tie.y + way.y * up;
        sparkPos[i * 3 + 2] = tie.z + way.z * up + (Math.random() - 0.5) * 0.08;
        sparkVel.push([(Math.random() - 0.5) * 0.45, 0.1 + Math.random() * Math.random() * 1.3, (Math.random() - 0.5) * 0.45]);
      }
      // a few breaths later the three places wake with her, and she sets off toward the forest
      later(5, () => {
        world.openDoors();
        state.doorsOpen = true;
        state.doorsAt = state.t;
        sound.cue('doors');
        const F = world.forest;
        c.goal = F.entrance.clone().addScaledVector(F.across, mouthSide());
        // and your eyes go with her, unless you are looking or walking somewhere yourself
        turn.to(Math.atan2(player.pos.x - F.entrance.x, player.pos.z - F.entrance.z), 0.03, { at: t + 1.2, rate: 0.7, walk: true, slack: 0.05 });
      });
    }
  }
  if (c.awake > 0) {
    // (and as she wakes, until the three places call)
    if (!state.doorsOpen && active && speed < 0.3) stayWith(c.pos);
    c.awake = Math.min(1, c.awake + dt * 0.3);
  }
  // from the second stone on she is never far: so whoever is asked to find her has seen her pass, with her spark, more
  // than once. She slows as you come near, and stands still in your light (sleepers.js)
  c.called = state.gems >= 2 && !inside && !inLotus;
  c.heed = state.raise > 0.6;
  // when an "I" takes you over and she is near, she comes to you: one who is awake can wake another
  c.rescue = state.asleepFor > 0 && c.awake >= 1 && !c.hold && !c.direct && Math.hypot(c.pos.x - player.pos.x, c.pos.z - player.pos.z) < 16;
  if (c.rescue && state.sleep > 0.6 && Math.hypot(c.pos.x - player.pos.x, c.pos.z - player.pos.z) < 1.7) {
    c.reached = true; // she wakes you (see the presence, above)
    c.linger = 3; // and stays a moment, looking at you
  }
  if (sparkAge >= 0) {
    sparkAge += dt;
    for (let i = 0; i < SPARKS; i++) {
      sparkPos[i * 3] += sparkVel[i][0] * dt;
      sparkPos[i * 3 + 1] += sparkVel[i][1] * dt;
      sparkPos[i * 3 + 2] += sparkVel[i][2] * dt;
    }
    sparks.geometry.attributes.position.needsUpdate = true;
    sparks.material.opacity = Math.max(0, 1 - sparkAge / 6);
  }

  /* the hollow: with the whole root path walked, raise your light to it and the tree wakes */
  {
    const F = world.forest;
    const dDoor = Math.hypot(player.pos.x - F.doorPos.x, player.pos.z - F.doorPos.z);
    const ready = state.doorsOpen && !F.solved && state.passed.every(Boolean);
    // (from before its mouth only: it woke for one who stood beside it, and who then saw no way in)
    const lit = ready && beforeHollow() && dDoor < HOLLOW && state.raise > 0.6 && forward.dot(_lp.subVectors(F.doorPos, player.pos).setY(0).normalize()) > 0.7;
    state.hollow = Math.max(0, Math.min(1, state.hollow + (lit ? holdRate('hollow', state.both) : -0.3) * dt));
    if (ready && state.hollow >= 1) {
      F.wake();
      sound.cue('tree');
      if (Math.abs(bearing(F.doorPos) - asideOf()) > 0.2) turn.to(player.yaw + bearing(F.doorPos) - asideOf(), 0.06, { at: t + 0.4, rate: 0.7, walk: true }); // (nobody should miss it)
      world.waterObj.ring(F.doorPos.x, F.doorPos.z, 5, 1.2);
      fly(_sp.copy(F.doorPos).setY(3.2), new THREE.Color(0.4, 2.2, 1.3), 2.4, seedHome, 1.6);
      // an inscription by the hollow, for the one who walked with the breath
      const side = F.doorPos.clone().addScaledVector(F.across, 6).addScaledVector(F.out, 8.5);
      world.addStele(side.x, side.z, Math.atan2(F.out.x, F.out.z) - 0.4, ['The body knew', 'the way.', 'It only asked you', 'to be there.'], { symbol: 'tree' });
      later(5.5, () => {
        state.forestDone = true;
        state.cardAt = state.t;
        // the companion walks on toward the tower's stepping stones
        const S = world.spire;
        c.goal = S.doorPos.clone().addScaledVector(S.facing, 22).addScaledVector(new THREE.Vector3(S.facing.z, 0, -S.facing.x), -3);
        card('THE ROOT TREE', 'The body remembers', 'Next: the tower');
      });
    }
  }

  /* heartbeat from the lotus, louder as you approach */
  const pulse = world.lotus.pulse;
  if (pulse > 0.95 && t - state.lastBeat > 0.5) {
    state.lastBeat = t;
    const d = Math.hypot(player.pos.x, player.pos.z + 175);
    if (world.outdoor.visible && d < 80) sound.thump(0.24 * (1 - d / 80), true); // (heard only near: nothing sounds all the time)
    // and each beat sends a ring out across the water from the foot of the lotus
    if (d < 75) world.waterObj.ring(0, -175, 29.3, 1.6);
  }

  /* update everything */
  world.update(t, dt, camera);
  // The moon's shadows fall only on things that stand still (stones, towers, trees), so the shadow
  // map is redrawn every third frame, and its box follows you only then (no lag, no shimmer).
  if (!state.noRender && shadowTick++ % 3 === 0) {
    world.followShadow(player.pos);
    renderer.shadowMap.needsUpdate = true;
  }
  // each stone read is felt: those round you slow down, half lift their heads, and sleep on. With every stone it goes further
  if (!finale.phase) {
    const age = t - (state.readAt ?? -99), n = state.gems;
    sleepers.crowd.stir = THREE.MathUtils.smoothstep(age, 0.2, 1.4) * (1 - THREE.MathUtils.smoothstep(age, 3 + n, 5.5 + n));
    sleepers.crowd.wide = 3 + 4 * n;
  } else sleepers.crowd.wide = 0;
  // (the words sink into the stones as you wake: under the title they were a smudge)
  carved.value = (VISIT && !state.started) || !wordsCut ? 0 : Math.min(1, carved.value + dt / 3.5);
  sleepers.companion.sought = state.gems >= gemsNeeded() && sleepers.companion.awake <= 0;
  sleepers.update(t, dt, player.pos, player);
  const onPlain = world.outdoor.visible;
  if (onPlain) for (const st of sleepers.steps) world.waterObj.drop(st[0], st[1], 0.22, 1);
  // the far crowd's pictures take the air's light (and the spiral's, in the ending)
  _crowdCol.copy(world.crowdLight);
  if (finale.phase >= 3) _crowdCol.r += 0.5 * finale.glow, _crowdCol.g += 0.4 * finale.glow, _crowdCol.b += 0.27 * finale.glow;
  sleepers.setCrowdLight(_crowdCol);
  {
    const k = finale.phase >= 3 ? finale.glow : 0;
    sleepers.setUnder(1.5 * k, 0.82 * k, 0.3 * k);
  }
  // and so does the arm that holds the lantern
  if (armModel) armModel.uniforms.uFillCol.value.copy(_crowdCol).multiplyScalar(0.5);
  // the lantern's light on the water: a warm pool that moves with you
  {
    const k = state.presence * (1 - state.sleep * 0.7) * (0.8 + 0.2 * Math.sin(t * 9.3) * Math.sin(t * 5.1));
    _lp.set(camera.position.x + forward.x * 0.55 + right.x * 0.3, camera.position.y - 0.42 + state.raise * 0.4, camera.position.z + forward.z * 0.55 + right.z * 0.3);
    _lampCol.setRGB(0.085 * k, 0.045 * k, 0.016 * k);
    (inLotus ? world.lotusIn.waterObj : world.waterObj).setLamp(_lp, _lampCol);
    world.forest.setLamp(_lp, k * (0.55 + 0.45 * state.raise));
  }
  // (the scanned figures walk only while the plain is in sight: in the hall or on the lake nobody sees them)
  if (onPlain) people?.update(t, dt, sleepers, player.pos, camera);
  lantern.update(t, state.presence * (1 - state.sleep * 0.7) + 0.35 * flight.flare, state.raise, player.stride, Math.min(1, player.gait), camera, state.reading, state.both);
  // a light on its way into the lantern (a stone's, a mask's, the tree's, the lotus's)
  flight.update(dt, camera, lantern.flameAt, renderer.domElement.width, renderer.domElement.height);
  opening.lantern(lantern.group);
  if (TOUCH) ringTheLantern();
  sound.update({
    ...(bound ? null : songNow(inside, inLotus)),
    presence: state.presence,
    sleep: state.sleep,
    breath: state.breathing,
    both: state.both,
    place: state.cut || finale.watching ? 'bells' : inside ? (world.interior.trial.count === world.interior.special.length ? 'clear' : 'tower') : inLotus ? 'lotus' : finale.phase ? 'ending' : world.forestAmt > 0.5 ? 'forest' : 'plain',
  });
  post.finish.uniforms.time.value = t;
  post.finish.uniforms.sleep.value = state.sleep;
  // remembering yourself opens and warms the picture; as you forget, it drains
  {
    const aware = state.breathing * (1 - state.sleep);
    const dim = state.started ? THREE.MathUtils.smoothstep(0.55 - state.presence, 0, 0.55) * (1 - aware) : 0;
    const U = post.finish.uniforms;
    U.aware.value = aware;
    U.dim.value += (dim - U.dim.value) * (1 - Math.exp(-dt * 1.5));
    // and it is a breath: a ring goes out from your feet each time it comes
    if (state.breathing > 0.7 && !inside && !state.cut && t > (state.breathRing || 0)) {
      state.breathRing = t + 3.4;
      (inLotus ? world.lotusIn.waterObj : world.waterObj).ring(player.pos.x, player.pos.z, 1.1, 1.3);
    }
    if (state.breathing < 0.1) state.breathRing = 0;
  }

  /* what to do next: a short line at the top; it shows when it changes, while you hold Space, or with H */
  {
    const dC = Math.hypot(player.pos.x - c.pos.x, player.pos.z - c.pos.z);
    const { F, along, acr } = forestFrame();
    const onPath = Math.abs(acr) < 30 && along > 30 && along < 96;
    const next = state.passed.findIndex((p) => !p);
    // a root raised right before you
    const shut = onPath && Math.abs(acr) < F.gateHalfWidth && F.gates.some((G) => G.up > 0.2 && along > G.along && along < G.along + G.keep(1, acr) + 1.2);
    const dDoor = Math.hypot(player.pos.x - F.doorPos.x, player.pos.z - F.doorPos.z);
    let goal;
    // whoever leads is pointed at from afar; beside her, or ahead of her, the place she leads to
    const follow = (place) => (dC > 9 && Math.hypot(c.pos.x - place.x, c.pos.z - place.z) < Math.hypot(player.pos.x - place.x, player.pos.z - place.z) ? c.pos : place);
    let target = c.pos; // where the gold column stands when you hold Space
    const S = world.spire;
    const dS = Math.hypot(player.pos.x - S.doorPos.x, player.pos.z - S.doorPos.z);
    const LT = world.lotusIn.trial;
    const strayed = finale.phase === 2 && Math.hypot(player.pos.x - finale.mark.x, player.pos.z - finale.mark.z) > OFFERING;
    // (the picture's edge, from the middle)
    const half = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect);
    /** The great flower (or so many metres round its middle) between you and a lamp: how far from the lamp to turn, so as to pass beside it (+ left). */
    const beside = (lp, metres = 0) => {
      const C = world.lotusIn.centre, dc = Math.hypot(C.x - player.pos.x, C.z - player.pos.z), clear = metres || Math.hypot(lp.x - C.x, lp.z - C.z) - 1;
      const a = bearing(C) - bearing(lp), off = Math.atan2(Math.sin(a), Math.cos(a)), wide = Math.asin(Math.min(1, clear / dc));
      return Math.hypot(lp.x - player.pos.x, lp.z - player.pos.z) < dc || Math.abs(off) > wide ? 0 : off + (off > 0 ? -wide : wide);
    };
    /** At a lamp: at arm's length, or near enough for the light to count and seen. */
    const atLamp = (lp) => {
      const d = Math.hypot(player.pos.x - lp.x, player.pos.z - lp.z);
      return d < 4 || (d < world.lotusIn.reach && Math.abs(bearing(lp)) < half);
    };
    if (controlled) {
      goal = sleep.times <= 2 ? 'You are asleep, and walk as the others walk. Press Space to wake.' : 'You are asleep. Press Space to wake.';
      target = null;
    } else if (finale.phase && !inLotus) {
      // (three seeds no longer, once the first is given: only where to go on to)
      // (walked on past the middle: what is asked there does nothing here)
      // (some walked on among the towers, away from it all)
      const far = Math.hypot(player.pos.x - finale.mark.x, player.pos.z - finale.mark.z);
      state.endNear = Math.min(state.endNear ?? far, far);
      goal = finale.phase === 1 && far > state.endNear + 6 && Math.abs(bearing(finale.mark)) > 1.3 ? 'Turn round. The sleepers walk behind you.' : strayed ? 'Go back to the middle of the rings.' : finale.phase === 1 && !state.carried[0] ? 'Go on, to the middle of the rings.' : finale.goal() || '';
      target = finale.target();
    } else if (state.cut) {
      goal = '';
      target = null;
    } else if (inLotus) {
      const lampN = Math.min(LT.active, 6);
      if (state.lotusDone || LT.done) {
        goal = 'The octave is whole. The heart keeps time.';
        target = null;
      } else if (LT.phase === 'drift') {
        // the drift is silent: only after a while does the screen ask, and later say plainly
        // (sooner for one who has already raised the lantern twice for nothing)
        const since = t - LT.phaseAt + (LT.hollows >= 2 ? 6 : 0);
        const lp = world.lotusIn.lampWorld(lampN);
        const near = atLamp(lp);
        target = null;
        // (remembering yourself shows the way here as at every lamp, until you are told that something has changed)
        if (state.breathing > 0.5 && since >= 7) goal = 'Remember yourself…';
        else if (since < 7) {
          goal = near ? lotusLine(lampN, LT) : `Go to the next lamp, ${NOTES[lampN][0]}. (${LT.active} of 7 lit)`;
          target = lp;
        } else if (since < 16) goal = 'Something has changed. Is this still your direction?';
        else goal = 'The heart has drifted. More of the same will not bring it back. Stand still, and hold Space to remember yourself.';
      } else if (LT.phase === 'silence') {
        const since = t - LT.phaseAt;
        const lp = world.lotusIn.lampWorld(0);
        const near = atLamp(lp);
        target = since > 4 && !near ? lp : null;
        if (since < 2.5) goal = '';
        else if (near && since > 4) goal = `Give the beat yourself: raise your light three times, as the heart did. (${LT.own.length} of 3)`;
        else if (since < 8) goal = 'The heart is silent. No one will keep time for you now.';
        else goal = 'Go back to where you began: the first lamp, do.';
      } else if (LT.helpLow && (!state.helpShownAt || t - state.helpShownAt < 8)) {
        state.helpShownAt = state.helpShownAt || t;
        goal = 'The heart carried you this far. Now you carry the beat. Hold Space, and you see its rings again.';
        target = world.lotusIn.lampWorld(lampN);
      } else {
        const lp = world.lotusIn.lampWorld(lampN);
        const near = atLamp(lp);
        // (raised on the beat, but from too far: nothing comes of it, and one blames one's timing)
        if (Math.hypot(player.pos.x - lp.x, player.pos.z - lp.z) > world.lotusIn.reach && state.raise > 0.5 && state.pressAt > (state.litAt ?? -9) + 2.5) state.earlyAt = t; // (one beat more by habit is none)
        goal = near ? lotusLine(lampN, LT) : t - (state.earlyAt ?? -9) < 4 ? `Too far for your light. Go up to the lamp, ${NOTES[lampN][0]}.` : LT.active ? `Go to the next lamp, ${NOTES[lampN][0]}. (${LT.active} of 7 lit)` : 'Seven lilies of light, one for each note. Go to the first lamp, do.';
        target = lp;
      }
    } else if (state.lotusDone) {
      // between the lotus and the first step of the ending
      goal = '';
      target = null;
    } else if (state.doorsOpen && state.towerDone && Math.hypot(player.pos.x, player.pos.z + 144) < 40) {
      goal = 'Walk up into the lotus, between its petals.';
      target = new THREE.Vector3(0, 0, -150);
    } else if (state.doorsOpen && !state.towerDone && Math.hypot(player.pos.x, player.pos.z + 144) < 14) {
      goal = state.forestDone ? 'The lotus is the last of the three. First the tower.' : 'The lotus is the last of the three. First the forest, then the tower.';
      target = follow(state.forestDone ? S.doorPos : F.entrance);
    } else if (inside) {
      const T = world.interior.trial;
      if (state.towerDone) {
        goal = 'The masks have fallen. The lit doorway leads back out.';
        target = world.interior.exit;
      } else if (state.walk) {
        goal = '';
        target = null;
      } else if (T.count === world.interior.special.length) {
        goal = T.mirror < 0.98 ? 'The masks have fallen. One remains.' : 'Look at the last mask. Go to it.';
        target = world.interior.fire;
      } else if (state.aimed) {
        goal = T.count < 2 ? 'Hold your light on it.' : '';
        target = null;
      } else {
        // the guide marks the one that asks the least walking and turning (a radian as much as six metres), and
        // stays with it while you remember yourself: they go round, and the nearest is soon another
        const cost = (S) => (S && !S.faced ? _lp.copy(S.m.getWorldPosition(_lp)).distanceTo(player.pos) + 6 * Math.abs(bearing(_lp)) : 1e9);
        const kept = cost(state.maskNext) - (state.breathing > 0.2 ? 99 : 2);
        const next = world.interior.special.reduce((a, S) => (cost(S) < cost(a) ? S : a));
        if (!state.maskNext || state.maskNext.faced || cost(next) < kept) state.maskNext = next;
        target = state.maskNext.m.getWorldPosition(new THREE.Vector3());
        const tooFar = target.distanceTo(camera.position) > world.interior.reach;
        if (tooFar && !state.drawn && state.raise > 0.6 && T.rest <= 0 && t - state.pressAt > 0.8) state.farAt = t; // (and it stays long enough to be read)
        goal = tooFar && !T.count ? 'Go up the hall, to the masks.' // (from the door they are thirty metres off, and no light reaches them)
          : tooFar && t - (state.farAt ?? -9) < 4
          ? 'They hang too far for your light. Go nearer.'
          : `${masksLeft(world.interior.special.length - T.count, T.count)} (${T.count} of ${world.interior.special.length})`;
      }
    } else if (state.doorsOpen && state.forestDone && !state.towerDone && dS < 40) {
      goal = 'Walk into the crack of light at the foot of the tower.';
      target = S.doorPos;
    } else if (state.doorsOpen && !state.forestDone && !F.solved && dS < 14) {
      goal = 'The tower stays shut for now. First the body: follow your companion to the forest.';
      target = follow(F.entrance);
    } else if (state.towerDone && !state.lotusDone) {
      goal = 'Your companion walks on, toward the lotus. Follow.';
      target = follow(LOTUS_DOOR);
    } else if (F.solved && !state.forestDone) {
      goal = ''; // the tree is waking: look at it
      target = null;
    } else if (state.forestDone && dDoor < 30) {
      goal = 'The root goes through. Walk into the light.';
      target = F.doorPos;
    } else if (state.forestDone) {
      goal = 'Follow your companion to the tower.'; // (that the body remembers, the card has just said)
      target = follow(S.doorPos);
    } else if (state.doorsOpen && next === -1) {
      // (its mouth looks down the water: from beside the trunk there is nothing to hold a light to)
      const before = beforeHollow();
      goal = !before ? 'Go round to the front of the great tree, to the glowing hollow.' : dDoor < HOLLOW - 1 ? (state.raise > 0.6 ? 'Hold your light to the hollow…' : 'Raise your light to the hollow.') : 'Go on to the glowing hollow at the foot of the tree.';
      target = before ? F.doorPos : _fr.copy(F.doorPos).addScaledVector(F.out, 11);
    } else if (state.doorsOpen && onPath && Math.abs(acr) > 14) {
      goal = 'The way in is the water. Go down to it, between the trees.';
      target = F.pos.clone().addScaledVector(F.out, Math.max(along - 5, 24));
    } else if (state.doorsOpen && onPath) {
      // what to look for; and before a closed root, what else can be done, which then stays until you are through.
      // (at two roots: at those after them only for whoever stands there long)
      const told = (state.rootsTold ??= new Set());
      if (told.size < 2) told.add(next);
      if (shut && state.waitedAt !== next) (state.waitedAt = next), (state.waitedFrom = t);
      if (shut && t - (state.leaning ?? -9) < 0.5) state.waitedFrom = Math.min(state.waitedFrom, t - 7.1);
      // (the first time they are spoken of you are turned to them: some stood with their eyes on the bank)
      if (told.size === 1 && !state.rootsShown && speed < 0.6 && !turn.on && t - (state.lookedAt || 0) > 0.8) {
        state.rootsShown = true;
        const off = bearing(_fr.copy(F.pos).addScaledVector(F.out, along - 12)) - asideOf();
        if (Math.abs(off) > 0.6 * half) turn.to(player.yaw + off, -0.02, { at: t + 0.2, rate: 0.9, walk: true });
      }
      // (the light held out here does nothing yet, though the hollow is in sight from the last root: say what comes first)
      if (state.raise > 0.6 && t - state.pressAt > 0.8) state.earlyAt = t;
      goal = t - (state.earlyAt ?? -9) < 4 ? `First cross the ${next === F.gates.length - 1 ? 'last root' : 'roots'}.`
        : state.waitedAt === next && t - state.waitedFrom > (told.has(next) ? 0 : 7)
        ? 'Wait for the light in the water. Or stand still and hold Space: the roots calm with you.'
        : told.has(next) ? 'The roots breathe. When the water over them shines, cross.' : t - (state.gateAt ?? t) > 25 ? 'Follow the water, to the great tree.' : '';
      // (always some way ahead: right before a root its middle lies beside you)
      const on = Math.min(F.gates[next].along, along - 9);
      target = on < 14 ? F.doorPos : F.pos.clone().addScaledVector(F.out, on);
    } else if (state.doorsOpen) {
      const inWoods = Math.abs(acr) < 40 && along < 116 && along > 0;
      goal = inWoods ? 'Go in along the water, to the great tree.' : 'The forest has woken. Follow your companion there.';
      // (from beside it first to the water before you: straight to the first root it led over the bank, between the trees)
      target = inWoods ? F.pos.clone().addScaledVector(F.out, Math.abs(acr) > 9 ? Math.max(along - 4, F.gates[next].along + 3) : F.gates[next].along) : follow(F.entrance);
    } else if (c.awake > 0) goal = 'Your companion is awake.';
    else if (state.gems < gemsNeeded()) {
      const next = nearestUnread();
      // (the second stone teaches attention two ways at once: said there, once, and never asked for)
      const ask = state.stoneAsk;
      goal = !ask
        ? stonesLeft(gemsNeeded() - state.gems, state.gems)
        : ask === 'go' ? 'Go up to the stone.'
          : ask === 'round' ? 'Go round to the carved face of the stone.'
            : ask === 'behind' ? 'There is a stone behind you.'
              : state.gems === 1 && !state.knowsBoth ? 'Hold the mouse button and Space together: look at the stone, and remember yourself.'
                : state.raise > 0.6 || state.before?.progress > 0.7 ? 'Hold your light on the stone…' : 'Hold the mouse button to raise your light to the stone.';
      target = next?.pos ?? null;
    } else if (dC < 7 || (dC < 22 && t - (state.seekAt ??= t) > 8)) {
      const away = Math.acos(Math.max(-1, Math.min(1, ((c.pos.x - player.pos.x) * forward.x + (c.pos.z - player.pos.z) * forward.z) / Math.max(dC, 0.01))));
      const left = (c.pos.x - player.pos.x) * right.x + (c.pos.z - player.pos.z) * right.z < 0;
      const raw = away > (dC < 5 ? 0.75 : 0.95) ? (away > 2.3 ? 'behind' : left ? 'left' : 'right') : dC < 5 ? 'light' : 'go';
      const ask = asksHer.settle(raw, t, speed < 1.5 || dC < 5) || raw;
      goal = ask === 'light' ? (state.raise > 0.6 ? 'Hold your light up to them…' : 'Hold the mouse button to raise your light to them.')
        : ask === 'behind' ? 'The one on the gold thread is near, behind you.'
        : ask === 'left' || ask === 'right' ? `The one on the gold thread is near, to your ${ask}.`
          : c.waking > 0.1 ? 'Your light has reached them. Go up to them.' : 'The one on the gold thread is near. Go to them.';
    }
    else goal = 'Now find the one sleeper on a thread of gold. Hold Space to see where.';
    // (the next lamp mostly lies outside the picture, and all the water there is amber like the light at the picture's edge,
    // and the ending begins with your back to the sleepers)
    if ((inLotus || finale.phase === 1 || strayed) && target) {
      const off = bearing(target);
      // (on the right the lantern hangs before it)
      const raw = inLotus && beside(target, 5.5) ? 'beyond' : Math.abs(off) < Math.min(0.6, 0.9 * half) * (off < 0 ? 0.6 : 1) ? 'ahead' : Math.abs(off) > 2.5 ? 'behind' : off > 0 ? 'left' : 'right';
      // (another lamp: its side is said at once, not a second after the rest of the line. And then the words stay: while
      // the view turns to it, and as you walk round the flower, they used to go and come six times in as many seconds)
      const place = inLotus ? LT.phase + LT.active : 'end' + strayed;
      // (in the ending the view turns round to them by itself: the side is only for whoever then looks elsewhere)
      if (place !== state.placeAsked) (state.placeAsked = place), asksLamp.clear(inLotus ? raw : 'ahead');
      goal = withSide(goal, turn.on ? asksLamp.now : asksLamp.settle(raw, t, speed < 1.5, inLotus ? 1.5 : 5));
    }
    // taken up again, you stand facing what comes next (you may have left with your back to it)
    if (state.faceGoal && !controlled) {
      state.faceGoal = false;
      const off = target ? bearing(target) + (inLotus ? beside(target) : 0) - asideOf() : 0;
      if (Math.abs(off) > 0.4 * half) (player.yaw += off), (player.pitch = inside ? 0.05 : 0);
    }
    // what has just happened is said first
    if (state.said && !controlled) t < state.said.until ? (goal = state.said.text) : (state.said = null);
    if (goal !== state.goalText) {
      // (a line that something else was said over, and that had been read, is not said again after it)
      const over = state.saidOver;
      state.saidOver = state.said?.text === goal ? { text: state.goalText, read: t > state.goalUntil - 1 } : null;
      state.goalUntil = over?.read && over.text === goal ? t : t + readTime(goal);
      state.goalText = goal;
      state.goalAt = t;
      state.vain = 0; // (what was tried in vain before it says nothing about this line)
    }
    if (t < state.goalUntil || state.breathing > 0.3) (state.quietAt = t), (state.quietFar = state.goalFar || 0);
    else if ((state.goalFar || 0) < (state.quietFar || 0) - 5) state.quietFar = state.goalFar; // (you are on your way)
    const lost = t - (state.quietAt ?? t) > 13 && (state.goalFar || 0) > (state.quietFar || 0) - 1;
    // light raised to no purpose, or a long while with nothing done: the line comes again
    // (walking on against a wall, or a step too high, for a while: the way is somewhere else)
    state.pushed = wish.lengthSq() > 0 && Math.hypot(player.pos.x - _was.x, player.pos.z - _was.z) < 0.4 * dt ? (state.pushed || 0) + dt : 0;
    _was.copy(player.pos);
    const idle = (state.pushed > 1.5 || (wantRaise && state.raise > 0.6 && t - state.pressAt > 1.6) || state.vain > 2) && !state.working && t - state.quietAt > 1.5;
    if (idle) state.vain = 0;
    if (idle || lost || asks.again(t, state.quietAt ?? t)) state.goalUntil = t + readTime(goal);
    const fading = state.presence < 0.15 && !controlled && !F.solved;
    // (from the last step on, phase 7, nothing stands on the white: a phone's buttons were grey smudges there)
    // (and in the last steps before it the line and the ring's dark ground lay on the white as a grey patch)
    const inPlay = state.started && !state.ended && !state.cut && finale.phase < 7 && finale.white < 0.6;
    let nearest = Infinity;
    for (const s of world.steles) if (counts(s) && !s.read) nearest = Math.min(nearest, camera.position.distanceTo(s.pos));
    // the marks under the line stay the same while other lines come and go
    words.marks(inside && !state.towerDone && !state.walk ? [world.interior.trial.count, world.interior.special.length] : onPath && state.doorsOpen && !F.solved ? [state.passed.filter(Boolean).length, F.gates.length] : inLotus && !LT.done ? [LT.active, 7] : null);
    const dT = (state.goalFar = target ? Math.hypot(player.pos.x - target.x, player.pos.z - target.z) : 0);
    const lesson = teach.update({ t, dt, speed: state.drawn ? 0 : speed, hurry, raise: state.raise, breathing: state.breathing, presence: state.presence, asleep: controlled, nearStone: !state.doorsOpen && nearest < REACH, read: state.gems, far: dT, clear: inPlay && !paused && !state.fading && !state.walk && !fading });
    if (lesson) state.goalUntil = t + readTime(goal); // the line waits for its turn
    const showGoal = teach.over && (t < state.goalUntil || state.breathing > 0.3 || fading || !!state.aimed);
    words.update({ dt, line: fading ? FADING[forgetting.cause] : goal, show: showGoal, lesson, inPlay: inPlay && opening.over && !state.walk && !finale.watching, gemsHere: !state.doorsOpen });
    document.body.classList.toggle('bright', finale.phase >= 3); // (on the pillar of light the dark under the words is a grey patch: less of it)
    // (three marks: on the way back the seeds you carry, each going out as it is given to the water; then the offering)
    offering.update((finale.phase === 1 || finale.phase === 2) && inPlay && !controlled, finale.phase === 1 ? state.carried : finale.acts, finale.whole);
    // remembering yourself shows the way: a gold light where the companion walks, seen through everything
    // a tall column of gold light over them, sized to stay visible from anywhere on the plain
    const k = Math.max(1, dT * 0.05);
    guide.scale.set(1.6 * k * Math.min(1, 0.5 + dT / 40), 9 * k, 1); // (near by it is slender)
    // (in the hall it stands on the floor under the mask and goes up through it: over it, it was out of the picture)
    if (target) guide.position.set(target.x, inside ? player.ground + 4.4 * k : Math.max(0, target.y || 0) + 1.4 + 3.2 * k, target.z);
    const guideOn = target && (c.awake <= 0 || state.doorsOpen);
    // (not over the words you are reading)
    state.guideClear += (((state.raise > 0.4 && target && target === state.before?.pos) || (c.lit && c.awake <= 0) ? 0 : 1) - state.guideClear) * (1 - Math.exp(-dt * 7));
    // (at arm's length it is gone; indoors its place is never where you stand)
    guide.material.opacity = guideOn ? state.guideClear * state.breathing * (0.75 + 0.25 * Math.sin(t * 3)) * (inside ? 1 : THREE.MathUtils.smoothstep(dT, 2.2, 5.5)) : 0;
    /*
     * And you are turned to it, unhurried: in a narrow window, and mostly in a wide one, the place lay outside the
     * picture, and "Hold Space to see where" showed nothing. Once each time you remember yourself; looking round or
     * walking ends it, and the light at work on something, or the offering, is never looked away from.
     */
    if (state.breathing < 0.3) state.shown = false;
    else if (state.shown) {
      state.shownAt = t;
      if (inside && target && turn.on) turn.aim(player.yaw + bearing(target) - asideOf()); // (the masks go round)
    } else if (state.breathing > 0.7 && t - (state.lookedAt || 0) > 0.4) {
      state.shown = true;
      const way = target ? bearing(target) + (inLotus ? beside(target) : 0) : 0;
      // (also to what stands two steps behind you: there Space did nothing at all. And whoever walks on at once is still turned the rest of the way)
      if (guideOn && inPlay && !turn.on && !state.working && (finale.phase !== 2 || strayed) && dT > (inLotus && Math.abs(way) < 0.9 * half ? world.lotusIn.reach : 1.2) && Math.abs(way) > 0.5 * half)
        turn.to(player.yaw + way - asideOf(), inside ? Math.atan2(target.y - player.ground - 1.66, dT) : 0.03, { at: t, rate: 1.5, slack: 0.05, ...(inside || inLotus ? { walk: true } : { of: target.clone(), by: -asideOf() }) });
    }
    // when the way lies outside the picture, its gold leans in from that side (also for a moment when the goal changes)
    let away = 0;
    if (guideOn && inPlay && dT > 2) {
      const asked = Math.max(state.breathing, teach.over && t - (state.goalAt ?? -99) < 5 ? 0.6 : 0);
      const off = bearing(target);
      away = -Math.sign(off) * Math.min(1, Math.max(0, (Math.abs(off) - half * 0.8) / 0.35)) * asked;
    }
    post.finish.uniforms.way.value = away;
  }

  /* HUD */
  {
    // how far the thing in the lantern's light has come: a stone, the companion, the hollow, a mask, the offering
    let k = 0;
    if (state.raise > 0.5) {
      for (const s of world.steles) if (!s.read && s.progress > k) k = s.progress;
      if (c.awake <= 0 && c.lit) k = Math.max(k, c.waking);
      if (!world.forest.solved) k = Math.max(k, state.hollow);
      if (state.aimed) k = Math.max(k, Math.min(1, state.aimed.hold / 2.6));
      if (finale.phase === 2) k = Math.max(k, finale.held || 0);
    }
    state.working = k > 0.02;
    words.rings({ presence: state.presence, light: k, breathing: state.breathing, asleep: controlled });
  }

  /* the completion of the game */
  if (finale.phase) {
    _lp.setFromMatrixPosition(lantern.group.matrixWorld);
    for (const ev of finale.update(t, dt, { pos: player.pos, raise: state.raise, still: speed < 0.3, breathing: controlled ? 0 : state.breathing, lanternPos: _lp, companion: sleepers.companion, camPos: camera.position, camQuat: camera.quaternion })) {
      if (ev.type === 'arrived') {
        state.goalUntil = t + 60;
        if (state.said) state.said.until = Math.min(state.said.until, t + 0.8); // (what is asked here is said here, not five seconds further on)
      }
      if (ev.type === 'field') {
        // the body's seed, the heart's, the mind's: do, mi, sol, an octave apart from their own low ones
        const f = hz([7, 4, 0][ev.k]);
        later(0.7, () => {
          sound.bell(f, 0.13, 7);
          sound.bell(f / 2, 0.09, 8, 0.02);
          world.waterObj.ring(ev.x, ev.z, 0.8, 1.4);
        });
        state.carried[2 - ev.k] = 0;
        if (finale.phase === 1) state.said = { text: ['The mind’s seed lights the last rings.', 'The heart’s seed lights the second.', 'The body’s seed lights the first rings.'][ev.k], until: t + 5.5 };
      }
      if (ev.type === 'act') sound.bell(hz([0, 4, 7][ev.k]), 0.11, 6);
      if (ev.type === 'whole') for (const [n, a, d] of [[-12, 0.1, 0], [0, 0.09, 0.03], [4, 0.08, 0.06], [7, 0.08, 0.09], [12, 0.07, 0.14]]) sound.bell(hz(n), a, 7, d);
      if (ev.type === 'hush') sound.hush?.(1.8), (state.songFrom = t + 4.4); // (the star's bells are heard alone; then the song comes, whole)
      // the rings one walks through again on the way to the flower answer with their own note, quietly
      if (ev.type === 'echo') sound.bell(hz([7, 4, 0][ev.k]), 0.06, 6), world.waterObj.ring(player.pos.x, player.pos.z, 0.7, 1.0);
      if (ev.type === 'step') world.waterObj.ring(player.pos.x, player.pos.z, 0.7, 0.9);
      if (ev.type === 'light') {
        // the six diamonds, then the three seeds, leave the lantern; a bell for each, up the octave
        sound.bell(NOTES[Math.min(7, ev.i)][1] * (ev.i === 8 ? 2 : 1), 0.12, 6);
        if (ev.i < 6) {
          state.gems = Math.max(0, state.gems - 1);
          drawGems(false);
        } else lantern.removeSeed();
      }
      if (ev.type === 'fused') sound.cue('fused');
      if (ev.type === 'rays') {
        sound.cue('rays');
        state.climbAt = t;
        state.climbed = 0;
      }
      if (ev.type === 'turn') sound.cue('star');
      if (ev.type === 'cuts' && t - (state.lastCut || 0) > 0.125) {
        state.lastCut = t;
        sound.bell(hz(12 + [0, 2, 4, 7, 9][Math.floor(sound.dice() * 5)]), 0.02, 2);
      }
      if (ev.type === 'corner') sound.bell(hz([7, 4, 0][ev.k]), 0.14, 9);
      if (ev.type === 'env') world.refreshEnv();
      if (ev.type === 'free') state.goalUntil = t + 40;
      if (ev.type === 'through') {
        // the last step, and the picture is all light; a silence; one low bell; the card
        Object.assign($('fade').style, { background: '#fff8ea', transition: 'opacity 2.2s ease-in', opacity: '1' });
        sound.hush?.(3.4);
        state.songFrom = t + 11; // (and under the last card it comes back, softly)
        later(3.2, () => {
          sound.bell(hz(-12), 0.14, 12);
          sound.bell(hz(-24), 0.14, 12);
          state.ended = true;
          document.exitPointerLock?.();
          lastCard.show({ line: FINAL_LINE, credits: CREDITS });
        });
      }
    }
    // the scale climbs with the ribbon, twice over and ever faster; the last do is not played: then nothing, until the star
    if (state.climbAt && state.climbed < 14 && t - state.climbAt > 8.6 * Math.pow(state.climbed / 14, 0.68)) {
      const n = state.climbed++;
      sound.bell(NOTES[n % 7][1] * (n > 6 ? 2 : 1), 0.05 + 0.004 * n, n === 13 ? 1.5 : 3);
      if (n > 6) sound.bell(NOTES[n % 7][1], 0.03, 2.5);
    }
    // the slow heartbeat returns with the star, and quickens as you walk into the light
    if (finale.phase >= 4 && !state.ended && t > (state.finaleBeat || 0)) {
      state.finaleBeat = t + (finale.phase >= 5 ? 2.3 - 1.35 * finale.white : 2.3);
      if (finale.phase < 7) sound.thump(0.1 + 0.1 * finale.white, true);
    }
    // on a phone the two buttons say which of them is still wanted
    if (TOUCH && finale.phase === 2) {
      $('tLight').classList.toggle('pulse', finale.acts[2] < 0.5);
      $('tBreath').classList.toggle('pulse', finale.acts[1] < 0.5);
    } else if (TOUCH && finale.phase === 3) $('tBreath').classList.remove('pulse');
    // every step into the light whitens the picture, from the flower's heart outward (picture.js)
    _sp.set(0, 15, -175).project(camera);
    post.finish.uniforms.white.value.set(_sp.z < 1 ? _sp.x * 0.5 + 0.5 : 0.5, _sp.z < 1 ? _sp.y * 0.5 + 0.5 : 0.5, finale.white);
    world.starlight = 0.8 + 0.8 * finale.glow;
    // (the ending stays night now; it used to turn to dawn)
    world.vigil = finale.night;
    sleepers.setThreadQuiet(finale.night);
    // light shafts (the old ending's diamond had them; finale.shafts is 0 now, so this pass stays off)
    const sh = finale.shafts;
    _sp.copy(finale.diamondPos).project(camera);
    const behind = _sp.z > 1;
    const u = _sp.x * 0.5 + 0.5, v = _sp.y * 0.5 + 0.5;
    const off = Math.max(0, Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) - 0.5);
    const k = behind ? 0 : sh * Math.max(0, 1 - off * 2);
    post.shaft.enabled = k > 0.01;
    post.shaft.uniforms.shafts.value = k;
    post.shaft.uniforms.lightPos.value.set(Math.min(1.3, Math.max(-0.3, u)), Math.min(1.3, Math.max(-0.3, v)));
    post.shaft.uniforms.time.value = t;
  }

  autofocus(dt);
  // what the lens makes of this place: the glow, the eye, the curve, the mist (picture.js)
  post.place(world.lens);
  // the pillar's voice: the last lamp's note, an octave down, swelling with each beat; it drops out while the heart falters
  {
    const LT = world.lotusIn.trial;
    const n = world.lotusIn.lamps.reduce((a, L) => a + L.lit, 0);
    // in the drift it goes flat (up to a semitone); in the silence it stops
    const on = inLotus && n > 0 && LT.phase !== 'silence';
    sound.tone((NOTES[Math.max(0, Math.min(7, LT.done ? 7 : n - 1))][1] / 2) * (1 - 0.06 * LT.lean), on ? (LT.done ? 0.045 : 0.036) * Math.min(1, LT.pulse) : 0);
  }
  state.yawWas = player.yaw;
  state.pitchWas = player.pitch;
  if (world.cutscene.active) post.dof.uniforms.focus.value = world.cutscene.focus;
  if (!state.noRender) post.composer.render(dt);
  for (let i = waiting.length - 1; i >= 0; i--) if (--waiting[i].n <= 0) waiting.splice(i, 1)[0].fn();
};
/*
 * Quality that follows the machine. When frames take too long, a step down is tried: first what is least
 * missed (the mist's half-size pass, the lens's softness), then a little sharpness, never below one drawn
 * pixel to a point (or two thirds of what the screen has). A step that does not help is taken back and not
 * tried again: a phone saving its battery, or a pane held at thirty frames a second, is not slow, and
 * would only have lost its sharpness for nothing. Once it has had to come down a second time, it
 * stays down: a picture that keeps changing is worse than one a shade softer. Off under ?debug (test shots must not
 * change size) unless &dr is given.
 */
const STEPS = [[1, true], [1, false], [0.84, false], [0.68, false]]; // [of the full resolution, mist and lens]
const DR = { on: !DEBUG || new URLSearchParams(location.search).has('dr'), full: renderer.getPixelRatio(), at: 0, last: 0, until: 0, sum: 0, n: 0, slow: 0, good: 0, skip: 1, before: 0, from: 0, stay: false, falls: 0, holdUntil: 0 };
const takeStep = (n) => {
  DR.at = n;
  const [k, extras] = STEPS[n];
  post.extras(extras, !TOUCH);
  const pr = DR.full > 1 ? Math.max(1, DR.full * k) : DR.full * Math.max(k, 0.75);
  if (Math.abs(pr - renderer.getPixelRatio()) > 0.01) {
    renderer.setPixelRatio(pr);
    rescale();
    post.resize();
  }
};
const adapt = (now) => {
  const real = now - DR.last;
  DR.last = now;
  if (!DR.on || document.hidden || real > 250 || real <= 0 || !state.started) return;
  DR.sum += Math.min(real, 50); // (one long hitch is not a slow machine)
  DR.n++;
  if (now < DR.until) return;
  // judged by whole stretches of two seconds; the one a step was made in does not count
  const ms = DR.sum / DR.n, few = DR.n < 8;
  DR.until = now + 2000;
  DR.sum = DR.n = 0;
  if (DR.skip-- > 0 || few) return;
  DR.skip = 0;
  if (DR.before) {
    const gain = 1 - ms / DR.before;
    DR.before = 0;
    if (gain < 0.06) {
      takeStep(DR.from);
      DR.stay = true; // the time is not spent in drawing: leave the picture whole
      return;
    }
  }
  DR.slow = ms > 22 ? DR.slow + 1 : 0;
  DR.good = ms < 17.4 ? DR.good + 1 : 0;
  if (DR.slow >= 2 && !DR.stay && DR.at < STEPS.length - 1) {
    DR.before = ms;
    DR.from = DR.at;
    // (the first try takes two steps, so that its answer is clear)
    takeStep(DR.at === 0 ? 2 : DR.at + 1);
    DR.falls++;
    DR.slow = DR.good = 0;
    DR.skip = 1;
    DR.holdUntil = now + 40000;
  } else if (DR.good >= 8 && DR.at > 0 && DR.falls < 2 && now > DR.holdUntil) {
    takeStep(DR.at - 1);
    DR.good = 0;
    DR.skip = 1;
  }
};
// the readout for comparing (see ?sharp above)
const readout = SHARP && ASKED !== null ? document.createElement('div') : null;
let drawn = 0, toldAt = 0;
const tell = (fps) => (readout.textContent = `×${renderer.getPixelRatio().toFixed(2)}${fps ? ` · ${fps} fps` : ''}`);
if (readout) {
  readout.id = 'sharp';
  readout.style.cssText = 'position:fixed;left:calc(8px + env(safe-area-inset-left));top:calc(6px + env(safe-area-inset-top));z-index:30;pointer-events:none;font:11px/1.4 ui-monospace,Menlo,monospace;color:rgba(242,230,204,0.75);text-shadow:0 0 3px #000';
  document.body.append(readout);
  tell();
}
const count = (now) => {
  drawn++;
  if (toldAt && now - toldAt < 1000) return;
  if (toldAt) tell(Math.round((drawn * 1000) / (now - toldAt)));
  toldAt = now;
  drawn = 0;
};
const frame = (now) => {
  requestAnimationFrame(frame); // (first of all: whatever goes wrong in one picture, the next one comes)
  if (paused) {
    // the last picture stays up behind the menu; only a window of another shape needs a new one
    if (stale) post.composer.render(0);
    last = now;
  } else if (!(DEBUG && window.__freeze)) {
    adapt(now);
    tick(now);
  }
  stale = false;
  if (VISIT && now - keptAt > 3000) {
    keptAt = now;
    keepPlace();
  }
  if (readout) count(now);
};

/*
 * Starting at a later chapter (the start screen, the menu, a saved place, the test jumps): everything before it
 * counts as done. The stones are read, the companion is awake and waiting at that chapter's door, and
 * the lantern carries the seeds already won.
 */
function jumpTo(level) {
  const n = LEVELS.indexOf(level);
  if (n <= 0) return;
  const c = sleepers.companion;
  const F = world.forest, S = world.spire;
  for (const s of world.steles) if (s.required) (s.read = true), (s.progress = 1);
  state.gems = gemsNeeded();
  drawGems(false);
  c.awake = c.waking = 1;
  world.openDoors();
  state.doorsOpen = true;
  state.doorsAt = state.t;
  const stand = (p, toward) => {
    player.pos.set(p.x, 0, p.z);
    player.vel.set(0, 0, 0);
    player.yaw = Math.atan2(-(toward.x - p.x), -(toward.z - p.z));
    player.pitch = 0.04;
    state.yawWas = null;
  };
  if (n === 1) {
    c.free = F.entrance.clone().addScaledVector(F.across, mouthSide());
    stand(F.entrance.clone().addScaledVector(F.out, 10), F.pos);
  }
  if (n >= 2) {
    F.wake();
    state.passed = [true, true, true, true];
    state.forestDone = true;
    lantern.addSeed(new THREE.Color(0.4, 2.2, 1.3)); // the body's seed, green
  }
  if (n === 2) {
    c.free = S.doorPos.clone().addScaledVector(S.facing, 22).addScaledVector(new THREE.Vector3(S.facing.z, 0, -S.facing.x), -3);
    stand(S.doorPos.clone().addScaledVector(S.facing, 34), S.doorPos);
  }
  if (n >= 3) {
    state.towerDone = true;
    // (its hall as it was left: entered afresh, its last mask took you into a scene that had no end any more)
    const I = world.interior;
    for (const M of I.special) (M.faced = true), (M.gone = 1), (M.m.visible = false);
    I.trial.count = I.special.length;
    I.trial.done = true;
    lantern.addSeed(new THREE.Color(0.6, 1.0, 2.4)); // the tower's seed, blue
    c.free = new THREE.Vector3(-4, 0, -138);
  }
  if (n === 3) stand(new THREE.Vector3(0, 0, -92), new THREE.Vector3(0, 0, -175));
  if (n === 4) {
    state.lotusDone = true;
    lantern.addSeed(new THREE.Color(2.4, 0.6, 0.45)); // the heart's seed, red
    stand(HOME, new THREE.Vector3(0, 0, -175));
    comeHome();
    finale.start(state.t);
  }
}
for (const b of document.querySelectorAll('#levels button')) {
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    enter(b.dataset.level);
  });
}

/*
 * The saved place (save.js): which chapter, what has been done in it, and where the player stood. Kept every few
 * seconds and whenever the game is left; nothing else is stored.
 */
let keptAt = 0;
function keepPlace() {
  if (!VISIT || leaving || !state.started || state.fading || state.cut || state.walk || state.asleepFor > 0) return;
  if (finale.phase >= 5 && state.ended) return forgetPlace(); // the game is finished
  if (finale.phase === 3 || finale.phase === 4) return; // (a few minutes of watching: it is taken up from before them)
  const I = world.interior, L = world.lotusIn;
  const inHall = I.contains(player.pos), onLake = L.contains(player.pos);
  const at = state.lotusDone ? 'ending' : state.towerDone ? 'lotus' : state.forestDone ? 'tower' : state.doorsOpen || sleepers.companion.awake > 0 ? 'forest' : 'plain';
  const stones = world.steles.flatMap((s, i) => (s.read ? [i] : []));
  const r = (n) => Math.round(n * 100) / 100;
  // (nothing worth keeping yet)
  if (at === 'plain' && !stones.length) return;
  savePlace({
    at,
    stones,
    gates: state.passed.flatMap((p, k) => (p ? [k] : [])),
    masks: I.special.flatMap((M, k) => (M.faced ? [k] : [])),
    lamps: at === 'lotus' ? L.trial.active : 0,
    inside: (at === 'tower' && inHall) || (at === 'lotus' && onLake),
    given: finale.phase >= 5, // (all given back, and on the way into the light: that is not asked for twice)
    spot: [r(player.pos.x), r(player.pos.z), r(player.yaw)],
  });
}
function takeUp(p) {
  if (p.at !== 'plain') jumpTo(p.at);
  if (p.at === 'ending' && p.given) finale.skipTo(5, state.t);
  const I = world.interior, L = world.lotusIn;
  for (const i of p.stones) if (world.steles[i]) Object.assign(world.steles[i], { read: true, seen: true, progress: 1 });
  if (p.at === 'plain') state.gems = Math.min(gemsNeeded(), world.steles.filter((s) => counts(s) && s.read).length);
  drawGems(false);
  if (p.at === 'forest') for (const k of p.gates) if (k < state.passed.length) (state.passed[k] = true), world.forest.crossed(k); // (and the wood is awake as far as you had come)
  if (p.at === 'tower') {
    for (const k of p.masks) if (I.special[k]) (I.special[k].faced = true), (I.special[k].gone = 1), (I.special[k].m.visible = false);
    I.trial.count = I.special.filter((M) => M.faced).length;
  }
  if (p.at === 'lotus' && p.lamps) L.debugLight(p.lamps, state.t);
  const place = p.inside ? (p.at === 'tower' ? I : L) : null;
  if (place) player.pos.set(place.entry.x, 0, place.entry.z), (player.yaw = 0), (player.pitch = 0.02);
  // (where you stood; an older save has no spot in the hall or on the lake)
  if (p.spot && !!place === (p.spot[0] > 1000)) player.pos.set(p.spot[0], 0, p.spot[1]), (player.yaw = p.spot[2]), (player.pitch = 0);
  // (in the wood you are set down on the water, where the way is: you may have left it behind a root or against a trunk)
  if (p.at === 'forest' && !place) {
    const { F, along, acr } = forestFrame();
    if (along > -40 && along < 97 && Math.abs(acr) < 45) player.pos.copy(F.pos).addScaledVector(F.out, Math.max(along, 22)).addScaledVector(F.across, THREE.MathUtils.clamp(acr, -2.5, 2.5)).setY(0);
  }
  state.faceGoal = true; // (and facing what comes next)
  turn.stop(); // (the way home from the lotus turns the view: that is over)
  player.vel.set(0, 0, 0);
  state.prevAlong = null;
  // and she who leads is a few steps before you again (jumpTo put her where she leads to, which may be far)
  const c = sleepers.companion;
  if (!place && c.free && !finale.phase) {
    const F = world.forest, goal = c.free.clone();
    const rel = player.pos.clone().sub(F.pos), wood = p.at === 'forest' && rel.dot(F.out) < 97 && Math.abs(rel.dot(F.across)) < 30;
    const to = (wood ? F.pos : goal).clone().sub(player.pos).setY(0), d = to.length();
    if (!wood) c.goal = goal;
    if (d > 8) c.free.copy(player.pos).addScaledVector(to, 5 / d).add(new THREE.Vector3((to.z / d) * 1.3, 0, (-to.x / d) * 1.3));
  }
}

/*
 * The scene as it is drawn in one of the places: that place alone, with the lantern (not in the thread scene), into a
 * buffer. A shader is built for the lamps it is drawn among, and each place has its own lamps.
 */
function asIn(place, act) {
  const all = scene.children;
  const seen = PLACES.map((p) => p.visible);
  const lanternSeen = lantern.group.visible;
  const target = renderer.getRenderTarget();
  try {
    PLACES.forEach((p) => (p.visible = p === place));
    lantern.group.visible = place !== world.cutscene?.group;
    scene.children = all.filter((o) => o === place || !PLACES.includes(o));
    renderer.setRenderTarget(post.composer.renderTarget1);
    return act();
  } catch (e) {
    console.warn('could not be made ready ahead; it will be when it is first seen', e);
  } finally {
    scene.children = all;
    PLACES.forEach((p, i) => (p.visible = seen[i]));
    lantern.group.visible = lanternSeen;
    renderer.setRenderTarget(target);
  }
}
/**
 * All that the first picture does not show, in every place. The shaders first: nothing stops for those. Then, thing by
 * thing, what makes the picture stand still for a moment (on a first visit; later the browser has kept it): only when
 * that is not noticed.
 */
async function makeRest(turn = oneFrame, atOnce = 2, moment = unnoticed) {
  const rest = PLACES.map((place) => [place, ahead.list(place, scene.children.filter((o) => o === place || !PLACES.includes(o)))]);
  for (const [place, things] of rest) await ahead.ask(place, things, turn, atOnce);
  for (const [place, things] of rest) {
    await ahead.make(place, things, moment);
    // (what throws a shadow has a shader of its own for that; the hall sees to its own: tower-interior.js)
    if (place === world.interior.group) for (let i = 0; i < 60 && world.interior.warm?.(renderer, PLACES, lantern.group, post.composer.renderTarget1) === false; i++) await moment();
  }
  mark('all ready');
}
/** The place the player stands in: all of an inner one, of the plain what is seen from here. */
async function readyHere() {
  const place = PLACES.find((p) => p.visible) ?? world.outdoor;
  const eye = new THREE.PerspectiveCamera(Math.min(120, camera.fov * 1.5), camera.aspect, camera.near, camera.far);
  eye.position.copy(camera.position);
  eye.quaternion.copy(camera.quaternion);
  eye.updateMatrixWorld();
  scene.updateMatrixWorld();
  await readied(place, ahead.list(place, scene.children.filter((o) => o === place || !PLACES.includes(o)), place === world.outdoor ? eye : null, true));
  if (place === world.interior.group) for (let i = 0; i < 300 && world.interior.warm?.(renderer, PLACES, lantern.group, post.composer.renderTarget1, true) === false; i++) await soon();
}
const oneFrame = () => new Promise((go) => afterFrames(1, go));
/** Waits until the view rests, or the dark or a card lies over it; and never so soon after the last time that it would be felt. */
const unnoticed = (() => {
  let rests = 0, since = 0, yaw = 0, pitch = 0;
  return async () => {
    do {
      await oneFrame();
      const turned = Math.abs(player.yaw - yaw) + Math.abs(player.pitch - pitch);
      [yaw, pitch] = [player.yaw, player.pitch];
      rests = turned > 0.0015 || Math.hypot(player.vel.x, player.vel.z) > 0.15 ? 0 : rests + 1;
      since++;
    } while (since < 10 || !(rests > 20 || state.fading || state.card));
    since = 0;
  };
})();
// the stone's and the bark's pixels, worked out beside the page (maps.js), and the moon
await Promise.all([mapsMade, world.moonThere]);
mark('maps made');
const WARM = VISIT || new URLSearchParams(location.search).has('warm');
if (DEBUG) {
  if (!VISIT) {
    // (a test begins when all is there)
    pictured();
    await Promise.all([armThere, world.sharpenMoon(), people?.baked]);
    showLate();
    if (WARM) await Promise.all([plainReady, peopleReady]).then(() => makeRest(soon, Infinity, soon));
    opening.skip();
    opening.armed(-1e9);
    begin();
    $('start').style.display = 'none';
  }
  window.__g = {
    player,
    state,
    sleepers,
    people,
    get hand() {
      return hand;
    },
    lantern,
    sound,
    post,
    renderer,
    world,
    keys,
    finale,
    camera,
    scene,
    words,
    sound,
    input,
    menu,
    ahead,
    places: PLACES,
    // testing: advance the game by n frames even when the page is hidden (requestAnimationFrame pauses then)
    step(n = 1, render = true) {
      let now = last;
      state.noRender = world.noRender = !render;
      if (render) shadowTick = 0; // a test shot always has fresh shadows
      for (let i = 0; i < n; i++) tick((now += 1000 / 60));
      state.noRender = world.noRender = false;
    },
    later,
    tp(x, z, yaw = player.yaw, pitch = player.pitch) {
      player.pos.set(x, 0, z);
      player.vel.set(0, 0, 0);
      player.yaw = yaw;
      player.pitch = pitch;
    },
  };
  // testing only: ?debug&at=forest|tower|lotus|finale starts there with the earlier levels done
  const at = new URLSearchParams(location.search).get('at');
  if (at === 'forest' || at === 'tower') jumpTo(at);
  if (at === 'lotus') {
    jumpTo('lotus');
    // straight inside; &lit=3 starts at the drift, &lit=7 at the silence
    player.pos.copy(world.lotusIn.entry);
    player.yaw = 0;
    const lit = +new URLSearchParams(location.search).get('lit');
    if (lit) world.lotusIn.debugLight(lit, state.t);
  }
  if (at === 'finale') {
    // ?debug&at=finale[&phase=2..5]: the lotus done, the finale begun
    jumpTo('ending');
    const ph = +new URLSearchParams(location.search).get('phase');
    if (ph >= 2) {
      player.pos.set(0, 0, 4);
      player.yaw = 0;
      finale.skipTo(ph, state.t);
    }
  }
}

if (WARM) {
  // (and what hangs in the air besides: sparks, the column of light)
  const airReady = readied(world.outdoor, ahead.list(world.outdoor, scene.children.filter((o) => !PLACES.includes(o)), first));
  // (whatever may keep the card: after half a minute the game opens all the same, and stops a little where it must)
  await Promise.race([Promise.allSettled([lensReady, plainReady, peopleReady, airReady, people?.baked]), new Promise((go) => setTimeout(go, 30000))]);
  mark('shaders prepared');
  // the first pictures; then the game can be woken, and all else is made ready behind the title
  afterFrames(2, async () => {
    ready = true;
    mark('ready');
    window.__loaded?.();
    const chapter = VISIT && chosenChapter();
    if (chapter) enter(chapter);
    await ahead.done(soon); // (on a first visit the card is a while at the first picture; nothing more is asked of it till then)
    pictured(); // (now the lantern and the arm)
    if (!VISIT) return;
    if (settings.sound > 0) sound.songs.fetch(SONGS[saved?.at ?? 'plain'].song).catch(() => {}); // (its song; not unpacked before it is wanted)
    // what was left out of the first picture; the moon in full; then all the rest
    readied(world.outdoor, ahead.list(world.outdoor, world.late), ...gently).finally(showLate).then(() => armThere).then(() => world.sharpenMoon()).finally(() => makeRest());
  });
} else window.__loaded?.();
built = true;
if (redrawDue) redraw();
requestAnimationFrame(frame);
