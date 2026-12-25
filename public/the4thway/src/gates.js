import * as THREE from 'three';
import { noise2, rng } from './textures.js';
import { mergeGeos } from './monuments.js';
import { forestBark } from './bark.js';
import { tube, curveTube, grow } from './wood.js';

/*
 * The root gates of the forest chapter (body: timing and movement): hands of roots that reach over the channel from
 * both banks and lace their fingers, with a braid of thinner roots standing between them. They heave themselves up on
 * the tree's in-breath and sink on its out-breath, in a wave that runs toward the tree.
 *
 * What tells you when to go is in the water, not on a sign: while a gate lies sunk, its light shines up through the
 * water over it, from bank to bank; as its time runs out the shine draws in to the middle and flickers; then it goes
 * out, and the roots come. Water runs off them as they rise.
 */

const WAY = 0.75; // how fast the breath goes round (radians a second)
const LOW = 0.25; // the sine below which a gate sinks
const smooth01 = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** (a root ends in a point, not in a cut) u: how far along it, 0..1. */
const runOut = (u, from = 0.74) => (u < from ? 1 : 1 - 0.92 * Math.pow((u - from) / (1 - from), 1.4));
/**
 * A thin root as it is drawn, from the one that was grown: it was grown in steps, and turned up to forty degrees from one
 * to the next. From a metre away, on a phone above all, that was a bent wire. Its elbows are rounded, its ends stay.
 */
const rounded = ({ pts, rad }) => {
  let p = pts;
  for (let k = 0; k < 2; k++) p = p.map((q, i) => (i === 0 || i === p.length - 1 ? q : q.clone().multiplyScalar(2).add(p[i - 1]).add(p[i + 1]).multiplyScalar(0.25)));
  p = new THREE.CatmullRomCurve3(p).getPoints((p.length - 1) * 2);
  return { pts: p, rad: p.map((_, i) => ((rad[i >> 1] + rad[(i + 1) >> 1]) / 2) * runOut(i / (p.length - 1))) };
};

