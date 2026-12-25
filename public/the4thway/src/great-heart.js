import * as THREE from 'three';
import { rng, drawScale } from './textures.js';

/*
 * The heart of the great flower, at the head of its stair: a seed-head as wide as a room, its face turned a little
 * to whoever comes up, every seed a coal; round it a crown of golden stamens; over it warm air, and pollen that
 * climbs. Each beat starts in the middle seed and runs outward through the rest, up the stamens and on into the
 * petals. (The lake's flower keeps the ember of buildHeart in monuments.js.)
 * All of it gives its own light: nothing here takes a lamp.
 */

const TAU = Math.PI * 2;
const TILT = 0.95; // how far its face is turned to the stair
const RIM = 2.75; // half the width of the face
/** The seeds, ring by ring from the middle: [how many, how far out, how big]. */
const RINGS = [[1, 0, 0.3], [6, 0.78, 0.27], [12, 1.5, 0.25], [17, 2.2, 0.22]];
// (but nothing grows on a compass: the whole face is pushed about a little, here and in its shader alike)
const PUSH = [0.075, 1.9, 0.6, 0.05, 3.3, 2.1, 0.08, 1.6, 2.4, 0.045, 2.9, 4.4];
const pushed = (x, z) => { const [a, b, c, d, e, f, g, h, i, j, k, l] = PUSH; return [x + a * Math.sin(z * b + c) + d * Math.sin(x * e + f), z + g * Math.sin(x * h + i) + j * Math.sin(z * k + l)]; };

// one beat, as it is felt `far` metres out
const BEAT = /* glsl */ `
  // the colour of a thing so hot: a deep red, then amber, then nearly white
  vec3 ember(float h) { return h * mix(vec3(1.0, 0.13, 0.015), mix(vec3(1.0, 0.36, 0.07), vec3(1.0, 0.7, 0.38), smoothstep(0.7, 2.2, h)), smoothstep(0.02, 0.6, h)); }
  float hN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); vec4 k = fract(sin(vec4(dot(i, vec2(127.1, 311.7)), dot(i + vec2(1, 0), vec2(127.1, 311.7)), dot(i + vec2(0, 1), vec2(127.1, 311.7)), dot(i + vec2(1, 1), vec2(127.1, 311.7)))) * 43758.5453); return mix(mix(k.x, k.y, f.x), mix(k.z, k.w, f.x), f.y); }
  uniform float time, age, power, beat;
  float beatAt(float far) { float a = age - far * 0.075; a += a < 0.0 ? 1.15 : 0.0; return beat * (exp(-a * 5.0) * smoothstep(0.0, 0.1, a) * 1.5 + 0.5 * exp(-abs(a - 0.31) * 18.0)); }`;

