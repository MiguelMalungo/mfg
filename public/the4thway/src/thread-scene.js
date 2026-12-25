import * as THREE from 'three';
import { createWater } from './water.js';
import { latticeTexture } from './lattice.js';
import { fieldOfView } from './lens.js';

/*
 * The thread is cut. After the last mask: still water under the moon, and in it, among other sleepers, the one who
 * has carried the lantern. No words. Five shots, each through a long lens:
 *
 *   A  from behind her: they all stand with their heads bowed, and from every crown a thread runs to the moon
 *   B  her face, in the moon's light: the eyes open, the head comes up, she finds the thread and follows it
 *   C  what she sees: her own thread, going up to the moon among the others. It parts
 *   D  close, from her side: the loose end comes down past her face; a warmth begins in her breast, and she looks down
 *      at it
 *   E  the first shot again: they all stand with their heads bowed, and from every crown a thread runs to the moon.
 *      From hers there is none, her head is up, and the light on the water before her is her own
 *
 * Her thread is a real cord once it is cut (a chain of points with weight, that lies on her head and shoulders and
 * floats). All threads are drawn as ribbons that are never thinner than a pixel.
 */

const CORD = 64; // points of a thread
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

const WATER = 0.98; // she stands in it to the waist
const MOON = V(0, 14.6, -62), MOON_R = 9.6;
const SHOT = { B: 4.4, C: 9.0, D: 12.0, E: 16.6 };
const CUT = 10.4;
export const SCENE_CUT = CUT;
export const SCENE_END = 20.0; // then the card between two levels lies over the picture

