/*
 * People (and the bird): figures that stand, turn to watch him, walk a path of marks, wait, carry and hand things.
 * The cast session's figures are GLBs on Mixamo's skeleton in assets/cast/<who>.glb; they get the same captured moves
 * the prince has (moves.js fits them to any figure). Until a figure's file lands, the prince's own body in dark ink
 * stands in for it, scaled to the person's height, and the scene is flagged (`standins`): never in a judged frame.
 *
 *   const cast = makeCast(E, { scene, nav, have })       have: the file names in assets/cast/ (story.js lists them)
 *   const p = await cast.add({ id, who, at: { x, z, y?, facing }, tall, variant, face: 'hero' | null, idle })
 *       (tall: cast.json's painted_tall for the place wins; the file is scaled by tall / its own height)
 *   p.walkTo({ x, z }, { speed, run }) -> Promise          (game time; resolves on arrival)
 *   p.path([{ x, z }, ...], o) -> Promise
 *   p.face('hero' | { x, z } | angle); p.hold(object3d) / p.drop(); p.show(on); p.root, p.pos
 *   cast.bird(at) -> { root, flyTo({ x, y, z }, sec) -> Promise, perch(), update }
 *   cast.update(dt); cast.dispose(); cast.standins; cast.get(id)
 */
import * as THREE from 'three/webgpu';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';
import { loadMoves, fitMoves } from './moves.js';
import { paperEntry, makePaper } from './paper.js';
import { folkFile, addFolk } from './folk.js';

