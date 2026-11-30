import * as THREE from 'three';
import './atmosphere.js'; // patches fog before any material compiles
import { buildWorld, heightAt, START } from './world.js';
import { createSleepers } from './sleepers.js';
import { loadPeople, fetchPeople } from './people.js';
import { buildLantern } from './lantern.js';
import { glowTexture, drawScale } from './textures.js';
import { makePost, Sound } from './fx.js';
import { NOTES } from './lotus-interior.js';
import { buildFinale } from './finale.js';
import { loadArm, fetchArm } from './arm.js';

/*
 * The Fourth Way, prototype: the plain of sleepers.
 * Walk, keep your presence, read the stones, and wake the companion with your light.
 * There is no failure: losing presence only costs time and distance.
 */

const DEBUG = new URLSearchParams(location.search).has('debug');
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
const armFiles = fetchArm();
// (how long each part of the loading took: performance.getEntriesByType('mark') in the console)
const mark = (name) => performance.mark('fw:' + name);
mark('code loaded');

/* ── renderer ── */
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
/*
 * Phones draw 1.5 pixels to each point of the screen. (They drew 1 until 2026-11-30, and the look was
 * made there: drawScale and the glow's glowRatio keep it.) adapt() below steps down when frames are
 * slow. To compare on a phone: ?sharp=1 draws as before, ?sharp=2 finer still, and any ?sharp shows a
 * small readout of what is being held.
 */
const ASKED = new URLSearchParams(location.search).get('sharp');
const SHARP = TOUCH ? Math.min(devicePixelRatio, 2, Math.max(1, +ASKED || 1.5)) : 0; // 0: a computer
renderer.setPixelRatio(SHARP || Math.min(devicePixelRatio, 1.5));
// (on a phone, drawn pixels for each pixel of a one-to-a-point picture)
const rescale = () => (drawScale.value = SHARP ? Math.floor(innerWidth * renderer.getPixelRatio()) / innerWidth : 1);
rescale();
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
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
  world.restore();
  people?.restore();
  shadowTick = 0;
  // every shader went with the old graphics: all are built again now, as at load, instead of one by
  // one as things come into view (each of those is a stutter)
  for (const p of PLACES) prepare(p);
};
renderer.domElement.addEventListener('webglcontextrestored', () => {
  if (built) redraw();
  else redrawDue = true;
});

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 4000);
camera.layers.enable(1); // the threads: drawn for the eye, not in the water's mirror
scene.add(camera);

await document.fonts.load('500 64px "Cormorant Garamond"').catch(() => {});

const glowTex = glowTexture();
const world = buildWorld(scene, renderer);
mark('world built');
// (the crowd, the ending and the scanned people belong to the plain: see world.outdoor)
const sleepers = createSleepers(world.outdoor, glowTex);
const finale = buildFinale({ scene: world.outdoor, glowTex, sleepers });
const people = await loadPeople(world.outdoor, glowTex, renderer, sleepers, peopleFiles).catch((e) => {
  console.warn('scanned people unavailable, using simple figures', e);
  return null;
});
mark('people ready');
const lantern = buildLantern(glowTex);
camera.add(lantern.group);
// the arm modelled in Blender; if it can't be loaded, the hand built from the scan in code stands in
// (its skin is Nathan's: the same maps the scanned people wear, not a second copy of them)
const armModel = await loadArm(armFiles, people?.maps.nathan).catch((e) => {
  console.warn('modelled arm unavailable, using the scan-built hand', e);
  return null;
});
const hand = armModel ? null : people?.buildHand();
// stones at the thresholds of the three places: what each one teaches
{
  const F = world.forest;
  const fe = F.entrance.clone().addScaledVector(F.across, -6).addScaledVector(F.out, -2);
  world.addStele(fe.x, fe.z, Math.atan2(F.out.x, F.out.z), ['The moving centre learns by imitation', 'and works faster than thought.', 'Let the body keep the time.'], { symbol: 'moving' });
  const S = world.spire;
  const se = S.doorPos.clone().addScaledVector(S.facing, 26).addScaledVector(new THREE.Vector3(S.facing.z, 0, -S.facing.x), 5);
  world.addStele(se.x, se.z, Math.atan2(S.facing.x, S.facing.z), ['Essence: what you were born with.', 'Personality: what you were given.', 'Real I can grow only from essence.'], { symbol: 'essence' });
  world.addStele(-9, -90, 0, ['The heart, the breath, the day, a life:', 'everything that lives has its rhythm.', 'The lotus keeps time for all of them.'], { symbol: 'rhythm' });
  world.addStele(9, -91, 0, ['Nothing goes straight.', 'Where the line bends,', 'only a shock keeps it true.'], { symbol: 'octave' });
  // where the ways to the three places part: what the Fourth Way is (after Ouspensky, In Search of the
  // Miraculous, ch. 2: the fakir's way of the body, the monk's of feeling, the yogi's of the mind;
  // the fourth works on all three at once, and asks no withdrawal from life)
  world.addStele(-8, -44, Math.atan2(8, 78), ['Three ways: of body, heart, mind.', 'The fourth works on all three', 'at once, in the midst of life.'], { symbol: 'ways' });
}
// the Lantern-Bearer herself, for the end of the tower's trial (Sophia, grey-haired)
if (people) {
  const actor = people.makeActor(2);
  scene.add(actor.obj); // she stands in the thread scene, not on the plain
  world.cutscene.setActor(actor);
}
if (armModel) lantern.attachArm(armModel);
if (hand) lantern.attachHand(hand);
mark('arm ready');
const post = makePost(renderer, scene, camera, SHARP ? 1 : Infinity);
// on a phone the depth of field costs more than it gives
if (TOUCH) post.dof.enabled = false;
const sound = new Sound();

/* ── sparks for the waking ── */
const SPARKS = 140;
const sparkPos = new Float32Array(SPARKS * 3);
const sparkVel = [];
const sparks = new THREE.Points(
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sparkPos, 3)),
  new THREE.PointsMaterial({ map: glowTex, color: new THREE.Color(3, 1.9, 0.8), size: 0.16, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }),
);
sparks.frustumCulled = false;
scene.add(sparks);
let sparkAge = -1;
const guide = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(2.4, 1.6, 0.6), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }));
guide.renderOrder = 10;
scene.add(guide);

/* ── state ── */
const player = { pos: START.clone(), vel: new THREE.Vector3(), yaw: 0, pitch: -0.04, stride: 0, lastStep: 0 };
const state = { pressAt: -99, lotusDone: false, gems: 0, cut: false, towerDone: false, aimed: null, doorsOpen: false, doorsAt: 0, passed: [false, false, false, false], prevAlong: null, hollow: 0, forestDone: false, free: false, goalText: '', goalUntil: 0, started: false, presence: 1, sleep: 0, asleepFor: 0, raise: 0, raiseVel: 0, breathing: 0, ended: false, t: 0, lastBeat: 0 };
const keys = {};
let mouseDown = false;
/* Things that happen a little later run on the game's own clock, not the wall clock,
   so they stay in order when the tab is hidden, the frame rate drops, or a test steps the game. */
