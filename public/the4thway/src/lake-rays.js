import * as THREE from 'three';
import { fibreTexture } from './fibres.js';

/*
 * The tent of rays round the lake's pillar (refs/lotus-beam.webp): from one point on it, high up, hundreds of very
 * fine threads of light come down close round the flower, so near each other that they are nearly a veil; outside
 * the veil a few bundles more, faint, lost before they reach the water. It is one upright sheet that faces the eye:
 * a ray is a line through the point, so which ray a pixel shows is (how far aside) / (how far below the point).
 *
 * `shown` (0 to 1) is how much of the octave is lit: the veil opens from a narrow sheaf to its full width, the
 * threads in it come one by one, and the outer bundles only at the end.
 */
const REACH = 0.6; // metres aside for each metre down: the furthest a ray may go

export const buildLakeRays = () => {
  const geo = new THREE.BufferGeometry();
  // (a triangle, so that the empty air beside the point is not drawn; x and y are in heights of the tent)
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 0, -REACH, 0, 0, REACH, 0, 0], 3));
  geo.setIndex([0, 1, 2]);
  const U = { fibres: { value: fibreTexture() }, time: { value: 0 }, power: { value: 0 }, shown: { value: 0 }, side: { value: 0 }, broken: { value: 0 } };
  const m = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide,
      uniforms: U,
      vertexShader: /* glsl */ `varying vec2 vAt; void main() { vAt = vec2(position.x, 1.0 - position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D fibres; uniform float time; uniform float power; uniform float shown; uniform float side; uniform float broken;
        varying vec2 vAt; // aside, and down from the point, in heights of the tent
        void main() {
          float k = max(vAt.y, 1e-3), a = vAt.x / k, wide = mix(0.13, 0.27, shown);
          float u = abs(a) / wide;
          // two lots of threads that turn slowly against each other
          float t = time * 0.0009 + side;
          vec4 f = texture2D(fibres, vec2(a * 0.62 + t, 0.11 + k * 0.05 + time * 0.004));
          vec4 g = texture2D(fibres, vec2(a * 0.41 - t * 1.3 + 0.37, 0.63 - k * 0.04 - time * 0.003));
          // the veil: its edge is sharp near the point, and melts as it comes down
          float veil = 1.0 - smoothstep(1.0 - mix(0.05, 0.5, k), 1.0 + mix(0.02, 0.12, k), u);
          float lit = smoothstep(0.86 - shown, 1.12 - shown, f.r * 0.6 + g.a * 0.4); // (the threads that have come)
          float fine = f.b * f.b * (0.4 + 0.9 * g.g), few = pow(g.b * (0.55 + 0.45 * f.g), 5.0);
          float inner = exp(-u * u * 5.5);
          float threads = 0.16 + 0.75 * fine * (0.35 + 0.65 * lit) + 2.6 * few * lit;
          float c = veil * threads * (0.2 + 1.35 * inner);
          // the bundles outside it
          float far = (1.0 - smoothstep(0.30, ${REACH.toFixed(2)}, abs(a))) * smoothstep(0.9, 1.15, u) * smoothstep(0.35, 1.0, shown);
          c += far * pow(f.r, 3.0) * pow(g.b, 3.0) * 1.1 * (1.0 - smoothstep(0.35, 0.95, k));
          // they die into the haze over the flower; light runs down them, slowly
          float fall = smoothstep(0.0, 0.05, k) * (1.0 - smoothstep(0.72, 1.0, k)) * mix(1.0, 0.62, k);
          float run = 0.84 + 0.32 * texture2D(fibres, vec2(a * 0.7 + 0.2, k * 0.55 - time * 0.02)).a;
          vec3 col = mix(vec3(1.0, 0.63, 0.4), vec3(1.0, 0.78, 0.58), inner) * c * fall * run;
          // the mist round the flower, lit from inside it
          vec2 m = vec2(vAt.x * 4.2, (vAt.y - 0.9) * 6.5);
          float n = texture2D(fibres, vec2(vAt.x * 0.35 + time * 0.002, vAt.y * 0.5 - time * 0.004)).r;
          col += vec3(1.0, 0.62, 0.38) * exp(-length(m) * 1.9) * (0.55 + 0.6 * n) * 0.6 * smoothstep(1.0, 0.93, vAt.y) * smoothstep(0.0, 0.15, ${REACH.toFixed(2)} * vAt.y - abs(vAt.x));
          gl_FragColor = vec4(col * power * (1.0 - 0.9 * broken), 1.0);
        }`,
    }),
  );
  m.frustumCulled = false;
  return {
    mesh: m,
    uniforms: U,
    /** Turn it to the eye. The point is higher the further off you stand, so that it is always just over the picture. */
    update(t, eye, at, foot) {
      const dx = eye.x - at.x, dz = eye.z - at.z, d = Math.hypot(dx, dz);
      const high = 11 + 0.62 * Math.min(d, 32);
      m.rotation.y = Math.atan2(dx, dz);
      m.position.y = -foot;
      m.scale.set(high, high, 1);
      U.time.value = t;
      U.side.value = m.rotation.y * 0.16;
    },
  };
};
