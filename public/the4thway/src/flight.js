import * as THREE from 'three';
import { drawScale, rng } from './textures.js';

/*
 * A light that comes to you: from a stone just read, a mask that fell, the tree, the lotus. The gold loosens from the
 * whole of what was lit, in fine sparks, each drawing a short tail; they gather into a stream, take on their own
 * colour on the way and run into the lantern's flame, which flares as they arrive. (It was one large blurred ball.)
 *
 * Every spark is a sliver laid on the picture between where it is and where it was a moment ago, all in one mesh.
 * One flight at a time: what the one before was bringing arrives when the next one leaves.
 */
const N = 130;

export const createFlight = () => {
  const r = rng(4107), seed = new Float32Array(N * 16), corner = new Float32Array(N * 8), index = [];
  for (let i = 0; i < N; i++) {
    const s = [r(), r(), r(), r()];
    for (let k = 0; k < 4; k++) seed.set(s, (i * 4 + k) * 4);
    corner.set([-1, 0, 1, 0, -1, 1, 1, 1], i * 8);
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 12), 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  geo.setAttribute('corner', new THREE.BufferAttribute(corner, 2));
  geo.setIndex(index);
  const color = new THREE.Color();
  const u = {
    drawScale,
    age: { value: 0 }, //                 0 as it leaves, 1 when the last spark is home
    from: { value: new THREE.Vector3() }, to: { value: new THREE.Vector3() },
    across: { value: new THREE.Vector3(1, 0, 0) }, toward: { value: new THREE.Vector3(0, 0, 1) },
    wide: { value: new THREE.Vector2(1, 1) }, // the size of what it leaves
    color: { value: color },
    view: { value: new THREE.Vector2(1440, 900) }, // the picture in points
  };
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: u,
    vertexShader: /* glsl */ `attribute vec4 seed; attribute vec2 corner;
      uniform float drawScale, age; uniform vec3 from, to, across, toward, color; uniform vec2 wide, view;
      varying vec3 vC; varying vec2 vQ;
      vec3 way(float k) {
        // slowly at first, then drawn in faster
        float s = k * mix(0.22, 1.0, k);
        vec3 a = from + across * (seed.y - 0.5) * wide.x + vec3(0.0, (seed.z - 0.5) * wide.y, 0.0);
        vec3 b = from + toward * (0.9 + 0.7 * seed.w) + across * (seed.y - 0.5) * 0.5 * wide.x + vec3(0.0, 0.3 + 0.5 * wide.y * seed.w, 0.0);
        float turn = seed.w * 6.283 + k * 5.0, off = 0.1 * sin(3.1416 * k) * (0.3 + seed.z) * sqrt(wide.x);
        return mix(mix(a, b, s), mix(b, to, s), s) + (across * cos(turn) + vec3(0.0, sin(turn), 0.0)) * off;
      }
      void main() {
        // each leaves at its own moment
        float k = clamp((age - 0.45 * seed.x) / 0.55, 0.0, 1.0), was = max(k - 0.05 - 0.04 * seed.y, 0.0);
        vec4 A = projectionMatrix * viewMatrix * vec4(way(k), 1.0), B = projectionMatrix * viewMatrix * vec4(way(was), 1.0);
        // (one still behind the eye is not drawn, and no tail begins there: it would be a line across the whole picture)
        vQ = corner;
        if (A.w < 0.12) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vC = vec3(0.0); return; }
        if (B.w < 0.12) B = mix(A, B, (A.w - 0.12) / (A.w - B.w));
        vec2 a = A.xy / A.w * 0.5 * view, b = B.xy / B.w * 0.5 * view, d = a - b;
        float len = length(d);
        d = len > 0.01 ? d / len : vec2(0.0, 1.0);
        b = a - d * min(len, 0.1 * view.y);
        // (never thinner than can be drawn, only fainter)
        float px = (0.005 + 0.009 * seed.y * seed.y) * projectionMatrix[1][1] * 0.5 * view.y / A.w, half_ = clamp(px, 1.1, 2.8) * drawScale;
        vec2 at = mix(b, a, corner.y) + vec2(-d.y, d.x) * corner.x * half_ + d * (corner.y * 2.0 - 1.0) * half_;
        gl_Position = vec4(at / (0.5 * view), A.z / A.w, 1.0);
        float on = step(0.001, k) * smoothstep(0.0, 0.12, k) * (1.0 - smoothstep(0.97, 1.0, k)) * clamp(px / 1.1, 0.35, 1.0);
        vC = mix(vec3(2.8, 1.6, 0.5), color, smoothstep(0.45, 0.95, k)) * on * (0.7 + 0.3 * sin(age * 40.0 + seed.x * 50.0));
      }`,
    fragmentShader: /* glsl */ `varying vec3 vC; varying vec2 vQ;
      void main() {
        // thin and faint at the tail, round and bright at the head
        float y = clamp(vQ.y, 0.0, 1.0), w = mix(0.25, 1.0, y) * sqrt(max(1.0 - pow(max(y - 0.8, 0.0) * 5.0, 2.0), 0.0)), f = max(1.0 - abs(vQ.x) / max(w, 0.02), 0.0);
        gl_FragColor = vec4(vC * f * (0.25 + 0.75 * f) * y * y * (0.7 + 2.0 * smoothstep(0.55, 0.9, y)), 1.0);
      }`,
  });
  const sparks = new THREE.Mesh(geo, mat);
  sparks.frustumCulled = false;
  sparks.visible = false;
  sparks.renderOrder = 11;
  sparks.name = 'flight';

  let now = null;
  return {
    sparks,
    color,
    /** How far the lantern's flame flares as it arrives, 0 to 1. */
    flare: 0,
    /** It leaves `from` (a thing about `size` metres wide, seen from `eye`), is home in `sec` seconds; then something happens. */
    start(from, tint, sec, then, size, eye) {
      now?.then();
      color.copy(tint);
      u.from.value.copy(from);
      u.toward.value.set(eye.x - from.x, 0, eye.z - from.z).normalize();
      u.across.value.set(u.toward.value.z, 0, -u.toward.value.x);
      u.wide.value.set(size, size * 0.8);
      now = { age: 0, sec, then };
    },
    /** @param flame the lantern's flame, in the eye's space  @param w, h the drawn picture, in pixels */
    update(dt, camera, flame, w, h) {
      const k = now ? Math.min(1, (now.age += dt) / now.sec) : 0;
      this.flare += ((k > 0.62 ? 1 : 0) - this.flare) * (1 - Math.exp(-dt * (k > 0.62 ? 7 : 2.2)));
      sparks.visible = !!now;
      if (!now) return;
      u.age.value = k;
      u.view.value.set(w, h);
      u.to.value.copy(flame).applyMatrix4(camera.matrixWorld);
      if (k >= 1) {
        const { then } = now;
        now = null;
        then();
      }
    },
  };
};