const pending = [];
const later = (sec, fn) => pending.push({ at: state.t + sec, fn });
/* Things that wait for the picture to catch up: they run once n more frames have gone by. A place just
   arrived at may have shaders to build on its first frame, and that frame can take a second or more
   on a phone; the dark is lifted only after it, not over a picture of the place just left. */
const waiting = [];
const afterFrames = (n, fn) => waiting.push({ n, fn });

const begin = () => {
  if (state.started) return;
  state.started = true;
  $('start').classList.add('hidden');
  sound.start();
  setTimeout(() => ($('hints').style.opacity = '0'), 45000);
};

const lock = () => {
  try {
    renderer.domElement.requestPointerLock?.()?.catch?.(() => {});
  } catch {}
};
// (not before the first picture is up: until then the mark is still turning)
let ready = DEBUG;
$('start').addEventListener('click', () => {
  if (!ready) return;
  lock();
  begin();
});
renderer.domElement.addEventListener('click', () => {
  if (state.started && document.pointerLockElement !== renderer.domElement) lock();
});
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
});
addEventListener('keyup', (e) => (keys[e.code] = false));
/* The help screen doubles as the pause menu (H or Esc): continue, or restart from the beginning. */
let unlockingOnPurpose = false;
const toggleHelp = (show = $('help').classList.contains('hidden')) => {
  $('help').classList.toggle('hidden', !show);
  $('restart').classList.remove('confirm');
  $('restart').textContent = 'Restart';
  // the pause screen also says what to do now
  $('helpNow').textContent = show && state.goalText ? 'Now: ' + state.goalText : '';
  if (show) {
    unlockingOnPurpose = true;
    document.exitPointerLock?.();
  } else lock();
};
addEventListener('keydown', (e) => {
  if (!state.started || state.ended) return;
  if (e.code === 'KeyH') toggleHelp();
  if (e.code === 'Escape') toggleHelp($('help').classList.contains('hidden'));
});
// the browser takes Esc to release the mouse, so losing the lock in play opens the menu too
document.addEventListener('pointerlockchange', () => {
  const locked = document.pointerLockElement === renderer.domElement;
  if (!locked && !unlockingOnPurpose && state.started && !state.ended && $('help').classList.contains('hidden')) toggleHelp(true);
  if (!locked) unlockingOnPurpose = false;
});
$('help').addEventListener('click', () => toggleHelp(false));
$('resume').addEventListener('click', (e) => {
  e.stopPropagation();
  toggleHelp(false);
});
$('restart').addEventListener('click', (e) => {
  e.stopPropagation();
  const b = $('restart');
  // ask once more: a restart loses everything gathered so far
  if (!b.classList.contains('confirm')) {
    b.classList.add('confirm');
    b.textContent = 'Click again to restart';
    return;
  }
  location.href = location.pathname; // from the very beginning (and without any test jumps)
});
$('again').addEventListener('click', () => {
  // the end card is only a pause: the plain stays open to explore, with the companion awake
  $('end').classList.add('hidden');
  state.ended = false;
  state.free = true;
  if (world.cutscene.active) {
    world.cutscene.stop();
    state.cut = false;
    lantern.group.visible = true;
  }
  lock();
});
addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  mouseDown = true;
  state.pressAt = state.t; // when the lantern was raised: the lotus judges your timing by it
});
addEventListener('mouseup', (e) => e.button === 0 && (mouseDown = false));
/* Looking: mouse (pointer-locked or not), two-finger trackpad swipe, or the arrow keys.
   Some browsers and embedded panes refuse pointer lock, so none of these depend on it. */
const look = (dx, dy) => {
  if (!state.started || state.sleep > 0.5 || !$('help').classList.contains('hidden')) return;
  player.yaw -= dx;
  player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - dy));
};
// where the cursor is, for turning at the screen's edges when the pointer isn't locked
const cursor = { x: 0.5, inside: false };
addEventListener('mouseleave', () => (cursor.inside = false));
document.addEventListener('mouseleave', () => (cursor.inside = false));
addEventListener('mousemove', (e) => {
  cursor.x = e.clientX / innerWidth;
  cursor.inside = true;
  const locked = document.pointerLockElement === renderer.domElement;
  // without the lock the cursor moves too, so turn a little faster to reach around
  look(e.movementX * (locked ? 0.0022 : 0.004), e.movementY * (locked ? 0.0022 : 0.004));
});
addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const k = e.deltaMode === 1 ? 16 : 1; // lines → pixels
    look(e.deltaX * k * 0.0035, e.deltaY * k * 0.0035);
  },
  { passive: false },
);
/* ── touch: a thumbstick wherever the left thumb lands, drag on the right to look, hold buttons ── */
const touchMove = { x: 0, y: 0, mag: 0 };
if (TOUCH) {
  const stick = $('stick'), nub = $('nub');
  const R = 50; // px of thumb travel for full speed
  let stickId = null, lookId = null, sx = 0, sy = 0, lx = 0, ly = 0;
  const inPlay = () => state.started && !state.ended && $('help').classList.contains('hidden');
  addEventListener(
    'touchstart',
    (e) => {
      if (!inPlay() || e.target.closest?.('.tbtn')) return;
      for (const t of e.changedTouches) {
        if (t.clientX < innerWidth * 0.45 && stickId === null) {
          stickId = t.identifier;
          sx = t.clientX;
          sy = t.clientY;
          stick.style.left = sx + 'px';
          stick.style.top = sy + 'px';
          nub.style.transform = '';
          stick.classList.add('on');
        } else if (lookId === null) {
          lookId = t.identifier;
          lx = t.clientX;
          ly = t.clientY;
        }
      }
      e.preventDefault();
    },
    { passive: false },
  );
  addEventListener(
    'touchmove',
    (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === stickId) {
          let dx = t.clientX - sx, dy = t.clientY - sy;
          const l = Math.hypot(dx, dy);
          if (l > R) (dx *= R / l), (dy *= R / l);
          nub.style.transform = `translate(${dx}px, ${dy}px)`;
          touchMove.x = dx / R;
          touchMove.y = dy / R;
          touchMove.mag = Math.min(1, l / R);
        } else if (t.identifier === lookId) {
          look((t.clientX - lx) * 0.006, (t.clientY - ly) * 0.006);
          lx = t.clientX;
          ly = t.clientY;
        }
      }
      if (inPlay()) e.preventDefault();
    },
    { passive: false },
  );
  const end = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === stickId) {
        stickId = null;
        touchMove.x = touchMove.y = touchMove.mag = 0;
        stick.classList.remove('on');
        // back to its resting place
        stick.style.left = stick.style.top = '';
        nub.style.transform = '';
      }
      if (t.identifier === lookId) lookId = null;
    }
  };
  addEventListener('touchend', end);
  addEventListener('touchcancel', end);
  // hold buttons: Light raises the lantern (as the mouse button does), Remember is Space
  const hold = (id, on, off) => {
    const b = $(id);
    b.addEventListener('touchstart', (e) => {
      e.preventDefault();
      e.stopPropagation();
      b.classList.add('held');
      on();
    }, { passive: false });
    const up = (e) => {
      e.preventDefault();
      b.classList.remove('held');
      off();
    };
    b.addEventListener('touchend', up);
    b.addEventListener('touchcancel', up);
  };
  hold('tLight', () => {
    mouseDown = true;
    state.pressAt = state.t; // the lotus judges your timing by this
  }, () => (mouseDown = false));
  hold('tBreath', () => (keys.Space = true), () => (keys.Space = false));
  $('tPause').addEventListener('touchstart', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (state.started && !state.ended) toggleHelp(true);
  }, { passive: false });
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  rescale();
  post.resize();
});

