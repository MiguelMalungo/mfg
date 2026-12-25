import * as THREE from 'three';
import { rng } from './textures.js';
import { speakingMask, crowdOfMasks, goldDust } from './masks.js';
import { buildHall, HALL } from './hall-build.js';
import { buildFire } from './hall-fire.js';
import { giveWay } from './give-way.js';
import { hall, withHall, AIR } from './hall-stone.js';

export { buildCutscene } from './thread-scene.js';

/*
 * Inside the tower (mind), after the owner's reference: a vast gothic hall (hall-build.js its shape,
 * hall-stone.js its stone and its moonlight), a fire on a dais (hall-fire.js), and masks, the many "I"s,
 * that circle it (masks.js). Here: where the player may walk, the trial, and what moves.
 *
 * It stands far outside the plain (no terrain or water there) and is reached through the crack of
 * light at the tower's foot; the doorway at the near end leads back out.
 */

export const INTERIOR = new THREE.Vector3(1500, 0, 0);
const { HALF, Z0, Z1 } = HALL;
const LOW = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
const smooth01 = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

export const buildInterior = async ({ scene }) => {
  const g = new THREE.Group();
  g.name = 'tower hall';
  g.position.copy(INTERIOR);
  const add = (m) => (g.add(m), m);
  const { rows, nearPiers } = buildHall(g);
  await giveWay();
  const piers = rows.flatMap((z) => [-1, 1].map((s) => ({ x: s * HALF, z })));
  const FIRE = new THREE.Vector3(0, 0, HALL.FIRE_Z);
  const APSE_R = 8;
  const fire = buildFire(g, { z: FIRE.z, low: LOW });
  // the windows' own light, thrown back by the stone round them
  const winLight = add(new THREE.PointLight(0xa9c0ff, 70, 60, 1.5));
  winLight.position.set(0, 15, Z1 - 1);

  /* the many "I"s: a slow column of them turns above the fire and climbs into the dark */
  const crowd = crowdOfMasks(LOW ? 27 : 48, LOW);
  crowd.list.forEach(add);
  const mr = rng(12);
  const maskData = Array.from({ length: crowd.count }, (_, i) => {
    const k = (i + mr()) / crowd.count;
    return { rad: 2.3 + 3.9 * Math.sqrt(mr()), y: 3.6 + k * 10.5, a: i * 2.399 + mr() * 0.6, speed: 0.035 + mr() * 0.05, bob: mr() * 6, turn: mr(), size: 0.85 + mr() * 0.35 };
  });
  const dmy = new THREE.Object3D();

  /*
   * The trial (mind): among the masks drift seven that speak. They are the faces we learn to put on
   * over our essence: what Gurdjieff calls personality, acquired from outside (family, school,
   * culture, beliefs, the role we play, imitation, and the constant weighing of what others think).
   * Raise the light to find one; hold it there to face it, and it breaks and falls.
   */
  const SPEAKING = [
    ['FAMILY', 'Be who they needed you to be.'],
    ['SCHOOL', 'The right answer is the one they expect.'],
    ['CULTURE', 'Want what everyone wants.'],
    ['BELIEFS', 'Believe what you were told.'],
    ['ROLE', 'You are what you do.'],
    ['IMITATION', 'Do as they do.'],
    ['OTHERS', 'What will they think of you?'],
  ];
  const special = [];
  for (const [i, [label, line]] of SPEAKING.entries()) {
    await giveWay(); // (each face is a good many sums)
    const mask = speakingMask(label, i, { low: LOW, size: 1.75 });
    add(mask.obj);
    // (inside the ring of the piers, and all the one way round, so that no two ever meet)
    special.push({ m: mask.obj, mask, label, line, rad: [3.7, 5.6, 4.6, 5.9][i % 4], y: [2.5, 3.3, 4.1][(i * 2) % 3], a: 0.5 + (i / 7) * Math.PI * 2, speed: 0.05, hold: 0, found: 0, faced: false, gone: 0 });
  }
  await giveWay();
  const dust = add(goldDust(LOW));
  const trial = { count: 0, settle: 0, fall: 0, mirror: 0, mirrorHold: 0, rest: 0, done: false, aimed: null };
  // the last mask: when the social masks have fallen, one more rises on the dais, grows, and turns to light.
  // The player walks through it (main.js drives that walk).
  const last = speakingMask('LAST', 7, { low: LOW, size: 1 }), lastMask = last.obj;
  last.open(0, 0);
  lastMask.visible = false;
  add(lastMask);
  const mirrorLight = add(new THREE.PointLight(0xe8eeff, 0, 40, 1.6));
  mirrorLight.position.set(FIRE.x, 3, FIRE.z + 1); // (its light; before that, the flash of a mask that breaks)
  const flash = { left: 0, at: new THREE.Vector3() };
  const LAST_SCALE = 8; // about 5 m tall when grown
  const lastCentre = new THREE.Vector3();
  let lastYaw = 0, lastOpen = 0;
  /*
   * What is behind it: light, and nothing else. It has no edge: brightest in its middle, long soft rays in the dust
   * that turn slowly. The mask stands before it, and as you walk in, its pieces part against it (masks.js, `open`).
   */
  const dawn = add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { much: { value: 0 }, open: { value: 0 }, hallTime: hall.time },
        vertexShader: /* glsl */ `uniform float open; varying vec2 vP; varying float vY;
          void main() { vP = position.xy * 7.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += vP; vY = dot(c.xyz, viewMatrix[1].xyz) + cameraPosition.y; gl_Position = projectionMatrix * c; }`,
        fragmentShader: /* glsl */ `uniform float much; uniform float open; varying vec2 vP; varying float vY;
          ${AIR}
          void main() {
            float r = length(vP); vec2 d = vP / max(r, 1e-3);
            float ray = hallN(d * 2.6 + vec2(hallTime * 0.05, 7.0)) * 0.6 + hallN(d * 6.5 - vec2(3.0, hallTime * 0.08)) * 0.4;
            float heart = exp(-r * r / (0.14 + 0.62 * open * open)), air = 1.0 / (1.0 + r * r * mix(1.1, 0.30, open)) * smoothstep(7.0, 1.5, r);
            float far = air * mix(1.0, 0.25 + 1.5 * ray, smoothstep(0.3, 2.0, r));
            vec3 col = vec3(1.0, 0.92, 0.76) * heart * (0.5 + 1.3 * open) + mix(vec3(1.0, 0.58, 0.24), vec3(1.0, 0.82, 0.56), exp(-r * 0.7)) * far * (0.22 + 0.95 * open);
            // (it stands on the dais as mist does: thinner toward the stone, not cut off by it)
            col *= smoothstep(0.90, 2.3, vY);
            gl_FragColor = vec4(col * much, 1.0);
          }`,
      }),
    ),
  );
  withHall(dawn.material);
  dawn.name = 'behind the last mask';
  dawn.frustumCulled = false;
  dawn.renderOrder = 6;
  dawn.visible = false;
  const _wp = new THREE.Vector3();
  const _fwd = new THREE.Vector3();
  const _to = new THREE.Vector3();
  const _flame = new THREE.Vector3();
  const FACE = 2.6; // S.hold when a mask is faced: seconds, with the light alone
  const REACH = 22; // how far off a mask still takes the light: from before the dais, also those behind the fire

  scene.add(g);

  const floorAt = (x, z) => {
    const d = Math.hypot(x - INTERIOR.x - FIRE.x, z - INTERIOR.z - FIRE.z);
    return d < 2.8 ? 0.96 : d < 3.7 ? 0.64 : d < 4.6 ? 0.32 : 0;
  };

  /* the space, for the player */
  const local = new THREE.Vector3();
  const api = {
    /** Everything of the hall: shown only while you are in it (world.js). */
    group: g,
    origin: INTERIOR,
    entry: INTERIOR.clone().add(new THREE.Vector3(0, 0, Z0 - 3)),
    exit: INTERIOR.clone().add(new THREE.Vector3(0, 0, Z0)),
    fire: INTERIOR.clone().add(FIRE),
    reach: REACH,
    contains: (p) => Math.abs(p.x - INTERIOR.x) < 14 && p.z - INTERIOR.z < Z0 + 3 && p.z - INTERIOR.z > Z1 - APSE_R - 3,
    /** Back toward the doorway: past this you leave. */
    atExit: (p) => p.z - INTERIOR.z > Z0 - 0.9 && Math.abs(p.x - INTERIOR.x) < 2.4,
    collide(p) {
      local.subVectors(p, INTERIOR);
      local.x = Math.max(-12.2, Math.min(12.2, local.x));
      local.z = Math.min(Z0 - 0.5, local.z);
      // the apse's round end
      const dz = local.z - Z1;
      if (dz < 0) {
        const d = Math.hypot(local.x, dz);
        if (d > APSE_R - 0.8) {
          local.x *= (APSE_R - 0.8) / d;
          local.z = Z1 + dz * ((APSE_R - 0.8) / d);
        }
      }
      for (const c of piers) {
        const dx = local.x - c.x, dzz = local.z - c.z;
        const d = Math.hypot(dx, dzz);
        if (d < 1.9 && d > 1e-4) {
          local.x = c.x + (dx / d) * 1.9;
          local.z = c.z + (dzz / d) * 1.9;
        }
      }
      // the dais: you can walk up to the fire, not into it (except through the last mask)
      if (!api.passing) {
        const dx = local.x - FIRE.x, dzz = local.z - FIRE.z;
        const d = Math.hypot(dx, dzz);
        if (d < 2.2 && d > 1e-4) {
          local.x = FIRE.x + (dx / d) * 2.2;
          local.z = FIRE.z + (dzz / d) * 2.2;
        }
      }
      p.x = local.x + INTERIOR.x;
      p.z = local.z + INTERIOR.z;
    },
    /** Floor height (the dais's steps lift you a little). */
    groundAt: (p) => floorAt(p.x, p.z),
    trial,
    special,
    /**
     * The trial, each frame while inside. ctx: { camera, raise, rate (how much of a mask is faced a second), asked (the mask you were shown, if any) }. Returns events:
     * { type: 'aim', mask } while a speaking mask is in the light; { type: 'faced', mask }; 'allFaced'; 'mirror'.
     */
    updateTrial(t, dt, ctx) {
      const events = [];
      ctx.camera.getWorldDirection(_fwd);
      const raised = ctx.raise > 0.6;
      // which speaking mask is in the light, if any
      // (in the middle of the view, or behind the flame you hold up: the lantern must not hide what it lights)
      let best = null, bestAng = 0.26;
      _flame.set(0.2, -0.05, -0.66).normalize().transformDirection(ctx.camera.matrixWorld);
      for (const S of special) {
        if (S.faced) continue;
        S.m.getWorldPosition(_wp);
        _to.subVectors(_wp, ctx.camera.position);
        const d = _to.length();
        if (d > REACH) continue;
        // (what you look at comes before what hangs behind the flame; the one you were shown, before its neighbours;
        // and the one already in the light is kept while it can be: masks hang close together)
        const angle = (v) => Math.acos(Math.min(1, _to.dot(v) / d));
        const ang = Math.min(angle(_fwd), angle(_flame) + 0.1) - (S === trial.aimed ? 0.08 : 0) - (S === ctx.asked ? 0.1 : 0);
        if (ang < bestAng) {
          bestAng = ang;
          best = S;
        }
      }
      // (a breath after each one falls, before the next can take you)
      trial.rest = Math.max(0, trial.rest - dt);
      trial.aimed = raised && trial.rest <= 0 ? best : null;
      for (const S of special) {
        const lit = S === trial.aimed;
        S.found = Math.max(0, Math.min(1, S.found + (lit ? 3 : -0.5) * dt));
        S.hold = lit ? S.hold + dt * ctx.rate * FACE : Math.max(0, S.hold - dt * 0.8);
        if (lit) events.push({ type: 'aim', mask: S });
        if (!S.faced && S.hold >= FACE) {
          S.faced = true;
          S.mask.break(mr);
          dust.position.copy(S.m.position);
          dust.quaternion.copy(S.m.quaternion);
          dust.scale.setScalar(S.mask.size);
          dust.material.uniforms.age.value = 0;
          flash.left = 1;
          flash.at.copy(S.m.position).addScaledVector(_to.set(0, 0, 1).applyQuaternion(S.m.quaternion), 1.5);
          trial.count++;
          trial.rest = 2.4;
          events.push({ type: 'faced', mask: S });
          if (trial.count === special.length) events.push({ type: 'allFaced' });
        }
      }
      // all faced: the fire sinks, the masks settle, the mirror rises
      if (trial.count === special.length) {
        trial.settle = Math.min(1, trial.settle + dt * 0.25);
        trial.fall += dt;
        // the last mask rises once the others have fallen, then grows and turns to light
        if (trial.fall > 3) trial.mirror = Math.min(1, trial.mirror + dt * 0.16);
        const dM = Math.hypot(ctx.camera.position.x - (INTERIOR.x + FIRE.x), ctx.camera.position.z - (INTERIOR.z + FIRE.z));
        _to.set(INTERIOR.x + FIRE.x, 3, INTERIOR.z + FIRE.z).sub(ctx.camera.position).normalize();
        const facing = _to.dot(_fwd) > 0.8;
        // look at it from close by (raising your light hurries it) and you walk into it
        const ok = trial.mirror > 0.98 && dM < 14 && facing && !trial.done;
        trial.mirrorHold = ok ? trial.mirrorHold + dt * (raised ? 2 : 1) : Math.max(0, trial.mirrorHold - dt);
        if (trial.mirrorHold > 2.5 && !trial.done) {
          trial.done = true;
          events.push({ type: 'walkThrough', at: lastCentre.clone().add(INTERIOR) });
        }
      }
      return events;
    },
    /**
     * Before its first picture the fire is lit, and the whole hall is drawn where nobody looks. Only so do its shapes and
     * pictures go to the graphics card, and what throws a shadow gets its programs (renderer.compile makes only those of
     * what you see): left to your first step inside, the game stood still.
     * places: all of them, for the hall is drawn alone; carried: the lantern, whose lamp counts among the hall's.
     * It answers false, and does nothing, until the card has built every shader: it would stand still here instead.
     */
    warm(renderer, places, carried, into, inside = false) {
      if (!renderer.properties.get(crowd.list[0].material).currentProgram || !renderer.info.programs.every((p) => p.isReady())) return false;
      if (g.visible && !inside) return true; // (you are already in it; inside: and the picture is held back for this)
      const all = scene.children, up = carried.visible, target = renderer.getRenderTarget();
      const eye = new THREE.PerspectiveCamera(70, 1.6, 0.05, 300), was = [];
      eye.position.copy(api.entry).setY(1.7);
      eye.layers.enable(1);
      fire.burning.step(renderer, 1 / 60, 0, 1);
      api.update(0, 0, eye.position);
      g.traverse((o) => { if (!o.isLight) was.push([o, o.visible, o.frustumCulled]), (o.visible = true), (o.frustumCulled = false); });
      // (twice, and the plain's shadows after it: three.js makes the shadows' programs for the lamps of the picture before)
      try {
        scene.children = all.filter((o) => o === g || !places.includes(o));
        carried.visible = true;
        renderer.setRenderTarget(into);
        for (let k = 0; k < 2; k++) {
          renderer.shadowMap.needsUpdate = true;
          renderer.render(scene, eye);
        }
      } finally {
        scene.children = all;
        carried.visible = up;
        renderer.setRenderTarget(target);
        for (const [o, seen, culled] of was) (o.visible = seen), (o.frustumCulled = culled);
        renderer.shadowMap.needsUpdate = true;
      }
      return true;
    },
    burning: fire.burning,
    /** The light that hangs in the air where you stand: on your sleeve and your lantern it was as dark by the fire as at the door. */
    air: new THREE.Color(0, 0, 0),
    /** renderer: null when the frame will not be drawn. */
    update(t, dt, playerPos, renderer = null) {
      hall.time.value = t;
      nearPiers(playerPos.x - INTERIOR.x, playerPos.z - INTERIOR.z);
      // the speaking masks: drifting like the rest; found, they stop and turn to you; faced, they break and fall
      special.forEach((S, i) => {
        if (S.faced) {
          if (S.m.visible) S.mask.fall(dt, floorAt);
          return;
        }
        // its place on the circle is carried forward step by step, so a mask caught in the light
        // stops where it is (computing it from the clock made it leap away the moment it was found)
        S.a += S.speed * (1 - S.found) * dt;
        const wake = S.hold / FACE, a = S.a;
        S.m.position.set(FIRE.x + Math.cos(a) * S.rad, S.y + Math.sin(t * 0.4 + i) * 0.22 * (1 - S.found), FIRE.z + Math.sin(a) * S.rad);
        S.m.lookAt(playerPos.x, playerPos.y + INTERIOR.y, playerPos.z);
        // unlit it looks past you; as the gold runs through it, it begins to shake
        const idle = 1 - S.found, shake = wake * wake * 0.02;
        S.m.rotateY(Math.sin(t * 0.3 + i * 1.7) * 0.55 * idle + Math.sin(t * 47 + i) * shake);
        S.m.rotateZ(Math.sin(t * 0.23 + i) * 0.1 * idle + Math.sin(t * 39) * shake * 0.7);
        S.mask.place();
        S.mask.look(wake, S.found);
        S.mask.seen(S.m.position.distanceTo(_to.subVectors(playerPos, INTERIOR)));
      });
      dust.material.uniforms.age.value += dt;
      dust.material.uniforms.size.value = innerHeight;
      dust.visible = dust.material.uniforms.age.value < 4.5;
      flash.left = Math.max(0, flash.left - dt * 1.6);
      const st = trial.settle;
      const away = Math.hypot(playerPos.x - INTERIOR.x - FIRE.x, playerPos.z - INTERIOR.z - FIRE.z, 1.4);
      fire.update(t, dt, 1 - st, innerHeight, renderer, away);
      const warm = (2.1 * hall.fire.value.w) / (1 + (away / 6) ** 2);
      api.air.setRGB(0.1 + warm, 0.11 + 0.56 * warm, 0.13 + 0.25 * warm);
      {
        // the last mask: rises from the dais, grows, turns its face to you, and light gathers behind it
        const k = trial.mirror;
        lastMask.visible = k > 0;
        const grow = 1 + (LAST_SCALE - 1) * smooth01((k - 0.15) / 0.7);
        const rise = smooth01(k / 0.25);
        const toX = playerPos.x - INTERIOR.x - FIRE.x, toZ = playerPos.z - INTERIOR.z - FIRE.z, d = Math.hypot(toX, toZ);
        // (close to it, it no longer turns with you: it stands, and you go in)
        const turn = Math.atan2(toX, toZ) - lastYaw;
        lastYaw = k < 0.02 ? Math.atan2(toX, toZ) : lastYaw + Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 0.9)) * smooth01((d - 1.5) / 2);
        const fx = Math.sin(lastYaw), fz = Math.cos(lastYaw);
        lastMask.scale.setScalar(grow);
        lastCentre.set(FIRE.x, 0.7 + rise * (0.5 + 0.31 * grow), FIRE.z);
        lastMask.position.copy(lastCentre);
        lastMask.rotation.set(0, lastYaw + Math.sin(t * 0.2) * 0.03, 0);
        const light = smooth01((k - 0.4) / 0.5);
        // walking into it, it comes apart along its gold, and there is only the light
        const to = trial.done ? smooth01((6.2 - d) / 4.9) : 0;
        lastOpen += (to - lastOpen) * (1 - Math.exp(-dt * 3));
        if (lastOpen < 0.0005) lastOpen = 0;
        last.open(lastOpen, t);
        last.look(0.15 + light * 0.85, light * 0.15, light * (0.35 + 0.5 * lastOpen));
        dawn.visible = light > 0.01;
        dawn.position.set(lastCentre.x - fx * 0.9, lastCentre.y - 0.25 - 0.9 * lastOpen, lastCentre.z - fz * 0.9);
        dawn.material.uniforms.much.value = light;
        dawn.material.uniforms.open.value = lastOpen;
        if (flash.left > 0) mirrorLight.position.copy(flash.at), mirrorLight.color.set(0xffb060), (mirrorLight.intensity = 38 * flash.left * flash.left);
        // (well before it and above, and to one side: close by, or from the front, it burned the face flat)
        else mirrorLight.position.set(FIRE.x + fx * 4.6 - fz * 2.6, 7.4, FIRE.z + fz * 4.6 + fx * 2.6), mirrorLight.color.set(0xdfe8ff), (mirrorLight.intensity = light * 62 * (1 - 0.6 * lastOpen));
        hall.glow.value.w = 0.35 + 0.65 * trial.settle;
      }
      // masks orbit and bob; some slowly turn to look at you
      const px = playerPos.x - INTERIOR.x, pz = playerPos.z - INTERIOR.z;
      crowd.begin();
      maskData.forEach((m, i) => {
        // once the seven are faced, every mask drops where it is and lies on the floor
        if (trial.count === special.length && m.fx === undefined) {
          const a0 = m.a + t * m.speed;
          m.fx = FIRE.x + Math.cos(a0) * m.rad;
          m.fz = FIRE.z + Math.sin(a0) * m.rad;
          m.fy = m.y + Math.sin(t * 0.4 + m.bob) * 0.35;
          m.delay = (i % 12) * 0.07 + m.bob * 0.05;
        }
        const falling = m.fx !== undefined;
        const a = m.a + t * m.speed;
        let x = FIRE.x + Math.cos(a) * m.rad, z = FIRE.z + Math.sin(a) * m.rad;
        let y = m.y + Math.sin(t * 0.4 + m.bob) * 0.35;
        let landed = 0;
        if (falling) {
          const ft = Math.max(0, trial.fall - m.delay);
          x = m.fx;
          z = m.fz;
          const floor = floorAt(x + INTERIOR.x, z + INTERIOR.z) + 0.16;
          y = Math.max(floor, m.fy - 4.9 * ft * ft);
          landed = y <= floor + 1e-3 ? 1 : 0;
          m.land = Math.min(1, (m.land || 0) + landed * dt * 6);
        }
        dmy.position.set(x, y, z);
        // they mostly look down the hall, toward whoever comes in
        const outward = (m.turn - 0.5) * 1.4;
        const toYou = Math.atan2(px - x, pz - z);
        let d = toYou - outward;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        dmy.rotation.set(Math.sin(t * 0.3 + m.bob) * 0.15, outward + d * (0.35 + 0.65 * m.turn) * (0.5 + 0.5 * Math.sin(t * 0.2 + m.bob)), Math.sin(t * 0.25 + m.bob) * 0.1);
        if (falling) {
          // tumbling down, then lying face up (or down) on the stone
          const l = m.land || 0;
          // resting tilted on their rims, so the floor is seen to be strewn with faces
          dmy.rotation.x = (1 - l) * (dmy.rotation.x + (trial.fall - m.delay) * 3) + l * (m.turn > 0.5 ? -1.0 : 1.15);
          dmy.rotation.z = (1 - l) * dmy.rotation.z + l * (m.bob - 3) * 0.25;
        }
        dmy.scale.setScalar(m.size);
        dmy.updateMatrix();
        crowd.set(i, dmy.matrix, Math.hypot(x - px, y - playerPos.y + INTERIOR.y, z - pz));
      });
      crowd.done();
    },
  };
  return api;
};
