import * as THREE from 'three';
import { lakePetals, LAMP_LOOK } from './lake-petals.js';
import { rng } from './textures.js';
import { ringPicture, CREST } from './lake-rings.js';

/*
 * The seven lamps of the octave: water lilies of living petals round a bronze bowl of oil, each on its leaf, with a
 * flame of its own that lights the petals from within. An eighth is the false light of the drift: the same lamp in
 * silver, burning cold and perfectly still.
 *
 * One draw each for all petals, bowls, leaves, flames and the small rings of glitter each sends over the water. What a lamp shows is set through `state(i)`:
 * power (its flame, 0 dark), call (0..1: the tall soft light over the one that waits), open (its petals, 0 a bud, 1 wide), lean (the flame bent aside), cold (0..1), seen
 * (0: not there at all), bob (metres).
 */
const PETALS = [
  // how many, length, half their width; where their feet stand; angle at the foot and bend: as a bud, and open
  // (the feet begin at the bowl, under its belly: further out one sees the bare leaf between, and their cut ends)
  { n: 6, s: 0.42, half: 0.24, r: 0.105, y: 0.05, off: 0.3, shut: [0.36, -0.85], open: [0.62, -0.34], cup: 2.2, flick: 0.05 },
  { n: 8, s: 0.58, half: 0.202, r: 0.094, y: 0.035, off: 0, shut: [0.46, -0.86], open: [0.98, -0.34], cup: 2.4, flick: 0.05 },
  { n: 10, s: 0.69, half: 0.172, r: 0.086, y: 0.025, off: 0.16, shut: [0.62, -0.92], open: [1.28, -0.3], cup: 2.6, flick: 0.04 },
  { n: 10, s: 0.75, half: 0.152, r: 0.08, y: 0.015, off: 0.47, shut: [0.84, -0.95], open: [1.52, -0.26], cup: 2.8, flick: 0.02 },
];
const FLAME_Y = 0.3;
const LIFT = 0.03; // the petals' feet stand clear of the leaf (or it cuts through them, in ragged shards)
const TOUCH = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;