export const buildGreatHeart = (glowTex) => {
  const g = new THREE.Group(), r = rng(3319);
  g.name = 'heart';
  const uniforms = { time: { value: 0 }, age: { value: 0 }, power: { value: 1 }, beat: { value: 1 }, near: { value: 0 }, drawScale };

  /* ── the seed-head: a cup on a ribbed neck, its face a low dome set with seeds ── */
  const head = new THREE.Group();
  head.rotation.x = TILT;
  g.add(head);
  const shape = [];
  {
    // [out, up, how much it is ribbed, how near the light within]
    const line = [[1.75, -5.6, 0, 0], [1.3, -5.0, 0.5, 0.02], [0.98, -4.3, 1, 0.05], [0.86, -3.4, 1, 0.1], [0.98, -2.6, 1, 0.18], [1.36, -1.85, 1, 0.3], [1.92, -1.2, 1, 0.45], [2.42, -0.66, 1, 0.62], [2.72, -0.26, 0.8, 0.8], [2.86, 0.0, 0.3, 0.95], [RIM + 0.02, 0.15, 0, 1], [2.5, 0.1, 0, 1], [1.9, 0.16, 0, 1], [1.2, 0.24, 0, 1], [0.6, 0.29, 0, 1], [0, 0.3, 0, 1]];
    const N = 88, pos = [], nor = [], at = [], idx = [];
    const pt = (i, a) => {
      const [x, y, rib] = line[i], q = x * (1 + 0.05 * rib * Math.cos(a * 22) + 0.018 * Math.sin(a * 3 + 1) + 0.014 * Math.sin(a * 5 + 2.6)), up = Math.max(0, Math.min(1, (y + 5.4) / 4.2));
      // (the neck stands upright on the floor; only the head is turned)
      return [Math.sin(a) * q, y, Math.cos(a) * q, up];
    };
    for (let i = 0; i < line.length; i++)
      for (let j = 0; j <= N; j++) {
        const a = (j / N) * TAU, p = pt(i, a), lo = pt(Math.max(0, i - 1), a), hi = pt(Math.min(line.length - 1, i + 1), a), s0 = pt(i, a - 0.03), s1 = pt(i, a + 0.03);
        const u = [s1[0] - s0[0], s1[1] - s0[1], s1[2] - s0[2]], v = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(...n);
        n = l > 1e-6 ? n.map((x) => x / l) : [0, 1, 0];
        const c = Math.cos(-TILT * (1 - p[3])), s = Math.sin(-TILT * (1 - p[3])), turn = ([x, y, z]) => [x, y * c - z * s, y * s + z * c];
        pos.push(...turn(p));
        nor.push(...turn(n));
        at.push(line[i][3], Math.hypot(p[0], p[2]), i > 9 ? 1 : 0, a);
        if (i && j) {
          const k = i * (N + 1) + j;
          idx.push(k - N - 2, k - N - 1, k - 1, k - 1, k - N - 1, k);
        }
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('at', new THREE.Float32BufferAttribute(at, 4));
    geo.setIndex(idx);
    shape.push(geo);
  }
  const pod = new THREE.Mesh(shape[0], new THREE.ShaderMaterial({
    uniforms,
    fog: false,
    vertexShader: /* glsl */ `attribute vec4 at; varying vec4 vAt; varying vec3 vN; varying vec3 vV; varying vec2 vF;
      void main() { vAt = at; vF = position.xz; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `varying vec4 vAt; varying vec3 vN; varying vec3 vV; varying vec2 vF; ${BEAT}
      float seedNear(vec2 p, float n, float R, float s) { if (R < 0.01) return length(p) / s; float a = atan(p.x, p.y), k = ${TAU.toFixed(5)} / n; a -= floor(a / k + 0.5) * k; return length(vec2(sin(a), cos(a)) * length(p) - vec2(0.0, R)) / s; }
      void main() {
        vec3 N = normalize(vN), V = normalize(vV);
        float f = clamp(dot(N, V), 0.0, 1.0), face = vAt.z;
        float hot = power + beatAt(vAt.y);
        // the cup: thin toward the rim, so the light within shows through it, between its ribs most
        float rib = 0.5 - 0.5 * cos(vAt.w * 22.0), grain = 0.7 + 0.6 * hN(vec2(vAt.w * 30.0, vAt.y * 5.0));
        float cup = (0.1 + 0.62 * vAt.x * vAt.x) * (0.4 + 0.8 * rib) * grain * (0.35 + 0.65 * f) + 0.3 * vAt.x * pow(1.0 - f, 3.0);
        // the face: old gold, wrinkled round every seed, bright where a seed shines on it and dark in the crease it is set in
        vec2 F = vF - vec2(${PUSH[0]} * sin(vF.y * ${PUSH[1]} + ${PUSH[2]}) + ${PUSH[3]} * sin(vF.x * ${PUSH[4]} + ${PUSH[5]}), ${PUSH[6]} * sin(vF.x * ${PUSH[7]} + ${PUSH[8]}) + ${PUSH[9]} * sin(vF.y * ${PUSH[10]} + ${PUSH[11]}));
        ${RINGS.map(([n, R, s], i) => `float s${i} = seedNear(F, ${n.toFixed(1)}, ${R.toFixed(3)}, ${s.toFixed(3)});`).join('\n        ')}
        float d = min(min(s0, s1), min(s2, s3)), skin = hN(vF * 5.0) * 0.6 + hN(vF * 17.0 + 3.0) * 0.4;
        float top = (0.05 + 0.72 * exp(-max(d - 1.35, 0.0) * 1.9)) * mix(0.3, 1.0, smoothstep(1.3, 1.65, d)) * (0.45 + 0.55 * f) * (0.5 + 0.9 * exp(-vAt.y * 0.6)) * (0.45 + 1.0 * skin) * (0.92 + 0.08 * cos(d * 21.0 + skin * 6.0));
        gl_FragColor = vec4(ember(mix(cup, top, face) * hot), 1.0);
      }`,
  }));
  head.add(pod);

  /* ── the seeds, each a coal in a raised collar ── */
  {
    const line = [[1.62, -0.1], [1.42, 0.08], [1.24, 0.3], [1.1, 0.36], [1.0, 0.22], [0.96, 0.02], [0.93, 0.14], [0.82, 0.46], [0.6, 0.74], [0.34, 0.92], [0.13, 0.97], [0.07, 1.08], [0, 1.1]].map(([x, y]) => new THREE.Vector2(x, y));
    const geo = new THREE.LatheGeometry(line, 14), n = RINGS.reduce((a, [k]) => a + k, 0);
    const seeds = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({
      uniforms,
      fog: false,
      vertexShader: /* glsl */ `attribute vec2 own; varying vec2 vOwn; varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main() { vOwn = own; vP = position; vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0); vN = normalMatrix * mat3(instanceMatrix) * normal; vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `varying vec2 vOwn; varying vec3 vN; varying vec3 vV; varying vec3 vP; ${BEAT}
        void main() {
          float f = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), rad = length(vP.xz), coal = 1.0 - smoothstep(0.95, 0.99, rad);
          float b = beatAt(vOwn.x), slow = 0.5 + 0.5 * sin(time * (0.5 + 0.5 * vOwn.y) + vOwn.y * 40.0);
          // hot in its middle, sinking to red at its edge: a round thing; no two burn alike
          float heat = clamp(f * f * (0.84 + 0.1 * slow + 0.24 * (vOwn.y - 0.5) - 0.13 * vOwn.x) + 0.2 * b, 0.0, 1.0);
          heat *= 1.0 - 0.45 * smoothstep(0.2, 0.05, rad); // (the dark point it once flowered from)
          // the skin puckered up round it is thin, and holds the light that gets out beside the seed
          float grain = 0.75 + 0.5 * hN(vec2(atan(vP.x, vP.z) * 5.0 + vOwn.y * 30.0, rad * 9.0));
          float lip = (0.16 + 0.5 * f) * mix(1.25, 0.42, smoothstep(1.0, 1.5, rad)) * grain;
          gl_FragColor = vec4(ember(mix(lip * 0.85, 0.16 + 2.7 * heat * heat, coal) * (power + b)), 1.0);
        }`,
    }), n);
    const own = new Float32Array(n * 2), M = new THREE.Matrix4();
    let i = 0;
    for (const [k, R, s] of RINGS)
      for (let j = 0; j < k; j++) {
        const a = (j / k) * TAU, z = s * (0.86 + 0.2 * r()), [x, y] = pushed(Math.sin(a) * R, Math.cos(a) * R);
        M.makeRotationFromEuler(new THREE.Euler((r() - 0.5) * 0.3, r() * TAU, (r() - 0.5) * 0.3)).scale(new THREE.Vector3(z * (0.94 + 0.12 * r()), z * (0.85 + 0.4 * r()), z)).setPosition(x, 0.29 - 0.022 * R * R, y);
        seeds.setMatrixAt(i, M);
        own.set([R, r()], i++ * 2);
      }
    geo.setAttribute('own', new THREE.InstancedBufferAttribute(own, 2));
    seeds.frustumCulled = false;
    head.add(seeds);
  }

  /* ── the stamens: they spring from under the cup, climb past its rim and lean out ── */
  const crown = (() => {
    const SEG = 13, SIDES = 5, pos = [], what = [], idx = [];
    // [how far along, how thick across, how thick through, 1: the anther, 2: its pale tip]
    const line = Array.from({ length: SEG + 1 }, (_, j) => {
      const k = j / SEG;
      if (j < 8) return [0.1 * j, 0.03 - 0.0012 * j, 0.03 - 0.0012 * j, 0];
      return [[0.74, 0.02, 0.02, 0], [0.76, 0.045, 0.034, 1], [0.82, 0.058, 0.042, 1], [0.92, 0.052, 0.04, 1], [0.955, 0.03, 0.026, 1], [1, 0.012, 0.012, 2]][j - 8];
    });
    line.forEach(([k, a, b, kind], j) => {
      for (let i = 0; i <= SIDES; i++) {
        const q = (i / SIDES) * TAU;
        pos.push(Math.cos(q) * a, k, Math.sin(q) * b);
        what.push(kind);
        if (j && i) {
          const c = j * (SIDES + 1) + i;
          idx.push(c - SIDES - 2, c - 1, c - SIDES - 1, c - 1, c, c - SIDES - 1);
        }
      }
    });
    const N = 560, geo = new THREE.InstancedBufferGeometry(), A = new Float32Array(N * 4), B = new Float32Array(N * 4);
    for (let i = 0; i < N; i++) {
      const tier = i % 4; // the inner ones stand, the outer ones lie back
      A.set([i * 2.39996 + (r() - 0.5) * 0.4, 1.5 + 0.2 * tier + 0.2 * r(), 2.3 + 0.8 * r() + 0.26 * tier, 0.4 + 0.17 * tier + 0.3 * (r() - 0.5)], i * 4);
      B.set([0.25 + 0.22 * tier + 0.7 * (r() - 0.35), (r() - 0.5) * 0.9, r(), 0.8 + 0.5 * r()], i * 4);
    }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('what', new THREE.Float32BufferAttribute(what, 1));
    geo.setAttribute('a', new THREE.InstancedBufferAttribute(A, 4));
    geo.setAttribute('b', new THREE.InstancedBufferAttribute(B, 4));
    geo.setIndex(idx);
    geo.instanceCount = N;
    const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({
      uniforms,
      fog: false,
      vertexShader: /* glsl */ `attribute vec4 a; attribute vec4 b; attribute float what; uniform float time; varying vec4 vK; varying vec3 vN; varying vec3 vP; varying vec3 vW;
        void main() {
          // (those under its chin are short, or they would hang to the floor)
          float k = position.y, L = a.z * (1.0 - 0.42 * smoothstep(0.1, 1.0, cos(a.x))), lean = a.w + 0.03 * sin(time * 0.7 + b.z * 40.0) * k, c = b.x + 0.35;
          // an arc that begins at a lean and bends on
          float t = lean + c * k, out1 = L / c * (cos(lean) - cos(t)), up = L / c * (sin(t) - sin(lean));
          vec3 F = vec3(sin(a.x), 0.0, cos(a.x)), S = vec3(F.z, 0.0, -F.x);
          vec3 T = F * sin(t) + vec3(0.0, cos(t), 0.0), Q = F * cos(t) - vec3(0.0, sin(t), 0.0);
          float side = b.y * k * k * L * 0.35, w = b.w;
          vec3 p = F * (a.y + out1) + vec3(0.0, up - 2.3, 0.0) + S * (side + position.x * w) + Q * position.z * w;
          vN = normalize(S * position.x + Q * position.z * 1.6 + 1e-5); vP = p; vK = vec4(k, what, b.z, a.x); vW = (modelMatrix * vec4(p, 1.0)).xyz;
          gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0);
        }`,
      fragmentShader: /* glsl */ `varying vec4 vK; varying vec3 vN; varying vec3 vP; varying vec3 vW; ${BEAT}
        void main() {
          // lit from the face they stand round
          vec3 q = vec3(0.0, 0.7, 0.0) - vP; float d = length(q);
          float on = dot(normalize(vN), q / d), hot = power + beatAt(d);
          vec3 V = normalize(cameraPosition - vW);
          float rim = pow(1.0 - abs(dot(normalize(vN), V)), 2.0);
          float anther = step(0.5, vK.y) * step(vK.y, 1.4), tip = smoothstep(0.945, 0.96, vK.x);
          // light on it, and light through it; their feet are in each other's shade
          float I = 3.4 / (1.0 + d * d * 0.13), s = 0.2 + 0.8 * smoothstep(-0.5, 1.0, on) + 0.4 * rim;
          s *= smoothstep(-0.02, 0.5, vK.x) * (0.3 + 1.0 * vK.z) * (1.0 - 0.25 * anther);
          // each ends in a grain of light
          gl_FragColor = vec4(ember((s * I * 0.5 + tip * (0.4 + 1.1 * vK.z)) * hot), 1.0);
        }`,
    }));
    mesh.frustumCulled = false;
    return mesh;
  })();
  head.add(crown);

  /* ── the air it lights ── */
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1.0, 0.42, 0.14), transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.setScalar(19);
  halo.position.set(0, 0.6, -2.6); // (behind the crown: it stands round it and does not veil its face)
  g.add(halo);

  /* ── and the pollen that climbs through it, seen once the doors stand open ── */
  const dust = (() => {
    const N = 90, p = new Float32Array(N * 3), s = new Float32Array(N);
    for (let i = 0; i < N; i++) (p.set([r() * TAU, 0.5 + 4.6 * Math.sqrt(r()), r()], i * 3)), (s[i] = r());
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    geo.setAttribute('seed', new THREE.BufferAttribute(s, 1));
    const m = new THREE.Points(geo, new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      vertexShader: /* glsl */ `attribute float seed; uniform float time, near, power, drawScale; varying float vA;
        void main() {
          float k = fract(position.z + time * (0.018 + 0.02 * seed)), a = position.x + time * 0.05 + k * 2.4;
          vec3 p = vec3(sin(a) * position.y * (0.5 + 0.8 * k), -1.5 + 15.0 * k + 0.2 * sin(time * 0.8 + seed * 30.0), cos(a) * position.y * (0.5 + 0.8 * k));
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          float want = (26.0 + 34.0 * seed) / -mv.z, size = max(want, 1.6);
          vA = near * power * smoothstep(0.0, 0.12, k) * smoothstep(1.0, 0.45, k) * (want * want) / (size * size) * (0.5 + 0.5 * sin(time * (0.6 + seed) + seed * 50.0));
          gl_PointSize = size * drawScale;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(vec3(1.0, 0.55, 0.2) * vA * 1.3 * exp(-d * d * 5.0) * (1.0 - smoothstep(0.7, 1.0, d)), 1.0); }`,
    }));
    m.frustumCulled = false;
    return m;
  })();
  g.add(dust);

  g.scale.setScalar(1.22);
  return { group: g, halo, crown, dust, uniforms };
};
