import * as THREE from 'three';
import { drive } from './light.js'; // (first: it rewrites the engine's light loop before anything is compiled)
import { glowTexture } from './textures.js';
import { buildHouse, W, H, Z_BACK, Z_END, MASK_WALL, MASK_SCONCES, CHANDELIERS, SACK_AT, WATER, Z_STAIR_END } from './house.js';
import { buildVessel } from './vessel.js';
import { loadPeople } from './people.js';
import { buildSack } from './sack.js';
import { buildChild } from './child.js';
import { buildMaskHall } from './masks.js';
import { dressHouse } from './dressing.js';
import { buildAlbedo } from './albedo.js';
import { buildRubedo } from './rubedo.js';
import { makeHand } from './pick.js';
import { makeWords } from './words.js';
import { save } from './save.js';
import { LINES, TIPS, HINTS, PAUSE_HOW, LETTERS, ALBEDO, RUBEDO, INTRO, RETURNS, RETURNS_AGAIN, DISTIL, BLACK, LOADING, SETTINGS } from './texts.js';
import { settings, buildSettings, makePad, makeSpark, fovFor } from './feel.js';
import { makePost, Sound } from './fx.js';
import { music } from './music.js';
import { makeFloorReflection } from './reflect.js';
import { applyBake } from './bake.js';
import { paintDecay, ageMaterial } from './decay.js';
import { wet } from './drown.js';
import { buildDecor } from './decor.js';
import { makeWater } from './water.js';

/*
 * Shadow to Gold · level 1 (Nigredo): the corridor of the house and the hall of masks.
 * You walk with the sealed vessel floating low at the right of the view. On the wall hang sixteen
 * masks. A white one you pick comes to you, shows what it is, and goes back. A black one asks if it
 * is yours: taken, it becomes a shadow of your own shape loose in the corridor, which grows until
 * you go to it and through it. Three of them faced, and the door that was never there opens.
 * See ../PLAN.md (section 10) for the design and ./BUILD.md for how this is put together.
 * (The statues of src/gallery.js belong to level 2 and are no longer built here.)
 */

const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');
/* Level II (albedo, src/albedo.js) is under the house. On since 2026-11-23 (the owner: "build albedo now"); ?noalbedo shows the old threshold card instead. */
const ALBEDO_ON = !params.has('noalbedo');
/* Level III (rubedo, src/rubedo.js). Not on the main path: the player chooses it with its card on the intro page (the
 * owner, 2026-11-25: "people can choose in this prototype"), or ?rubedo / ?at=rubedo; and since 2026-12-23 from the card
 * that ends Albedo (goDown). Once gone down in a round, the way stays open for that round (save.level 3). */
let RUBEDO_ON = ALBEDO_ON && (params.has('rubedo') || params.get('at') === 'rubedo');
const TOUCH = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches);
/*
 * The lighter setting for phones: on a touch device, or with ?lite (?full forces the whole look on a phone).
 * The surfaces and the console stay; the chandelier models, busts, clock and paintings, the floor's mirror
 * and the masks' shadows go, and the flask's shadow map is halved.
 */
const LITE = (TOUCH && !params.has('full')) || params.has('lite');
/* Touch controls show on a touch device, and also from the first finger that lands (a laptop with a touch screen, a phone the browser did not announce). */
const touch = { on: TOUCH };
const touchOn = () => {
  touch.on = true;
  document.body.classList.add('touch');
};
if (TOUCH) touchOn();
const $ = (id) => document.getElementById(id);
/*
 * A button that works by tap as well as by click. While the game is running it takes every touch for walking
 * and looking (and so the browser makes no click of a tap): the pause card's Go on and Start again did nothing
 * on a phone (owner, 2026-11-17). Each button here answers its own touchend, and that stops the click after it.
 */
const onTap = (el, fn) => {
  el.addEventListener('click', fn);
  el.addEventListener('touchend', (e) => (e.preventDefault(), fn(e)), { passive: false });
};

/* ── the studio mark: three spiral arms ── */
{
  const arm = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const a = t * Math.PI * 1.55, r = 6 + t * 40;
    arm.push(`${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`);
  }
  const svg = [0, 120, 240].map((d) => `<path d="${arm.join(' ')}" transform="rotate(${d})" fill="none" stroke="#f2e6cc" stroke-width="5" stroke-linecap="round"/>`).join('');
  $('mark').innerHTML = svg;
  $('mark2').innerHTML = svg;
}

/** The distillation you are in (texts.js, DISTIL): 1 the first time through. */
const ROUND = save.data.round;

/*
 * The introduction page (INTRO in texts.js) before the title card. "Begin" is the real path; a playable level card
 * sets `startAt` for this visit only, so nothing is saved by jumping. ?debug and ?at=... skip the page.
 */
let startAt = params.get('at');
{
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  $('intro-studio').textContent = INTRO.studio;
  $('intro-title').innerHTML = INTRO.title.map(esc).join(' <br />').replace('GOLD', '<span class="au">GOLD</span>');
  $('intro-tag').textContent = INTRO.tag;
  $('intro-concept').innerHTML = INTRO.concept.map((l) => `<p>${esc(l)}</p>`).join('');
  $('intro-begin').textContent = INTRO.begin;
  $('intro-hint').textContent = INTRO.testHint;
  const intro = $('intro');
  // the title card names the level you are about to play (it is written for level I in index.html)
  const card = { level: document.querySelector('#start .level'), howto: document.querySelector('#start .howto') };
  const own = ROUND > 1 ? { level: `I · NIGREDO\n${DISTIL.name(ROUND)}`, howto: DISTIL.card(ROUND, save.data.turned && save.facedNow === save.data.faced.length) } : { level: card.level.textContent, howto: card.howto.innerHTML };
  const setCard = (at) => {
    const c = INTRO.start[at] ?? own;
    card.level.textContent = c.level;
    card.howto.innerHTML = c.howto;
  };
  setCard(startAt);
  const leave = (at) => {
    startAt = at;
    if (at === 'rubedo') RUBEDO_ON = true; // chosen on its card
    setCard(at);
    intro.classList.add('hidden');
    document.body.classList.remove('intro');
    setTimeout(() => (intro.style.display = 'none'), 1000);
  };
  const cards = $('intro-cards');
  INTRO.cards.forEach((c0) => {
    const c = c0.at === 'rubedo' && ALBEDO_ON ? { ...c0, playable: true, text: c0.textOn } : c0;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lcard' + (c.playable ? '' : ' off');
    b.innerHTML = `<span class="num">${esc(c.num)}</span><span class="nm">${esc(c.name)}</span><span class="sb">${esc(c.sub)}</span><span class="tx">${esc(c.text)}</span>` + (c.playable ? `<span class="try">${esc(INTRO.test)}</span>` : '');
    if (!c.playable) {
      b.disabled = true;
      b.setAttribute('aria-disabled', 'true');
    } else onTap(b, (e) => (e.stopPropagation(), leave(c.at)));
    cards.appendChild(b);
  });
  onTap($('intro-begin'), (e) => (e.stopPropagation(), leave(params.get('at'))));
  // a new round goes straight to its own title card
  let next = false;
  try {
    next = sessionStorage.getItem('st2g.nextRound') === '1';
    sessionStorage.removeItem('st2g.nextRound');
  } catch {}
  if (next) leave(null);
  if (DEBUG || next || params.has('at')) {
    intro.style.display = 'none';
    document.body.classList.remove('intro');
  }
}

/*
 * Those words come first, and the browser gets a moment to show them (2026-12-23). What follows builds the house in one
 * go: a second of work, on a phone several, and the page stood empty all that while. (A hidden page is given no
 * frames, so it does not wait for one.)
 */
$('intro-load').textContent = LOADING.intro;
await new Promise((go) => {
  const t = setTimeout(go, 200);
  requestAnimationFrame(() => setTimeout(() => (clearTimeout(t), go()), 0));
});

/* ── renderer ── */
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
/*
 * How sharp the picture is (2026-11-26, the owner: "improve the quality on the phone"). A phone was drawn at pixel
 * ratio 1, a third of an iPhone's own in each direction, and stretched: soft. Now it starts at 1.5 and the game
 * watches its own frames (quality, below): it goes sharper while the phone keeps up (to 2) and back down when it
 * does not (to 1, as before). A computer starts at 1.5 and only ever steps down. ?pr=1.25 fixes it, for testing.
 */
const PR_FIXED = params.has('pr') ? +params.get('pr') : null;
const PR = { now: PR_FIXED ?? Math.min(devicePixelRatio, 1.5), max: PR_FIXED ?? Math.min(devicePixelRatio, TOUCH ? 2 : 1.5), min: PR_FIXED ?? Math.min(devicePixelRatio, 1) };
renderer.setPixelRatio(PR.now);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NoToneMapping; // the finish pass grades the image
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap; // soft by default in this three.js version
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
scene.fog = new THREE.FogExp2(new THREE.Color(0.006, 0.005, 0.003), 0.03);
const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.03, 120);
camera.rotation.order = 'YXZ';
scene.add(camera);
// the faintest fill, so black still has shape in it
scene.add(new THREE.HemisphereLight(new THREE.Color(0.9, 0.7, 0.45), new THREE.Color(0.25, 0.2, 0.12), 0.012));

const glowTex = glowTexture();
const house = buildHouse(scene, glowTex, { coded: params.has('nodress') });
const sack = buildSack(scene, SACK_AT);
const vessel = buildVessel(glowTex);
if (LITE) vessel.light.shadow.mapSize.set(512, 512);
// the phone keeps the coded chandeliers (no models), whose candle halos are large: on a small screen they
// read as blinding discs, so they are drawn smaller there
if (LITE) for (const f of house.flames) f.haloSize *= 0.5;
const post = makePost(renderer, scene, camera, { lite: LITE });
// the floor mirrors the corridor; the haze motes and the dust are left out of the mirror
const refl = makeFloorReflection(renderer, scene, camera, house.floorMat);
// the cellar's black water mirrors too, with its own pass (only one of the two runs at a time)
const waterRefl = makeFloorReflection(renderer, scene, camera, house.waterMat, { planeY: WATER, key: 'water', streak: 1 });
waterRefl.u.reflStrength.value = 1.6;
waterRefl.u.glowStrength.value = 0.004;
// the candles' light baked in Blender (bake.js); ?nobake shows the corridor without it
// the water moves, rings spread from what moves in it, and you see into it (water.js)
const water = makeWater(house.waterMat, { shallowZ: house.cellar.waterZ0, lite: LITE, detail: wet.detail });
{
  const wz = house.cellar.waterZ0;
  water.track(() => (player.y < WATER - 0.05 && player.pos.z < wz && player.pos.z > -1000 && !rubedo?.here(player) ? player.pos : null), 0.0032, 0.5);
  // the candles standing at the waterline on the stair send out a slow ring now and then
  scene.updateMatrixWorld(true);
  const _f = new THREE.Vector3();
  const spots = [];
  for (const f of house.flames) {
    f.mesh.getWorldPosition(_f);
    // one per cluster of candles
    if (_f.y > WATER - 0.1 && _f.y < WATER + 0.45 && _f.z < wz + 0.5 && !spots.some((q) => q.distanceTo(_f) < 0.5)) spots.push(_f.clone().setY(WATER));
  }
  for (const at of spots) water.bob(() => at, 0.0009, 6);
}
// the water mirrors the nearest candle flames one by one, as shards (water.js); on the phone they are all the mirror it has
const flameAt = [];
const _fwd = new THREE.Vector3();
let flamesAge = 9;
const waterFlames = () => {
  if ((flamesAge += 1) > 15 || !flameAt.length) {
    flamesAge = 0;
    flameAt.length = 0;
    const f = new THREE.Vector3();
    scene.traverseVisible((o) => {
      if (o.material !== house.flameMat) return;
      o.getWorldPosition(f);
      if (f.y > WATER + 0.01 && f.z < Z_END) flameAt.push({ p: f.clone(), d: 0 });
    });
  }
  // only what is ahead can be mirrored in the water before you
  camera.getWorldDirection(_fwd);
  for (const q of flameAt) {
    q.d = q.p.distanceToSquared(camera.position);
    if (_fwd.x * (q.p.x - camera.position.x) + _fwd.z * (q.p.z - camera.position.z) < 0.3) q.d += 1e6;
  }
  flameAt.sort((a, b) => a.d - b.d);
  water.setFlames(flameAt.filter((q) => q.d < 1e6).map((q) => q.p));
};
const bakeK = params.has('nobake') ? null : applyBake([house.floorMat, house.wallMat, house.panelMat, house.joinMat, house.ceilMat]);
// what time has done to the corridor: painted once by the graphics card (decay.js); ?noage shows it new
const age = { k: { value: params.has('noage') ? 0 : 1 }, painted: null };
if (!params.has('noage')) {
  age.painted = paintDecay(renderer, { lite: LITE });
  ageMaterial(house.wallMat, 'wall', age.painted, age.k);
  ageMaterial(house.ceilMat, 'ceil', age.painted, age.k);
  ageMaterial(house.floorMat, 'floor', age.painted, age.k);
  ageMaterial(house.panelMat, 'wood', age.painted, age.k);
  ageMaterial(house.joinMat, 'wood', age.painted, age.k);
}
// and what has gathered in it: hanging paper, webs, rubble, a worn runner, light under some of the doors (decor.js)
if (age.painted) ((wet.detail.value = age.painted.detail), (wet.damask.value = age.painted.damask), (wet.k.value = 1)); // (below the house: drown.js)
const decor = age.painted && !params.has('nodecor') ? buildDecor({ scene, house, torn: { L: age.painted.reader('wallL'), R: age.painted.reader('wallR') }, lite: LITE }) : null;
if (decor) refl.hideAlso(decor.noMirror);
const sound = new Sound();
const words = makeWords(camera, () => (touch.on ? 'touch' : 'desk'));
/* Things that happen a little later, on the game's own clock (so they also run when frames are stepped by hand). */
const timers = [];
const later = (seconds, fn) => timers.push({ at: state.t + seconds, fn });

/* The vessel rides on a rig that follows the eye a beat late, so it swings a little as you turn. */
const rig = new THREE.Group();
scene.add(rig);
// (a wide lens stretches what is at its corner, and the flask is always at its corner: it was an egg. It is sheared the
// other way, so it is seen as if it hung straight before the eye)
const lens = new THREE.Group();
lens.matrixAutoUpdate = false;
rig.add(lens);
lens.add(vessel.group);
const straighten = () => {
  const p = vessel.group.position, k = (1 - vessel.large) / Math.max(0.05, -p.z);
  lens.matrix.set(1, 0, -p.x * k, -p.x * k * -p.z, 0, 1, -p.y * k, -p.y * k * -p.z, 0, 0, 1, 0, 0, 0, 0, 1);
  lens.matrixWorldNeedsUpdate = true;
};

