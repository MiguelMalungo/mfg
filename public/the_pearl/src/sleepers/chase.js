/*
 * A chase (SCRIPT.md: the walls of Sarbug by night, the shore of Egypt by night, Sarbug walked back with the letter as
 * his lamp): the sleepers, his energy, the bottles, the lights, and his sleep and waking, for any scene. The play
 * session's chapters call it; the test place (chapters/sleepers.js) calls it too, so what is tried there is what plays.
 *
 *   const J = await addJump(E, ch, { gaps })               (jump.js: his jump, from chapter 1 on)
 *   const C = await makeChase(E, ch, sceneJson, { jump: J })
 *       sceneJson: the scene's file (assets/places/<scene>.json): its `lights` (torches: { name, x, y, z, reach }, y the
 *       flame) and its `marks` (`sleeper` { kind, x, z, facing }, `bottle` { x, y, z }, `letter` { i, x, y, z } the
 *       letter's road, in order), and `spawn`; or the same as plain lists: { lights, sleepers, bottles, road }.
 *       opts: { jump (required), set: 'sleeper6b' (which sleeper marks; default 'sleeper'), bottles: 'bottle6b' (which
 *       bottle marks; default 'bottle'), spawn (where he wakes toward, if not the scene's: 6b's spawn_reverse),
 *       scene (its line in TUNE.scenes: which lamps keep them off, how far, whether they ebb; default ch.name), pools (draw the light
 *       on the ground under each torch; default true: a painting's torches are painted, their light is ours),
 *       letterModel (an Object3D for the lamp; default a folded letter of paper with a seal) }
 *   ch.enter: C.enter()      ch.leave: C.leave()      ch.update: C.update(dt), after J.update(dt)
 *
 *   C.dressed = true         he wears their dress (chapter 3): the sleepers pass him by, and let go of him
 *   C.letter(true)           the letter flies ahead along its road as his lamp: a ring of light they will not enter.
 *                            It waits at each point of its road until he is in its light, then flies on to the next
 *   C.energy                 0..1, read and set (for a save that carries it from scene to scene)
 *   C.state()                { energy, phase: 'awake' | 'sink' | 'shut' | 'open', sleeps, drunk, holding, ... }
 *   C.on(name, fn)           'touch', 'sleep', 'wake', 'drink', 'fell' (into a broken place); returns an off()
 *   C.hud                    hud.js: C.hud.energyEl is the measure, which the HUD may move beside the gold line
 *
 * Energy: a sleeper that takes hold takes TUNE.energy.touch at once, and drain a second while it holds on; a light
 * gives back a little up to restUpTo; a bottle gives `gives`. Under heavyBelow his step grows heavy and the picture's
 * edges darken. At 0 he sinks down asleep, the picture closes, and he wakes at the last light he passed with `wake`,
 * the sleepers back where they began. Nothing he carries is lost; nobody fights and nobody dies.
 */
import * as THREE from 'three/webgpu';
import { TUNE } from './tune.js';
import { makeHud } from './hud.js';
import { makeSleepers } from './sleepers.js';
import { makeBottles } from './bottles.js';

/** A scene's file (or plain lists) as { lights, sleepers, bottles, road, spawn }. */
export function chaseFrom(src, set = 'sleeper', bset = 'bottle') {
  if (src.sleepers || src.bottles || src.road) return { lights: [], sleepers: [], bottles: [], road: [], ...src };
  // marks: a list of { name, ... }, or an object of name -> mark or list of marks
  let marks = src.marks ?? [];
  if (!Array.isArray(marks)) marks = Object.entries(marks).flatMap(([name, m]) => (Array.isArray(m) ? m : [m]).map((x) => ({ name, ...x, key: name })));
  // (a mark's name: `sleeper`, `sleeper:walker`, `sleeper_walker_2`, `sleeper3`, `bottle1`, `letter_04` ...)
  const named = (n) => marks.filter((m) => new RegExp(`^${n}([:_-]|\\d+(?![a-z])|$)`).test(m.name ?? ''));
  const kindOf = (m) => m.kind ?? (m.name.split(/[:_-]/)[1] || 'walker').replace(/\d+$/, '');
  const order = (m) => m.i ?? +(m.name.match(/(\d+)$/)?.[1] ?? 0);
  return {
    spawn: src.spawn,
    exits: src.exits ?? [],
    lights: (src.lights ?? []).map((l, i) => ({ name: l.name ?? `light${i}`, x: l.x, z: l.z, y: l.y, reach: l.reach ?? l.r })),
    sleepers: named(set).map((m) => ({ name: m.key ?? m.name, kind: kindOf(m), x: m.x, z: m.z, facing: m.facing ?? 0 })),
    // (the way back's own sleepers, `<set>back_N`: they lie deep asleep until he turns)
    back: named(`${set}back`).map((m) => ({ kind: kindOf(m), x: m.x, z: m.z, facing: m.facing ?? 0, wave: 2 })),
    marks,
    bottles: named(bset).map((m) => ({ x: m.x, y: m.y, z: m.z })),
    road: named('letter').sort((a, b) => order(a) - order(b)).map((m) => ({ x: m.x, y: m.y, z: m.z })),
  };
}

