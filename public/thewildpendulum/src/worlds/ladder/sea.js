/*
 * World 6, The Ladder, at the top: the calm sea. Short 7: "A sea so calm it can't be seen. Ripple it and the
 * surface appears." Target picture: the owner's reference 13 (refs/look/frames/13-beyond-fear-*.jpg): a dark still
 * sea, one light on the horizon, veils of pale threads in the sky over it. The picture is deep blue and white;
 * asked on 2026-11-28, the owner chose the game's own colours for it: its place and its light are kept, in teal
 * and gold. The dark is teal-black, the far light and the veils' threads are gold, and your own light is ember.
 *
 * You stand on nothing: it is dark. Walk, and each step sends out a ring; the rings catch your own ember light,
 * and the surface appears. The more you move, the more the far light rises. Tune is the size of the waves:
 * low, the sea heaves in slow swells that set like rock (matter); high, it shimmers (mind); higher still, the
 * ripples crowd so close that it looks calm again, but bright. There the level ends.
 */
import * as THREE from 'three/webgpu';
import {
  uniform, vec2, vec3, float, normalWorldGeometry, positionWorld, cameraPosition, max, mix, smoothstep, exp, pow, dot, length, abs, atan, sin, cos, step,
  normalize, reflect, fwidth, mx_noise_float,
} from 'three/tsl';
import { C, COL, PI, ease, clamp01, fineLine } from '../../lib/look.js';
import { TXL } from './words.js';

const TAU = 2 * PI;
const ND = 8; // the rings your last steps made

