import * as THREE from 'three';

/*
 * What the player's body and attention do, as rules: how you walk and slide past things, what makes you forget
 * yourself, how you sleep and wake, and what attention going two ways at once is worth. main.js asks these each
 * frame; nothing here draws or sounds.
 */

export const WALK = 2.4, HURRY = 4.4; // m/s

/* ── the light held on something ── */
// how fast it works, a second: with the light alone, and with the light and yourself remembered at once
const HOLD = { stone: [0.34, 0.8], companion: [0.28, 0.56], hollow: [0.4, 0.8], mask: [1 / 2.6, 1 / 1.1] };
export const holdRate = (what, both) => HOLD[what][0] + (HOLD[what][1] - HOLD[what][0]) * both;

/* ── walking ── */
const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _w = new THREE.Vector3();

/** Eases `vel` toward `wish` through a middle step, so that starts and stops are quick and still soft. */
export const pace = (vel, push, wish, dt) => {
  const k = 1 - Math.exp(-dt * (wish.lengthSq() > 0 ? 13 : 19));
  push.lerp(wish, k);
  vel.lerp(push, k);
};

/** The way of one step (half a stride), by speed: longer when you hurry, so the feet never patter. */
const stepLength = (speed) => 1.02 + speed * 0.21;
/** How much further the walk's phase goes: a footfall each time it passes a whole number of pi. */
export const strideOf = (speed, dt) => (Math.PI * speed * dt) / stepLength(speed);

/**
 * A long way. Walking straight on toward something far, the steps grow longer by themselves, by two fifths at most;
 * near it, turning, or stopping, they are as ever. (From place to place it is a hundred metres and more.)
 */
export const createLongWay = () => {
  let yaw = 0, on = 0;
  /** w: { dt, yaw, ahead (walking forward at full pace), far (metres to where the way leads), more (how much longer at most: 0.4) }. Returns what the pace is multiplied by. */
  return (w) => {
    const d = Math.atan2(Math.sin(w.yaw - yaw), Math.cos(w.yaw - yaw));
    yaw += d * (1 - Math.exp(-w.dt * 0.8));
    on = w.ahead && Math.abs(d) < 0.35 ? Math.min(1, on + (w.dt / 7) * ((w.more ?? 0.4) / 0.4)) : Math.max(0, on - w.dt / 0.6);
    return 1 + (w.more ?? 0.4) * THREE.MathUtils.smoothstep(on, 0.3, 1) * THREE.MathUtils.smoothstep(w.far, 7, 18);
  };
};

/*
 * Touching something. What pushed you out this frame is remembered for a moment, and what you wish is bent along
 * it: walking at a slant into a stone, a pier or a sleeper carries you round it at nearly your full pace. Walking
 * straight at something big stops you there; whoever walks on against it for a second means to go on, and is taken
 * round it (a stone on the last walk into the light held a player for twenty seconds).
 */
export const createTouch = () => {
  const n = new THREE.Vector3();
  let until = -1, side = 0, sideAt = -9, pressed = 0, pressedAt = -9;
  return {
    /** Moves `pos` out of whatever it is in (collide), and takes from `vel` what went into it. */
    meet(pos, vel, collide, t) {
      _v.copy(pos);
      collide(pos);
      _n.subVectors(pos, _v).setY(0);
      const l = _n.length();
      if (l < 1e-5) return;
      n.copy(_n.divideScalar(l));
      until = t + 0.12;
      const into = -vel.dot(n);
      if (into > 0) vel.addScaledVector(n, into);
    },
    /** Bends `wish` along what is touched. round: also when met head on (people: they are always walked round). stay: you are meant to stand there (a stone's words, still to be read). */
    bend(wish, t, round, stay = false) {
      if (t > until) return;
      pressed = t - pressedAt < 0.3 && !stay ? pressed + Math.min(t - pressedAt, 0.05) : 0;
      pressedAt = t;
      if (pressed > 0.9) round = true;
      const speed = wish.length();
      if (speed < 0.01) return;
      const into = -wish.dot(n) / speed;
      if (into <= 0) return;
      // along it, to the side you lean to (and that side is kept for a moment, so it does not dither)
      const lean = (wish.x * -n.z + wish.z * n.x) / speed;
      if (stay && Math.abs(lean) < 0.45) {
        until = t + 0.12; // (standing there is still touching it: let go for a moment, and step by step you slid off to one side)
        return void wish.set(0, 0, 0);
      }
      if (t - sideAt > 0.6 || Math.abs(lean) > 0.3) side = lean < 0 ? -1 : 1;
      sideAt = t;
      const k = round ? 0.75 : THREE.MathUtils.smoothstep(Math.abs(lean), 0.16, 0.5);
      wish.set(-n.z * side, 0, n.x * side).multiplyScalar(speed * Math.max(Math.abs(lean), k * 0.92));
    },
  };
};

