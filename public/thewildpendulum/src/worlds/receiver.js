/*
 * World 7: The Receiver. Short 8, "Your Brain Is a Radio".
 * Target picture: the owner's reference 03 (refs/look/03-cone-tree-hall.jpg): a vast hall of brushed metal, cool
 * teal in the shade and gold where low light crosses it, and in its middle a bare tree hung with polished metal
 * horns, its foot in a nest of twigs. The dream follows the owner's reference 14 (carved masks adrift in a teal void).
 *
 * The hall and its light are in receiver/hall.js, the tree and its horns in receiver/tree.js, the sparks in
 * receiver/sparks.js, the dream's masks in receiver/masks.js. Here: what you do (PLAN.md section 5, world 7).
 *
 *   1. Sit still (stand still, and you sit). Sparks arrive anyway: each is born as a point in the throat of a horn
 *      and grows as it comes to you along its trail.
 *   2. Catch one (click while it is before you) and you ride it backward along its trail to the horn it began in.
 *      Not the source: the amplifier.
 *   3. Four great horns are turned toward you, each listening to another station. Tune chooses the horn, and the
 *      tree answers your note greatly. Sitting still turns the loud one down: behind the hall as it is, the same
 *      hall drawn as a painted dream, as pure pattern in gold line, as golden light.
 *   4. The field note; then darkness, held until one spark arrives.
 *
 * Stillness here is of the body: you may look about, and Tune, while you sit.
 */
import * as THREE from 'three/webgpu';
import { PI, ease, clamp01 } from '../lib/look.js';
import { TX } from '../texts.js';
import { EYE } from '../engine.js';
import { makeHall, HALL } from './receiver/hall.js';
import { makeTree, TREE } from './receiver/tree.js';
import { makeSparks } from './receiver/sparks.js';
import { makeMasks } from './receiver/masks.js';

const NOTES = [164.81, 196.0, 246.94, 293.66]; // the four stations' notes: E, G, B, D (the game's own tones)
const AT = [0.125, 0.375, 0.625, 0.875]; // where each station stands on Tune
const SIT = 0.6; // how far the eye comes down when you sit
const LIGHT = 0.54; // how bright the golden light is drawn (it is gold, not white)
const SEAT = [-4.5, 13.5]; // where the stills sit