/* ── dust in the air, lit by the vessel as it passes ── */
const dust = (() => {
  const N = 420, BOX = 7;
  const g = new THREE.BufferGeometry();
  const p = new Float32Array(N * 3), s = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    p[i * 3] = (Math.random() - 0.5) * BOX;
    p[i * 3 + 1] = Math.random() * H;
    p[i * 3 + 2] = (Math.random() - 0.5) * BOX;
    s[i] = Math.random();
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setAttribute('seed', new THREE.BufferAttribute(s, 1));
  const u = { time: { value: 0 }, eye: { value: new THREE.Vector3() }, lightPos: { value: new THREE.Vector3() }, lightPow: { value: 1 }, floorY: { value: 0 }, px: { value: renderer.getPixelRatio() * innerHeight } };
  const m = new THREE.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      attribute float seed; uniform float time; uniform vec3 eye; uniform vec3 lightPos; uniform float lightPow; uniform float px; uniform float floorY;
      varying float vB;
      void main() {
        // the motes drift, and the box of them wraps around the eye along the corridor
        // (in the air of whatever floor you stand on: the cellar, the cave)
        vec3 p = position + vec3(0.0, floorY, 0.0) + vec3(sin(time * 0.11 + seed * 40.0), sin(time * 0.07 + seed * 17.0) * 0.6, cos(time * 0.09 + seed * 29.0)) * 0.25;
        p.z = eye.z + mod(p.z - eye.z + ${(BOX / 2).toFixed(1)}, ${BOX.toFixed(1)}) - ${(BOX / 2).toFixed(1)};
        p.x = clamp(p.x, -${(W / 2 - 0.05).toFixed(2)}, ${(W / 2 - 0.05).toFixed(2)});
        float d = distance(p, lightPos);
        // (held back near a strong light: a mote is a fleck, never a lamp)
        vB = min(0.5, lightPow * 0.012 / (0.02 + d * d)) * (0.4 + 0.6 * seed);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(px * 0.0032 / max(-mv.z, 0.05), 1.0, 5.0);
      }`,
    fragmentShader: /* glsl */ `
      varying float vB;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(vec3(1.0, 0.72, 0.42) * vB * smoothstep(0.5, 0.1, r), 1.0);
      }`,
  });
  const pts = new THREE.Points(g, m);
  pts.frustumCulled = false;
  scene.add(pts);
  return { u };
})();

/* ── state ── */
const START = new THREE.Vector3(0, 0, 2.2);
const EYE = 1.62;
const player = { y: 0, pos: START.clone(), vel: new THREE.Vector3(), yaw: 0, pitch: -0.05, stride: 0, lastStep: 0, speed: 0 };
const state = { started: false, ended: false, t: 0, charge: 1, runDebt: 0, lastBeat: 0, faced: save.facedNow, facedAt: null, doorAt: save.facedNow >= 3 ? -10 : null };
/** The Shadow: where it stands, how tall it has grown, how near it feels. `facing` (below) says which mask gave it a face. */
const sh = { awake: false, pos: new THREE.Vector3(0, 0, 0), dread: 0, fade: 1, scale: 1, grow: 0, meet: false, dip: 0, gait: 0, stride: 0, prev: new THREE.Vector3(), lastStep: 0, prevDist: 0, echo: 0 };
const EXPOSURE = post.finish.uniforms.exposure.value;
const keys = {};
/* ?debug: keys 1 to 4 show the four stages in the glass (black, white, red, gold); 0 returns to the game. ?demo cycles them. */
const demo = { stage: null };


/* Man or woman (PLAN.md 10.3): chosen on the title card, saved, changeable only there. */
let gender = params.get('g') || save.data.gender || (DEBUG ? 'man' : null);
const whoButtons = [...document.querySelectorAll('#who button')];
/** The cave was reached in this round and not finished: you may go on from the dark stair (PLAN.md 10.6.6). */
const canWakeByFire = () => ALBEDO_ON && !startAt && save.data.level === 3 && !save.data.rubedo.done && save.facedNow >= 3 && save.data.gold;
/** The water under the house was reached in this round: you may go on from the foot of the stair. */
const canWakeByWater = () => ALBEDO_ON && !startAt && save.data.level >= 2 && save.facedNow >= 3 && !save.data.rubedo.done;
const showChoice = () => {
  whoButtons.forEach((b) => b.classList.toggle('on', b.dataset.g === gender));
  if (!ready) return;
  $('go').style.display = gender ? '' : 'none';
  $('choose').style.display = gender ? 'none' : '';
  $('restart').style.display = save.hasProgress ? '' : 'none';
  $('wakefire').style.display = canWakeByFire() && gender ? '' : 'none';
  $('wakewater').style.display = canWakeByWater() && gender ? '' : 'none';
  $('start').classList.toggle('fire', canWakeByWater() && !!gender);
};
whoButtons.forEach((b) =>
  onTap(b, (e) => {
    e.stopPropagation();
    gender = b.dataset.g;
    showChoice();
  }),
);
$('wakewater').textContent = RUBEDO.wakeByWater;
onTap($('wakewater'), (e) => {
  e.stopPropagation();
  if (!ready || !gender) return;
  startAt = 'water';
  if (!touch.on) lock();
  wake();
});
$('wakefire').textContent = RUBEDO.wakeByFire;
onTap($('wakefire'), (e) => {
  e.stopPropagation();
  if (!ready || !gender) return;
  startAt = 'fire';
  if (!touch.on) lock();
  wake();
});
onTap($('restart'), (e) => {
  e.stopPropagation();
  save.reset();
  location.reload();
});

/*
 * Waking. The tap is answered at once ("Waking…", the mark turning); the house is built and every program made ready
 * for the graphics card behind the black card (compileAsync: the driver's own threads, so the page does not freeze),
 * one picture is drawn unseen (the pictures go up), and only then does the card fade. Without this the screen stood
 * still for about four seconds after the tap (2026-11-26).
 */
const wake = () => {
  if (state.started || state.waking || !ready || !gender) return;
  state.waking = true;
  if (!DEBUG) {
    sound.start(); // (inside the tap: a browser only lets sound start from one)
    music.start(sound.ctx, startAt === 'rubedo' || startAt === 'fire' ? 2 : startAt === 'albedo' || startAt === 'water' ? 1 : 0);
  }
  $('start').classList.add('waking');
  $('go').innerHTML = `<span>${LOADING.waking}</span>`;
  $('wakefire').style.display = $('wakewater').style.display = 'none';
  $('restart').style.display = 'none';
  document.body.classList.add('busy');
  // two frames, so the words are on the screen before the work starts
  requestAnimationFrame(() => requestAnimationFrame(() => begin()));
};
const prepare = async () => {
  state.preparing = true;
  try {
    const rt = renderer.getRenderTarget();
    renderer.setRenderTarget(post.composer.readBuffer); // (the programs depend on what is drawn into)
    const done = renderer.compileAsync(scene, camera);
    renderer.setRenderTarget(rt);
    await Promise.race([done, new Promise((ok) => setTimeout(ok, 15000))]);
  } catch (e) {
    console.warn('Preparing the programs:', e);
  }
  await new Promise((ok) => requestAnimationFrame(ok));
  state.preparing = false;
};
/** Builds level III: as you wake, or from the card at the end of level II (goDown). */
let openCave = null;
const begin = () => {
  if (state.started || !ready || !gender) return;
  state.started = true;
  state.startedAt = performance.now();
  save.set({ gender });
  // your own unseen body and the shadows you will face have your shape; the hand is yours too
  child.child.wear(gender === 'woman' ? 'girl' : 'boy');
  body = people.makeBodyCaster(gender);
  scene.add(body.obj);
  shadow = people.makeShadowFigure(scene, glowTex, gender);
  shadow.u.crack.value = age.painted?.detail ?? null;
  shadow.obj.visible = false;
  shadow.shells.forEach((m) => (m.visible = false));
  scene.add(shadow.obj);
  makeHand(camera, gender)
    .then((h) => {
      hand = h;
      window.__g.hand = h;
    })
    .catch((err) => console.error('The hand did not load:', err));
  // level II waits under the house: its statue is the one the choice sets (Venus for a man, Apollo for a woman)
  if (ALBEDO_ON) {
    // ?at=albedo (or the level II card on the intro page) plays level II from its beginning, the horse first:
    // its earlier progress is not restored, and this visit's is not saved (the real path keeps both)
    const fresh = startAt === 'albedo' || startAt === 'rubedo';
    const lvlSave = fresh ? { data: save.data, add() {}, set() {}, setRubedo() {} } : save;
    albedo = buildAlbedo({ scene, house, people, glowTex, renderer, gender, lite: LITE, api: { teleport, words, vessel, sound, later, save: lvlSave, noWaterMirror: (list) => waterRefl.hideAlso(list) } });
    if (!fresh) albedo.restore(save.data);
    // level III opened by itself: level II counted as done, for this visit only
    if (startAt === 'rubedo') albedo.restore({ letters: LETTERS.map((l) => l.id), gold: true });
    state.albedoSave = lvlSave;
    state.goldSaid = albedo.st.gold;
    // the horse's legs and the letters afloat break the water too
    water.track(() => (albedo.horse.pos.z < house.cellar.waterZ0 ? albedo.horse.pos : null), 0.0038, 0.45);
    for (const L of albedo.list) water.bob(() => (L.state === 'water' ? L.mesh.position : null), 0.0014, 4.5);
    // "wake by the water": the foot of the stair, with everything done still done
    if (startAt === 'water') {
      state.faced = Math.max(3, state.faced);
      state.doorAt = -10;
      state.albedoDream = true;
      teleport(0, Z_STAIR_END + 0.5, 0, -0.12);
    }
    // ?at=albedo: start at the top of the stair, level I counted as done for this visit only (nothing is saved)
    if (startAt === 'albedo') {
      state.faced = Math.max(3, state.faced);
      state.doorAt = -10;
      teleport(0, Z_END - 0.9, 0, -0.25);
    }
    if (!fresh && save.data.level === 3) RUBEDO_ON = true; // (gone down in this round: the way stays open)
    openCave = () => {
      // the strengths taken back in this round (the last three); a level opened by itself lends three
      const lent = ['Force', 'Staying', 'Voice'];
      const strengths = () => {
        const own = fresh ? [] : save.data.faced.slice(save.data.faced0).map((id) => BLACK.find((b) => b.id === id)?.strength).filter(Boolean);
        return own.length >= 3 ? own : [...own, ...lent.filter((w) => !own.includes(w))].slice(0, 3);
      };
      rubedo = buildRubedo({ keys, scene, house, glowTex, albedo, sack, child, round: ROUND, lite: LITE, api: { teleport, words, vessel, sound, later, save: lvlSave, setRubedo: (p) => lvlSave.setRubedo(p), strengths, renderer, gender, rig, shadow: () => shadow, body: () => body, seen: () => !fresh && save.data.rubedoSeen, masksLeft: () => (fresh ? BLACK.slice(3) : BLACK.filter((b) => !save.data.faced.includes(b.id))).map((b) => b.id), turned: () => !fresh && save.data.turned, skullSaid: () => (fresh ? null : save.data.rubedo.skull), busyHand: () => !!hand?.busy, mode: () => (touch.on ? 'touch' : 'desk') } });
      if (!fresh) rubedo.restore(save.data);
      window.__g.rubedo = rubedo;
      warmUp(rubedo);
    };
    if (RUBEDO_ON) {
      openCave();
      // ?at=rubedo, the level III card, or "wake by the fire": the end of Albedo's hall, the Other going down
      if (startAt === 'rubedo' || startAt === 'fire') {
        state.faced = Math.max(3, state.faced);
        state.doorAt = -10;
        state.albedo = state.albedoDream = true;
        albedo.toStair();
        teleport(0, albedo.places.HALL_Z1 + 1.6, 0, -0.1);
      }
    }
  }
  Object.assign(window.__g, { body, shadow, albedo, rubedo });
  // the card stays until everything is ready to be drawn (DEBUG: at once)
  const lift = () => {
    $('start').classList.add('hidden');
    document.body.classList.add('on');
    document.body.classList.remove('busy');
  };
  if (DEBUG) lift();
  else prepare().then(lift);
  if (!DEBUG) sound.start();
  // how to play, said once when you first wake
  if (!save.hasProgress) later(1.5, () => TIPS.wake[touch.on ? 'touch' : free.on ? 'free' : 'desk'].forEach((text, i) => words.tip(text, { id: 'wake' + i })));
};
/* ── the songs, or the sound effects: a button on the title card, the pause card and in play, or M ── */
const musicButtons = [$('music'), $('musicpause')];
const showMusic = () => {
  musicButtons.forEach((b) => (b.textContent = music.on ? 'Sound: music' : 'Sound: effects'));
  $('musicmode').textContent = music.on ? '♪ Music' : 'Effects';
  sound.setEffects(!music.on); // one or the other (the puzzle's own sounds are heard with both: fx.js)
};
const toggleMusic = () => (music.toggle(), showMusic());
showMusic();
musicButtons.forEach((b) => onTap(b, (e) => (e.stopPropagation(), toggleMusic())));
addEventListener('keydown', (e) => !e.repeat && e.code === 'KeyM' && toggleMusic());
// the one on the screen while you play: it acts on the touch itself, so it works with a thumb already walking
$('musicbtn').addEventListener('touchstart', (e) => (e.preventDefault(), e.stopPropagation(), toggleMusic()), { passive: false });
$('musicbtn').addEventListener('click', (e) => (e.stopPropagation(), e.currentTarget.blur(), toggleMusic())); // (blur: Space must turn you round, not press it again)
document.addEventListener('visibilitychange', () => music.hold(document.hidden || !!state.paused));
/* ── the pause card: Esc or P, losing the mouse, or the II button on touch ── */
const pause = () => {
  if (state.paused || !state.started || state.ended) return;
  state.paused = true;
  Object.keys(keys).forEach((k) => (keys[k] = false));
  window.__releaseTouches?.();
  rubedo?.hold.drop();
  $('pausehow').textContent = rubedo?.here(player) ? RUBEDO.pauseHow : albedo && (player.pos.z < Z_END - 0.4 || player.pos.z > 100) ? ALBEDO.pauseHow : PAUSE_HOW;
  $('restartgame').textContent = 'Start again';
  $('padkeys').style.display = pad.used ? '' : 'none';
  {
    // the strengths you have taken back, all rounds
    const back = save.data.faced.map((id) => BLACK.find((b) => b.id === id)?.strength).filter(Boolean);
    $('pauseback').innerHTML = back.length ? `<small>${SETTINGS.takenBack}</small>${back.join(' · ')}` : '';
  }
  $('distilpause').style.display = (rubedo ? state.rubedoDone || save.data.rubedo.done : state.albedoDone) ? '' : 'none';
  $('pause').classList.remove('hidden');
  document.body.classList.add('paused');
  still.wake();
  sound.ctx?.suspend?.();
  music.hold(true);
  if (document.pointerLockElement) document.exitPointerLock?.();
};
const resume = () => {
  if (!state.paused) return;
  state.paused = false;
  $('pause').classList.add('hidden');
  document.body.classList.remove('paused');
  sound.ctx?.resume?.();
  music.hold(false);
  lastT = performance.now(); // no jump in time for the pause
  if (!touch.on && !DEBUG) lock();
};
onTap($('resume'), (e) => (e.stopPropagation(), resume()));
onTap($('restartgame'), (e) => {
  e.stopPropagation();
  // asked twice: it forgets every mask faced
  const b = $('restartgame');
  if (b.dataset.sure !== '1') {
    b.dataset.sure = '1';
    b.textContent = touch.on ? 'Forget everything? Tap again' : 'Forget everything? Click again';
    return;
  }
  save.reset();
  location.reload();
});
$('restartgame').addEventListener('mouseleave', () => {
  $('restartgame').dataset.sure = '';
  $('restartgame').textContent = 'Start again';
});
$('pausebtn').addEventListener('touchstart', (e) => (e.preventDefault(), e.stopPropagation(), pause()), { passive: false });
$('pausebtn').addEventListener('click', (e) => (e.stopPropagation(), pause()));
// losing the mouse (Esc in the browser) pauses, on a computer
document.addEventListener('pointerlockchange', () => {
  if (!document.pointerLockElement && state.started && !state.ended && !touch.on && !DEBUG) pause();
});
addEventListener('blur', () => !DEBUG && pause());
/*
 * The mouse where a browser will not let the page hold it (some windows inside other apps, and a moment after Esc): it
 * looks as it moves, as before, but near either side of the window it now goes on turning, and a click that was not a
 * drag picks. The first tip says so (TIPS.wake.free).
 */
const free = { on: false, x: null, k: 0, down: null, skip: true };
const refused = () => !document.pointerLockElement && (free.on = true);
const lock = () => {
  const el = renderer.domElement;
  if (!el.requestPointerLock) return void refused();
  try {
    el.requestPointerLock()?.catch?.(refused);
  } catch {
    refused();
  }
  setTimeout(refused, 700); // (some answer with nothing at all)
};
document.addEventListener('pointerlockerror', refused);
document.addEventListener('pointerlockchange', () => document.pointerLockElement && ((free.on = false), (free.x = null), (free.down = null)));
document.documentElement.addEventListener('mouseleave', () => ((free.x = null), (free.skip = true)));
$('start').addEventListener('click', () => {
  if (!ready || !gender) return;
  lock();
  wake();
});
renderer.domElement.addEventListener('click', () => {
  if (state.started && document.pointerLockElement !== renderer.domElement) lock();
});
/** The end card: what was done, and the next distillation (the real path only: a level tried by itself counts nothing). */
const endCard = () => {
  const counted = state.albedoSave === save;
  // the end of the round: after Rubedo, or after Albedo while Rubedo is not there to go on to
  $('end2text').innerHTML = (rubedo ? RUBEDO : ALBEDO).endCard + DISTIL.end;
  if (rubedo) $('end2level').textContent = RUBEDO.level;
  words.clearTips();
  $('end2small').textContent = rubedo ? '' : ALBEDO.next;
  $('godown').style.display = rubedo ? 'none' : '';
  $('end2').classList.toggle('down', !rubedo);
  $('end2note').textContent = counted ? (ROUND > 1 ? DISTIL.name(ROUND) : '') : DISTIL.notCounted;
  $('distil').style.display = '';
  $('end2').classList.remove('hidden');
};
const distilAgain = (e) => {
  e.stopPropagation();
  if (state.albedoSave === save) save.nextRound(BLACK.length);
  try {
    sessionStorage.setItem('st2g.nextRound', '1');
  } catch {}
  // (?at=albedo opens level II alone: the next round begins in the house)
  const u = new URL(location.href);
  u.searchParams.delete('at');
  location.href = u.href;
};
/*
 * From the card at the end of level II on down (it said "to come" long after level III was there). The cave is built
 * behind the card, and you stand at the end of the hall again, the Other's light going down before you.
 */
$('godown').textContent = ALBEDO.goDown;
onTap($('godown'), async (e) => {
  e.stopPropagation();
  if (rubedo || !openCave || state.goingDown) return;
  state.goingDown = true;
  if (!touch.on) lock();
  const card = [$('godown'), $('distil'), $('again2')];
  $('godown').textContent = LOADING.waking;
  card.slice(1).forEach((b) => (b.style.display = 'none'));
  document.body.classList.add('busy');
  await new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)));
  RUBEDO_ON = true;
  openCave();
  await Promise.race([rubedo.loaded, new Promise((ok) => setTimeout(ok, 12000))]);
  albedo.toStair();
  teleport(0, albedo.places.HALL_Z1 + 1.6, 0, -0.1);
  await prepare();
  document.body.classList.remove('busy');
  $('end2').classList.add('hidden');
  state.ended = false;
  later(1.5, () => card.forEach((b) => (b.style.display = '')));
});
$('distil').textContent = DISTIL.again;
$('again2').textContent = DISTIL.stay;
onTap($('distil'), distilAgain);
$('distilpause').textContent = DISTIL.again;
onTap($('distilpause'), distilAgain);
$('again2').addEventListener('click', () => {
  $('end2').classList.add('hidden');
  state.ended = false;
  lock();
});
addEventListener('keydown', (e) => {
  // at the furnace Space and E are the hold (hold.js)
  if (!e.repeat && (e.code === 'Space' || e.code === 'KeyE') && rubedo?.hold.on && state.started && !state.ended && !state.paused) {
    e.preventDefault();
    return void rubedo.hold.press(performance.now() / 1000);
  }
  if (!e.repeat && e.code === 'KeyE') act(true);
  if (!e.repeat && e.code === 'KeyQ') words.answer('leave');
  if (!e.repeat && (e.code === 'KeyP' || e.code === 'Escape') && state.started && !state.ended) state.paused ? resume() : pause();
  // Space turns you round (a trackpad makes a half turn a long swipe)
  if (!e.repeat && e.code === 'Space' && state.started && !state.ended && !stand.on && !rubedo?.st.standing) turn.left += Math.PI;
  keys[e.code] = true;
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
});
/* Picking: click or E (tap on touch). The same press dismisses a text, or answers "take". */
addEventListener('mousedown', (e) => {
  if (!state.started || e.target.closest?.('.overlay, .say-btn, .tbtn')) return;
  if (e.button === 2) return void words.answer('leave');
  // the click that takes the mouse is not also a pick
  const held = DEBUG || document.pointerLockElement === renderer.domElement;
  if (e.button !== 0 || (!held && !free.on)) return;
  if (rubedo?.hold.on && !state.paused && !state.ended) rubedo.hold.press(performance.now() / 1000);
  else if (held) act();
  else free.down = { x: e.clientX, y: e.clientY, at: performance.now() }; // a click, or the start of a drag?
});
addEventListener('mouseup', (e) => {
  if (e.button !== 0) return;
  rubedo?.hold.release(performance.now() / 1000);
  const d = free.down;
  free.down = null;
  if (d && !state.paused && performance.now() - d.at < 700 && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) act();
});
addEventListener('contextmenu', (e) => state.started && e.preventDefault());
addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.code === 'Space' || e.code === 'KeyE') rubedo?.hold.release(performance.now() / 1000);
});
addEventListener('keydown', (e) => {
  if (!DEBUG && !params.has('demo')) return;
  const m = /^Digit([0-4])$/.exec(e.code);
  if (m) demo.stage = m[1] === '0' ? null : Number(m[1]) - 1;
});
addEventListener('blur', () => (Object.keys(keys).forEach((k) => (keys[k] = false)), rubedo?.hold.drop()));

/* Looking: mouse (locked or not), two-finger swipe, or the arrow keys. */
const look = (dx, dy) => {
  if (!state.started || state.ended || state.paused || stand.on || window.__g.noLook) return;
  dx *= settings.look;
  dy *= settings.look;
  // at the furnace what turns the view leans against the pull instead; choosing a strength, you may look about a little
  if (rubedo?.st.standing && !rubedo.choosing()) return void (rubedo.hold.down && rubedo.hold.move(dx * 1.15)); // held while a mask is out; __g.noLook: tests hold the view still
  player.yaw -= dx;
  player.pitch = Math.max(-1.3, Math.min(1.3, player.pitch - dy));
};
addEventListener('mousemove', (e) => {
  const locked = document.pointerLockElement === renderer.domElement;
  if (locked) return look(e.movementX * 0.0022, e.movementY * 0.0022);
  // over a button, or just come into the window: it is a pointer, not the eye
  free.x = e.target.closest?.('button, .say-btn, .overlay') ? null : e.clientX;
  if (free.skip) return void (free.skip = false);
  look(e.movementX * 0.004, e.movementY * 0.004);
});
addEventListener(
  'wheel',
  (e) => {
    if (!state.started || state.paused || state.ended) return; // (the cards scroll)
    e.preventDefault();
    // two fingers on a trackpad: across turns you (quickly: a half turn is about one swipe), up and down tilts the view
    const k = e.deltaMode === 1 ? 16 : 1;
    look(e.deltaX * k * 0.0085, e.deltaY * k * 0.004);
  },
  { passive: false },
);
/* a game controller (feel.js): the same presses as the keys */
const pad = makePad({
  first: () => state.started && words.tip(TIPS.pad, { id: 'pad' }),
  press: () => {
    if (state.paused) return resume();
    if (!state.started) return void ($('intro').classList.contains('hidden') || $('intro').style.display === 'none' ? $('start') : $('intro-begin')).click();
    if (rubedo?.hold.on && !state.ended) return rubedo.hold.press(performance.now() / 1000);
    act(true);
  },
  release: () => rubedo?.hold.release(performance.now() / 1000),
  leave: () => words.answer('leave'),
  turn: () => state.started && !state.ended && !stand.on && !rubedo?.st.standing && (turn.left += Math.PI),
  pause: () => state.started && !state.ended && (state.paused ? resume() : pause()),
});
/* the player's settings, on the pause card */
buildSettings($('sets'), SETTINGS, () => (post.finish.uniforms.bright.value = settings.bright));
post.finish.uniforms.bright.value = settings.bright;
const touchMove = { x: 0, y: 0, mag: 0 };
const turn = { left: 0 }; // radians still to turn after Space
const edge = { x: null }; // where the looking finger is, while it is down: held near either side of the screen, it keeps turning
/*
 * While a mask is out you stand in the middle of the corridor, looking along it, and the view is
 * held still (owner, 2026-11-17). The mask comes to you there, clear of both walls. If you take
 * it, its shadow stands up straight ahead and you can walk straight to it; if not, the mask goes
 * back and you can move again.
 */
const stand = { on: false, k: 1, x0: 0, yaw0: 0, pitch0: 0, yaw1: 0 };
const standStill = () => {
  // look toward the door, where a shadow will have room to stand (or back up the corridor if there is none)
  const want = player.pos.z - 12 > Z_END + 4 ? 0 : Math.PI;
  const yaw1 = Math.round((player.yaw - want) / (2 * Math.PI)) * 2 * Math.PI + want;
  Object.assign(stand, { on: true, k: 0, x0: player.pos.x, yaw0: player.yaw, pitch0: player.pitch, yaw1 });
  turn.left = 0;
};
const walkOn = () => (stand.on = false);
/* Touch button: Pick (shown while a mask is within reach). It swallows its own touch so it neither starts the circle nor counts as a tap. */
for (const [id, fn] of [['pickbtn', () => act()]]) {
  const b = $(id);
  const go = (e) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };
  b.addEventListener('touchstart', go, { passive: false });
  b.addEventListener('click', go);
}
{
  const stick = $('stick'), nub = $('nub');
  const R = 50;
  let stickId = null, lookId = null, sx = 0, sy = 0, lx = 0, ly = 0, tap = null;
  const inPlay = () => state.started && !state.ended;
  /*
   * A finger lifted from a button that was taken away while it was down (the Take and Leave buttons go the
   * moment you tap them) sends its touchend to the removed button, and it never reaches the window. The game
   * then thought the finger was still down: held where the button was, near the side of the screen, it kept
   * turning you round and round, and no new touch could take over (owner, 2026-11-17, after the second
   * shadow). So: a touch that starts on a button is never a looking or walking finger; and any finger the
   * browser no longer lists as down is let go of, at every touch.
   */
  const release = (which) => {
    if (which === 'stick') {
      stickId = null;
      touchMove.x = touchMove.y = touchMove.mag = 0;
      stick.classList.remove('on');
      stick.style.left = stick.style.top = '';
      nub.style.transform = '';
    } else {
      lookId = null;
      edge.x = null;
      tap = null;
    }
  };
  const heal = (e) => {
    const down = new Set([...e.touches].map((t) => t.identifier));
    if (stickId !== null && !down.has(stickId)) release('stick');
    if (lookId !== null && !down.has(lookId)) release('look');
    const hf = rubedo?.hold.finger ?? null;
    if (hf !== null && !down.has(hf)) rubedo.hold.fingerUp(hf, performance.now() / 1000);
  };
  window.__releaseTouches = () => (release('stick'), release('look'));
  addEventListener(
    'touchstart',
    (e) => {
      if (!touch.on) touchOn();
      heal(e);
      if (!inPlay() || state.paused) return; // (the pause card scrolls and has things to drag)
      for (const t of e.changedTouches) {
        if (t.target.closest?.('button, .say-btn, .tbtn')) continue;
        // at the furnace a finger anywhere is the hold
        if (rubedo?.hold.on && !state.paused) {
          rubedo.hold.fingerDown(t.identifier, t.clientX, performance.now() / 1000);
          continue;
        }
        if (rubedo?.st.standing && t.clientX < innerWidth * 0.45) {
          // no thumb circle while you stand there: the left side taps too
          lookId = t.identifier;
          lx = t.clientX;
          ly = t.clientY;
          edge.x = null;
          tap = { x: lx, y: ly, at: performance.now(), button: false };
          continue;
        }
        if (t.clientX < innerWidth * 0.45 && stickId === null) {
          stickId = t.identifier;
          sx = t.clientX;
          sy = t.clientY;
          stick.style.left = sx + 'px';
          stick.style.top = sy + 'px';
          stick.classList.add('on');
        } else if (lookId === null) {
          lookId = t.identifier;
          lx = t.clientX;
          ly = t.clientY;
          edge.x = lx;
          tap = { x: lx, y: ly, at: performance.now(), button: false };
        }
      }
      e.preventDefault();
    },
    { passive: false },
  );
  addEventListener(
    'touchmove',
    (e) => {
      heal(e);
      for (const t of e.changedTouches) {
        rubedo?.hold.fingerMove(t.identifier, t.clientX, innerWidth);
        if (t.identifier === stickId) {
          let dx = t.clientX - sx, dy = t.clientY - sy;
          const l = Math.hypot(dx, dy);
          if (l > R) (dx *= R / l), (dy *= R / l);
          nub.style.transform = `translate(${dx}px, ${dy}px)`;
          touchMove.x = dx / R;
          touchMove.y = dy / R;
          touchMove.mag = Math.min(1, l / R);
        } else if (t.identifier === lookId) {
          // fine enough to aim at a mask (a phone's view is only about 30 degrees wide); big turns are made by holding the finger at the side
          look((t.clientX - lx) * 0.007, (t.clientY - ly) * 0.006);
          lx = t.clientX;
          ly = t.clientY;
          edge.x = lx;
        }
      }
      if (inPlay() && !state.paused) e.preventDefault();
    },
    { passive: false },
  );
  const end = (e) => {
    for (const t of e.changedTouches) {
      rubedo?.hold.fingerUp(t.identifier, performance.now() / 1000);
      if (t.identifier === stickId) release('stick');
      if (t.identifier === lookId) {
        // a short touch that did not move is a tap: pick, or dismiss
        const wasTap = tap && performance.now() - tap.at < 320 && Math.hypot(t.clientX - tap.x, t.clientY - tap.y) < 14;
        release('look');
        if (wasTap && !(rubedo?.st.standing && rubedo.tapAt(t.clientX, t.clientY, camera))) act();
      }
    }
    heal(e);
  };
  addEventListener('touchend', end);
  addEventListener('touchcancel', end);
}

/*
 * The flask is small, in the bottom right corner, a seventh of the screen's height, and still lights
 * the scene from there. For a reaction it comes to the middle and grows three times (vessel.react).
 */
const VESSEL_AT = 0.4; // metres in front of the eye
const layout = { corner: new THREE.Vector3(), centre: new THREE.Vector3(0, -0.035, -VESSEL_AT), scale: 1 };
const applyLayout = () => {
  const a = innerWidth / innerHeight;
  const halfH = VESSEL_AT * Math.tan((camera.fov * Math.PI) / 360), halfW = halfH * a;
  layout.scale = (2 * halfH) / 7 / vessel.height;
  const r = vessel.R * layout.scale, margin = 0.02;
  layout.corner.set(halfW - margin * 1.25 - r, -halfH + margin + r, -VESSEL_AT);
  vessel.group.position.copy(layout.corner);
  vessel.group.scale.setScalar(layout.scale);
};
const relayout = () => {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = fovFor(camera.aspect);
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  post.resize();
  refl.resize();
  waterRefl.resize();
  dust.u.px.value = renderer.getPixelRatio() * innerHeight;
  shadow?.wisps.resize();
  applyLayout();
};
addEventListener('resize', relayout);

/* ── the people: loaded after the first frame is up ── */
camera.fov = fovFor(innerWidth / innerHeight);
camera.updateProjectionMatrix();
let ready = false;
let body = null, shadow = null, masks = null, child = null, hand = null, people = null, dressing = null, albedo = null, rubedo = null;
// the look pass: real surfaces and objects, loaded alongside the people (the house keeps its coded look until they arrive)
// ?nodress leaves the coded look (to compare, or on a slow machine)
(params.has('nodress') ? new Promise(() => {}) : dressHouse(scene, house, { lite: LITE, extra: (params.get('extra') ?? '').split(',').filter(Boolean) }))
  .then((d) => {
    dressing = d;
    refl.u.reflStrength.value = d.floorReflection;
    refl.hideAlso(d.noMirror);
    adapt.list = null; // the eye's rays now meet the new objects too
    window.__g.dressing = d;
    lightUp();
    if (LITE && rich.on) d.hangChandeliers(); // (the phone had shown it before the house was dressed)
  })
  .catch((err) => console.error('The house dressing did not load:', err));
applyLayout();
/** The house is lit and furnished: the black behind the opening pages goes (index.html, `lit`). */
const lightUp = () => {
  if (state.lit || !ready || !(dressing || params.has('nodress'))) return;
  state.lit = true;
  setTimeout(() => document.body.classList.add('lit'), 350); // (a few frames first: what is new is compiled as it is drawn)
};
/*
 * The loading line (2026-11-26, the owner: people may think the game is not working). The two scans are 35 of the
 * 53 MB: their bytes are counted (with their known sizes when the server does not say), shown on the intro page and
 * the title card, and the studio mark turns while anything is being made ready. (Since 2026-11-26 the scans are packed
 * small, scan.js: 1.8 MB together; the game is ready when they are.)
 */
const loadBar = {
  parts: { nathan: [0, 0.59e6], sophia: [0, 1.25e6] }, // (scan.bin; the FBX's sizes are taken from the server if it falls back)
  set(id, loaded, total) {
    const p = this.parts[id];
    if (!p) return;
    p[0] = loaded;
    if (total > 0) p[1] = total;
    const all = Object.values(this.parts);
    const k = all.reduce((a, [l]) => a + l, 0) / all.reduce((a, [, t]) => a + t, 0);
    this.show(Math.min(97, Math.floor(k * 97)));
  },
  show(pct) {
    if (ready) return;
    $('loading').textContent = `${LOADING.title} · ${pct}%`;
    $('intro-load').textContent = `${LOADING.intro} · ${pct}%`;
  },
};
loadBar.show(0);
document.body.classList.add('busy');
loadPeople((id, l, t) => loadBar.set(id, l, t))
  .then((p) => {
    people = p;
    masks = buildMaskHall(scene, people, MASK_WALL, W / 2);
    if (LITE) masks.meshes.forEach((m) => (m.castShadow = false));
    // what has been faced stays faced: those masks hang mended
    for (const id of save.data.faced) {
      const m = masks.byId(id);
      if (m) masks.seal(m, true);
    }
    child = buildChild(scene, people, sack, sound);
    applyLayout();
    ready = true;
    $('loading').style.display = 'none';
    $('intro-load').textContent = LOADING.ready;
    document.body.classList.remove('busy');
    showChoice();
    lightUp();
    Object.assign(window.__g, { masks, people, child });
    if (DEBUG) begin();
  })
  .catch((err) => {
    console.error(err);
    $('loading').textContent = 'Could not load the figures: ' + err.message;
  });

/* ── frame ── */
let lastT = performance.now();
const fwd = new THREE.Vector3(), right = new THREE.Vector3(), wish = new THREE.Vector3(), tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), toSh = new THREE.Vector3();
const rigQ = new THREE.Quaternion();
const accel = new THREE.Vector3(), prevVel = new THREE.Vector3();
let prevYaw = 0;
const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/*
 * The puppet master (PLAN.md 10.4: "appears as fate"). While a shadow you took is loose, the house acts for it:
 * a candle ahead of you goes out, now and then; a door ahead shudders in its frame as if slammed; and your steps
 * drift, a slow pull to one side and back that you have to correct. It stops when you go through it: the candles
 * come back one by one. (Control also slams every door it passes: that is its own way, in updateShadow.)
 */
const puppet = { k: 0, drift: 0, nextCandle: 0, door: false, out: [], since: 0 };
const _pw = new THREE.Vector3();
const updatePuppet = (dt, t) => {
  const loose = !!facing && (facing.phase === 'loose' || facing.phase === 'meet');
  if (loose && !puppet.since) ((puppet.since = t), (puppet.nextCandle = t + 5 + Math.random() * 4), (puppet.door = false));
  if (!loose) puppet.since = 0;
  puppet.k += ((loose ? 1 : 0) - puppet.k) * (1 - Math.exp(-dt * 0.8));
  // the drift: a slow wander, never the same twice, at most a fifth of walking pace
  puppet.drift = puppet.k * 0.28 * Math.sin(t * 0.37 + 1.3 * Math.sin(t * 0.13)) * Math.sin(t * 0.21 + 0.7);
  if (loose && t > puppet.nextCandle) {
    puppet.nextCandle = t + 9 + Math.random() * 7;
    // a flame ahead of you, between three and twelve metres, that is still burning
    let best = null, bestD = 1e9;
    for (const f of house.flames) {
      if (f.out || !f.mesh.visible) continue;
      f.mesh.getWorldPosition(_pw);
      const dx = _pw.x - player.pos.x, dz = _pw.z - player.pos.z, d = Math.hypot(dx, dz);
      if (d < 3 || d > 12 || (dx * fwd.x + dz * fwd.z) / d < 0.55) continue;
      const score = Math.abs(d - 6) + Math.random() * 2;
      if (score < bestD) ((bestD = score), (best = f));
    }
    if (best) {
      best.out = true;
      best.haloWas = best.halo.visible;
      best.mesh.visible = best.halo.visible = false;
      best.mesh.getWorldPosition(_pw);
      shadow?.wisps.puff(_pw, 8, 0.03, 0.12); // a thread of smoke where it was
      // the light nearest to it loses a share of its strength
      let near = null, nd = 1e9;
      for (const l of house.lights) {
        const d = l.position.distanceTo(_pw);
        if (d < nd) ((nd = d), (near = l));
      }
      if (near && nd < 2.5) {
        near.userData.base0 ??= near.userData.base;
        near.userData.base = Math.max(near.userData.base0 * 0.35, near.userData.base - near.userData.base0 * 0.3);
      }
      puppet.out.push({ f: best, l: near && nd < 2.5 ? near : null });
    }
  }
  // once, a few seconds in: a door ahead jumps in its frame with a slam (not for control, whose way is the doors)
  if (loose && !puppet.door && facing.kind !== 'control' && t - puppet.since > 7) {
    const d = house.doors.find((d) => {
      const dz = d.z - player.pos.z, dx = d.side * W / 2 - player.pos.x, dist = Math.hypot(dx, dz);
      return dist > 3 && dist < 13 && (dx * fwd.x + dz * fwd.z) / dist > 0.6 && d.shake <= 0;
    });
    if (d) {
      puppet.door = true;
      d.shake = 1;
      sound.slam(smoothstep(30, 2, Math.abs(d.z - player.pos.z)));
    }
  }
  // after: the candles come back, one at a time
  if (!loose && puppet.out.length && t > (puppet.relight ?? 0)) {
    puppet.relight = t + 0.45;
    const { f, l } = puppet.out.shift();
    f.out = false;
    f.mesh.visible = true;
    f.halo.visible = f.haloWas;
    if (l) l.userData.base = l.userData.base0;
  }
};

/*
 * The spark (feel.js) goes to someone who has gone half a minute without getting nearer to what waits: the wall of masks,
 * the shadow they let loose, or the open door. In the corridor only: below, the horse and the light lead.
 */
const spark = makeSpark(scene);
const way = { at: 0, best: 1e9, key: '' };
const showWay = (dt, t) => {
  spark.update(dt, t);
  if (!state.started || state.ended || words.open || stand.on || vessel.rx.on || !masks || masks.held() || player.pos.z < Z_END + 1 || player.pos.z > 100 || rubedo?.home()) return void (way.at = t);
  let to = null, wait = 26, key = '';
  if (facing) {
    if (facing.phase === 'loose' && facing.kind !== 'abandonment' && !sh.meet && !(facing.unseen < 5 && facing.kind !== 'shame') && !(sh.gold > 0.1)) (to = sh.pos), (wait = facing.kind === 'shame' ? 24 : 9), (key = facing.mask.id);
  } else if (state.doorAt != null) (to = tmp.set(0, 0, Z_END + 0.5)), (key = 'door'), (wait = 30);
  else (to = tmp.set(0, 0, (MASK_WALL.z0 + MASK_WALL.z1) / 2)), (key = 'wall');
  if (!to) return void (way.at = t);
  const d = Math.hypot(to.x - player.pos.x, to.z - player.pos.z);
  if (key !== way.key) Object.assign(way, { key, best: d, at: t });
  if (d < way.best - 2.5) (way.best = d), (way.at = t); // getting nearer
  if (d < (key === 'wall' ? 5.5 : 3.5)) (way.at = t), (way.best = d + 2);
  if (t - way.at < wait || spark.st.on) return;
  way.at = t - wait * 0.4;
  way.best = d;
  // out of the glass, past you if need be, and along the corridor
  const s = Math.sign(to.z - player.pos.z) || -1, ahead = fwd.z * s > 0.2, room = player.pos.x > 0 ? -1 : 1;
  const at = (x, y, z) => new THREE.Vector3(Math.max(-1.35, Math.min(1.35, x)), player.y + y, z);
  const P = player.pos, end = Math.max(2.5, Math.min(9, d - 0.8)), pts = [vessel.group.getWorldPosition(new THREE.Vector3())];
  if (ahead) pts.push(at(P.x + fwd.x * 1.3, 1.45, P.z + fwd.z * 1.3));
  else pts.push(at(P.x + fwd.x * 1.2, 1.5, P.z + fwd.z * 1.2), at(P.x + room * 0.95, 1.5, P.z + s * 0.1));
  pts.push(at(P.x * 0.5, 1.3, P.z + s * end * 0.5), at(to.x * 0.6, 1.25, P.z + s * end));
  spark.go(pts);
  sound.glass(1046.5, 0.025, 3);
  words.tip(TIPS.spark, { id: 'spark' });
};

const movePlayer = (dt) => {
  fwd.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  right.set(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  const active0 = state.started && !state.ended && !state.paused;
  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - touchMove.y - pad.ly;
  let r = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + touchMove.x + pad.lx;
  if (stand.on) {
    // glide to the middle of the corridor and turn to look along it
    stand.k = Math.min(1, stand.k + dt / 0.9);
    const e = stand.k * stand.k * (3 - 2 * stand.k);
    player.pos.x = stand.x0 * (1 - e);
    player.yaw = stand.yaw0 + (stand.yaw1 - stand.yaw0) * e;
    player.pitch = stand.pitch0 * (1 - e);
    f = r = 0;
  } else {
    if (rubedo?.st.standing) f = r = 0; // stood before the furnace
    if (!rubedo?.st.standing || rubedo.choosing()) {
      const k = rubedo?.st.standing ? 0.7 : 2.4;
      if (keys.ArrowLeft && active0) player.yaw += dt * k * settings.look;
      if (keys.ArrowRight && active0) player.yaw -= dt * k * settings.look;
    }
  }
  // the looking finger held near a side of the screen keeps turning that way, so a half turn needs no second swipe
  if (edge.x != null && !stand.on && !rubedo?.st.standing) {
    const m = Math.min(70, innerWidth * 0.2);
    if (edge.x < m) player.yaw += dt * 2.6 * (1 - edge.x / m);
    else if (edge.x > innerWidth - m) player.yaw -= dt * 2.6 * (1 - (innerWidth - edge.x) / m);
  }
  // the free mouse near a side of the window: the same
  {
    const m = Math.min(130, innerWidth * 0.17), x = free.on && active0 && !stand.on && !words.open && !rubedo?.st.standing ? free.x : null;
    const want = x == null ? 0 : x < m ? 1 - x / m : x > innerWidth - m ? -(1 - (innerWidth - x) / m) : 0;
    free.k += (want - free.k) * (1 - Math.exp(-dt * (Math.abs(want) > Math.abs(free.k) ? 4 : 14)));
    if (Math.abs(free.k) > 0.01) player.yaw += dt * 2.5 * free.k * settings.look;
  }
  if (turn.left > 0) {
    const d = Math.min(turn.left, (dt * Math.PI) / 0.5);
    turn.left -= d;
    player.yaw += d;
  }
  const hurry = (keys.ShiftLeft || keys.ShiftRight || touchMove.mag > 0.95 || pad.hurry) && (f !== 0 || r !== 0);
  const active = state.started && !state.ended;
  wish.set(0, 0, 0);
  if (active) wish.addScaledVector(fwd, f).addScaledVector(right, r);
  if (wish.lengthSq() > 1) wish.normalize();
  // the horned mask is heavy (skull.js)
  if (rubedo?.skull.worn) wish.multiplyScalar(rubedo.skull.pace());
  // dread roots you: the closer it comes while you hold, the heavier your feet
  // wading is slow; on the stair you go carefully
  // (the cave lies lower than the water, but it is dry)
  const inCave = !!rubedo?.here(player);
  const wet = inCave ? 0 : smoothstep(WATER + 0.2, WATER - 0.4, player.y);
  const onStair = player.pos.z < Z_END - 1 && player.pos.z > Z_STAIR_END ? 0.25 : 0;
  wish.multiplyScalar((hurry ? 2.9 : 1.6) * (1 - 0.6 * sh.dread) * (1 - 0.5 * wet) * (1 - onStair));
  // the puppet master's pull: only while you walk
  if (wish.lengthSq() > 0.01) wish.addScaledVector(right, puppet.drift * Math.min(1, wish.length()));
  player.vel.lerp(wish, 1 - Math.exp(-dt * 7));
  player.pos.addScaledVector(player.vel, dt);
  house.collide(player.pos, 0.32, doorOpen());
  // round the furniture: the console, the clock, the plinths, the column below
  if (dressing || albedo)
    for (const c of [...(dressing?.colliders ?? []), ...(albedo?.colliders ?? [])]) {
      const dx = player.pos.x - c.x, dz = (player.pos.z - c.z) / (c.along ? c.along / c.r : 1), rr2 = c.r + 0.25, dd = Math.hypot(dx, dz);
      if (dd < rr2 && dd > 1e-4) {
        player.pos.x = c.x + (dx / dd) * rr2;
        player.pos.z = c.z + (dz / dd) * rr2 * (c.along ? c.along / c.r : 1);
      }
    }
  // round the sack
  const SP = sack.bag.position;
  tmp.set(player.pos.x - SP.x, 0, player.pos.z - SP.z);
  const rr = sack.radius + 0.3;
  if (tmp.lengthSq() < rr * rr) {
    tmp.setLength(rr);
    player.pos.x = SP.x + tmp.x;
    player.pos.z = SP.z + tmp.z;
    house.collide(player.pos, 0.32, doorOpen());
  }
  player.speed = player.vel.length();
  player.stride += player.speed * dt;
  if (player.stride - player.lastStep > (hurry ? 0.95 : 0.74)) {
    player.lastStep = player.stride;
    if (rubedo?.skull.worn) rubedo.skull.step();
    sound.step((hurry ? 1.3 : 0.8) * (player.y < WATER + 0.3 && !inCave ? 0.45 : 1), inCave);
  }
  // hold or discharge: hurrying leaks the vessel, stillness mends it
  if (hurry) {
    state.charge = Math.max(0.3, state.charge - dt * 0.2);
    state.runDebt = Math.min(1, state.runDebt + dt * 0.14);
  } else {
    state.charge = Math.min(1, state.charge + dt * (player.speed < 0.2 ? 0.16 : 0.05));
    state.runDebt = Math.max(0, state.runDebt - dt * (player.speed < 0.2 ? 0.05 : 0.012));
  }
  return hurry;
};

/* ── picking a mask ── */
let facing = null; // while a black mask's shadow is loose: { mask, def, kind, phase: 'smoke' | 'loose' | 'meet' | 'after', … }
let candidate = null; // the mask the eye is on, within reach

/** Click, E or tap: dismisses a text (or answers "take"), or picks what the hand is reaching for. */
const act = (byKey = false) => {
  if (!state.started || state.ended) return;
  if (words.open) return void words.click(byKey);
  if (candidate && !hand?.busy) {
    // level II's things to pick (letters, the box, the feelings, the figure) say what picking them does
    if (candidate.onPick) {
      const c = candidate;
      candidate = null;
      hand?.grab();
      return void c.onPick();
    }
    pickMask(candidate);
  } else if (masks && !hand?.busy && !facing && !masks.held() && player.pos.z > Z_END - 1 && player.pos.z < 100) {
    // pressed while looking nearly at one: that one
    const m = masks.lookedAt(camera, 3.1, 2.4);
    if (m) pickMask(m);
  }
};
/** A sealed letter: it rises from the water to your eye; read, its seal breaks and it sinks, and white comes into the flask. */
const pickLetter = (L) => {
  candidate = null;
  hand?.grab();
  sound.glass(659.3, 0.04, 2);
  albedo.lift(L, camera);
  L.reading = true;
  later(1.2, () =>
    words.say({
      title: L.def.title,
      lines: L.def.lines,
      anchor: () => L.mesh.position,
      onDone: () => {
        L.reading = false;
        albedo.sink(L);
        save.add('letters', L.id);
        vessel.react({ bloom: 0.35 });
      },
    }),
  );
};
const pickMask = (m) => {
  candidate = null;
  standStill();
  hand?.grab();
  sound.glass(m.black ? 196 : 784, 0.03, 1.2);
  m.state = 'picked'; // the hand closes first; then the mask comes off the wall
  later(0.3, () => masks.comeTo(m, () => showMask(m)));
};
const showMask = (m) => {
  const anchor = () => m.mesh.position;
  const back = () => {
    masks.sendBack(m);
    walkOn();
  };
  if (m.black) words.ask({ lines: m.def.lines, anchor, onDone: (k) => (k === 'take' ? takeMask(m) : back()) });
  else
    words.say({
      title: m.def.title,
      lines: m.def.lines,
      anchor,
      onDone: () => {
        back();
        if (!save.data.read.length) words.tip(TIPS.persona, { id: 'persona' });
        save.add('read', m.id);
        // the face you wear keeps another out of sight: that one moves on the wall
        if (m.def.hides && !facing && masks.stir(m.def.hides)) {
          sound.glass(147, 0.025, 1.6);
          words.tip(TIPS.stirred, { id: 'stirred', times: 2, gap: 60 });
        }
      },
    });
};
/** A black mask taken: it crumbles to smoke, the smoke runs down the corridor and stands up as a shadow. */
const takeMask = (m) => {
  facing = { mask: m, def: m.def, kind: m.def.kind, phase: 'smoke', t0: state.t, acc: 0, spot: null, from: new THREE.Vector3(), head: new THREE.Vector3(), st: 'wait', timer: 0, hold: 0, back: 0, wait: 0, side: 1, swap: 0, homeZ: 0 };
  words.clearTips(); // what was being said about walking and masks has had its moment
  sound.exhale();
  masks.crumble(m, walkOn); // once it has crumbled you can walk: its shadow will stand straight ahead
};

const corridorClamp = (z) => Math.max(Z_END + 1.4, Math.min(Z_BACK - 1.4, z));
const stepToward = (cur, want, max) => cur + Math.sign(want - cur) * Math.min(Math.abs(want - cur), max);
/**
 * Where a shadow first stands ({ x, z }): further in, toward the door; abandonment behind you;
 * envy by a light; shame in the darkest place the corridor has.
 */
const ahead = (d) => {
  let z = player.pos.z - d;
  if (z < Z_END + 4) z = player.pos.z + d; // no room there: back toward the start
  return corridorClamp(z);
};
/** The places that shine: under the chandeliers, and by the two sconces of the masks. */
const SHINING = [...CHANDELIERS.map((z) => ({ x: 0.55, z: z + 0.4 })), ...MASK_SCONCES.map((z) => ({ x: W / 2 - 0.55, z }))];
const shiningSpot = (minD = 8, notZ = null) => {
  const ok = SHINING.filter((p) => Math.abs(p.z - player.pos.z) > minD && p.z !== notZ);
  ok.sort((a, b) => Math.abs(a.z - player.pos.z) - Math.abs(b.z - player.pos.z));
  return ok[0] || SHINING.find((p) => p.z !== notZ) || SHINING[0];
};
/** The darkest place in the corridor away from you: the point furthest from every light, by a wall. */
const darkestSpot = () => {
  let best = null;
  for (let z = Z_BACK - 0.9; z > Z_END + 1.2; z -= 0.25) {
    if (Math.abs(z - player.pos.z) < 7) continue;
    let near = 1e9;
    for (const l of house.lights) if (l.position.y > -0.5) near = Math.min(near, Math.hypot(l.position.z - z, l.position.x * 0.5));
    if (!best || near > best.near) best = { z, near };
  }
  const x = (Math.abs(best.z + 30) % 2 < 1 ? -1 : 1) * (W / 2 - 0.45);
  return { x, z: best.z };
};
const spotFor = (kind) => {
  if (kind === 'abandonment') return { x: 0.2, z: corridorClamp(player.pos.z + (fwd.z < 0 ? 1 : -1) * 5) };
  if (kind === 'envy') return shiningSpot();
  if (kind === 'shame') return darkestSpot();
  const d = { confrontation: 9, need: 9, judgement: 11, control: 14 }[kind] ?? 12;
  return { x: 0.2, z: ahead(d) };
};

/** You are inside it. The light goes; one line; then the signs that it is done, the flask, and what is next. */
const integrate = (F, t) => {
  F.phase = 'after';
  F.tIn = t;
  state.facedAt = t;
  sound.exhale();
  shadow.obj.updateMatrixWorld(true);
  shadow.wisps.burst(camera.position.clone().addScaledVector(fwd, 0.3));
  shadow.u.ash.value = 1;
  words.clearTips();
  words.whisper(F.def.inside, 5.0);
  later(4.4, () => {
    sound.glass(392, 0.12, 6);
    masks.seal(F.mask); // back on the wall, mended with gold
  });
  later(6.2, () => {
    sound.glass(587.3, 0.08, 7);
    words.word(F.def.strength, F.def.gives, 4.2);
  });
  later(11.2, () => {
    state.faced += 1;
    save.add('faced', F.mask.id);
    const n = state.faced;
    // what it changes, and (the first three times) what taking a shadow back is good for
    words.tell([{ title: F.def.strength, lines: [F.def.now, (ROUND > 1 ? RETURNS_AGAIN : RETURNS)[n - 1]].filter(Boolean) }], {
      onDone: () =>
        // the flask comes forward: the black boils, a bloom opens; after the third, the first white stays
        vessel.react({
          bloom: n === 3 ? 0.55 : 0.3,
          onDone: () => {
            if (n >= 3 && state.doorAt == null) {
              words.whisper(LINES.more, 3.4);
              state.doorAt = state.t; // the door that was never there swings open
              sound.glass(261.6, 0.1, 8);
            }
            facing = null;
            if (n === 1 && ROUND === 1) words.tell([DISTIL.flask]); // what the glass is doing
          },
        }),
    });
  });
};

/*
 * The Shadow. Until you take a black mask it is only a presence: steps behind you, a beat late.
 * A mask you take gives it a face: its smoke runs down the corridor and stands up in your shape,
 * person-sized, and grows toward the ceiling over about a minute (faster if you hurry). Each one
 * behaves in its own way and asks for its own way of facing it (PLAN.md 10.4):
 *   anger          comes at you fast and stands over you: stand; step back and it draws off, larger, and comes again
 *   abandonment    small, keeps behind you: stop, turn round and wait, and it comes
 *   confrontation  gives way as you come: walk at it steadily; hurrying drives it off
 *   judgement      tall, points; its look pushes you back: keep walking into it
 *   envy           stands by a light and moves on as you come: stop near it, hold your light on it
 *   shame          hides in the darkest place, face covered: find it, hold your light on it
 *   need           reaches for you, then pulls away: hold out your light and wait
 *   control        walks at you stiffly, slamming every door it passes: stand still, then walk to it
 *   still          (spare) stands and grows: walk to it
 * Once it is close and you have done what it asks, the meeting cannot be undone: it walks into you,
 * the light goes for a breath, and what it was made of rises as pale ash.
 */
const updateShadow = (dt, t, hurry) => {
  if (!shadow) return;
  if (!sh.awake && player.pos.z < -7.5) sh.awake = true;
  const F = facing, o = shadow.obj;
  let wispRate = 0, dreadWant = 0, visible = false, dist = 99;
  sh.dip = 0;

  if (!F) {
    // you hear it before it has a face: your own steps, from behind
    if (sh.awake && player.speed > 0.3) {
      sh.echo += player.speed * dt;
      if (sh.echo > 0.86) {
        sh.echo = 0;
        later(0.32, () => sound.echoStep(0.3));
      }
    }
  } else if (F.phase === 'smoke') {
    F.acc += dt * 70;
    const n = Math.floor(F.acc);
    F.acc -= n;
    if (t - F.t0 < 1.5) {
      if (n) shadow.wisps.puff(F.mask.mesh.position, n, 0.16, 0.2);
    } else {
      if (F.spot == null) {
        const sp = spotFor(F.kind);
        F.spot = sp.z;
        F.spotX = sp.x;
        F.from.copy(F.mask.mesh.position);
        F.run0 = t;
      }
      // the smoke runs low along the floor to where it will stand
      const k = Math.min(1, (t - F.run0) / 2.2), e = k * k * (3 - 2 * k);
      F.head.set(F.from.x + (F.spotX - F.from.x) * e, F.from.y + (0.9 - F.from.y) * e - 0.55 * Math.sin(Math.PI * e), F.from.z + (F.spot - F.from.z) * e);
      if (n) shadow.wisps.puff(F.head, n, 0.22, 0.1);
      if (k >= 1) {
        F.phase = 'loose';
        F.unseen = 0;
        words.tip(TIPS.taken, { id: 'taken' });
        if (F.kind !== 'abandonment') words.tip(TIPS.light, { id: 'light' });
        F.timer = 0;
        sh.pos.set(F.spotX, 0, F.spot);
        sh.prev.copy(sh.pos);
        Object.assign(sh, { fade: 1, grow: 0, meet: false, scale: F.kind === 'abandonment' ? 0.62 : F.kind === 'shame' ? 0.82 : 1, prevDist: 99 });
        Object.assign(F, { hold: 0, slips: 0, pose: { point: 0, reach: 0, cover: 0 }, found: false, doorsLeft: null, still: 0, pushed: 0 });
        if (F.kind === 'envy') F.light = { x: F.spotX, z: F.spot };
        shadow.u.ash.value = 0;
        F.side = Math.sign(F.spot - player.pos.z) || 1;
      }
    }
  }

  if (F && (F.phase === 'loose' || F.phase === 'meet')) {
    visible = true;
    toSh.set(sh.pos.x - player.pos.x, 0, sh.pos.z - player.pos.z);
    dist = toSh.length();
    // for "close enough", across the corridor counts half: you may be standing by the wall
    const reach = Math.hypot(toSh.x * 0.5, toSh.z);
    toSh.normalize();
    const toward = player.vel.dot(toSh); // how fast you are closing on it (negative: backing off)
    const away = Math.sign(sh.pos.z - player.pos.z) || 1; // the way along the corridor that leads from you to it
    // you are looking at it: squarely from afar; close up, it is enough to face its end of the corridor
    // (you may be standing by a wall, with it a step to one side)
    const looking = fwd.dot(toSh) > 0.8 || (dist < 3.5 && fwd.z * away > 0.6);
    let wantZ = sh.pos.z, speed = 0, fadeWant = 0;
    F.timer += dt;
    if (!sh.meet) {
      // it grows toward the ceiling over about a minute; three times as fast while you hurry; and not at all while
      // you face it with your light
      const lit = looking && dist < 14;
      if (F.kind !== 'abandonment' && F.kind !== 'shame') sh.grow = Math.min(1, sh.grow + (dt / 60) * (hurry ? 3 : lit ? 0 : 1));
      // tips, when they are of use
      F.unseen = looking ? 0 : F.unseen + dt;
      if (hurry && player.speed > 2) words.tip(TIPS.hurry, { id: 'hurry', times: 2, gap: 25 });
      if (F.kind === 'abandonment') {
        if (looking && player.speed > 0.4 && F.timer > 4) words.tip(TIPS.waitForIt, { id: 'wait', times: 2, gap: 20 });
      } else if (F.unseen > 7 && F.st !== 'recoil' && F.kind !== 'shame') words.tip(TIPS.growing, { id: 'growing', times: 3, gap: 22 });
      if ((F.kind === 'still' || F.kind === 'confrontation') && looking && dist < 3.2 && player.speed < 0.3 && F.timer > 3) words.tip(TIPS.through, { id: 'through', times: 2, gap: 20 });
      if (F.kind === 'anger') {
        const stop = player.pos.z + away * 1.25;
        if (F.st === 'wait') {
          if (F.timer > 1.3) F.st = 'charge';
        } else if (F.st === 'charge') {
          speed = 5.4;
          wantZ = stop;
          if (Math.abs(sh.pos.z - stop) < 0.1) (F.st = 'loom'), (F.hold = 0);
        } else if (F.st === 'loom') {
          speed = 3;
          wantZ = stop;
          F.hold += dt;
          if (F.hold > 3.2) sh.meet = true;
        } else if (F.st === 'recoil') {
          speed = 6.5;
          wantZ = F.homeZ;
          if (F.timer > 2.4) F.st = 'charge';
        }
        // stepping back feeds it: it draws off, larger, and comes again
        if ((F.st === 'charge' && dist < 5) || F.st === 'loom') {
          F.back = toward < -0.45 ? F.back + dt : Math.max(0, F.back - dt * 2);
          if (F.back > 0.3) {
            Object.assign(F, { st: 'recoil', timer: 0, back: 0, homeZ: corridorClamp(player.pos.z + away * 10) });
            words.tip(TIPS.steppedBack, { id: 'steppedBack', times: 2, gap: 8 });
            sh.grow = Math.min(1, sh.grow + 0.2);
          }
        }
      } else if (F.kind === 'abandonment') {
        const still = player.speed < 0.3;
        // while you walk it keeps to the end of the corridor you have your back to. Once you stop it stays
        // where it is, so that turning round finds it there.
        const behind = fwd.z < 0 ? 1 : -1;
        F.turned = !still && !looking && Math.abs(fwd.z) > 0.55 && behind !== away && F.swap <= 0 ? (F.turned || 0) + dt : 0;
        if (F.turned > 0.5) (F.side = behind), (F.swap = 1), (F.turned = 0);
        if (F.swap > 0) {
          // it does not pass you: it lets go of its shape and takes it again behind you
          const before = F.swap;
          F.swap -= dt / 0.9;
          fadeWant = F.swap > 0.5 ? 1 : 0;
          if (before > 0.5 && F.swap <= 0.5) {
            sh.pos.z = corridorClamp(player.pos.z + F.side * 5);
            sh.prev.copy(sh.pos);
          }
        } else if (looking && still) {
          // you have stopped and turned: it dares to come
          F.wait += dt;
          if (F.wait > 0.7) (speed = 0.85), (wantZ = player.pos.z + away * 0.9);
        } else {
          F.wait = 0;
          speed = looking ? 3.0 : 2.4;
          wantZ = player.pos.z + away * (looking ? 6 : 5);
        }
        if (looking && reach < 1.2 && F.swap <= 0) sh.meet = true;
      } else if (F.kind === 'confrontation') {
        if (dist < 7.5) {
          if (toward > 0.3) {
            // it gives way before you: slower than you walk, faster than you run
            speed = hurry ? player.speed * 1.12 : toward * 0.42;
            wantZ = sh.pos.z + away * 10;
            if (hurry) sh.grow = Math.min(1, sh.grow + dt * 0.06);
          } else if (player.speed < 0.3 && dist < 6) {
            speed = 0.45; // you stop: it takes its distance back
            wantZ = player.pos.z + away * 6;
          }
        }
        if (reach < 1.6 && !hurry) sh.meet = true;
      } else if (F.kind === 'judgement') {
        // tall, pointing at you; while you face it its look pushes you back, harder the nearer you are
        F.pose.point = Math.min(1, F.pose.point + dt);
        if (looking && dist < 10) {
          // walking into it, it takes up to 60% of your stride (so you always get there); standing, it moves you back
          const k = smoothstep(10, 2.5, dist);
          const push = toward > 0.2 ? toward * 0.6 * k : 0.55 * k;
          player.pos.addScaledVector(toSh, -push * dt);
          house.collide(player.pos, 0.32, doorOpen());
          F.pushed = toward < 0.15 ? F.pushed + dt : Math.max(0, F.pushed - dt);
          if (F.pushed > 2.5) words.tip(TIPS.pushed, { id: 'pushed', times: 2, gap: 15 });
        }
        if (reach < 1.6) sh.meet = true;
      } else if (F.kind === 'envy') {
        // it stands by a light, its back to you, gazing up into it
        if (F.swap > 0) {
          const before = F.swap;
          F.swap -= dt / 0.9;
          fadeWant = F.swap > 0.5 ? 1 : 0;
          if (before > 0.5 && F.swap <= 0.5) {
            F.light = shiningSpot(7, F.light.z);
            sh.pos.set(F.light.x, 0, F.light.z);
            sh.prev.copy(sh.pos);
          }
        } else if (F.st !== 'come') {
          const still = player.speed < 0.3;
          // walk up to it and it moves on to another light; stop near it and hold your light on it, and it turns to yours
          if (!still && dist < 4.2 && F.hold < 0.5) {
            F.swap = 1;
            F.hold = 0;
            F.slips += 1;
            if (F.slips === 1) words.tip(TIPS.slipped, { id: 'slipped', times: 1 });
          } else if (still && looking && dist < 7) {
            F.hold += dt;
            if (F.hold > 0.8) words.tip(TIPS.holdLight, { id: 'holdLight', times: 1 });
            if (F.hold > 2.6) F.st = 'come';
          } else F.hold = Math.max(0, F.hold - dt * 0.5);
        }
        if (F.st === 'come') {
          speed = 0.9;
          wantZ = player.pos.z + away * 0.9;
          if (reach < 1.3) sh.meet = true;
        }
      } else if (F.kind === 'shame') {
        // it hides by a wall where no candle reaches, its back to you and its face in its hands
        F.pose.cover = F.found ? Math.max(0, F.pose.cover - dt / 1.6) : 1;
        if (!F.found) {
          if (looking && dist < 4.2) {
            F.hold += dt;
            if (F.hold > 0.6) words.tip(TIPS.holdLight, { id: 'holdLight', times: 1 });
            if (F.hold > 3) {
              F.found = true;
              sound.glass(220, 0.04, 2.5);
            }
          } else F.hold = Math.max(0, F.hold - dt * 0.5);
          if (F.timer > 35 && dist > 8) words.tip(TIPS.hidden, { id: 'hidden', times: 2, gap: 40 });
        } else {
          // found, it turns, lowers its hands, and comes the last step itself
          speed = F.pose.cover < 0.4 ? 0.6 : 0;
          wantZ = player.pos.z + away * 0.8;
          if (reach < 1.1) sh.meet = true;
        }
      } else if (F.kind === 'need') {
        // it comes, arms out, and stops short; reach for it and it pulls its hands back and goes
        if (F.st === 'withdraw') {
          F.pose.reach = Math.max(0, F.pose.reach - dt * 3);
          speed = 1.7;
          wantZ = player.pos.z + away * 5;
          if (F.timer > 2.2) (F.st = 'wait'), (F.hold = 0);
        } else {
          F.pose.reach = Math.min(1, F.pose.reach + dt * 0.8);
          speed = dist > 2.6 ? 1.0 : 0;
          wantZ = player.pos.z + away * 2.4;
          if (toward > 0.3 && dist < 4) {
            Object.assign(F, { st: 'withdraw', timer: 0, hold: 0 });
            words.tip(TIPS.grabbed, { id: 'grabbed', times: 2, gap: 15 });
          } else if (player.speed < 0.3 && looking && dist < 3.2) {
            F.hold += dt;
            if (F.hold > 3) (speed = 0.55), (wantZ = player.pos.z + away * 0.7);
            if (F.hold > 3 && reach < 1.05) sh.meet = true;
          } else F.hold = Math.max(0, F.hold - dt);
        }
      } else if (F.kind === 'control') {
        // it walks at you stiffly, and every door it passes slams shut; move, and it stops dead and tightens
        // the doors it still has to pass on its way to where it stops, 3.4 m short of you
        const stopZ = player.pos.z + away * 3.4;
        F.doorsLeft = house.doors.filter((d) => !d.shut && (d.z - sh.pos.z) * (d.z - stopZ) < 0);
        const still = player.speed < 0.3;
        F.still = still ? F.still + dt : 0;
        if (F.doorsLeft.length) {
          if (F.st === 'frozen') {
            sh.grow = Math.min(1, sh.grow + dt * 0.03);
            if (F.still > 1) F.st = 'walk';
          } else if (!still && F.timer > 1) {
            F.st = 'frozen';
            words.tip(TIPS.frozen, { id: 'frozen', times: 2, gap: 15 });
          } else {
            speed = 0.75;
            wantZ = stopZ;
          }
        } else if (reach < 1.6 && !hurry) sh.meet = true;
      } else if (reach < 1.75 && !hurry) sh.meet = true;
      if (reach < 0.7 && F.swap <= 0) sh.meet = true; // you walked into it
      const z0 = sh.pos.z;
      sh.pos.z = corridorClamp(stepToward(sh.pos.z, wantZ, speed * dt));
      if (F.kind === 'control') {
        // every door it walks past slams shut behind it
        let slammed = false;
        for (const d of house.doors)
          if (!d.shut && z0 !== sh.pos.z && (d.z - z0) * (d.z - sh.pos.z) <= 0) {
            house.slamDoor(d);
            sound.slam(smoothstep(30, 2, Math.abs(d.z - player.pos.z)));
            slammed = true;
          }
        if (slammed && !house.doors.some((d) => !d.shut && (d.z - sh.pos.z) * (d.z - (player.pos.z + away * 3.4)) < 0)) words.tip(TIPS.doorsShut, { id: 'doorsShut', times: 1 });
      }
      // it weaves a little, and walks round the sack rather than through it
      let sx = 0.22 * Math.sin(sh.pos.z * 0.4);
      // the one that comes at you comes at you, wherever in the corridor you stand
      if ((F.kind === 'anger' && (F.st === 'charge' || F.st === 'loom')) || (F.kind === 'abandonment' && F.wait > 0.7) || F.st === 'come' || F.found || (F.kind === 'need' && F.hold > 3)) sx += (player.pos.x * 0.9 - sx) * smoothstep(6, 2, dist);
      // the ones that keep to a place keep to it
      if ((F.kind === 'shame' && !F.found) || (F.kind === 'envy' && F.st !== 'come')) sx = F.kind === 'shame' ? F.spotX : F.light.x;
      const SP = sack.bag.position, clear = sack.radius + 0.35;
      const nearSack = Math.max(0, 1 - Math.abs(sh.pos.z - SP.z) / clear);
      if (nearSack > 0) sx += (SP.x + (SP.x < 0 ? 1 : -1) * clear - sx) * Math.min(1, nearSack * 1.6);
      sh.pos.x += (sx - sh.pos.x) * (1 - Math.exp(-dt * 5));
      if (sh.meet) F.phase = 'meet';
    } else {
      // from here it comes on its own
      tmp.set(player.pos.x - sh.pos.x, 0, player.pos.z - sh.pos.z);
      const d = tmp.length();
      if (d > 1e-3) sh.pos.addScaledVector(tmp, Math.min(1, (0.95 * dt) / d));
      if (dist < 0.45) integrate(F, t);
    }
    sh.fade = stepToward(sh.fade, fadeWant, dt / (fadeWant ? 0.35 : 1.3)); // it gathers itself out of the smoke
    dreadWant = sh.meet ? 1 : smoothstep(7, 1.4, dist) * (looking ? 1 : 0.4) * (F.kind === 'abandonment' ? 0.45 : 1);
    // shame is found by its heartbeat as much as by the eye: you hear it before you see it
    if (F.kind === 'shame' && !F.found) dreadWant = Math.max(dreadWant, 0.25 * smoothstep(12, 3, dist));
    wispRate = 90 + 120 * sh.dread;
    // person-sized, growing toward the ceiling; the small one grows up as it comes; at the meeting, exactly your size
    const tall = F.kind === 'abandonment' ? 0.62 + 0.38 * smoothstep(4.5, 1.3, dist) * (F.wait > 0.5 ? 1 : 0.25) : F.kind === 'shame' ? 0.82 + 0.18 * (F.found ? 1 : 0) : ({ anger: 1.12, judgement: 1.3, control: 1.06 }[F.kind] ?? 1) + 0.8 * sh.grow;
    const want = sh.meet ? 1 : Math.min(1.8, tall);
    sh.scale += (want - sh.scale) * (1 - Math.exp(-dt * (sh.meet ? 1.6 : 0.9)));
  }

  if (F && F.phase === 'after') {
    const since = t - F.tIn;
    sh.fade = Math.min(1, sh.fade + dt / 0.6);
    visible = sh.fade < 0.999;
    dist = Math.hypot(sh.pos.x - player.pos.x, sh.pos.z - player.pos.z);
    // the light goes out for a breath (long enough to read the line), then comes back
    sh.dip = smoothstep(0.0, 0.35, since) * (1 - smoothstep(3.0, 5.6, since));
  }

  o.visible = visible && sh.fade < 0.999;
  shadow.shells.forEach((m) => (m.visible = o.visible));
  if (o.visible) {
    const s = sh.scale, thin = s > 1 ? 1 + 0.22 * (s - 1) : s; // grown, it is drawn out: tall and narrow
    o.position.copy(sh.pos);
    o.scale.set(0.0094 * thin, 0.0108 * s, 0.0094 * thin);
    o.rotation.y = Math.atan2(player.pos.x - sh.pos.x, player.pos.z - sh.pos.z);
    // shame turns its back to you and its face to the wall; envy gazes into its light; until they are met
    if (F && F.kind === 'shame' && !F.found && !sh.meet) o.rotation.y = Math.atan2(Math.sign(sh.pos.x) || 1, 0);
    if (F && F.kind === 'envy' && F.st !== 'come' && !sh.meet) o.rotation.y += Math.PI;
    if (window.__g.faceYaw != null) o.rotation.y = window.__g.faceYaw; // testing: hold its facing (to see it from the side)
    // walking or standing, from how fast it actually moves through the corridor
    const moved = o.position.distanceTo(sh.prev) / Math.max(dt, 1e-4);
    const approaching = dist < sh.prevDist;
    sh.prev.copy(o.position);
    sh.prevDist = dist;
    sh.gait += (smoothstep(0.08, 0.45, moved) - sh.gait) * (1 - Math.exp(-dt * 6));
    shadow.setGait(F?.kind === 'control' ? Math.min(sh.gait, 0.35) : sh.gait);
    shadow.walk.timeScale = (approaching ? 1 : -1) * Math.min(1.4, moved / 1.26 / Math.max(0.6, s)) + 0.0001;
    shadow.unbend();
    shadow.mixer.update(dt);
    o.updateMatrixWorld(true);
    const P = F?.pose;
    const bowed = F?.kind === 'shame' && !F.found ? 1 : 0, gazing = F?.kind === 'envy' && F.st !== 'come' && !sh.meet ? 1 : 0;
    shadow.posture(Math.max(bowed, sh.dread * (1 - smoothstep(1.5, 0.6, dist))), Math.max(gazing * 1.4, smoothstep(2.2, 0.8, dist) * (sh.meet ? 1 : 0.5)));
    if (P) {
      // as it meets you its arms come down
      const k = sh.meet ? Math.max(0, 1 - (F.metAt != null ? t - F.metAt : 0) / 1.2) : 1;
      if (sh.meet && F.metAt == null) F.metAt = t;
      shadow.arms({ point: P.point * k, reach: P.reach * k, cover: P.cover * k });
    }
    sh.stride += moved * dt;
    if (sh.gait > 0.3 && sh.stride - sh.lastStep > 0.8 * Math.max(0.6, s)) {
      sh.lastStep = sh.stride;
      sound.echoStep(smoothstep(16, 2, dist) * (1 - sh.fade));
    }
  }
  // how far you have come in what this one needs: the gold in it (people.js); it closes again when you stop
  {
    const near = (a, b) => 1 - smoothstep(b, a, dist);
    let r = 0;
    if (F && F.phase === 'meet') r = 1;
    else if (F && F.phase === 'loose') {
      const still = player.speed < 0.3, looks = fwd.dot(toSh) > 0.75, toward = player.vel.dot(toSh);
      if (F.kind === 'anger') r = F.st === 'loom' ? 0.15 + 0.85 * Math.min(1, F.hold / 3.2) : F.st === 'charge' && still ? 0.12 : 0;
      else if (F.kind === 'abandonment') r = F.wait > 0 ? 0.15 + 0.75 * near(5.5, 1.3) : 0;
      else if (F.kind === 'envy') r = F.st === 'come' ? 0.7 + 0.3 * near(6, 1.4) : 0.7 * Math.min(1, F.hold / 2.6);
      else if (F.kind === 'shame') r = F.found ? 0.75 + 0.25 * near(4, 1.2) : 0.75 * Math.min(1, F.hold / 3);
      else if (F.kind === 'need') r = F.st === 'withdraw' ? 0 : F.hold > 0 ? 0.1 + 0.6 * Math.min(1, F.hold / 3) + 0.3 * near(2.4, 1.1) * Number(F.hold > 3) : 0;
      else if (F.kind === 'control') {
        F.doors0 = Math.max(F.doors0 ?? 0, F.doorsLeft?.length ?? 0);
        const shut = F.doors0 ? 1 - (F.doorsLeft?.length ?? 0) / F.doors0 : 1;
        r = 0.6 * shut + (F.doorsLeft?.length ? 0 : 0.4 * near(4, 1.7));
      } else r = !hurry && looks && toward > 0.2 ? 0.1 + 0.9 * near(9, 1.7) : !hurry && looks ? 0.6 * near(9, 1.7) : 0;
    }
    sh.gold = (sh.gold ?? 0) + (r - (sh.gold ?? 0)) * (1 - Math.exp(-dt * (r > (sh.gold ?? 0) ? 2.4 : 1.1)));
    shadow.u.gold.value = sh.gold;
    const step = F?.phase === 'loose' || F?.phase === 'meet' ? (sh.gold > 0.85 ? 3 : sh.gold > 0.5 ? 2 : sh.gold > 0.15 ? 1 : 0) : 0;
    if (step > (sh.goldStep ?? 0)) sound.glass([329.6, 440, 523.3][step - 1], 0.035, 3.5);
    sh.goldStep = step;
    if (r > 0.3 && F?.phase === 'loose') words.tip(TIPS.gold, { id: 'gold', times: 1 });
  }
  sh.dread += (dreadWant - sh.dread) * (1 - Math.exp(-dt * (F?.phase === 'after' ? 0.8 : 1.5)));
  shadow.u.time.value = t;
  shadow.u.fade.value = sh.fade;
  shadow.u.smoke.value = 1 + sh.dread * 0.6;
  shadow.u.shell.value = smoothstep(1.5, 3.4, dist);
  shadow.wisps.update(dt, t, o.visible ? wispRate : 0);
};

/*
 * The eye adapts. Rays are cast in a cone round the view against the house's surfaces (nine directions, three rays
 * a frame); the nearer they are, the more the exposure comes down, eased over about half a second like an eye
 * getting used to a light held close to a wall. Far views keep the full exposure. One of the three goes to where
 * the flask is held: how much room it has there (adapt.room).
 */
let blind = false; // (set only by __g.run)
const pull = { flask: 1, light: 1, up: 0, home: vessel.light.position.clone() }; // how far the flask and its light are drawn in from a wall
const adapt = { value: 1, list: null, ray: new THREE.Raycaster(), dirs: [] };
for (const [h, v] of [[0, 0], [-0.45, 0], [0.45, 0], [0, -0.32], [0, 0.32], [-0.35, -0.25], [0.35, -0.25], [-0.35, 0.25], [0.35, 0.25]]) adapt.dirs.push(new THREE.Vector3(Math.sin(h), Math.sin(v), -1).normalize());
adapt.ray.far = 6;
const adaptExposure = (dt) => {
  // what the eye can be close to: the house, the sack and (below the house) albedo's stair walls, flooded
  // corridor, dream rooms and hall, whichever are shown; gathered again twice a second as parts are hidden
  adapt.age = (adapt.age ?? 1) + dt;
  if (!adapt.list || adapt.age > 0.5) {
    adapt.age = 0;
    adapt.list = [];
    const take = (root) => root?.traverseVisible((o) => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.material && !o.material.transparent && adapt.list.push(o));
    take(house.group);
    take(sack.bag);
    take(albedo?.group);
    take(rubedo?.group);
  }
  const list = adapt.list || [];
  // (the middle of the view and the flask's own place every frame, the eight round it one at a time: nothing here changes faster than that)
  const d = new THREE.Vector3(), hits = (adapt.hits ??= Array(adapt.dirs.length).fill(6));
  for (let j = 0; j < 2; j++) {
    const i = j ? 1 + ((adapt.turn = ((adapt.turn ?? 0) + 1) % 8)) : 0;
    d.copy(adapt.dirs[i]).applyQuaternion(camera.quaternion);
    adapt.ray.set(camera.position, d);
    hits[i] = adapt.ray.intersectObjects(list, false)[0]?.distance ?? 6;
  }
  if (adapt.at) {
    adapt.ray.set(camera.position, d.copy(adapt.at).normalize().applyQuaternion(rig.quaternion));
    adapt.room = adapt.ray.intersectObjects(list, false)[0]?.distance ?? 6;
  }
  const sum = hits.reduce((a, b) => a + b, 0), nearest = Math.min(...hits), rest = hits[0];
  // pressed up against a wall or a door, the flask's light (falling off as 1/d^1.6) would burn a white
  // spot into it: it is held lower the closer the nearest surface is
  const dimWant = 0.22 + 0.78 * smoothstep(0.2, 1.2, nearest);
  adapt.dim = (adapt.dim ?? 1) + (dimWant - (adapt.dim ?? 1)) * (1 - Math.exp(-dt * 5));
  const mean = sum / adapt.dirs.length;
  const want = 1 - 0.76 * smoothstep(3.4, 0.7, mean);
  // the eye closes down quickly and opens up more slowly
  adapt.value += (want - adapt.value) * (1 - Math.exp(-dt * (want < adapt.value ? 4 : 1.5)));
  adapt.mean = mean;
  // the lens focuses where the eye rests: a mask held up, else what is in the middle of the view
  const focus = masks?.held() ? 0.95 : THREE.MathUtils.clamp(rest, 0.8, 6);
  const F = post.dof.uniforms.focus;
  F.value += (focus - F.value) * (1 - Math.exp(-dt * 5));
};
/** The one instruction low on the screen: always what there is to do now. */
const lineNow = () => {
  if (!state.started || state.ended || words.open || vessel.rx.on) return '';
  if (player.pos.z < Z_END - 0.4 || player.pos.z > 100) {
    if (!albedo) return player.pos.z < Z_STAIR_END ? 'Wade out into the water.' : '';
    return rubedo?.line(player) ?? albedo.line(player);
  }
  if (rubedo?.home()) return rubedo.line(player) ?? ''; // back in the house, the work done
  if (candidate?.def && !facing && !stand.on) return LINES.at(candidate.black ? null : candidate.def.title, touch.on ? 'touch' : 'desk', save.data.read.includes(candidate.id));
  if (facing) return facing.phase === 'loose' || facing.phase === 'meet' ? (facing.def.hint ?? HINTS[facing.kind]) : '';
  if (state.faced >= 3) return state.t - state.doorAt < 40 ? LINES.door : LINES.doorAgain;
  if (state.faced > 0) return LINES.another(3 - state.faced);
  if (save.data.read.length) return LINES.afterWhite;
  const dMasks = Math.max(0, Math.max(player.pos.z - MASK_WALL.z0, MASK_WALL.z1 - player.pos.z));
  return dMasks < 4 ? LINES.wall[touch.on ? 'touch' : 'desk'] : LINES.start;
};
const doorOpen = () => state.doorAt != null && state.t - state.doorAt > 1.2;
const tick = (forceDt) => {
  const now = performance.now();
  const dt = forceDt ?? Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const t = (state.t += dt);
  for (let i = timers.length - 1; i >= 0; i--)
    if (timers[i].at <= t) timers.splice(i, 1)[0].fn();
  const hurry = movePlayer(dt);
  if (params.has('demo')) demo.stage = (t / 9) % 4 < 3.5 ? Math.min(3, ((t / 9) % 4)) : 0;
  // reading is never under time pressure: the world slows while a text is open
  const slow = words.open ? 0.25 : 1;
  updateShadow(dt * slow, t, hurry);
  updatePuppet(dt * slow, t);

  /* the eye */
  const bob = Math.sin(player.stride * 4.2) * 0.022 * Math.min(1, player.speed / 1.4) * settings.sway;
  const sway = Math.cos(player.stride * 2.1) * 0.012 * Math.min(1, player.speed / 1.4) * settings.sway;
  // down the stair the eye follows the steps, smoothed so each one is a soft drop
  player.y += (house.floorAt(player.pos.x, player.pos.z) - player.y) * (1 - Math.exp(-dt * 9));
  camera.position.set(player.pos.x + right.x * sway, player.y + EYE + bob, player.pos.z + right.z * sway);
  camera.rotation.set(player.pitch, player.yaw, 0);
  // behind the opening pages the eye breathes a little; it comes to rest as you wake
  state.idle = (state.idle ?? 1) + ((state.started ? 0 : 1) - (state.idle ?? 1)) * (1 - Math.exp(-dt * 1.2));
  if (state.idle > 0.002) {
    const k = state.idle * settings.sway;
    camera.position.x += k * 0.06 * Math.sin(t * 0.23);
    camera.position.y += k * 0.025 * Math.sin(t * 0.37 + 1);
    camera.rotation.y += k * 0.035 * Math.sin(t * 0.17 + 0.6);
    camera.rotation.x += k * 0.012 * Math.sin(t * 0.21);
  }
  camera.updateMatrixWorld(true);

  /* the rig follows the eye a beat late; the vessel swings out as you turn */
  rig.position.copy(camera.position);
  rigQ.copy(camera.quaternion);
  rig.quaternion.slerp(rigQ, 1 - Math.exp(-dt * (state.started ? 12 : 60)));
  // but never so late that the flask in its corner swings out of the frame on a fast turn (0.07 rad of lag at most)
  const lag = rig.quaternion.angleTo(rigQ);
  if (lag > 0.07) rig.quaternion.rotateTowards(rigQ, lag - 0.07);
  // the flask stays upright in the world whatever the eye does, so its liquid's "up" is the world's
  vessel.body.quaternion.copy(rig.quaternion).invert();
  // the liquid sloshes against how you speed up, slow down and turn
  accel.copy(player.vel).sub(prevVel).divideScalar(Math.max(dt, 1e-3));
  prevVel.copy(player.vel);
  const yawRate = (player.yaw - prevYaw) / Math.max(dt, 1e-3);
  prevYaw = player.yaw;
  // turning swings the flask sideways round you
  vessel.slosh(accel.x + right.x * yawRate * -1.2, accel.z + right.z * yawRate * -1.2, dt);
  // in its corner; for a reaction it comes to the middle and grows three times, the scene dimmed and blurred behind it
  const walk = Math.min(1, player.speed / 1.4);
  const rk = vessel.stepReaction(dt);
  vessel.group.position.lerpVectors(layout.corner, layout.centre, rk);
  vessel.group.scale.setScalar(layout.scale * (1 + 2 * rk));
  vessel.group.position.y += Math.sin(player.stride * 4.2 + 0.6) * 0.003 * walk;
  vessel.group.position.x += Math.cos(player.stride * 2.1) * 0.0025 * walk;
  // in a narrow window it lay over the opening pages' buttons: there it waits below the picture, and comes up as you wake
  pull.up += ((state.started || innerWidth > 760 ? 1 : 0) - pull.up) * (1 - Math.exp(-dt * 1.7));
  vessel.group.position.y -= 0.19 * (1 - pull.up);
  // close to a wall the flask is drawn in toward the eye, and smaller by as much (on the screen it looks the same), and
  // its light further still: neither goes into the wall, and what you stand in front of is lit, not only its edges
  {
    const g = vessel.group, reach = g.position.length(), room = adapt.room ?? 6;
    const to = THREE.MathUtils.clamp((room - 0.08) / reach, 0.2, 1), toL = THREE.MathUtils.clamp((room - 0.3) / reach, 0.06, 1);
    pull.flask = Math.min(to, pull.flask + (to - pull.flask) * (1 - Math.exp(-dt * 6))); // (in at once, out again gently)
    pull.light += (toL - pull.light) * (1 - Math.exp(-dt * (toL < pull.light ? 14 : 5)));
    adapt.at = (adapt.at ?? new THREE.Vector3()).copy(g.position); // (where the next look for a wall goes)
    tmp.copy(g.position).multiplyScalar(pull.light - pull.flask).applyQuaternion(rig.quaternion);
    g.position.multiplyScalar(pull.flask);
    g.scale.multiplyScalar(pull.flask);
    vessel.light.position.copy(tmp).divideScalar(g.scale.x).add(pull.home);
  }
  rubedo?.placeVessel(rig, vessel);
  post.dof.uniforms.veil.value = rk;

  /* the masks, the hand, the words */
  if (masks) {
    masks.update(dt, t, camera);
    const free = state.started && !state.ended && !words.open && !facing && !masks.held() && !vessel.rx.on;
    const below = player.pos.z < Z_END - 1;
    const reading = albedo?.list.some((L) => L.state === 'rising' || L.state === 'held');
    const dream = player.pos.z > 100; // albedo's dream rooms are built far behind the house
    candidate = free && !below && !dream ? masks.lookedAt(camera) : free && (below || dream) && albedo && !reading ? (rubedo?.here(player) ? rubedo.lookedAt(camera, touch.on) : albedo.lookedAt(camera, touch.on)) : null;
  }
  // the touch buttons and the circle follow what can be done: nothing to walk or turn while a mask is out
  if (touch.on) {
    $('pickbtn').classList.toggle('hidden', !(candidate && !hand?.busy && !stand.on));
    $('stick').classList.toggle('away', !state.started || stand.on || !!rubedo?.st.standing);
  }
  // the hand keeps most of its brightness where the picture is graded down (pick.js, st.comp)
  if (hand) hand.st.comp = Math.min(2.2, Math.pow(1 / Math.max(0.3, (albedo?.st.exposure ?? 1) * (LITE ? 0.85 : 1)), 0.75)) * (player.pos.z < Z_END - 0.5 ? 1.25 : 1);
  hand?.update(dt, t, candidate && !hand.busy ? candidate.mesh.position : null, vessel.light);
  // the first time a letter is within reach: how to pick it up, said for the screen you play on
  if (albedo && state.started && !words.open && albedo.letterNear(camera) < 4.2) words.tip(TIPS.letter[touch.on ? 'touch' : 'desk'], { id: 'letter' });
  if (state.started && !save.hasProgress && !rubedo?.home() && player.pos.z < MASK_WALL.z0 + 3.5 && player.pos.z > MASK_WALL.z1 - 6) TIPS.wall.forEach((text, i) => words.tip(text, { id: 'wall' + i })); // at the wall of masks only, not below the house
  words.update(t);
  words.line(lineNow());
  showWay(dt, t);

  /* the sack breathes; nearer, you hear it; right beside it, it holds its breath */
  const dSack = Math.hypot(player.pos.x - sack.bag.position.x, player.pos.z - sack.bag.position.z);
  // the child drags it while it can (child.js); after that it only breathes
  if (child) child.update(dt * slow, t, player.pos);
  else sack.update(t, 0, 0);
  if (child && child.st.phase !== 'wait' && child.st.phase !== 'drag') sack.update(t, smoothstep(2.4, 1.3, dSack), 0);
  // after the third shadow the sack's tie slips and something warm shows at its neck
  state.loose = (state.loose ?? 0) + ((state.doorAt != null ? 1 : 0) - (state.loose ?? 0)) * (1 - Math.exp(-dt * 0.5));
  sack.loosen(Math.max(state.loose, rubedo?.st.openK ?? 0), t);
  const breathLoud = Math.max(0, sack.u.breath.value) * smoothstep(11, 2.5, dSack) * (1 - smoothstep(2.4, 1.3, dSack));

  /* the vessel: what is in the glass answers what you do */
  const since = state.facedAt != null ? t - state.facedAt : 99;
  const n = state.faced;
  const V = vessel.state;
  const ease = (cur, target, rate) => cur + (target - cur) * (1 - Math.exp(-dt * rate));
  // its light is your charge; it shrinks while a shadow is near, and burns a little higher for each one faced
  const G = rubedo?.st.glass; // what the hold at the furnace shows in the glass
  V.heat = (1 + (G?.heat ?? 0)) * state.charge * (1 - 0.35 * sh.dread) * (1 + 0.12 * Math.min(n, 4)) * (1 + 0.05 * Math.min(ROUND - 1, 4)); // a little clearer with each distillation
  // hurrying makes it boil; going through a shadow sets it seething, then it settles
  V.boil = ease(V.boil, Math.min(1, (G?.boil ?? 0) + (hurry ? 1 : player.speed > 0.2 ? 0.1 : 0.02) + Math.exp(-since / 3.5)), 1.6);
  // dread fills the bulb with black vapour; so does a shadow loose in the house
  V.fume = ease(V.fume, 1 + 0.9 * sh.dread + (facing && facing.phase !== 'after' ? 0.35 : 0) + (G?.fume ?? 0), 2);
  // by the wall of masks pale grains rise in it; one stays for each shadow faced
  const dMasks = Math.max(0, Math.max(player.pos.z - MASK_WALL.z0, MASK_WALL.z1 - player.pos.z));
  V.flecks = ease(V.flecks, Math.max(0.16, G?.flecks ?? 0, 0.6 * smoothstep(5, 0.5, dMasks), Math.min(1, 0.2 * n + 0.12 * (ROUND - 1))), 1.2); // (and a few from every round before)
  // the liquid rises and falls with the sack's breath
  V.heave = 0.07 * sack.u.breath.value * smoothstep(10, 2.5, dSack);
  // the work: black; a little less black for each one faced; after the third, the first white
  const lettersRead = albedo?.st.read.length ?? 0, goldBack = albedo?.st.gold ? 1 : 0;
  const wantStage = demo.stage ?? Math.min(1, [0, 0.1, 0.2, 0.55][Math.min(n, 3)] + 0.03 * Math.max(0, n - 3) + 0.1 * lettersRead + 0.15 * goldBack);
  // in the cave the work goes on: red, then gold (rubedo.js)
  V.stage = ease(V.stage, demo.stage ?? (rubedo?.skull.black ? 0 : rubedo?.st.entered ? Math.max(wantStage, rubedo.st.stage) : wantStage), rubedo?.skull.black ? 1.4 : 0.5);
  water.update(t, dt, player.pos.z < Z_END);
  if (player.pos.z < Z_END - 1 && player.pos.z > -1000 && !rubedo?.here(player)) waterFlames();
  vessel.update(t);
  drive(vessel.light, t);
  vessel.light.intensity *= (adapt.dim ?? 1) * (rubedo?.lightK() ?? 1) * (albedo?.st.lamp ?? 1); // held lower close to a surface (adaptExposure)
  house.update(t);
  if (decor && (decor.group.visible = player.pos.z > Z_END - 7 && player.pos.z < 100)) decor.update(t, dt, player.pos);

  /* your own unseen body, for the shadow the vessel throws behind you */
  if (body) {
    body.obj.visible = pull.light > 0.5; // (its light drawn in to the eye would be inside it)
    body.obj.position.set(player.pos.x, player.y, player.pos.z);
    body.obj.rotation.y = player.yaw + Math.PI;
    body.walk.timeScale = player.speed / 1.26;
    body.mixer.update(dt);
  }

  /* heartbeat: faster and louder as it comes */
  if (sh.dread > 0.05 && t - state.lastBeat > 1.15 - 0.55 * sh.dread) {
    state.lastBeat = t;
    sound.heart(0.05 + 0.3 * sh.dread);
  }
  sound.update(breathLoud, sh.dread);
  sound.cave(rubedo?.here(player) ? 1 : 0);
  if (state.started) music.update(rubedo?.here(player) ? 2 : albedo && (player.pos.z < Z_END - 0.4 || player.pos.z > 100) ? 1 : 0, sound.hushed ?? 0, dt);

  /* haze: the vessel and the nearest candles */
  vessel.light.getWorldPosition(tmp);
  dust.u.time.value = t;
  dust.u.eye.value.copy(camera.position);
  dust.u.lightPos.value.copy(tmp);
  dust.u.lightPow.value = vessel.light.intensity;
  dust.u.floorY.value = player.y;
  const near = house.lights
    .filter((l) => (player.pos.z < Z_END ? true : l !== house.stairLight && l !== house.spill))
    // below ground the air is closer and the candles are near the eye: less glow in it
    .map((l) => ({ light: l, weight: player.y < -1 ? 0.3 : 0.78, d: Math.abs(l.position.z - player.pos.z) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 6);
  post.setHaze([{ light: vessel.light, weight: 0.004 }, ...near]);
  refl.setGlow(near);
  post.setShaft(albedo?.st.shaft, wet.detail.value);
  post.setMoon(albedo?.st.moon, 0.016);
  post.setRays(rubedo?.st.rays?.at, rubedo?.st.rays?.k, wet.detail.value, rubedo?.st.rays?.col);
  post.haze.uniforms.time.value = t;
  post.finish.uniforms.time.value = t;
  const tone = albedo?.st.tone; // (a dream room's own colouring, dream.js: it comes and goes in the dark of the door)
  post.finish.uniforms.grade.value = 0.85 * (1 - 0.55 * (rubedo?.st.goldK ?? 0)) * (tone?.grade ?? 1);
  post.finish.uniforms.silver.value = tone?.silver ?? 0;
  post.finish.uniforms.ruby.value = rubedo?.st.ruby ?? 0;
  post.finish.uniforms.close.value = sh.dread * (1 - sh.fade);
  post.finish.uniforms.pale.value = tone ? tone.pale : ease(post.finish.uniforms.pale.value, [0, 0.25, 0.5, 1][Math.min(n, 3)] * (1 - 0.3 * goldBack) * (1 - (rubedo?.st.warm ?? 0)) * (albedo ? 1 - 0.7 * smoothstep(albedo.places.HALL_Z0 + 2, albedo.places.HALL_Z0 - 1, player.pos.z) : 1), 0.4); // (the hall's daylight is gold, and so is all below it)
  // ?norefl turns the floor's reflection off (to compare, or on a slow machine)
  if (!blind) adaptExposure(dt);
  // phones are looked at close, in the dark, on a bright screen: 15% less there (the owner found it blinding)
  const lamp = player.pos.z > Z_END && player.pos.z < 100 ? 1 - 0.26 * smoothstep(6.5, 1.5, Math.min(...CHANDELIERS.map((z) => Math.abs(z - player.pos.z)))) : 1; // (under a chandelier the eye closes a little)
  adapt.lamp = (adapt.lamp ?? lamp) + (lamp - (adapt.lamp ?? lamp)) * (1 - Math.exp(-dt * 2));
  post.finish.uniforms.exposure.value = EXPOSURE * adapt.value * adapt.lamp * (1 - 0.94 * (sh.dip || 0)) * (albedo?.st.exposure ?? 1) * (LITE ? 0.85 : 1);
  // an opened letter is held at the eye and shown as at the house's own exposure, however dark the place is graded
  if (albedo) albedo.st.paperGain = Math.min(3, EXPOSURE / Math.max(1e-3, post.finish.uniforms.exposure.value));
  refl.update(params.has('norefl') || LITE || player.y < -1.2 || player.pos.z > 100 || blind); // (nor in a dream room: the corridor's floor is not in sight there)
  waterRefl.setGlow(near);
  waterRefl.update(blind || params.has('norefl') || (LITE && !rich.on) || player.pos.z > Z_END + 1.5 || !!rubedo?.here(player));
  // the door swings open once three shadows have been faced
  if (state.doorAt != null) house.openDoor(smoothstep(0, 3.5, t - state.doorAt));
  // below the house: level II, albedo (albedo.js)
  if (albedo) {
    vessel.light.getWorldPosition(tmp);
    albedo.update(dt, t, camera, tmp, sound, player);
    rubedo?.update(dt, t, camera, player);
    // on the stair down
    if (!state.albedoDream && player.pos.z < Z_END - 1.5 && player.pos.z > Z_STAIR_END - 0.5 && !words.open) {
      state.albedoDream = true;
      words.clearTips();
      words.tip(ALBEDO.dream, { id: 'albedoDream' });
    }
    if (!state.albedo && player.pos.z < Z_STAIR_END - 0.5) {
      state.albedo = true;
      if (state.albedoSave === save && save.data.level < 2) save.set({ level: 2 });
      words.word(ALBEDO.title, ALBEDO.enter, 5.5);
    }
    if (albedo.st.gold && !state.goldSaid) {
      state.goldSaid = true;
      state.albedoSave.set({ gold: true });
      // what the gold was: the anima or the animus, named once it is back (then the line about the statue)
      const it = albedo.gallery.items[0], P = ALBEDO.projection[it.who];
      words.tip(ALBEDO.goldBack, { id: 'goldBack' });
      // once the flask is back in its corner; then the one across the hall
      vessel.react({ bloom: 0.4, onDone: () => words.tell(P ?? [], { anchor: () => it.head.getWorldPosition(tmp2), onDone: () => words.tip(ALBEDO.otherWaits, { id: 'otherWaits' }) }) });
    }
    // the end of the round: the corridor again, after Rubedo
    if (rubedo && rubedo.st.phase === 'done' && !state.rubedoDone && !words.open && !vessel.rx.on) {
      state.rubedoDone = true;
      later(2.5, () => {
        state.ended = true;
        endCard();
        document.exitPointerLock?.();
      });
    }
    if (!rubedo && albedo.st.done && !state.albedoDone && !words.open && !vessel.rx.on) {
      state.albedoDone = true;
      later(4, () => {
        state.ended = true;
        endCard();
        document.exitPointerLock?.();
      });
    }
  } else if (!state.ended && !state.albedo && player.pos.z < Z_STAIR_END - 3.5) {
    // level II is not open yet: wading out across the black water shows its threshold card
    state.albedo = true;
    state.ended = true;
    $('end2').classList.remove('hidden');
    document.exitPointerLock?.();
  }
  straighten();
  {
    // where the Shadow stands in the picture (fx.js smears it and lets the lit air go round it)
    const H = post.haze.uniforms, o = shadow?.obj;
    H.shSelf.value.x = o?.visible ? 1 - smoothstep(0.1, 0.8, sh.fade) : 0;
    if (o?.visible) {
      tmp.copy(o.position).setY(o.position.y - 0.02);
      tmp2.copy(o.position).setY(o.position.y + 1.86 * sh.scale);
      H.shSelf.value.y = Math.hypot(o.position.x - camera.position.x, o.position.z - camera.position.z);
      const d = Math.max(0.35, H.shSelf.value.y), a = tmp.project(camera), b = tmp2.project(camera), f = 1 / (2 * d * Math.tan((camera.fov * Math.PI) / 360));
      const y0 = Math.max(-1, a.y / 2 + 0.5), tall = Math.min(3, 1.88 * sh.scale * f);
      H.shBox.value.set(b.x / 2 + 0.5, Number.isFinite(y0) ? Math.min(y0, b.y / 2 + 0.5 - 0.05) : 0, Math.max(b.y / 2 + 0.5, y0 + 0.05, y0 + tall * 0.5), Math.min(1.5, (0.42 * sh.scale * f) / camera.aspect));
      if (fwd.x * toSh.x + fwd.z * toSh.z < 0.05) H.shSelf.value.x = 0; // behind you
    }
  }
  const px = renderer.getPixelRatio();
  vessel.see(post.haze.behind.texture, innerWidth * px, innerHeight * px);
  {
    // the flask keeps its colours through the sepia of the picture (fx.js, gem)
    const g = post.finish.uniforms.gem.value, p = vessel.group.getWorldPosition(tmp2), d = p.distanceTo(camera.position), s = vessel.group.scale.x;
    p.project(camera);
    g.set(p.x / 2 + 0.5, p.y / 2 + 0.5 + 0.02, (vessel.R * s * 2.3) / (2 * d * Math.tan((camera.fov * Math.PI) / 360)), (1 - vessel.large) * (p.z < 1 ? 1 : 0));
  }
  if (blind) scene.updateMatrixWorld(); // testing: the game moves on, nothing is drawn
  else if (!state.preparing) post.composer.render(dt);
};
/**
 * Level III's surfaces are made ready for the graphics card while the player is still far from it: without this each
 * new place stops the picture for a moment when it is first seen (about 60 programs and the big pictures). The compile
 * runs in the driver's own threads where it can; the pictures go up one at a time.
 */
const warmUp = async (level) => {
  await level.loaded;
  await new Promise((ok) => setTimeout(ok, 2500));
  const rt = renderer.getRenderTarget();
  renderer.setRenderTarget(post.composer.readBuffer); // (the programs depend on what is drawn into)
  renderer.compile(scene, camera);
  renderer.setRenderTarget(rt);
  const pics = new Set(), meshes = [];
  level.group.traverse((o) => {
    if (o.isMesh || o.isPoints || o.isSprite) meshes.push(o);
    for (const t of o.userData.pics ?? []) pics.add(t);
    for (const m of o.material ? [o.material].flat() : [])
      for (const t of [...Object.values(m), ...Object.values(m.uniforms ?? {}).map((u) => u.value)]) if (t?.isTexture && t.image && !t.isRenderTargetTexture) pics.add(t);
  });
  for (const t of pics) {
    await new Promise((ok) => setTimeout(ok, 120));
    renderer.initTexture(t);
  }
  // and each thing is drawn once by itself, unseen, under the real lights (the card only finishes a program when it is
  // drawn with): a layer of its own, into a few pixels
  const LAYER = 11, eye = camera.clone(false), dot = post.composer.readBuffer.clone();
  dot.setSize(8, 8);
  eye.layers.set(LAYER);
  for (const o of meshes) {
    await new Promise((ok) => setTimeout(ok, 50));
    const back = [];
    const set = (x, k, v) => (back.push([x, k, x[k]]), (x[k] = v));
    for (let p = o; p; p = p.parent) if (!p.visible) set(p, 'visible', true);
    set(o, 'frustumCulled', false);
    set(renderer.shadowMap, 'autoUpdate', false);
    set(scene, 'background', null);
    o.layers.enable(LAYER);
    scene.traverse((l) => l.isLight && l.layers.enable(LAYER));
    const was = renderer.getRenderTarget();
    renderer.setRenderTarget(dot);
    renderer.render(scene, eye);
    renderer.setRenderTarget(was);
    o.layers.disable(LAYER);
    for (const [x, k, v] of back.reverse()) x[k] = v;
  }
  dot.dispose();
};
/*
 * The game watches its own frames and sets the sharpness (PR, above). Every 2.5 s of play: if half the frames took
 * longer than 22 ms, a step down (and no step up for 30 s); if four in five came within 18 ms three times running,
 * a step up. Nothing is judged in the first seconds, while a page is open, or right after a change.
 */
const quality = { dts: [], since: 0, good: 0, upAfter: 0, last: performance.now(), log: [] };
/*
 * A phone that holds its sharpest for three stretches has shown it can take the rest of the look, in every level:
 * the chandeliers (I), the water's real mirror in place of its painted flames (II, at a third of the screen's
 * pixels), and the cave's full rock, gravel and smoke (III). Once; the watch goes on after it and can still step down.
 */
const rich = { on: !LITE };
const goRich = () => {
  if (rich.on) return;
  rich.on = true;
  waterRefl.setScale(0.35);
  dressing?.hangChandeliers();
  rubedo?.cave?.rich();
  post.haze.uniforms.aoK.value = 0.9;
  quality.log.push(['rich', PR.now]);
};
const setPR = (pr) => {
  PR.now = Math.round(pr * 100) / 100;
  renderer.setPixelRatio(PR.now);
  relayout();
};
const watchFrames = (quality.watch = (now) => {
  const q = quality, dt = now - q.last;
  q.last = now;
  if (PR_FIXED || !state.started || state.paused || state.preparing || document.hidden || now - (state.startedAt ?? now) < 5000 || dt > 250) return void ((q.dts.length = 0), (q.since = now));
  q.dts.push(dt);
  if (now - q.since < 2500) return;
  const d = q.dts.sort((a, b) => a - b), p50 = d[d.length >> 1], p80 = d[Math.floor(d.length * 0.8)];
  q.dts.length = 0;
  q.since = now;
  if (p50 > 22 && PR.now > PR.min) {
    setPR(Math.max(PR.min, PR.now - 0.25));
    q.good = 0;
    q.upAfter = now + 30000;
    q.log.push(['down', PR.now, Math.round(p50)]);
  } else if (p80 < 18 && PR.now < PR.max && now > q.upAfter) {
    if (++q.good >= 3) {
      setPR(Math.min(PR.max, PR.now + 0.25));
      q.good = 0;
      q.log.push(['up', PR.now, Math.round(p80)]);
    }
  } else if (p80 < 18 && PR.now >= PR.max && !rich.on) {
    // a phone at its sharpest and still keeping up: the rest of the look (goRich, above)
    if (++q.good >= 3) {
      q.good = 0;
      goRich();
    }
  } else q.good = 0;
});

const still = { until: 0, at: 0, wake: () => (still.until = performance.now() + 400) };
for (const e of ['resize', 'focus', 'pageshow']) addEventListener(e, still.wake);
document.addEventListener('visibilitychange', still.wake);
for (const e of ['input', 'change', 'click']) $('pause').addEventListener(e, still.wake);
const frame = () => {
  const nowMs = performance.now();
  watchFrames(nowMs);
  pad.read(Math.min(0.05, (nowMs - (pad.at ?? nowMs)) / 1000), look);
  pad.at = nowMs;
  // paused: the picture stays, nothing moves (dt 0: no walking, no clock, no timers). It is drawn for a moment more and
  // then left alone, so a phone put down stays cool; and once a second, should the browser have dropped it
  if (!state.paused) tick();
  else if (nowMs < still.until || nowMs - still.at > 1000) (tick(0), (still.at = nowMs));
  requestAnimationFrame(frame);
};

/* testing hooks: ?debug skips the title and the mouse lock; __g.tp(x, z, yaw, pitch) jumps */
/** Puts you somewhere at once (albedo's dream rooms and back; the tests). */
function teleport(x, z, yaw = player.yaw, pitch = player.pitch) {
  player.pos.set(x, 0, z);
  player.y = house.floorAt(x, z);
  player.yaw = yaw;
  player.pitch = pitch;
  player.vel.set(0, 0, 0);
  prevVel.set(0, 0, 0);
  prevYaw = yaw;
  rig.quaternion.setFromEuler(new THREE.Euler(pitch, yaw, 0, 'YXZ'));
}
window.__g = {
  free, pad, settings, spark, way,
  bakeK,
  age,
  decor,
  water,
  THREE, scene, camera, renderer, post, refl, waterRefl, house, adapt, sack, vessel, player, state, sh, layout, dust, rig, words, save, timers, act,
  get facing() { return facing; },
  get candidate() { return candidate; },
  edge, touchMove,
  puppet,
  LITE,
  quality,
  PR,
  setPR,
  rich,
  goRich,
  stand, spotFor, darkestSpot, shiningSpot,
  tp: (x, z, yaw = player.yaw, pitch = player.pitch) => teleport(x, z, yaw, pitch),
  applyLayout, demo,
  /** Runs n frames by hand (the pane throttles animation when it is hidden). */
  step: (n = 1, dt = 1 / 60) => {
    if (n === 0) return void tick(0); // draw again without moving time on
    for (let i = 0; i < n; i++) tick(dt);
  },
  /** The same without drawing (a test that only needs the game to go on). */
  run: (n = 1, dt = 1 / 60) => {
    blind = true;
    try { for (let i = 0; i < n; i++) tick(dt); } finally { blind = false; }
  },
  keys,
  /** Saves the frame as shots/<name>.png through the dev server (serve.py). */
  shot: async (name) => {
    tick(1 / 60);
    const blob = await new Promise((res) => renderer.domElement.toBlob(res, 'image/png'));
    await fetch('/shot?name=' + encodeURIComponent(name), { method: 'POST', body: blob });
    return name;
  },
  /** Brightness of the frame just drawn (sRGB luma 0..1), to compare with the references (mean 0.12, median 0.08, p90 0.25). */
  luma: () => {
    tick(1 / 60);
    const gl = renderer.getContext();
    const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
    const px = new Uint8Array(w * h * 4);
    gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
    const l = [];
    for (let i = 0; i < px.length; i += 4 * 37) l.push((0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2]) / 255);
    l.sort((a, b) => a - b);
    const q = (f) => +l[Math.floor(f * (l.length - 1))].toFixed(3);
    return { mean: +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(3), median: q(0.5), p90: q(0.9), p99: q(0.99) };
  },
};
requestAnimationFrame(frame);
