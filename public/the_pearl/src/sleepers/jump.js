/*
 * The jump (SCRIPT.md: over the crawlers, across gaps, up onto ledges). Its own key (TUNE.jump.key, F) and an
 * on-screen button (hud.js). No file of the engine is changed: the chapter that wants a jump hands the hero, while he
 * is in the air, a floor of its own (`airNav`) in place of the walk floor, and this module moves him up and down.
 *
 * For a chapter of the story, one call does all of it (the play session's chapters, from chapter 1 on):
 *
 *   const J = await addJump(E, ch, { gaps })     in load, once ch.nav is the place's walk floor: fits the jump moves to
 *                                                the hero, and makes ch.nav his floor in the air while he jumps
 *   J.enter() / J.leave()                        in the chapter's enter and leave: the key F and the touch button
 *   J.update(dt)                                 once a step, in the chapter's update (after the hero has moved)
 *   J.enabled = false                            while he must not jump (a talk, a scene that holds him)
 *   gaps: [{ x, z, across, len?, wide? }]        broken places in the way (a scene's `gap` marks): air with no floor
 *                                                beneath, which he may jump over; `across` is the way over (radians, as
 *                                                a facing), len how far over (default 1.8 m), wide how broad (4 m). If
 *                                                he comes down in one he is back at the edge he jumped from (j.fell).
 *
 * Underneath, for a chapter that wants its own say:
 *   const j = makeJump(E, { nav, floors, gaps })  nav: the place's walk floor; floors: floor.js makeFloors(nav)
 *   ch.nav -> j.air ? j.airNav : nav             (the chapter's nav getter)
 *   j.listen(on)                                 the key on or off (on from the start, unless { listen: false })
 *   j.request()                                  asks for a jump (the key and the button call it)
 *   j.update(dt)                                 once a step, after the hero has moved (chapter.update)
 *   j.air, j.feet (his feet above the floor beneath), j.jumps (how many), j.landed (game time of the last landing)
 *   j.setClip(clip, { off, land }, run?)         the jump moves (moves.js fits them; off and land are where in each his
 *                                                feet leave and meet the ground, seconds): Mixamo's standing Jump, and
 *                                                its Running Jump for a take-off at a run (TUNE.jump.runFrom m/s);
 *                                                without them he jumps in his running or standing pose
 *
 * In the air his own hands still steer him (a storybook jump forgives). He lands on the highest floor beneath him
 * that he comes down onto: back where he was, across a gap, up on a ledge, or down in a ditch. Where there is no floor
 * at all (a wall, a rock) the air is closed to him too, so he cannot jump into or over anything solid.
 */
import * as THREE from 'three/webgpu';
import { TUNE } from './tune.js';
import { makeFloors } from './floor.js';
import { jumpButton } from './hud.js';

/** The broken places as boxes: centre, the unit way over (ux, uz), half its length and half its breadth. */
function gapBoxes(gaps = []) {
  return gaps.map((g) => {
    // (a crack cut as thin slices, one every 0.1 m along its length, gives boxes whose short side is the slice's
    // thickness, not the way over: nobody draws a pit under a quarter metre to be jumped, so such a box is jumped
    // along its long side; places B's Sarbug crack, 12-10)
    let across = g.across ?? 0, len = g.len ?? 1.8, wide = g.wide ?? 4;
    if (len <= 0.25 && wide > len) [across, len, wide] = [across + Math.PI / 2, wide, len];
    const ux = Math.sin(across), uz = Math.cos(across);
    return { x: g.x, z: g.z, ux, uz, hl: len / 2, hw: wide / 2 };
  });
}
/**
 * A box drawn by hand over a broken place is seldom as long as the hole its floor really has (a slanting crack, a
 * hole cut wider than the painted one): grown here, along its way over, until it holds the hole at every point of
 * its breadth, so that in the air he is never stopped short over a hole the box missed. (Only the way over grows,
 * and never past 2.5 m to each side: a box laid over floor allows nothing, since the air needs no box where there
 * is floor.)
 */
function fitToHole(b, floors, y) {
  const has = (x, z) => !!floors.below(x, z, y + 0.5);
  let need = b.hl;
  for (let w = -b.hw; w <= b.hw + 1e-6; w += 0.25) {
    const cx = b.x - b.uz * w, cz = b.z + b.ux * w; // (a point along the box's breadth, on its middle line)
    if (has(cx, cz)) continue; // (floor on the middle line: no hole here to measure)
    for (const sgn of [1, -1]) {
      let d = 0;
      while (d < 2.5 && !has(cx + b.ux * sgn * d, cz + b.uz * sgn * d)) d += 0.05;
      if (d < 2.5) need = Math.max(need, d + 0.1);
    }
  }
  b.drawn = b.hl;
  b.hl = need;
}
const inGap = (boxes, x, z) =>
  boxes.some((b) => {
    const dx = x - b.x, dz = z - b.z;
    return Math.abs(dx * b.ux + dz * b.uz) < b.hl && Math.abs(-dx * b.uz + dz * b.ux) < b.hw;
  });