/** A soft round of warm light on the ground: plainly edged, so the player can see where the sleepers stop. */
export function lightPool(R, { color = [255, 205, 130], rim = [255, 230, 170], strength = 1 } = {}) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  const rgba = (k, a) => `rgba(${k[0]},${k[1]},${k[2]},${(a * strength).toFixed(3)})`;
  gr.addColorStop(0, rgba(color, 0.62));
  gr.addColorStop(0.6, rgba(color, 0.38));
  gr.addColorStop(0.9, rgba(color, 0.3));
  gr.addColorStop(0.955, rgba(rim, 0.62));
  gr.addColorStop(1, rgba(color, 0));
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(R * 1.02, 56),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  disc.name = 'light_pool';
  disc.rotation.x = -Math.PI / 2;
  disc.renderOrder = 2;
  return disc;
}

/**
 * The same light seen from a painter's eye, which stands low and far: a pool on the ground is seen edge on and all
 * but vanishes, so a safe lamp also stands in a dome of warm air at its foot (a half glow that always faces the eye),
 * as wide as its reach. Lamps that keep nothing off have none: the glow is how the player tells them apart.
 */
export function lightHalo(R, { color = [255, 196, 120], strength = 0.55 } = {}) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  const rgba = (a) => `rgba(${color[0]},${color[1]},${color[2]},${(a * strength).toFixed(3)})`;
  gr.addColorStop(0, rgba(0.85));
  gr.addColorStop(0.45, rgba(0.42));
  gr.addColorStop(0.8, rgba(0.12));
  gr.addColorStop(1, rgba(0));
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 128); // (the upper half only: the dome stands on the ground)
  // (its foot faded over the dome's lowest tenth: cut off at the lamp's foot it was a hard line across the sand; looks, 12-14)
  const foot = x.createLinearGradient(0, 128 - 13, 0, 128);
  foot.addColorStop(0, 'rgba(0,0,0,0)');
  foot.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out';
  x.fillStyle = foot;
  x.fillRect(0, 128 - 13, 256, 13);
  x.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const s = new THREE.Sprite(m);
  s.name = 'light_halo';
  s.scale.set(R * 2.1, R * 1.4, 1);
  s.renderOrder = 3;
  return s;
}

/** The letter as a lamp: a folded sheet of pale paper with a dark red seal, and a glow round it. */
function letterLamp() {
  const g = new THREE.Group();
  g.name = 'letter_lamp';
  const paper = new THREE.MeshBasicMaterial({ color: 0xfff4d8 });
  const fold = new THREE.MeshBasicMaterial({ color: 0xf0dfb4, side: THREE.DoubleSide });
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.012), paper);
  const flap = new THREE.Mesh(new THREE.BufferGeometry(), fold);
  flap.geometry.setAttribute('position', new THREE.Float32BufferAttribute([-0.17, 0.11, 0.008, 0.17, 0.11, 0.008, 0, -0.02, 0.008], 3));
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.012, 16), new THREE.MeshBasicMaterial({ color: 0x8a2a1c }));
  seal.rotation.x = Math.PI / 2;
  seal.position.set(0, -0.015, 0.012);
  g.add(sheet, flap, seal);
  // the glow: a soft sprite, white-gold
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,250,230,0.95)');
  gr.addColorStop(0.25, 'rgba(255,236,180,0.55)');
  gr.addColorStop(1, 'rgba(255,220,150,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  glow.scale.setScalar(1.5);
  glow.renderOrder = 3;
  g.add(glow);
  return g;
}

/** A lantern of ours on a post, where a painting has no lamp of its own: a dark post, a paper lantern lit warm. */
function lantern(scene, l) {
  const g = new THREE.Group();
  g.name = 'lantern';
  const wood = new THREE.MeshBasicMaterial({ color: 0x1c1712 });
  const top = (l.y ?? 1.8) + 0.25;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, top, 7), wood);
  post.position.y = top / 2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.04), wood);
  arm.position.set(0.18, top - 0.04, 0);
  const paper = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.3, 12), new THREE.MeshBasicMaterial({ color: 0xffc879 }));
  paper.position.set(0.34, top - 0.27, 0);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.14, 0.05, 12), wood);
  cap.position.set(0.34, top - 0.1, 0);
  g.add(post, arm, paper, cap);
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,214,140,0.8)');
  gr.addColorStop(1, 'rgba(255,190,110,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  glow.scale.setScalar(0.9);
  glow.position.copy(paper.position);
  g.add(glow);
  g.position.set(l.x, l.ground ?? 0, l.z);
  scene.add(g);
  return g;
}

