import * as THREE from 'three';
import { buildPillar, buildRays } from './pillar.js';
import { buildFolds, buildSilk } from './silk.js';
import { fibreTexture } from './fibres.js';
import { latticeTexture } from './lattice.js';

/*
 * The completion of the game, after the owner's film of 2026-11-28 (refs/ending-film-*.jpg; the
 * version before it, with the diamond and the triangular gate at dawn, is in
 * backups/2026-11-28-before-forest-ending/).
 *
 * It is night. The lotus on the plain stands alight between the dark spires of its avenue; from a
 * star high above it a cone of fine rays falls round a white pillar; orange haze hangs low behind
 * the spires. The player has gathered six diamonds from the teaching stones (knowledge) and three
 * seeds from the forest, the tower and the lotus (body, essence, the heart's rhythm). They bring them
 * back to the middle of the plain, where rings of light burn on the water among the sleepers, and
 * give them all back at once: the nine lights cross the water to the lotus, lighting two more fields
 * of rings on the way, and become one ribbon of light that winds up round the pillar (the ascending
 * spiral). As it climbs, a wave of waking crosses the plain: every thread is cut, and the sleepers
 * wake and look up. When the ribbon reaches the star, the star opens into rays and the enneagram is
 * drawn round it; the crowd gathers before the avenue; everyone walks into the light.
 *
 * The figure round the star is the enneagram (the owner's decision, 2026-11-12): the Fourth Way's
 * own symbol. Its triangle is the Law of Three, its six-pointed figure the Law of Seven (the octave
 * the player has just completed in the lotus). The cone of rays below it is the gate.
 *
 * Phases:
 *   1 return    walk back to the middle of the plain, through three fields of rings. Each sleeps until it is stepped
 *               on; then one of the three seeds falls from the lantern and lights it (body, heart, mind)
 *   2 offering  in the last rings, three things at once: be still (the outer rings, green), remember yourself (the
 *               middle ones, red), raise the light (the inner ones, blue). All three: gold, and 3 s are enough;
 *               the light alone is taken too, but takes about 10
 *   3 spiral    the nine lights cross to the lotus and rise as the ribbon; the waking wave; a silence
 *   4 star      the star opens, the enneagram is drawn, the crowd gathers before the avenue
 *               (the feet are free again from MOVE_AT on; the eyes from the first time the player looks for themselves)
 *   5 walk      walk into the avenue, toward the lotus
 *   6 entering  between the spires: every step whitens the picture (`white`)
 *   7 through   the last card. From it one can come back and stay with the woken (stay(): phase 5 again)
 *
 * Everything is built at load and kept hidden, so nothing compiles mid-scene.
 */

export const FINALE_SYMBOL = 'enneagram'; // or 'hexagram': two plain interlocked triangles

const MARK = new THREE.Vector3(0, 0, 0); // the offering, in the middle of the sleepers' circles
const LOTUS = new THREE.Vector3(0, 0, -175);
const HEART_Y = 9; // the plain lotus's heart
const APEX_Y = 250; // the star
const APEX = new THREE.Vector3(LOTUS.x, APEX_Y, LOTUS.z);
const GATE_Z = -90; // the mouth of the avenue: past it the light takes over
const END_Z = -133; // before the flower's step: here the last of the picture goes
const THROUGH = 0.86; // how white the last step has made the picture; the rest comes by itself in two seconds
const GATE_HALF = 40;
const SYMBOL_R = 30;
const EMBER = new THREE.Color(1.0, 0.4, 0.12);
const HOLD = 3; // seconds the offering takes with all three acts at once
const PACE = [0, 0.3, 0.42, 1]; // how fast it goes with the light and none, one or both of the others (by how many acts)
const GRACE = 2.5; // seconds that remembering still counts after it is let go (so the hands may do one thing after the other)
const WAVE_V = 14; // m/s, the waking wave
// the fields of rings on the water: [x, z, radius]; the first is where the offering is made
const FIELDS = [
  [0, 0, 22],
  [0, -52, 12],
  [0, -80, 8],
];
// the seed that lights each field (the order one meets them in: the last of the list first)
const SEEDS = [new THREE.Color(0.22, 0.42, 1.0), new THREE.Color(1.0, 0.16, 0.1), new THREE.Color(0.13, 1.0, 0.5)]; // mind, heart, body

// the phase-3 timeline, in seconds from the offering
const T3 = { fly: 0, field1: 0.8, field2: 1.6, gather: 3.8, rise: 5.6, rays: 6, wave: 7, top: 14.8, end: 16.6 }; // (top to end: the silence)
const MOVE_AT = 9.5; // from here on the player may walk again
// the phase-4 timeline, in seconds from its start
const T4 = { burst0: 0, burst1: 2.6, symbol0: 1.4, symbol1: 6.4, send: 1.5, look: 5, free: 5.5 };

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const span = (t, a, b) => ease((t - a) / (b - a));
const hdr = (r, g, b, k) => new THREE.Color(r * k, g * k, b * k);

const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };

/** A flat ribbon from a to b (in a plane facing +z), with an 'ord' value at each end for drawing it on. */
const ribbon = (out, a, b, w, ordA, ordB) => {
  const dx = b.x - a.x, dy = b.y - a.y;
  const l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * w * 0.5, ny = (dx / l) * w * 0.5;
  const base = out.pos.length / 3;
  out.pos.push(a.x + nx, a.y + ny, a.z, a.x - nx, a.y - ny, a.z, b.x + nx, b.y + ny, b.z, b.x - nx, b.y - ny, b.z);
  out.ord.push(ordA, ordA, ordB, ordB);
  out.across.push(1, -1, 1, -1);
  out.idx.push(base, base + 1, base + 2, base + 2, base + 1, base + 3);
};
const ribbonGeo = (out) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3));
  g.setAttribute('ord', new THREE.Float32BufferAttribute(out.ord, 1));
  g.setAttribute('across', new THREE.Float32BufferAttribute(out.across, 1));
  g.setIndex(out.idx);
  return g;
};