let movesOnce = null; // (the captured moves, loaded once for every figure of every scene)
let castOnce = null; // (assets/cast/cast.json: each figure's own height, painted heights, looks, and whether judged)
const castInfo = () =>
  (castOnce ??= fetch('assets/cast/cast.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : {}))
    .then((j) => Object.fromEntries((j.figures || []).map((f) => [f.who, f])))
    .catch(() => ({})));

const paperOnly = new URLSearchParams(location.search).has('paper');
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

const bodies = new Set(); // (the folk_*.glb the game has, from the first listing: a special scene makes a cast of its own with no listing)

export function makeCast(E, { scene, nav, have = [] }) {
  for (const f of have) if (f.startsWith('folk_')) bodies.add(f);
  const people = new Map();
  const birds = [];
  const waiters = [];
  const t = () => E.state.t;
  const until = (fn) => new Promise((resolve) => waiters.push({ fn, resolve }));
  const ink = new THREE.MeshStandardMaterial({ color: 0x1d1b19, roughness: 1, name: 'figure_standin' });
  let standins = 0;

  async function body(who) {
    const file = `${who}.glb`;
    const info = (await castInfo())[who];
    // (a figure the cast session has not yet passed stays a flagged stand-in: no unjudged look in a judged frame)
    if (have.includes(file) && info?.passed !== false) {
      try {
        const g = await E.loadGLB(`assets/cast/${file}`);
        const model = g.scene;
        movesOnce ??= loadMoves();
        const fit = fitMoves(model, await movesOnce);
        const clips = { ...Object.fromEntries(g.animations.map((c) => [c.name, c])), ...(fit?.clips || {}) };
        return { model, clips, own: true, speed: fit?.speed, info };
      } catch (e) {
        console.warn(`cast: assets/cast/${file} would not load; a stand-in takes its place`, e);
      }
    }
    // the prince's own body in dark ink: a stand-in, flagged
    standins++;
    const model = cloneSkinned(E.hero.model);
    model.traverse((o) => {
      if (o.isMesh) {
        o.material = ink;
        o.castShadow = true;
        o.frustumCulled = false;
      }
    });
    model.position.set(0, 0, 0);
    model.rotation.set(0, 0, 0);
    return { model, clips: E.hero.clips, own: false, speed: E.hero.nat };
  }

  // into the engine's depth-tested layer for standing figures when the looks session has it (E.ink.stand: behind
  // the prince and the places' hide* shapes when they are behind them), else into the scene
  const put = (obj) => (E.ink?.stand ? E.ink.stand(obj) : scene.add(obj));

  /** How tall a figure of the cast stands in this place (paper or with a real body). */
  function cardTall(entry, o, where) {
    let tall = entry?.painted_tall?.[where] ?? entry?.height ?? o.tall ?? 1.6;
    // (a look with its own height, as a child among grown townsfolk: that height, in this painting's scale)
    const own = entry?.looks?.[o.variant]?.height;
    if (own) tall = own * (entry.painted_tall?.[where] ? tall / (entry.height ?? 1.7) : 1);
    // (a chapter that sizes a figure against him on screen says so: tallExact wins over the file's heights)
    return o.tallExact || tall;
  }

  /** A paper figure (paper.js) with the same calls as a 3D one: walkTo, path, face, place, hold, drop, show, pose, answer. */
  async function addPaper(o, entry) {
    const where = E.chapter?.placeName ?? E.chapter?.name;
    const tall = cardTall(entry, o, where);
    const P = await makePaper(E, entry, o, tall);
    const root = P.root;
    root.name = 'person_' + o.id;
    root.userData.tall = tall; // (the act word sits just over this head: a card's box has empty paper above it)
    put(root);
    if (P.shadow) (E.ink?.under ? E.ink.under(P.shadow) : scene.add(P.shadow)); // (its ground smudge, under every figure)
    const p = { id: o.id, who: o.who, root, pos: root.position, facing: o.at?.facing ?? 0, faceTo: o.face ?? null, moving: null, held: null, speed: 0, standin: false, paper: P };
    const place = (x, z, y) => {
      // (a seated card keeps its mark's own height: the king on his throne's seat, not on the dais below; cast-r17)
      if (o.pose === 'seated' && y != null) return void root.position.set(x, y, z);
      const at = nav?.nearest?.(x, z, y ?? 0);
      const ny = at && (y == null || Math.abs(at.y - y) < 0.8) ? at.y : y ?? 0;
      root.position.set(x, ny, z);
    };
    place(o.at?.x ?? 0, o.at?.z ?? 0, o.at?.y);
    p.walkTo = (to, opt = {}) => {
      p.moving = { to: { x: to.x, z: to.z }, run: !!opt.run, speed: opt.speed ?? (opt.run ? 2.2 : 1.0) };
      return until(() => !p.moving);
    };
    p.path = async (pts, opt) => {
      for (const q of pts) await p.walkTo(q, opt);
    };
    p.face = (f) => (p.faceTo = f);
    p.place = (x, z, facing) => {
      place(x, z);
      if (facing != null) p.facing = facing;
      p.moving = null;
    };
    p.hold = (obj) => {
      p.held = obj;
      obj.position.set(0.18 * tall, tall * 0.5, 0.03);
      P.root.children[0].add(obj); // (in the card's own turn, just before it)
    };
    p.drop = () => {
      const h = p.held;
      p.held = null;
      h?.removeFromParent();
      return h;
    };
    p.show = (on) => (root.visible = on);
    p.pose = (name) => P.setPose(name);
    p.answer = () => P.answer();
    p.update = (dt) => {
      if (p.moving) {
        const dx = p.moving.to.x - root.position.x;
        const dz = p.moving.to.z - root.position.z;
        const d = Math.hypot(dx, dz);
        const step = p.moving.speed * dt;
        if (d <= Math.max(0.05, step)) {
          place(p.moving.to.x, p.moving.to.z, root.position.y);
          p.moving = null;
        } else {
          place(root.position.x + (dx / d) * step, root.position.z + (dz / d) * step, root.position.y);
          p.facing = Math.atan2(dx, dz);
        }
      } else if (p.faceTo) {
        if (p.faceTo === 'hero') p.facing = Math.atan2(E.hero.pos.x - root.position.x, E.hero.pos.z - root.position.z);
        else if (typeof p.faceTo === 'number') p.facing = p.faceTo;
        else if (p.faceTo.x != null) p.facing = Math.atan2(p.faceTo.x - root.position.x, p.faceTo.z - root.position.z);
      }
      p.speed = p.moving ? p.moving.speed : 0;
      P.update(dt, { moving: !!p.moving, speed: p.speed, facing: p.facing });
    };
    people.set(o.id, p);
    return p;
  }

  async function add(o) {
    const who = o.who || o.id;
    const entry = paperEntry(who, (await castInfo())[who], have);
    // (one with a real body, folk.js, stands in place of the paper one; ?paper=1 lays the paper ones, to compare)
    const real = paperOnly ? null : folkFile(who, o.body ?? o.variant, [...bodies]);
    if (real) {
      try {
        const where = E.chapter?.placeName ?? E.chapter?.name;
        const p = await addFolk({ E, scene, nav, until }, o, real, o.tallExact ?? (who === 'guide' ? entry?.painted_tall?.[where] ?? o.tall ?? 1.75 : cardTall(entry, o, where)));
        people.set(o.id, p);
        return p;
      } catch (e) {
        console.warn(`cast: ${real} would not stand; the paper ${who} takes its place`, e);
      }
    }
    if (entry) {
      try {
        return await addPaper(o, entry);
      } catch (e) {
        console.warn(`cast: the paper ${who} would not stand; a stand-in takes its place`, e);
      }
    }
    const b = await body(who);
    const root = new THREE.Group();
    root.name = 'person_' + o.id;
    root.add(b.model);
    // its height in this painting (cast.json's painted_tall for the place) or the scene's, over its own in the file
    const info = b.info ?? (await castInfo())[o.who || o.id];
    const where = E.chapter?.placeName ?? E.chapter?.name;
    const tall = info?.painted_tall?.[where] ?? o.tall ?? 1.6;
    const s = tall / (b.own ? info?.height ?? 1.7 : E.hero.height);
    b.model.scale.setScalar(s);
    // one of its looks (var_<name> nodes): the one asked for, else the first
    if (b.own) {
      const vars = [];
      b.model.traverse((n) => n.name?.startsWith('var_') && vars.push(n));
      if (vars.length) {
        const want = o.variant ? `var_${o.variant}` : vars[0].name;
        for (const n of vars) n.visible = n.name === want;
      }
    }
    scene.add(root);
    const mixer = new THREE.AnimationMixer(b.model);
    const A = {};
    for (const n of ['Idle', 'Walk', 'Run']) {
      if (!b.clips[n]) continue;
      A[n] = mixer.clipAction(b.clips[n]);
      A[n].play();
      A[n].setEffectiveWeight(n === 'Idle' ? 1 : 0);
    }
    const nat = { walk: (b.speed?.walk || 1.1) * s, run: (b.speed?.run || 3) * s };
    const p = {
      id: o.id,
      who: o.who,
      root,
      pos: root.position,
      facing: o.at?.facing ?? 0,
      faceTo: o.face ?? null,
      moving: null, // { to, speed, run }
      held: null,
      speed: 0,
      standin: !b.own,
      w: { Idle: 1, Walk: 0, Run: 0 },
      mixer,
    };
    const place = (x, z, y) => {
      // (a seated figure keeps its mark's own height: the king on his throne is not dropped to the walk below; places A)
      if (o.pose === 'seated' && y != null) return void root.position.set(x, y, z);
      const at = nav?.nearest?.(x, z, y ?? 0);
      // (over a gap or a channel a figure strides across: it keeps its height rather than dropping in)
      const ny = at && (y == null || Math.abs(at.y - y) < 0.8) ? at.y : y ?? 0;
      root.position.set(x, ny, z);
    };
    place(o.at?.x ?? 0, o.at?.z ?? 0, o.at?.y);
    root.rotation.y = p.facing;
    p.walkTo = (to, opt = {}) => {
      p.moving = { to: { x: to.x, z: to.z }, run: !!opt.run, speed: opt.speed ?? (opt.run ? 2.6 : 1.1) * Math.max(1, s * 0.8) };
      return until(() => !p.moving);
    };
    p.path = async (pts, opt) => {
      for (const q of pts) await p.walkTo(q, opt);
    };
    p.face = (f) => (p.faceTo = f);
    p.place = (x, z, facing) => {
      place(x, z);
      if (facing != null) (p.facing = facing), (root.rotation.y = facing);
      p.moving = null;
    };
    p.hold = (obj) => {
      p.held = obj;
      obj.position.set(0, tall * 0.55, 0.32);
      root.add(obj);
    };
    p.drop = () => {
      const h = p.held;
      p.held = null;
      h?.removeFromParent();
      return h;
    };
    p.show = (on) => (root.visible = on);
    p.update = (dt) => {
      let want = 0;
      if (p.moving) {
        const dx = p.moving.to.x - root.position.x;
        const dz = p.moving.to.z - root.position.z;
        const d = Math.hypot(dx, dz);
        const step = p.moving.speed * dt;
        if (d <= Math.max(0.05, step)) {
          place(p.moving.to.x, p.moving.to.z, root.position.y);
          p.moving = null;
        } else {
          place(root.position.x + (dx / d) * step, root.position.z + (dz / d) * step, root.position.y);
          p.facing += wrap(Math.atan2(dx, dz) - p.facing) * (1 - Math.exp(-dt * 8));
          want = p.moving.speed;
        }
      } else if (p.faceTo) {
        let a = null;
        if (p.faceTo === 'hero') a = Math.atan2(E.hero.pos.x - root.position.x, E.hero.pos.z - root.position.z);
        else if (typeof p.faceTo === 'number') a = p.faceTo;
        else if (p.faceTo.x != null) a = Math.atan2(p.faceTo.x - root.position.x, p.faceTo.z - root.position.z);
        if (a != null) p.facing += wrap(a - p.facing) * (1 - Math.exp(-dt * 3));
      }
      root.rotation.y = p.facing;
      p.speed += (want - p.speed) * (1 - Math.exp(-dt * 8));
      const run = p.moving?.run;
      const tw = { Idle: p.speed < 0.1 ? 1 : 0, Walk: p.speed >= 0.1 && !run ? 1 : 0, Run: p.speed >= 0.1 && run ? 1 : 0 };
      for (const n in A) {
        p.w[n] += (tw[n] - p.w[n]) * (1 - Math.exp(-dt * 6));
        A[n].setEffectiveWeight(p.w[n]);
      }
      if (A.Walk) A.Walk.timeScale = Math.max(0.3, p.speed / nat.walk);
      if (A.Run) A.Run.timeScale = Math.max(0.3, p.speed / nat.run);
      mixer.update(dt);
    };
    people.set(o.id, p);
    return p;
  }

  /** The bird: a small ink bird that flaps from perch to perch ahead of him (chapter 1). */
  function bird(at) {
    const root = new THREE.Group();
    root.name = 'bird';
    const m = new THREE.MeshStandardMaterial({ color: 0x1a1816, roughness: 1, side: THREE.DoubleSide, name: 'figure_bird' });
    const bodyM = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), m);
    bodyM.scale.set(0.8, 0.8, 1.6);
    const wings = [-1, 1].map((sd) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.06, sd * 0.26, 0, -0.02, 0, 0, -0.08], 3));
      g.computeVertexNormals();
      const w = new THREE.Mesh(g, m);
      root.add(w);
      return w;
    });
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 4), m);
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -0.14;
    root.add(bodyM, tail);
    root.position.set(at.x, at.y ?? 0.6, at.z);
    scene.add(root);
    const b = { root, flight: null, perched: true, ph: 0 };
    b.flyTo = (to, sec = 1.2) => {
      b.flight = { from: root.position.clone(), to: new THREE.Vector3(to.x, to.y ?? 0.6, to.z), t0: t(), sec };
      b.perched = false;
      return until(() => !b.flight);
    };
    b.update = (dt) => {
      if (b.flight) {
        const f = b.flight;
        const k = Math.min(1, (t() - f.t0) / f.sec);
        const e = k * k * (3 - 2 * k);
        root.position.lerpVectors(f.from, f.to, e);
        root.position.y += Math.sin(Math.PI * k) * 0.9;
        root.rotation.y = Math.atan2(f.to.x - f.from.x, f.to.z - f.from.z);
        if (k >= 1) (b.flight = null), (b.perched = true);
      }
      b.ph += dt * (b.perched ? 2 : 16);
      const a = b.perched ? 0.15 + 0.08 * Math.sin(b.ph) : Math.sin(b.ph) * 0.9;
      wings[0].rotation.z = -a;
      wings[1].rotation.z = a;
    };
    // the painted bird (cast.json's paper bird): its wing pictures cycled, in place of the ink shape
    castInfo().then(async (info) => {
      const entry = paperEntry('bird', info.bird, have);
      if (!entry) return;
      const P = await makePaper(E, entry, { pose: 'glide' }, entry.height ?? 0.25);
      for (const c of root.children) c.visible = false;
      P.root.position.set(0, 0, 0);
      root.add(P.root);
      const has = (k) => !!P.poses[k];
      const flap = ['up', 'mid', 'down', 'mid'].filter(has);
      const rest = ['folded', 'glide', 'mid'].find(has);
      let dir = 0;
      const old = b.update;
      b.update = (dt) => {
        old(dt);
        if (b.flight) dir = Math.atan2(b.flight.to.x - b.flight.from.x, b.flight.to.z - b.flight.from.z);
        P.root.rotation.y = -root.rotation.y; // (the card turns itself to the eye)
        if (b.flight && flap.length) P.setPose(flap[Math.floor(b.ph * 0.9) % flap.length]);
        else if (rest) P.setPose(rest);
        P.update(dt, { moving: false, facing: dir });
      };
    }).catch((e) => console.warn('cast: the paper bird would not load', e));
    birds.push(b);
    return b;
  }

  return {
    add,
    bird,
    get: (id) => people.get(id),
    get standins() {
      return standins;
    },
    get all() {
      return [...people.values()];
    },
    update(dt) {
      for (const p of people.values()) p.update(dt);
      for (const b of birds) b.update(dt);
      for (let i = waiters.length - 1; i >= 0; i--) if (waiters[i].fn()) waiters.splice(i, 1)[0].resolve();
    },
    dispose() {
      for (const p of people.values()) p.root.removeFromParent(), p.paper?.shadow?.removeFromParent(), p.gone?.();
      for (const b of birds) b.root.removeFromParent();
      people.clear();
      birds.length = 0;
    },
  };
}
