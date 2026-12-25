import * as THREE from 'three';
import { rng, painted } from './textures.js';
import { heightAt, MOON_POS, START } from './world.js';
import { createCompanion, leadOn, callNear } from './companion.js';

/*
 * The sleepers: ordinary people walking in slow circles with bowed heads,
 * each on a thread of light that rises to the moon. Sleeper 0 is the companion,
 * the one the player can wake.
 */

const N = 240;
const FAR = 170; // and as many more, far out, who are only pictures: the last rows, that nobody reaches
const SINK = 0.1; // they wade: their ground is this far under the water, and the water hides their feet
const CYCLE = 2.81; // metres to one round of the walk clip (people.js), which holds four steps
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const dummy = new THREE.Object3D();
const color = new THREE.Color();

export const createSleepers = (scene, glowTex) => {
  const r = rng(5);
  const data = [];
  for (let i = 0; i < N; i++) {
    if (i === 0) {
      // The companion circles close to where the player wakes.
      const rad = 17;
      data.push({ rad, a: Math.atan2(START.z - 14, 9), dir: 1, speed: 0.45, phase: 0, tone: 1, off: 0, offV: 0, yield: 0, slow: 1 });
      continue;
    }
    // denser near the middle of the plain, thinning toward the monuments
    const rad = 8 + Math.pow(r(), 0.8) * 78;
    data.push({ rad, a: r() * Math.PI * 2, dir: Math.floor(rad / 6) % 2 ? 1 : -1, speed: 0.42 + r() * 0.22, phase: r() * 6.28, tone: 0.78 + r() * 0.3, off: 0, offV: 0, yield: 0, slow: 1 });
  }

  // A robed figure turned on a lathe, flattened front to back.
  const profile = [[0.24, 0], [0.25, 0.04], [0.23, 0.2], [0.2, 0.55], [0.185, 0.85], [0.165, 1.02], [0.18, 1.15], [0.215, 1.32], [0.22, 1.4], [0.19, 1.47], [0.1, 1.52], [0.055, 1.57]];
  const bodyGeo = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 18);
  bodyGeo.scale(1, 1, 0.68);
  bodyGeo.computeVertexNormals();
  const headGeo = new THREE.SphereGeometry(0.112, 16, 12);
  headGeo.scale(1, 1.2, 1.05);
  const hairGeo = new THREE.SphereGeometry(0.119, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55);
  hairGeo.scale(1, 1.2, 1.08);
  hairGeo.translate(0, 0.005, -0.012);
  const armGeo = new THREE.CapsuleGeometry(0.042, 0.56, 3, 8);
  armGeo.translate(0, -0.3, 0);

  // pale linen that holds a little of the mist's light, so the far crowd reads as pale figures, as in the key art
  const cloth = new THREE.MeshStandardMaterial({ roughness: 0.95, metalness: 0, emissive: 0x2a2d33 });
  // vertical folds in the robe
  cloth.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float fold = sin(atan(position.z, position.x) * 11.0) * 0.012 * smoothstep(1.3, 0.2, position.y);
      transformed.xz += normalize(position.xz + 1e-4) * fold;`);
  };
  const skin = new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0 });
  const hair = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
  const mk = (geo, mat, count) => {
    const m = new THREE.InstancedMesh(geo, mat, count);
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  const bodies = mk(bodyGeo, cloth, N);
  bodies.castShadow = true;
  const heads = mk(headGeo, skin, N);
  const hairs = mk(hairGeo, hair, N);
  const arms = mk(armGeo, cloth, N * 2);
  const skinTones = [0xc49a7c, 0x9c7354, 0xe0b99b, 0x7a573e, 0xb98a68];
  const hairTones = [0x1c1a19, 0x3a2c22, 0x8b8f96, 0x121212, 0x5a4634];
  for (let i = 0; i < N; i++) {
    const t = data[i].tone;
    color.setRGB(0.66 * t, 0.65 * t, 0.62 * t);
    bodies.setColorAt(i, color);
    arms.setColorAt(i * 2, color);
    arms.setColorAt(i * 2 + 1, color);
    heads.setColorAt(i, color.setHex(skinTones[i % skinTones.length]));
    hairs.setColorAt(i, color.setHex(hairTones[(i * 7) % hairTones.length]));
  }

  // Threads, as in the key art: from the crown of each head one fine thread rises toward the moon, leaning
  // and barely bent, and light runs up it. It is a ribbon turned to the eye, a few millimetres wide in the
  // world and never under a pixel and a half on the screen: thinner than that it grows fainter instead, so it
  // neither breaks into dashes nor crawls. The curve is computed on the graphics card; only its root is moved.
  const SEG = 56; // pieces per thread, short ones at the head
  const BEADS = 4; // drops of light on each
  const head = new Float32Array(N * 3);
  const talpha = new Float32Array(N).fill(1);
  const tgt = new Float32Array(N * 3);
  const tseed = new Float32Array(N * 3);
  // the time each thread was cut (the finale); far in the future until then
  const cutAt = new Float32Array(N).fill(1e9);
  for (let i = 0; i < N; i++) {
    const ang = r() * Math.PI * 2;
    const rr = Math.sqrt(r()) * 120;
    tgt.set([MOON_POS.x + Math.cos(ang) * rr, MOON_POS.y - 40 + Math.sin(ang) * rr * 0.6, MOON_POS.z + 250], i * 3);
    // phase, bow (signed: which way the arc leans), length
    tseed.set([r() * 6.28, (r() * 2 - 1), 90 + r() * 60], i * 3);
  }
  const CURVE = /* glsl */ `
    attribute vec3 head; attribute vec3 tgt; attribute vec3 tseed; attribute float talpha; attribute float cut;
    uniform float time;
    // a point at u (0 at the head, 1 at the far end) on this sleeper's thread
    vec3 threadAt(float u) {
      // (cut, it is drawn down from its far end as well: all its pieces gather in the part you see fall)
      u *= mix(1.0, 0.26, smoothstep(0.0, 1.4, time - cut));
      vec3 d = tgt - head;
      vec3 dir = normalize(d);
      float L = min(length(d), tseed.z);
      vec3 side = normalize(cross(dir, vec3(0.0, 1.0, 0.0)));
      // Drawn up steeply and only leaning toward the moon: aimed straight at it, low as it stands, they
      // would run flat overhead and cage the sky.
      vec3 up2 = normalize(dir + vec3(0.0, 1.35, 0.0));
      float s = u * L; // metres from the head
      vec3 p = head + up2 * s;
      p.y += 0.9 * (1.0 - exp(-s * 0.4)); // it leaves the crown straight up
      // (each leans its own way: fifty of them side by side, all aslant alike, read as rain)
      p += side * (tseed.y * 0.115 * s + sin(time * 0.35 + tseed.x + s * 0.03) * 0.012 * s);
      // cut: let go at both ends, it comes down slack, slowly, like silk, and lies on the water
      float age = time - cut;
      if (age > 0.0) {
        float fall = (2.2 + 1.4 * fract(tseed.x * 7.3)) * (age - 0.5 * (1.0 - exp(-age * 2.0)));
        float loose = (1.0 - exp(-age * 1.4)) * smoothstep(0.0, 0.6, s + age);
        p += side * (sin(s * 0.75 + age * 1.3 + tseed.x) * 0.3 + sin(s * 1.5 - age * 0.9) * 0.1) * loose + vec3(up2.x, 0.0, up2.z) * cos(s * 0.65 - age * 1.1) * 0.25 * loose;
        p.y = max(p.y - fall, 0.015);
      }
      return p;
    }
    // how much of a cut thread is left, and its gold
    float cutFade() { float age = time - cut; return age > 0.0 ? 1.0 - smoothstep(1.2, 4.2, age) : 1.0; }
    float cutGold() { float age = time - cut; return age > 0.0 ? exp(-age * 0.55) : clamp(talpha - 1.0, 0.0, 1.0); }
    // how brightly it shows, s metres up: plainly at the head, so you see who hangs by it, and fading as it climbs.
    // A third of them stay bright much further up; the far ones are only a hint.
    // Silk shines when the light is behind it: toward the moon they are seen far up the sky; with the moon at your
    // back or your side, only where they leave the head.
    float threadLight(float u) {
      float s = u * tseed.z;
      vec2 way = normalize(head.xz - cameraPosition.xz + 1e-4);
      float behind = smoothstep(0.3, 0.95, -way.y);
      float far = 1.0 - smoothstep(18.0, 95.0, length(head - cameraPosition));
      float tall = step(0.66, fract(tseed.x * 5.31));
      // hers alone is warm, and seen from anywhere: it says where she is
      float hers = step(1.01, talpha);
      far = mix(far, max(far, 0.8), hers);
      behind = mix(behind, 1.0, hers);
      tall = mix(tall, 1.0, hers);
      float near = exp(-s / (mix(1.7, 3.2, tall) * mix(1.0, 2.5, behind))) * 0.55 + (0.07 + 0.2 * tall) * pow(1.0 - u, 1.6) * mix(0.035, 1.0, behind);
      return near * (0.1 + 0.9 * far) * mix(0.75, 1.0, tall);
    }`;
  // the thread itself
  const lineU = [], lineS = [], lineI = [];
  for (let k = 0; k <= SEG; k++) {
    const u = Math.pow(k / SEG, 1.9);
    lineU.push(u, u);
    lineS.push(-1, 1);
    if (k) lineI.push(2 * k - 2, 2 * k - 1, 2 * k, 2 * k, 2 * k - 1, 2 * k + 1);
  }
  const threadGeo = new THREE.InstancedBufferGeometry();
  threadGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lineU.length * 3), 3));
  threadGeo.setAttribute('u', new THREE.BufferAttribute(new Float32Array(lineU), 1));
  threadGeo.setAttribute('edge', new THREE.BufferAttribute(new Float32Array(lineS), 1));
  threadGeo.setIndex(lineI);
  const headAttr = new THREE.InstancedBufferAttribute(head, 3);
  const alphaAttr = new THREE.InstancedBufferAttribute(talpha, 1);
  headAttr.setUsage(THREE.DynamicDrawUsage);
  alphaAttr.setUsage(THREE.DynamicDrawUsage);
  const tgtAttr = new THREE.InstancedBufferAttribute(tgt, 3);
  const seedAttr = new THREE.InstancedBufferAttribute(tseed, 3);
  const cutAttr = new THREE.InstancedBufferAttribute(cutAt, 1);
  for (const g of [threadGeo]) {
    g.setAttribute('head', headAttr);
    g.setAttribute('talpha', alphaAttr);
    g.setAttribute('tgt', tgtAttr);
    g.setAttribute('tseed', seedAttr);
    g.setAttribute('cut', cutAttr);
    g.instanceCount = N;
  }
  const view = { value: new THREE.Vector2(1440, 900) }; // the picture being drawn, in its own pixels
  const measure = (rr) => {
    const rt = rr.getRenderTarget();
    if (rt) view.value.set(rt.width, rt.height);
    else rr.getDrawingBufferSize(view.value);
  };
  const threadMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true, // keeps their own depth for the depth of field
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, quiet: { value: 0 }, view },
    vertexShader: /* glsl */ `
      attribute float u; attribute float edge; uniform float quiet; uniform vec2 view;
      varying float vA; varying float vGold; varying float vE; varying float vHalf;
      ${CURVE}
      void main() {
        vGold = cutGold();
        float s = u * tseed.z;
        // light catches it and runs up toward the moon
        float run = pow(0.5 + 0.5 * sin(s * 0.42 - time * (0.9 + 0.5 * fract(tseed.x * 3.1)) + tseed.x * 9.0), 22.0);
        vA = min(talpha, 1.0) * cutFade() * threadLight(u) * (0.75 + 1.1 * run + 1.6 * vGold);
        // (quiet: in the ending's dark the threads are fainter, until they are cut and flare)
        vA *= mix(1.0, 0.3 + 0.7 * vGold, quiet);
        vec4 a = projectionMatrix * viewMatrix * vec4(threadAt(u), 1.0);
        vec4 b = projectionMatrix * viewMatrix * vec4(threadAt(u + 0.0006 + u * 0.02), 1.0);
        vec2 way = (b.xy / max(b.w, 0.02) - a.xy / max(a.w, 0.02)) * view;
        way = normalize(way + vec2(1e-5, 1e-4));
        float px = 0.0018 * (1.0 + vGold) * projectionMatrix[1][1] * 0.5 * view.y / max(a.w, 0.05);
        float lean = view.y / 900.0; // a finer screen can show a finer line, but not by its whole measure
        float least = 1.15 * mix(1.0, lean, 0.5);
        vHalf = clamp(px, least, 6.0) * 0.5 + 0.9;
        vA *= clamp(px / least, 0.45, 1.0);
        vE = edge * vHalf;
        a.xy += vec2(-way.y, way.x) * vE * 2.0 / view * a.w;
        gl_Position = a;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying float vGold; varying float vE; varying float vHalf;
      void main() {
        float a = vA * (1.0 - smoothstep(vHalf - 1.4, vHalf, abs(vE)));
        if (a < 0.004) discard;
        gl_FragColor = vec4(mix(vec3(0.76, 0.85, 1.0), vec3(1.0, 0.76, 0.38), min(1.0, vGold * 1.6)), min(a, 1.0));
      }`,
  });
  const threads = new THREE.Mesh(threadGeo, threadMat);
  threads.userData.noShadow = true;
  threads.onBeforeRender = measure;
  threads.frustumCulled = false;
  // layer 1: seen by the eye, left out of the water's mirror (hair-thin lines turn to scribble in a ripple)
  threads.layers.set(1);
  scene.add(threads);
  // the beads: points that creep up the thread, swelling and glinting
  const beadU = new Float32Array(BEADS);
  for (let k = 0; k < BEADS; k++) beadU[k] = (k + r() * 0.6) / BEADS;
  const beadGeo = new THREE.InstancedBufferGeometry();
  beadGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(BEADS * 3), 3));
  beadGeo.setAttribute('u', new THREE.BufferAttribute(beadU, 1));
  beadGeo.setAttribute('head', headAttr);
  beadGeo.setAttribute('talpha', alphaAttr);
  beadGeo.setAttribute('tgt', tgtAttr);
  beadGeo.setAttribute('tseed', seedAttr);
  beadGeo.setAttribute('cut', cutAttr);
  beadGeo.instanceCount = N;
  const beadMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true, // keeps their own depth for the depth of field
    blending: THREE.AdditiveBlending,
    uniforms: { time: { value: 0 }, quiet: { value: 0 }, view },
    vertexShader: /* glsl */ `
      attribute float u; uniform float quiet; uniform vec2 view; varying float vA; varying float vGold;
      ${CURVE}
      void main() {
        vGold = cutGold();
        // they drift upward, and wrap back to the head
        float uu = fract(u + time * (0.006 + 0.004 * fract(tseed.x * 3.7)) + fract(tseed.x * 0.37));
        uu = pow(uu, 2.4); // more of them low on the thread, where it is brightest
        vec4 mv = viewMatrix * vec4(threadAt(uu), 1.0);
        float glint = pow(0.5 + 0.5 * sin(time * 1.7 + u * 40.0 + tseed.x * 5.0), 6.0);
        vA = min(talpha, 1.0) * cutFade() * threadLight(uu) * smoothstep(0.0, 0.004, uu) * (0.5 + 1.2 * glint + vGold * 2.0) * mix(1.0, 0.3 + 0.7 * vGold, quiet);
        float px = (0.022 + 0.016 * glint) * projectionMatrix[1][1] * 0.5 * view.y / max(-mv.z, 0.05);
        float least = view.y / 360.0;
        gl_PointSize = clamp(px, least, 9.0 * view.y / 900.0);
        vA *= clamp(px / least, 0.25, 1.0);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying float vGold;
      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float core = smoothstep(1.0, 0.0, d);
        gl_FragColor = vec4(mix(vec3(0.82, 0.9, 1.0), vec3(1.0, 0.78, 0.35), vGold) * (core * core * 1.4 + 0.3 * core), vA * core);
      }`,
  });
  const beads = new THREE.Points(beadGeo, beadMat);
  beads.frustumCulled = false;
  beads.layers.set(1);
  beads.onBeforeRender = measure;
  scene.add(beads);

  // The companion carries a light in her breast. Near by it is in the body itself (people.js, `inner`); from
  // far off, where a body is a few pixels, this small warm star over it says where she is.
  const starTex = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const im = g.createImageData(64, 64);
    for (let i = 0; i < 64 * 64; i++) {
      const d = Math.hypot((i % 64) - 31.5, Math.floor(i / 64) - 31.5) / 32;
      // falls away like light does, and is quite gone before the picture's edge
      const v = Math.max(0, Math.exp(-d * d * 5.5) * 0.45 + Math.exp(-d * d * 70) - 0.004) * smooth(1, 0.6, d);
      im.data.set([255, 255, 255, Math.min(255, v * 255)], i * 4);
    }
    g.putImageData(im, 0, 0);
    return painted(c);
  })();
  const seed = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, color: 0xffb968, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(seed);
  // and a little of it lies on the water before her feet
  const pool = (() => {
    const R = 7, S = 30, pos = [0, 0, 0], col = [1, 1, 1], idx = [];
    for (let r = 1; r <= R; r++)
      for (let s = 0; s < S; s++) {
        const a = (s / S) * Math.PI * 2, d = r / R, v = Math.exp(-d * d * 4) * smooth(1, 0.5, d), k = 1 + (r - 1) * S + s, n = 1 + (r - 1) * S + ((s + 1) % S);
        pos.push(Math.cos(a) * d, 0, Math.sin(a) * d);
        col.push(v, v, v);
        if (r === 1) idx.push(0, k, n);
        else idx.push(k - S, k, n, k - S, n, n - S);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.layers.set(1); // (not in the water's mirror: it is the water)
    m.userData.noShadow = true;
    m.scale.set(1.25, 1, 1.25);
    scene.add(m);
    return m;
  })();

  const positions = new Float32Array(N * 2);
  const hidden = new Uint8Array(N);
  /** Per-sleeper pose for the scanned people that stand in for the nearest ones. */
  const state = Array.from({ length: N }, (_, i) => ({
    x: 0, y: 0, z: 0, water: 0, face: 0, speed: 0, awake: 0,
    phase: (i * 0.37) % 1, // through the walk, in whole rounds of the clip
    move: 1, // walking, 1, or standing, 0
    look: null, // what the awake look at (a point)
    gold: 0, inner: 0, stir: 0, toward: 0,
    size: 0.95 + 0.1 * ((i * 0.377) % 1),
    tone: 0.84 + 0.3 * ((i * 0.618) % 1),
    seed: (i * 0.7548) % 1,
  }));
  state[0].size = state[0].tone = 1;
  const companion = createCompanion();
  // the finale: every sleeper can wake, lose their thread, and walk to a place
  const wakeAt = new Float32Array(N).fill(1e9);
  const goalX = new Float32Array(N).fill(NaN);
  const goalZ = new Float32Array(N).fill(NaN);
  const freeX = new Float32Array(N).fill(NaN);
  const freeZ = new Float32Array(N).fill(NaN);
  const walkAmt = new Float32Array(N);
  const walkFace = new Float32Array(N);
  const turned = new Float32Array(N); // which way they face, once awake
  const STEP_AT = 0.67; // when in the walk the heels come down (measured: 1/12 of the clip, then every quarter)
  const FALLBACK = [0.16, 1.77, 0.07, 1.8];
  /** Where the awake look (faceTo, a Vector3 or null) and how far their heads lift (lookUp 0..1). */
  const crowd = { faceTo: null, lookUp: 0, pace: 1.2, stir: 0, wide: 0, meet: false }; // (stir: 1 in the ending: those asleep feel you pass, and a while after each stone read, wide metres further out; meet: the woken look at you, who come back to them)
  /*
   * The far crowd as pictures of the scanned people (baked in people.js): one quad per sleeper that
   * turns to face the camera and shows the right direction and step of the walk. It replaces the
   * simple turned figures above, which stay as the fallback if the scans did not load.
   */
  let imp = null;
  const useImpostors = (A) => {
    const geo = new THREE.InstancedBufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const iPos = new THREE.InstancedBufferAttribute(new Float32Array((N + FAR) * 4), 4);
    const iAnim = new THREE.InstancedBufferAttribute(new Float32Array((N + FAR) * 4), 4);
    const iTone = new THREE.InstancedBufferAttribute(new Float32Array((N + FAR) * 4), 4);
    for (const [k, a] of Object.entries({ iPos, iAnim, iTone })) {
      a.setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute(k, a);
    }
    geo.instanceCount = N + FAR;
    const mat = new THREE.ShaderMaterial({
      fog: true,
      lights: true, // the same lamps as everything round them: the moon, the mist, the avenue, the flower
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, THREE.UniformsLib.lights, { atlas: { value: null }, air: { value: new THREE.Color(0.5, 0.56, 0.66) }, under: { value: new THREE.Color(0, 0, 0) }, last: { value: 1 } }]),
      vertexShader: /* glsl */ `
        attribute vec4 iPos; attribute vec4 iAnim; attribute vec4 iTone;
        uniform vec2 view;
        varying vec2 vUvA; varying vec2 vUvB; varying float vMix; varying vec4 vTone; varying float vLod; varying float vUp; varying float vThere;
        uniform float last;
        varying vec3 vRight; varying vec3 vTo; varying vec3 vAtV;
        #include <common>
        #include <fog_pars_vertex>
        #include <shadowmap_pars_vertex>
        const float ANG = ${A.ANG.toFixed(1)}; const float PH = ${A.PH.toFixed(1)}; const float ROWS = ${A.ROWS.toFixed(1)}; const float VAR = ${A.VAR.toFixed(1)};
        const vec2 SIZE = vec2(${A.W.toFixed(3)}, ${A.H.toFixed(3)});
        void main() {
          vec3 base = iPos.xyz;
          vec3 toCam = cameraPosition - base;
          // which of the baked directions: the camera's bearing, seen from the walker's own heading
          float rel = atan(toCam.x, toCam.z) - iPos.w;
          float k = mod(floor(rel / 6.2831853 * ANG + 0.5), ANG);
          float ph = fract(iAnim.x) * PH;
          float p0 = floor(ph);
          float p1 = mod(p0 + 1.0, PH);
          vMix = ph - p0;
          float row0 = p0, row1 = p1;
          if (iAnim.y > 0.5) {
            if (iAnim.z > 0.5) { row0 += PH; row1 += PH; }
            else { row0 = row1 = PH * 2.0; vMix = 0.0; }
          }
          vec2 cell = vec2(1.0 / (ANG * VAR), 1.0 / ROWS);
          // (a hair inside each cell, so neighbours never bleed in)
          vec2 quv = mix(vec2(0.012, 0.006), vec2(0.988, 0.994), uv);
          vUvA = (vec2(iAnim.w * ANG + k, row0) + quv) * cell;
          vUvB = (vec2(iAnim.w * ANG + k, row1) + quv) * cell;
          vTone = iTone;
          // (the last rows, marked by 4: the mist takes them before anyone comes near)
          float outer = step(3.5, iTone.z);
          vTone.z -= 4.0 * outer;
          vThere = mix(1.0, last * smoothstep(34.0, 52.0, length(toCam)), outer);
          vec3 right = normalize(vec3(toCam.z, 0.0, -toCam.x));
          vec3 to = normalize(vec3(toCam.x, 0.0, toCam.z));
          vRight = (viewMatrix * vec4(right, 0.0)).xyz;
          vTo = (viewMatrix * vec4(to, 0.0)).xyz;
          vec3 wp = base + (right * position.x * SIZE.x + vec3(0.0, position.y * SIZE.y, 0.0)) * iTone.y;
          vUp = wp.y;
          #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
            vDirectionalShadowCoord[0] = directionalShadowMatrix[0] * vec4(wp, 1.0);
          #endif
          vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
          vAtV = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
          // how much smaller than its picture it is drawn: read a smaller copy, so far walkers don't sparkle
          float px = SIZE.y * projectionMatrix[1][1] * 0.5 * view.y / max(-mvPosition.z, 0.1);
          vLod = clamp(log2(${A.CH.toFixed(1)} / px), 0.0, 2.6);
          #include <fog_vertex>
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D atlas; uniform vec3 air; uniform vec3 under;
        varying vec2 vUvA; varying vec2 vUvB; varying float vMix; varying vec4 vTone; varying float vLod; varying float vUp; varying float vThere;
        varying vec3 vRight; varying vec3 vTo; varying vec3 vAtV;
        #include <common>
        #include <lights_pars_begin>
        #include <shadowmap_pars_fragment>
        #include <fog_pars_fragment>
        void main() {
          vec4 c = mix(textureLod(atlas, vUvA, vLod), textureLod(atlas, vUvB, vLod), smoothstep(0.25, 0.75, vMix));
          if (c.a < 0.45 || vThere < 0.01) discard;
          if (vThere < 1.0 && fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > vThere) discard;
          c.rgb /= c.a;
          // the surface as it was drawn (people.js): its bend, and how pale; the upper half is cloth
          vec2 nn = c.rg * 2.0 - 1.0;
          vec3 up = (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz;
          vec3 n = normalize(vRight * nn.x + up * nn.y + vTo * sqrt(max(0.02, 1.0 - dot(nn, nn))));
          // (between skin, 0 to 0.3, and cloth, 0.7 to 0.95, a mixed point is neither: read as it stands it drew a dark line round every hand and collar)
          float cloth = smoothstep(0.3, 0.62, c.b);
          float lum = mix(min(c.b, 0.2), max(c.b - 0.5, 0.27), cloth), lum0 = lum;
          // (the pictures are of the young ones: the old have grey hair)
          // (and the linen is dark to the knee, stained above it, as near by)
          float wet = 1.0 - smoothstep(0.08, 0.5, vUp);
          lum = mix(lum + vTone.z * 0.2 * (1.0 - smoothstep(0.05, 0.1, lum)), lum * vTone.x * mix(1.0, 0.37, wet) * mix(1.0, 0.715, smoothstep(1.05, 0.35, vUp) * (1.0 - wet)), cloth);
          vec3 base = lum * mix(mix(vec3(1.3, 0.93, 0.72), vec3(1.0), vTone.z * 0.6 * (1.0 - smoothstep(0.05, 0.1, lum0))), vec3(1.04, 0.997, 0.91), cloth);
          vec3 light = air;
          #if NUM_HEMI_LIGHTS > 0
            light += getHemisphereLightIrradiance(hemisphereLights[0], n);
          #endif
          vec3 edge = vec3(0.0);
          // in the towers' shadow like anybody else; the shadow's own picture ends 32 m off, so it thins out before
          float moonOn = 1.0;
          #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
            moonOn = getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowIntensity, directionalLightShadows[0].shadowBias, directionalLightShadows[0].shadowRadius, vDirectionalShadowCoord[0]);
            moonOn = mix(moonOn, 1.0, smoothstep(24.0, 31.0, length(vAtV)));
          #endif
          #if NUM_DIR_LIGHTS > 0
            DirectionalLight D;
            #pragma unroll_loop_start
            for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
              D = directionalLights[i];
              light += D.color * saturate(dot(n, D.direction)) * (UNROLLED_LOOP_INDEX == 0 ? moonOn : 1.0);
            }
            #pragma unroll_loop_end
            float nl = dot(n, directionalLights[0].direction);
            edge = directionalLights[0].color * base * cloth * (1.0 - wet) * 0.05 * smoothstep(0.1, -0.9, nl);
          #endif
          #if NUM_POINT_LIGHTS > 0
            PointLight P; IncidentLight I;
            #pragma unroll_loop_start
            for (int i = 0; i < NUM_POINT_LIGHTS; i++) {
              P = pointLights[i];
              getPointLightInfo(P, -vAtV, I);
              light += I.color * saturate(dot(n, I.direction));
            }
            #pragma unroll_loop_end
          #endif
          edge += under * base * exp(-max(vUp, 0.0) * 0.55) * (0.65 - 0.5 * dot(n, up));
          vec3 col = (base * light * RECIPROCAL_PI + edge) * mix(0.66, 1.0, smoothstep(0.0, 1.15, vUp));
          col += vTone.w * vec3(1.0, 0.72, 0.35) * base * 0.6; // the moment of waking
          col = col / (1.0 + col * 0.85);
          gl_FragColor = vec4(col, 1.0);
          #include <fog_fragment>
        }`,
    });
    mat.uniforms.view = view;
    mat.uniforms.atlas.value = A.texture;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.onBeforeRender = measure;
    mesh.receiveShadow = true;
    mesh.userData.noShadow = true;
    scene.add(mesh);
    for (const m of [bodies, heads, hairs, arms]) m.visible = false;
    imp = { mesh, mat, iPos, iAnim, iTone, crowns: A.crowns };
  };
  /* The last rows: loose groups in slow rounds of their own, on the open sides of the plain. */
  const far = (() => {
    const q = rng(77), list = [];
    while (list.length < FAR) {
      // round the plain's outer edge, but not where the avenue, the tower and the forest stand
      const a = q() * Math.PI * 2, rad = 78 + Math.pow(q(), 0.8) * 74;
      const cx = Math.cos(a) * rad, cz = Math.sin(a) * rad;
      if (cz < -72 || (cz < -40 && Math.abs(cx) > 60)) continue;
      const n = 2 + Math.floor(q() * 6);
      for (let k = 0; k < n && list.length < FAR; k++) list.push({ cx: cx + (q() - 0.5) * 7, cz: cz + (q() - 0.5) * 7, rad: 2 + q() * 6, a: q() * 6.283, dir: q() < 0.5 ? 1 : -1, speed: 0.4 + q() * 0.2, phase: q(), tone: 0.95 + q() * 0.25, v: q() < 0.5 ? 0 : 1, old: q() < 0.5 ? 5 : 4, size: 0.95 + q() * 0.1 });
    }
    return list;
  })();
  const walkFar = (dt) => {
    far.forEach((f, k) => {
      const i = N + k;
      f.a += (f.dir * f.speed * dt) / f.rad;
      f.phase = (f.phase + (f.speed * dt) / CYCLE) % 1;
      const x = f.cx + Math.cos(f.a) * f.rad, z = f.cz + Math.sin(f.a) * f.rad;
      // (nobody walks through a pier)
      if (f.ok === undefined) f.ok = !solids.some((o) => o.r < 8 && Math.abs(Math.hypot(o.x - f.cx, o.z - f.cz) - f.rad) < o.r + 0.5);
      imp.iPos.setXYZW(i, x, -SINK, z, Math.atan2(-Math.sin(f.a) * f.dir, Math.cos(f.a) * f.dir));
      imp.iAnim.setXYZW(i, f.phase * 2, 0, 1, f.v);
      imp.iTone.setXYZW(i, f.tone, f.ok ? f.size : 0, f.old, 0);
    });
  };
  // footfalls near the player this frame, [x, z] each: they send rings across the water (water.js)
  const steps = [];
  /*
   * Sleepwalkers don't look where they go, and yet they never touch: each keeps to its own circle, and is drawn
   * a step inside or outside it to pass whatever is in the way (d.off, metres, taken up and let go slowly).
   */
  const wide = (now, lat, R) => (Math.abs(lat) >= R ? 0 : Math.abs(lat - R - now) < Math.abs(lat + R - now) ? lat - R : lat + R);
  const SOLID = []; // the plain's standing stones (from `solids`), gathered once
  let turnOf = 0;
  const steer = (i, d, dt, player) => {
    const st = state[i];
    const ca = Math.cos(d.a), sa = Math.sin(d.a);
    const fx = -sa * d.dir, fz = ca * d.dir;
    const bx = ca * d.rad, bz = sa * d.rad; // where its circle has it
    let slow = 1, hurry = 0;
    // each other, and the stones: looked at in turn, a third of the crowd a frame
    if (i % 3 === turnOf) {
      let y = 0, best = 9;
      for (const o of between.r ? [...SOLID, between] : SOLID) {
        const rx = o.x - bx, rz = o.z - bz, ahead = rx * fx + rz * fz;
        if (ahead < -1.6 || ahead > 6) continue;
        const w = wide(d.off, rx * ca + rz * sa, o.r + 0.6);
        if (w && Math.abs(ahead) < best) (y = w), (best = Math.abs(ahead) - 4);
      }
      for (let j = 0; j < N; j++) {
        if (j === i) continue;
        const o = state[j], rx = o.x - bx, rz = o.z - bz;
        if (rx * rx + rz * rz > 12) continue;
        const ahead = rx * fx + rz * fz;
        // (already shoulder to shoulder: apart, each to their own side)
        const lat = rx * ca + rz * sa;
        if (Math.abs(ahead) < 0.55 && Math.abs(lat - d.off) < 0.6) {
          y = d.off + (lat > d.off || (lat === d.off && i > j) ? -0.7 : 0.7);
          best = -9;
          continue;
        }
        if (ahead < 0 || ahead > 3.2 || ahead > best) continue;
        // (only if they are drawing nearer)
        const o2 = o.speed * (Math.sin(o.face) * fx + Math.cos(o.face) * fz);
        if (o2 > d.speed && ahead > 0.7) continue;
        const w = wide(d.off, rx * ca + rz * sa, j || !companion.called ? 0.72 : 1.8); // (nobody close by her who could be taken for her)
        if (w) (y = w), (best = ahead);
      }
      d.yield = y;
    }
    let want = d.yield;
    // the player: seen from further off, passed wider, and never walked into
    const rx = player.x - bx, rz = player.z - bz;
    if (rx * rx + rz * rz < 49) {
      const ahead = rx * fx + rz * fz, lat = rx * ca + rz * sa;
      if (ahead > -1 && ahead < 5.5) {
        const w = wide(d.off, lat, 1.25);
        if (w) want = w;
      }
      const hx = player.x - st.x, hz = player.z - st.z, h = Math.hypot(hx, hz);
      const on = (hx * fx + hz * fz) / Math.max(h, 0.01);
      if (h < 2.2 && on > 0.35) {
        slow = 0.12 + 0.88 * smooth(0.95, 2.2, h + (1 - on) * 1.6);
        hurry = 1;
      }
    }
    // in the ending you carry something: those near by slow down, and half lift their heads, and sleep on
    {
      const near = Math.hypot(player.x - st.x, player.z - st.z);
      const feel = crowd.stir * (1 - smooth(3.2 + crowd.wide, 8.5 + crowd.wide + 2 * st.seed, near));
      st.stir += (feel - st.stir) * (1 - Math.exp(-dt * (feel > st.stir ? 1.6 : 0.6)));
      slow *= 1 - 0.72 * st.stir;
      st.toward = Math.atan2(player.x - st.x, player.z - st.z);
    }
    d.slow += (slow - d.slow) * (1 - Math.exp(-dt * 4));
    const v = Math.max(-1, Math.min(1, (want - d.off) * 1.3)) * (hurry ? 0.75 : 0.42);
    d.offV += (v - d.offV) * (1 - Math.exp(-dt * 3));
    d.off += d.offV * dt;
  };
  // the room between the player and a stone near by is kept free: nobody walks across the words
  const between = { x: 0, z: 0, r: 0 };
  const keepClear = (player) => {
    between.r = 0;
    for (const o of SOLID) {
      const d = Math.hypot(o.x - player.x, o.z - player.z);
      if (d > 7 || d < 2) continue;
      between.x = (o.x + player.x * 1.2) / 2.2;
      between.z = (o.z + player.z * 1.2) / 2.2;
      between.r = Math.min(1.9, d * 0.42);
    }
  };
  const _eyeAt = new THREE.Vector3();
  const _to = { x: 0, z: 0 };
  let solids = [];
  let calledAt = -9, heeding = 1; // the companion, still asleep, once her stones are read
  let groundAt = null; // the forest's banks, for the companion

  return {
    count: N,
    positions,
    companion,
    state,
    crowd,
    steps,
    useImpostors,
    /** What nobody walks through: circles { x, z, r } (world.colliders). */
    setSolids(list, ground = null) {
      solids = list;
      groundAt = ground;
      for (const c of list) if (c.r < 2.5 && Math.hypot(c.x, c.z) < 90) SOLID.push(c);
    },
    /** The light of the air round the far crowd (the lamps reach them as they reach everything else). */
    setCrowdLight(c) {
      if (imp) imp.mat.uniforms.air.value.copy(c).multiplyScalar(0.3);
    },
    /** Light coming up from the water (the ending's spiral): its colour; black for none. people.js reads it too. */
    under: new THREE.Color(0, 0, 0),
    setUnder(r, g, b) {
      this.under.setRGB(r, g, b);
      if (imp) imp.mat.uniforms.under.value.copy(this.under);
    },
    /** Where sleeper i's thread is tied (into `out`). */
    crownAt: (i, out) => out.fromArray(head, i * 3),
    /** Which way sleeper i's thread leaves the crown (into `out`), as the picture has it. */
    threadWay(i, out) {
      out.set(tgt[i * 3] - head[i * 3], tgt[i * 3 + 1] - head[i * 3 + 1], tgt[i * 3 + 2] - head[i * 3 + 2]).normalize();
      out.y += 1.35;
      return out.normalize();
    },
    /** How faint the threads are, 0 (as ever) to 1 (the ending's night: faint until cut). */
    setThreadQuiet(k) {
      threadMat.uniforms.quiet.value = beadMat.uniforms.quiet.value = k;
      if (imp) imp.mat.uniforms.last.value = 1 - Math.min(1, k * 4); // (the ending is for those who can wake)
    },
    /** The finale: sleeper i wakes from time t (over 2.5 s). */
    wakeAt(i, t) {
      wakeAt[i] = t;
    },
    /** Cut sleeper i's thread at time t (once: a cut thread stays cut). */
    cut(i, t) {
      if (cutAt[i] <= t) return;
      cutAt[i] = t;
      cutAttr.needsUpdate = true;
    },
    /** Once awake, sleeper i walks to (x, z) and stays there. */
    sendTo(i, x, z) {
      goalX[i] = x;
      goalZ[i] = z;
    },
    setHidden(i, h) {
      hidden[i] = h ? 1 : 0;
    },
    /** A body near by (people.js) knows where the crown of its head is: the thread is tied there. */
    tieThread(i, p) {
      p.toArray(head, i * 3);
      headAttr.needsUpdate = true;
    },
    /** eye: { yaw }, which way the player looks (the companion never appears or vanishes in their view). */
    update(t, dt, playerPos, eye = null) {
      threadMat.uniforms.time.value = t;
      beadMat.uniforms.time.value = t;
      steps.length = 0;
      turnOf = (turnOf + 1) % 3;
      keepClear(playerPos);
      _eyeAt.set(playerPos.x, playerPos.y + 1.6, playerPos.z);
      const seen = (x, z) => {
        if (!eye) return true;
        const dx = x - playerPos.x, dz = z - playerPos.z, d = Math.hypot(dx, dz);
        return d < 120 && -(dx * Math.sin(eye.yaw) + dz * Math.cos(eye.yaw)) > d * 0.45;
      };
      for (let i = 0; i < N; i++) {
        const d = data[i];
        const st = state[i];
        const wk = Math.min(1, Math.max(0, (t - wakeAt[i]) / 2.5));
        const awake = i === 0 ? companion.awake : wk * wk * (3 - 2 * wk);
        // the companion stops as your light wakes her: she is not carried past you
        let held = i === 0 ? 1 - smooth(0.02, 0.35, companion.waking) : 1;
        // her stones read, she slows as the player comes near, and stands still in the raised light
        if (i === 0 && companion.called && awake <= 0 && !companion.free) {
          if (t > calledAt + 1) (calledAt = t), callNear(companion, d, playerPos, eye?.yaw ?? 0, seen, solids);
          const hx = companion.pos.x - playerPos.x, hz = companion.pos.z - playerPos.z, by = Math.hypot(hx, hz);
          // (but not behind a stone: there she walks on into the open)
          const hid = SOLID.some((o) => {
            const ox = o.x - playerPos.x, oz = o.z - playerPos.z, along = (ox * hx + oz * hz) / by;
            return along > 0 && along < by && Math.abs(ox * hz - oz * hx) / by < o.r + 0.3;
          });
          heeding += ((hid ? 1 : companion.heed && by < 13 ? 0 : 0.12 + 0.88 * smooth(7, 20, by)) - heeding) * (1 - Math.exp(-dt * 2.5));
          held *= heeding;
          st.stir = Math.max(st.stir, smooth(0, 0.25, companion.waking)); // (the head comes up in your light, before they wake)
        }
        let speed = 0, x, z, face;
        if (awake < 1 && !(i === 0 && companion.free)) {
          steer(i, d, dt, playerPos);
          speed = d.speed * d.slow * (1 - awake) * held;
          d.a += (d.dir * speed * dt) / (d.rad + d.off);
        }
        const rad = d.rad + d.off;
        x = Math.cos(d.a) * rad;
        z = Math.sin(d.a) * rad;
        // heading: along the circle, and a little aslant while it goes round something
        const slant = Math.atan2(d.offV, Math.max(0.25, d.speed)) * 0.8 * (1 - awake) * held;
        face = Math.atan2(-Math.sin(d.a) * d.dir + Math.cos(d.a) * slant, Math.cos(d.a) * d.dir + Math.sin(d.a) * slant);
        let move = Math.min(1, (d.slow * held * (1 - awake)) / 0.35);
        st.look = null;
        st.gold = awake > 0 && awake < 1 ? Math.sin(Math.PI * Math.pow(awake, 0.7)) * 0.55 : 0;
        if (i > 0 && awake > 0) {
          // awake: they stop circling; given a place, they walk to it
          if (Number.isNaN(freeX[i])) {
            freeX[i] = x;
            freeZ[i] = z;
            walkFace[i] = face;
          }
          let going = 0;
          if (!Number.isNaN(goalX[i]) && awake > 0.95) {
            let dx = goalX[i] - freeX[i], dz = goalZ[i] - freeZ[i];
            const dist = Math.hypot(dx, dz);
            if (dist > 0.3) {
              dx /= dist;
              dz /= dist;
              // round the player, and round the stones
              for (const o of [playerPos, ...SOLID]) {
                const rx = o.x - freeX[i], rz = o.z - freeZ[i], ahead = rx * dx + rz * dz;
                const lat = rx * dz - rz * dx, R = o.r ? o.r + 0.6 : 1.3;
                if (ahead < -0.3 || ahead > 3.5 || Math.abs(lat) > R) continue;
                const k = (1 - Math.abs(lat) / R) * 1.6, s = lat > 0 ? -1 : 1;
                _to.x = dx + dz * s * k;
                _to.z = dz - dx * s * k;
                const l = Math.hypot(_to.x, _to.z);
                dx = _to.x / l;
                dz = _to.z / l;
              }
              speed = Math.min(dist / Math.max(dt, 1e-3), crowd.pace * (0.85 + 0.3 * ((i * 0.618) % 1)));
              freeX[i] += dx * speed * dt;
              freeZ[i] += dz * speed * dt;
              going = 1;
              walkFace[i] = Math.atan2(dx, dz);
            }
          }
          x = freeX[i];
          z = freeZ[i];
          walkAmt[i] += (going - walkAmt[i]) * (1 - Math.exp(-dt * 3));
          move = Math.max(move, walkAmt[i]);
          // standing, they turn to the light, each not quite square to it
          const want = walkAmt[i] > 0.5 ? walkFace[i] : crowd.faceTo ? Math.atan2(crowd.faceTo.x - x, crowd.faceTo.z - z) + (st.seed - 0.5) * 0.7 : face;
          // (no faster than somebody just woken turns)
          turned[i] += Math.max(-1.9 * dt, Math.min(1.9 * dt, Math.atan2(Math.sin(want - turned[i]), Math.cos(want - turned[i])) * (1 - Math.exp(-dt * 2))));
          face += Math.atan2(Math.sin(turned[i] - face), Math.cos(turned[i] - face)) * awake;
          if (walkAmt[i] < 0.5) st.look = crowd.faceTo;
          // and some of them, now and then, at the one who carried it to them
          const px = playerPos.x - x, pz = playerPos.z - z;
          if (px * px + pz * pz < 90 && st.seed < 0.6 && Math.sin(t * 0.5 + st.seed * 30) > (px * px + pz * pz < 12 ? -0.5 : 0.35)) st.look = _eyeAt;
          // (the first thing those near by see, waking, is who brought the light; then the light)
          const since = t - wakeAt[i];
          if (px * px + pz * pz < 330 && (since < 4.4 + 2.5 * st.seed || (crowd.meet && st.seed < 0.8))) st.look = _eyeAt;
        } else if (i > 0) turned[i] = face;
        if (i === 0) {
          const c = companion;
          if (awake > 0) {
            if (cutAt[0] > t) this.cut(0, awake > 0.5 ? t - 100 : t); // (already awake at a later chapter's start: no thread)
            if (!c.free) c.free = new THREE.Vector3(x, 0, z);
            if (awake > 0.95) leadOn(c, dt, playerPos, seen, solids);
            else {
              // she comes to herself where she stands, and turns to see who is there
              const to = Math.atan2(playerPos.x - c.free.x, playerPos.z - c.free.z);
              const k = smooth(0.25, 0.8, awake) * (1 - Math.exp(-dt * 1.8));
              c.facing += Math.atan2(Math.sin(to - c.facing), Math.cos(to - c.facing)) * k;
            }
            x = c.free.x;
            z = c.free.z;
            face = c.facing;
            speed = c.step;
            move = c.walking;
            const dp = Math.hypot(playerPos.x - x, playerPos.z - z);
            // standing she looks at the player; walking, where she goes, with a look round to them now and then
            if (dp < 30 && (c.walking < 0.4 || Math.sin(t * 0.7) > 0.45)) st.look = _eyeAt;
            const f = t - cutAt[0];
            // her thread, coming down round her, touches the water
            if (f > 0.7 && f < 3.2 && Math.random() < dt * 4) steps.push([x + (Math.random() - 0.5) * 1.6, z + (Math.random() - 0.5) * 1.6 - f * 0.6]);
          } else c.facing = face;
          st.inner = 0.3 + 0.06 * Math.sin(t * 1.6) + 0.45 * c.waking * (1 - awake) + 0.5 * awake;
          // (above 1 it is gold: a hint of it always, plainly once she is the one to find, and your light climbs it before it parts)
          c.goldness = (c.goldness ?? 0) + ((c.sought ? 0.5 : 0) - (c.goldness ?? 0)) * (1 - Math.exp(-dt * 0.7));
          talpha[0] = 1.3 + Math.max(c.goldness, 0.6 * c.waking);
        }
        const ground = heightAt(x, z);
        const land = Math.max(ground, groundAt ? groundAt(x, z) : 0, 0);
        const y = land - SINK * (1 - smooth(0, 0.06, land)); // they wade; on a bank they stand on it
        if (i === 0) companion.pos.set(x, land, z);
        positions[i * 2] = x;
        positions[i * 2 + 1] = z;
        st.x = x;
        st.y = y;
        st.z = z;
        st.water = 0;
        st.face = face;
        st.speed = speed;
        st.awake = awake;
        st.move = move;
        const before = st.phase;
        // (the companion keeps up with the player by longer steps, not by pattering)
        st.phase += (speed * dt) / (CYCLE * st.size * (i ? 1 : 1 + 0.35 * smooth(1, 2.6, speed) + 0.45 * smooth(2.6, 4.4, speed)));
        const hide = hidden[i] ? 0 : 1;
        const fx = Math.sin(face);
        const fz = Math.cos(face);
        // each footfall within sight of the player touches the water
        const fall = Math.floor(st.phase * 4 + STEP_AT);
        if (fall !== Math.floor(before * 4 + STEP_AT)) {
          const dxp = x - playerPos.x, dzp = z - playerPos.z;
          if (move > 0.3 && land < 0.02 && dxp * dxp + dzp * dzp < 34 * 34) {
            const side = fall % 2 ? 0.1 : -0.1;
            steps.push([x + fz * side + fx * 0.3, z - fx * side + fz * 0.3]);
          }
        }
        if (st.phase > 1000) st.phase -= 1000;

        // the crown of the head, as the pictures have it (a body near by sets it exactly: tieThread)
        const K = imp?.crowns[i % 2] ?? FALLBACK;
        const kf = (K[0] + (K[2] - K[0]) * awake) * st.size, ky = (K[1] + (K[3] - K[1]) * awake) * st.size;
        head[i * 3] = x + fx * kf;
        head[i * 3 + 1] = y + ky;
        head[i * 3 + 2] = z + fz * kf;

        if (imp) {
          // the same walker as a picture: where, which way, which step, asleep or awake
          imp.iPos.setXYZW(i, x, y, z, face);
          imp.iAnim.setXYZW(i, st.phase * 2, awake, move, i % 2);
          imp.iTone.setXYZW(i, st.tone, hide * st.size, i % 4 > 1 ? 1 : 0, st.gold);
        } else {
          // the simple turned figures: only posed when they are the ones on show
          const swing = st.phase * Math.PI * 4;
          dummy.rotation.order = 'YXZ';
          dummy.scale.set(hide, hide, hide);
          dummy.position.set(x, y, z);
          dummy.rotation.set(0.07 * (1 - awake), face, 0);
          dummy.updateMatrix();
          bodies.setMatrixAt(i, dummy.matrix);
          const lean = 0.07 + 0.09 * (1 - awake);
          dummy.position.set(x + fx * lean, y + 1.665 - 0.03 * (1 - awake), z + fz * lean);
          dummy.rotation.set(0.55 * (1 - awake) - 0.12 * awake, face, 0);
          dummy.updateMatrix();
          heads.setMatrixAt(i, dummy.matrix);
          hairs.setMatrixAt(i, dummy.matrix);
          for (let s = 0; s < 2; s++) {
            const side = s ? 1 : -1;
            dummy.position.set(x + fz * side * 0.235 + fx * 0.04, y + 1.37, z - fx * side * 0.235 + fz * 0.04);
            dummy.rotation.set(Math.sin(swing + (s ? Math.PI : 0)) * 0.16 * move - 0.05, face, side * 0.07);
            dummy.updateMatrix();
            arms.setMatrixAt(i * 2 + s, dummy.matrix);
          }
        }

        if (i === 0) {
          // from far off a point of warmth, near by next to nothing (the light is in the body then)
          const dp = Math.hypot(playerPos.x - x, playerPos.z - z);
          const flare = companion.waking * (1 - awake) + st.gold;
          const facing = ((playerPos.x - x) * fx + (playerPos.z - z) * fz) / Math.max(dp, 0.1), sought = companion.goldness ?? 0;
          const toP = Math.max(Math.min(0.3, dp * 0.02), facing < 0.2 ? 0.68 * sought : 0); // (sought, it shines through the linen on her back too)
          seed.position.set(x + fx * 0.12 + ((playerPos.x - x) / Math.max(dp, 0.1)) * toP, y + 1.36, z + fz * 0.12 + ((playerPos.z - z) / Math.max(dp, 0.1)) * toP);
          // (her own body hides it from behind; from far off it shows all the same, or nobody would find her)
          const open = Math.max(smooth(-0.1, 0.7, facing), 0.75 * smooth(9, 24, dp), 1.3 * sought * smooth(1.5, 4, dp));
          seed.material.opacity = (0.95 * smooth(3.5, 16, dp) + 0.22 * flare + 0.5 * sought) * open * (0.92 + 0.08 * Math.sin(t * 1.6));
          seed.scale.setScalar(0.42 + dp * 0.036 + 0.3 * flare);
          pool.visible = land < 0.02 && dp < 26 && !hidden[0];
          pool.position.set(x + fx * 0.42, 0.012, z + fz * 0.42);
          pool.material.color.setRGB(1, 0.6, 0.26, THREE.LinearSRGBColorSpace).multiplyScalar(0.1 * st.inner * smooth(26, 9, dp));
        }
      }
      if (imp) walkFar(dt);
      if (imp) imp.iPos.needsUpdate = imp.iAnim.needsUpdate = imp.iTone.needsUpdate = true;
      else bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = hairs.instanceMatrix.needsUpdate = arms.instanceMatrix.needsUpdate = true;
      headAttr.needsUpdate = true;
      alphaAttr.needsUpdate = true;
    },
  };
};
