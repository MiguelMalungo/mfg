import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { latticeTexture } from './lattice.js';

/*
 * A fire that burns: hot gas on a small grid, stepped on the graphics card once a frame. Air moves on a coarse grid
 * (pushed up where it is hot, pulled in from the sides, kept from being squeezed by a pressure worked out in a few
 * rounds); heat is carried along on a finer one, and cools; then it is given its light: hollow sheets of flame, bright
 * where they are seen edge on, dark gaps between them, a clean blue foot. So its tongues curl, pinch off and go out by
 * themselves, and no two moments are the same.
 *
 * Two fires burn side by side in the same pictures (left and right half), so that several sheets of flame can stand
 * behind one another without being each other's twin (hall-fire.js draws them). All sizes are in metres.
 */
export const FLAME = { W: 2.8, H: 4.55 }; // how much room one fire has

export const createFlame = (low) => {
  const NX = low ? 40 : 64, NY = low ? 65 : 104, FINE = low ? 2 : 3, ROUNDS = low ? 4 : 6;
  const target = (w, h, near = false) =>
    new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: near ? THREE.NearestFilter : THREE.LinearFilter, magFilter: near ? THREE.NearestFilter : THREE.LinearFilter });
  const pair = (...a) => [target(...a), target(...a)];
  const air = pair(NX * 2, NY), press = pair(NX * 2, NY), heat = pair(NX * 2 * FINE, NY * FINE), shown = target(NX * 2 * FINE, NY * FINE);
  const uniforms = {
    air: { value: null }, press: { value: null }, heat: { value: null }, lattice: { value: latticeTexture() },
    px: { value: new THREE.Vector2(0.5 / NX, 1 / NY) }, dt: { value: 1 / 60 }, time: { value: 0 }, burn: { value: 1 },
  };
  const HEAD = /* glsl */ `
    uniform sampler2D air; uniform sampler2D press; uniform sampler2D heat; uniform sampler2D lattice; uniform vec2 px; uniform float dt; uniform float time; uniform float burn; varying vec2 vUv;
    const vec2 ROOM = vec2(${FLAME.W.toFixed(3)}, ${FLAME.H.toFixed(3)}); const float CELL = ${(FLAME.W / NX).toFixed(6)};
    float noise(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return texture2D(lattice, (i + f + 0.5) / 256.0).r; }
    float fire() { return step(0.5, vUv.x); }                                                     // which of the two
    vec2 at(vec2 uv) { return vec2((uv.x * 2.0 - fire() - 0.5) * ROOM.x, uv.y * ROOM.y); }        // metres: from its middle, and up
    vec2 keep(vec2 uv) { float h = fire() * 0.5; return vec2(clamp(uv.x, h + 0.6 * px.x, h + 0.5 - 0.6 * px.x), clamp(uv.y, 0.5 * px.y, 1.0 - 0.5 * px.y)); }
    vec2 from(vec2 uv, vec2 v) { return keep(uv - v * dt / vec2(2.0 * ROOM.x, ROOM.y)); }
    // the draught of the whole fire: in from both sides, and up, ever faster. It draws the flames out into tongues that
    // lean together (without it they roll up like smoke)
    vec2 draught(vec2 m) { return vec2(-0.30 * m.x * smoothstep(0.0, 0.4, m.y), 0.34 + 0.46 * min(m.y, 2.0)) * smoothstep(1.35, 0.95, abs(m.x)); }
    // the air's way, with what its pressure takes from it
    vec2 way(vec2 uv) {
      vec2 e = vec2(texture2D(press, uv + vec2(px.x, 0.0)).r - texture2D(press, uv - vec2(px.x, 0.0)).r, texture2D(press, uv + vec2(0.0, px.y)).r - texture2D(press, uv - vec2(0.0, px.y)).r);
      vec2 v = texture2D(air, uv).xy - e * 0.5 / CELL;
      return vec2(v.x, uv.y < px.y ? max(v.y, 0.0) : v.y) + draught(at(uv));
    }
    // where the coals give off what burns: a few roots that wander slowly, each with a breath of its own
    float coals(vec2 m, float k) {
      float wide = mix(0.94, 0.74, k), t = time * mix(0.42, 0.55, k) + k * 31.0;
      // (never all of them at rest together: from down the hall the fire has to stand)
      float roots = smoothstep(0.35, 0.61, noise(vec2(m.x * 4.6 + k * 17.0, t * 1.4)) * 0.6 + noise(vec2(m.x * 10.0 + 5.0, t * 3.0 + 9.0)) * 0.4 + 0.23 * (1.0 - m.x * m.x / (wide * wide)));
      float puff = 0.80 + 0.20 * sin(time * (8.6 + k * 1.7) + m.x * 2.0 + 4.0 * noise(vec2(m.x * 2.0, time * 0.7)));
      return smoothstep(wide, wide - 0.22, abs(m.x)) * roots * puff;
    }`;
  const make = (body) => new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: HEAD + body, depthTest: false, depthWrite: false, toneMapped: false });

  /* the air: carried along by itself, lifted by the heat in it, its small whirls kept alive */
  const blow = make(/* glsl */ `
    float turn(vec2 uv) { return texture2D(air, uv + vec2(px.x, 0.0)).y - texture2D(air, uv - vec2(px.x, 0.0)).y - texture2D(air, uv + vec2(0.0, px.y)).x + texture2D(air, uv - vec2(0.0, px.y)).x; }
    void main() {
      vec2 m = at(vUv);
      vec2 v = way(from(vUv, way(from(vUv, way(vUv) * 0.5))));
      float T = texture2D(heat, vUv).r;
      float hot = smoothstep(0.03, 0.35, T);
      // it climbs, the faster the longer it has climbed; round it the hall's air is still, and thick beside it
      v.y += dt * (6.0 * T + 6.0 * max(1.3 * T - v.y, 0.0) * hot);
      v *= 1.0 - dt * mix(5.0, 0.3, hot);
      v.x -= dt * 1.6 * v.x;
      float c = turn(vUv);
      vec2 g = vec2(abs(turn(vUv + vec2(px.x, 0.0))) - abs(turn(vUv - vec2(px.x, 0.0))), abs(turn(vUv + vec2(0.0, px.y))) - abs(turn(vUv - vec2(0.0, px.y))));
      g /= length(g) + 1e-3;
      v += dt * 5.0 * c * vec2(g.y, -g.x) * hot;
      // the hall's draught leans on it, this way and that
      v.x += dt * ((noise(vec2(time * 0.5, 3.0 + fire() * 20.0)) - 0.5) * 3.0 + (noise(vec2(m.x * 2.4 + fire() * 40.0, m.y * 1.7 - time * 2.2)) - 0.5) * 22.0 * smoothstep(0.05, 0.5, m.y)) * hot;
      v = clamp(v, vec2(-7.0), vec2(7.0));
      gl_FragColor = vec4(v, 0.0, 1.0);
    }`);
  /* how much more air comes into each cell than leaves it (and the heat swells what burns) */
  const crowd = make(/* glsl */ `
    void main() {
      vec2 m = at(vUv);
      float out_ = (texture2D(air, vUv + vec2(px.x, 0.0)).x - texture2D(air, vUv - vec2(px.x, 0.0)).x + texture2D(air, vUv + vec2(0.0, px.y)).y - (vUv.y < px.y ? 0.0 : texture2D(air, vUv - vec2(0.0, px.y)).y)) * 0.5 / CELL;
      out_ -= 1.6 * coals(m, fire()) * burn * smoothstep(0.30, 0.05, m.y);
      gl_FragColor = vec4(texture2D(press, vUv).r, out_ * CELL * CELL, 0.0, 1.0);
    }`);
  /* the pressure that evens it out: two rounds in one go */
  const ease = make(/* glsl */ `
    vec2 S(float x, float y) { return texture2D(press, vUv + vec2(x, y) * px).rg; }
    void main() {
      vec2 o = S(0.0, 0.0), a = S(1.0, 1.0) + S(-1.0, 1.0) + S(1.0, -1.0) + S(-1.0, -1.0);
      float far = S(2.0, 0.0).r + S(-2.0, 0.0).r + S(0.0, 2.0).r + S(0.0, -2.0).r, d = S(1.0, 0.0).g + S(-1.0, 0.0).g + S(0.0, 1.0).g + S(0.0, -1.0).g;
      float p = (far + 2.0 * a.r + 4.0 * o.r - d) / 16.0 - 0.25 * o.g;
      // open at its sides and over it
      float cx = fract(vUv.x * 2.0) * ${NX.toFixed(1)}, cy = vUv.y * ${NY.toFixed(1)};
      if (cx < 2.0 || cx > ${(NX - 2).toFixed(1)} || cy > ${(NY - 2).toFixed(1)}) p = 0.0;
      gl_FragColor = vec4(p, o.g, 0.0, 1.0);
    }`);
  /* the heat: carried, fed at the coals, and gone in about a second */
  const carry = make(/* glsl */ `
    void main() {
      vec2 m = at(vUv);
      vec2 v = way(vUv); v = way(from(vUv, v * 0.5));
      float T0 = texture2D(heat, vUv).r;
      // (whirls smaller than the air's grid)
      v += (vec2(noise(vec2(m.x * 9.0 + 3.0, m.y * 7.0 - time * 5.0)), noise(vec2(m.x * 9.0 + 50.0, m.y * 7.0 - time * 5.0))) - 0.5) * 2.2 * smoothstep(0.1, 0.8, m.y) * smoothstep(0.0, 0.2, T0);
      float T = texture2D(heat, from(vUv, v)).r;
      T = max(T - dt * (0.92 + 1.04 * T + 0.5 * smoothstep(0.7, 2.2, m.y)), 0.0);
      float s = coals(m, fire()) * burn;
      T = max(T, s * smoothstep(0.17, 0.02, m.y) * 1.15);
      gl_FragColor = vec4(T, 0.0, 0.0, 1.0);
    }`);
  /* its light */
  const glow = make(/* glsl */ `
    void main() {
      vec2 e = px / ${FINE.toFixed(1)}, m = at(vUv);
      vec2 w = (vec2(noise(m * vec2(16.0, 9.0) - vec2(0.0, time * 6.0)), noise(m * vec2(16.0, 9.0) + vec2(40.0, -time * 6.0))) - 0.5) * smoothstep(0.1, 0.7, m.y);
      vec2 uv = keep(vUv + w * vec2(0.026 / (2.0 * ROOM.x), 0.035 / ROOM.y));
      float T = texture2D(heat, uv).r, r = texture2D(heat, uv + vec2(e.x, 0.0) * 2.0).r, l = texture2D(heat, uv - vec2(e.x, 0.0) * 2.0).r, u = texture2D(heat, uv + vec2(0.0, e.y) * 2.0).r, d = texture2D(heat, uv - vec2(0.0, e.y) * 2.0).r;
      // a flame is a skin round what has not burnt yet: thin and dim looked through, brighter toward its edge
      float edge = length(vec2(r - l, u - d)) * 0.25 / (CELL / ${FINE.toFixed(1)});
      float body = smoothstep(0.10, 0.72, T), skin = smoothstep(0.35, 3.6, edge) * smoothstep(0.08, 0.34, T);
      float soot = smoothstep(0.0, 0.50, m.y + 0.25 * (T - 0.5)), top = smoothstep(4.4, 3.2, m.y);
      // and inside it the gas is torn into licks that run up faster than it climbs, with dark gaps between them
      float lick = noise(vec2(m.x * 9.0 + fire() * 31.0 + 1.6 * noise(vec2(m.y * 2.2 - time * 2.0, 7.0)), m.y * 1.7 - time * 4.4)) * 0.62 + noise(vec2(m.x * 21.0, m.y * 3.6 - time * 6.2)) * 0.38;
      // (high up it is no longer drawn out into threads: the licks come apart into loose rags)
      float high = smoothstep(0.7, 1.9, m.y);
      lick = mix(lick, noise(vec2(m.x * 6.0 + fire() * 23.0 + 1.5 * noise(vec2(m.y * 3.1 - time * 3.4, 3.0)), m.y * 4.4 - time * 7.0)) * 0.7 + noise(vec2(m.x * 12.0 + 9.0, m.y * 8.5 - time * 9.0)) * 0.3, high);
      lick = smoothstep(0.28, 0.70, lick + 0.12 * skin);
      body *= mix(0.22, 1.15, lick);
      float shine = (0.62 * body + 0.6 * skin) * soot, heart = 0.8 * smoothstep(0.66, 1.08, T + 0.12 * skin + 0.6 * (lick - 0.6)) * soot;
      vec3 col = mix(vec3(1.0, 0.25, 0.020), vec3(1.0, 0.40, 0.050), smoothstep(0.12, 0.70, T)) * shine * 1.75;
      col += vec3(1.0, 0.62, 0.20) * heart * 0.95;
      col += vec3(0.05, 0.13, 0.62) * (0.30 * body + 0.45 * skin) * (1.0 - soot) * smoothstep(0.6, 0.05, m.y);
      gl_FragColor = vec4(col, min(0.62 * body + 0.22 * skin, 0.85) * mix(0.3, 1.0, soot)) * top;
    }`);

  const quad = new FullScreenQuad(null);
  const draw = (renderer, material, to) => {
    quad.material = material;
    renderer.setRenderTarget(to);
    quad.render(renderer);
  };
  let begun = 0;
  const once = (renderer, dt, t, burn) => {
    const U = uniforms;
    U.dt.value = dt;
    U.time.value = t;
    U.burn.value = burn;
    U.air.value = air[0].texture;
    U.press.value = press[0].texture;
    U.heat.value = heat[0].texture;
    draw(renderer, blow, air[1]);
    air.reverse();
    U.air.value = air[0].texture;
    draw(renderer, crowd, press[1]);
    press.reverse();
    for (let k = 0; k < ROUNDS; k++) {
      U.press.value = press[0].texture;
      draw(renderer, ease, press[1]);
      press.reverse();
    }
    U.press.value = press[0].texture;
    draw(renderer, carry, heat[1]);
    heat.reverse();
  };
  return {
    /** The picture of both fires: rgb what they shine, a how much they hide. */
    picture: shown.texture,
    /** One step (before the frame is drawn). dt: seconds; burn: how much of the fire is left. */
    step(renderer, dt, t, burn) {
      const was = renderer.getRenderTarget(), auto = renderer.autoClear;
      renderer.autoClear = false;
      // (just lit: it is brought to its height in the first moments, a few steps a frame)
      const n = begun < 90 ? 6 : 1;
      for (let k = n - 1; k >= 0; k--) once(renderer, n > 1 ? 1 / 60 : Math.min(1 / 30, Math.max(1 / 240, dt)), t - k / 60, burn);
      begun += n;
      uniforms.heat.value = heat[0].texture;
      draw(renderer, glow, shown);
      renderer.setRenderTarget(was);
      renderer.autoClear = auto;
    },
    parts: { blow, crowd, ease, carry, glow },
  };
};