/* ── physics: heightfield ground, circle colliders, soft pushes from sleepers ── */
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
const nearestUnread = () => {
  let best = null;
  for (const s of world.steles) {
    if (!s.required || s.read) continue;
    const d = Math.hypot(player.pos.x - s.pos.x, player.pos.z - s.pos.z);
    if (!best || d < best.d) best = { s, d };
  }
  return best;
};
const gemSVG = (got) =>
  `<svg viewBox="-9 -12 18 24"><path d="M0 -11 L8 -3 L0 11 L-8 -3 Z M-8 -3 L8 -3 M0 -11 L-3 -3 L0 11 L3 -3 Z" fill="${got ? 'rgba(220,235,255,0.9)' : 'none'}" stroke="${got ? '#ffffff' : 'rgba(242,230,204,0.45)'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const drawGems = (pop) => {
  const n = gemsNeeded();
  $('gems').innerHTML = Array.from({ length: n }, (_, i) => gemSVG(i < state.gems)).join('');
  if (pop && state.gems > 0) $('gems').children[state.gems - 1]?.classList.add('got');
};
drawGems(false);

/* ── moving between places: fade to black, move, fade back ── */
const travel = (to, yaw) => {
  state.fading = true;
  $('fade').style.opacity = '1';
  sound.bell(146.8, 0.08, 5);
  later(0.75, () => {
    player.pos.set(to.x, 0, to.z);
    player.vel.set(0, 0, 0);
    player.yaw = yaw;
    player.pitch = 0.02;
    state.prevAlong = null;
    shadowTick = 0;
    afterFrames(2, () => {
      $('fade').style.opacity = '0';
      later(0.9, () => (state.fading = false));
    });
  });
};

/* ── the forest chapter: the breathing roots across the path, and the hollow ── */
const _rel = new THREE.Vector3();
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
      if (G.up < 0.35 || Math.abs(along - G.along) > 2.5) continue;
      // a raised wall of roots: you stay on the side you came from
      const fromPlain = prev >= G.along;
      if (fromPlain && along < G.along + 0.9) along = G.along + 0.9;
      else if (!fromPlain && along > G.along - 0.9) along = G.along - 0.9;
    }
  }
  if (along !== a0) {
    player.pos.copy(F.pos).addScaledVector(F.out, along).addScaledVector(F.across, acr);
    player.vel.multiplyScalar(0.2);
  }
  // crossing a sunk root toward the tree, in order, counts
  if (state.doorsOpen && Math.abs(acr) < F.gateHalfWidth) {
    F.gates.forEach((G, k) => {
      if (prev > G.along && along <= G.along && !state.passed[k] && (k === 0 || state.passed[k - 1])) {
        state.passed[k] = true;
        sound.bell(220 * Math.pow(1.25, k), 0.08, 5);
      }
    });
  }
  state.prevAlong = along;
};
const seedFly = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(0.5, 2.2, 1.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
seedFly.renderOrder = 11;
scene.add(seedFly);
let seedFlyAge = -1;
const seedFrom = new THREE.Vector3();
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
  // ease, faster toward near things, like an eye
  focusDist += (target - focusDist) * (1 - Math.exp(-dt * (target < focusDist ? 6 : 3)));
  post.dof.uniforms.focus.value = focusDist;
};

/* ── loop ── */
const presenceArc = $('presence');
const core = $('core');
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const wish = new THREE.Vector3();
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
  if (active && !controlled && !state.cut && !state.walk) {
    if (keys.KeyW) wish.add(forward);
    if (keys.KeyS) wish.sub(forward);
    if (keys.KeyD) wish.add(right);
    if (keys.KeyA) wish.sub(right);
    if (touchMove.mag > 0.12) {
      wish.addScaledVector(forward, -touchMove.y);
      wish.addScaledVector(right, touchMove.x);
    }
    // arrow keys (and Q / E) turn and tilt the view
    const turn = (keys.ArrowLeft || keys.KeyQ ? 1 : 0) - (keys.ArrowRight || keys.KeyE ? 1 : 0);
    const tilt = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0);
    if (turn || tilt) look(-turn * 1.8 * dt, -tilt * 1.2 * dt);
    // without the pointer lock the cursor stops at the screen's edge: resting it near an edge keeps turning
    if (document.pointerLockElement !== renderer.domElement && cursor.inside) {
      const edge = cursor.x > 0.93 ? (cursor.x - 0.93) / 0.07 : cursor.x < 0.07 ? -(0.07 - cursor.x) / 0.07 : 0;
      if (edge) look(edge * 2.2 * dt, 0);
    }
  }
  if (finale.locked) wish.set(0, 0, 0); // the spiral and the star: watch (you can still look round)
  if (finale.tiltUp) player.pitch += (0.5 - player.pitch) * Math.min(1, dt * 0.7);
  // as the lights leave the lantern the view is turned, gently, to where they go: the lotus (north)
  if (finale.turn) player.yaw += Math.atan2(Math.sin(-player.yaw), Math.cos(-player.yaw)) * Math.min(1, dt * 1.4);
  if (controlled) {
    // an "I" has taken over: it walks you on in a slow curve, like the sleepers
    player.yaw += dt * 0.22;
    wish.copy(forward);
    player.pitch += (-0.32 - player.pitch) * dt * 1.5;
  }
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
  if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(state.walk ? 1.1 : controlled ? 1.2 : hurry ? 3.3 : 2.0);
  // the thumbstick walks slower when only pushed a little
  if (touchMove.mag > 0.12 && !controlled && !state.walk) wish.multiplyScalar(Math.max(0.35, touchMove.mag));
  player.vel.lerp(wish, 1 - Math.exp(-dt * 5));
  player.pos.addScaledVector(player.vel, dt);
  collide(player.pos);
  forestPath(dt);
  const speed = player.vel.length();
  const moving = Math.min(1, speed / 2);

  /* presence: drains with movement, refills when you stop and remember yourself */
  const breathing = active && !controlled && keys.Space && speed < 0.6;
  state.breathing += ((breathing ? 1 : 0) - state.breathing) * (1 - Math.exp(-dt * 3));
  if (finale.phase >= 2) state.presence = 1; // in the finale nothing drains
  if (active && !controlled) {
    // gentle: about a minute of walking before the ring empties
    const drain = 0.003 + moving * 0.014 * (hurry ? 1.7 : 1);
    state.presence += breathing ? 0.3 * dt : -drain * dt;
    state.presence = Math.max(0, Math.min(1, state.presence));
    if (state.presence <= 0) state.asleepFor = 5;
  }
  if (state.asleepFor > 0) {
    state.asleepFor -= dt;
    if (state.asleepFor <= 0) state.presence = 0.3;
  }
  const targetSleep = state.asleepFor > 0 ? 1 : 0;
  state.sleep += (targetSleep - state.sleep) * (1 - Math.exp(-dt * 2.2));

  /* the lantern */
  const wantRaise = active && mouseDown && !controlled;
  // lifting is a movement of the arm, not a switch: it gathers speed, then settles (a critically damped spring)
  for (let n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n, i = 0; i < n; i++) {
    state.raiseVel += (((wantRaise ? 1 : 0) - state.raise) * 121 - 22 * state.raiseVel) * h;
    state.raise = Math.min(1, Math.max(0, state.raise + state.raiseVel * h));
  }

  /* camera */
  const inside = world.interior.contains(player.pos);
  const inLotus = world.lotusIn.contains(player.pos);
  // on the plain you walk on the still water's surface, like the sleepers
  // (and in the forest, on its banks)
  const ground = inLotus ? 0 : inside ? world.interior.groundAt(player.pos) : Math.max(heightAt(player.pos.x, player.pos.z), world.forest.groundAt(player.pos.x, player.pos.z), 0);
  player.stride += speed * dt * 1.9;
  const bob = Math.sin(player.stride * 2) * 0.025 * moving;
  camera.position.set(player.pos.x, ground + 1.66 + bob + Math.sin(t * 1.3) * 0.006, player.pos.z);
  camera.rotation.set(player.pitch, player.yaw, Math.sin(player.stride) * 0.004 * moving, 'YXZ');

  /* the tower's trial: find the masks that speak, face them, look into the mirror */
  if (inside && active && !state.cut) {
    state.aimed = null;
    for (const ev of world.interior.updateTrial(t, dt, { camera, raise: state.raise })) {
      if (ev.type === 'aim') state.aimed = ev.mask;
      if (ev.type === 'faced') {
        sound.bell(392 * Math.pow(1.122, world.interior.trial.count), 0.1, 6);
        state.goalUntil = t + 5;
      }
      if (ev.type === 'allFaced') {
        sound.bell(196, 0.16, 9);
        setTimeout(() => sound.bell(293.7, 0.12, 9), 500);
      }
      if (ev.type === 'walkThrough') {
        // you are walked, slowly, into the last mask of light
        state.walk = { at: ev.at, flashed: false };
        world.interior.passing = true;
        sound.bell(261.6, 0.12, 9);
      }
    }
  }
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
        sound.bell(523.3, 0.12, 10);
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
    if (ct > 6 && !state.cutChimed) {
      state.cutChimed = true;
      sound.bell(880, 0.08, 8);
      sound.bell(587.3, 0.1, 10);
    }
    if (ct > 12.5 && !state.towerDone) {
      state.towerDone = true;
      // and then toward the lotus
      sleepers.companion.goal = new THREE.Vector3(-4, 0, -138); // to the lotus's door
      $('fade').style.opacity = '1';
      later(0.9, () => {
        lantern.addSeed(new THREE.Color(0.6, 1.0, 2.4)); // the mind's seed, blue
        $('endTitle').textContent = 'THE TOWER';
        $('endSmall').textContent = 'What you were taught is not who you are';
        $('endPrompt').textContent = 'Next: the lotus';
        $('again').textContent = 'Continue';
        state.ended = true;
        document.exitPointerLock?.();
        $('end').classList.remove('hidden');
        $('fade').style.opacity = '0';
      });
    }
  }

  /* the lotus's trial: keep the heart's time, light the octave, give the shocks */
  if (inLotus && active && !state.cut) {
    const L = world.lotusIn;
    for (const ev of L.updateTrial(t, dt, { pos: player.pos, pressAt: state.pressAt, breathing: state.breathing, still: speed < 0.6 })) {
      if (ev.type === 'beat') sound.thump(0.22 * (0.4 + 0.6 * L.trial.help));
      if (ev.type === 'kept') sound.bell(1046.5, 0.035, 1.2);
      if (ev.type === 'missed') sound.bell(207.7, 0.03, 1.5);
      if (ev.type === 'lit') {
        sound.bell(NOTES[ev.i][1], 0.16, 7);
        state.goalUntil = t + 5;
      }
      // the drift is not announced: no sound, no words (that is the point)
      if (ev.type === 'hollow') sound.bell(98, 0.06, 0.5); // a dull thud: more of the same does nothing
      if (ev.type === 'silence') {
        sound.bell(155.6, 0.1, 6);
        state.goalUntil = t + 30;
      }
      if (ev.type === 'own') sound.thump(ev.ok ? 0.32 : 0.2); // your raise sounds as the heart
      if (ev.type === 'pulse') sound.thump(0.05); // the faint pulse that returns to help
      if (ev.type === 'remembered') sound.bell(1568, 0.03, 1.5);
      if (ev.type === 'shock') {
        sound.bell(261.6, 0.12, 8);
        setTimeout(() => sound.bell(392, 0.1, 8), 120);
        state.goalUntil = t + 5;
      }
      if (ev.type === 'complete') {
        // the octave closes on the high do; the heart opens and gives its seed
        sound.bell(NOTES[7][1], 0.18, 10);
        setTimeout(() => sound.bell(NOTES[4][1], 0.1, 10), 200);
        setTimeout(() => sound.bell(NOTES[2][1], 0.1, 10), 400);
        state.seedColor = new THREE.Color(2.4, 0.6, 0.45);
        seedFly.material.color.copy(state.seedColor);
        seedFrom.copy(L.centre).setY(L.heartY + 1);
        seedFlyAge = 0;
        later(9, () => {
          state.lotusDone = true;
          // the last level: back out onto the plain, facing the sleepers, to give it all back
          travel(new THREE.Vector3(0, 0, -139), Math.PI);
          later(0.9, () => finale.start(state.t));
        });
      }
    }
  }

  /* through the tower's crack of light, and back out by the doorway */
  if (active && !state.fading && !state.cut) {
    const S = world.spire;
    const dS = Math.hypot(player.pos.x - S.doorPos.x, player.pos.z - S.doorPos.z);
    const LD = new THREE.Vector3(0, 0, -144); // just outside the opening in the lotus's petals
    const dL = Math.hypot(player.pos.x - LD.x, player.pos.z - LD.z);
    // The three places are entered in order: the forest (body), then the tower, then the lotus.
    // The lotus leads straight into the ending, which gathers all three seeds, so it must come last;
    // once its octave is whole it stays shut (its pillar now burns on the plain).
    if (!inside && !inLotus && state.doorsOpen && state.towerDone && !state.lotusDone && dL < 3.6) travel(world.lotusIn.entry, 0);
    else if (inLotus && world.lotusIn.atExit(player.pos)) travel(new THREE.Vector3(0, 0, -139), Math.PI);
    else if (!inside && !inLotus && state.doorsOpen && state.forestDone && dS < 3.4) travel(world.interior.entry, 0);
    else if (inside && world.interior.atExit(player.pos)) {
      const out = S.doorPos.clone().addScaledVector(S.facing, 4.5);
      travel(out, Math.atan2(-S.facing.x, -S.facing.z));
    }
  }

  /* footsteps: two per stride cycle */
  if (active && moving > 0.2 && Math.floor(player.stride / Math.PI) !== player.lastStep) {
    player.lastStep = Math.floor(player.stride / Math.PI);
    sound.step(0.6 + moving * 0.5);
    // each of your steps touches the water too
    if (!inside && ground < 0.03) {
      const side = player.lastStep % 2 ? 0.13 : -0.13;
      (inLotus ? world.lotusIn.waterObj : world.waterObj).drop(player.pos.x + right.x * side + forward.x * 0.25, player.pos.z + right.z * side + forward.z * 0.25, 0.24, 1.2);
    }
  }

  /* inscriptions appear in the lantern's light */
  let nearUnread = false;
  state.waitingStone = null;
  for (const s of world.steles) {
    const d = camera.position.distanceTo(s.pos);
    // any stone can be read at any time
    const locked = false;
    const near = d < 9 ? 1 : 0;
    if (near && s.required && !s.read) nearUnread = true;
    // near, the words show faintly; only the raised lantern lights them fully and takes their knowledge.
    // The lantern's progress is kept when you lower it for a moment (it fades slowly), so a brief
    // slip of the button doesn't send the reading back to the start.
    const lit = near && !locked && state.raise > 0.6;
    s.progress = s.read ? 1 : Math.max(0, Math.min(1, (s.progress || 0) + (lit ? 0.5 : -0.12) * dt));
    const faint = near ? 0.3 : 0;
    s.reveal += (Math.max(faint, s.progress) - s.reveal) * (1 - Math.exp(-dt * 3));
    s.mat.opacity = s.reveal * (0.75 + 0.25 * Math.sin(t * 2.1));
    if (!s.seen && s.reveal > 0.25) {
      s.seen = true;
      sound.bell(392, 0.06, 3);
    }
    if (!s.read && s.progress >= 1) {
      s.read = true;
      if (s.required) {
        state.gems++;
        drawGems(true);
        sound.bell(587.3, 0.12, 6);
        setTimeout(() => sound.bell(880, 0.07, 5), 180);
        state.goalUntil = t + 6;
      }
    }
  }

  // on a phone, the Light button pulses while an unread stone is in reach
  if (TOUCH) $('tLight').classList.toggle('pulse', nearUnread && state.raise < 0.5 && !state.cut);

  /* waking the companion */
  const c = sleepers.companion;
  if (active && c.awake < 0.01) {
    const d = Math.hypot(player.pos.x - c.pos.x, player.pos.z - c.pos.z);
    const lit = d < 3.5 && state.raise > 0.6 && state.presence > 0.1 && state.gems >= gemsNeeded();
    c.waking = Math.max(0, Math.min(1, c.waking + (lit ? 0.2 : -0.3) * dt));
    if (c.waking >= 1) {
      c.awake = 0.011;
      sound.bell(293.7, 0.16, 6);
      setTimeout(() => sound.bell(440, 0.1, 6), 260);
      sparkAge = 0;
      for (let i = 0; i < SPARKS; i++) {
        sparkPos[i * 3] = c.pos.x + (Math.random() - 0.5) * 0.4;
        sparkPos[i * 3 + 1] = c.pos.y + 1.4 + Math.random() * 0.5;
        sparkPos[i * 3 + 2] = c.pos.z + (Math.random() - 0.5) * 0.4;
        sparkVel.push([(Math.random() - 0.5) * 0.8, 0.8 + Math.random() * 1.8, (Math.random() - 0.5) * 0.8]);
      }
      // a few breaths later the three places wake with her, and she sets off toward the forest
      later(5, () => {
        world.openDoors();
        state.doorsOpen = true;
        state.doorsAt = state.t;
        sound.bell(196, 0.14, 8);
        setTimeout(() => sound.bell(261.6, 0.1, 8), 400);
        setTimeout(() => sound.bell(329.6, 0.1, 8), 800);
        const F = world.forest;
        c.goal = F.entrance.clone().addScaledVector(F.across, 3.5);
      });
    }
  }
  if (c.awake > 0) c.awake = Math.min(1, c.awake + dt * 0.3);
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
    const lit = ready && dDoor < 8 && state.raise > 0.6;
    state.hollow = Math.max(0, Math.min(1, state.hollow + (lit ? 0.4 : -0.3) * dt));
    if (ready && state.hollow >= 1) {
      F.wake();
      sound.bell(174.6, 0.18, 9);
      setTimeout(() => sound.bell(261.6, 0.12, 9), 300);
      setTimeout(() => sound.bell(392, 0.1, 9), 650);
      seedFlyAge = 0;
      state.seedColor = new THREE.Color(0.4, 2.2, 1.3);
      seedFly.material.color.copy(state.seedColor);
      seedFrom.copy(F.doorPos).setY(3.2);
      // an inscription by the hollow, for the one who walked with the breath
      const side = F.doorPos.clone().addScaledVector(F.across, 6).addScaledVector(F.out, 8.5);
      world.addStele(side.x, side.z, Math.atan2(F.out.x, F.out.z) - 0.4, ['The body knew the way.', 'It only asked you to be there.'], { symbol: 'tree' });
      later(7, () => {
        state.forestDone = true;
        // the companion walks on toward the tower's stepping stones
        const S = world.spire;
        c.goal = S.doorPos.clone().addScaledVector(S.facing, 22).addScaledVector(new THREE.Vector3(S.facing.z, 0, -S.facing.x), -3);
        if (state.free) return;
        $('endTitle').textContent = 'THE ROOT TREE';
        $('endSmall').textContent = 'The body remembers';
        $('endPrompt').textContent = 'Next: the tower';
        $('again').textContent = 'Continue';
        state.ended = true;
        document.exitPointerLock?.();
        $('end').classList.remove('hidden');
      });
    }
    if (seedFlyAge >= 0) {
      // the tree's seed of green light flies into the lantern
      seedFlyAge += dt;
      const k = Math.min(1, seedFlyAge / 2.4);
      const target = new THREE.Vector3(0.2, -0.25, -0.7).applyMatrix4(camera.matrixWorld);
      seedFly.position.lerpVectors(seedFrom, target, k * k * (3 - 2 * k)).y += Math.sin(k * Math.PI) * 3;
      seedFly.scale.setScalar(1.6 * (1 - k) + 0.1);
      seedFly.material.opacity = k < 1 ? 1 : 0;
      if (k >= 1) {
        seedFlyAge = -1;
        lantern.addSeed((state.seedColor || new THREE.Color(0.4, 2.2, 1.3)).clone());
        state.seedColor = null;
        sound.bell(523, 0.08, 4);
      }
    }
  }

  /* heartbeat from the lotus, louder as you approach */
  const pulse = world.lotus.pulse;
  if (pulse > 0.95 && t - state.lastBeat > 0.5) {
    state.lastBeat = t;
    const d = Math.hypot(player.pos.x, player.pos.z + 175);
    sound.thump(Math.min(0.3, 9 / Math.max(15, d)));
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
  sleepers.update(t, dt, player.pos);
  const onPlain = world.outdoor.visible;
  if (onPlain) for (const st of sleepers.steps) world.waterObj.drop(st[0], st[1], 0.22, 1);
  // the far crowd's pictures take the air's light (and the spiral's, in the ending)
  _crowdCol.copy(world.crowdLight);
  if (finale.phase >= 3) _crowdCol.r += 0.5 * finale.glow, _crowdCol.g += 0.4 * finale.glow, _crowdCol.b += 0.27 * finale.glow;
  sleepers.setCrowdLight(_crowdCol);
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
  lantern.update(t, state.presence * (1 - state.sleep * 0.7), state.raise, player.stride, moving, camera.aspect);
  sound.update(state.breathing, state.sleep);
  post.finish.uniforms.time.value = t;
  post.finish.uniforms.sleep.value = state.sleep;

  /* what to do next: a short line at the top; it shows when it changes, while you hold Space, or with H */
  {
    const dC = Math.hypot(player.pos.x - c.pos.x, player.pos.z - c.pos.z);
    const { F, along, acr } = forestFrame();
    const onPath = Math.abs(acr) < 12 && along > 30 && along < 96;
    const next = state.passed.findIndex((p) => !p);
    const dDoor = Math.hypot(player.pos.x - F.doorPos.x, player.pos.z - F.doorPos.z);
    let goal;
    let target = c.pos; // where the gold column stands when you hold Space
    const S = world.spire;
    const dS = Math.hypot(player.pos.x - S.doorPos.x, player.pos.z - S.doorPos.z);
    const LT = world.lotusIn.trial;
    if (finale.phase && !inLotus) {
      goal = finale.goal() || '';
      target = finale.target();
    } else if (state.cut) {
      goal = '';
      target = null;
    } else if (inLotus) {
      const lampN = Math.min(LT.active, 6);
      if (state.lotusDone || LT.done) {
        goal = 'The octave is whole. The heart keeps time. The opening behind you leads back out.';
        target = null;
      } else if (LT.phase === 'drift') {
        // the drift is silent: only after a while does the screen ask, and later say plainly
        const since = t - LT.phaseAt;
        const lp = world.lotusIn.lampWorld(lampN);
        const near = Math.hypot(player.pos.x - lp.x, player.pos.z - lp.z) < 4.5;
        target = null;
        if (state.breathing > 0.5) goal = 'Remember yourself…';
        else if (since < 12) {
          goal = near
            ? `${NOTES[lampN][0]}: raise your lantern each time the heart's ring reaches the lamp. (${LT.hits} of 3)`
            : `Seven lamps, seven notes. Go to the glowing lamp, ${NOTES[lampN][0]}. (${LT.active} of 7 lit)`;
          target = lp;
        } else if (since < 28) goal = 'Something has changed. Is this still your direction?';
        else goal = 'The heart has drifted, at the interval between mi and fa. More of the same will not bring it back. Stop. Stand still and hold Space to remember yourself.';
      } else if (LT.phase === 'silence') {
        const since = t - LT.phaseAt;
        const lp = world.lotusIn.lampWorld(0);
        const near = Math.hypot(player.pos.x - lp.x, player.pos.z - lp.z) < 4.5;
        target = since > 6 && !near ? lp : null;
        if (since < 6) goal = '';
        else if (near && since > 6) goal = `Give the beat yourself: raise your lantern three times, as the heart did. (${LT.own.length} of 3)`;
        else if (since < 16) goal = 'The heart is silent. No one will keep time for you now.';
        else goal = 'Go back to where you began: the first lamp, do.';
      } else if (LT.helpLow && (!state.helpShownAt || t - state.helpShownAt < 8)) {
        state.helpShownAt = state.helpShownAt || t;
        goal = 'The heart carried you this far. Now you carry it. (Hold Space a moment to see clearly again.)';
        target = world.lotusIn.lampWorld(lampN);
      } else {
        const lp = world.lotusIn.lampWorld(lampN);
        const near = Math.hypot(player.pos.x - lp.x, player.pos.z - lp.z) < 4.5;
        goal = near
          ? `${NOTES[lampN][0]}: raise your lantern each time the heart's ring reaches the lamp. (${LT.hits} of 3)`
          : `Seven lamps, seven notes. Go to the glowing lamp, ${NOTES[lampN][0]}. (${LT.active} of 7 lit)`;
        target = lp;
      }
    } else if (state.lotusDone) {
      // between the lotus and the first step of the ending
      goal = '';
      target = null;
    } else if (state.doorsOpen && state.towerDone && Math.hypot(player.pos.x, player.pos.z + 144) < 40) {
      goal = 'Walk into the lotus through the opening in its petals.';
      target = new THREE.Vector3(0, 0, -144);
    } else if (state.doorsOpen && !state.towerDone && Math.hypot(player.pos.x, player.pos.z + 144) < 14) {
      goal = state.forestDone ? 'The lotus is the last of the three. First the tower.' : 'The lotus is the last of the three. First the forest, then the tower.';
      target = state.forestDone ? S.doorPos : c.walking > 0.5 ? c.pos : F.entrance;
    } else if (inside) {
      const T = world.interior.trial;
      if (state.towerDone) {
        goal = 'The masks are faced. The doorway behind you leads back out.';
        target = null;
      } else if (state.walk) {
        goal = '';
        target = null;
      } else if (T.count === world.interior.special.length) {
        goal = T.mirror < 0.98 ? 'The masks have fallen. One remains.' : 'Look at the last mask. Go to it.';
        target = world.interior.fire;
      } else if (state.aimed) {
        goal = `${state.aimed.label}: “${state.aimed.line}” Hold your light on it to face it.`;
        target = null;
      } else {
        goal = `Raise your light to find the masks that speak, and hold it on each to face it. (${T.count} of ${world.interior.special.length})`;
        // the guide marks the nearest one still unfaced
        let best = null, bd = 1e9;
        for (const S of world.interior.special) {
          if (S.faced) continue;
          const w = S.m.getWorldPosition(new THREE.Vector3());
          const d = w.distanceTo(player.pos);
          if (d < bd) {
            bd = d;
            best = w;
          }
        }
        target = best;
      }
    } else if (state.doorsOpen && state.forestDone && !state.towerDone && dS < 30) {
      goal = 'Walk into the crack of light at the foot of the tower.';
      target = S.doorPos;
    } else if (state.doorsOpen && !state.forestDone && !F.solved && dS < 14) {
      goal = 'The tower stays shut for now. First the body: follow your companion to the forest.';
      target = c.walking > 0.5 ? c.pos : F.entrance;
    } else if (state.towerDone && !state.lotusDone) {
      goal = 'Your companion walks on, toward the lotus. Follow.';
      target = c.pos;
    } else if (state.forestDone || F.solved) {
      goal = 'The body remembers. Follow your companion to the tower.';
      target = c.walking > 0.5 ? c.pos : S.doorPos;
    } else if (state.doorsOpen && next === -1) {
      goal = dDoor < 8 ? (state.raise > 0.6 ? 'Hold your light to the hollow…' : 'Raise your light to the hollow.') : 'Go on to the glowing hollow at the foot of the tree.';
      target = F.doorPos;
    } else if (state.doorsOpen && dDoor < 12) {
      goal = 'Walk the root path from its first root, with the breath.';
      target = F.entrance;
    } else if (state.doorsOpen && onPath) {
      goal = 'The roots breathe in and out. Cross each one while it sinks into the water.';
      target = F.pos.clone().addScaledVector(F.out, F.gates[next].along);
    } else if (state.doorsOpen) {
      goal = 'The three places have woken. Follow your companion to the forest.';
      target = c.walking > 0.5 ? c.pos : F.entrance;
    } else if (c.awake > 0) goal = 'They are awake.';
    else if (state.gems < gemsNeeded()) {
      const ns = nearestUnread();
      goal = ns && ns.d < 9
        ? (state.raise > 0.6 ? 'Hold your light on the stone…' : 'Raise your lantern (hold the mouse button) to read the stone.')
        : `Find the standing stones and read each one with your raised lantern. (${state.gems} of ${gemsNeeded()})`;
      target = ns ? ns.s.pos : null;
    } else if (dC < 3.5) goal = state.raise > 0.6 ? 'Hold your light up to them…' : 'Hold the mouse button to raise your light to them.';
    else if (dC < 14) goal = 'The one with the gold spark is near. Go to them.';
    else goal = 'You carry the knowledge of the stones. Now find the sleeper with the spark of gold. Hold Space to see where.';
    if (goal !== state.goalText) {
      state.goalText = goal;
      state.goalUntil = t + 7;
    }
    const showGoal = state.started && !state.ended && !state.cut && (t < state.goalUntil || state.breathing > 0.3 || state.presence < 0.15 || state.aimed);
    const line = state.presence < 0.15 && !controlled && !F.solved ? 'Your presence is fading. Stop and hold Space.' : goal;
    // on a phone the lines name the on-screen buttons instead of the keys
    $('goal').textContent = TOUCH ? line.replace(/hold the mouse button/g, 'hold Light').replace(/Hold the mouse button/g, 'Hold Light').replace(/hold Space/g, 'hold Remember').replace(/Hold Space/g, 'Hold Remember') : line;
    $('goal').style.opacity = showGoal ? '0.9' : '0';
    // remembering yourself shows the way: a gold light where the companion walks, seen through everything
    // a tall column of gold light over them, sized to stay visible from anywhere on the plain
    const dT = target ? Math.hypot(player.pos.x - target.x, player.pos.z - target.z) : 0;
    const k = Math.max(1, dT * 0.05);
    guide.scale.set(1.6 * k, 9 * k, 1);
    if (target) guide.position.set(target.x, Math.max(0, target.y || 0) + 1.4 + 3.2 * k, target.z);
    const guideOn = target && (c.awake <= 0 || state.doorsOpen);
    guide.material.opacity = guideOn ? state.breathing * (0.75 + 0.25 * Math.sin(t * 3)) : 0;
  }

  /* HUD */
  presenceArc.setAttribute('stroke-dashoffset', String(138.2 * (1 - state.presence)));
  core.setAttribute('r', String(2.5 + state.breathing * 2.5));
  $('hud').style.opacity = state.started && !state.ended && !state.cut ? '1' : '0';
  $('gems').style.opacity = state.started && !state.ended && !state.cut ? '0.95' : '0';

  /* the completion of the game */
  if (finale.phase) {
    _lp.setFromMatrixPosition(lantern.group.matrixWorld);
    for (const ev of finale.update(t, dt, { pos: player.pos, raise: state.raise, lanternPos: _lp, companion: sleepers.companion, camPos: camera.position, camQuat: camera.quaternion })) {
      if (ev.type === 'arrived') state.goalUntil = t + 30;
      if (ev.type === 'light') {
        // the six diamonds, then the three seeds, leave the lantern; a bell for each, up the octave
        sound.bell(NOTES[Math.min(7, ev.i)][1] * (ev.i === 8 ? 2 : 1), 0.12, 6);
        if (ev.i < 6) {
          state.gems = Math.max(0, state.gems - 1);
          drawGems(false);
        } else lantern.removeSeed();
      }
      if (ev.type === 'fused') sound.bell(130.8, 0.14, 12);
      if (ev.type === 'rays') {
        // a held chord: do, sol, high do
        for (const [f, d] of [[261.63, 0], [392.0, 150], [523.25, 300]]) setTimeout(() => sound.bell(f, 0.09, 14), d);
        state.chordAt = t;
      }
      if (ev.type === 'cuts' && t - (state.lastCut || 0) > 0.125) {
        state.lastCut = t;
        sound.bell(1046.5 + Math.random() * 400, 0.025, 2.5);
      }
      if (ev.type === 'corner') sound.bell([392.0, 329.63, 261.63][ev.k], 0.14, 9);
      if (ev.type === 'env') world.refreshEnv();
      if (ev.type === 'free') state.goalUntil = t + 30;
      if (ev.type === 'through') {
        // into the avenue, toward the lotus: white-gold, then the end
        $('fade').style.background = '#fff4dc';
        $('fade').style.transition = 'opacity 3s';
        $('fade').style.opacity = '1';
        later(3.2, () => {
          $('endTitle').textContent = 'THE FOURTH WAY';
          $('endSmall').innerHTML = FINAL_LINE;
          $('endPrompt').innerHTML = CREDITS;
          $('again').textContent = 'Play again';
          $('again').onclick = () => location.reload();
          $('end').classList.add('light');
          state.ended = true;
          document.exitPointerLock?.();
          $('end').classList.remove('hidden');
        });
      }
    }
    // the chord is struck again quietly while the ribbon climbs and the star burns
    if (state.chordAt && finale.phase >= 3 && finale.phase <= 4 && t - state.chordAt > 2) {
      state.chordAt = t;
      for (const f of [261.63, 392.0, 523.25]) sound.bell(f, 0.035, 10);
    }
    // the slow heartbeat returns with the star, and keeps going to the end
    if (finale.phase >= 4 && Math.floor(t / 1.15) !== state.finaleBeat) {
      state.finaleBeat = Math.floor(t / 1.15);
      sound.thump(0.16);
    }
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
  // over the lotus's lake the light blooms wider (the pillar, the rings of fire)
  {
    // (and the same in the ending's night, which is that lake's picture brought out onto the plain)
    const k = Math.max(world.lotusInAmt, world.vigil);
    // (less bloom on the plain than over the lake: there are many more lights out here)
    const kb = Math.max(world.lotusInAmt, world.vigil * 0.45);
    post.bloom.strength = 0.36 + (0.5 - 0.36) * kb;
    post.bloom.threshold = 0.92 - (0.92 - 0.85) * kb;
    post.finish.uniforms.lake.value = k;
    post.finish.uniforms.forest.value = world.forestAmt;
    // a shallower depth of field over the lake, so the rings at your feet stay crisp
    post.dof.uniforms.aperture.value = (11 - 9.5 * k) * (innerHeight * renderer.getPixelRatio()) / 1080;
  }
  // the pillar's voice: a quiet held note on the last lamp lit; it drops out while the heart falters
  {
    const LT = world.lotusIn.trial;
    const n = world.lotusIn.lamps.reduce((a, L) => a + L.lit, 0);
    // in the drift it goes flat (up to a semitone); in the silence it stops
    const on = inLotus && n > 0 && LT.phase !== 'silence';
    sound.tone((NOTES[Math.max(0, Math.min(7, LT.done ? 7 : n - 1))][1] / 2) * (1 - 0.06 * LT.lean), on ? (LT.done ? 0.05 : 0.03) : 0);
  }
  if (world.cutscene.active) post.dof.uniforms.focus.value = camera.position.distanceTo(world.cutscene.centre) - 0.2;
  if (!state.noRender) post.composer.render(dt);
  for (let i = waiting.length - 1; i >= 0; i--) if (--waiting[i].n <= 0) waiting.splice(i, 1)[0].fn();
};
/*
 * Resolution that follows the machine: if frames take too long the picture is drawn a little
 * smaller (and scaled up); when there is time to spare it grows back, cautiously. Off under ?debug
 * (test shots must not change size) unless &dr is given.
 */