export async function makeChase(E, ch, src, opts = {}) {
  const J = opts.jump;
  if (!J) throw new Error('makeChase: give it the jump (jump.js addJump)');
  const T = TUNE.energy;
  const L = chaseFrom(src, opts.set, opts.bottles);
  if (opts.spawn) L.spawn = opts.spawn;
  const scene = ch.scene;
  const nav = () => J.walk ?? ch.floor ?? ch.nav; // (the walk floor, never the jump's air floor)
  const ground = (x, z, y = 50) => J.floors?.below(x, z, y)?.y ?? nav().nearest(x, z, y ?? 0).y;

  // the lights: torches stand still; the letter's ring (if any) is one more, moved each step. Which of the scene's
  // lamps give safe light, how far, and whether it ebbs: the scene's own line in TUNE.scenes
  const SC = TUNE.scenes?.[opts.scene ?? ch.name] ?? {};
  const pick = SC.use ? L.lights.filter((l, i) => SC.use.includes(i)) : L.lights;
  const reachFor = (l, i) => (Array.isArray(SC.reach) ? SC.reach[i] : SC.reach) ?? l.reach ?? TUNE.light.radius;
  const lights = pick.map((l, i) => ({ ...l, reach: reachFor(l, i) }));
  // the way out and the way back (a chase there and back): the scene's line in TUNE lays them, or the file
  if (SC.out && (opts.set ?? 'sleeper') === 'sleeper') L.sleepers = SC.out.map((p) => ({ ...p }));
  if (SC.outDrop && (opts.set ?? 'sleeper') === 'sleeper') L.sleepers = L.sleepers.filter((p) => !SC.outDrop.includes(p.name));
  // (TUNE.scenes[scene].down: on the way down a scene may have only the gentle kinds; the fast ones become these)
  // (TUNE.scenes[scene].extra[set]: more for one set only, as the road home's, the way down left as it is)
  if (SC.extra?.[opts.set ?? 'sleeper']) L.sleepers = [...L.sleepers, ...SC.extra[opts.set ?? 'sleeper'].map((p) => ({ ...p }))];
  if (SC.down && (opts.set ?? 'sleeper') === 'sleeper') L.sleepers = L.sleepers.map((p) => ({ ...p, kind: SC.down[p.kind] ?? p.kind }));
  if (!L.back?.length && SC.back) L.back = SC.back.map((p) => ({ ...p, wave: 2 }));
  if (L.back?.length) L.sleepers = [...L.sleepers, ...L.back];
  for (const l of lights) {
    // a lamp that stands off the walk (a painted torch at the road's far edge, behind where the walk ends): its safe
    // ground is the walk's nearest point below it, which from the painter's eye is the torch's foot
    const p = nav().nearest(l.x, l.z, l.y ?? 0);
    const off = p ? Math.hypot(p.x - l.x, p.z - l.z) : 0;
    if (off > l.reach * 0.5 && off < 6) { // (a torch on a stone in the walk, a step from its edge, stays where it is)
      l.lamp = { x: l.x, z: l.z };
      l.x = p.x;
      l.z = p.z;
    }
    l.ground = ground(l.x, l.z, (l.y ?? 0) + 0.5);
  }
  if (SC.ebb) {
    // (each its own time: a steady spread of periods and phases, the same every time the scene is played)
    lights.forEach((l, i) => {
      const r = (k) => ((Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453) % 1 + 1) % 1;
      l.ebb = { ...SC.ebb, period: SC.ebb.period[0] + (SC.ebb.period[1] - SC.ebb.period[0]) * r(1), phase: r(2) * Math.PI * 2 };
      l.full = l.reach;
    });
  }
  // (a glow in a painted scene is laid in the ink under the figures (E.ink.under): in the scene it was drawn over
  // him wherever he stood behind a lamp's foot, a gold ghost; the looks session, r09. Under the figures it comes out
  // gentler (laid at its own alpha), so it is a little stronger there: HALO_UNDER)
  const HALO_UNDER = 1.3;
  const underInk = ch.shot && !!E.ink?.under;
  const layGlow = (o) => (underInk ? E.ink.under(o, scene) : scene.add(o), o);
  const halo = (R, o = {}) => lightHalo(R, { ...o, strength: (o.strength ?? 0.55) * (underInk ? HALO_UNDER : 1) });
  const pools = [];
  if (opts.pools !== false)
    for (const l of lights) {
      const p = lightPool(l.full ?? l.reach);
      p.position.set(l.x, l.ground + 0.025, l.z);
      scene.add(p);
      pools.push(p);
      l.pool = p;
      if (ch.shot) p.visible = false; // (from a painter's low eye a pool is a hard streak: the dome below shows it)
      if (opts.halos ?? !!ch.shot) {
        const hl = halo(l.full ?? l.reach);
        hl.position.set(l.x, l.ground, l.z);
        layGlow(hl);
        pools.push(hl);
        l.halo = hl;
      }
    }
  const lanterns = SC.lanterns ? lights.map((l) => lantern(scene, l)) : [];

  // the letter's ring
  const road = L.road;
  const lamp = { name: 'letter', x: 0, z: 0, reach: TUNE.letter.reach, off: true, moving: true, i: 0, y: 0 };
  let lampModel = null, lampPool = null;
  if (road.length) {
    lights.push(lamp);
    lampModel = opts.letterModel ?? letterLamp();
    lampModel.visible = false;
    scene.add(lampModel);
    // (from a painter's low eye a ring on the ground is a hard white plate: there it is a dome of pale air instead)
    lampPool = ch.shot ? halo(lamp.reach, { color: [255, 238, 200], strength: 0.5 }) : lightPool(lamp.reach, { color: [255, 236, 190], rim: [255, 248, 222], strength: 0.9 });
    lampPool.visible = false;
    if (ch.shot) layGlow(lampPool);
    else scene.add(lampPool);
  }

  const S = await makeSleepers(E, { scene, nav: nav(), lights, list: L.sleepers });
  // (TUNE.scenes[scene].comeOut: the way back's sleepers kept out of the picture until his watch, then coming up from
  // there (the water's edge) behind him; the lead 12-10: "the shore he crossed is no longer empty")
  if (SC.comeOut && (opts.set ?? 'sleeper') === 'sleeper') S.comeOut((s) => ({ x: s.home.x, z: SC.comeOut.z }));
  // (a scene may make its sleepers quicker: TUNE.scenes[scene].quick; their moves play faster to match)
  const quick = SC.quickFor?.[opts.set ?? 'sleeper'] ?? SC.quick;
  if (quick) for (const s of S.all) s.k = { ...s.k, speed: s.k.speed * quick, burst: s.k.burst, tiredSpeed: (s.k.tiredSpeed ?? 0) * quick, home: s.k.home * quick };
  const life = { e: 1, phase: 'awake', pt: 0, last: lights[0] ?? null, sleeps: 0, factor: 1, woke: -1, slept: -1, free: 0, lids: 0 };
  // (TUNE.scenes[scene].moreBottles[set]: a bottle where the pressure is highest, that he passes within a step of)
  const more = SC.moreBottles?.[opts.bottles ?? 'bottle'];
  if (more) L.bottles = [...L.bottles, ...more.map((p) => ({ y: 0, ...p }))];
  // (a bottle catches the light while he needs it: TUNE.bottle.glintBelow)
  // (by day in a painting of the day, as Egypt's after the dawn: a bottle there is glass, not a lamp)
  const dayPainting = !!ch.tones?.night;
  const B = makeBottles(E, { scene, list: L.bottles, day: () => dayPainting && E.look?.hour != null && E.look.hour.now !== 'night', want: () => life.e < (TUNE.bottle.glintBelow ?? 0), onDrink: (b) => ((life.drinkFrom = life.e), (life.free = Math.max(life.free ?? 0, E.state.t + TUNE.bottle.drink + 2)), emit('drink', b)) });

  const listeners = {};
  const emit = (n, a) => (listeners[n] || []).forEach((f) => f(a));
  let sleepAction = null;
  if (E.hero.own?.Sleep) {
    sleepAction = E.hero.mixer.clipAction(E.hero.own.Sleep);
    sleepAction.enabled = true;
    sleepAction.setEffectiveWeight(0);
    sleepAction.play();
  }

  // (the jump has a use while an awake crawler is near him, low enough to jump: jump.js j.near)
  J.nearAlso = () => {
    const p = E.hero.pos;
    return S.all.some((s) => s.low && /notice|chase|hold/.test(s.state) && Math.hypot(s.at.x - p.x, s.at.z - p.z) < 4);
  };
  const C = {
    S, B, J, life, lights, road, lamp,
    /** A bottle handed to him in the story comes into reach (ch3's share: 'kinsman'). */
    offer: (name) => B.offer(name),
    hud: null,
    dressed: false,
    lampOn: false,
    on(n, f) {
      (listeners[n] ??= []).push(f);
      return () => (listeners[n] = listeners[n].filter((g) => g !== f));
    },
    get energy() {
      return life.e;
    },
    /** His speed share now (energy and any hold), as his step is scaled by it. */
    get factor() {
      return life.factor;
    },
    set energy(v) {
      life.e = Math.max(0, Math.min(1, v));
    },
  };

  /* the hands, while a chase is on: his step is scaled by his energy, and nothing moves him while he drinks or sleeps */
  let saved = null;
  const busy = () => life.phase !== 'awake' || !!B.drinking;
  C.busy = busy;
  function wrapHands() {
    const input = E.input;
    saved = { move: input.move, takeActs: input.takeActs };
    input.move = () => {
      const m = saved.move();
      if (busy()) return { x: 0, y: 0, mode: 'run', k: 0 };
      return { ...m, k: m.k * life.factor };
    };
    input.takeActs = () => {
      const n = saved.takeActs();
      return busy() || J.air ? 0 : n;
    };
  }
  function unwrapHands() {
    if (!saved) return;
    Object.assign(E.input, saved);
    saved = null;
  }

  /*
   * There and back (TUNE.scenes[scene].route: light names, marks, and one { mark, turn: wave } to turn at). C.route()
   * gives the way as points; C.turnAt(point | mark name, wave = 2, r = 1.2) wakes the way back's sleepers when he
   * reaches it (C.on('turn')). A route with a turn in it sets its own turn; the story may set another.
   */
  const where = (n) => {
    if (typeof n === 'object' && n.x != null) return { x: n.x, z: n.z };
    const name = typeof n === 'string' ? n : n.mark;
    const l = L.lights.find((x) => x.name === name);
    if (l) return { x: l.x, z: l.z, light: true, r: lights.find((x) => x.name === name)?.reach ?? l.reach };
    const m = (L.marks || []).find((x) => x.name === name);
    return m ? { x: m.x, z: m.z } : null;
  };
  C.route = () => (SC.route || []).map((n) => ({ ...where(n), name: n.mark ?? n, turn: n.turn ?? 0, talk: n.talk ?? 0 })).filter((p) => p.x != null);
  let turn = null;
  // (watch: seconds he must stand there, looking, before he may turn back; the way back's sleepers rise where they
  // lie as he arrives: C.on('watch') as it begins, C.on('turn') as it ends)
  C.turnAt = (p, wave = 2, r = 1.2, watch = 0) => {
    const q = where(p);
    turn = q ? { ...q, wave, r, watch, left: watch, watching: false } : null;
    return !!turn;
  };
  const rt = (SC.route || []).find((n) => n.turn);
  if (rt) C.turnAt(rt.mark, rt.turn, rt.r ?? 1.2, rt.watch ?? 0);

  // (in a painting the letter keeps to the row he walks on, however deep: 12 m of depth are 30 pixels there, and a
  // player walked past it along the far wall for five minutes, never in its light; proof r10)
  const onRow = () => !!ch.shot && !!TUNE.letter.row;
  // how far along the letter's road a place lies, from its first point (metres)
  const along = (p) => {
    const a = road[0], b = road[road.length - 1];
    return ((p.x - a.x) * (b.x - a.x) + (onRow() ? 0 : (p.z - a.z) * (b.z - a.z))) / (Math.hypot(b.x - a.x, onRow() ? 0 : b.z - a.z) || 1);
  };
  /** Whether he has come to the letter's road's point n (0 the first) or a later one: been in its light there, or,
   *  in a painting, walked past it at whatever depth. (For the story's beats in place of a reach of letter_n.) */
  C.letterMet = (n) => C.lampOn && (lamp.met ?? -1) >= n;

  /** The letter: put at the start of its road (on), or put away (off). */
  C.letter = (on = true) => {
    if (!road.length) return false;
    C.lampOn = on;
    lamp.held = new Set();
    lamp.holdUntil = null;
    lamp.off = !on;
    lampModel.visible = lampPool.visible = on;
    if (on) {
      lamp.i = 0;
      lamp.met = -1;
      lamp.from = lamp.tends = null;
      lamp.walked = false;
      lamp.by = 0;
      lamp.x = road[0].x;
      lamp.z = onRow() ? E.hero.pos.z : road[0].z;
      if (onRow()) {
        // (found just ahead of him on the way it goes, in the picture: at its road's start it hung behind him, off a
        // phone's edge, while the verse said he had found it)
        const ahead = along(E.hero.pos) + 1.7, full = along(road[1] ?? road[0]);
        if (ahead > 0 && ahead < full) lamp.x += Math.sign(road[road.length - 1].x - road[0].x) * ahead;
      }
      lamp.y = road[0].y ?? ground(road[0].x, road[0].z);
      lamp.flying = false;
    }
    return true;
  };

  C.enter = () => {
    C.hud = makeHud({ restUpTo: TUNE.energy.restUpTo });
    wrapHands();
    life.phase = 'awake';
    life.lids = 0;
    life.last = lights.find((l) => !l.moving) ?? null;
    S.reset();
    B.offer();
    if (C.lampOn) C.letter(true);
    // (the safe lights warm the figures near them, the letter and the kinsman's lantern too: the look reads this list
    // every frame, so moving ones and lights put out need nothing more; looks 12-10)
    E.look?.lamps?.(lights);
  };
  /** Takes everything the chase put in the scene out of it again (call after leave, when the scene is done with). */
  C.dispose = () => {
    C.leave();
    if (J.nearAlso) J.nearAlso = null;
    for (const s of S.all) s.root.removeFromParent();
    for (const b of B.bottles) b.g.removeFromParent();
    for (const p of pools) p.removeFromParent();
    for (const g of lanterns) g.removeFromParent();
    lampModel?.removeFromParent();
    lampPool?.removeFromParent();
    for (const c of [...carried]) c.remove();
  };
  C.leave = () => {
    E.look?.lamps?.(null);
    unwrapHands();
    C.hud?.dispose();
    C.hud = null;
    if (life.phase !== 'awake') {
      sleepPose(0);
      life.phase = 'awake';
    }
  };

  const inLight = (x, z) => lights.find((l) => !l.off && Math.hypot(x - l.x, z - l.z) < l.reach) || null;

  /** He wakes at the last light he passed, a little way from the torch, on the side the scene began. */
  function wake() {
    const l = life.last;
    const h = E.hero;
    J.air = false;
    if (l?.ebb) l.holdFull = E.state.t + TUNE.energy.closed + TUNE.energy.open + 3; // (his light stays full while he wakes)
    if (C.lampOn && TUNE.letter.wakes) {
      // (on the road home the letter wakes him, as in the poem: it comes back to where he lies, and he wakes in its
      // light where he fell; it waits a little, then flies on to where it was going)
      lamp.x = h.pos.x;
      lamp.z = h.pos.z;
      lamp.flying = true;
      lamp.restUntil = E.state.t + (TUNE.letter.wakeRest ?? 3);
      h.place(nav(), h.pos.x, h.pos.z, h.facing, h.pos.y);
    } else if (l) {
      const sp = L.spawn ?? ch.spawn ?? { x: l.x, z: l.z + 1 };
      let dx = sp.x - l.x, dz = sp.z - l.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.3) (dx = 0), (dz = 1);
      else (dx /= d), (dz /= d);
      h.place(nav(), l.x + dx * 1.3, l.z + dz * 1.3, Math.atan2(-dx, -dz), l.ground ?? 0);
    } else {
      const sp = ch.spawn;
      h.place(nav(), sp.x, sp.z, sp.facing ?? 0, sp.y ?? 0);
    }
    if (ch.shot && E.shotCam) {
      // (a painter's eye: the frame goes to where he woke; the follow camera would leave the painting behind)
      const c = E.renderer?.domElement;
      E.shotCam.snap(h, c && c.clientHeight ? c.clientWidth / c.clientHeight : E.camera.aspect);
    } else {
      E.cam.yaw = h.facing + Math.PI;
      E.cam.pitch = E.cam.restPitch;
      E.cam.snap(h, ch.blocks);
    }
    S.reset({ keepSated: true, keepWave: true });
    if (C.lampOn && TUNE.letter.wakes) {
      // (it is with him, and goes on from here to the first point of its road still ahead of him)
      const at = along(h.pos);
      const next = road.findIndex((p) => along(p) > at + 0.5);
      lamp.i = next < 0 ? road.length - 1 : next;
      lamp.holdUntil = null;
      lamp.tends = onRow() ? { x: h.pos.x, z: h.pos.z } : null; // (and stays by him until he takes a step)
    } else if (C.lampOn) {
      // (the letter waits for him at the point of its road nearest where he wakes)
      let best = 0, bd = Infinity;
      road.forEach((p, i) => {
        const dd = Math.hypot(p.x - h.pos.x, p.z - h.pos.z);
        if (dd < bd) (bd = dd), (best = i);
      });
      lamp.i = best;
      lamp.x = road[best].x;
      lamp.z = road[best].z;
      lamp.flying = false;
    }
    life.e = Math.max(life.e, T.wake);
  }

  function sleepPose(k) {
    const h = E.hero;
    const kk = k * k * (3 - 2 * k);
    if (sleepAction) {
      for (const n of ['Idle', 'Walk', 'Run', 'Act']) h.actions[n].setEffectiveWeight(h.actions[n].getEffectiveWeight() * (1 - kk));
      if (J.action) J.action.setEffectiveWeight(J.action.getEffectiveWeight() * (1 - kk));
      sleepAction.setEffectiveWeight(kk);
      h.mixer.update(0);
    } else {
      // (a figure with no sleep of its own: he sinks to his knees and over onto his side)
      h.model.rotation.set(kk * 0.25, 0, kk * 1.35);
      h.model.position.set(0, kk * 0.12, 0);
    }
  }

  /* the letter flies its road: it waits at a point until he is in its light, then flies on to the next */
  function flyLamp(dt, t) {
    if (!C.lampOn) return;
    const h = E.hero.pos;
    const LT = TUNE.letter;
    const p = road[lamp.i];
    const dHero = Math.hypot(h.x - lamp.x, h.z - lamp.z);
    // it stops at some points of its road (TUNE.letter.holds): once he is in its ring there, it waits so long while
    // they come and circle, then goes on
    const hs = LT.holds?.[lamp.i];
    if (hs && !lamp.flying && !lamp.held.has(lamp.i) && dHero < lamp.reach * 0.9 && life.phase === 'awake') {
      lamp.held.add(lamp.i);
      lamp.holdUntil = t + hs;
      emit('hold', { i: lamp.i, seconds: hs });
    }
    if (lamp.holdUntil != null && t >= lamp.holdUntil) (lamp.holdUntil = null), emit('go', { i: lamp.i });
    // (TUNE.letter.pace: it waits for him only at its start and at its stops; between them it goes on, at its own
    // speed, and a man too tired to keep up falls out of its light)
    const waitsHere = !LT.pace || lamp.i === 0 || (hs && !lamp.held.has(lamp.i));
    // (from its start, in a painting, it goes only once he walks the way it goes: not while a verse holds him still,
    // nor while he tries the other way)
    const v0 = E.hero.vel;
    // (or once he has walked at all and then stood by it a while, waiting for it)
    if (lamp.i === 0) {
      lamp.from ??= { x: h.x, z: h.z };
      if (Math.hypot(h.x - lamp.from.x, h.z - lamp.from.z) > 0.6) lamp.walked = true;
      lamp.by = lamp.walked && dHero < lamp.reach && Math.hypot(v0.x, v0.z) < 0.2 ? (lamp.by ?? 0) + dt : 0;
    }
    const sets = !onRow() || lamp.i > 0 || lamp.by > 2.5 || along({ x: h.x + v0.x, z: h.z + v0.z }) - along(h) > 0.4;
    const ready = waitsHere ? dHero < lamp.reach * LT.leaveAt && sets : true;
    if (dHero < lamp.reach && life.phase === 'awake') lamp.met = Math.max(lamp.met ?? -1, lamp.flying ? lamp.i - 1 : lamp.i);
    if (onRow()) while (lamp.met < road.length - 1 && along(road[lamp.met + 1]) <= along(h)) lamp.met++; // (walked past it)
    if (lamp.holdUntil == null && !lamp.flying && ready && lamp.i < road.length - 1 && life.phase === 'awake' && !B.drinking) {
      lamp.i++;
      lamp.flying = true;
    }
    if (lamp.flying) {
      const q = road[lamp.i];
      const dx = q.x - lamp.x, dz = onRow() ? 0 : q.z - lamp.z, d = Math.hypot(dx, dz);
      // (it never leaves him far behind: it slows as the gap to him grows, and goes on at his pace when he is with it)
      const lag = Math.max(0, dHero - lamp.reach * 0.5);
      if (lamp.tends && Math.hypot(h.x - lamp.tends.x, h.z - lamp.tends.z) > 0.6) lamp.tends = null;
      const v = lamp.tends || life.phase !== 'awake' || B.drinking || t < (lamp.restUntil ?? 0) ? 0 : LT.pace ? LT.speed : LT.speed * Math.max(0.35, 1 - lag / (lamp.reach * 1.5));
      const step = Math.min(d, v * dt);
      if (d > 1e-4) {
        lamp.x += (dx / d) * step;
        lamp.z += (dz / d) * step;
      }
      if (d - step < 0.05) lamp.flying = false;
    }
    if (onRow() && life.phase === 'awake') lamp.z += Math.max(-LT.row * dt, Math.min(LT.row * dt, h.z - lamp.z));
    const gy = ground(lamp.x, lamp.z, (p?.y ?? lamp.y) + 2);
    lamp.y = gy;
    lampModel.position.set(lamp.x, gy + LT.height + Math.sin(t * 2.1) * 0.06, lamp.z);
    lampModel.rotation.y = Math.atan2(h.x - lamp.x, h.z - lamp.z) + Math.sin(t * 1.3) * 0.25;
    lampModel.rotation.z = Math.sin(t * 3.4) * 0.12;
    lampPool.position.set(lamp.x, gy + 0.03, lamp.z);
    const f = 1 + 0.03 * Math.sin(t * 5.3);
    if (lampPool.isSprite) lampPool.scale.set(lamp.reach * 2.1 * f, lamp.reach * 1.4 * f, 1);
    else lampPool.scale.set(f, f, f);
  }

  /** Whether a sleeper is in the picture (its chest inside the frame, a little in from the edge). */
  const _v = new THREE.Vector3();
  const seen = (s) => {
    if (!TUNE.sleeper.seenFirst) return true;
    _v.set(s.at.x, s.at.y + TUNE.sleeper.height * 0.6, s.at.z).project(E.camera);
    const m = TUNE.sleeper.inFrame;
    return _v.z > -1 && _v.z < 1 && Math.abs(_v.x) < m && Math.abs(_v.y) < m;
  };
  C.seen = seen;
  /** Sleepers in the picture or not: the chapter keeps them away by day and brings them as the dark comes. */
  C.present = (on = true) => (S.present(on), B.present(on));
  /** The lamps' glows on the ground lit or out (by day: they no longer lie in ch.scene when laid in the ink, so a
   *  walk of the scene for 'light_halo' misses them). C.glows() tells whether they are lit. */
  C.glows = (on) => {
    if (on === undefined) return lights.some((l) => l.halo?.visible);
    for (const l of lights) if (l.halo) l.halo.visible = !!on;
  };

  /* a light someone carries (the lead, 12-10: the kinsman "is awake too", and his small lantern keeps them off him
   * like a lamp, a safe stop on a dark way). It follows `follow`: an Object3D (its world place), a function giving
   * { x, z }, or a still { x, z }. A moving light: he never wakes at it, and it never counts as the last he passed.
   *   const k = C.carry('kinsman', kin.root, { reach: 1.8 });   k.show(on)   k.follow(obj)   k.remove()
   */
  const carried = [];
  const wp = new THREE.Vector3();
  C.carry = (name, follow, { reach = TUNE.light.carried ?? 1.8, on = true } = {}) => {
    const l = { name, x: 0, z: 0, y: 0, reach, off: !on, moving: true, carried: true };
    const pool = ch.shot ? halo(reach, { color: [255, 226, 170], strength: 0.45 }) : lightPool(reach, { color: [255, 228, 175], rim: [255, 244, 215], strength: 0.8 });
    pool.visible = on;
    if (ch.shot) layGlow(pool);
    else scene.add(pool);
    lights.push(l);
    const c = { light: l, pool, from: follow };
    const place = () => {
      const f = c.from;
      const p = !f ? null : f.isObject3D ? (f.updateWorldMatrix?.(true, false), f.getWorldPosition(wp)) : typeof f === 'function' ? f() : f;
      if (!p) return;
      l.x = p.x;
      l.z = p.z;
      l.y = nav().nearest?.(p.x, p.z, p.y ?? 0)?.y ?? p.y ?? 0;
      pool.position.set(l.x, l.y + 0.03, l.z);
    };
    c.place = place;
    c.show = (v = true) => ((l.off = !v), (pool.visible = v), place());
    c.follow = (f) => ((c.from = f), place());
    c.remove = () => {
      pool.removeFromParent();
      const i = lights.indexOf(l);
      if (i >= 0) lights.splice(i, 1);
      carried.splice(carried.indexOf(c), 1);
    };
    place();
    carried.push(c);
    return c;
  };
  // (a scene may give someone his light from the start: TUNE.scenes[scene].company = { mark, reach, from: 'watch' });
  // it stands at the mark, lit when the turn's watch begins, until the chapter hands it a figure with C.company.follow)
  if (SC.company) {
    const at = (L.marks || []).find((m) => m.name === SC.company.mark);
    if (at) {
      C.company = C.carry(SC.company.mark, { x: at.x, z: at.z, y: at.y ?? 0 }, { reach: SC.company.reach, on: !SC.company.from });
      if (SC.company.from) C.on(SC.company.from, () => C.company.show(true));
    }
  }

  C.update = (dt) => {
    const h = E.hero;
    const t = E.state.t;
    J.blocked = busy(); // (no jump while he drinks or sleeps)
    flyLamp(dt, t);
    for (const c of carried) if (!c.light.off) c.place();

    const lit = inLight(h.pos.x, h.pos.z);
    if (lit && !lit.moving) life.last = lit;
    if (turn && life.phase === 'awake' && Math.hypot(h.pos.x - turn.x, h.pos.z - turn.z) < turn.r) {
      if (!turn.watching) (turn.watching = true), S.rouse(turn.wave), emit('watch', turn);
      turn.left -= dt;
      if (turn.left <= 0) {
        emit('turn', turn);
        turn = null;
      }
    }
    if (J.air && J.tookOff === t) life.free = t + TUNE.jump.shakeOff; // (a jump shakes off whoever holds him)
    if (J.fellAt === t) emit('fell');
    const asleep = life.phase !== 'awake';
    const touchesBefore = S.touches;
    const holding = S.update(dt, {
      t,
      free: life.free ?? 0,
      hero: { x: h.pos.x, y: h.pos.y, z: h.pos.z, feet: J.feet, asleep, unseen: C.dressed },
      seen,
      // (only the letter's stops call them in: at a turn the way back's sleepers rise where they lie, on his way,
      // so that the way back is barred in front of him and not crowded behind)
      rally: C.lampOn && lamp.holdUntil != null ? TUNE.letter.rally : 0,
      // (TUNE.scenes[scene].hides: in a light he is hidden from those not already hunting him; they wait, awake)
      hides: !!SC.hides,
      onTouch: () => (life.e -= T.touch),
    });
    if (S.touches > touchesBefore) emit('touch');

    // energy
    if (!asleep) {
      life.e -= T.drain * Math.min(holding, T.drainMost ?? Infinity) * dt;
      if (lit && !holding && life.e < T.restUpTo) life.e = Math.min(T.restUpTo, life.e + T.restInLight * dt);
      if (B.drinking) {
        const D = TUNE.bottle.drink, bt = B.t;
        const goal = Math.min(1, (life.drinkFrom ?? life.e) + TUNE.bottle.gives);
        if (bt > D * 0.2) life.e = Math.min(goal, Math.max(life.e, (life.drinkFrom ?? 0) + (goal - (life.drinkFrom ?? 0)) * Math.min(1, (bt - D * 0.2) / (D * 0.65))));
      }
      life.e = Math.max(0, Math.min(1, life.e));
      if (life.e <= 0) {
        life.phase = 'sink';
        life.pt = 0;
        life.sleeps++;
        life.slept = t;
        emit('sleep');
      }
    }
    const heavy = life.e >= T.heavyBelow ? 1 : T.heaviest + (1 - T.heaviest) * (life.e / T.heavyBelow);
    life.factor = heavy * (holding ? T.held : 1);

    B.update(dt);

    // asleep: he sinks, the picture closes, he wakes at the last light
    let lids = 0;
    if (life.phase !== 'awake') {
      life.pt += dt;
      if (life.phase === 'sink') {
        const k = Math.min(1, life.pt / T.sink);
        sleepPose(k);
        lids = Math.max(0, (k - 0.35) / 0.65);
        if (k >= 1) (life.phase = 'shut'), (life.pt = 0);
      } else if (life.phase === 'shut') {
        lids = 1;
        sleepPose(1);
        if (life.pt >= T.closed) {
          wake();
          sleepPose(0);
          h.model.rotation.set(0, 0, 0);
          h.model.position.set(0, 0, 0);
          if (sleepAction) sleepAction.setEffectiveWeight(0);
          life.phase = 'open';
          life.pt = 0;
        }
      } else if (life.phase === 'open') {
        const k = Math.min(1, life.pt / T.open);
        lids = 1 - k * k * (3 - 2 * k);
        if (k >= 1) {
          life.phase = 'awake';
          life.woke = t;
          // (a little time before any may take hold of him again: woken among them he was drained again before he
          // could take a step; play, 12-14)
          life.free = Math.max(life.free ?? 0, t + (T.wakeGrace ?? 0));
          emit('wake');
        }
      }
    }
    // the light pools breathe a little with their flames; an ebbing lamp's swells and shrinks in its own time
    lights.forEach((l, i) => {
      if (l.moving) return;
      if (l.ebb) {
        const k = 0.5 + 0.5 * Math.sin((t / l.ebb.period) * Math.PI * 2 + l.ebb.phase);
        const kk = t < (l.holdFull ?? -1) ? 1 : k * k * (3 - 2 * k);
        l.reach = l.ebb.min + (l.ebb.max - l.ebb.min) * kk;
      }
      if (!l.pool) return;
      const k = l.reach / (l.full ?? l.reach);
      const f = k * (1 + 0.015 * Math.sin(t * 9.1 + i * 2));
      l.pool.scale.set(f, f, f);
      if (l.halo) {
        const R = l.full ?? l.reach, g = 1 + 0.04 * Math.sin(t * 7.3 + i * 1.7) + 0.025 * Math.sin(t * 12.1 + i);
        l.halo.scale.set(R * 2.1 * k * g, R * 1.4 * k * g, 1);
      }
    });
    if (C.hud) {
      C.hud.energy(life.e);
      C.hud.edges(Math.min(1, Math.max(0, 1 - life.e / T.heavyBelow)) * 0.95);
      C.hud.lids(lids);
      // (on the closed eyes a word: he sleeps; and as they open, he wakes (the letter's word, in the poem, is
      // "awake"). Without it a sleep among them read as the game stopped: play and proof, 12-14)
      const sw = life.phase === 'shut' ? ['asleep', Math.min(1, life.pt / 0.3)] : life.phase === 'open' ? ['awake', 1 - life.pt / T.open] : life.phase === 'sink' ? ['asleep', Math.max(0, (life.pt / T.sink - 0.6) / 0.4)] : [null, 0];
      C.hud.sleepWord(sw[0], sw[1]);
      C.hud.words(!!B.drinking, t);
    }
    life.lids = lids;
  };

  C.state = () => ({
    energy: +life.e.toFixed(3),
    phase: life.phase,
    lids: +(life.lids ?? 0).toFixed(3),
    last: life.last?.name ?? null,
    sleeps: life.sleeps,
    factor: +life.factor.toFixed(3),
    holding: S.holding,
    touches: S.touches,
    drinking: !!B.drinking,
    drunk: B.drunk,
    dressed: C.dressed,
    letter: C.lampOn ? { i: lamp.i, of: road.length, x: +lamp.x.toFixed(2), z: +lamp.z.toFixed(2), flying: !!lamp.flying, holding: lamp.holdUntil != null, met: lamp.met ?? -1 } : null,
    wave: S.wave,
    turnAt: turn ? { x: +turn.x.toFixed(2), z: +turn.z.toFixed(2), watching: turn.watching, left: +Math.max(0, turn.left).toFixed(1) } : null,
    words: !!C.hud?.wordsShowing,
  });
  return C;
}
