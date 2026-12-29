/*
 * "Roll the pearl, play where it stops." The pearl leaves the foot of its ring in a spiral and runs round the middle of the road like the ball
 * on a roulette wheel, between the inner doors and the outer ones, drawing one stroke of ink behind it: the same circle its own door is made of.
 */
import * as THREE from 'three';
import { GAMES } from './games.js';

const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), mix = (a, b, t) => a + (b - a) * t;
const smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const BIG = 4.6;       // the pearl's radius while it rolls, metres
const RIM = { x: 1, z: 20, rx: 81, rz: 45 }, rim = (deg) => { const g = deg * Math.PI / 180; return [RIM.x + Math.cos(g) * RIM.rx, RIM.z + Math.sin(g) * RIM.rz]; };      // degrees: 0 east, 90 south, 180 west, 270 north
// where it leaves the ring for each game (degrees, counted from the first time round) and what it passes on the last stretch; tools/rollcheck.mjs draws it from above and measures
const LAST = { rb: [372, [77, 52], [68, 78], [52, 101], [32, 114]], ad: [548], lr: [382, [72, 47], [62, 47]], wp: [462], fw: [612], stg: [584] };

/** The way it takes, as points on the plain. from, to: [x, z]; id: the game's short name. */
export function wayOf(from, to, id) {
  const [off, ...by] = LAST[id], pts = [from, [4, 18], [20, 32], [23, 48], [12, 61], rim(98)]; for (let g = 112; g < off - 7; g += 14) pts.push(rim(g)); pts.push(rim(off), ...by, to);
  const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(i - 1, 0)], b = pts[i], c = pts[i + 1], d = pts[Math.min(i + 2, pts.length - 1)], n = Math.max(4, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.6)); for (let j = 0; j < n; j++) { const q = j / n; out.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * q + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * q * q + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * q * q * q))); } } out.push([...to]);
  const at = [0], n = out.length - 1; for (let i = 1; i <= n; i++) at.push(at[i - 1] + Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
  const L = at[n]; return { L, pts: out, at, pos(s) { s = clamp(s, 0, L); let lo = 0, hi = n - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (at[m] <= s) lo = m; else hi = m - 1; } const q = (s - at[lo]) / ((at[lo + 1] - at[lo]) || 1); return [mix(out[lo][0], out[lo + 1][0], q), mix(out[lo][1], out[lo + 1][1], q)]; } };
}

export function makeRoll(world) {
  const { scene, doors, parts, TALL } = world, group = new THREE.Group(); group.visible = false; scene.add(group);
  const trail = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uHead: { value: 0 }, uGo: { value: 0 } },
    vertexShader: 'attribute vec2 q; varying vec2 vq; void main(){ vq = q; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float uHead, uGo; varying vec2 vq;
      float h(vec2 p){ p = fract(p*vec2(123.34,345.45)); p += dot(p,p+34.345); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float back = uHead - vq.x; if (back < 0.) discard;                       // the hairs of a brush: long streaks that part as the ink runs out
        float dry = clamp(back / 760., 0., 1.), hair = n(vec2(vq.x * .035, vq.y * 9.)) * .72 + n(vec2(vq.x * .22, vq.y * 23.)) * .28, edge = 1. - smoothstep(.72, 1., abs(vq.y) + (hair - .5) * .5);
        float a = edge * smoothstep(dry * .95 - .20, dry * .95 + .10, hair) * (1. - uGo); if (a < .01) discard; gl_FragColor = vec4(.043, .043, .047, a * .92); }` }));
  trail.frustumCulled = false; trail.renderOrder = 2; group.add(trail);
  let ball = null, way = null, k = -1, last = 0, q = new THREE.Quaternion(), done = 0;
  const axis = new THREE.Vector3(), turn = new THREE.Quaternion();
  const home = () => { const p = new THREE.Vector3(); parts.parts[0].pearl.getWorldPosition(p); return p; };
  return {
    get on() { return group.visible; }, get goal() { return k; }, get seconds() { return 2.5 + (way ? way.L : 600) / 330; },
    /** Where in front of door i it stops: on the side that looks at whoever sees the map. */
    foot(i) { const d = doors[i], y = d.g.rotation.y, f = d.pin + 2.5; return [d.g.position.x + Math.sin(y) * f + Math.cos(y) * d.side, d.g.position.z + Math.cos(y) * f - Math.sin(y) * d.side]; },
    start(goal) {
      const src = parts.parts[0].pearl; if (!src) return false;
      if (!ball) { ball = new THREE.Group(); src.traverse((o) => { if (o.isMesh) { const m = new THREE.Mesh(o.geometry, o.material); m.castShadow = true; m.receiveShadow = true; ball.add(m); } }); group.add(ball); }
      k = goal; const h = home(); way = wayOf([h.x, h.z], this.foot(k), GAMES[k].reel); last = 0; done = 0; src.getWorldQuaternion(q); ball.quaternion.copy(q);
      const n = way.pts.length, pos = new Float32Array(n * 6), uv = new Float32Array(n * 4), idx = [];
      for (let i = 0; i < n; i++) { const a = way.pts[Math.max(i - 1, 0)], b = way.pts[Math.min(i + 1, n - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = BIG * 0.62, x = -(b[1] - a[1]) / l * w, z = (b[0] - a[0]) / l * w; pos.set([way.pts[i][0] + x, 0.27, way.pts[i][1] + z, way.pts[i][0] - x, 0.27, way.pts[i][1] - z], i * 6); uv.set([way.at[i], 1, way.at[i], -1], i * 4); if (i) idx.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1); }
      trail.geometry.dispose(); trail.geometry = new THREE.BufferGeometry(); trail.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3)); trail.geometry.setAttribute('q', new THREE.BufferAttribute(uv, 2)); trail.geometry.setIndex(idx); trail.material.side = THREE.DoubleSide;
      src.visible = false; group.visible = true; this.step(0); return true;
    },
    /** u 0..1 along its time. Returns the place in metres, for the door it passes. */
    step(u) {
      const s = way.L * (1 - Math.pow(1 - u, 2.15)), [x, z] = way.pos(s), rest = 1.08 * TALL * doors[0].high0, r = mix(rest, BIG, smooth(u, 0, 0.1)), hop = Math.abs(Math.sin(s * 0.075)) * 2.2 * (1 - smooth(u, 0.08, 0.6));
      const [px, pz] = way.pos(last); axis.set(z - pz, 0, -(x - px)); const l = axis.length(); if (l > 1e-5) { turn.setFromAxisAngle(axis.multiplyScalar(1 / l), (s - last) / r); q.premultiply(turn); }
      last = s; ball.position.set(x, r + 0.2 + hop, z); ball.quaternion.copy(q); ball.scale.setScalar(r / 1.08); trail.material.uniforms.uHead.value = s; trail.material.uniforms.uGo.value = done;
      return [x, z];
    },
    stop() { group.visible = false; if (parts.parts[0].pearl) parts.parts[0].pearl.visible = true; k = -1; },
  };
}