const DR = { on: !DEBUG || new URLSearchParams(location.search).has('dr'), max: renderer.getPixelRatio(), min: 0.7, ema: 16, lastReal: 0, checkAt: 0, holdUntil: 0, good: 0 };
const adapt = (now) => {
  const real = now - DR.lastReal;
  DR.lastReal = now;
  if (!DR.on || document.hidden || real > 250 || real <= 0 || !state.started) return;
  DR.ema += (real - DR.ema) * 0.06;
  if (now < DR.checkAt) return;
  DR.checkAt = now + 1500;
  const pr = renderer.getPixelRatio();
  let next = pr;
  if (DR.ema > 23 && pr > DR.min) {
    next = Math.max(DR.min, pr - 0.15);
    DR.holdUntil = now + 30000; // don't try growing again for a while
    DR.good = 0;
  } else if (DR.ema < 17.6 && pr < DR.max && now > DR.holdUntil) {
    if (++DR.good >= 8) {
      next = Math.min(DR.max, pr + 0.15);
      DR.good = 0;
    }
  } else DR.good = 0;
  if (next !== pr) {
    renderer.setPixelRatio(next);
    rescale();
    post.resize();
    DR.ema = 16;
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
  if (!(DEBUG && window.__freeze)) {
    adapt(now);
    tick(now);
  }
  if (readout) count(now);
  requestAnimationFrame(frame);
};

/*
 * Starting at a later chapter (the prototype's start menu, and the test jumps): everything before it
 * counts as done. The stones are read, the companion is awake and waiting at that chapter's door, and
 * the lantern carries the seeds already won.
 */
const LEVELS = ['plain', 'forest', 'tower', 'lotus', 'ending'];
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
  };
  if (n === 1) {
    c.free = F.entrance.clone().addScaledVector(F.across, 3.5);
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
    lantern.addSeed(new THREE.Color(0.6, 1.0, 2.4)); // the tower's seed, blue
    c.free = new THREE.Vector3(-4, 0, -138);
  }
  if (n === 3) stand(new THREE.Vector3(0, 0, -92), new THREE.Vector3(0, 0, -175));
  if (n === 4) {
    state.lotusDone = true;
    lantern.addSeed(new THREE.Color(2.4, 0.6, 0.45)); // the heart's seed, red
    stand(new THREE.Vector3(0, 0, -139), new THREE.Vector3(0, 0, 0));
    finale.start(state.t);
  }
}
for (const b of document.querySelectorAll('#levels button')) {
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!ready) return;
    jumpTo(b.dataset.level);
    lock();
    begin();
  });
}