/** Lines of light drawn on as `draw` goes from 0 to 1 (each point lights when draw passes its ord). */
const lineMaterial = (color) =>
  new THREE.ShaderMaterial({
    ...additive,
    side: THREE.DoubleSide,
    uniforms: { draw: { value: 0 }, power: { value: 1 }, color: { value: color }, time: { value: 0 } },
    vertexShader: /* glsl */ `attribute float ord; attribute float across; varying float vOrd; varying float vAcross;
      void main() { vOrd = ord; vAcross = across; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float draw; uniform float power; uniform vec3 color; uniform float time; varying float vOrd; varying float vAcross;
      void main() {
        float on = smoothstep(0.0, 0.004, draw - vOrd);
        // the drawing point burns brighter
        float head = exp(-pow((draw - vOrd) * 60.0, 2.0)) * step(0.0, draw - vOrd) * step(draw, 0.999);
        float prof = exp(-vAcross * vAcross * 2.5);
        gl_FragColor = vec4(color * prof * (on + head * 3.0) * power * (0.92 + 0.08 * sin(time * 3.0 + vOrd * 40.0)), 1.0);
      }`,
  });

/**
 * A field of rings on the water (refs/ending-film-0.jpg): a dozen rings of ember light, each a thin
 * bright line with a glitter of sparks round it, and dark water between. power: how brightly it
 * burns; charge: 0..1, the offering being made (the rings quicken and whiten); wave: the radius of a
 * front of light that crosses it (0: none).
 */
const ringsMaterial = (radius) =>
  new THREE.ShaderMaterial({
    ...additive,
    uniforms: { time: { value: 0 }, power: { value: 0 }, charge: { value: 0 }, radius: { value: radius }, wave: { value: 0 }, from: { value: new THREE.Vector2() }, open: { value: -1 }, seed: { value: new THREE.Color() }, acts: { value: new THREE.Vector4() }, whole: { value: 0 }, echo: { value: new THREE.Vector3(0, 0, -9) } },
    vertexShader: /* glsl */ `varying vec2 vXZ; void main() { vXZ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float time; uniform float power; uniform float charge; uniform float radius; uniform float wave; uniform vec2 from; uniform float open; uniform vec3 seed; uniform vec4 acts; uniform float whole; uniform vec3 echo; varying vec2 vXZ;
      float hh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        float r = length(vXZ);
        float spacing = radius / 11.5;
        // the rings draw slowly inward, toward the middle (faster while the lantern is held up)
        float k = r / spacing + time * (0.1 + 0.45 * charge);
        float w = abs(fract(k) - 0.5) * 2.0; // 0 on a ring's own line, 1 midway between two rings
        // (near the eye the grain is finer and the line thinner: the same cells there were a scatter of ovals on a soft band)
        float px = length(fwidth(vXZ)), fine = smoothstep(0.02, 0.005, px);
        float core = exp(-pow(w / mix(0.24, 0.09, fine), 2.0));
        float skirt = smoothstep(0.74, 0.12, w);
        // sparks: small cells, about half of them alight, each flickering to itself
        vec2 cu = vec2(atan(vXZ.y, vXZ.x) * max(r, 0.3) / 0.075, k * 22.0);
        float h = hh(floor(cu));
        float tw = 0.5 + 0.5 * sin(time * (2.0 + h * 6.0) + h * 40.0);
        float spark = step(0.5, h) * tw * smoothstep(0.5, 0.12, length(fract(cu) - 0.5));
        if (fine > 0.0) {
          vec2 cf = cu * vec2(3.0, 2.6) + 7.3;
          float hf = hh(floor(cf));
          spark = mix(spark, step(0.45 + 0.45 * w, hf) * (0.5 + 0.5 * sin(time * (2.0 + hf * 6.0) + hf * 40.0)) * smoothstep(0.5, 0.1, length(fract(cf) - 0.5)) * 1.3, fine);
        }
        float a = core * (0.62 + 0.8 * spark) + skirt * spark * 1.15 + 0.1 * (1.0 - w);
        vec3 col = mix(vec3(1.0, 0.3, 0.075), vec3(1.0, 0.56, 0.26), clamp(core * 0.55 + spark * 0.6 + charge * 0.4, 0.0, 1.0));
        float edge = smoothstep(radius, radius - 1.6, r);
        // asleep it is only embers; stepped on, the seed's colour runs out from the feet and the fire follows it
        float ran = open - distance(vXZ, from);
        float awake = smoothstep(0.0, 5.0, ran);
        float colour = smoothstep(-0.6, 1.2, ran) * (0.26 + 0.74 * exp(-max(ran - 1.0, 0.0) * 0.16));
        col = mix(col, seed * 1.1 + 0.04, colour * 0.85);
        a *= 0.13 + 0.87 * max(awake, colour) + 1.1 * exp(-pow(ran / 1.1, 2.0));
        // stepped into again on the way to the flower, they answer: they flare outward from the feet, once
        if (echo.z > 0.0) {
          float past = echo.z - distance(vXZ, echo.xy);
          float up = smoothstep(-0.8, 0.6, past) * exp(-max(past, 0.0) * 0.22) * smoothstep(40.0, 18.0, echo.z);
          a *= 1.0 + 1.1 * up;
          col = mix(col, vec3(1.0, 0.62, 0.32), 0.6 * up);
        }
        // the offering: three bands, the body's outside, the heart's, the mind's; each burns as its act is done
        if (acts.w > 0.0) {
          float q = r / radius;
          vec3 band = vec3(smoothstep(0.63, 0.67, q), smoothstep(0.63, 0.67, 1.3 - q) * smoothstep(0.31, 0.35, q), smoothstep(0.67, 0.63, q + 0.32));
          float done = dot(band, acts.xyz);
          vec3 own = band.x * vec3(0.13, 1.0, 0.42) + band.y * vec3(1.0, 0.13, 0.08) + band.z * vec3(0.2, 0.42, 1.0);
          vec3 lit = mix(own * 0.72 + 0.12 * core, vec3(1.0, 0.56, 0.23), whole);
          float hush = acts.w;
          col = mix(col, lit, done * hush);
          a *= mix(1.0, 0.4 + 0.45 * done + 0.2 * whole, hush);
        }
        // a front of light crossing the water (the waking wave)
        float fr = wave > 0.5 ? exp(-pow((r - wave) / 1.6, 2.0)) : 0.0;
        gl_FragColor = vec4(col * a * edge * power * 1.2 + vec3(1.0, 0.78, 0.5) * fr * 1.6, 1.0);
      }`,
  });

