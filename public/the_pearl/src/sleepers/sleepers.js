/*
 * The sleepers (SCRIPT.md): people of the dark places who fell asleep long ago. Drawn to anyone awake; their touch
 * pulls him toward their own sleep. Nobody fights them: he gets past them. Four kinds, by how they move (TUNE.kinds):
 * the walker (slow), the runner (fast in a short burst, then tired), the crawler (low and slow: jump it), the fast
 * crawler (low and quick: jump it at the right moment).
 *
 *   const S = await makeSleepers(E, { scene, nav, lights, list })      list: [{ kind, x, z, facing }]
 *                              lights: [{ x, z, reach? }]: read each step, so one may move (the letter's ring)
 *   S.update(dt, { free })     once a step; free: game time until which none may take hold (after he jumps)
 *   S.holding                  how many hold him now; S.touches: how many times one took hold
 *   S.reset({ keepSated })     all back where they began, resting (when he wakes: keepSated, so that those that
 *                              hunted him to sleep still let him be a while)
 *   S.all                      [{ kind, state, at, root, ... }]
 *
 * The figure: assets/chasers/villagers.glb (blender/chasers/villagers.py: four villagers on one skeleton, the same
 * body and tunic, a different head of hair each) and sleeper.json (which file, which hair each kind wears, and the
 * four moves Walk, Run, Crawl, FastCrawl from blender/chasers/convert.py), one copy for each sleeper. Without the
 * figure, the grey mannequin; without the moves, a plain grey stand-in.
 *
 * How each behaves: resting where it began (swaying), it notices him when he comes within its sight, turns to him and
 * after a moment comes after him; it never sets foot inside a light (it stops at the edge, TUNE.light.edge outside);
 * within reach it takes hold, and holds on while he is within reach and not above it (a crawler cannot hold a boy in
 * the air over it); a jump shakes any holder off, and it stands dazed a moment. Too far, or out of sight below a
 * ledge, it gives up and goes home.
 */
import * as THREE from 'three/webgpu';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { TUNE } from './tune.js';

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/**
 * The figure every sleeper is a copy of, with the four moves fitted to it (moves.js fitMoves, the same fitter as the
 * hero's): Mixamo's figure if blender/chasers/convert.py has made one (sleeper.glb), else the grey mannequin
 * (assets/standin/hero.glb) made darker, so it is not taken for him. Without the moves, a plain grey stand-in.
 */
export async function loadFigure(E) {
  const info = await fetch('assets/chasers/sleeper.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const files = (info?.moves || []).map((m) => m.file.replace(/\.glb$/, ''));
  if (!files.length) return { kind: 'standin', tall: 1.62 };
  try {
    const { loadMoves, fitMoves } = await import('../moves.js');
    const moves = await loadMoves('assets/chasers/', files);
    const mixamo = !!info.file;
    const g = await E.loadGLB(mixamo ? 'assets/chasers/' + info.file : 'assets/standin/hero.glb');
    const scene = g.scene;
    const fit = fitMoves(scene, moves);
    if (!fit) throw new Error('the moves found no bones they know in the figure');
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(scene, true);
    const tall = box.max.y - box.min.y;
    if (!mixamo) {
      // (the mannequin, darker: a sleeper beside him, not him)
      const dark = new Map();
      scene.traverse((o) => {
        if (!o.isMesh) return;
        const m = o.material;
        if (!dark.has(m)) {
          const c = m.clone();
          c.color?.multiplyScalar(0.55);
          c.name = 'sleeper'; // (the wash look paints an unknown name as cloth: a middle grey-brown, not the clay)
          dark.set(m, c);
        }
        o.material = dark.get(m);
      });
    }
    else {
      // (a little darker and greyer than the prince, the lead 12-10: the look paints by a material's name, so what they
      // wear below is its middle cloth, not his pale trousers; the tunic keeps its name, a grey tunic over dark limbs,
      // "a person at a glance" (looks 12-10); skin, hair, eyes and mouth keep their own)
      scene.traverse((o) => {
        if (!o.isMesh) return;
        for (const m of [].concat(o.material)) {
          if (!m || m.userData.sleeperNamed) continue;
          const n = (m.name || '').toLowerCase();
          if (!/^(skin|lid|hair|brow|eye|iris|pupil|mouth|tunic|robe)/.test(n)) m.name = 'sleeper';
          m.userData.sleeperNamed = true;
        }
      });
    }
    const speeds = {};
    for (const [k, v] of Object.entries(fit.speed)) speeds[Object.keys(fit.clips).find((n) => n.toLowerCase() === k) || k] = v;
    return { kind: mixamo ? (info.looks ? 'villagers' : 'mixamo') : 'mannequin', info, scene, clips: fit.clips, tall: tall > 0.3 ? tall : 1.1, speeds, report: fit.report };
  } catch (e) {
    console.error('sleepers: the figure or its moves would not load; grey stand-ins instead', e);
    return { kind: 'standin', tall: 1.62 };
  }
}

function standin(low) {
  const m = new THREE.MeshStandardMaterial({ color: 0x8e8a84, roughness: 0.9 });
  m.name = 'standin_grey';
  const root = new THREE.Group();
  const body = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.7, 4, 10), m);
  trunk.position.y = 0.95;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), m);
  head.position.set(0, 1.5, 0.08);
  const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.5, 4, 8), m);
  legs.position.y = 0.4;
  const arms = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.6, 4, 8), m);
  arms.rotation.x = Math.PI / 2.4;
  arms.position.set(0, 1.15, 0.35);
  body.add(trunk, head, legs, arms);
  if (low) {
    body.rotation.x = Math.PI / 2.1; // (lying forward, head toward where it goes)
    body.position.set(0, 0.22, -0.7);
  } else body.rotation.x = 0.18; // (leaning forward, as sleepwalkers do)
  root.add(body);
  root.traverse((o) => o.isMesh && ((o.castShadow = true), (o.receiveShadow = true)));
  return { root, body };
}