/*
 * Shaders, built ahead. A shader is built for the lamps it is drawn among, and each place has its own
 * lamps: so each place's shaders are built once. Left to the moment they are first needed, that
 * stopped the game there: on first turning toward the forest, on stepping into the tower or the
 * lotus, as the ending began (a second or two on a computer, several on a phone). Here the plain's
 * are built before the first picture, behind the turning mark, and the other places' just after it,
 * while the first screen is being read; the graphics card finishes them in the background.
 */
const PLACES = [world.outdoor, world.interior.group, world.lotusIn.group, world.cutscene.group];
const prepare = (place) => {
  const all = scene.children;
  const seen = PLACES.map((p) => p.visible);
  const lanternSeen = lantern.group.visible;
  const target = renderer.getRenderTarget();
  try {
    // as it will be drawn: this place alone, with the lantern (not in the thread scene), into a buffer
    PLACES.forEach((p) => (p.visible = p === place));
    lantern.group.visible = place !== world.cutscene.group;
    scene.children = all.filter((o) => o === place || !PLACES.includes(o));
    renderer.setRenderTarget(post.composer.renderTarget1);
    renderer.compile(scene, camera);
  } catch (e) {
    console.warn('shaders could not be built ahead; they will be built when first needed', e);
  } finally {
    scene.children = all;
    PLACES.forEach((p, i) => (p.visible = seen[i]));
    lantern.group.visible = lanternSeen;
    renderer.setRenderTarget(target);
  }
};
if (DEBUG) {
  begin();
  $('hints').style.opacity = '0';
  window.__g = {
    player,
    state,
    sleepers,
    people,
    hand,
    lantern,
    post,
    renderer,
    world,
    keys,
    finale,
    camera,
    scene,
    prepare,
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

if (!DEBUG || new URLSearchParams(location.search).has('warm')) {
  prepare(world.outdoor);
  mark('shaders prepared');
  // the first pictures; then the game can be woken, and the other places are made ready one frame apart
  afterFrames(2, () => {
    ready = true;
    mark('ready');
    window.__loaded?.();
    PLACES.slice(1).forEach((p, i) => afterFrames(2 + i * 2, () => prepare(p)));
  });
} else window.__loaded?.();
built = true;
if (redrawDue) redraw();
requestAnimationFrame(frame);