/** The lamps' leaves: dark waxy green, puffed between forking veins, a reddish rim, and beads of water lying on it. */
const leafMaterial = () => {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    const put = (k, from, to) => {
      if (!sh[k].includes(from)) throw new Error('leaf: not in the shader: ' + from);
      sh[k] = sh[k].replace(from, to);
    };
    put('vertexShader', '#include <common>', '#include <common>\nvarying vec3 vLeaf;');
    put('vertexShader', '#include <begin_vertex>', '#include <begin_vertex>\n vLeaf = vec3(position.xz, instanceMatrix[3].x);');
    put('fragmentShader', '#include <common>', `#include <common>
      varying vec3 vLeaf;
      float leH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float leN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(leH(i), leH(i + vec2(1, 0)), f.x), mix(leH(i + vec2(0, 1)), leH(i + vec2(1, 1)), f.x), f.y); }
      float leafUp = 0.0, leafDrop = 0.0; vec2 leafDropN = vec2(0.0);
      // metres to the nearest of n veins that run out from the middle
      float leVein(float a, float r, float n) { return abs(fract(a * n / 6.2831853) - 0.5) * 6.2831853 / n * r; }`);
    put('fragmentShader', '#include <color_fragment>', `#include <color_fragment>
      {
        vec2 p = vLeaf.xy; float r = length(p), k = clamp(r / 0.86, 0.0, 1.0), px = max(fwidth(r), 1e-4);
        float a = atan(p.x, p.y) + 0.07 * (leN(p * 7.0 + vLeaf.z) - 0.5) + 9.0;
        // eleven veins; each parts in two on its way, and in two again
        float d1 = leVein(a, r, 11.0), d2 = leVein(a + 0.1428, r, 22.0), d3 = leVein(a + 0.0714, r, 44.0);
        float w = 0.0045 * (1.0 - 0.6 * k) + px * 0.5;
        float vein = exp(-d1 * d1 / (w * w)) + 0.7 * smoothstep(0.3, 0.5, k) * exp(-d2 * d2 / (w * w * 0.6)) + 0.45 * smoothstep(0.6, 0.8, k) * exp(-d3 * d3 / (w * w * 0.4));
        vein *= clamp(1.4 - px * 90.0, 0.0, 1.0);
        float near = min(d1, d2 + 0.06 * (1.0 - smoothstep(0.32, 0.52, k))); // (a hard step here drew dark dashes on it)
        leafUp = 0.0034 * smoothstep(0.0, 0.05, near) - 0.0014 * vein + 0.003 * leN(p * 16.0 + 3.0);
        float blot = leN(p * 5.0 + vLeaf.z * 3.0) * 0.6 + leN(p * 13.0) * 0.4;
        vec3 c = mix(vec3(0.012, 0.030, 0.021), vec3(0.030, 0.058, 0.034), blot);
        c = mix(c, vec3(0.085, 0.115, 0.075), 0.5 * min(vein, 1.0));
        c = mix(c, vec3(0.095, 0.034, 0.022), smoothstep(0.86, 1.0, k) * 0.8);
        for (int i = 0; i < 2; i++) {
          vec2 g = p * (i == 0 ? 13.0 : 29.0) + vLeaf.z * 5.0 + float(i) * 7.0, cell = floor(g), f = fract(g) - 0.5;
          float h = leH(cell);
          if (h > 0.86) {
            f -= (vec2(leH(cell + 3.1), leH(cell + 7.7)) - 0.5) * 0.5;
            float R = 0.1 + 0.2 * fract(h * 37.0), q = length(f) / R, s = fwidth(g.x) / R, one = (1.0 - smoothstep(1.0 - s, 1.0 + s, q)) * clamp(1.4 - s * 1.4, 0.0, 1.0);
            leafDrop = max(leafDrop, one); leafDropN += one * f / R;
          }
        }
        // (a bead gathers the flame's light on its far side)
        diffuseColor.rgb *= c * (1.0 + 5.0 * pow(max(dot(leafDropN, p / max(r, 0.01)), 0.0), 2.0));
      }`);
    put('fragmentShader', '#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.directSpecular *= mix(0.3, 1.0, leafDrop);');
    put('fragmentShader', '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(0.56 + 0.2 * leN(vLeaf.xy * 9.0), 0.08, leafDrop);');
    put('fragmentShader', '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      {
        vec3 X = dFdx(-vViewPosition), Y = dFdy(-vViewPosition), r1 = cross(Y, normal), r2 = cross(normal, X);
        float det = dot(X, r1);
        normal = normalize(max(abs(det), 1e-12) * normal - sign(det) * (dFdx(leafUp) * r1 + dFdy(leafUp) * r2));
        normal = normalize(normal + (viewMatrix * vec4(leafDropN.x, 0.0, leafDropN.y, 0.0)).xyz * 0.42);
      }`);
  };
  m.customProgramCacheKey = () => 'lake-leaf-3';
  return m;
};

export const buildLakeLamps = (places) => {
  const g = new THREE.Group();
  const N = places.length;
  const r = rng(6061);
  const time = { value: 0 };
  const lampCol = places.map(() => new THREE.Vector3(1, 1, 1));
  const lampLean = new Float32Array(N), local = places.map((p) => new THREE.Vector4(p.x, 0, p.z, 0));
  const S = places.map((p) => ({ x: p.x, z: p.z, power: 0, call: 0, open: 0.2, lean: 0, cold: 0, seen: 1, bob: 0 }));

  /* petals */
  const petals = lakePetals({ rings: PETALS, owners: N, nu: 8, nv: TOUCH ? 10 : 14, close: [16, 26], reach: 7, dew: 1, skin: 0xd8c4b8, look: LAMP_LOOK, r });
  g.add(petals.mesh);

  /* bowls and leaves */
  const many = (geo, material) => {
    const m = new THREE.InstancedMesh(geo, material, N);
    m.frustumCulled = false;
    g.add(m);
    return m;
  };
  const bowl = many(
    new THREE.LatheGeometry([[0, 0.02], [0.05, 0.02], [0.085, 0.05], [0.105, 0.1], [0.108, 0.15], [0.12, 0.16], [0.12, 0.17], [0.1, 0.17], [0.092, 0.135], [0, 0.13]].map(([x, y]) => new THREE.Vector2(x, y)), 28),
    new THREE.MeshStandardMaterial({ color: 0x8a6a44, metalness: 0.7, roughness: 0.46 }),
  );
  // the leaf: round, notched, a little hollow, its rim turned up here and there
  const leafGeo = (() => {
    const pos = [], idx = [], nr = 9, na = 60;
    for (let j = 0; j <= nr; j++)
      for (let i = 0; i <= na; i++) {
        const k = j / nr, a = (i / na) * (Math.PI * 2 - 0.3) + 0.15;
        // (the notch has round shoulders)
        const lip = 1 - 0.16 * Math.pow(Math.max(0, 1 - Math.min(i, na - i) / 5), 2);
        const R = 0.86 * k * (1 + 0.03 * Math.sin(a * 5 + 1) + 0.018 * Math.sin(a * 11)) * (1 - k * (1 - lip));
        const rim = Math.pow(k, 6) * (0.055 + 0.04 * Math.sin(a * 3) + 0.022 * Math.sin(a * 8 + 2));
        pos.push(Math.sin(a) * R, 0.014 - 0.01 * Math.sin(k * Math.PI) + rim, Math.cos(a) * R);
        if (i < na && j < nr) {
          const p = j * (na + 1) + i;
          idx.push(p, p + na + 1, p + 1, p + 1, p + na + 1, p + na + 2);
        }
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  })();
  const leaf = many(leafGeo, leafMaterial());

  /* flames: a drop of fire that always turns to the eye, blue at its foot, a dark heart round the wick */
  const index = new Float32Array(N).map((_, i) => i);
  const plane = (w, h) => {
    const b = new THREE.PlaneGeometry(w, h), geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', b.attributes.position);
    geo.setAttribute('uv', b.attributes.uv);
    geo.setIndex(b.index);
    geo.setAttribute('lamp', new THREE.InstancedBufferAttribute(index, 1));
    geo.instanceCount = N;
    return geo;
  };
  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false };
  const U = { time, at: { value: local }, col: { value: lampCol }, lean: { value: lampLean } };
  const flames = new THREE.Mesh(
    plane(1, 1),
    new THREE.ShaderMaterial({
      ...additive,
      uniforms: U,
      vertexShader: /* glsl */ `attribute float lamp; uniform vec4 at[${N}]; uniform vec3 col[${N}]; uniform float lean[${N}]; varying vec2 vUv; varying float vPow; varying float vLean; varying float vCold; varying float vId;
        void main() {
          int i = int(lamp + 0.5); vec4 L = at[i];
          vUv = uv; vPow = L.w; vLean = lean[i]; vCold = clamp((col[i].z - 1.0) / 1.2, 0.0, 1.0); vId = lamp;
          vec4 c = modelViewMatrix * vec4(L.x, L.y + 0.2, L.z, 1.0);
          vec3 up = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), side = normalize(cross(up, normalize(-c.xyz)));
          float s = 0.3 + 0.32 * min(vPow, 1.7);
          c.xyz += side * (uv.x - 0.5) * 0.62 * s + up * (uv.y - 0.12) * s;
          gl_Position = projectionMatrix * c; }`,
      fragmentShader: /* glsl */ `varying vec2 vUv; varying float vPow; varying float vLean; varying float vCold; varying float vId; uniform float time;
        float n(float x) { return sin(x) * 0.5 + sin(x * 2.3 + 1.7) * 0.3 + sin(x * 5.1 + 0.4) * 0.2; }
        void main() {
          if (vPow < 0.02) discard;
          float y = (vUv.y - 0.12) / 0.8, h = clamp(y, 0.0, 1.0), live = 1.0 - vCold;
          float x = (vUv.x - 0.5) * 0.62 - (n(time * 2.1 + vId * 9.0) * 0.035 * live + vLean * 0.3) * h * h - 0.015 * live * sin(h * 9.0 - time * 7.0 + vId * 3.0) * h * h;
          float wide = 0.215 * pow(h + 0.012, 0.42) * pow(max(1.0 - h, 0.0), 0.78);
          float d = abs(x) / max(wide, 1e-3);
          float inside = smoothstep(1.06, 0.7, d) * smoothstep(-0.015, 0.03, y) * smoothstep(1.0, 0.94, y);
          float heart = smoothstep(0.95, 0.1, d) * smoothstep(0.98, 0.35, h);
          float wick = exp(-pow(x / 0.022, 2.0) - pow((h - 0.07) / 0.12, 2.0));
          vec3 warm = mix(vec3(1.0, 0.3, 0.035) * 1.2, vec3(1.0, 0.74, 0.34) * 2.7, heart) * (0.5 + 0.5 * smoothstep(0.02, 0.36, h));
          vec3 cold = mix(vec3(0.2, 0.42, 0.75) * 1.0, vec3(0.78, 0.92, 1.0) * 1.9, heart);
          vec3 c = mix(warm, cold, vCold) * (1.0 - 0.7 * wick) + vec3(0.08, 0.2, 0.85) * smoothstep(0.26, 0.02, h) * smoothstep(0.2, 0.85, d) * 0.9;
          // the air it heats
          float r = length(vec2(vUv.x - 0.5, (vUv.y - 0.42) * 0.9)) * 2.0, halo = pow(max(1.0 - r, 0.0), 2.5) * 0.3;
          gl_FragColor = vec4(c * inside * min(1.0, 0.45 + vPow) + mix(vec3(1.0, 0.4, 0.11), vec3(0.3, 0.55, 0.9), vCold) * halo * min(vPow, 1.6), 1.0);
        }`,
    }),
  );
  flames.frustumCulled = false;
  flames.renderOrder = 4;
  g.add(flames);

  /* each lamp's own small rings on the water, of the same glitter as the great ones (lake-rings.js) */
  const pools = new THREE.Mesh(
    plane(1, 1),
    new THREE.ShaderMaterial({
      ...additive,
      uniforms: { ...U, ringPic: { value: ringPicture() } },
      vertexShader: /* glsl */ `attribute float lamp; uniform vec4 at[${N}]; uniform vec3 col[${N}]; varying vec2 vQ; varying float vPow; varying float vCold; varying float vId;
        void main() { int i = int(lamp + 0.5); vec4 L = at[i]; vQ = position.xy * 5.0; vPow = L.w; vId = lamp; vCold = clamp((col[i].z - 1.0) / 1.2, 0.0, 1.0);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(L.x + vQ.x, 0.012, L.z - vQ.y, 1.0); }`,
      fragmentShader: /* glsl */ `varying vec2 vQ; varying float vPow; varying float vCold; varying float vId; uniform float time; uniform sampler2D ringPic;
        void main() {
          float r = length(vQ);
          vec2 dx = dFdx(vQ), dy = dFdy(vQ);
          if (vPow < 0.01 || r > 2.5 || r < 0.3) discard;
          vec2 e = vQ / r, s = vec2(-e.y, e.x);
          vec2 gD = vec2(dot(dx, e), dot(dy, e)) / 0.27, gT = vec2(dot(dx, s), dot(dy, s)) / (r * 6.2831853) * 6.0;
          float turn = atan(vQ.y, vQ.x) / 6.2831853 * 6.0, out1 = r / 0.27 - time * 0.22 * (1.0 - 0.8 * vCold), k = floor(out1 + 0.5);
          vec3 a = textureGrad(ringPic, vec2(turn + fract(k * 0.618 + vId * 0.37) + time * 0.013, ${CREST.toFixed(2)} + out1 - k), vec2(gT.x, gD.x), vec2(gT.y, gD.y)).rgb;
          float fall = exp(-r * 1.55) * smoothstep(2.5, 1.6, r) * smoothstep(0.55, 0.95, r);
          float c = (a.r * 1.7 + a.g * 1.1 + a.b * 0.35 + 0.05) * fall;
          gl_FragColor = vec4(mix(vec3(1.0, 0.56, 0.28), vec3(0.5, 0.78, 1.05), vCold) * c * 2.6 * min(vPow, 2.2), 1.0); }`,
    }),
  );
  pools.frustumCulled = false;
  pools.renderOrder = 3;
  g.add(pools);

  /* over the lamp that waits for you a soft light stands, to be known by from across the lake */
  const callAt = Array.from({ length: N }, () => 0);
  const calls = new THREE.Mesh(
    plane(1, 1),
    new THREE.ShaderMaterial({
      ...additive,
      uniforms: { time, at: { value: local }, call: { value: callAt } },
      vertexShader: /* glsl */ `attribute float lamp; uniform vec4 at[${N}]; uniform float call[${N}]; varying vec2 vUv; varying float vCall;
        void main() {
          int i = int(lamp + 0.5); vec4 L = at[i];
          vUv = uv; vCall = call[i];
          vec4 c = modelViewMatrix * vec4(L.x, L.y + 0.12, L.z, 1.0);
          vec3 up = normalize((modelViewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), side = normalize(cross(up, normalize(-c.xyz)));
          c.xyz += (side * (uv.x - 0.5) * 2.6 + up * (uv.y - 0.12) * 5.2) * step(0.01, vCall);
          gl_Position = projectionMatrix * c; }`,
      fragmentShader: /* glsl */ `varying vec2 vUv; varying float vCall; uniform float time;
        void main() {
          if (vCall < 0.01) discard;
          float x = (vUv.x - 0.5) * 2.6, y = (vUv.y - 0.12) * 5.2;
          float ball = exp(-(x * x + y * y * 0.8) * 4.0) * 0.9; // round the bud
          float w = 0.07 + 0.045 * y;
          float beam = exp(-x * x / (w * w)) * smoothstep(0.0, 0.5, y) * pow(max(1.0 - y / 4.5, 0.0), 1.6) * (0.8 + 0.2 * sin(y * 3.0 - time * 1.4)) * 1.7; // and up from it
          gl_FragColor = vec4(vec3(1.0, 0.5, 0.19) * (ball + beam) * smoothstep(-0.5, 0.0, y) * vCall, 1.0);
        }`,
    }),
  );
  calls.frustumCulled = false;
  calls.renderOrder = 4;
  g.add(calls);

  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    group: g,
    state: (i) => S[i],
    /** Where lamp i's flame stands, within the lake's group. */
    flame: (i, out) => out.set(S[i].x, FLAME_Y + S[i].bob, S[i].z),
    move(i, x, z) {
      S[i].x = x;
      S[i].z = z;
    },
    /** eye: where the player's eyes are, within the lake's group (the lamp they are at is drawn more finely). */
    update(t, eye) {
      time.value = t;
      let near = -1, best = 5;
      S.forEach((L, i) => {
        const d = eye && L.seen > 0.01 ? Math.hypot(L.x - eye.x, L.z - eye.z) : best;
        if (d < best) [near, best] = [i, d];
      });
      petals.closeTo(near);
      S.forEach((L, i) => {
        const y = L.bob - (1 - L.seen) * 1.2; // (what is not there lies under the water)
        local[i].set(L.x, y + 0.02, L.z, L.power * L.seen);
        petals.at[i].set(L.x, y + LIFT, L.z, Math.max(L.seen, 1e-3));
        petals.lit[i].set(L.power * L.seen * 1.3, L.cold, L.open, FLAME_Y - LIFT);
        lampCol[i].set(1 - 0.62 * L.cold, 1 - 0.08 * L.cold, 1 + 1.7 * L.cold);
        lampLean[i] = L.lean;
        callAt[i] = L.call * L.seen;
        q.setFromAxisAngle(up, i * 1.7);
        bowl.setMatrixAt(i, M.compose(v.set(L.x, y, L.z), q, s.setScalar(L.seen)));
        leaf.setMatrixAt(i, M.compose(v.set(L.x, 0.022 + Math.min(y, L.bob) * 0.6, L.z), q, s.setScalar(Math.max(L.seen, 1e-3))));
      });
      bowl.instanceMatrix.needsUpdate = leaf.instanceMatrix.needsUpdate = true;
    },
  };
};