/** One gate's roots, in its own space: x across the channel, y up from the water, z out of the forest. */
const roots = (seed, lite) => {
  const r = rng(seed);
  const parts = [], lags = [], wet = [];
  /** lag: when it moves (0 first), sway: which way it leans while it is down; at: how far along the whole root (0..1) it begins and ends. */
  const add = (geo, lag, sway, at0 = 0, at1 = 1) => {
    parts.push(geo);
    const { rows, cols } = geo.userData.grid;
    for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) lags.push(lag, at0 + (at1 - at0) * (i / (rows - 1)), sway);
  };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const seg = lite ? 48 : 60, r5 = rng(seed * 13 + 5); // (r5: for whatever was added later)
  // the hands: six great roots from each bank. Every second one passes before the other bank's, the rest behind
  for (const side of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const u0 = j / 5;
      const x0 = side * (9.6 - u0 * 4.6 + (r() - 0.5) * 0.7), over = 9.4 + r() * 2.4 - u0 * 2.6, top = 1.5 + 1.75 * Math.sin(u0 * 2.1) + r() * 0.5;
      const lane = (((j + (side > 0 ? 1 : 0)) % 3) - 1) * 0.42, ph = r() * 6.28;
      const pts = [];
      for (let m = 0; m <= 13; m++) {
        const u = m / 13;
        const x = x0 - side * over * Math.pow(u, 1.12);
        // it climbs out of the water, is highest over the middle of the channel, and its end bends down again
        const climb = Math.sin(Math.min(1, u / 0.62) * Math.PI * 0.5), y = -1.0 + (top + 1.0) * climb - Math.pow(Math.max(0, u - 0.62) / 0.38, 1.7) * (0.9 + 0.5 * Math.sin(ph)) + (Math.sin(u * 12 + ph) * 0.3 + Math.sin(u * 23 + ph * 2) * 0.12) * u;
        pts.push(V(x + Math.sin(u * 9 + ph) * 0.45, y, lane + (Math.sin(u * 8.5 + ph) * 0.55 + Math.sin(u * 19 + ph) * 0.16) * (0.3 + u)));
      }
      const cp = new THREE.CatmullRomCurve3(pts).getPoints(seg);
      // (a root feels its way: short bends and elbows on the long one, or the thick ones look like beams)
      const e = [r5() * 6.28, r5() * 6.28, r5() * 6.28, r5() * 6.28], f1 = 3.4 + r5() * 1.6, f2 = 7.5 + r5() * 3;
      cp.forEach((p, i) => {
        const u = i / seg, k = smooth01(u * 4) * (0.5 + 0.7 * u);
        p.y += (Math.sin(u * f1 * 6.28 * 0.8 + e[0]) * 0.27 + Math.sin(u * f2 * 6.28 * 0.7 + e[1]) * 0.09) * k;
        p.z += (Math.sin(u * f1 * 6.28 * 0.65 + e[2]) * 0.3 + Math.sin(u * f2 * 6.28 * 0.8 + e[3]) * 0.09) * k;
      });
      const rr = 0.4 + r() * 0.17, lag = 0.05 + r() * 0.4, sway = r() - 0.5;
      const rad = cp.map((_, i) => rr * (1.12 - 1.075 * Math.pow(i / seg, 0.68)) * (1 + (noise2(i * 0.31 + j * 7, seed + side * 3) - 0.5) * 0.7));
      add(tube(cp, rad, lite ? 8 : 12, 1, (a, i) => 1 + 0.15 * Math.sin(a * 3 + i * 0.32 + ph) + 0.07 * Math.sin(a * 7 - i * 0.5)), lag, sway);
      for (let k = 8; k < seg - 5; k += lite ? 5 : 4) if (cp[k].y > 0.8) wet.push([cp[k].x, cp[k].y - rad[k] * 0.8, cp[k].z, lag]);
      // fingers: they leave the root and feel about for something to hold
      for (let f = 0; f < 3; f++) {
        const i0 = Math.floor(seg * (0.42 + r() * 0.42)), q = cp[i0];
        const F = rounded(grow(r, q, V(-side * (0.4 + r() * 0.6), r() < 0.6 ? -0.75 : 0.55, (r() - 0.5) * 0.9), 1.1 + r() * 1.5, rad[i0] * 0.62, 0.018, { step: 0.16, wander: 0.95, curl: 2.4 }));
        add(tube(F.pts, F.rad, 6, 1), lag, sway, i0 / seg, i0 / seg);
      }
      // and side roots, that leave it at an elbow and run on beside it, thinning to nothing
      for (let f = 0; f < (lite ? 2 : 4); f++) {
        const i0 = Math.floor(seg * (0.22 + (f + r5() * 0.8) * (lite ? 0.28 : 0.15))), q = cp[i0], way = new THREE.Vector3().subVectors(cp[Math.min(seg, i0 + 2)], cp[i0 - 2]).normalize();
        way.add(V((r5() - 0.5) * 0.5, (r5() < 0.6 ? 1 : -1) * (0.4 + r5() * 0.5), (r5() - 0.5) * 1.3)).normalize();
        const F = rounded(grow(r5, q, way, 1.4 + r5() * 1.7, rad[i0] * 0.58, 0.01, { step: 0.17, wander: 0.85, curl: 1.6, taper: 0.6 }));
        add(tube(F.pts, F.rad, 6, 1), lag, sway, i0 / seg, i0 / seg);
      }
    }
  // between them, roots that stand out of the water: each goes its own crooked way up, leans on the next, and winds
  // round what it meets at the top
  const stand = (x, top, rr, lean, crook, lag, sway, ph) => {
    const pts = [], n = 15, over = (r() < 0.5 ? -1 : 1) * (0.9 + r() * 1.3), z0 = (r() - 0.5) * 0.7;
    for (let m = 0; m <= n; m++) {
      const u = m / n, bend = Math.pow(Math.max(0, u - 0.62) / 0.38, 1.5);
      pts.push(
        V(
          x + lean * u + crook * (Math.sin(u * 6.2 + ph) * 0.55 + Math.sin(u * 13 + ph * 1.7) * 0.2) * (0.35 + 0.65 * u) + over * bend,
          -1.0 + (top + 1.0) * Math.sin(Math.min(1, u / 0.84) * 1.571) - bend * (0.3 + 0.5 * Math.sin(ph) ** 2),
          z0 + (Math.cos(u * 5.4 + ph) * 0.45 + Math.sin(u * 14 + ph) * 0.13) * (0.3 + 0.7 * u),
        ),
      );
    }
    const N = lite ? 48 : 60, was = (lite ? 32 : 40) / N, cp = new THREE.CatmullRomCurve3(pts).getPoints(N); // (was: its knots were measured on fewer rings)
    const rad = cp.map((_, i) => {
      const u = i / N;
      return rr * (0.95 + 1.3 * Math.exp(-u * 9)) * (1 - 0.86 * Math.pow(u, 1.9)) * (1 + (noise2(i * was * 0.5 + ph * 9, seed + x) - 0.5) * 0.7);
    });
    add(tube(cp, rad, rr > 0.1 ? (lite ? 7 : 10) : 6, 1, (a, i) => 1 + 0.16 * Math.sin(a * 2 + i * was * 0.27 + ph) + 0.09 * Math.sin(a * 5 - i * was * 0.4)), lag, sway);
    return cp;
  };
  for (let v = 0; v < 13; v++) {
    const x = -5.6 + v * 0.93 + (r() - 0.5) * 0.7, top = 2.3 + 0.8 * Math.cos(x * 0.3) + (r() - 0.5) * 0.9, ph = r() * 6.28, lag = 0.45 + r() * 0.55, sway = (r() - 0.5) * 2;
    const lean = (r() - 0.5) * 2.4, cp = stand(x, top, 0.13 + r() * r() * 0.13, lean, 0.8 + r() * 0.7, lag, sway, ph);
    const at = cp[Math.round(cp.length * 0.62)];
    wet.push([at.x, at.y, at.z, lag]);
    // a thinner one climbs up beside it, and wanders off
    stand(x + (r() - 0.5) * 0.7, top * (0.75 + r() * 0.4), 0.045 + r() * 0.045, lean + (r() - 0.5) * 1.6, 1.2 + r() * 0.8, lag, sway, ph + 1.3);
  }
  // and thin ones that hang from the hands
  for (let v = 0; v < (lite ? 6 : 14); v++) {
    const [x, y, z, lag] = wet[Math.floor(r() * 40)];
    const L = Math.min(y - 0.1, 0.5 + r() * 1.3);
    add(curveTube([V(x, y + 0.1, z), V(x + 0.05, y - L * 0.4, z + 0.05), V(x - 0.04 + (r() - 0.5) * 0.3, y - L, z)], 0.03, (u) => (1 - 0.6 * u) * runOut(u, 0.5) * (1 + 0.22 * Math.sin(u * 17 + x * 5)), 10, 6, 1), lag, 0, 0.7, 0.7);
  }
  const geo = mergeGeos(parts);
  // how far it reaches out at the height of a head, on either side, all across the channel: so far off you stay
  const p = geo.attributes.position, ahead = [new Float32Array(37), new Float32Array(37)];
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), z = p.getZ(i), at = (p.getX(i) + 9) * 2;
    if (y < 0.8 || y > 2.5) continue;
    const f = ahead[z > 0 ? 0 : 1];
    for (let b = Math.max(0, Math.ceil(at - 1.3)); b <= Math.min(36, at + 1.3); b++) f[b] = Math.max(f[b], Math.abs(z));
  }
  geo.setAttribute('lag', new THREE.Float32BufferAttribute(lags, 3));
  return { geo, wet, ahead };
};