export default async function makeReceiver(E) {
  const { player, rest, state, tune } = E;
  const scene = new THREE.Scene();
  const hall = await makeHall(E, scene);
  const tree = await makeTree(E, scene, hall);
  const sparks = makeSparks(E, scene, tree);
  const masks = await makeMasks(E, scene, hall, tree, new THREE.Vector3(SEAT[0], 1.1, SEAT[1]));
  const u = hall.u;
  const TXR = TX.receiver;

  const FRESH = { t: 0, stage: 0, tStage: 0, still: 0, quiet: 0, arrived: 0, nextSpark: 0, sel: 0, lock: -1, answers: 0, humT: -100, arriveT: -100, dark: 0, noted: false, done: false, doneT: 0, left: false };
  const s = { ...FRESH, seen: [0, 0, 0, 0], w: [1, 0, 0, 0], said: {}, ride: null, last: null };
  const P = new THREE.Vector3(), Q = new THREE.Vector3(), D = new THREE.Vector3(), B = new THREE.Vector3(), fwd = new THREE.Vector3();
  const say = (k, sec = 9) => {
    if (s.said[k]) return;
    s.said[k] = true;
    E.say(TXR[k], sec);
  };
  const next = (n) => ((s.stage = n), (s.tStage = 0));
  const eyeNow = (out) => out.set(player.pos.x, player.pos.y + (world.eye ?? EYE), player.pos.z);
  /** Turns the eye toward looking along `dir`, a part of the way each frame. */
  const turnToward = (dir, dt, rate) => {
    const yaw = Math.atan2(-dir.x, -dir.z), pitch = Math.asin(Math.max(-1, Math.min(1, dir.y)));
    const dy = ((((yaw - player.yaw + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
    const k = dt > 0 ? 1 - Math.exp(-dt * rate) : 0;
    player.yaw += dy * k;
    player.pitch += (pitch - player.pitch) * k;
  };

  /* ───────── following a spark back to where it starts ───────── */
  const startRide = (sp) => {
    sp.state = 'held';
    const horn = sp.horn;
    const sStop = Math.min(0.6, (horn.len + horn.r * 1.7) / sp.len); // (you stop where its mouth just fills your view)
    s.ride = { sp, phase: 'out', k: 0, t: 0, s0: sp.s, from: eyeNow(new THREE.Vector3()), seat: { x: player.pos.x, z: player.pos.z }, sStop, gap: 2.6, dur: Math.max(6, Math.min(12, (sp.len * (1 - sStop)) / 3.8)) };
    world.move = rideMove;
    tree.hotU.at.value.set(horn.throat.x, horn.throat.y, horn.throat.z, horn.len * 1.25);
    next(4);
    E.audio?.bell(392, 0.4);
  };
  const rideMove = (dt) => {
    const r = s.ride;
    if (!r || r.phase === 'pose') return;
    const sp = r.sp;
    r.t += dt;
    if (r.phase === 'out') {
      r.k = Math.min(1, r.k + dt / r.dur);
      const sCam = 1 - (1 - r.sStop) * ease(r.k);
      sparks.pointAt(sp, sCam, P);
      // (you leave from where your eye was, should it not have been quite at the trail's end)
      player.pos.copy(r.from).lerp(P, ease(clamp01(r.t / 1.5)));
      // the spark runs back ahead of you, and shrinks as it goes
      sp.s = Math.max(0, Math.min(r.s0, sCam - r.gap / sp.len));
      sp.fade = sp.trail = 1;
      sparks.pointAt(sp, Math.max(0, sCam - 3.5 / sp.len), Q);
      turnToward(D.subVectors(Q, player.pos).normalize(), dt, 2.0);
      if (r.k >= 1) {
        r.phase = 'hold';
        r.t = 0;
        say('amplifier', 11);
        E.audio?.bell(246.94, 0.5);
      }
    } else if (r.phase === 'hold') {
      // at the horn's mouth: the spark goes on down to the point it began as
      sp.s = Math.max(0, sp.s - (dt * 0.9) / sp.len);
      turnToward(D.copy(sp.horn.axis).negate(), dt, 1.6);
      // and from that point others begin, and grow as they pass you
      if (r.t > 2.4 && r.t < 7.2 && s.t > s.nextSpark) {
        s.nextSpark = s.t + 1.7;
        Q.copy(player.pos).addScaledVector(sp.horn.axis, 7).add(B.set(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).multiplyScalar(2.6));
        const born = sparks.spawn(sp.horn, Q.clone(), 5.5, 0.8, 0.25);
        if (born) born.mute = true;
      }
      if (r.t > 9.8) {
        r.phase = 'back';
        r.t = 0;
        r.backFrom = player.pos.clone();
        sp.state = 'fade';
      }
    } else {
      // back down to where you sat, in one slow curve, turning to the tree
      const e = ease(Math.min(1, r.t / 6.5));
      Q.set(r.seat.x, EYE - SIT, r.seat.z);
      B.copy(r.backFrom).lerp(Q, 0.5);
      B.y = Math.max(r.backFrom.y, Q.y) + 1.0;
      player.pos.copy(r.backFrom).multiplyScalar((1 - e) * (1 - e)).addScaledVector(B, 2 * e * (1 - e)).addScaledVector(Q, e * e);
      turnToward(D.set(-player.pos.x, TREE.C.y - 1.6 - player.pos.y, -player.pos.z).normalize(), dt, 1.4);
      if (r.t >= 6.5) {
        world.move = null;
        player.pos.set(r.seat.x, 0, r.seat.z);
        player.vel.set(0, 0, 0);
        s.ride = null;
        s.still = 5;
        s.quiet = 1;
        tune.n = tune.prev = AT[0];
        next(5);
      }
    }
  };
  sparks.onArrive = (sp) => {
    if (sp.mute) return;
    if (sp === s.last) {
      // the one you watched arrive
      s.done = true;
      s.doneT = 0;
      E.audio?.bell(196, 0.9);
      E.audio?.bell(392, 0.4);
      return;
    }
    s.arrived++;
    s.arriveT = s.t; // (the place's song rings its bells for it: music.js)
    E.audio?.bell(NOTES[s.arrived % 4] * 2, 0.2);
  };

  const solids = scene.children.filter((o) => o.isMesh && o !== hall.shafts && !sparks.pool.some((sp) => sp.line === o) && !masks.meshes.some((mk) => mk.mesh === o));
  const hornsAll = [...tree.hornMeshes, ...tree.stations.map((st) => st.mesh)]; // (in the dream they have thinned quite away, and are not drawn)
  const reset = () => {
    Object.assign(s, FRESH, { seen: [0, 0, 0, 0], w: [1, 0, 0, 0], said: {}, ride: null, last: null });
    sparks.clear();
    world.move = null;
    world.eye = EYE;
    u.way.value.set(1, 0, 0, 0);
    u.hum.value.set(0, 0);
    for (const x of tree.stationU) x.value = 0;
    tree.hotU.k.value = 0;
    E.fx.flash.value.setRGB(0, 0, 0);
  };
  /** What each way of drawing gets, from where Tune stands and how quiet you are. */
  const setWays = () => {
    const q = ease(s.quiet);
    let wx = 1, wy = 0, wz = 0, ww = 0;
    if (s.stage === 2 || s.stage === 3) wx = 1 - 0.56 * q; // sitting: the hall dims, and the sparks show
    else if (s.stage === 4) wx = 0.5;
    else if (s.stage >= 5) {
      const loud = 1 - q; // sitting still turns the loud one down
      const faint = 1 - loud;
      wx = loud + faint * s.w[0] * 0.7;
      // (while the loud one is up, the station you are tuned to is barely there)
      wy = faint * s.w[1] + loud * 0.08 * s.w[1];
      wz = faint * s.w[2] + loud * 0.1 * s.w[2];
      ww = (faint * s.w[3] + loud * 0.07 * s.w[3]) * LIGHT;
    }
    const dk = 1 - ease(s.dark);
    u.way.value.set(wx * dk, wy * dk, wz * dk, ww * dk);
  };

  const world = {
    name: 'receiver',
    title: 'The Receiver',
    scene,
    spawn: [0, 22.4, 0, 0.21],
    post: { bloom: [0.3, 0.55, 0.86], exposure: 1.36, bokeh: 0.05, grain: 0.17, ao: 0.5, range: 120, rangeK: 3 },
    arrive: { h: 0.0, dur: 0.1 },
    walk: { speed: 3.0, run: 6 },
    restReach: 60,
    tuneScale: 1.6,
    eye: EYE,
    move: null,
    s, u, hall, tree, sparks, masks,

    enter() {
      reset();
      tune.n = tune.prev = AT[0];
      // (?at=receiver&dream: straight to the painted dream, sitting where the stills sit, to look at the masks
      // without playing up to them. Stand still and look about; walk, and the hall is back)
      if (E.params.has('dream')) {
        world.pose('dream');
        E.teleport(SEAT[0], SEAT[1], toTree, 0.42);
      }
    },
    leave() {
      reset();
    },

    update(dt) {
      s.t += dt;
      s.tStage += dt;
      u.t.value = s.t;
      u.frame.value = (u.frame.value + 1) % 64;
      const live = state.started;
      u.restC.value.copy(rest.c);
      u.restR.value = rest.r;
      u.restAmt.value = rest.amt * (1 - ease(s.dark));
      u.restPhase.value = (state.t - rest.since) * 0.4;

      // stillness of the body: stand still and you sit; walk and you are up again
      s.still = player.moved > 0.25 ? 0 : s.still + dt;
      const sitting = s.stage >= 2 && live && (s.still > 1.2 || !!s.ride);
      s.quiet += ((sitting ? 1 : 0) - s.quiet) * (1 - Math.exp(-dt * (sitting ? 0.55 : 2.4)));
      world.eye = s.ride ? 0 : EYE - SIT * ease(s.quiet);

      // thoughts arrive anyway
      if ((s.stage === 2 || s.stage === 3) && s.quiet > 0.6 && s.t > s.nextSpark && live) {
        s.nextSpark = s.t + 2.6 + Math.random() * 1.6;
        eyeNow(P).y -= 0.12;
        sparks.spawn(sparks.hornFor(P), P.clone(), 7 + Math.random() * 2.5);
      }

      /* the level */
      if (s.stage === 0 && s.t > 3 && live) (say('make', 8), next(1));
      else if (s.stage === 1 && s.tStage > 9.5) (say('still', 12), next(2));
      else if (s.stage === 2 && (s.arrived >= 2 || s.tStage > 40)) (say('follow', 7.5), next(3));
      else if (s.stage === 5) {
        if (s.tStage > 2.5) say('stations', 12);
        if (s.tStage > 9) say('loud', 13);
        // Tune chooses the horn; left alone, it settles on the nearest station
        const sel = Math.max(0, Math.min(3, tune.n * 4 - 0.5));
        const k = Math.round(sel);
        const tuning = state.t - tune.last < 0.4;
        if (!tuning && live && dt > 0) tune.n += (AT[k] - tune.n) * (1 - Math.exp(-dt * 2.2));
        s.sel = sel;
        for (let i = 0; i < 4; i++) s.w[i] = ease(clamp01((0.75 - Math.abs(sel - i)) / 0.5));
        // come to rest on a station, and its horn gives your whisper back as a great answer
        if (tuning && Math.abs(sel - s.lock) > 0.3) s.lock = -1;
        if (!tuning && live && Math.abs(sel - k) < 0.1 && s.lock !== k) {
          s.lock = k;
          s.answers++;
          s.humT = s.t;
          E.audio?.bell(NOTES[k] / 2, 0.85);
          E.audio?.bell(NOTES[k], 0.35);
        }
        for (let i = 1; i < 4; i++) if (u.way.value.getComponent(i) > (i === 3 ? 0.8 * LIGHT : 0.8)) s.seen[i] += dt;
        // (not before both lines have had their time)
        if (s.seen[1] > 3.2 && s.seen[2] > 3.2 && s.seen[3] > 3.2 && s.tStage > 28) next(6);
      } else if (s.stage === 6 && s.tStage > 2.5 && !s.noted) {
        s.noted = true;
        E.note(TXR.note).then(() => next(7));
      } else if (s.stage === 7) {
        // darkness, held until one spark arrives
        s.dark = Math.min(1, s.dark + dt / 6);
        if (s.tStage > 1.5) say('comes', 13);
        if (!s.last && s.tStage > 16) {
          eyeNow(P).y -= 0.12;
          const horn = tree.stations.reduce((a, b) => (Q.subVectors(P, b.mouth).normalize().dot(b.axis) > D.subVectors(P, a.mouth).normalize().dot(a.axis) ? b : a));
          s.last = sparks.spawn(horn, P.clone(), 12, 1.25, 0.6);
        } else if (s.last && !s.done && s.last.state === 'come') {
          // (should you have moved, it still comes to you)
          eyeNow(P).y -= 0.12;
          if (P.distanceTo(s.last.to) > 0.3) sparks.lay(s.last, s.last.horn, P, 0.6);
        }
        if (s.done) {
          s.doneT += dt;
          const k = ease(clamp01(s.doneT / 2.6));
          E.fx.flash.value.setRGB(0.62 * k, 0.5 * k, 0.3 * k);
          if (s.doneT > 2.8 && !s.left) {
            s.left = true;
            E.save.set('receiver', true);
            E.home();
          }
        }
      }
      // the tree's answer: rings running out over floor and wall
      const since = s.t - s.humT;
      u.hum.value.set(since * 13, since < 10 ? Math.exp(-since / 3.4) : 0);
      for (let i = 0; i < 4; i++) {
        const want = s.stage === 5 || s.stage === 6 ? 0.22 + 0.78 * s.w[i] : 0;
        tree.stationU[i].value += (want * (1 - s.dark) - tree.stationU[i].value) * (dt > 0 ? 1 - Math.exp(-dt * 3) : 1);
      }
      setWays();
      // (the horn you followed a thought back to answers while you are at it; quite dark, nothing of the hall is drawn)
      const atHorn = s.ride && (s.ride.phase === 'hold' || s.ride.phase === 'pose') ? 1 : 0;
      tree.hotU.k.value += (atHorn - tree.hotU.k.value) * (dt > 0 ? 1 - Math.exp(-dt * 1.2) : 1);
      const seen = s.dark < 0.999;
      for (const o of solids) o.visible = seen;
      if (u.way.value.y > 0.82) for (const o of hornsAll) o.visible = false;
      hall.shafts.visible = u.way.value.x > 0.002;
      sparks.update(dt);
      hall.mist.update(s.t);
      E.camera.getWorldDirection(fwd);
      masks.update(dt, s.t, E.camera.position, fwd, Math.atan2(player.pos.x, player.pos.z));

      // sound: the hall's air; your note and the station's low note while you tune; near silence in the dark
      const dk = 1 - ease(s.dark);
      const lo = Math.floor(Math.min(2.999, s.sel)), fr = s.sel - lo;
      const hz = NOTES[lo] * Math.pow(NOTES[lo + 1] / NOTES[lo], fr);
      const tuning = s.stage === 5 && state.t - tune.last < 0.5;
      E.audio?.set({ hz, mine: tuning ? 0.5 : s.stage === 5 ? 0.1 : 0, air: 0.7 * dk + 0.08, airHz: 260 - 110 * s.quiet, drone: (0.16 + 0.26 * s.quiet) * dk, droneHz: s.stage >= 5 ? NOTES[Math.round(s.sel)] / 4 : 61.74, rest: rest.amt * 0.4 });
    },

    reach() {
      if (s.ride) return '';
      if (s.stage === 2) return s.quiet < 0.5 && s.tStage > 5 ? TXR.ui.still : '';
      if (s.stage === 3) return sparks.inView(0.6) ? TXR.ui.follow : s.quiet < 0.5 ? TXR.ui.still : '';
      if (s.stage === 5) return s.quiet < 0.5 ? (s.tStage > 20 ? TXR.ui.loud : '') : s.sel < 0.5 && s.tStage > 24 ? TXR.ui.faint : '';
      if (s.stage === 7) return s.last && !s.done ? TXR.ui.watch : '';
      return '';
    },
    act() {
      if (s.stage !== 3 || s.ride) return;
      const sp = sparks.inView(0.6);
      if (sp) startRide(sp);
    },
    ribbon: () => (s.stage === 5 ? { mine: NOTES[0] * Math.pow(NOTES[3] / NOTES[0], s.sel / 3), other: NOTES[Math.round(s.sel)] } : null),
    confine(p) {
      const far = Math.hypot(p.x, p.z);
      const out = HALL.R - 0.9, inn = HALL.NEST - 0.3;
      if (far > out) (p.x *= out / far), (p.z *= out / far);
      else if (far < inn && far > 0) (p.x *= inn / far), (p.z *= inn / far);
    },
    focus: () => (s.ride ? 4 : 22),
    status: () => `stage ${s.stage} quiet ${s.quiet.toFixed(2)} arrived ${s.arrived} sel ${s.sel.toFixed(2)} seen ${s.seen.map((x) => x.toFixed(1)).join(' ')} ride ${s.ride?.phase ?? '-'} dark ${s.dark.toFixed(2)}`,

    /* for stills and tests */
    /** Puts the level at a point of its course: 'hall' | 'sparks' | 'source' | 'answer' | 'dream' | 'pattern' | 'light' | 'dark'. */
    pose(name = 'hall') {
      reset();
      next(1);
      const seatEye = new THREE.Vector3(SEAT[0], EYE - SIT - 0.12, SEAT[1]);
      const sit = () => ((s.quiet = 1), (s.still = 9));
      if (name === 'sparks') {
        next(3);
        sit();
        POSE_SPARKS.forEach(([hi, at, bx, by, bz]) => {
          const sp = sparks.spawn(sparkHorns[hi], seatEye.clone(), 8);
          Object.assign(sp, { bowX: bx, bowY: by, bowZ: bz, t: 8 * Math.pow(at, 1 / 1.6), s: at });
          sparks.lay(sp, sp.horn, seatEye, 0.3);
          sparks.show(sp);
        });
      } else if (name === 'source') {
        next(4);
        sit();
        const sp = sparks.spawn(SOURCE.horn, seatEye.clone(), 8);
        Object.assign(sp, { bowX: 0.5, bowY: 0.5, bowZ: 0.5, state: 'held', s: 0.012 });
        sparks.lay(sp, sp.horn, seatEye, 1);
        sparks.show(sp);
        s.ride = { phase: 'pose', sp };
        world.move = rideMove;
        tree.hotU.at.value.set(sp.horn.throat.x, sp.horn.throat.y, sp.horn.throat.z, sp.horn.len * 1.25);
        const born = sparks.spawn(SOURCE.horn, sparks.pointAt(sp, 0.5, new THREE.Vector3()).add(new THREE.Vector3(1.4, 0.9, 0.6)), 5.5, 0.8, 0.25);
        Object.assign(born, { t: 5.5 * Math.pow(0.3, 1 / 1.6), s: 0.3, mute: true });
        sparks.show(born);
      } else if (name === 'answer') {
        next(5);
        tune.n = tune.prev = AT[0];
        s.lock = 0;
        s.humT = s.t - 2.4;
      } else if (name === 'dream' || name === 'pattern' || name === 'light') {
        next(5);
        sit();
        const k = { dream: 1, pattern: 2, light: 3 }[name];
        tune.n = tune.prev = AT[k];
        s.lock = k;
        s.sel = k;
        s.w = [0, 1, 2, 3].map((i) => (i === k ? 1 : 0));
        tree.stationU.forEach((x, i) => (x.value = 0.22 + 0.78 * s.w[i]));
        s.said = { stations: 1, loud: 1 };
      } else if (name === 'dark') {
        next(7);
        sit();
        s.dark = 1;
        s.said = { comes: 1 };
        s.last = sparks.spawn(tree.stations[1], seatEye.clone(), 12, 1.25, 0.6);
        Object.assign(s.last, { bowX: 0.35, bowY: 0.6, bowZ: 0.5, t: 12 * Math.pow(0.74, 1 / 1.6), s: 0.74 });
        sparks.lay(s.last, s.last.horn, seatEye, 0.6);
        sparks.show(s.last);
      }
      setWays();
    },
  };

  /* ───────── fixed things for the stills ───────── */
  // the horns the stills' sparks come from, and the one a still looks into: the same ones every time
  const seat3 = new THREE.Vector3(SEAT[0], EYE - SIT, SEAT[1]);
  const faces = (h) => P.subVectors(seat3, h.mouth).normalize().dot(h.axis); // how squarely a horn's mouth is turned to the stills' seat
  const sparkHorns = tree.horns.filter((h) => h.station === undefined && h.type === 1 && h.r > 0.22 && h.mouth.y > 4).sort((a, b) => faces(b) - faces(a)).slice(0, 6);
  const POSE_SPARKS = [[0, 0.36, 0.4, 0.7, 0.5], [2, 0.6, 0.62, 0.3, 0.45], [4, 0.8, 0.5, 0.8, 0.55]];
  const SOURCE = { horn: sparkHorns.find((h) => h.r > 0.3) ?? sparkHorns[0] ?? tree.stations[1] };
  {
    // where the eye is at the end of a ride to that horn: a little way out from its mouth, looking in
    const h = SOURCE.horn;
    const at = h.mouth.clone().addScaledVector(h.axis, h.r * 1.7);
    SOURCE.view = { at: [at.x, at.z, Math.atan2(h.axis.x, h.axis.z), Math.asin(-h.axis.y)], y: at.y };
  }
  const toTree = Math.atan2(SEAT[0], SEAT[1]);
  world.views = [
    { name: '1-hall', at: [0, 22.4, 0, 0.21], fov: 45, prep: () => world.pose('hall') }, // the framing of reference 03
    { name: '2-under', at: [4, 9, 0.42, 0.72], fov: 70, prep: () => world.pose('hall') }, // under the crown: the horns
    { name: '3-openings', at: [-16, -6, -PI / 2, 0.343], fov: 60, prep: () => world.pose('hall') }, // toward the sun: the light coming in
    { name: '4-sparks', at: [SEAT[0], SEAT[1], toTree, 0.5], prep: () => world.pose('sparks') }, // sitting still: thoughts arrive anyway
    { name: '5-source', at: SOURCE.view.at, y: SOURCE.view.y, fov: 60, prep: () => world.pose('source') }, // followed back: the point it began as
    { name: '6-answer', at: [-9, 17, -0.5, 0.2], prep: () => world.pose('answer') }, // the tree's answer running out over the hall
    { name: '7-dream', at: [SEAT[0], SEAT[1], toTree, 0.42], prep: () => world.pose('dream') }, // the loud one turned down: the painted dream
    { name: '8-pattern', at: [SEAT[0], SEAT[1], toTree, 0.42], prep: () => world.pose('pattern') }, // pure pattern
    { name: '9-light', at: [SEAT[0], SEAT[1], toTree, 0.42], prep: () => world.pose('light') }, // golden light
    {
      name: '10-dark', at: [SEAT[0], SEAT[1], toTree, 0.36], prep: () => world.pose('dark'), // the last spark, arriving
      // (the eye is on it, a little to one side)
      after: () => {
        sparks.pointAt(s.last, s.last.s, P).sub(Q.set(SEAT[0], EYE - SIT, SEAT[1])).normalize();
        player.yaw = Math.atan2(-P.x, -P.z) + 0.1;
        player.pitch = Math.asin(P.y) - 0.07;
      },
    },
  ];
  return world;
}
