/*
 * World 6, The Ladder, fourth life: you.
 *
 * Now you see the valley as it is, in the gold hour of an evening. Words return, and your two actions, Tune and
 * Rest. As the night comes the sky fills with slow golden scrollwork (the owner's reference 07), and in the north
 * a curve is drawn among the stars: the rock, the plant and the dog stand on it, and you, climbing toward a flat
 * line he called the Absolute. Tune is your place on the curve. At the line, the valley falls away.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, float, uv, normalWorldGeometry, max, min, mix, smoothstep, exp, pow, length, fract, floor, abs, atan, asin, cos, sin, hash, step,
} from 'three/tsl';
import { COL, PI, ease, clamp01, fineLine, zeroLine, leaveLayers } from '../../lib/look.js';
import { TXL } from './words.js';

const TAU = 2 * PI;
// where each stands on the curve (0..1 along it), and how many rings of response it has
const MARKS = [[0.07, 0], [0.23, 1], [0.43, 2]];
const YOU0 = 0.6;

export function makeYou(E, place) {
  const { player, rest, state, tune } = E;
  const pu = place.u;
  const scene = new THREE.Scene();
  const u = {
    restC: uniform(new THREE.Vector2()), restR: uniform(0), restAmt: uniform(0), restPhase: uniform(0),
    t: uniform(0),
    gold: uniform(0), // how much of the scrollwork is in the sky
    drawn: uniform(0), // how far along the curve has been drawn
    you: uniform(YOU0), // your place on it
    line: uniform(0), // the Absolute, brightening as you near it
  };

  /* ───────── the sky, and the slow golden scrollwork that fills it at night ───────── */
  const scrollsOf = (d, CA, CE, seed, fill) => {
    const el = asin(d.y.clamp(-1, 1));
    const az = atan(d.x, d.z.negate());
    const row = floor(el.div(CE));
    // (each row of curls is set off against the next, so they do not stand in columns)
    const azr = az.add(row.mul(0.21));
    const col = floor(azr.div(CA));
    const id = col.add(40).mul(37).add(row.add(8).mul(613)).add(seed);
    const here = step(1 - fill, hash(id.add(3)));
    const centre = vec2(hash(id.add(11)).sub(0.5).mul(0.2), hash(id.add(23)).sub(0.5).mul(0.12));
    const local = vec2(fract(azr.div(CA)).sub(0.5).mul(CA).mul(cos(el)), fract(el.div(CE)).sub(0.5).mul(CE)).sub(centre);
    const R = hash(id.add(31)).mul(CE * 0.16).add(CE * 0.27);
    const hand = step(0.5, hash(id.add(47))).mul(2).sub(1);
    const rho = length(local);
    const th = atan(local.y, local.x);
    // a curl: a line that winds in to its middle, two and a half times round
    const wind = fineLine(rho.div(R).mul(2.6).sub(hand.mul(th).div(TAU)).add(u.t.mul(0.012)).add(hash(id.add(59))), 0.09);
    const curl = wind.line.mul(wind.dim).mul(smoothstep(R, R.mul(0.82), rho)).mul(smoothstep(0.0, R.mul(0.12), rho));
    // and the small bud at its heart
    const bud = exp(rho.mul(rho).div(R.mul(R)).mul(-90)).mul(0.6);
    return max(curl, bud).mul(here).mul(smoothstep(0.16, 0.34, d.y)).mul(smoothstep(1.0, 0.8, d.y));
  };
  const scrolls = (d) => max(scrollsOf(d, 0.3, 0.2, 0, 0.62), scrollsOf(d, 0.66, 0.46, 9000, 0.7).mul(0.5));
  {
    const d = normalWorldGeometry;
    scene.backgroundNode = place.skyAt(d).add(COL.lit.mul(scrolls(d)).mul(u.gold).mul(float(0.5).add(u.restAmt.mul(0.4))));
  }
  place.addGround(scene, (lit, p) => {
    const rr = length(p.xz.sub(u.restC));
    const ring = fineLine(rr.max(0.05).log().div(Math.log(1.1)).sub(u.restPhase), 0.14);
    const pressed = ring.line.mul(ring.dim).mul(smoothstep(u.restR, u.restR.mul(0.8), rr)).mul(smoothstep(0.3, 1, rr)).mul(exp(rr.mul(-1 / 45))).mul(u.restAmt);
    return mix(lit.mul(place.rockShade(p)), COL.lit.mul(1.08), pressed.mul(0.6));
  });
  place.addRocks(scene);
  const mist = place.addMist(scene);

  /* ───────── the curve among the stars ───────── */
  const W = 850;
  const H = 425;
  const K = W / 2500; // (sizes below were first set for a sheet 2500 m wide)
  {
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    m.fog = false;
    const x = uv().x;
    const y = uv().y;
    const f = (xx) => float(0.1).add(float(0.8).mul(float(1).sub(exp(xx.mul(-4)))));
    const AB = 0.9; // the flat line: the Absolute
    // the curve, a fine bright line, as far as it has been drawn
    const curve = zeroLine(y.sub(f(x)).mul(H)).mul(step(x, u.drawn)).mul(smoothstep(0.0, 0.02, x));
    const flat = zeroLine(y.sub(AB).mul(H)).mul(smoothstep(0.0, 0.05, u.drawn)).mul(0.7).add(exp(abs(y.sub(AB)).mul(H).mul(-0.085 / K)).mul(u.line).mul(0.9).mul(smoothstep(0.0, 0.2, x)).mul(smoothstep(1.0, 0.86, x)));
    const dot_ = (cx, r) => {
      const dd = length(vec2(x.sub(cx).mul(W), y.sub(f(float(cx))).mul(H)));
      return { dd, on: smoothstep((r + 3) * K, r * K, dd) };
    };
    let marks = float(0);
    MARKS.forEach(([cx, n]) => {
      const { dd, on } = dot_(cx, 9);
      let mk = on;
      for (let k = 1; k <= n; k++) mk = max(mk, zeroLine(dd.sub((9 + 16 * k) * K)).mul(0.8));
      marks = max(marks, mk.mul(step(float(cx), u.drawn)));
    });
    // you: an ember point with rings that widen as it breathes
    const yd = length(vec2(x.sub(u.you).mul(W), y.sub(f(u.you)).mul(H)));
    const breath = sin(u.t.mul(1.6)).mul(0.5).add(0.5);
    let yours = float(0);
    for (let k = 1; k <= 4; k++) yours = max(yours, zeroLine(yd.sub(breath.mul(8 * K).add((12 + 17 * k) * K))).mul(0.9 - 0.12 * k));
    const ember = smoothstep(15 * K, 10 * K, yd);
    const shown = smoothstep(YOU0 - 0.02, YOU0, u.drawn);
    m.colorNode = COL.glow.mul(max(max(curve, marks), max(flat, yours.mul(shown)))).mul(1.5).add(mix(COL.emberLit, COL.glow, 0.35).mul(ember).mul(shown).mul(3));
    if (E.Q.full) leaveLayers(m);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), m);
    // in the north, above the ranges
    mesh.position.set(0, 1150 * K, -2700 * K);
    mesh.lookAt(0, 0, 0);
    mesh.frustumCulled = false;
    scene.add(mesh);
  }

  const s = { t: 0, h: 0.742, yr: 0.14, stage: 0, tStage: 0, held: 0, left: false };
  const world = {
    name: 'ladder4',
    title: 'The Ladder: you',
    scene,
    spawn: [3, 16, 0.12, 0.06],
    post: { bloom: [0.3, 0.5, 0.9], exposure: 1.0, bokeh: 0.04, grain: 0.16, ao: 0.6, range: 200, rangeK: 3 },
    arrive: { h: 0, dur: 0.1 },
    walk: { speed: 3.3, run: 6.5 },
    restReach: 60,
    tuneScale: 1.4,
    s, u, place,
    steps: 'gravel',

    enter() {
      Object.assign(s, { t: 0, h: 0.742, yr: 0.14, stage: 0, tStage: 0, held: 0, left: false });
      tune.n = 0.08;
      tune.prev = tune.n;
      u.gold.value = 0;
      u.drawn.value = 0;
      u.line.value = 0;
      pu.soft.value = 0;
      pu.gain.value = 1;
      pu.grey.value = 0;
      pu.trail.value = 0;
      pu.starR.value = 0.0016;
      pu.starGold.value = 0;
      pu.sunBand.value = 0;
      place.setClock(s.h, s.yr, 0);
      place.turnGroundToSun();
    },

    update(dt) {
      s.t += dt;
      mist.update(s.t);
      s.tStage += dt;
      u.t.value = s.t;
      const live = state.started;
      // the evening: the gold hour, the sun down, the night
      if (live) s.h = Math.min(0.9, s.h + dt / (s.h < 0.8 ? 520 : 300));
      place.setClock(s.h, s.yr, 0);
      const night = clamp01((s.h - 0.795) / 0.035);
      u.restC.value.copy(rest.c);
      u.restR.value = rest.r;
      u.restAmt.value = rest.amt;
      u.restPhase.value = (state.t - rest.since) * 0.4;
      pu.starGold.value = 0.55 * night;

      const next = (n) => ((s.stage = n), (s.tStage = 0));
      if (s.stage === 0 && s.t > 3 && live) (E.say(TXL.respond, 8), E.say(TXL.more, 10), next(1));
      else if (s.stage === 1 && s.h > 0.797) next(2);
      else if (s.stage === 2 && s.tStage > 7) (E.say(TXL.climbing, 11), next(3));
      // the scrollwork comes with the night; the curve is drawn after it
      u.gold.value += ((s.stage >= 2 ? 1 : 0) - u.gold.value) * (1 - Math.exp(-dt * 0.12));
      if (s.stage >= 2) u.drawn.value = Math.min(1, u.drawn.value + dt / 14);
      // Tune is your place on the curve
      const k = ease(clamp01((tune.n - 0.08) / 0.9));
      u.you.value += (YOU0 + (0.985 - YOU0) * k - u.you.value) * (1 - Math.exp(-dt * 3));
      u.line.value += (clamp01((k - 0.55) / 0.45) ** 2 - u.line.value) * (1 - Math.exp(-dt * 2));
      if (s.stage === 3 && u.drawn.value >= 1 && k > 0.985) {
        s.held += dt;
        if (s.held > 2.2 && !s.left) {
          s.left = true;
          E.audio?.bell(659.26, 0.7);
          if (E.worlds.ladder5) E.go('ladder5', { out: 3.6, in: 4 });
          else E.home();
        }
      } else s.held = 0;
      E.audio?.set({ air: 0.6 - 0.25 * night, airHz: 380 - 150 * night, drone: 0.2 + 0.2 * night, droneHz: 61.7, hz: 164.8 * Math.pow(2, k * 2), mine: s.stage >= 3 && state.t - tune.last < 1.5 ? 0.6 : 0, rest: rest.amt * 0.6 });
    },

    confine(p) {
      const far = Math.hypot(p.x, p.z);
      if (far > 600) (p.x *= 600 / far), (p.z *= 600 / far);
    },
    reach: () => (s.stage === 3 && u.drawn.value >= 1 && tune.n < 0.95 && s.tStage > 12 ? 'tune: climb' : ''),
    focus: (eye, f) => (f.y < -0.03 ? Math.max(3, Math.min(200, eye.y / -f.y)) : 120),
    status: () => `stage ${s.stage} hour ${s.h.toFixed(3)} sun ${place.clock.e.toFixed(2)} gold ${u.gold.value.toFixed(2)} drawn ${u.drawn.value.toFixed(2)} you ${u.you.value.toFixed(2)}`,
    /** For stills: the hour, and how much of the night's drawing is there. */
    pose(h, gold = 0, drawn = 0, n = 0.08) {
      world.enter();
      Object.assign(s, { h, stage: drawn > 0 ? 3 : gold > 0 ? 2 : 1 });
      tune.n = n;
      u.gold.value = gold;
      u.drawn.value = drawn;
      u.you.value = YOU0 + (0.985 - YOU0) * ease(clamp01((n - 0.08) / 0.9));
      u.line.value = clamp01((ease(clamp01((n - 0.08) / 0.9)) - 0.55) / 0.45) ** 2;
      place.setClock(h, s.yr, 0);
      place.turnGroundToSun();
    },
  };
  world.views = [
    { name: '1-gold-hour', at: [3, 16, 0.12, 0.06], prep: () => world.pose(0.752) },
    { name: '2-dusk', at: [3, 16, 0.5, 0.14], prep: () => world.pose(0.793) },
    { name: '3-scrollwork', at: [3, 16, 0.0, 0.42], prep: () => world.pose(0.86, 1, 1, 0.5) },
    { name: '4-the-line', at: [3, 16, 0.0, 0.38], prep: () => world.pose(0.88, 1, 1, 0.99) },
    { name: '5-noon', at: [-10, 20, 0.7, 0.0], prep: () => world.pose(0.5) },
  ];
  return world;
}