/** The shine in the water over a sunken gate: the light of its roots, seen through the surface. */
const shineMaterial = (shared, state) =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
    uniforms: { veinMap: shared.veinMap, barkTime: shared.barkTime, state, hush: { value: 1 } },
    vertexShader: /* glsl */ `varying vec2 vP; varying vec3 vW; void main() { vP = position.xz; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D veinMap; uniform float barkTime; uniform vec4 state; // x: how strongly it shines, y: what is left of the time (1..0)
      varying vec2 vP; varying vec3 vW;
      void main() {
        // it draws in from the banks as the time runs out, and trembles at the end
        float wide = 1.2 + 7.0 * smoothstep(0.0, 0.75, state.y);
        float ends = 1.0 - smoothstep(wide * 0.55, wide, abs(vP.x));
        vec2 p = vP + vec2(sin(vP.y * 3.0 + barkTime * 1.1), sin(vP.x * 2.0 + barkTime * 0.9)) * 0.07; // (the water moves over it)
        float line = texture2D(veinMap, vec2(p.x * 0.17 + 0.2, p.y * 0.21 + 0.5)).r;
        vec2 soft = texture2D(veinMap, vec2(p.x * 0.17 + 0.2, p.y * 0.21 + 0.5)).ga;
        float band = exp(-vP.y * vP.y * 0.9);
        float core = smoothstep(0.35, 0.95, line);
        float shiver = 0.86 + 0.14 * sin(barkTime * 2.1 + vP.x * 1.3) - 0.3 * (1.0 - smoothstep(0.0, 0.3, state.y)) * (0.5 + 0.5 * sin(barkTime * 17.0));
        float near = length(cameraPosition - vW);
        float k = state.x * ends * band * shiver * (1.0 - smoothstep(38.0, 60.0, near));
        gl_FragColor = vec4((vec3(0.1, 0.95, 0.68) * (core * 0.95 + soft.x * 0.1 + 0.13) + vec3(0.25, 0.5, 0.4) * core * core * 0.5) * k, 1.0);
      }`,
  });

