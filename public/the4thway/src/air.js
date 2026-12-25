import * as THREE from 'three';
import { rng } from './textures.js';

/*
 * What moves in the forest's air: spores that drift in the light, a few fireflies that wander and wink, leaves that come
 * down and lie on the water, and drops from the branches, each with its ring. All of it is close round the eye (it goes
 * with you), so a little is enough.
 */
const BOX = 26; // metres: the cube of air round the eye that holds the spores

/** Small lights, as flat quads that face the eye. seeds: how many; glow(time) moves them in the shader. */
const lights = (n, seed, glowTex, vertex, uniforms) => {
  const r = rng(seed);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 2, 1, 3]);
  const s = new Float32Array(n * 4);
  for (let i = 0; i < n * 4; i++) s[i] = r();
  geo.setAttribute('seed', new THREE.InstancedBufferAttribute(s, 4));
  geo.instanceCount = n;
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { ...uniforms, tex: { value: glowTex } },
    vertexShader: /* glsl */ `attribute vec4 seed; varying vec2 vQ; varying vec3 vCol;
      uniform float time; uniform vec3 treeAt; uniform vec3 chanOut; uniform float amount; uniform float burst;
      void main() {
        vec3 p; float size; vec3 tint; float a;
        ${vertex}
        vec4 mv = viewMatrix * vec4(p, 1.0);
        float d = -mv.z;
        float s = max(size, d * 0.0013); // never finer than a pixel or so: then it is fainter instead
        a *= (size / s) * (size / s) * smoothstep(0.8, 3.2, d);
        vCol = tint * a;
        vQ = position.xy;
        gl_Position = a > 0.002 ? projectionMatrix * (mv + vec4(position.xy * s, 0.0, 0.0)) : vec4(0.0, 0.0, 9.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `varying vec2 vQ; varying vec3 vCol;
      void main() { float d = dot(vQ, vQ); if (d > 1.0) discard; float k = exp(-d * 9.0) * 1.2 + exp(-d * 2.6) * 0.22 * (1.0 - d); gl_FragColor = vec4(vCol * k, 1.0); }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  return mesh;
};