export function makeJump(E, { nav, floors, gaps, listen = true }) {
  const T = TUNE.jump;
  const hero = E.hero;
  const j = {
    air: false,
    vy: 0,
    feet: 0,
    jumps: 0,
    landed: -1,
    tookOff: -1,
    enabled: true,
    wanted: 0,
    clip: null,
    action: null,
    w: 0,
    peak: 0,
    fell: 0,
  };
  let lockUntil = 0;
  const boxes = gapBoxes(gaps);
  if (floors) for (const b of boxes) fitToHole(b, floors, gaps?.[boxes.indexOf(b)]?.y ?? 0);
  j.gaps = boxes;
  j.inGap = (x, z) => inGap(boxes, x, z);

  /* the floor he has while in the air: moves him over any floor that lies beneath his feet, and nowhere else */
  j.airNav = {
    move(at, dx, dz) {
      const tryTo = (x, z) => {
        const f = floors.below(x, z, at.y);
        // (over a broken place there is open air: he may pass over it, keeping the floor he left as his own)
        if (!f && !inGap(boxes, x, z)) return false;
        at.x = x;
        at.z = z;
        if (f) at.tri = f.tri;
        return true;
      };
      const x0 = at.x, z0 = at.z;
      if (!tryTo(x0 + dx, z0 + dz) && !tryTo(x0 + dx, z0)) tryTo(x0, z0 + dz);
      return Math.hypot(at.x - x0, at.z - z0);
    },
    // (the engine places him with nav.nearest; hero.js also asks it when the floor is swapped under him (12-14),
    // which at take-off set him back on the floor and lost the first frame's rise: in the air he keeps his own spot)
    nearest: (...a) => (j.air && hero.at ? hero.at : nav.nearest(...a)),
    locate: (...a) => nav.locate(...a),
  };

  /* a gap to jump lies before him: no floor just ahead the way he faces, and floor again beyond it */
  const gapAhead = (at) => {
    const fx = Math.sin(hero.facing ?? 0), fz = Math.cos(hero.facing ?? 0);
    const L = (d) => nav.locate(at.x + fx * d, at.z + fz * d, at.y);
    return !L(0.6) && !!(L(1.6) || L(2.4) || L(3.2));
  };

  j.request = () => {
    j.wanted = E.state.t + 0.15; // (a press a moment before he lands still counts)
  };

  const onKey = (e) => {
    if (e.code !== T.key || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
    j.request();
  };
  let listening = false;
  j.listen = (on = true) => {
    if (on === listening) return;
    listening = on;
    if (on) addEventListener('keydown', onKey);
    else removeEventListener('keydown', onKey);
  };
  j.dispose = () => j.listen(false);
  j.listen(listen); // (the key is live from the start unless asked otherwise: story.js counts on it)

  const up = () => Math.sqrt(2 * T.gravity * T.height);
  j.airTime = () => (2 * up()) / T.gravity;

  /** A jump move: { off, land } in seconds of the clip; `run` for the one taken at a run. */
  const moves = {};
  j.setClip = (clip, info, run = false) => {
    const action = hero.mixer.clipAction(clip);
    action.enabled = true;
    action.setEffectiveWeight(0);
    action.timeScale = 0;
    action.play();
    moves[run ? 'run' : 'stand'] = { clip, info, action };
    if (!run || !j.action) use(run ? 'run' : 'stand');
  };
  const use = (k) => {
    const m = moves[k] || moves.stand || moves.run;
    if (!m) return;
    if (j.action && j.action !== m.action) j.action.setEffectiveWeight(0);
    j.clip = m.clip;
    j.info = m.info;
    j.action = m.action;
    j.move = k;
  };

  j.update = (dt) => {
    const t = E.state.t;
    const at = hero.at;
    if (!at) return;
    // (j.near: a jump has a use here now, a broken place within 3 m of its edge or what the chase says (an awake
    // crawler near: j.nearAlso); the touch button shows only then (proof r08: "a jump button that is never needed"))
    const p = hero.pos;
    j.near = boxes.some((b) => {
      const dx = p.x - b.x, dz = p.z - b.z;
      return Math.abs(dx * b.ux + dz * b.uz) < b.hl + 3 && Math.abs(-dx * b.uz + dz * b.ux) < b.hw + 1;
    }) || !!j.nearAlso?.() || j.air;
    if (!j.air && j.wanted > t && j.enabled && !j.blocked && hero.acting === 0 && t >= lockUntil) {
      j.wanted = 0;
      j.air = true;
      j.vy = up();
      j.jumps++;
      j.tookOff = t;
      const mv0 = E.input.move?.();
      // (a small tilt of the stick walks, and a walking jump stays a small one; but at a gap's lip, turned to it, the
      // jump carries him over all the same: on a phone a gentle thumb dropped him in the hall's water every time, and
      // set him back at the edge, which reads as "u cant jump", the owner, 12-15)
      const held0 = !!(mv0 && mv0.k > 0.05 && (T.carry ?? 0) > 0);
      j.carrying = held0 && (mv0.mode !== 'walk' || gapAhead(at));
      use(hero.speed >= T.runFrom || j.carrying ? 'run' : 'stand');
      j.peak = at.y;
      j.from = { x: at.x, y: at.y, z: at.z };
    }
    if (j.air) {
      // a jump taken with the way held carries him at least TUNE.jump.carry m/s the way he faces, however tired
      // his step, and from a standstill at a lip too (so every crack a rested man can jump, a weary one can, and one
      // who stood in the light to look); with nothing held it stays where it is
      const mv = E.input.move?.();
      const sp = hero.speed ?? 0;
      if ((T.carry ?? 0) > sp && j.carrying && mv && mv.k > 0.05) {
        const extra = (T.carry - sp) * dt;
        j.airNav.move(at, Math.sin(hero.facing) * extra, Math.cos(hero.facing) * extra);
        hero.pos.x = at.x;
        hero.pos.z = at.z;
      }
      j.vy = Math.max(-T.fallMax, j.vy - T.gravity * dt);
      const y = at.y + j.vy * dt;
      // (coming down, he still lands on an edge a little above his feet: a jump that just reaches the far side of
      // a crack takes it, as a player's eye says it should, rather than dropping him in an inch short)
      const f = floors.below(at.x, at.z, at.y + (j.vy <= 0 ? T.ledge ?? 0 : 0));
      if (j.vy <= 0 && f && y <= f.y) {
        at.y = f.y;
        at.tri = f.tri;
        j.air = false;
        j.vy = 0;
        j.landed = t;
        j.lastFall = j.peak - f.y;
        lockUntil = t + T.takeoffLock;
      } else at.y = y;
      // came down into a broken place: back at the edge he jumped from (nothing more lost: the way is the test)
      if (j.air && !f && j.from && at.y < j.from.y - 1.2) {
        const back = nav.nearest(j.from.x, j.from.z, j.from.y);
        at.x = back.x;
        at.y = back.y;
        at.z = back.z;
        at.tri = back.tri;
        hero.pos.set(back.x, back.y, back.z);
        j.air = false;
        j.vy = 0;
        j.landed = t;
        j.fell++;
        j.fellAt = t;
        lockUntil = t + 0.4;
      }
      j.peak = Math.max(j.peak, at.y);
      hero.pos.y = at.y;
      j.feet = f ? at.y - f.y : 9; // (over open air nothing below can reach him)
    } else j.feet = 0;
    pose(dt, t);
  };

  /* the move: blended over his walk and run while he is in the air, and a moment after he lands */
  function pose(dt, t) {
    if (!j.action) return;
    const target = j.air ? 1 : t - j.landed < 0.18 ? 1 : 0;
    j.w += (target - j.w) * (1 - Math.exp(-dt / (target ? 0.05 : 0.08)));
    if (j.w < 0.01 && !j.air) {
      j.w = 0;
      j.action.setEffectiveWeight(0);
      return;
    }
    const { off, land } = j.info;
    let time;
    if (j.air) {
      const p = Math.min(1, (t - j.tookOff) / j.airTime());
      time = off + p * (land - off - 0.03);
    } else time = Math.min(j.clip.duration - 0.001, land + (t - j.landed));
    j.action.time = Math.max(0, time);
    const A = hero.actions;
    const k = 1 - j.w;
    for (const n of ['Idle', 'Walk', 'Run']) A[n].setEffectiveWeight(A[n].getEffectiveWeight() * k);
    A.Act.setEffectiveWeight(A.Act.getEffectiveWeight() * k);
    j.action.setEffectiveWeight(j.w);
    hero.mixer.update(0); // (the pose again, with the jump in it)
  }

  return j;
}

/**
 * The jump for a chapter of the story (see the head of this file). ch.nav must already be the place's walk floor; from
 * here on it is a getter: that floor, or while he is in the air the jump's own. Setting ch.nav still sets the floor.
 */
export async function addJump(E, ch, { gaps, heroUrl } = {}) {
  let own = ch.nav;
  const floors = makeFloors(own);
  const J = makeJump(E, { nav: own, floors, gaps, listen: false });
  J.floors = floors;
  Object.defineProperty(J, 'walk', { get: () => own });
  Object.defineProperty(ch, 'nav', {
    get: () => (J.air ? J.airNav : own),
    set: (v) => (own = v),
    configurable: true,
    enumerable: true,
  });
  // the moves (Mixamo's standing and running jumps), fitted to whichever hero the engine loaded
  const url = heroUrl ?? (E.params.get('hero') === 'practice' ? 'assets/practice/hero.glb' : 'assets/standin/hero.glb');
  try {
    const fit = await fitJump(E, url);
    if (fit) {
      J.moves = {};
      for (const k of ['stand', 'run']) {
        const m = fit[k];
        if (!m) continue;
        J.setClip(m.clip, m, k === 'run');
        J.moves[k] = { off: +m.off.toFixed(3), land: +m.land.toFixed(3), seconds: +m.clip.duration.toFixed(3) };
      }
    }
  } catch (e) {
    console.warn('jump: the jump moves were not fitted; he jumps in his running or standing pose', e);
  }
  let button = null;
  J.enter = () => {
    J.listen(true);
    J.enabled = true;
    button ??= jumpButton(() => J.request(), () => J.near);
  };
  J.leave = () => {
    J.listen(false);
    button?.dispose();
    button = null;
    J.air = false;
    J.w = 0;
    J.action?.setEffectiveWeight(0);
  };
  Object.defineProperty(J, 'buttonShowing', { get: () => !!button?.showing });
  return J;
}

/**
 * Makes the jump move for this hero: fits the Mixamo jump (assets/moves/jump.glb) with the engine's own fitter, on a
 * fresh copy of his file (fitMoves wants him as he rests), then takes out the hips' rise (the game lifts him itself)
 * and any travel over the ground. Returns { clip, off, land } or null when there is no jump file.
 */
export async function fitJump(E, heroUrl) {
  // (asked of moves.json first, so a game without the jumps yet asks for no file that is not there)
  const list = await fetch('assets/moves/moves.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const have = ['jump', 'runjump'].filter((n) => list?.moves?.some((m) => m.file.endsWith('/' + n + '.glb')));
  if (!have.length) return null;
  const { loadMoves, fitMoves } = await import('../moves.js');
  const moves = await loadMoves('assets/moves/', have);
  if (!moves || !Object.keys(moves).length) return null;
  const fresh = await E.loadGLB(heroUrl);
  const fit = fitMoves(fresh.scene, moves);
  if (!fit) return null;
  const out = {};
  for (const [name, clip] of Object.entries(fit.clips)) {
    const run = /run/i.test(name);
    const one = tidyJump(fresh.scene, clip);
    one.report = fit.report.moves[name] || {};
    clip.name = run ? 'RunJump' : 'Jump';
    out[run ? 'run' : 'stand'] = one;
  }
  return out.stand || out.run ? out : null;
}

/* the hips: no travel over the ground, and no rise above where they stand at the first frame (the game lifts him);
   then where his feet leave and meet the ground, measured on him: the longest stretch where both feet are up */
function tidyJump(model, clip) {
  const hips = clip.tracks.find((tr) => /hips?\.position$/i.test(tr.name) || tr.name.endsWith('.position'));
  if (hips) {
    const v = hips.values;
    const x0 = v[0], y0 = v[1], z0 = v[2];
    for (let i = 0; i < v.length; i += 3) {
      v[i] = x0;
      v[i + 2] = z0;
      if (v[i + 1] > y0) v[i + 1] = y0;
    }
  }
  const bones = [];
  model.traverse((o) => o.isBone && bones.push(o));
  const find = (re) => bones.find((b) => re.test(b.name));
  const L = find(/LeftToeBase|toeL/i) || find(/LeftFoot|footL/i);
  const R = find(/RightToeBase|toeR/i) || find(/RightFoot|footR/i);
  let off = clip.duration * 0.3, land = clip.duration * 0.7;
  if (L && R) {
    const mixer = new THREE.AnimationMixer(model);
    const act = mixer.clipAction(clip);
    act.play();
    const v = new THREE.Vector3();
    const ys = [];
    const n = Math.max(2, Math.round(clip.duration * 30));
    for (let i = 0; i <= n; i++) {
      mixer.setTime(Math.min(clip.duration - 1e-4, (i / n) * clip.duration));
      model.updateMatrixWorld(true);
      ys.push(Math.min(L.getWorldPosition(v).y, R.getWorldPosition(v).y));
    }
    act.stop();
    mixer.uncacheRoot(model);
    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model, true);
    const ground = Math.min(...ys);
    const up = (box.max.y - box.min.y) * 0.035;
    let best = [-1, -1], a = -1;
    ys.forEach((y, i) => {
      if (y - ground > up) {
        if (a < 0) a = i;
        if (i - a > best[1] - best[0]) best = [a, i];
      } else a = -1;
    });
    if (best[0] >= 0) {
      off = (best[0] / n) * clip.duration;
      land = (Math.min(n, best[1] + 1) / n) * clip.duration;
    }
  }
  return { clip, off, land };
}