/** Water running off the roots: thin streaks that fall and are gone. */
const runoff = (wet, time, pour, seed) => {
  const r = rng(seed);
  const pos = [], from = [], idx = [];
  const n = wet.length;
  for (let k = 0; k < n * 3; k++) {
    const [x, y, z, lag] = wet[k % n], o = pos.length / 3, ph = r(), jx = (r() - 0.5) * 0.3, jz = (r() - 0.5) * 0.24;
    for (const [sx, sy] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) {
      pos.push(x + jx, y, z + jz);
      from.push(sx, sy, ph, lag);
    }
    idx.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('from', new THREE.Float32BufferAttribute(from, 4));
  geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { barkTime: time, pour },
    vertexShader: /* glsl */ `
      attribute vec4 from; uniform float barkTime; uniform vec2 pour; // x: how much runs, y: how far up the gate is
      varying vec2 vQ; varying float vA;
      void main() {
        float k = clamp(pour.y * 1.55 - from.w * 0.55, 0.0, 1.0);
        k = k * k * (3.0 - 2.0 * k);
        float y0 = position.y - (1.0 - k) * (4.3 + 0.9 * from.w) - 2.2 * pow(1.0 - k, 6.0);
        float age = fract(barkTime * (0.85 + 0.3 * from.z) + from.z * 7.0) * 0.95;
        float fall = 4.4 * age * age;
        float len = 0.06 + 0.32 * age;
        vec3 p = vec3(position.x, y0 - fall + from.y * len, position.z);
        vA = step(0.0, y0 - fall) * step(from.z * 0.999, pour.x) * smoothstep(0.0, 0.08, age);
        vec4 mv = viewMatrix * modelMatrix * vec4(p, 1.0);
        mv.x += from.x * max(0.007, -mv.z * 0.0011);
        vQ = vec2(from.x, from.y);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `varying vec2 vQ; varying float vA;
      void main() { float a = vA * (1.0 - vQ.x * vQ.x) * sin(3.1416 * clamp(vQ.y, 0.0, 1.0)); if (a < 0.01) discard; gl_FragColor = vec4(vec3(0.3, 0.62, 0.54) * a, 1.0); }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.layers.set(1);
  return mesh;
};

/**
 * The four gates. alongs: where they stand (metres from the tree). Each: { along, g, up (0..1), k, calm, push,
 * keep(s, x): how far from its middle you are held, x across the channel, on the side s (1 out, -1 toward the tree) }.
 * update(t, dt, { active, water, eye }): active: they breathe; water: { drop, ring }; eye: the camera's position.
 */
export const buildGates = ({ shared, alongs, out, yaw, lite }) => {
  const group = new THREE.Group();
  const gates = alongs.map((along, k) => {
    const g = new THREE.Group();
    g.position.copy(out).multiplyScalar(along);
    g.rotation.y = yaw;
    const rise = { value: new THREE.Vector4(0, 0, 0, 0) }, pour = { value: new THREE.Vector2(0, 0) }, shine = { value: new THREE.Vector4(0, 1, 0, 0) };
    const { geo, wet, ahead } = roots(700 + k * 31, lite);
    const bark = forestBark(shared, 0.8, { rise, near: !lite });
    const mesh = new THREE.Mesh(geo, bark);
    mesh.name = 'gate ' + k;
    mesh.userData.noShadow = true;
    mesh.frustumCulled = false;
    g.add(mesh);
    const drops = runoff(wet, shared.barkTime, pour, 900 + k);
    g.add(drops);
    const quad = new THREE.PlaneGeometry(18, 4.4);
    quad.rotateX(-Math.PI / 2);
    const lit = new THREE.Mesh(quad, shineMaterial(shared, shine));
    lit.position.y = 0.016;
    lit.renderOrder = 2;
    lit.layers.set(1);
    g.add(lit);
    group.add(g);
    const keep = (s, x) => {
      const f = ahead[s > 0 ? 0 : 1], at = Math.min(35.999, Math.max(0, (x + 9) * 2)), b = Math.floor(at);
      return Math.min(4, Math.max(2.4, f[b] + (f[b + 1] - f[b]) * (at - b) + 1.8));
    };
    return { along, g, k, keep, up: 0, calm: 0, push: 0, touchX: 0, speed: 0, left: 1, mesh, bark, drops, lit, rise, pour, shine, wet, nextDrop: 0 };
  });
  const _p = new THREE.Vector3();
  const TURN = Math.PI * 2, A = Math.asin(LOW);
  const update = (t, dt, { active, water, eye, hush }) => {
    for (const G of gates) {
      const at = WAY * (t - G.k * 1.6);
      const calm = G.calm > t;
      const target = active && !calm ? smooth01((Math.sin(at) + LOW) / 0.6) : 0;
      const was = G.up;
      G.up += (target - G.up) * (1 - Math.exp(-dt * 3));
      G.speed += ((dt > 0 ? (G.up - was) / dt : 0) - G.speed) * (1 - Math.exp(-dt * 8));
      // what is left of the time it lies sunk, 1 to 0
      const ph = ((at % TURN) + TURN) % TURN;
      G.left = calm ? 1 : Math.min(1, Math.max(0, (TURN - A - ph) / (Math.PI - 2 * A)));
      const down = ph > Math.PI ? 1 : 0;
      const shine = active ? smooth01(1 - G.up / 0.24) * (calm ? 1 : Math.max(down, 0.0)) : 0;
      G.shine.value.x += (shine * hush - G.shine.value.x) * (1 - Math.exp(-dt * 6));
      G.shine.value.y = G.left;
      G.push = Math.max(0, G.push - dt * 1.4);
      G.rise.value.set(G.up, Math.min(1, Math.abs(G.speed) * 1.6), G.touchX, G.push);
      // it pours while it rises, and drips on for a while
      const pour = Math.min(1, Math.max(0, G.speed) * 2.6);
      G.pour.value.x = Math.max(pour, G.pour.value.x * Math.exp(-dt * 0.55));
      G.pour.value.y = G.up;
      const shown = G.up > 0.004;
      G.mesh.visible = shown; // (sunk, a gate lies four metres under the water)
      G.drops.visible = shown && G.pour.value.x > 0.03;
      G.lit.visible = G.shine.value.x > 0.01;
      // the water is broken where roots come through it, and where drops fall
      if (water && eye && dt > 0 && shown && t > G.nextDrop) {
        const e = G.g.matrixWorld.elements, far = Math.hypot(eye.x - e[12], eye.z - e[14]);
        const stir = Math.min(1, Math.abs(G.speed) * 2) + G.pour.value.x * 0.35;
        G.nextDrop = t + (far > 34 || stir < 0.04 ? 0.5 : 0.05 + 0.12 * (1 - Math.min(1, stir)));
        if (far < 34 && stir > 0.04) {
          const w = G.wet[Math.floor(Math.random() * G.wet.length)];
          _p.set(w[0], 0, w[2]).applyMatrix4(G.g.matrixWorld);
          const heave = Math.abs(G.speed) > 0.25;
          water.drop(_p.x, _p.z, heave ? 0.42 : 0.2, heave ? 1.3 : 0.7);
        }
      }
    }
  };
  return { group, gates, update };
};