/*
 * Going round things before you come to them. A trunk two steps before your eyes is a wall of bark, most of all in a
 * phone's narrow picture, and "Remember" turns you to a place as the crow flies, through whatever stands between: so
 * whoever walks toward something round is led past it, a little to the side they already lean to. The eyes stay
 * where they were.
 */
export const createWayRound = () => {
  let held = null, side = 1, heldAt = -9, best = null, gap = 0, room = 0, begin = 0;
  const u = new THREE.Vector3();
  return {
    /** Before a frame's things are offered: which way one wishes to go. */
    ask(wish) {
      best = null;
      gap = Infinity;
      u.copy(wish).setY(0);
      return u.lengthSq() > 1e-4 && !!u.normalize();
    },
    /** Something round on the plain. r: its size; clear: how far from it you pass; from: how far off that begins. */
    offer(what, x, z, r, clear, from, pos) {
      const dx = x - pos.x, dz = z - pos.z, d = Math.hypot(dx, dz), g = d - r;
      if (g > from || g > gap || dx * u.x + dz * u.z <= 0 || Math.abs(dx * u.z - dz * u.x) >= r + clear) return;
      (best = what), (gap = g), (room = r + clear), (begin = from);
    },
    /** Turns `wish` past the nearest of them. */
    lead(wish, at, t) {
      if (!best) return;
      const dx = at.x, dz = at.z, d = Math.max(Math.hypot(dx, dz), 0.01), lat = dx * u.z - dz * u.x;
      // (met head on, the side once taken is kept)
      if (held !== best || t - heldAt > 0.5 || Math.abs(lat) > 0.35 * room) side = lat > 0 ? -1 : 1;
      (held = best), (heldAt = t);
      const have = Math.asin(Math.min(1, Math.max(-1, (-side * lat) / d))), need = Math.asin(Math.min(1, room / d));
      const a = Math.max(0, need - have) * (1 - THREE.MathUtils.smoothstep(gap, begin * 0.3, begin));
      const l = wish.length(), c = Math.cos(a), s = Math.sin(a) * side;
      wish.set(u.x * c + u.z * s, 0, u.z * c - u.x * s).multiplyScalar(l);
    },
    /** What is being gone round. */
    get now() {
      return best;
    },
  };
};

/* ── forgetting ── */
/**
 * What takes your presence is less the time than what you do: hurrying, going along in a crowd, walking with your
 * eyes fixed on one thing. Looking round, and somebody awake beside you, keep you.
 */
export const createForgetting = () => {
  let yaw = 0, pitch = 0, fixed = 0;
  return {
    /** Why you are forgetting yourself most: 'hurry', 'crowd', 'fixed' or ''. */
    cause: '',
    /** Presence lost this second. w: { dt, yaw, pitch, speed, hurry, crowd (sleepers close by), friend (someone awake near), taken (a mask is speaking and you only look) } */
    rate(w) {
      const moving = Math.min(1, w.speed / WALK);
      if (Math.abs(Math.atan2(Math.sin(w.yaw - yaw), Math.cos(w.yaw - yaw))) + Math.abs(w.pitch - pitch) > 0.3) {
        yaw = w.yaw;
        pitch = w.pitch;
        fixed *= 0.35;
      } else fixed = Math.min(1, fixed + (w.dt * moving) / 7);
      const by = { fixed: 0.008 * fixed * moving, crowd: 0.012 * Math.min(1, w.crowd / 3) * moving, hurry: w.hurry ? 0.014 * moving : 0 };
      this.cause = Object.keys(by).reduce((a, b) => (by[b] > by[a] ? b : a));
      if (by[this.cause] < 0.002) this.cause = '';
      return (0.002 + 0.005 * moving + by.fixed + by.crowd + by.hurry + (w.taken ? 0.03 : 0)) * (w.friend ? 0.4 : 1);
    },
  };
};
export const FADING = {
  hurry: 'Hurrying, you forget yourself. Stop and hold Space.',
  crowd: 'Among the others, you forget yourself. Stop and hold Space.',
  fixed: 'Looking only ahead, you forget yourself. Stop and hold Space.',
  '': 'Your presence is fading. Stop and hold Space.',
};