export const buildAir = ({ shared, glowTex, origin, out, across, chanW, lite }) => {
  const group = new THREE.Group();
  group.name = 'air';
  const u = { time: shared.barkTime, treeAt: shared.treeAt, chanOut: shared.chanOut, amount: { value: 0 }, burst: { value: 0 } };
  const spores = lights(lite ? 90 : 230, 31, glowTex, /* glsl */ `
    // a block of drifting air that repeats: whatever leaves it on one side comes in on the other
    vec3 drift = vec3(time * 0.13 * (seed.w - 0.3), time * (0.05 + 0.1 * seed.w + 0.9 * burst), time * 0.1 * (seed.x - 0.5));
    vec3 cell = seed.xyz * vec3(${BOX}.0, 9.0, ${BOX}.0) + drift + vec3(sin(time * 0.4 + seed.w * 30.0), 0.0, cos(time * 0.33 + seed.x * 30.0)) * 0.5;
    p.xz = cameraPosition.xz + mod(cell.xz - cameraPosition.xz, ${BOX}.0) - ${BOX}.0 * 0.5;
    p.y = 0.15 + mod(cell.y, 9.0);
    size = 0.022 + 0.026 * seed.w * seed.w;
    vec2 q = p.xz - treeAt.xz;
    float edge = 1.0 - smoothstep(${BOX}.0 * 0.32, ${BOX}.0 * 0.5, max(abs(p.x - cameraPosition.x), abs(p.z - cameraPosition.z)));
    tint = mix(vec3(0.12, 0.8, 0.55), vec3(0.45, 0.95, 0.7), seed.z);
    a = edge * (0.35 + 0.65 * pow(0.5 + 0.5 * sin(time * (0.5 + seed.y) + seed.x * 40.0), 2.0)) * (0.8 + 1.8 * burst) * smoothstep(0.1, 0.7, p.y) * (1.0 - smoothstep(7.0, 9.0, p.y)) * amount;
  `, u);
  spores.name = 'spores';
  // fireflies: warm, slow, over the banks and the water's edge; each has a home, and winks in its own time
  const flies = lights(lite ? 26 : 54, 77, glowTex, /* glsl */ `
    float along = 12.0 + 84.0 * seed.x, side = seed.y < 0.5 ? -1.0 : 1.0;
    vec3 acr = vec3(chanOut.z, 0.0, -chanOut.x);
    p = treeAt + chanOut * along + acr * side * (3.2 + 6.5 * seed.z);
    p.y = 0.7 + 1.9 * seed.w;
    float w = time * (0.16 + 0.1 * seed.w) + seed.x * 60.0;
    p += vec3(sin(w * 1.7) + 0.5 * sin(w * 4.1), 0.45 * sin(w * 2.3) + 0.2 * sin(w * 5.3), cos(w * 1.3) + 0.5 * cos(w * 3.7)) * 1.1;
    size = 0.055;
    float wink = sin(time * (0.7 + 0.5 * seed.z) + seed.y * 50.0);
    tint = vec3(1.0, 0.78, 0.26) * 1.5;
    a = smoothstep(0.05, 0.7, wink) * amount * (1.0 - smoothstep(26.0, 48.0, length(p - cameraPosition)));
  `, u);
  flies.name = 'fireflies';
  group.add(spores, flies);

  /* leaves that come down */
  const LEAVES = lite ? 12 : 26;
  const lg = new THREE.PlaneGeometry(1, 1, 2, 2);
  lg.rotateX(-Math.PI / 2);
  const lp = lg.attributes.position;
  for (let i = 0; i < lp.count; i++) lp.setY(i, Math.abs(lp.getX(i)) * 0.5 - lp.getZ(i) * lp.getZ(i) * 0.5); // (folded along its rib)
  const leafMat = new THREE.MeshLambertMaterial({ color: 0xb98438, side: THREE.DoubleSide, alphaTest: 0.5, map: leafShape() });
  leafMat.defines = { LOCAL_LAMPS: '' };
  leafMat.emissive = new THREE.Color(0x0a0f08);
  const leaves = new THREE.InstancedMesh(lg, leafMat, LEAVES);
  leaves.frustumCulled = false;
  leaves.userData.noShadow = true;
  leaves.layers.set(1);
  leaves.name = 'falling leaves';
  group.add(leaves);
  const r = rng(9091);
  const L = Array.from({ length: LEAVES }, () => ({ x: 0, y: -1, z: 0, a: r() * 6.28, spin: (r() - 0.5) * 2.4, w: r() * 6.28, slow: 0.45 + r() * 0.4, rest: r() * 9, size: 0.08 + r() * 0.07 }));

  /* drops from the branches: a thread of water that falls, and its ring */
  const DROPS = lite ? 5 : 10;
  const dg = new THREE.PlaneGeometry(1, 1);
  const drops = new THREE.InstancedMesh(dg, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.32, 0.6, 0.52), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), DROPS);
  drops.frustumCulled = false;
  drops.layers.set(1);
  drops.name = 'drops';
  group.add(drops);
  const Q = Array.from({ length: DROPS }, () => ({ x: 0, y: -1, z: 0, v: 0, rest: 1 + r() * 7 }));

  const o = new THREE.Object3D(), rel = new THREE.Vector3();
  o.rotation.order = 'YXZ';
  /** A spot over the water of the channel, near the eye and mostly before it. */
  const over = (eye, look, wide) => {
    const ang = Math.atan2(look.x, look.z) + (r() - 0.5) * 2.4, d = 2.5 + r() * wide;
    const x = eye.x + Math.sin(ang) * d, z = eye.z + Math.cos(ang) * d;
    rel.set(x - origin.x, 0, z - origin.z);
    const a = rel.dot(out), c = rel.dot(across);
    const w = a < 12 ? 6 : chanW(Math.min(a, 96)) - 0.5, cc = Math.max(-w, Math.min(w, c));
    return [origin.x + out.x * a + across.x * cc, origin.z + out.z * a + across.z * cc];
  };
  const look = new THREE.Vector3();
  let burst = 0;
  return {
    group,
    /** The tree wakes: the spores rise like sparks. */
    wake() {
      burst = 1;
    },
    /** A little of the same, when a root has been crossed. */
    stir() {
      burst = Math.max(burst, 0.5);
    },
    /** here: 0 on the plain, 1 inside the wood (outside it, only the fireflies' far lights are left out too). */
    update(t, dt, camera, here, water) {
      u.amount.value = here;
      group.visible = here > 0.02;
      burst = Math.max(0, burst - dt * 0.11);
      u.burst.value = burst * burst;
      if (!group.visible || !camera || dt <= 0) return;
      const eye = camera.position;
      camera.getWorldDirection(look);
      L.forEach((f, i) => {
        if (f.y < 0.02) {
          if (f.y > -0.5) (water?.drop(f.x, f.z, 0.16, 0.8), (f.y = -1), (f.rest = 1 + r() * 6 * (1 - burst * 0.9)));
          f.rest -= dt;
          if (f.rest < 0) ([f.x, f.z] = over(eye, look, 13)), (f.y = 5.5 + r() * 4);
          o.scale.setScalar(0);
        } else {
          // it slides from side to side as it comes down, tipping with each slide
          f.w += dt * (1.5 + f.slow);
          const s = Math.sin(f.w);
          f.y -= dt * f.slow * (1.35 - 0.9 * s * s);
          f.x += Math.cos(f.a) * Math.cos(f.w) * dt * 0.75;
          f.z += Math.sin(f.a) * Math.cos(f.w) * dt * 0.75;
          o.position.set(f.x, Math.max(f.y, 0.02), f.z);
          o.rotation.set(Math.cos(f.w) * 0.75, f.a + t * f.spin, s * 0.5);
          o.scale.setScalar(f.size * 1.5);
        }
        o.updateMatrix();
        leaves.setMatrixAt(i, o.matrix);
      });
      leaves.instanceMatrix.needsUpdate = true;
      Q.forEach((q, i) => {
        if (q.y < 0) {
          if (q.y > -5) (water?.drop(q.x, q.z, 0.2, 1.1), (q.y = -9), (q.rest = 0.6 + r() * 6));
          q.rest -= dt;
          if (q.rest < 0) ([q.x, q.z] = over(eye, look, 9)), (q.y = 7 + r() * 3), (q.v = 0);
          o.scale.setScalar(0);
        } else {
          q.v += 9.8 * dt;
          q.y -= q.v * dt;
          o.position.set(q.x, q.y + 0.1, q.z);
          o.rotation.set(0, Math.atan2(eye.x - q.x, eye.z - q.z), 0);
          o.scale.set(Math.min(0.01, 0.002 * Math.hypot(eye.x - q.x, eye.z - q.z)), 0.03 + q.v * 0.013, 1);
        }
        o.updateMatrix();
        drops.setMatrixAt(i, o.matrix);
      });
      drops.instanceMatrix.needsUpdate = true;
    },
  };
};

/** A leaf's outline, with its ribs, as a picture of 64 points. */
function leafShape() {
  const S = 64, d = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const px = (x + 0.5) / S * 2 - 1, py = (y + 0.5) / S * 2 - 1, i = (y * S + x) * 4;
      const w = 0.62 * Math.pow(Math.max(0, 1 - py * py), 0.8) * (1 - 0.25 * py) * (1 + 0.07 * Math.sin(py * 31));
      const rib = Math.min(1, Math.abs(px) / 0.07) * 0.35 + 0.65, vein = 0.88 + 0.12 * Math.min(1, Math.abs(((py * 5 + Math.abs(px) * 3.4) % 1 + 1) % 1 - 0.5) * 5);
      d[i] = d[i + 1] = d[i + 2] = 255 * rib * vein;
      d[i + 3] = Math.abs(px) < w ? 255 : 0;
    }
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
