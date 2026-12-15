/*
 * The sleepers' test place (?at=sleepers): the jump, the four kinds of sleeper, his energy and the bottles, all in one
 * small place so every rule can be tried in a minute. NOT a level: its sign says so. The rules are SCRIPT.md's block
 * "The sleepers, his energy and the bottles"; every number that sets the feel is in ../sleepers/tune.js; the place is
 * ../sleepers/testground.js (a map of it is at its head).
 *
 * It is built on the same two calls a chapter of the story makes (so what is tried here is what plays):
 *   ../sleepers/jump.js addJump (his jump) and ../sleepers/chase.js makeChase (the sleepers, energy, bottles, lights,
 *   his sleep, the dress and the letter's ring). No file of the engine is changed for any of it.
 *
 *   &dress    he wears their dress: the sleepers pass him by
 *   &letter   the letter flies ahead of him as his lamp, along a road from the first light to the last
 *   &eye=side | front   seen from one fixed eye, as a scene is (the engine's `shot`, web/BUILD.md "A scene as a
 *             shot"): side, from across the place, far off and above; front, from beyond its north end, the way coming
 *             at us. Without it, the engine's follow camera (the checks use that)
 *
 * Debug handle: __g.sleepers (state(), energy(v), jump(), at(name), dress(on), letter(on), S, B, J, C).
 */
import * as THREE from 'three/webgpu';
import { makeNav } from '../nav.js';
import { makeDaylight } from '../light.js';
import { TUNE } from '../sleepers/tune.js';
import { LAYOUT, buildTestGround } from '../sleepers/testground.js';
import { addJump } from '../sleepers/jump.js';
import { makeChase } from '../sleepers/chase.js';

const SIGN = 'TEST PLACE: THE SLEEPERS — NOT A LEVEL';

/** A torch: a stone, a post, a flame, and its light lying on the ground. */
function torch(scene, M, l) {
  const g = new THREE.Group();
  g.name = 'torch';
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.42, 0.32, 10), M.stone);
  base.position.y = 0.16;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.75, 8), M.wood);
  post.position.y = 1.0;
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 0.16, 10), M.wood);
  cup.position.y = 1.9;
  for (const o of [base, post, cup]) (o.castShadow = true), (o.receiveShadow = true);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 10), new THREE.MeshBasicMaterial({ color: 0xffc56a }));
  flame.position.y = 2.12;
  const core = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 8), new THREE.MeshBasicMaterial({ color: 0xfff3cf }));
  core.position.y = 2.06;
  g.add(base, post, cup, flame, core);
  // the light on the ground: warm, plainly edged, so you can see where the sleepers will not come
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(255,214,140,0.62)');
  gr.addColorStop(0.6, 'rgba(255,205,130,0.38)');
  gr.addColorStop(0.9, 'rgba(255,196,120,0.3)');
  gr.addColorStop(0.955, 'rgba(255,230,170,0.62)');
  gr.addColorStop(1, 'rgba(255,200,120,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const R = TUNE.light.radius;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(R * 1.02, 48), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  disc.name = 'torch_light';
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.025;
  disc.renderOrder = 2;
  g.add(disc);
  g.position.set(l.x, 0, l.z);
  scene.add(g);
  return { flame, core, disc };
}

export default function makeSleepersPlace(E) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x4f5660);
  const ch = {
    name: 'sleepers',
    scene,
    blocks: [],
    walkMesh: null,
    spawn: { ...LAYOUT.spawn },
    light: null,
    floor: null,
    nav: null,
    lights: LAYOUT.lights.map((l) => ({ ...l })),
  };
  let J = null, C = null;
  // the fixed eyes: each takes in the whole place in its full frame; the engine slides a window of it after him
  const EYES = {
    side: { eye: [24, 7.5, -6], target: [0, 0, -6], fov_h: 92, shift: [0, 0] },
    front: { eye: [3, 8.5, -44], target: [0, 0, -6], fov_h: 76, shift: [0, 0] },
  };
  const eye = EYES[E.params.get('eye')];
  if (eye) ch.shot = eye;

  ch.load = async () => {
    const built = buildTestGround(scene);
    ch.walkMesh = built.walk;
    ch.blocks = built.blocks;
    ch.floor = ch.nav = makeNav(built.walk);
    built.walk.visible = false;
    built.walk.position.y += 0.02;
    ch.M = built.M;
    // (the torches are drawn whole here, light and all: a painted scene's torches are painted, and the chase draws
    // only their light on the ground)
    ch.torches = ch.lights.map((l) => torch(scene, built.M, l));
    ch.light = makeDaylight(scene, { size: 16, sun: 1.5, sky: 0.7, skyColor: 0xb9c4d4, groundColor: 0x4a4640 });
    J = await addJump(E, ch, { gaps: LAYOUT.gaps });
    if (J.moves) ch.jumpMove = J.moves;
    C = await makeChase(E, ch, { lights: ch.lights, sleepers: LAYOUT.sleepers, bottles: LAYOUT.bottles, road: LAYOUT.road }, { jump: J, pools: false });
    ch.C = C;
  };

  ch.enter = () => {
    E.ui.banner(SIGN);
    J.enter();
    C.enter();
    C.dressed = E.params.has('dress');
    C.letter(E.params.has('letter'));
    window.__g && (window.__g.sleepers = handle);
  };
  ch.leave = () => {
    E.ui.banner(null);
    C.leave();
    J.leave();
    E.hero.model.rotation.set(0, 0, 0);
    E.hero.model.position.set(0, 0, 0);
  };

  ch.update = (dt) => {
    if (!J) return;
    J.update(dt);
    C.update(dt);
    // the torches flicker a little
    const t = E.state.t;
    for (const [i, tc] of (ch.torches || []).entries()) {
      const f = 1 + 0.08 * Math.sin(t * 9.1 + i * 2) + 0.05 * Math.sin(t * 14.3 + i);
      tc.flame.scale.set(1, f, 1);
      tc.core.scale.set(1, 2 - f, 1);
    }
  };

  /* debug handle: __g.sleepers */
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
    get hud() {
      return C.hud;
    },
    get life() {
      return C.life;
    },
    floors: () => J.floors,
    jump: () => J.request(),
    energy: (v) => (v === undefined ? C.energy : (C.energy = v)),
    dress: (on = true) => (C.dressed = on),
    letter: (on = true) => C.letter(on),
    /** Puts him at a named spot: a light's name. */
    at(name) {
      const l = ch.lights.find((x) => x.name === name);
      if (l) return window.__g.tp(l.x, l.z + 1.3, Math.PI);
      return null;
    },
    state: () => ({
      ...C.state(),
      air: J.air,
      feet: +J.feet.toFixed(3),
      y: +E.hero.pos.y.toFixed(3),
      jumps: J.jumps,
      fell: J.fell,
      jumpMove: ch.jumpMove ?? null,
      jumpUsed: J.move ?? null, // (which move the last jump took: stand or run)
      figure: C.S.figure,
      jumpButton: !!J.buttonShowing,
      sleepers: C.S.all.map((s) => ({ kind: s.kind, state: s.state, x: +s.at.x.toFixed(2), y: +s.at.y.toFixed(2), z: +s.at.z.toFixed(2), speed: +s.speed.toFixed(2) })),
    }),
  };
  return ch;
}