/* ── sleep ── */
const SLEEP = 9; // seconds, if nothing is pressed
/**
 * Asleep you fall in with the nearest sleeper and walk as they walk. Any new press wakes you; so does time.
 * You wake facing where you faced before.
 */
export const createSleep = () => {
  let held = 0, since = 0, i = -1;
  const api = {
    times: 0,
    yaw: 0,
    pitch: 0,
    fall(player) {
      api.times++;
      api.yaw = player.yaw;
      api.pitch = player.pitch;
      since = 0;
      held = Infinity; // what is already held down does not count as a press
      i = -1;
      return SLEEP;
    },
    /** hands: how many keys, buttons and thumbs are down now. Returns true when a new press wakes you. */
    pressed(hands, dt) {
      since += dt;
      const fresh = hands > held;
      if (!fresh || since > 0.7) held = hands; // (a hold begun in the first moment counts as soon as that is over)
      return fresh && since > 0.7;
    },
    /** Where sleep walks you: fills `wish`, and turns the player as their neighbour goes. outdoors: the others are near. */
    drift(player, wish, sleepers, outdoors, dt) {
      if (outdoors && i < 0) {
        let best = 18 * 18;
        for (let k = 1; k < sleepers.count; k++) {
          const s = sleepers.state[k];
          if (!s || s.awake > 0.5) continue;
          const d = (s.x - player.pos.x) ** 2 + (s.z - player.pos.z) ** 2;
          if (d < best) (best = d), (i = k);
        }
      }
      const s = outdoors ? sleepers.state[i] : null;
      if (s) {
        // beside them, a little behind, in step
        const fx = Math.sin(s.face), fz = Math.cos(s.face);
        const side = (player.pos.x - s.x) * fz - (player.pos.z - s.z) * fx > 0 ? 1.15 : -1.15;
        _w.set(s.x + fz * side - fx * 0.5 - player.pos.x, 0, s.z - fx * side - fz * 0.5 - player.pos.z);
        wish.set(fx, 0, fz).multiplyScalar(s.speed || 0.6).addScaledVector(_w, 0.35).clampLength(0, 1.25);
        const to = Math.atan2(-wish.x, -wish.z);
        player.yaw += Math.atan2(Math.sin(to - player.yaw), Math.cos(to - player.yaw)) * Math.min(1, dt * 0.7);
      } else {
        player.yaw += dt * 0.16;
        wish.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)).multiplyScalar(0.6);
      }
      player.pitch += (-0.3 - player.pitch) * Math.min(1, dt * 1.5); // the head sinks, as theirs do
    },
  };
  return api;
};

/* ── a view turned for you, gently, and only as long as you let it ── */
/**
 * turn.to(yaw, pitch, { at, rate, walk }): from time `at`, at most `rate` radians a second. Any looking of the
 * player's ends it (more than `slack` radians of it); with walk: true, walking does too. of: { x, z }, by: the place
 * itself, and how far beside it (+ left): then the turn still ends there for one who walks meanwhile.
 */
export const createTurn = () => {
  let T = null;
  return {
    to(yaw, pitch, { at = 0, rate = 2.6, walk = false, slack = 0, of = null, by = 0 } = {}) {
      T = { yaw, pitch, at, rate, walk, slack, of, by };
    },
    /** What you are being turned to has moved. */
    aim(yaw) {
      if (T) T.yaw = yaw;
    },
    stop() {
      T = null;
    },
    get on() {
      return !!T;
    },
    update(player, t, dt, looked, walking, by = 1) {
      if (!T) return;
      if (looked) T.slack -= by;
      if (T.slack < (looked ? 1e-9 : 0) || (T.walk && walking)) return void (T = null);
      if (t < T.at) return;
      if (T.of && Math.hypot(T.of.x - player.pos.x, T.of.z - player.pos.z) > 3) T.yaw = Math.atan2(player.pos.x - T.of.x, player.pos.z - T.of.z) + T.by;
      const soft = Math.min(1, (t - T.at) / 0.7);
      const d = Math.atan2(Math.sin(T.yaw - player.yaw), Math.cos(T.yaw - player.yaw));
      const step = Math.sign(d) * Math.min(Math.abs(d) * 1.6, T.rate) * soft * dt * 1.3;
      player.yaw += step;
      player.pitch += (T.pitch - player.pitch) * Math.min(1, dt * 1.6 * soft);
      if (Math.abs(d) < 0.004 && Math.abs(T.pitch - player.pitch) < 0.012) T = null; // (one who already faces it may still have to look down)
    },
  };
};
