import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { drawScale, rng } from './textures.js';
import { AIR, FIRE_REACH, hall, inHall, withHall, HALL_AT } from './hall-stone.js';
import { createFlame, FLAME } from './flame.js';

/*
 * The fire in the middle of the hall: a bronze bowl of coals and charred wood on the dais, flames that really burn
 * (flame.js), sparks that climb in their draught, and the one lamp they throw. The lamp leans and dips with the flame,
 * and the piers and the masks throw its shadows on the walls, so they move. `burn` (1 to 0) is how much of it is left;
 * as it dies the bowl goes down into the dais, and the way through the last mask is open.
 */
export const buildFire = (g, { z, low }) => {
  const TOP = 0.96; // of the dais
  const bowl = new THREE.Group();
  g.add(bowl);
  const lathe = (pts, seg = 56) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
  const bronze = inHall(new THREE.MeshStandardMaterial({ color: 0x3e2c1d, metalness: 0.85, roughness: 0.42, envMapIntensity: 0.6, side: THREE.DoubleSide }), 'bronze-4', (sh, put) => {
    // hammered, dark in the hollows, worn bright on its edges; hot at the rim
    put(sh, '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float a = atan(vHallP.z + 16.0, vHallP.x); vec2 q = vec2(a * 9.0, vHallP.y * 13.0);
        vec2 e = vec2(0.35, 0.0); float h0 = hallN(q); vec2 dn = vec2(hallN(q + e.xy) - h0, hallN(q + e.yx) - h0) * 0.7;
        normal = normalize(normal + (viewMatrix * vec4(-sin(a) * dn.x, dn.y, cos(a) * dn.x, 0.0)).xyz); }`);
    put(sh, '#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor = clamp(0.3 + 0.4 * hallN(vHallP.xy * 5.0 + vHallP.z * 3.0), 0.2, 0.9);
      // the fire has blackened it within, and licked soot over the rim
      { float r0 = length(vHallP.xz - vec2(0.0, -16.0)), soot = smoothstep(1.03, 0.92, r0 + 0.10 * (hallN(vec2(atan(vHallP.z + 16.0, vHallP.x) * 5.0, 2.0)) - 0.5)) * smoothstep(1.70, 1.92, vHallP.y);
        diffuseColor.rgb *= 1.0 - 0.86 * soot; roughnessFactor = mix(roughnessFactor, 0.92, soot); }`);
    put(sh, '#include <opaque_fragment>', `{ float r = length(vHallP.xz - vec2(0.0, -16.0));
      vec3 wn = inverseTransformDirection(normal, viewMatrix);
      float within = smoothstep(1.02, 0.86, r) * step(1.62, vHallP.y) * smoothstep(0.1, 0.5, dot(wn.xz, -(vHallP.xz - vec2(0.0, -16.0)) / max(r, 0.1)) + max(wn.y, 0.0));
      // (right under it the flame is as wide as the bowl, not a point: it does not burn a white line on the rim)
      outgoingLight *= mix(0.32, 1.0, smoothstep(2.0, 1.2, vHallP.y));
      outgoingLight += vec3(1.0, 0.3, 0.06) * hallFire.w * (0.5 * within + 0.04 * smoothstep(1.95, 2.13, vHallP.y)); }
      #include <opaque_fragment>`);
  });
  const metal = new THREE.Mesh(
    lathe([[0.62, 0], [0.64, 0.05], [0.6, 0.1], [0.44, 0.13], [0.3, 0.22], [0.2, 0.36], [0.2, 0.42], [0.27, 0.46], [0.27, 0.5], [0.2, 0.54], [0.22, 0.6], [0.46, 0.67], [0.76, 0.8], [0.94, 0.97], [1.0, 1.12], [1.05, 1.15], [1.06, 1.18], [1.03, 1.2], [0.97, 1.18], [0.9, 1.0], [0.7, 0.86], [0, 0.8]]),
    bronze,
  );
  metal.name = 'fire bowl';
  metal.position.y = TOP;
  bowl.add(metal);
  bowl.position.z = z;

  /* what burns: coals, and half-burnt wood leaning together over them. Black skin, cracked, and the fire inside it */
  {
    const r = rng(611), at = new THREE.Object3D();
    const embers = (wood) => {
      const m = new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vP; varying vec3 vO; varying float vK;
          void main() { vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vP = w.xyz - vec3(${HALL_AT.toFixed(1)}, 0.0, 0.0); vO = position; vN = normalize(mat3(instanceMatrix) * normal); vK = fract(instanceMatrix[3].x * 17.3 + instanceMatrix[3].z * 9.1); gl_Position = projectionMatrix * viewMatrix * w; }`,
        fragmentShader: /* glsl */ `varying vec3 vN; varying vec3 vP; varying vec3 vO; varying float vK; ${AIR}
          void main() {
            vec3 n = normalize(vN);
            float breath = 0.72 + 0.4 * sin(hallTime * 1.3 + vK * 40.0) * sin(hallTime * 0.7 + vK * 23.0 + vP.x * 3.0);
            ${wood
              // charred wood splits into squares along and across its grain
              ? 'vec2 q = vec2(atan(vO.z, vO.x) * 2.6 + vK * 9.0, vO.y * 9.0 + 0.6 * hallN(vO.xz * 9.0 + vK * 7.0)); float a = abs(fract(q.x + 0.5 * floor(q.y) * 0.37) - 0.5), b = abs(fract(q.y) - 0.5), split = max(smoothstep(0.40, 0.5, a), smoothstep(0.36, 0.5, b)); float skin = hallN(q * 3.0), low = smoothstep(2.45, 2.02, vP.y + 0.15 * n.y);'
              // coal burns from its cracks, each side of a lump seen straight on (drawn on it from above, the cracks ran down its sides like hair)
              : `vec3 b = abs(vO); vec2 q = (b.y > max(b.x, b.z) ? vO.xz : b.x > b.z ? vO.zy : vO.xy) * 2.3 + vK * 40.0; q += 0.45 * (hallN(q * 1.7) - 0.5);
              vec2 cell = floor(q), at = q - cell; float d1 = 9.0, d2 = 9.0;
              for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c = vec2(float(i), float(j)), h = fract(sin((cell + c) * mat2(127.1, 311.7, 269.5, 183.3)) * 43758.5453); float d = length(c + h * 0.9 - at); if (d < d1) { d2 = d1; d1 = d; } else d2 = min(d2, d); }
              float split = smoothstep(0.16, 0.02, d2 - d1), skin = hallN(q * 3.1), low = smoothstep(0.62, -0.45, n.y + 0.5 * (skin - 0.5) + 0.7 * (vK - 0.5));`}
            float hot = clamp(low * (0.16 + 0.95 * split) * (0.5 + 0.85 * skin), 0.0, 1.2) * breath;
            // ash, grey, on what faces up; the flames' own light on the rest
            vec3 col = mix(vec3(0.013, 0.011, 0.010), vec3(0.13, 0.12, 0.115), 0.55 * smoothstep(0.35, 0.95, n.y + 0.5 * (skin - 0.5))) * (0.5 + skin);
            col *= 0.12 + vec3(1.5, 0.62, 0.22) * hallFire.w * (0.35 + 0.65 * max(n.y, 0.0));
            col += (vec3(1.0, 0.155, 0.018) * hot * 1.9 + vec3(1.0, 0.42, 0.09) * hot * hot * hot * 1.6) * hallFire.w;
            gl_FragColor = vec4(col, 1.0);
          }`,
      });
      withHall(m);
      return m;
    };
    const lump = new THREE.IcosahedronGeometry(1, low ? 1 : 3), p = lump.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 0.80 + 0.20 * Math.abs(Math.sin(v.x * 3.1 + v.y * 2.3 + 1.0)) + 0.13 * Math.sin(v.z * 5.7 + v.x * 4.1) + 0.05 * Math.sin(v.y * 11 + v.z * 9);
      p.setXYZ(i, v.x * k, v.y * k * 0.8, v.z * k);
    }
    // (the ball comes with every corner its own: joined, it is round)
    lump.deleteAttribute('normal');
    lump.deleteAttribute('uv');
    const round = mergeVertices(lump, 1e-4);
    round.computeVertexNormals();
    const coals = new THREE.InstancedMesh(round, embers(false), 80);
    for (let i = 0; i < coals.count; i++) {
      const a = r() * 6.283, q = Math.sqrt(r()) * 0.88, k = 0.07 + r() * 0.09;
      at.position.set(Math.cos(a) * q, TOP + 1.0 + 0.16 * (1 - q * q) + r() * 0.05, Math.sin(a) * q);
      at.rotation.set(r() * 6, r() * 6, r() * 6);
      at.scale.setScalar(k);
      at.updateMatrix();
      coals.setMatrixAt(i, at.matrix);
    }
    coals.name = 'coals';
    const billet = new THREE.CylinderGeometry(0.72, 1, 1, low ? 9 : 16, low ? 5 : 14), b = billet.attributes.position;
    for (let i = 0; i < b.count; i++) {
      const x = b.getX(i), y = b.getY(i), zz = b.getZ(i), a = Math.atan2(zz, x), k = 1 + 0.10 * Math.sin(a * 3 + y * 5) + 0.06 * Math.sin(a * 7 - y * 13) + (y > 0.35 ? -0.35 * (y - 0.35) : 0);
      b.setXYZ(i, x * k + 0.35 * Math.sin(y * 2.2), y, zz * k + 0.22 * Math.sin(y * 3.1 + 1));
    }
    billet.computeVertexNormals();
    // five of them, laid across one another from rim to rim
    const wood = new THREE.InstancedMesh(billet, embers(true), 5), foot = new THREE.Vector3(), head = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < wood.count; i++) {
      const a = i * 2.42 + 0.3 * r(), q = 0.70 + 0.1 * r(), thick = 0.082 + 0.03 * r(), past = 0.26 + 0.22 * r(), off = a + 0.5 * (r() - 0.5);
      foot.set(Math.cos(a) * q, TOP + 1.04, Math.sin(a) * q);
      head.set(-Math.cos(off) * past, TOP + 1.24 + i * 0.055, -Math.sin(off) * past);
      v.subVectors(head, foot);
      at.position.addVectors(foot, head).multiplyScalar(0.5);
      at.quaternion.setFromUnitVectors(up, v.clone().normalize());
      at.scale.set(thick, v.length(), thick);
      at.updateMatrix();
      wood.setMatrixAt(i, at.matrix);
    }
    wood.name = 'burning wood';
    for (const o of [coals, wood]) {
      o.userData.noShadow = true;
      o.frustumCulled = false;
      bowl.add(o);
    }
  }

  /* the flames: three sheets of them, one behind the other, that turn to the eye */
  const burning = createFlame(low);
  const flameMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { flame: { value: burning.picture } },
    vertexShader: /* glsl */ `attribute vec4 sheet; varying vec2 vF; varying vec2 vP; varying float vHalf;
      void main() {
        // sheet: which of the two fires (and whether its left is its right), how near the eye, how wide, how tall
        vec4 c = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); vec2 to = cameraPosition.xz - c.xz; to /= max(length(to), 1e-3);
        vHalf = step(0.5, abs(sheet.x)) * step(1.5, abs(sheet.x)); vP = position.xy;
        vF = vec2(((sheet.x < 0.0 ? -position.x : position.x) + 0.5 + vHalf) * 0.5, position.y);
        vec3 w = c.xyz + vec3(to.y, 0.0, -to.x) * position.x * sheet.z + vec3(0.0, position.y * sheet.w, 0.0) + vec3(to.x, 0.0, to.y) * sheet.y;
        gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0);
      }`,
    fragmentShader: /* glsl */ `uniform sampler2D flame; varying vec2 vF; varying vec2 vP; varying float vHalf; uniform vec4 hallFire;
      void main() {
        vec2 size = vec2(textureSize(flame, 0)), p = vF * size - 0.5, i = floor(p), f = p - i;
        f = f * f * (3.0 - 2.0 * f);
        vec4 c = texture2D(flame, (i + f + 0.5) / size);
        gl_FragColor = c * smoothstep(0.5, 0.44, abs(vP.x));
      }`,
  });
  withHall(flameMat);
  const sheets = new THREE.BufferGeometry();
  {
    // (the furthest first)
    const list = [[-2, -0.36, 0.86, 0.84], [1, 0, 1, 1], [2, 0.38, 0.7, 0.6]], P = [], Q = [], I = [];
    list.forEach((q, k) => {
      for (const [x, y] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) P.push(x, y, 0), Q.push(q[0], q[1], q[2] * FLAME.W, q[3] * FLAME.H);
      I.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
    });
    sheets.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    sheets.setAttribute('sheet', new THREE.Float32BufferAttribute(Q, 4));
    sheets.setIndex(I);
  }
  const flame = new THREE.Mesh(sheets, flameMat);
  flame.position.set(0, TOP + 1.02, 0);
  flame.frustumCulled = false;
  flame.renderOrder = 4;
  flame.name = 'flame';
  bowl.add(flame);

  /* sparks: each climbs in its own slow curl and goes out */
  const N = low ? 70 : 150, r = rng(77), seed = new Float32Array(N * 4);
  for (let i = 0; i < seed.length; i++) seed[i] = r();
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  sg.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  const sparkMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { drawScale, size: { value: 900 } },
    vertexShader: /* glsl */ `attribute vec4 seed; uniform float hallTime; uniform vec4 hallFire; uniform float drawScale; uniform float size; varying float vA;
      void main() {
        float life = 2.6 + 4.0 * seed.x, k = fract(hallTime / life + seed.y), y = 7.5 * k * (0.5 + 0.7 * seed.z) * (1.0 - 0.3 * k);
        float a = seed.w * 6.283 + y * (0.7 + seed.x) + sin(hallTime * 0.7 + seed.z * 20.0) * 0.4, q = 0.5 * seed.z + 0.1 + y * 0.17;
        vec4 mv = modelViewMatrix * vec4(cos(a) * q + 0.2 * sin(y * 3.0 + seed.y * 30.0), 0.15 + y, sin(a) * q, 1.0);
        gl_Position = projectionMatrix * mv;
        float s = size * (0.010 + 0.014 * seed.x) / max(-mv.z, 0.3);
        gl_PointSize = clamp(s, 1.6, 12.0) * drawScale;
        vA = pow(1.0 - k, 1.5) * smoothstep(0.0, 0.04, k) * (0.6 + 0.4 * sin(hallTime * (9.0 + 9.0 * seed.y) + seed.x * 50.0)) * clamp(s / 1.6, 0.25, 1.0) * hallFire.w;
      }`,
    fragmentShader: /* glsl */ `varying float vA; void main() { float d = length(gl_PointCoord - 0.5) * 2.0; float f = max(1.0 - d, 0.0); gl_FragColor = vec4((vec3(1.0, 0.42, 0.09) * f * 3.2 + vec3(1.0, 0.8, 0.5) * f * f * f * 3.0) * vA, 1.0); }`,
  });
  withHall(sparkMat);
  const sparks = new THREE.Points(sg, sparkMat);
  sparks.position.y = TOP + 1.1;
  sparks.frustumCulled = false;
  sparks.renderOrder = 5;
  sparks.name = 'sparks';
  bowl.add(sparks);

  /* its lamp, and simple shapes that stand for the piers in its shadows */
  const lamp = new THREE.PointLight(0xffa860, 0, FIRE_REACH, 1.75);
  lamp.position.set(0, 3.1, z);
  g.add(lamp);
  if (!low) {
    lamp.castShadow = true;
    lamp.shadow.mapSize.set(256, 256); // (only the masks and the bowl are in it: the piers' shadows are a sum, see hall-stone.js)
    lamp.shadow.camera.near = 0.4;
    lamp.shadow.camera.far = 40;
    lamp.shadow.bias = -0.006;
    lamp.shadow.normalBias = 0.04;
    lamp.shadow.radius = 3;
  }
  return {
    lamp,
    bowl,
    burning,
    /**
     * renderer: only when the frame will be drawn (the flames are stepped by the graphics card). away: how far you are
     * from it. A lamp is a point, and two metres from it your sleeve would burn white; the hall's own stone knows better
     * (`hearth`), so the lamp is made as weak as `hearth` has it where you stand, and the stone gives that back (`near`).
     */
    update(t, dt, burn, screenH, renderer, away) {
      const n = (f, s) => Math.sin(t * f + s) * 0.5 + Math.sin(t * f * 2.31 + s * 3.1) * 0.3 + Math.sin(t * f * 4.7 + s * 1.7) * 0.2;
      const flick = 1 + 0.09 * n(5.2, 0) + 0.05 * n(11, 2);
      lamp.position.set(n(2.9, 1) * 0.16, 3.05 + n(3.7, 4) * 0.14, z + n(3.3, 6) * 0.16);
      const x = Math.max(away, 1) ** 1.75, near = Math.min(1, (1.3 * x) / (x + 24));
      lamp.intensity = 190 * flick * burn * near; // (see `hearth` in hall-stone.js for what the hall makes of it)
      hall.near.value = 1 / near;
      hall.fire.value.set(lamp.position.x, 3.1, z, burn * flick);
      bowl.position.y = -1.35 * (1 - THREE.MathUtils.smoothstep(burn, 0, 0.35));
      bowl.visible = bowl.position.y > -1.3;
      flame.visible = sparks.visible = burn > 0.01;
      if (renderer && burn > 0.01) burning.step(renderer, dt, t, burn);
      sparkMat.uniforms.size.value = screenH;
    },
  };
};