export function makeSea(E, place) {
  const { player, rest, state, tune } = E;
  const scene = new THREE.Scene();
  const u = {
    t: uniform(0),
    light: uniform(0), // how far the far light has risen
    me: uniform(new THREE.Vector2()),
    drops: Array.from({ length: ND }, () => uniform(new THREE.Vector3(0, 0, -100))), // x, z, when
    swell: uniform(0), // slow great waves (low Tune)
    rocky: uniform(0), // … that set like rock
    ripple: uniform(0), // fast fine ripples (high Tune)
    fine: uniform(1), // how fine they are: beyond what the eye can part, the sea looks calm again
    bright: uniform(0), // … but bright
    ts: uniform(0), // the swells' own time: it stops as they set
  };
  const n2 = (v) => mx_noise_float(v).mul(0.5).add(0.5);
  const LIGHT = C('#FFE7BC'); // the far light, and the last calm: pale gold
  const TEAL = C('#2B8286'); // the horizon's glow and the smoke of the veils
  const GOLD = C('#E9C98E'); // the veils' threads

  /* ───────── the sky: almost nothing, one light on the horizon, and pale threads hanging over it ───────── */
  const skyAt = (d) => {
    const up = d.y.max(0);
    const az = atan(d.x, d.z.negate()); // 0 is the way to the light (north)
    const base = mix(C('#030B0C'), C('#010304'), smoothstep(0, 0.5, up));
    // the horizon's band of light, thin and long, and a soft haze above it about the light
    const band = exp(up.mul(-30)).mul(exp(az.mul(az).mul(-0.5)).mul(1.25).add(0.06));
    // (low cloud lit from under: long wisps lying along the horizon)
    const wisps = pow(n2(vec2(az.mul(2.5).add(u.t.mul(0.004)), up.mul(24))), 2).mul(n2(vec2(az.mul(7).add(4), up.mul(60))).mul(0.6).add(0.4));
    const haze = exp(up.mul(-10)).mul(exp(az.mul(az).mul(-1.6))).mul(0.3).add(wisps.mul(exp(up.mul(-4.5))).mul(exp(az.mul(az).mul(-0.8))).mul(0.4));
    // the light itself: small, with a short soft pillar over it and a flare along the horizon
    const core = exp(az.mul(az).mul(2600).add(up.mul(up).mul(4200)).negate()).mul(6)
      .add(exp(az.mul(az).mul(900).add(up.mul(up).mul(60)).negate()).mul(0.35))
      .add(exp(az.mul(az).mul(30).add(up.mul(up).mul(9000)).negate()).mul(1.1));
    // the veils: fine hairs of light in a few hanging bundles, with a faint smoke about them
    const warp = n2(vec2(az.mul(1.3), up.mul(1.6).add(u.t.mul(0.006)))).mul(2.2).add(n2(vec2(az.mul(4.5).add(5), up.mul(3))).mul(0.7)).add(n2(vec2(az.mul(13), up.mul(8))).mul(0.16));
    const hair = pow(float(1).sub(abs(mx_noise_float(vec2(az.mul(34).add(warp.mul(4)), up.mul(1.1).sub(u.t.mul(0.003)))))), 26)
      .add(pow(float(1).sub(abs(mx_noise_float(vec2(az.mul(71).add(warp.mul(7)).add(3), up.mul(1.9))))), 34).mul(0.6));
    const bundle = smoothstep(0.56, 0.9, n2(vec2(az.mul(1.6).add(7).add(warp.mul(0.35)), up.mul(0.8)))).mul(n2(vec2(az.mul(9).add(warp), up.mul(2.4))).mul(0.8).add(0.2));
    const smoke = n2(vec2(az.mul(2.2).add(warp), up.mul(2.6))).mul(n2(vec2(az.mul(6).add(3), up.mul(5).add(warp))));
    const fall = exp(az.mul(az).mul(-0.6)).mul(smoothstep(0.01, 0.12, up)).mul(smoothstep(1.0, 0.3, up));
    const threads = hair.mul(bundle).mul(0.7).mul(fall);
    const smoked = smoke.mul(bundle).mul(0.3).add(smoke.mul(0.025)).mul(fall);
    // (near the light the horizon's glow warms from teal toward gold)
    const glow = mix(TEAL, GOLD, exp(az.mul(az).mul(-9)).mul(0.4));
    return base.add(glow.mul(band.add(haze)).mul(0.86).add(LIGHT.mul(core)).add(GOLD.mul(threads).mul(0.8)).add(TEAL.mul(smoked).mul(0.9)).mul(u.light));
  };
  scene.backgroundNode = skyAt(normalWorldGeometry);

  /* ───────── the sea ───────── */
  {
    const m = new THREE.MeshBasicNodeMaterial();
    m.fog = false;
    const p = positionWorld;
    const q = p.xz;
    const far = length(p.sub(cameraPosition));
    let grad = vec2(0, 0);
    // the rings of your steps
    for (const dp of u.drops) {
      const rel = q.sub(dp.xy);
      const r = length(rel).add(1e-3);
      const tau = u.t.sub(dp.z);
      const x = r.sub(tau.mul(1.5));
      const env = exp(x.mul(x).mul(-0.42)).mul(exp(tau.mul(-0.2))).mul(smoothstep(0.0, 0.25, tau)).div(r.mul(0.35).add(1));
      grad = grad.add(rel.div(r).mul(cos(x.mul(7)).mul(env).mul(0.24)));
    }
    // (a sea is never glass: once there is light to see it by, long faint streaks lie across the way you look)
    grad = grad.add(vec2(0, n2(vec2(q.x.mul(0.04), q.y.mul(1.3))).sub(0.5).mul(0.05).add(n2(vec2(q.x.mul(0.11).add(9), q.y.mul(4.1))).sub(0.5).mul(0.025))).mul(u.light));
    // slow great swells (matter)
    let hs = float(0);
    for (const [dx, dz, len, sp, a] of [[0.8, 0.6, 15, 0.5, 1], [-0.5, 0.86, 9.5, 0.7, 0.7], [0.96, -0.28, 6.2, 0.9, 0.45]]) {
      const k = TAU / len;
      const ph = q.x.mul(dx).add(q.y.mul(dz)).mul(k).sub(u.ts.mul(sp));
      hs = hs.add(sin(ph).mul(a));
      grad = grad.add(vec2(dx, dz).mul(cos(ph).mul(a * k * 0.55)).mul(u.swell));
    }
    // fast fine ripples (mind): beyond what a pixel can hold they are no longer seen
    let glint = float(0);
    for (const [dx, dz, len, sp, a] of [[0.7, 0.71, 0.42, 5, 1], [-0.86, 0.5, 0.31, 6.5, 0.8], [0.2, -0.98, 0.23, 8, 0.7], [0.97, 0.26, 0.17, 9.5, 0.6]]) {
      const k = float(TAU / len).mul(u.fine);
      const ph = q.x.mul(dx).add(q.y.mul(dz)).mul(k).sub(u.t.mul(sp));
      const seen = float(1).div(fwidth(ph).mul(fwidth(ph)).mul(2.2).add(1));
      grad = grad.add(vec2(dx, dz).mul(cos(ph).mul(a * 0.085)).mul(u.ripple).mul(seen));
      glint = glint.add(seen.mul(a));
    }
    const N = normalize(vec3(grad.x.negate(), 1, grad.y.negate()));
    const V = normalize(cameraPosition.sub(p));
    const R = reflect(V.negate(), N);
    const seenSky = skyAt(normalize(vec3(R.x, abs(R.y).add(0.002), R.z)));
    const fres = mix(float(0.07), float(1), pow(float(1).sub(max(dot(N, V), 0)), 4));
    // your own ember light, caught where the water is not flat
    const slope = length(grad);
    const mine = COL.emberLit.mul(slope.min(0.5)).mul(exp(length(q.sub(u.me)).mul(-0.45))).mul(0.5);
    let col = seenSky.mul(fres).add(mine);
    // swells that set: dark stone, with fine gold along its lie
    const lie = fineLine(hs.mul(7), 0.03);
    const stone = mix(C('#050A0A'), C('#152322'), smoothstep(-1.4, 1.6, hs)).add(COL.line.mul(lie.line.mul(lie.dim)).mul(0.55)).mul(exp(far.mul(-0.006)).mul(0.85).add(0.15));
    col = mix(col, stone, u.rocky.mul(0.92));
    // the last calm: the same stillness, but bright
    col = col.add(LIGHT.mul(u.bright).mul(exp(far.mul(-0.002)).mul(0.5).add(0.2)));
    m.colorNode = col;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(16000, 16000), m);
    mesh.rotation.x = -PI / 2;
    scene.add(mesh);
  }

  // mist lying on the dark water, lit along its far side by the one light (lib/air.js)
  const mist = place.addMist(scene, {
    count: 40,
    light: new THREE.Vector3(0, 6, -4000),
    cool: ['#020A0B', '#1C5459'],
    warm: ['#2C2410', '#E9C98E'],
    fade: u.light,
    place: (i, r) => {
      const a = (r(1) - 0.5) * 2.4;
      const R = 40 + r(2) * 260;
      const w = 46 + r(4) * 80;
      return { x: Math.sin(a) * R, z: 20 - Math.cos(a) * R, y: 1.0 + r(3) * 3, w, h: w * (0.05 + r(5) * 0.06), op: 0.1 + r(7) * 0.14, level: true, amp: 10, warm: Math.max(0, 1 - Math.abs(a) * 1.4) * 0.8 };
    },
  });

  const s = { t: 0, stage: 0, tStage: 0, walked: 0, lx: 0, lz: 0, since: 0, nd: 0, low: 0, high: 0, top: 0, ending: false, ts: 0 };
  const world = {
    name: 'ladder5',
    title: 'The Ladder: the calm sea',
    scene,
    spawn: [0, 0, 0, 0.02],
    post: { bloom: [0.55, 0.7, 0.72], exposure: 1.0, bokeh: 0.03, grain: 0.2, ao: 0.3, range: 300, rangeK: 3 },
    arrive: { h: 0, dur: 0.1 },
    walk: { speed: 3.3, run: 6.5 },
    tuneScale: 1.3,
    s, u,
    steps: '', // (each step here drops a ring, and is heard as a drop)

    enter() {
      Object.assign(s, { t: 0, stage: 0, tStage: 0, walked: 0, lx: player.pos.x, lz: player.pos.z, since: 0, nd: 0, low: 0, high: 0, top: 0, ending: false, ts: 0, noted: false, endT: 0, homeAt: 0 });
      for (const d of u.drops) d.value.set(0, 0, -100);
      tune.n = 0.5;
      tune.prev = 0.5;
      u.light.value = 0;
      u.bright.value = 0;
      E.fx.flash.value.setRGB(0, 0, 0);
    },
    leave() {
      E.fx.flash.value.setRGB(0, 0, 0);
    },

    update(dt) {
      s.t += dt;
      mist.update(s.t);
      s.tStage += dt;
      u.t.value = s.t;
      const live = state.started;
      // each step sends out a ring
      const moved = Math.hypot(player.pos.x - s.lx, player.pos.z - s.lz);
      s.lx = player.pos.x;
      s.lz = player.pos.z;
      if (live && moved < 3) {
        s.walked += moved;
        s.since += moved;
        if (s.since > 1.25) {
          s.since = 0;
          u.drops[s.nd++ % ND].value.set(player.pos.x, player.pos.z, s.t);
          E.audio?.drip?.(0.35);
        }
      }
      u.me.value.set(player.pos.x, player.pos.z);
      // the far light rises as the surface is found
      u.light.value += (clamp01(s.walked / 42) - u.light.value) * (1 - Math.exp(-dt * 0.5));

      // Tune is the size of the waves
      const n = tune.n;
      const lowK = ease(clamp01((0.42 - n) / 0.34));
      const highK = ease(clamp01((n - 0.56) / 0.26));
      const topK = ease(clamp01((n - 0.86) / 0.12));
      const on = s.stage >= 2 ? 1 : 0;
      u.swell.value += (lowK * on - u.swell.value) * (1 - Math.exp(-dt * 1.5));
      u.rocky.value += (ease(clamp01((0.2 - n) / 0.16)) * on - u.rocky.value) * (1 - Math.exp(-dt * 0.9));
      u.ripple.value += (highK * on - u.ripple.value) * (1 - Math.exp(-dt * 2));
      u.fine.value = 1 + 26 * topK;
      u.bright.value += (topK * on * 0.55 - u.bright.value) * (1 - Math.exp(-dt * 1.2));
      // (the swells move slowly, and stop as they set)
      s.ts += dt * (1 - u.rocky.value);
      u.ts.value = s.ts;

      const next = (k) => ((s.stage = k), (s.tStage = 0));
      if (s.stage === 0 && s.t > 2.5 && live) (E.say(TXL.sea, 11), next(1));
      else if (s.stage === 1 && s.walked > 30) (E.say(TXL.waves, 11), next(2));
      if (s.stage === 2) {
        if (n < 0.2) s.low += dt;
        if (n > 0.62 && n < 0.86) s.high += dt;
        // both seen (or long enough spent): now the top of Tune is the last calm
        if ((s.low > 1.5 && s.high > 1.5) || s.tStage > 50) next(3);
      }
      if (s.stage === 3 && !s.ending) {
        s.top = n > 0.95 ? s.top + dt : 0;
        if (s.top > 3.2) {
          s.ending = true;
          E.audio?.bell(659.26, 0.8);
          s.endT = 0;
        }
      }
      if (s.ending) {
        s.endT += dt;
        const w = clamp01(s.endT / 3.5);
        E.fx.flash.value.setRGB(1.0 * w * w, 0.92 * w * w, 0.76 * w * w);
        if (s.endT > 3.6 && !s.noted) {
          s.noted = true;
          E.note(TXL.note).then(() => {
            E.say(TXL.rock, 7);
            E.save.set('ladder', true);
            s.homeAt = s.t + 7.6;
          });
        }
      }
      if (s.homeAt && s.t > s.homeAt) (s.homeAt = 0), E.home();
      const hz = 82.41 * Math.pow(2, n * 3);
      E.audio?.set({ hz, mine: s.stage >= 2 ? 0.5 : 0, air: 0.25, airHz: 200, drone: 0.4 + 0.3 * u.swell.value, droneHz: 41.2, sand: u.ripple.value * 0.5 * (1 - topK), rest: rest.amt * 0.5 });
    },

    confine(p) {
      const far = Math.hypot(p.x, p.z);
      if (far > 3000) (p.x *= 3000 / far), (p.z *= 3000 / far);
    },
    reach: () => (s.stage === 0 || (s.stage === 1 && s.walked < 3 && s.tStage > 6) ? 'walk' : s.stage === 2 && s.tStage > 8 && s.low < 1.5 ? 'tune low' : s.stage === 2 && s.tStage > 8 && s.high < 1.5 ? 'tune high' : s.stage === 3 && !s.ending && tune.n < 0.95 ? 'tune higher still' : ''),
    focus: (eye, f) => (f.y < -0.03 ? Math.max(3, Math.min(200, eye.y / -f.y)) : 150),
    status: () => `stage ${s.stage} walked ${s.walked.toFixed(0)} light ${u.light.value.toFixed(2)} tune ${tune.n.toFixed(2)} low ${s.low.toFixed(1)} high ${s.high.toFixed(1)}`,
    /** For stills: how far the light has risen, Tune, and rings about you. */
    pose(light = 1, n = 0.5, rings = true) {
      world.enter();
      Object.assign(s, { stage: 2, walked: light * 42, t: 20 });
      u.t.value = 20;
      u.light.value = light;
      tune.n = n;
      if (rings) [[0.4, -2.5, 19.2], [0.9, -5.2, 18.2], [-0.4, -8, 17.1], [0.2, -11, 16], [1.2, -14, 14.6]].forEach(([x, z, t], i) => u.drops[i].value.set(x, z, t));
      const lowK = ease(clamp01((0.42 - n) / 0.34));
      u.swell.value = lowK;
      u.rocky.value = ease(clamp01((0.2 - n) / 0.16));
      u.ripple.value = ease(clamp01((n - 0.56) / 0.26));
      u.bright.value = ease(clamp01((n - 0.86) / 0.12)) * 0.55;
    },
  };
  world.views = [
    { name: '1-unseen', at: [0, 0, 0, 0.02], prep: () => world.pose(0.06, 0.5) },
    { name: '2-the-light', at: [0, 0, 0, 0.06], fov: 56, prep: () => world.pose(1, 0.5) }, // the framing of reference 13
    { name: '3-swells', at: [0, 0, 0, -0.1], prep: () => world.pose(1, 0.3, false) },
    { name: '4-set-like-rock', at: [0, 0, 0, -0.14], prep: () => world.pose(1, 0.04, false) },
    { name: '5-shimmer', at: [0, 0, 0, -0.08], prep: () => world.pose(1, 0.76, false) },
    { name: '6-calm-and-bright', at: [0, 0, 0, 0.0], prep: () => world.pose(1, 1, false) },
  ];
  return world;
}
