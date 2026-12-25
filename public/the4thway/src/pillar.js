import * as THREE from 'three';
import { fibreTexture } from './fibres.js';

/*
 * The pillar of light (after refs/lotus-beam.webp and refs/ending-film-*.jpg): a white-hot core rising to the top
 * of the sky, a warm sheath round it, and a curtain of fine rays from one point. Everything is additive and
 * unfogged. One number, `power`, drives it all; the owner of the pillar sets it every frame (the lotus trial
 * reports its progress through it).
 *
 * The rays are one upright sheet that always faces the eye, not a cone: a ray is simply a line through the
 * point, so its number is (how far aside) / (how far from the point), worked out for each pixel. (On a cone the
 * angle was worked out at its corners only, and every ray broke into beads and ripples.)
 *
 * Used inside the lotus (lotus-interior.js) and over the lotus on the plain at the end (finale.js).
 */

const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };

const BEAM_VERT = /* glsl */ `
  uniform float wide; uniform float tall;
  varying vec2 vUv; varying float vThin;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // never thinner than a line of about two pixels, whatever the window: what it gains in width it loses in light
    float px = 2.0 * max(-mv.z, 1.0) / (projectionMatrix[1][1] * tall);
    float w = max(wide, px * 7.0);
    vThin = mix(1.0, wide / w, 0.75);
    vec3 p = position;
    p.x *= w;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;

const BEAM_FRAG = /* glsl */ `
  uniform vec3 color; uniform float power; uniform float width; uniform float broken; uniform float time; uniform float topFade;
  varying vec2 vUv; varying float vThin;
  float h1(float x) { return fract(sin(x * 91.7) * 43758.5453); }
  float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
  void main() {
    float x = (vUv.x - 0.5) * 2.0;
    // (it has to reach nothing by the edge of its plane, or the plane shows as a pale upright box)
    float e = max(1.0 - x * x, 0.0);
    float prof = exp(-x * x * width) * e * e;
    // brightest at the foot, fading toward the top of the sky
    float along = smoothstep(0.0, 0.004, vUv.y) * pow(max(1.0 - vUv.y, 0.0), topFade);
    // when the heart falters, the line breaks into pieces
    float brk = mix(1.0, smoothstep(0.35, 0.65, n1(vUv.y * 60.0 + time * 3.0)), broken);
    // light runs along it, slowly
    float run = 0.9 + 0.2 * n1(vUv.y * 22.0 + time * 0.55);
    gl_FragColor = vec4(color * prof * along * brk * run * power * vThin, 1.0);
  }`;

const RAYS_FRAG = /* glsl */ `
  uniform sampler2D fibres; uniform float power; uniform float time; uniform float side; uniform float height;
  uniform vec3 spread; uniform vec3 share; uniform vec2 foot; uniform vec3 inner; uniform vec3 outer; uniform float far;
  varying vec2 vAt; // metres aside, metres from the point
  // one curtain: rays of every strength, most of them faint, as wide apart as light through leaves
  float curtain(float a, float many, float turn, float row) {
    vec4 f = texture2D(fibres, vec2(a * many * 0.5 + turn, row + time * 0.006));
    vec4 g = texture2D(fibres, vec2(a * many * 1.7 - turn * 1.6 + 0.31, row + 0.4 - time * 0.004));
    float broad = f.r * f.r * 1.7, mid = f.g, fine = 0.35 + 0.65 * g.g * (0.55 + 0.9 * f.b);
    float strong = g.r * f.g;
    return broad * (0.3 + 0.7 * mid) * fine + 2.6 * strong * strong * strong * (0.4 + 0.6 * g.b);
  }
  void main() {
    float h = max(vAt.y, 0.01), k = h / height;
    float a = vAt.x / h;
    vec3 u = a / spread;
    vec3 env = pow(max(1.0 - u * u, 0.0), vec3(1.15, 1.35, 1.6));
    if (env.x + env.y + env.z * step(0.001, share.z) <= 0.0) discard;
    // near and far sides of the same curtain turn opposite ways: that is what gives it depth
    float t = time * 0.0011 + side;
    float c = (env.x > 0.002 ? share.x * env.x * curtain(a + 0.013, 1.0, t, 0.07) : 0.0)
            + (env.y > 0.002 ? share.y * env.y * curtain(a, 0.8, -t * 0.8, 0.53) : 0.0);
    float wide = share.z * env.z > 0.002 ? share.z * env.z * curtain(a, 0.42, t * 0.5, 0.29) : 0.0;
    // the rays part as they go, so each grows weaker; they die into the haze at their feet
    float fall = (1.0 - smoothstep(foot.x, foot.y, k)) * smoothstep(0.0, 0.02, k);
    float weak = mix(1.0, 0.42, smoothstep(0.0, 0.9, k));
    // slow swells of light going outward along them
    float swell = 0.86 + 0.28 * texture2D(fibres, vec2(a * 0.6 + 0.2, k * 0.5 - time * 0.016)).a;
    vec3 col = mix(outer, inner, exp(-u.x * u.x * 1.4));
    // (the widest are short: they are lost in the dark before they come down)
    c = c * fall * weak + wide * pow(max(1.0 - k / far, 0.0), 1.5) * smoothstep(0.0, 0.03, k);
    gl_FragColor = vec4(col * c * swell * power, 1.0);
  }`;

/**
 * A curtain of rays from one point, down (down: true) or up from it, as a mesh whose origin is the point.
 * spread: how far aside each of the three curtains reaches, per metre of its length; share: how much of each;
 * foot: [from, to] where along the height they die; far: how much of the height the widest ones reach.
 */
export const buildRays = ({ height, down = false, spread, share, foot = [0.75, 1], far = 0.7, inner = [1, 0.82, 0.64], outer = [1, 0.6, 0.38] }) => {
  const max = share[2] > 0 ? Math.max(...spread) : Math.max(spread[0], spread[1]);
  const y = down ? -height : height;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -max * height, y, 0, max * height, y, 0], 3));
  geo.setIndex([0, 1, 2]);
  const uniforms = {
    fibres: { value: fibreTexture() }, power: { value: 0 }, time: { value: 0 }, side: { value: 0 }, height: { value: height }, far: { value: far },
    spread: { value: new THREE.Vector3(...spread) }, share: { value: new THREE.Vector3(...share) }, foot: { value: new THREE.Vector2(...foot) },
    inner: { value: new THREE.Color(...inner) }, outer: { value: new THREE.Color(...outer) },
  };
  const m = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      ...additive,
      side: THREE.DoubleSide,
      uniforms,
      vertexShader: /* glsl */ `varying vec2 vAt; void main() { vAt = vec2(position.x, abs(position.y)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: RAYS_FRAG,
    }),
  );
  m.frustumCulled = false;
  return m;
};