export const buildFinale = ({ scene, glowTex, sleepers, solids = [] }) => {
  const g = new THREE.Group();
  g.name = 'ending';
  g.visible = false;
  scene.add(g);
  const add = (m) => (g.add(m), m);

  /* ── the pillar: a white core from the lotus's heart to the star ── */
  const pillar = buildPillar({ height: APEX_Y - HEART_Y, coreTopFade: 0.1, coreWidth: 0.9, sheathWidth: 5 });
  pillar.group.position.set(LOTUS.x, HEART_Y, LOTUS.z);
  for (const m of [pillar.core, pillar.sheath]) m.renderOrder = 4; // over the silk: it shines through
  add(pillar.group);

  /* ── the curtain of rays that falls from the star round it (refs/ending-film-*.jpg) ── */
  const rays = add(buildRays({ height: APEX_Y - 4, down: true, spread: [0.17, 0.3, 0.95], share: [1, 0.62, 0.3], foot: [0.55, 0.99], far: 0.75 }));
  rays.position.copy(APEX);

  /* ── the star at the top: a point of light that opens into rays ── */
  const starMat = new THREE.ShaderMaterial({
    ...additive,
    side: THREE.DoubleSide,
    uniforms: { power: { value: 0 }, burst: { value: 0 }, time: { value: 0 }, fibres: { value: fibreTexture() } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float power; uniform float burst; uniform float time; uniform sampler2D fibres; varying vec2 vUv;
      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = max(length(p), 1e-4);
        float a = atan(p.y, p.x) / 6.2831853 + 0.5;
        // (how fast the angle changes from one pixel to the next, worked out by hand: at the seam the machine would get it wrong)
        vec2 px = dFdx(p), py = dFdy(p);
        float ax = (p.x * px.y - p.y * px.x) / (r * r * 6.2831853), ay = (p.x * py.y - p.y * py.x) / (r * r * 6.2831853);
        if (r > 1.0 || (burst < 0.001 && r > 0.12)) discard;
        // hundreds of rays, broad and fine, each of its own length, slowly changing places
        vec4 f = textureGrad(fibres, vec2(a * 2.0, time * 0.004), vec2(ax * 2.0, 0.0), vec2(ay * 2.0, 0.0));
        vec4 h = textureGrad(fibres, vec2(a * 5.0 + 0.31, 0.5 - time * 0.006), vec2(ax * 5.0, 0.0), vec2(ay * 5.0, 0.0));
        float broad = pow(f.r, 1.6), fine = f.g * h.g * (0.35 + 0.65 * f.b);
        float reach = (0.03 + 0.34 * broad * h.a + 0.2 * h.r * f.g) * burst;
        float ray = (0.3 + 0.7 * smoothstep(0.125, 0.18, r)) * fine * exp(-r / max(reach, 0.004)) * smoothstep(0.006, 0.05, r) * smoothstep(1.0, 0.55, r);
        float veil = 0.05 * broad * exp(-r / max(0.2 * burst, 0.004));
        float core = exp(-r * r * 9000.0) * 1.6 + exp(-r * 70.0) * 0.5 + exp(-r * 16.0) * 0.07 * burst;
        vec3 col = mix(vec3(1.0, 0.56, 0.3), vec3(1.0, 0.8, 0.6), exp(-r * 9.0)) * ((ray * 3.6 + veil) * smoothstep(0.0, 0.05, burst) + core * (0.35 + 0.65 * burst));
        gl_FragColor = vec4(col * power, 1.0);
      }`,
  });
  const star = add(new THREE.Mesh(new THREE.PlaneGeometry(420, 420), starMat));
  star.position.copy(APEX);
  star.frustumCulled = false;

  /* ── the symbol round the star, turned toward the plain ── */
  const symGroup = add(new THREE.Group());
  symGroup.position.copy(APEX);
  symGroup.lookAt(MARK.x, 1.7, MARK.z);
  const symOut = { pos: [], ord: [], across: [], idx: [] };
  {
    const at = (deg, R = SYMBOL_R) => new THREE.Vector3(Math.cos((deg * Math.PI) / 180) * R, Math.sin((deg * Math.PI) / 180) * R, 0);
    const W = 0.8;
    const seg = (pts, o0, o1) => {
      for (let k = 0; k < pts.length - 1; k++) ribbon(symOut, pts[k], pts[k + 1], W, o0 + ((o1 - o0) * k) / (pts.length - 1), o0 + ((o1 - o0) * (k + 1)) / (pts.length - 1));
    };
    if (FINALE_SYMBOL === 'enneagram') {
      // the nine points: 9 at the top, then clockwise 1..8, every 40°
      const P = (n) => at(90 - n * 40);
      seg([P(9), P(3), P(6), P(9)], 0, 0.3); // the triangle: the Law of Three
      seg([P(1), P(4), P(2), P(8), P(5), P(7), P(1)], 0.3, 0.65); // the Law of Seven
      const circle = [];
      for (let k = 0; k <= 96; k++) circle.push(at(90 - (k / 96) * 360));
      seg(circle, 0.65, 1);
    } else {
      seg([at(90), at(210), at(330), at(90)], 0, 0.5);
      seg([at(270), at(30), at(150), at(270)], 0.5, 1);
    }
  }
  const symMat = lineMaterial(hdr(1.0, 0.7, 0.4, 2.1));
  const symbol = new THREE.Mesh(ribbonGeo(symOut), symMat);
  symbol.frustumCulled = false;
  symGroup.add(symbol);

  /* ── the ribbon: one band of silk that winds up round the pillar, from the lotus to the star (silk.js) ── */
  const silk = buildSilk({ foot: HEART_Y + 5, top: APEX_Y });
  silk.group.position.set(LOTUS.x, 0, LOTUS.z);
  add(silk.group);
  const ribbonAt = (s, out) => silk.at(s, out).add(silk.group.position);
  // its head: the nine lights, now one
  const head = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: hdr(1.0, 0.82, 0.6, 2.6), ...additive, depthTest: true, opacity: 0 })));
  head.scale.setScalar(13);
  // (the lamp is not in the hidden group: a lamp appearing would make every shader on the plain be
  // rebuilt at the moment the ending begins. It waits here, turned down to nothing, which costs nothing.)
  const headLight = new THREE.PointLight(0xffc890, 0, 300, 1.4);
  scene.add(headLight);

  /* ── the fields of rings on the water ── */
  const fields = FIELDS.map(([x, z, R]) => {
    const m = add(new THREE.Mesh(new THREE.CircleGeometry(R, 128), ringsMaterial(R)));
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.03, z);
    m.renderOrder = 2;
    return m;
  });
  // the pillar's path on the water (refs/ending-film-*.jpg): its mirror image is one straight line, as in glass; the
  // small waves round it each catch it for a moment. A strip from the flower's step to the eye.
  const pathMat = new THREE.ShaderMaterial({
    ...additive,
    side: THREE.DoubleSide,
    uniforms: { time: { value: 0 }, power: { value: 0 }, fibres: { value: fibreTexture() } },
    vertexShader: /* glsl */ `varying vec3 vW; varying float vA; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mv = viewMatrix * w; vA = position.x; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform float time; uniform float power; uniform sampler2D fibres; varying vec3 vW; varying float vA;
      void main() {
        float d = max(distance(vW, cameraPosition), 1.0);
        // each wave stands across the way of looking: seen from far they are short bright dashes
        float s = log(d) * 26.0; // (waves of the same size in the picture, near and far)
        vec4 f = texture2D(fibres, vec2(s * 0.19 - time * 0.021, vA * 0.05 + time * 0.03));
        vec4 g = texture2D(fibres, vec2(s * 0.083 + time * 0.013, vA * 0.021 + 0.4 - time * 0.02));
        float off = vA + (g.r - 0.5) * 0.05 * d; // the path wanders
        float wide = (0.008 + 0.016 * g.g) * d + 0.1;
        float body = exp(-off * off / (wide * wide));
        float dash = smoothstep(0.42, 0.75, f.g * 0.75 + f.b * 0.5) * smoothstep(0.25, 0.7, g.a);
        gl_FragColor = vec4(mix(vec3(1.0, 0.45, 0.17), vec3(1.0, 0.72, 0.46), body) * body * dash * power * smoothstep(2.0, 9.0, d), 1.0);
      }`,
  });
  const path = add(new THREE.Mesh(new THREE.PlaneGeometry(12, 1, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, 0.5), pathMat));
  path.frustumCulled = false;
  path.renderOrder = 11; // (over the water)
  path.position.set(LOTUS.x, 0.02, LOTUS.z + 30);
  // the waking wave's front, crossing the whole plain
  const waveMat = ringsMaterial(100);
  const waveMesh = add(new THREE.Mesh(new THREE.RingGeometry(1, 100, 160, 1), waveMat));
  waveMesh.rotation.x = -Math.PI / 2;
  waveMesh.position.set(MARK.x, 0.035, MARK.z);
  waveMesh.renderOrder = 2;

  /* ── the air: haze low behind the avenue, and between its spires, lit by the pillar and by nothing else ── */
  const hazeU = { time: { value: 0 }, power: { value: 0 }, lattice: { value: latticeTexture() } };
  // clear: how much of it is kept off the flower (the second veil cuts through its petals, and would lie on them as a
  // pale sheet with a hard edge, like a tree's trunk between the doors); tall: where it ends; lane: how far it leaves the way to the flower open
  const hazeMat = (tall, lane, clear = 0) => new THREE.ShaderMaterial({
    ...additive,
    side: THREE.DoubleSide,
    uniforms: { ...hazeU, tall: { value: tall }, lane: { value: lane }, clear: { value: clear } },
    vertexShader: /* glsl */ `varying vec3 vP; varying float vNear; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vec4 mv = viewMatrix * w; vNear = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform float time; uniform float power; uniform sampler2D lattice; uniform float tall; uniform float lane; uniform float clear; varying vec3 vP; varying float vNear;
      float vn(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); return texture2D(lattice, (i + f + 0.5) / 256.0).r; }
      void main() {
        // mist in slow banks: each layer bent by the one before, so nothing repeats and nothing has an edge
        vec2 p = vec2(vP.x * 0.022 + vP.z * 0.11, vP.y * 0.034);
        vec2 q = p + 1.3 * vec2(vn(p * 1.2 + vec2(time * 0.012, 7.0)), vn(p * 1.1 - 3.0));
        float n = vn(q * 1.4 - vec2(time * 0.02, 0.0)) * 0.55 + vn(q * 3.1 + 4.0) * 0.29 + vn(q * 7.3 + vec2(0.0, -time * 0.05)) * 0.16;
        float up = max(vP.y, 0.0);
        float bank = exp(-up / (7.0 + 34.0 * n * n)) * (0.35 + 1.1 * n) * smoothstep(tall, tall * 0.45, up) * mix(1.0, smoothstep(4.0, 34.0, abs(vP.x)), lane);
        bank *= 1.0 - clear * smoothstep(1.25, 0.72, length(vec2(vP.x / 34.0, (vP.y - 6.0) / 27.0)));
        // near the pillar it is bright and pale; to the sides it falls away into the green-black of the night
        float d = abs(vP.x) / 62.0;
        float near = exp(-d * d * 1.6), side = 1.0 / (1.0 + d * d * 1.3);
        vec3 col = mix(vec3(0.34, 0.14, 0.055) * 0.5, vec3(1.0, 0.56, 0.32), near) * (0.1 * side + 0.9 * near);
        // (it is air: it goes as you come into it)
        gl_FragColor = vec4(col * bank * power * smoothstep(14.0, 60.0, vNear), 1.0);
      }`,
  });
  // (a wall that curves behind the avenue, open toward the plain; and two veils across the avenue itself)
  const haze = add(new THREE.Mesh(new THREE.CylinderGeometry(150, 150, 62, 64, 1, true, Math.PI - 1.55, 3.1), hazeMat(62, 0)));
  haze.position.set(0, 31, -150);
  const veils = [[-128, 150, 36, 0.92, 0], [-166, 190, 50, 0.4, 0.93]].map(([z, w, h, l, c]) => {
    const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), hazeMat(h, l, c)));
    m.position.set(0, h / 2, z);
    return m;
  });
  for (const m of [haze, ...veils]) (m.frustumCulled = false), (m.renderOrder = -1);

  /* ── folds of light across the last steps (silk.js): seen only by one who walks in ── */
  const folds = add(buildFolds([-114, -122, -129, -136]));

  /* ── the nine lights: six diamonds and three seeds, leaving the lantern ── */
  const LIGHT_COLORS = [...Array(6)].map(() => new THREE.Color(1.8, 1.9, 2.2)).concat([new THREE.Color(0.5, 2.2, 1.4), new THREE.Color(0.6, 1.0, 2.4), new THREE.Color(2.4, 0.6, 0.45)]);
  const lights = LIGHT_COLORS.map((c) => {
    const s = add(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c, ...additive, depthTest: true, opacity: 0 })));
    s.userData = { from: new THREE.Vector3() };
    return s;
  });
  const HEART = new THREE.Vector3(LOTUS.x, HEART_Y + 4, LOTUS.z);

  /* ── the seeds: each falls from the lantern to the water as its field wakes ── */
  const drops = SEEDS.map((c) => add(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: c.clone().multiplyScalar(2.4), ...additive, depthTest: true, opacity: 0 }))));

  /* ── the crowd's places before the avenue: half circles, with a clear lane down the middle ── */
  const slots = [];
  {
    // half circles open toward the flower, each a little looser than the one before; nobody stands inside a stone
    let s = 4241;
    const dice = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let R = 13, row = 0; slots.length < sleepers.count + 12; R += 2.7, row++) {
      const n = Math.floor((Math.PI * R * 0.92) / (1.75 + row * 0.1));
      for (let k = 0; k <= n; k++) {
        const a = (0.04 + (0.92 * (k + 0.5 * (row % 2))) / n) * Math.PI, r = R + (dice() - 0.5) * 1.1;
        const x = Math.cos(a) * r + (dice() - 0.5) * 0.7, z = GATE_Z - 4 + Math.sin(a) * r;
        if (Math.abs(x) < 3.4 || solids.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 0.9)) continue;
        slots.push([x, z]);
      }
    }
  }

  const F = {
    phase: 0,
    startAt: 0,
    hold: 0,
    offerAt: 0,
    p4At: 0,
    cutsDone: false,
    sent: false,
    envStart: false,
    envMid: false,
    envEnd: false,
    rang: [false, false, false],
    lightsLaunched: 0,
    woke: [-1, -1, -1], // when each field was stepped on
    echo: [-1, -1, -1], // and when it was stepped into again, with the light given back
    acts: [0, 0, 0], // body (still), heart (remembering), mind (the light): how far each is done, 0..1
    did: [false, false, false],
    whole: 0, // all three at once
    remAt: -99, // when the player last remembered themselves
    own: false, // the player has taken the view into their own hands
    white: 0,
    steps: 0,
    stay: false,
    waveR: 0,
    lightPos: HEART.clone(),
    locked: false,
    tiltUp: 0,
    turn: false,
    night: 0,
    glow: 0,
  };
  const cutDone = new Uint8Array(sleepers.count);
  const tmp = new THREE.Vector3();

  const api = {
    get phase() {
      return F.phase;
    },
    get locked() {
      return F.locked;
    },
    /** The spiral and the star: nothing to do but look (no words, none of the place's music). */
    get watching() {
      return F.phase === 3 || (F.phase === 4 && !F.stay);
    },
    /** The offering's three acts, 0..1 each: [still, remembering, light]. */
    acts: F.acts,
    get whole() {
      return F.whole;
    },
    /** How white the walk into the light has made the picture, 0..1. */
    get white() {
      return F.white;
    },
    /** The rings of the plain that burn now, for the ear: how far the climb has come, 0..1. */
    get rise() {
      return F.rise || 0;
    },
    /** How long the lantern has been held up in the offering, 0..1. */
    get held() {
      return Math.min(1, F.hold / HOLD);
    },
    /** (Light shafts were the diamond's; the ending has none now.) */
    get shafts() {
      return 0;
    },
    /** How brightly the ending's light falls on the plain, 0..1. */
    get glow() {
      return F.glow;
    },
    /**
     * Where the view would like to look (its pitch), or null. It follows the light up and comes down again when the way
     * is open, until the player looks round for themselves: then it lets go for good (release()).
     */
    tilt(eye, fov) {
      if (F.own || !F.tiltUp) return null;
      if (F.tiltUp < 0) return 0.13;
      const up = Math.atan2(F.lightPos.y - eye.y, Math.hypot(F.lightPos.x - eye.x, F.lightPos.z - eye.z));
      return Math.min(0.7, Math.max(0.08, up - 0.33 * (fov * Math.PI) / 180));
    },
    release() {
      F.own = true;
    },
    /** Whether the view is being turned toward the lotus (briefly, as the lights leave). */
    get turn() {
      return F.turn && !F.own;
    },
    /** Back from the last card, among the woken, for as long as one likes. */
    stay() {
      F.phase = 5;
      F.stay = true;
      sleepers.crowd.meet = true;
      F.white = 0;
      F.own = true;
    },
    /** Where the light is that the crowd looks at: the ribbon's head, then the star. */
    diamondPos: F.lightPos,
    gate: { z: GATE_Z, half: GATE_HALF },
    mark: MARK,
    pillar,
    start(t) {
      F.phase = 1;
      F.startAt = t;
      F.night = 1;
      g.visible = true;
    },
    /** Testing: jump to a phase (2..5) with everything before it done. */
    skipTo(phase, t) {
      if (F.phase === 0) this.start(t);
      if (phase >= 3) {
        F.phase = 3;
        F.offerAt = t - (phase > 3 ? T3.end : 0);
        F.lightsLaunched = 9;
      }
      if (phase >= 4) {
        F.phase = 4;
        F.p4At = t - (phase > 4 ? T4.free : 0);
      }
      if (phase >= 2) F.woke = F.woke.map((w) => (w < 0 ? t - 30 : w));
      if (phase >= 5) (F.phase = 5), (sleepers.crowd.meet = true);
      if (phase === 2) F.phase = 2;
    },
    goal() {
      switch (F.phase) {
        case 1:
          return 'You carry three seeds of light. Bring them back to where the sleepers walk.';
        case 2: {
          const [still, rem, light] = F.acts.map((a) => a > 0.5);
          if (still && rem && light) return 'All three at once…';
          if (light) return !still ? 'Stand still.' : 'Now remember yourself as well: hold Space.';
          if (rem) return 'Now raise your light as well: hold the mouse button.';
          return 'Give it all back: be still, remember yourself, and raise your light.';
        }
        case 5:
          return F.stay ? 'Stay as long as you like. The light is still there.' : 'Walk into the light.';
        case 6:
          return F.stay ? null : 'Walk into the light.';
        default:
          return null;
      }
    },
    target() {
      if (F.phase === 1 || F.phase === 2) return MARK;
      if (F.phase === 5 || F.phase === 6) return tmp.set(0, 0, END_Z);
      return null;
    },
    /**
     * ctx: { pos (player), raise (0..1), still, breathing (0..1), lanternPos (world), companion, camPos, camQuat }.
     * Returns events: 'field' {k, n, x, z}, 'arrived', 'act' {k}, 'whole', 'light' {i}, 'fused', 'rays', 'cuts' {n}, 'hush',
     * 'turn', 'corner' {k}, 'env', 'free', 'echo' {k}, 'step' {k}, 'through'.
     */
    update(t, dt, ctx) {
      const ev = [];
      if (!F.phase) return ev;
      const P = ctx.pos;
      for (const m of [starMat, symMat, waveMat]) m.uniforms.time.value = t;
      for (const f of fields) f.material.uniforms.time.value = t;
      if (!F.envStart && t - F.startAt > 0.25) {
        F.envStart = true;
        ev.push({ type: 'env' }); // the night has changed: what the lantern's metal mirrors must change with it
      }

      // each field wakes under the first step on it
      if (F.phase <= 2)
        FIELDS.forEach(([x, z, R], k) => {
          if (F.woke[k] >= 0 || Math.hypot(P.x - x, P.z - z) > R - 0.6) return;
          F.woke[k] = t;
          // (its own plane lies on its back: what is north in the world is up on it)
          fields[k].material.uniforms.from.value.set(P.x - x, z - P.z);
          drops[k].userData.from = ctx.lanternPos.clone();
          drops[k].userData.to = new THREE.Vector3(P.x * 0.6 + ctx.lanternPos.x * 0.4, 0.05, P.z * 0.6 + ctx.lanternPos.z * 0.4);
          ev.push({ type: 'field', k, n: F.woke.filter((w) => w >= 0).length, x: P.x, z: P.z });
        });
      // (standing in one as the way opens, it answers at once)
      if (F.phase === 5)
        FIELDS.forEach(([x, z, R], k) => {
          const d = Math.hypot(P.x - x, P.z - z);
          if (F.echo[k] < 0 ? d > R - 0.6 : t - F.echo[k] < 20 || d < R || d > R + 0.6) return;
          F.echo[k] = t;
          fields[k].material.uniforms.echo.value.set(P.x - x, z - P.z, 0);
          ev.push({ type: 'echo', k });
        });
      drops.forEach((s, k) => {
        const a = F.woke[k] < 0 ? -1 : (t - F.woke[k]) / 0.75;
        s.visible = a >= 0 && a < 1.6 && !!s.userData.from;
        if (!s.visible) return;
        const q = Math.min(1, a);
        s.position.lerpVectors(s.userData.from, s.userData.to, q);
        s.position.y = s.userData.from.y * (1 - q * q) + 0.05;
        s.scale.setScalar(a < 1 ? 0.16 + 0.1 * q : 0.26 + (a - 1) * 5);
        s.material.opacity = a < 1 ? 1 : Math.max(0, 1 - (a - 1) / 0.6);
      });
      // the sleepers near by feel what is carried past them
      sleepers.crowd.stir = 1;

      // 1 → 2: arrive at the rings
      const dMark = Math.hypot(P.x - MARK.x, P.z - MARK.z);
      if (F.phase === 1 && dMark < 10) {
        F.phase = 2;
        ev.push({ type: 'arrived' });
      }
      // 2: the offering. Being still, remembering yourself, raising the light: each is seen in its own rings
      if (F.phase === 2) {
        const here = dMark < 12;
        if (here && ctx.breathing > 0.5) F.remAt = t;
        const now = [here && ctx.still, here && t - F.remAt < GRACE, here && ctx.raise > 0.6];
        now.forEach((on, k) => {
          F.acts[k] = Math.max(0, Math.min(1, F.acts[k] + (on ? dt / 0.45 : -dt / 0.8)));
          if (on && !F.did[k] && F.acts[k] > 0.3) {
            F.did[k] = true;
            ev.push({ type: 'act', k });
          } else if (F.acts[k] === 0) F.did[k] = false;
        });
        const all = now[0] && now[1] && now[2];
        if (all && F.whole === 0) ev.push({ type: 'whole' });
        F.whole = Math.max(0, Math.min(1, F.whole + (all ? dt / 0.7 : -dt / 0.7)));
        F.hold = now[2] ? F.hold + dt * PACE[1 + now[0] + now[1]] : Math.max(0, F.hold - dt * 0.5);
        if (F.hold >= HOLD) {
          F.phase = 3;
          F.offerAt = t;
          for (const L of lights) L.userData.from.copy(ctx.lanternPos);
        }
      }

      // 3: the lights cross the water and rise
      const s3 = F.phase >= 3 ? t - F.offerAt : -1;
      if (F.phase >= 3) F.whole = Math.min(1, F.whole + dt / 0.6);
      if (F.phase >= 3) F.acts.forEach((a, k) => (F.acts[k] = Math.min(1, a + dt / 0.5))); // (however it was given, it is taken whole)
      let rise = 0;
      if (F.phase >= 3) {
        // the nine lights leave the lantern one by one, skim the water down the pillar's reflection, and gather at the flower
        lights.forEach((L, i) => {
          const t0 = T3.fly + i * 0.25;
          const k = (s3 - t0) / 3.2;
          if (s3 >= t0 && F.lightsLaunched <= i) {
            F.lightsLaunched = i + 1;
            ev.push({ type: 'light', i });
          }
          if (k < 0) {
            L.material.opacity = 0;
            return;
          }
          const e = ease(Math.min(1, k));
          L.position.lerpVectors(L.userData.from, HEART, e);
          // low over the water on the way, weaving a little; then circling the heart, closing to one point
          L.position.y = L.userData.from.y * (1 - e) + HEART.y * e * e * e + Math.sin(e * Math.PI) * 0.6;
          const close = 1 - span(s3, T3.gather, T3.rise);
          const ang = e * Math.PI * 3 + (i / 9) * Math.PI * 2 + Math.max(0, s3 - T3.gather) * 2.5;
          const rad = (Math.sin(Math.PI * Math.min(1, e)) * 2.2 + (k >= 1 ? 5 : 0) * e) * close;
          L.position.x += Math.cos(ang) * rad;
          L.position.z += Math.sin(ang) * rad * 0.5;
          L.material.opacity = s3 < T3.rise + 0.3 ? 1 : Math.max(0, 1 - (s3 - T3.rise - 0.3) * 2);
          // (small beside the lantern, greater as it goes, so that far off it is still a light and near by never a white wall)
          L.scale.setScalar(0.14 + 5.2 * Math.min(1, L.position.distanceTo(ctx.camPos) / 170));
        });
        rise = span(s3, T3.rise, T3.top);
        if (rise > 0 && !F.fused) {
          F.fused = true;
          ev.push({ type: 'fused' });
        }
        if (s3 >= T3.rays && !F.raysOn) {
          F.raysOn = true;
          ev.push({ type: 'rays' });
        }
        // the waking wave: as it passes each sleeper, their thread is cut and they wake
        F.waveR = Math.max(0, (s3 - T3.wave) * WAVE_V);
        if (F.waveR > 0 && !F.cutsDone) {
          let n = 0, all = true;
          for (let i = 0; i < sleepers.count; i++) {
            if (cutDone[i]) continue;
            const st = sleepers.state[i];
            if (Math.hypot(st.x - MARK.x, st.z - MARK.z) <= F.waveR) {
              cutDone[i] = 1;
              // (each in their own time, not as one)
              sleepers.cut(i, t + 0.5 * sleepers.state[i].seed);
              if (i > 0) sleepers.wakeAt(i, t + 0.3 + 2.2 * sleepers.state[i].seed);
              n++;
            } else all = false;
          }
          if (n) ev.push({ type: 'cuts', n });
          if (all) F.cutsDone = true;
        }
        if (s3 >= T3.top && !F.hushed) {
          F.hushed = true;
          ev.push({ type: 'hush' }); // the light has arrived: a breath, with nothing in it
        }
        sleepers.crowd.faceTo = F.lightPos;
        sleepers.crowd.lookUp = F.phase === 3 ? span(s3, T3.wave, T3.wave + 4) : F.phase === 4 ? 0.6 : 0.3;
        if (F.phase === 3 && s3 >= T3.end) {
          F.phase = 4;
          F.p4At = t;
          ev.push({ type: 'turn' });
          if (!F.envMid) {
            F.envMid = true;
            ev.push({ type: 'env' });
          }
        }
      }

      // 4: the star and the symbol
      const s4 = F.phase >= 4 ? t - F.p4At : -1;
      const burst = F.phase >= 4 ? span(s4, T4.burst0, T4.burst1) : 0;
      const symOn = F.phase >= 4 ? span(s4, T4.symbol0, T4.symbol1) : 0;
      if (F.phase >= 4) {
        // a bell as each part of the figure closes: the triangle, the six-pointed figure, the circle
        [0.3, 0.65, 0.999].forEach((m, k) => {
          if (symOn >= m && !F.rang[k]) {
            F.rang[k] = true;
            ev.push({ type: 'corner', k });
          }
        });
        if (s4 >= T4.send && !F.sent) {
          F.sent = true;
          // every awake sleeper to a place before the avenue, the nearest to it taking the front rows
          const order = [];
          for (let i = 1; i < sleepers.count; i++) order.push([Math.hypot(sleepers.state[i].x, sleepers.state[i].z - GATE_Z), i]);
          order.sort((a, b) => a[0] - b[0]);
          order.forEach(([, i], k) => {
            const [x, z] = slots[k % slots.length];
            sleepers.sendTo(i, x, z);
          });
          sleepers.crowd.pace = 2.0; // unhurried, but they have far to come
          if (ctx.companion) ctx.companion.goal = new THREE.Vector3(2, 0, GATE_Z + 12);
        }
        if (F.phase === 4 && s4 >= T4.free) {
          F.phase = 5;
          sleepers.crowd.meet = true; // (from here on those you pass look round at you)
          ev.push({ type: 'free' });
          if (!F.envEnd) {
            F.envEnd = true;
            ev.push({ type: 'env' });
          }
        }
      }
      F.locked = F.phase === 3 && s3 < MOVE_AT;
      F.rise = rise;
      // the view: turned to the lotus as the lights leave, then lifted to follow the ribbon to the star, then let down again
      F.turn = F.phase === 3 && s3 < 3.5;
      F.tiltUp = (F.phase === 3 && s3 > T3.rise + 0.6) || (F.phase === 4 && s4 < T4.look) ? 1 : F.phase >= 4 && s4 < T4.look + 6 ? -1 : 0;

      // the rings on the water: the first burns from the start; the others catch as the lights pass over
      const charge = F.phase === 2 ? Math.min(1, F.hold / HOLD) : F.phase >= 3 ? 1 - span(s3, 2, 8) * 0.7 : 0;
      const asked = F.phase === 2 ? 1 : F.phase === 3 ? 1 - span(s3, 0, 2.5) : 0;
      fields.forEach((f, k) => {
        // (the second burns low from the start, as in the film; both catch fully when the lights pass over them)
        const caught = F.phase >= 3 ? span(s3, k === 1 ? T3.field1 : T3.field2, (k === 1 ? T3.field1 : T3.field2) + 1.2) : 0;
        const U = f.material.uniforms;
        if (caught > 0 && F.woke[k] < 0) F.woke[k] = t; // (never stepped on: the lights wake it as they pass)
        U.open.value = F.woke[k] < 0 ? -9 : Math.max(0, t - F.woke[k] - 0.7) * 7.5 - 0.6;
        U.seed.value.copy(SEEDS[k]).lerp(EMBER, F.woke[k] < 0 ? 0 : 0.88 * span(t - F.woke[k], 5, 14)); // (in time it burns like any fire)
        if (F.echo[k] >= 0) U.echo.value.z = Math.min(41, (t - F.echo[k]) * 8);
        U.power.value = (0.85 + 0.15 * Math.sin(t * 1.3 + k)) * (1 + (k === 0 ? charge * 0.3 : 0)) * (1 + 0.35 * caught * (1 - span(s3, 4, 9)));
        U.charge.value = k === 0 ? charge : 0;
        if (k === 0) U.acts.value.set(F.acts[0], F.acts[1], F.acts[2], F.phase === 2 ? (F.askIn = Math.min(1, (F.askIn || 0) + dt / 1.5)) : asked), (U.whole.value = F.whole);
      });
      waveMat.uniforms.power.value = 0;
      waveMat.uniforms.wave.value = F.waveR > 0.5 && F.waveR < 100 ? F.waveR : 0;
      waveMesh.visible = waveMat.uniforms.wave.value > 0;

      // the pillar, its cone of rays and its star
      const flare = burst * (1 - span(s4, T4.burst1, T4.burst1 + 6) * 0.35);
      pillar.power = (0.95 + 0.05 * Math.sin(t * 5.46) + 0.2 * flare) * (1 + 1.6 * F.white);
      pillar.update(t, ctx.camPos);
      {
        const U = rays.material.uniforms, yaw = Math.atan2(ctx.camPos.x - APEX.x, ctx.camPos.z - APEX.z);
        rays.rotation.y = yaw;
        U.side.value = yaw * 0.16;
        U.time.value = t;
        U.power.value = (0.8 + 0.25 * rise + 0.3 * flare) * (1 + 1.2 * F.white);
        U.share.value.z = 0.25 + 0.75 * burst; // the widest open with the star
      }
      {
        // (it always runs from the flower to whoever is looking)
        const dx = ctx.camPos.x - LOTUS.x, dz = ctx.camPos.z - LOTUS.z, far = Math.hypot(dx, dz);
        path.visible = far > 36 && dz > 20;
        path.position.set(LOTUS.x + (dx / far) * 30, 0.02, LOTUS.z + (dz / far) * 30);
        path.rotation.y = Math.atan2(dx, dz);
        path.scale.z = Math.max(1, far - 31);
        pathMat.uniforms.time.value = t;
        pathMat.uniforms.power.value = 1.5 + 0.8 * flare;
      }
      star.quaternion.copy(ctx.camQuat || star.quaternion);
      starMat.uniforms.power.value = 1;
      starMat.uniforms.burst.value = burst;
      hazeU.time.value = t;
      hazeU.power.value = 0.62 * (1 + 0.35 * flare) * (1 + 3 * F.white);

      folds.visible = F.white > 0.01;
      folds.material.uniforms.time.value = t;
      folds.material.uniforms.power.value = 1.5 * span(F.white, 0.1, 0.6);

      // the ribbon and its head
      silk.update(t, rise, 1, flare);
      if (rise > 0 && rise < 1) ribbonAt(rise, F.lightPos);
      else if (rise >= 1) F.lightPos.copy(APEX);
      else F.lightPos.copy(HEART);
      head.position.copy(F.lightPos);
      head.material.opacity = rise > 0 && rise < 1 ? 0.9 : rise >= 1 ? Math.max(0, 0.9 - s4 * 0.5) : span(s3, T3.gather, T3.rise) * 0.8;
      headLight.position.copy(F.lightPos);
      headLight.intensity = rise > 0 && rise < 1 ? 500 : 0;

      // the symbol
      symMat.uniforms.draw.value = symOn;

      // how much of all this falls on the plain (the crowd's faces, the far crowd's pictures)
      F.glow = Math.min(1, 0.1 * F.night + 0.4 * rise + 0.35 * flare);

      // 5 → 6 → 7: into the avenue, and into the light: it is the player's own steps that whiten the picture
      if (F.phase === 6) {
        const k = Math.max(0, Math.min(1, (GATE_Z - P.z) / (GATE_Z - END_Z)));
        F.white += (THROUGH * k - F.white) * (1 - Math.exp(-dt * 4));
        const n = Math.floor((GATE_Z - P.z) / 3);
        if (n > F.steps) (F.steps = n), ev.push({ type: 'step', k });
        if (P.z < END_Z) {
          F.phase = 7;
          ev.push({ type: 'through' });
        } else if (P.z > GATE_Z + 1.5) (F.phase = 5), (F.steps = 0);
      }
      if (F.phase === 7) F.white = Math.min(1, F.white + (dt * (1 - THROUGH)) / 1.8);
      if (F.phase === 5) {
        F.white = Math.max(0, F.white - dt * 0.6);
        const c = ctx.companion;
        if (c && !F.stay && Math.hypot(P.x - c.pos.x, P.z - c.pos.z) < 7) c.goal = new THREE.Vector3(1.5, 0, GATE_Z - 20);
        if (P.z < GATE_Z && Math.abs(P.x) < GATE_HALF * 0.8) {
          F.phase = 6;
          F.steps = 0;
        }
      }
      return ev;
    },
    /** (The ending used to turn the sky to dawn. It stays night now: see `night`.) */
    get dawn() {
      return 0;
    },
    /** The ending's night, 0..1: what this scene asks of the sky, the air and the other places' lights. */
    get night() {
      return F.night;
    },
  };
  return api;
};