/** Threads as ribbons turned to the eye: count threads of CORD points. set(k, i, point, alpha), then ship(). */
const ribbons = (count, view) => {
  const n = count * CORD * 2;
  const a = new Float32Array(n * 3), b = new Float32Array(n * 3), l = new Float32Array(n * 3), idx = [];
  for (let k = 0; k < count; k++)
    for (let i = 0; i < CORD; i++) {
      const v = (k * CORD + i) * 2;
      l[v * 3] = -1;
      l[v * 3 + 3] = 1;
      if (i) idx.push(v - 2, v - 1, v, v, v - 1, v + 1);
    }
  const geo = new THREE.BufferGeometry();
  const A = new THREE.BufferAttribute(a, 3).setUsage(THREE.DynamicDrawUsage), B = new THREE.BufferAttribute(b, 3).setUsage(THREE.DynamicDrawUsage), L = new THREE.BufferAttribute(l, 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', A);
  geo.setAttribute('next', B);
  geo.setAttribute('look', L); // which edge, how bright, metres along
  geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: { view, time: { value: 0 }, bright: { value: 1 }, wide: { value: 0.0011 }, warm: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec3 next; attribute vec3 look; uniform vec2 view; uniform float wide; varying float vA; varying float vS; varying float vE; varying float vHalf;
      void main() {
        vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0), b = projectionMatrix * modelViewMatrix * vec4(next, 1.0);
        vec2 way = normalize((b.xy / max(b.w, 0.02) - a.xy / max(a.w, 0.02)) * view + vec2(1e-5, 1e-4));
        float px = wide * projectionMatrix[1][1] * 0.5 * view.y / max(a.w, 0.05), least = 1.2 * mix(1.0, view.y / 900.0, 0.5);
        vHalf = clamp(px, least, 3.4 * view.y / 900.0) * 0.5;
        vA = look.y * clamp(px / least, 0.42, 1.0);
        vS = look.z;
        vE = look.x * (vHalf * 5.0 + 1.0);
        a.xy += vec2(-way.y, way.x) * vE * 2.0 / view * a.w;
        gl_Position = a;
      }`,
    fragmentShader: /* glsl */ `
      uniform float time; uniform float bright; uniform float warm; varying float vA; varying float vS; varying float vE; varying float vHalf;
      void main() {
        float e = abs(vE);
        float core = 1.0 - smoothstep(vHalf - 0.6, vHalf + 0.6, e);
        float air = max(1.0 - e / (vHalf * 5.0 + 1.0), 0.0);
        // light catches it and runs up it, toward the moon
        float run = pow(0.5 + 0.5 * sin(vS * 1.1 - time * 2.4), 26.0);
        vec3 col = mix(vec3(0.76, 0.86, 1.0), vec3(1.0, 0.74, 0.4), warm);
        gl_FragColor = vec4(col * (core * (0.95 + 1.5 * run) + air * air * air * (0.10 + 0.22 * run)) * vA * bright, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.layers.set(1); // (not in the water's mirror: a hair-thin line in a ripple is a scribble)
  mesh.renderOrder = 6;
  mesh.onBeforeRender = (r) => {
    const rt = r.getRenderTarget();
    if (rt) view.value.set(rt.width, rt.height);
    else r.getDrawingBufferSize(view.value);
  };
  return {
    mesh,
    mat,
    set(k, i, p, alpha, s) {
      const v = (k * CORD + i) * 2;
      for (const o of [v, v + 1]) {
        a[o * 3] = p.x;
        a[o * 3 + 1] = p.y;
        a[o * 3 + 2] = p.z;
        l[o * 3 + 1] = alpha;
        l[o * 3 + 2] = s;
      }
      if (i) for (const o of [v - 2, v - 1]) (b[o * 3] = p.x), (b[o * 3 + 1] = p.y), (b[o * 3 + 2] = p.z);
      if (i === CORD - 1) for (const o of [v, v + 1]) (b[o * 3] = 2 * p.x - a[(v - 2) * 3]), (b[o * 3 + 1] = 2 * p.y - a[(v - 2) * 3 + 1]), (b[o * 3 + 2] = 2 * p.z - a[(v - 2) * 3 + 2]);
    },
    ship() {
      A.needsUpdate = B.needsUpdate = L.needsUpdate = true;
    },
  };
};

/** Where a thread runs, s metres from a crown. */
const _to = V();
const alongThread = (crown, s, L, out) => {
  _to.copy(MOON).setY(MOON.y + 3).sub(crown);
  const k = s / L;
  out.copy(crown).addScaledVector(_to, k);
  out.y += 0.1 * (1 - Math.exp(-s * 2)) * (1 - k) - 0.5 * k * (1 - k); // (drawn tight: it hardly hangs)
  return out;
};
const metres = (i, L) => L * Math.pow(i / (CORD - 1), 2.6); // short pieces at the head

export const buildCutscene = ({ scene, normalMap }) => {
  const LOW = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  const C = V(1500, 0, 420);
  const g = new THREE.Group();
  g.name = 'thread scene';
  g.position.copy(C);
  g.visible = false;

  /* the night: haze low down, brightest under the moon, and thin cloud drifting before it */
  const nightMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, // (it writes its depth, or the plain's sky would be drawn over it)
    uniforms: { time: { value: 0 }, lattice: { value: latticeTexture() }, moonDir: { value: V() }, moonlight: { value: 1 }, warm: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      varying vec3 vP; uniform float time; uniform sampler2D lattice; uniform vec3 moonDir; uniform float moonlight; uniform float warm;
      float n(vec2 p) { vec2 i = floor(p), f = p - i; return texture2D(lattice, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0).r; }
      float fbm(vec2 p) { return n(p) * 0.5 + n(p * 2.1 + 3.1) * 0.27 + n(p * 4.3 + 7.7) * 0.15 + n(p * 8.9 + 1.3) * 0.08; }
      void main() {
        vec3 d = normalize(vP - cameraPosition);
        float up = max(d.y, 0.0), md = max(dot(d, moonDir), 0.0);
        vec2 uv = d.xz / (up + 0.3);
        float c = fbm(uv * 1.3 + vec2(time * 0.006, 0.0) + n(uv * 0.7) * 0.8);
        float az = d.x * 5.0 + (d.z > 0.0 ? 17.0 : 0.0);
        float bank = 0.7 + 0.6 * n(vec2(az + time * 0.01, up * 9.0));
        vec3 col = mix(vec3(0.0085, 0.0112, 0.0155), vec3(0.0030, 0.0042, 0.0062), pow(up, 0.5));
        col += vec3(0.034, 0.042, 0.052) * exp(-up * 9.0) * bank * (0.45 + 0.55 * smoothstep(-0.4, 1.0, md));
        // the moon in the haze: close and wide, broken by the cloud
        vec3 halo = vec3(0.62, 0.74, 0.92) * (pow(md, 260.0) * 0.12 + pow(md, 40.0) * 0.075 + pow(md, 8.0) * 0.03);
        col += halo * (0.55 + 0.75 * c) * moonlight;
        col *= 0.8 + 0.4 * smoothstep(0.35, 0.7, c);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const night = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 20), nightMat);
  night.renderOrder = 4;
  g.add(night);

  /* the moon, with the plain's own face (its picture arrives after the page has opened, so the uniform is shared) */
  const ofPlain = scene.getObjectByName('moon');
  const moonMat = ofPlain.material.clone();
  moonMat.uniforms.map = ofPlain.material.uniforms.map;
  moonMat.uniforms.haze = ofPlain.material.uniforms.haze;
  const moon = new THREE.Mesh(new THREE.SphereGeometry(MOON_R, 64, 40), moonMat);
  moon.position.copy(MOON);
  moon.rotation.copy(ofPlain.rotation);
  moon.renderOrder = 5;
  g.add(moon);

  /* the water: black glass; her rings, and the fallen thread's, cross it */
  const water = createWater({ geometry: new THREE.CircleGeometry(108, 48), normalMap, mirrorSize: LOW ? 512 : 1344, mirrorHeight: LOW ? 512 : 768, margin: 5, deepColor: 0x020304, calm: 0.012, reflectBase: 0.1, reach: 9, sparkle: 0.2, ripples: true, rippleSize: 20, damp: 0.988, settle: 0.003 });
  water.mesh.position.y = WATER;
  water.mesh.renderOrder = 7;
  g.add(water.mesh);

  /* what wakes in her: one small warm lamp, dark until the thread is gone */
  const warm = new THREE.PointLight(0xffcf9c, 0, 9, 1.7);
  g.add(warm);

  /*
   * In the last shot you stand behind her, and her light is before her: it is seen in the haze over the water, round her,
   * the one warm thing in the picture. No edge to it, and thinner low down, where the water has its own of it.
   */
  const hazeMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { k: { value: 0 }, time: nightMat.uniforms.time, lattice: nightMat.uniforms.lattice },
    vertexShader: /* glsl */ `varying vec2 vP; void main() { vP = position.xy; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      varying vec2 vP; uniform float k; uniform float time; uniform sampler2D lattice;
      float n(vec2 p) { vec2 i = floor(p), f = p - i; return texture2D(lattice, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0).r; }
      void main() {
        float r2 = dot(vP, vP), near = exp(-r2 / 0.16), wide = exp(-r2 / 0.95);
        float drift = 0.6 + 0.8 * n(vP * vec2(1.7, 3.1) + vec2(time * 0.07, 3.0 - time * 0.03));
        vec3 col = vec3(1.0, 0.66, 0.36) * near * 0.62 + vec3(1.0, 0.47, 0.18) * wide * 0.38 * drift;
        gl_FragColor = vec4(col * k * smoothstep(1.7, 1.0, length(vP)) * smoothstep(-0.40, 0.15, vP.y), 1.0); // (nothing of it where it meets the water)
      }`,
  });
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), hazeMat);
  haze.frustumCulled = false;
  haze.renderOrder = 8;
  g.add(haze);

  const view = { value: new THREE.Vector2(1440, 900) };
  /* the others: where they stand [x, z, which body, turned by] */
  const OTHERS = [
    [-4.4, -4.9, 1, 0.12], [3.3, -6.2, 0, -0.2], [4.6, 3.0, 3, 0.1], [1.2, 8.5, 2, -0.12], [-3.0, -12.4, 3, 0.2], [-3.2, 9.5, 1, 0.1],
    ...(LOW ? [] : [[-4.4, 2.6, 1, 0.24], [6.8, 15, 0, -0.2], [7.4, -12.5, 2, 0.05], [-9.5, -13, 3, 0.1], [1.4, -19, 1, 0.15]]),
  ];
  const theirs = ribbons(OTHERS.length, view), hers = ribbons(2, view); // (hers: up to where it is cut, and from there on)
  g.add(theirs.mesh, hers.mesh);

  /* the instant it parts: a point of light, and a few sparks that drift down after it */
  const SPARK = 14;
  const sparkP = new Float32Array(SPARK * 3), sparkV = Array.from({ length: SPARK }, () => V());
  const sparkGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sparkP, 3));
  const sparkMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { view, k: { value: 0 } },
    vertexShader: /* glsl */ `uniform vec2 view; uniform float k; varying float vK; void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); float r = fract(float(gl_VertexID) * 0.618); vK = k * (0.3 + 0.7 * r); gl_Position = projectionMatrix * mv; gl_PointSize = clamp((0.004 + 0.008 * r) * projectionMatrix[1][1] * view.y / max(-mv.z, 0.05), 1.5, 12.0); }`,
    fragmentShader: /* glsl */ `varying float vK; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float a = max(1.0 - d, 0.0); gl_FragColor = vec4(vec3(0.85, 0.92, 1.0) * a * a * 2.4 * vK, 1.0); }`,
  });
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  sparks.frustumCulled = false;
  sparks.renderOrder = 8;
  g.add(sparks);
  const flashMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; uniform float k; void main() { float r = length(vUv), e = max(1.0 - r, 0.0); gl_FragColor = vec4(vec3(0.8, 0.9, 1.0) * k * (e * e * e * e * 0.8 + exp(-r * r * 300.0) * 5.0), 1.0); }`,
  });
  const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), flashMat);
  flash.frustumCulled = false;
  flash.renderOrder = 8;
  g.add(flash);
  scene.add(g);

  /* ── the figures ── */
  let she = null;
  const cast = [];
  const _pq = new THREE.Quaternion(), _iq = new THREE.Quaternion(), _q = new THREE.Quaternion(), _v = V(), _w = V(), _axis = V(), _u = V();
  const bend = (bone, axis, angle) => {
    if (!bone) return;
    bone.parent.getWorldQuaternion(_pq);
    _q.setFromAxisAngle(axis, angle);
    bone.quaternion.premultiply(_iq.copy(_pq).invert().multiply(_q).multiply(_pq));
    bone.updateMatrixWorld(true);
  };
  const body = (actor, x, z, face) => {
    let mesh = null;
    actor.obj.traverse((o) => o.isSkinnedMesh && (mesh = o));
    actor.obj.position.set(C.x + x, 0, C.z + z);
    actor.obj.rotation.set(0, face, 0);
    actor.show(false);
    const u = mesh.material.userData.u;
    u.waterY.value = WATER;
    // (no clip moves the eyes, so how they were scanned is kept here)
    const eyes = ['eye_l', 'eye_r'].filter((n) => actor.bones[n]).map((n) => [actor.bones[n], actor.bones[n].quaternion.clone()]);
    return { actor, x, z, face, u, eyes, crownIn: mesh.geometry.userData.crown, crown: V(), seed: Math.abs(x * 1.7 + z) };
  };
  /** One body as it stands now. bow: the head let down (1) or lifted (below 0); lids: shut 1, open 0; gaze: the eyes turned up, radians. */
  const stand = (B, t, dt, bow, lids, gaze = 0) => {
    for (const [bone, q] of B.eyes) bone.quaternion.copy(q);
    B.actor.update(t + B.seed * 3, dt, bow * 0.5);
    _axis.set(Math.cos(B.face), 0, -Math.sin(B.face));
    bend(B.actor.bones.eyelid_l, _axis, lids * 0.55);
    bend(B.actor.bones.eyelid_r, _axis, lids * 0.55);
    for (const [bone] of B.eyes) bend(bone, _axis, -gaze);
    B.crown.copy(B.crownIn).applyMatrix4(B.actor.bones.head.matrixWorld).sub(C);
  };

  /* ── her thread ── */
  const L = MOON.distanceTo(V(0, 1.7, 0)) - 6;
  const UP_TO = 1.7; // metres above her crown where it is cut
  const cord = Array.from({ length: CORD }, (_, k) => ({ k, p: V(), was: V() }));
  const dim = new Float32Array(CORD);
  let falling = false, wet = 0;
  const lay = () => {
    // the part below the cut, as it hangs before it is let go
    for (let i = 0; i < CORD; i++) {
      alongThread(she.crown, (UP_TO * i) / (CORD - 1), L, cord[i].p);
      // (it was drawn tight: let go, its end swings out before her, and the rest follows in one long curve)
      const k = i / (CORD - 1);
      cord[i].was.copy(cord[i].p).add(_w.set(-0.10 * k, -0.16 * k * k, 0.62 * k * k).multiplyScalar(0.008));
      dim[i] = 1;
    }
  };
  const REST = UP_TO / (CORD - 1);
  const fall = (dt, age) => {
    // small steps, a light cord in thick air
    const n = Math.max(1, Math.round(dt / 0.008)), h = dt / n;
    const head = _v.copy(she.crown).add(_w.set(0, -0.115, 0));
    for (let s = 0; s < n; s++) {
      for (let i = 0; i < CORD; i++) {
        const P = cord[i];
        const vx = (P.p.x - P.was.x) * 0.985, vy = (P.p.y - P.was.y) * 0.985, vz = (P.p.z - P.was.z) * 0.985;
        P.was.copy(P.p);
        const air = Math.sin(age * 1.7 + i * 0.16) * 0.5 + Math.sin(age * 0.9 - i * 0.07) * 0.5;
        // (let go, it snakes on its way down, as a hair does)
        const curl = 0.3 + 0.9 * Math.min(1, age * 0.8);
        P.p.x += vx + (air * 0.34 + curl * Math.sin(i * 0.31 - age * 2.1)) * h * h;
        P.p.y += vy - 1.5 * h * h;
        P.p.z += vz + (-0.25 + 0.3 * Math.cos(age * 1.3 + i * 0.11) + 0.8 * curl * Math.cos(i * 0.23 - age * 1.6)) * h * h; // (it comes down before her, on the moon's side)
      }
      // it lets go of the crown a moment after it is cut
      if (age < 0.9) cord[0].p.copy(she.crown);
      for (let k = 0; k < 10; k++)
        for (let i = 1; i < CORD; i++) {
          const a = cord[i - 1].p, b = cord[i].p;
          const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
          const m = (0.5 * (d - REST)) / d;
          a.x += dx * m; a.y += dy * m; a.z += dz * m;
          b.x -= dx * m; b.y -= dy * m; b.z -= dz * m;
        }
      for (const P of cord) {
        // her head and shoulders carry it; the water stops it
        for (const [c, r] of [[head, 0.15], [_w.set(she.x - 0.09, 1.36, she.z), 0.16], [_u.set(she.x + 0.09, 1.36, she.z), 0.16]]) {
          const dx = P.p.x - c.x, dy = P.p.y - c.y, dz = P.p.z - c.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d < r && d > 1e-5) P.p.set(c.x + (dx / d) * r, c.y + (dy / d) * r, c.z + (dz / d) * r), P.was.lerp(P.p, 0.25);
        }
        if (P.p.y < WATER + 0.004) {
          if (P.was.y > WATER + 0.01 && wet++ % 4 === 0) water.drop(C.x + P.p.x, C.z + P.p.z, 0.09, 0.5);
          P.p.y = WATER + 0.004;
          P.was.lerp(P.p, 0.12);
          // it spreads out as it settles, instead of lying in a heap
          const ox = P.p.x - she.x, oz = P.p.z - she.z, o = Math.hypot(ox, oz) || 1;
          P.p.x += ((ox / o) * 0.12 + Math.sin(P.k * 0.35) * 0.1) * h;
          P.p.z += ((oz / o) * 0.12 + Math.cos(P.k * 0.27) * 0.1) * h;
        }
      }
    }
  };

  let t0 = -1, shot = '';
  const at = V(), to = V();
  const api = {
    centre: C,
    /** Everything of the scene: shown from start() to stop(). */
    group: g,
    waterObj: water,
    /** The moonlight and the night's own, for world.js; the eye's focus, for main.js. */
    moonlight: 2.4,
    fill: 0.16,
    focus: 8,
    cutAt: CUT,
    endAt: SCENE_END,
    /** people: people.js. She is the grey-haired one; the others are whoever there is. */
    cast(people) {
      const add = (v, x, z, face) => {
        const actor = people.makeActor(v);
        scene.add(actor.obj); // (in the scene, not on the plain)
        return body(actor, x, z, face);
      };
      she = add(2, 0, 0, Math.PI);
      for (const [x, z, v, turn] of OTHERS) cast.push(add(v, x, z, Math.PI + turn));
    },
    get active() {
      return t0 >= 0;
    },
    start() {
      t0 = 0;
      shot = '';
      falling = false;
      wet = 0;
      g.visible = true;
      she?.actor.show(true);
      cast.forEach((B, k) => {
        B.actor.show(true);
        stand(B, 0, 0.5, 0.85 + 0.12 * Math.sin(B.seed * 5), 1);
        for (let i = 0; i < CORD; i++) {
          const s = metres(i, L), a = (0.5 + 0.3 * Math.exp(-s * 0.3)) * (1 - smooth(0.9, 1, i / (CORD - 1)));
          theirs.set(k, i, alongThread(B.crown, s, L, _v), a, s + k * 1.9);
        }
      });
      theirs.ship();
      sparkMat.uniforms.k.value = flashMat.uniforms.k.value = 0;
      moonMat.uniforms.tint.value = moonMat.uniforms.fade.value = 0;
    },
    stop(camera) {
      t0 = -1;
      g.visible = false;
      she?.actor.show(false);
      for (const B of cast) B.actor.show(false);
      if (camera) (camera.fov = fieldOfView(camera.aspect)), camera.updateProjectionMatrix();
    },
    /** Moves the camera; returns the elapsed time. */
    update(t, dt, camera) {
      if (t0 < 0 || !she) return t0 < 0 ? -1 : (t0 += dt);
      t0 += dt;
      const age = t0 - CUT;
      /* what she does: asleep; the lids part, the head comes up; the gaze goes on up the thread; freed, it comes down again */
      const woken = smooth(SHOT.B + 0.9, SHOT.B + 3.9, t0), after = smooth(SHOT.D + 2.2, SHOT.D + 5.2, t0);
      const bow = 0.95 - 1.3 * woken + 0.29 * after;
      const lids = 1 - smooth(SHOT.B + 0.7, SHOT.B + 1.9, t0) * (1 - 0.12 * after) + 0.9 * Math.exp(-(((t0 - SHOT.D - 1.7) / 0.09) ** 2));
      stand(she, t0, dt, bow, Math.min(1, lids), 0.2 * smooth(SHOT.B + 1.9, SHOT.B + 3.4, t0) * (1 - after));
      for (const B of cast) stand(B, t0, dt, 0.85 + 0.12 * Math.sin(B.seed * 5), 1);

      /* the thread */
      if (age >= 0 && !falling) {
        falling = true;
        lay();
        const at = cord[CORD - 1].p;
        for (let i = 0; i < SPARK; i++) {
          at.toArray(sparkP, i * 3);
          const a = Math.random() * 6.283, up = Math.random() * 1.7 - 0.7, q = 0.03 + 0.24 * Math.random() ** 1.6;
          sparkV[i].set(Math.cos(a) * q, up * q, Math.sin(a) * q);
        }
        flash.position.copy(at);
      }
      if (falling) {
        fall(dt, age);
        hers.mat.uniforms.bright.value = 0.66 + 1.39 * Math.exp(-age * 1.2); // (the light that ran up it has gone out of it)
        const left = 1 - smooth(5.6, 8.4, age);
        for (let i = 0; i < CORD; i++) {
          // (lying on the water it is only a glimmer)
          dim[i] += ((cord[i].p.y < WATER + 0.02 ? 0.3 : 1) - dim[i]) * (1 - Math.exp(-dt * 2.5));
          hers.set(0, i, cord[i].p, left * dim[i], i * REST);
        }
        // the rest of it springs away upward, and its light goes out
        const gone = 0.5 * 26 * age * age;
        for (let i = 0; i < CORD; i++) {
          const s = UP_TO + gone + metres(i, Math.max(0.01, L - UP_TO - gone));
          alongThread(she.crown, Math.min(s, L), L, _v);
          const q = s - UP_TO - gone, loose = Math.exp(-q * 0.6) * Math.min(1, age * 3) * 0.055;
          _v.x += Math.sin(q * 2.6 - age * 6) * loose;
          _v.z += Math.cos(q * 2.1 - age * 5) * loose;
          hers.set(1, i, _v, Math.max(0, 1 - age * 0.75) * (1 - s / L), s);
        }
        // (a glint where it parts, no more: it is a quiet thing)
        sparkMat.uniforms.k.value = 0.6 * Math.max(0, 1 - age / 2.2);
        flashMat.uniforms.k.value = Math.exp(-age * 6) * 0.5;
        for (let i = 0; i < SPARK; i++) {
          const v = sparkV[i].multiplyScalar(Math.exp(-dt * 1.6));
          v.y -= dt * 0.22;
          sparkP[i * 3] += v.x * dt;
          sparkP[i * 3 + 1] += v.y * dt;
          sparkP[i * 3 + 2] += v.z * dt;
        }
        sparkGeo.attributes.position.needsUpdate = true;
      } else {
        for (let i = 0; i < CORD; i++) {
          const s = metres(i, L);
          hers.set(0, i, alongThread(she.crown, s, L, _v), 1 - 0.45 * smooth(0, 30, s) - 0.5 * smooth(0.88, 1, i / (CORD - 1)), s);
          hers.set(1, i, _v, 0, 0);
        }
        // (it draws tight just before)
        hers.mat.uniforms.bright.value = 1.15 + 0.9 * smooth(CUT - 0.9, CUT, t0);
      }
      hers.ship();
      theirs.mat.uniforms.time.value = hers.mat.uniforms.time.value = t0;

      /* the light: the moon lets go of her, and her own begins */
      const own = smooth(SHOT.D + 1.0, SHOT.D + 4.2, t0), beat = 0.9 + 0.1 * Math.sin(t0 * 2.6);
      const pale = smooth(SHOT.D + 0.4, SHOT.E + 0.6, t0);
      moonMat.uniforms.gain.value = 0.8 - 0.16 * pale;
      nightMat.uniforms.moonlight.value = 1 - 0.3 * pale;
      nightMat.uniforms.time.value = t0;
      api.moonlight = 3.5 - 1.3 * pale;
      she.u.inner.value = 0.6 * own * beat;
      she.actor.bones.spine_03.getWorldPosition(she.u.heart.value);
      she.u.heart.value.add(_v.set(Math.sin(she.face) * 0.1, 0.03, Math.cos(she.face) * 0.1));
      warm.position.set(she.x + 0.16, WATER + 0.34, she.z - 0.55);
      warm.intensity = 0.78 * own * beat;
      const last = t0 >= SHOT.E ? 1 : 0;
      water.setLamp(_v.set(C.x + she.x, WATER + 0.3 + 0.2 * last, C.z + she.z - 0.3 - 0.25 * last), _color.setRGB(0.15, 0.078, 0.028).multiplyScalar(own * beat * (1 + 1.6 * last)));
      haze.position.set(she.x, WATER + 0.42, she.z - 0.6);
      hazeMat.uniforms.k.value = 0.34 * own * beat * last;

      /* the camera. w, h: metres of the picture that must be seen at her, from side to side and up and down */
      const tall = camera.aspect < 1;
      let w, h, name;
      const P = she.crown;
      if (t0 < SHOT.B) {
        name = 'A';
        const k = smooth(-1, SHOT.B + 1, t0);
        at.set((tall ? 0.45 : 0.75) - 0.35 * k, 1.62, 8.6 - 1.5 * k);
        to.set(tall ? 0.3 : 0, 2.55, 0);
        h = 3.9 - 0.45 * k;
        w = 3.3;
      } else if (t0 < SHOT.C) {
        name = 'B';
        const k = smooth(SHOT.B - 1, SHOT.C + 0.5, t0);
        at.set(-1.95 + 0.2 * k, 1.3 + 0.1 * k, -2.35 + 0.3 * k); // (well to one side of the moonlight, so that it models her)
        to.set(P.x + 0.02, 1.56 + 0.04 * k, 0);
        h = 0.98 - 0.16 * k;
        w = 0.62;
      } else if (t0 < SHOT.D) {
        name = 'C';
        const k = (t0 - SHOT.C) / (SHOT.D - SHOT.C);
        // (over her shoulder, from one side: so the thread crosses the dark between her and the moon, and parts there)
        at.set((tall ? 0.5 : 1.15) - 0.08 * k, 1.86 + 0.05 * k, 2.35 - 0.2 * k);
        to.set(tall ? 0.15 : 0.11, 2.3, -2.54);
        h = 1.6;
        w = tall ? 1.1 : 1.5;
      } else if (t0 < SHOT.E) {
        name = 'D';
        // (from her side, and slowly nearer: the moon on her brow first, then, as it lets go of her, her own light)
        const k = smooth(SHOT.D - 1, SHOT.E + 0.5, t0);
        at.set(-1.92, 1.42 + 0.02 * k, -1.62);
        to.set(P.x + 0.03, 1.59, -0.04);
        h = 0.60 - 0.10 * k;
        w = 0.44 - 0.05 * k;
      } else {
        name = 'E';
        const k = smooth(SHOT.E - 2, SCENE_END + 6, t0);
        at.set((tall ? 0.35 : 0.62) + 0.3 * k, 1.75 + 0.75 * k, 7.0 + 2.6 * k);
        to.set(tall ? 0.2 : 0, tall ? 2.62 + 0.25 * k : 2.4 + 0.5 * k, 0); // (the water before her stays in the picture)
        h = 3.75 + 1.4 * k;
        w = 3.0 + 0.5 * k;
      }
      const d = at.distanceTo(_v.set(P.x, at.y, P.z));
      camera.fov = (Math.atan(Math.max(h, w / camera.aspect) / 2 / d) * 360) / Math.PI;
      camera.position.copy(at).add(C);
      camera.lookAt(to.add(C));
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
      nightMat.uniforms.moonDir.value.copy(MOON).add(C).sub(camera.position).normalize();
      api.focus = d;
      api.cutTo = name !== shot; // (a new shot: nothing of the last one may linger)
      if (api.cutTo) {
        // (close to her there is only her: another's thread behind her head would look like her own, still tied)
        theirs.mesh.visible = name !== 'D';
        cast[2]?.actor.show(name !== 'D');
      }
      shot = name;
      return t0;
    },
  };
  return api;
};
const _color = new THREE.Color();