/**
 * height; coreWidth, sheathWidth (m); topFade: how soon each dims on its way up (near 0 keeps it bright to the
 * top); rays: what buildRays takes, or null for none.
 */
export const buildPillar = ({ height = 700, coreWidth = 0.9, sheathWidth = 6, rays = null, coreTopFade = 0.6, sheathTopFade = 1.4 } = {}) => {
  const g = new THREE.Group();
  const beam = (w, color, width, topFade) => {
    const geo = new THREE.PlaneGeometry(1, height, 1, 24); // (in pieces, so that its least width holds all the way up)
    geo.translate(0, height / 2, 0);
    const uniforms = { color: { value: color }, power: { value: 0 }, width: { value: width }, wide: { value: w }, tall: { value: 900 }, broken: { value: 0 }, time: { value: 0 }, topFade: { value: topFade } };
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ ...additive, side: THREE.DoubleSide, uniforms, vertexShader: BEAM_VERT, fragmentShader: BEAM_FRAG }));
    m.onBeforeRender = (renderer) => (uniforms.tall.value = renderer.getRenderTarget()?.height || 900);
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  const core = beam(coreWidth, new THREE.Color(1.0, 0.9, 0.75).multiplyScalar(6.5), 7, coreTopFade);
  const sheath = beam(sheathWidth, new THREE.Color(1.0, 0.55, 0.3).multiplyScalar(0.7), 2, sheathTopFade);
  const fan = rays && buildRays({ height, ...rays });
  if (fan) g.add(fan);

  const wp = new THREE.Vector3();
  return {
    group: g,
    core,
    sheath,
    rays: fan,
    power: 0,
    broken: 0,
    /** How bright the rays are beside the pillar itself. */
    glow: 1,
    /** Turn the beams to face the camera round the vertical axis, and pass on the power. */
    update(t, camPos) {
      g.getWorldPosition(wp);
      const yaw = Math.atan2(camPos.x - wp.x, camPos.z - wp.z);
      core.rotation.y = sheath.rotation.y = yaw;
      for (const b of [core, sheath]) {
        // the sheath saturates early, so the core stays the brightest thing as the power grows
        b.material.uniforms.power.value = b === core ? this.power : Math.min(this.power, 0.6 + 0.3 * this.power);
        b.material.uniforms.time.value = t;
        b.material.uniforms.broken.value = b === core ? this.broken : this.broken * 0.6;
      }
      if (!fan) return;
      fan.rotation.y = yaw;
      const U = fan.material.uniforms;
      U.power.value = this.power * this.glow * (1 - this.broken * 0.7);
      U.time.value = t;
      U.side.value = yaw * 0.16; // walk round it, and other rays come before you
    },
  };
};