export async function makeSleepers(E, { scene, nav, lights, list }) {
  const fig = await loadFigure(E);
  const K = TUNE.kinds;
  const T = TUNE.sleeper;
  const all = [];
  for (const p of list) {
    const k = K[p.kind];
    if (!k) throw new Error(`no kind of sleeper named ${p.kind}`);
    const low = p.kind.includes('crawl');
    const s = { kind: p.kind, k, low, wave: p.wave ?? 1, circleDir: Math.random() < 0.5 ? -1 : 1, home: { x: p.x, z: p.z, facing: p.facing ?? 0 }, pace: p.pace ? { x: p.pace.x, z: p.pace.z } : null, paceOut: Math.random() < 0.5, state: 'rest', t: 0, daze: 0, burst: k.burst ?? 0, tired: 0, speed: 0, holds: false, stuck: 0, detour: 0, detourDir: 1, sway: Math.random() * 6 };
    if (fig.clips) {
      const root = new THREE.Group();
      const body = SkeletonUtils.clone(fig.scene);
      const sc = T.height / fig.tall;
      body.scale.setScalar(sc);
      body.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
          o.frustumCulled = false;
        }
      });
      // (each kind its own head: the other heads of hair hidden)
      const looks = fig.info?.looks;
      if (looks) body.traverse((o) => fig.info.hair.includes(o.name) && (o.visible = o.name === looks[p.kind]));
      root.add(body);
      s.scale = sc;
      s.mixer = new THREE.AnimationMixer(body);
      const clip = fig.clips[k.clip] || Object.values(fig.clips)[0];
      s.action = s.mixer.clipAction(clip);
      s.action.play();
      s.action.time = Math.random() * clip.duration;
      // (nobody here is dead: a crawler waits on its feet, swaying, head bowed, and goes down on all fours only to move
      // or hunt; the lead, 12-10: lying figures read as corpses)
      if (low && fig.clips.Walk && clip !== fig.clips.Walk) {
        s.stand = s.mixer.clipAction(fig.clips.Walk);
        s.stand.play();
        s.stand.time = Math.random() * fig.clips.Walk.duration;
        s.upW = 1;
      }
      // (its move plays at its own pace when it goes at its kind's speed, times `rate`: the zombie moves drag their
      // feet, so the ground speed read from a planted foot is no guide)
      s.nat = k.speed / (k.rate ?? 1);
      s.root = root;
      s.body = body;
    } else {
      const { root, body } = standin(low);
      s.root = root;
      s.body = body;
      s.nat = k.speed;
    }
    s.root.name = `sleeper_${p.kind}`;
    scene.add(s.root);
    // (drawn as the look draws a figure, as the prince is, not as a flat black cut-out over the painting)
    E.look?.figure?.(s.root, { tone: 0.85, grey: 0.85 });
    all.push(s);
  }

  const S = { all, holding: 0, touches: 0, figure: fig.kind, figureInfo: fig.info ?? null, fit: fig.report ?? null, speeds: fig.speeds ?? null };

  // (a later wave lies deep asleep, seeing nothing, until S.rouse(wave): the way back is not the way out)
  S.wave = 1;
  S.rouse = (n) => {
    S.wave = Math.max(S.wave, n);
    if (!S.away)
      for (const s of all) {
        if (s.state !== 'deep' || s.wave > S.wave) continue;
        s.t = 0;
        if (s.comesOut && !s.root.visible) {
          // (one kept out of the picture until his wave: he comes up from where he was hidden and walks to his place)
          s.root.visible = true;
          s.at = nav.nearest(s.comesOut.x, s.comesOut.z, 0);
          s.state = 'home';
        } else s.state = 'rest';
      }
  };
  /** Keep a later wave out of the picture until it rises, then bring each up from `from(s)` ({x, z}) to his place. */
  S.comeOut = (from) => {
    for (const s of all) if (s.wave > 1) s.comesOut = from(s);
    for (const s of all) if (s.comesOut && s.wave > S.wave) s.root.visible = false;
  };
  const shown = (s) => !S.away && !(s.comesOut && s.wave > S.wave);
  // (they belong to the night: the chapter keeps them out of the picture by day and brings them as the dark comes;
  // away, they are deep asleep and see nothing)
  S.present = (on = true) => {
    S.away = !on;
    for (const s of all) {
      s.root.visible = shown(s);
      if (!on) s.state = 'deep';
      else if (s.state === 'deep' && s.wave <= S.wave) s.state = 'rest';
    }
  };
  S.reset = ({ keepSated = false, keepWave = false } = {}) => {
    if (!keepWave) S.wave = 1;
    for (const s of all) {
      if (!keepSated) s.sated = -1;
      s.at = nav.nearest(s.home.x, s.home.z, 0);
      s.facing = s.home.facing;
      s.state = S.away || s.wave > S.wave ? 'deep' : 'rest';
      s.root.visible = shown(s);
      s.t = 0;
      s.holds = false;
      s.daze = 0;
      s.speed = 0;
      s.burst = s.k.burst ?? 0;
      s.tired = 0;
      s.kept = 0;
      s.cool = false;
      place(s);
    }
    S.holding = 0;
  };
  function place(s) {
    s.root.position.set(s.at.x, s.at.y, s.at.z);
    s.root.rotation.y = s.facing;
  }

  const reachOf = (l) => (l.reach ?? TUNE.light.radius);
  /** Keeps a point outside every light: inside one, it is put back on its edge. */
  function outsideLights(x, z) {
    for (const l of lights) {
      if (l.off) continue;
      const R = reachOf(l) + TUNE.light.edge;
      const dx = x - l.x, dz = z - l.z, d = Math.hypot(dx, dz);
      if (d < R) {
        const k = d > 1e-4 ? R / d : 1;
        x = l.x + dx * k;
        z = l.z + (d > 1e-4 ? dz * k : R);
      }
    }
    return [x, z];
  }
  S.inLight = (x, z, extra = 0) => lights.some((l) => !l.off && Math.hypot(x - l.x, z - l.z) < reachOf(l) + extra);

  /** Walks one sleeper toward (dirX, dirZ) (a unit vector) at `v` m/s, round walls, never into light. */
  function walk(s, dirX, dirZ, v, dt) {
    if (s.detour > 0) {
      // (going round something: sideways to the way it wants)
      const ox = dirX;
      dirX = -dirZ * s.detourDir * 0.8 + ox * 0.6;
      dirZ = ox * s.detourDir * 0.8 + dirZ * 0.6;
      const l = Math.hypot(dirX, dirZ) || 1;
      dirX /= l;
      dirZ /= l;
      s.detour -= dt;
    }
    let dx = dirX * v * dt, dz = dirZ * v * dt;
    // keep apart from the others
    for (const o of all) {
      if (o === s || !o.at) continue;
      const ax = s.at.x - o.at.x, az = s.at.z - o.at.z, d = Math.hypot(ax, az);
      if (d < T.apart && d > 1e-4) {
        dx += (ax / d) * (T.apart - d) * 0.5;
        dz += (az / d) * (T.apart - d) * 0.5;
      }
    }
    const [qx, qz] = outsideLights(s.at.x + dx, s.at.z + dz);
    const want = Math.hypot(dirX * v * dt, dirZ * v * dt);
    const went = nav.move(s.at, qx - s.at.x, qz - s.at.z);
    if (want > 1e-4 && went < want * 0.33) s.stuck += dt;
    else s.stuck = Math.max(0, s.stuck - dt);
    if (s.stuck > T.stuck && s.detour <= 0) {
      s.detour = 1.1;
      s.detourDir = Math.random() < 0.5 ? -1 : 1;
      s.stuck = 0;
    }
    s.speed = dt > 0 ? went / dt : 0;
    if (went > 1e-4) turnTo(s, Math.atan2(dirX, dirZ), dt);
  }
  const turnTo = (s, aim, dt) => (s.facing = wrap(s.facing + wrap(aim - s.facing) * (1 - Math.exp(-dt * T.turn))));

  /**
   * ctx: { hero: { x, y, z, feet (his feet above the floor beneath), asleep, unseen }, free (no new hold before this
   * game time), t (game time), seen(s) (optional: whether the sleeper itself is in the picture; one that is not
   * cannot notice him, so every chase begins where the player can see it) }. unseen: he wears their dress (SCRIPT.md,
   * chapter 3): they pass him by
   */
  S.update = (dt, ctx) => {
    const h = ctx.hero;
    let holding = 0;
    for (const s of all) {
      const k = s.k;
      const dx = h.x - s.at.x, dz = h.z - s.at.z, d = Math.hypot(dx, dz);
      const ux = d > 1e-4 ? dx / d : 0, uz = d > 1e-4 ? dz / d : 1;
      const level = Math.abs(h.y - s.at.y) < 0.4 || (h.y > s.at.y && h.feet > 0); // (in the air above its floor counts)
      const lit = S.inLight(h.x, h.z);
      if (!lit) s.cool = false; // (once he leaves the light, one that tired of waiting may see him again)
      // those that hunted him down are sated a while once he sleeps: when he wakes they let him pass (no sleep, wake,
      // caught again, round and round at the same place)
      if (h.asleep && /chase|hold|notice/.test(s.state)) s.sated = ctx.t + (T.sated ?? 0);
      const sees = !h.asleep && !h.unseen && d < k.sight && level && (!ctx.seen || ctx.seen(s)) && !(s.cool && lit) && !(ctx.hides && lit && /rest|home|deep/.test(s.state)) && !(ctx.t < (s.sated ?? -1));
      // (in a light he is never taken, even at its rim where one standing outside could reach in)
      const canHold = !h.asleep && !h.unseen && !lit && d < k.reach && h.feet < k.tall && ctx.t >= ctx.free && h.y - h.feet - s.at.y < 0.3;
      s.t += dt;
      s.speed = 0;
      // (called: while the letter stops and he holds out in its ring, those near come for him and circle it)
      const called = ctx.rally && !h.asleep && !h.unseen && d < ctx.rally && (!ctx.seen || ctx.seen(s)) && !(ctx.t < (s.sated ?? -1));
      switch (s.state) {
        case 'deep':
          break;
        case 'rest':
          if (sees || called) (s.state = 'notice'), (s.t = 0);
          else if (s.pace) {
            // (a waking one that paces: to and fro between its place and p.pace, slowly, a watch kept on the sand)
            const to = s.paceOut ? s.pace : s.home;
            const px = to.x - s.at.x, pz = to.z - s.at.z, pd = Math.hypot(px, pz);
            if (pd < 0.3) s.paceOut = !s.paceOut;
            else walk(s, px / pd, pz / pd, k.speed * (T.pace ?? 0.45), dt);
          }
          break;
        case 'notice':
          if (h.unseen) {
            s.state = 'home';
            break;
          }
          turnTo(s, Math.atan2(ux, uz), dt);
          if (s.t > k.notice) (s.state = 'chase'), (s.t = 0);
          break;
        case 'chase': {
          if (h.asleep || h.unseen || d > k.lose || !level) {
            s.state = 'home';
            break;
          }
          // kept at the light's edge too long, it tires of him and goes home (and will not look at him again
          // while he stays in light): so waiting in a light is how he lets a crowd thin out
          s.kept = lit ? (s.kept || 0) + dt : 0;
          if (!ctx.rally && s.kept > (TUNE.light.bore ?? Infinity)) {
            s.state = 'home';
            s.cool = true;
            s.kept = 0;
            s.t = 0;
            break;
          }
          let v = k.speed;
          if (k.burst) {
            // a burst, then tired for a while, then another burst
            if (s.tired > 0) {
              v = k.tiredSpeed;
              s.tired -= dt;
              if (s.tired <= 0) s.burst = k.burst;
            } else {
              s.burst -= dt;
              if (s.burst <= 0) s.tired = k.tired;
            }
          }
          if (canHold) {
            s.state = 'hold';
            s.holds = true;
            s.held = 0;
            S.touches++;
            ctx.onTouch?.(s);
            break;
          }
          // kept off by his light: it paces round the light's edge, looking for a way in
          const ring = lit && s.kept > 0.4 ? lights.find((l) => !l.off && Math.hypot(h.x - l.x, h.z - l.z) < reachOf(l)) : null;
          if (ring && Math.hypot(s.at.x - ring.x, s.at.z - ring.z) < reachOf(ring) + TUNE.light.edge + 0.6) {
            const cx = s.at.x - ring.x, cz = s.at.z - ring.z, cd = Math.hypot(cx, cz) || 1;
            walk(s, (-cz / cd) * s.circleDir, (cx / cd) * s.circleDir, v * (TUNE.light.circle ?? 0.45), dt);
            if (s.stuck > 0.3) (s.circleDir *= -1), (s.stuck = 0); // (a wall or another: it turns about)
            turnTo(s, Math.atan2(ux, uz), dt);
          } else if (d > k.reach * 0.8) walk(s, ux, uz, v, dt);
          else turnTo(s, Math.atan2(ux, uz), dt);
          break;
        }
        case 'hold':
          // (it lets go by itself after a while, dazed: a phone player could not shake one off and was drained to
          // sleep in four seconds while pressing for a bottle; proof r09)
          s.held = (s.held ?? 0) + dt;
          if (canHold && s.held > (TUNE.energy.holdMax ?? Infinity)) {
            s.holds = false;
            s.state = 'daze';
            s.t = 0;
            break;
          }
          if (!canHold) {
            s.holds = false;
            // let go: shaken off by a jump (dazed), or he got clear (it comes on again)
            s.state = ctx.t < ctx.free ? 'daze' : 'chase';
            s.t = 0;
            break;
          }
          // it holds on: stays at his side, keeps up with him
          if (d > k.reach * 0.7) walk(s, ux, uz, Math.max(k.speed, d * 4), dt);
          turnTo(s, Math.atan2(ux, uz), dt);
          holding++;
          break;
        case 'daze':
          if (s.t > T.daze) (s.state = 'chase'), (s.t = 0);
          break;
        case 'home': {
          const hx = s.home.x - s.at.x, hz = s.home.z - s.at.z, hd = Math.hypot(hx, hz);
          if ((sees || called) && !h.asleep) {
            s.state = 'notice';
            s.t = 0;
          } else if (hd < 0.3) {
            s.state = 'rest';
            s.t = 0;
          } else walk(s, hx / hd, hz / hd, k.home, dt);
          break;
        }
      }
      // never inside a light, whatever happened (he slept, it was put back)
      const [ox, oz] = outsideLights(s.at.x, s.at.z);
      if (ox !== s.at.x || oz !== s.at.z) nav.move(s.at, ox - s.at.x, oz - s.at.z);
      place(s);
      animate(s, dt);
    }
    S.holding = holding;
    return holding;
  };

  function animate(s, dt) {
    s.sway += dt;
    if (s.action) {
      // its move goes at the ground it covers; standing, it sways slowly in place
      const moving = s.speed > 0.05;
      s.action.timeScale = moving ? Math.min(2.5, Math.max(0.3, s.speed / s.nat)) : s.state === 'hold' ? 0.6 : 0.18;
      if (s.stand) {
        const up = !moving && !/chase|hold|notice|daze/.test(s.state) ? 1 : 0;
        s.upW += Math.sign(up - s.upW) * Math.min(Math.abs(up - s.upW), dt * 2); // (half a second to rise or go down)
        s.stand.setEffectiveWeight(s.upW);
        s.action.setEffectiveWeight(1 - s.upW);
        s.stand.timeScale = 0.18;
      }
      s.mixer.update(dt);
    } else {
      // the stand-in: a sway, and a bob that quickens when it moves
      const f = s.speed > 0.05 ? 1.6 + s.speed * 1.5 : 0.7;
      s.phase = (s.phase || 0) + dt * f * Math.PI * 2;
      const lean = s.low ? 0 : 0.18 + Math.min(0.25, s.speed * 0.08);
      if (!s.low) s.body.rotation.x = lean;
      s.body.rotation.z = Math.sin(s.phase * 0.5) * (s.low ? 0.06 : 0.09);
      s.body.position.y = (s.low ? 0.22 : 0) + Math.abs(Math.sin(s.phase)) * (s.low ? 0.03 : 0.05);
    }
  }

  S.reset();
  return S;
}
