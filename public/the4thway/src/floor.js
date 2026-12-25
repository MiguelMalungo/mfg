import * as THREE from 'three';
import { rng, painted } from './textures.js';
import { stoneMap } from './stone.js';
import { addForestLight, swap } from './bark.js';

/*
 * The forest's floor: the banks (earth under fallen leaves, moss, wet at the water's edge), the rocks on them, and
 * the ferns.
 */

/** Fallen leaves on dark earth, with twigs and crumbs of bark: one painted tile, about two metres across. */
const litterTexture = () => {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const r = rng(303);
  g.fillStyle = '#1b1712';
  g.fillRect(0, 0, S, S);
  const wrap = (x, y, R, draw) => {
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) if (x + ox > -R && x + ox < S + R && y + oy > -R && y + oy < S + R) {
      g.save();
      g.translate(x + ox, y + oy);
      draw();
      g.restore();
    }
  };
  for (let i = 0; i < 2600; i++) {
    const x = r() * S, y = r() * S, k = r();
    g.fillStyle = `rgba(${k < 0.5 ? '6,6,5' : '62,52,38'},${0.12 + r() * 0.3})`;
    wrap(x, y, 9, () => (g.beginPath(), g.arc(0, 0, 1 + r() * 5, 0, 7), g.fill()));
  }
  // a leaf: a pointed shape with a midrib and veins, curled, so one half is darker; its shadow under it
  const HUES = [[96, 64, 30], [74, 50, 26], [120, 82, 36], [58, 46, 30], [88, 74, 44], [66, 66, 38], [104, 54, 26]];
  for (let i = 0; i < 1150; i++) {
    const old = 1 - i / 1150; // the lowest are the oldest: dark, going back to earth
    const L = 26 + r() * 34, W = L * (0.3 + r() * 0.2), a = r() * 6.28, bend = (r() - 0.5) * 0.5, H = HUES[Math.floor(r() * HUES.length)], k = (0.42 + 0.6 * (1 - old)) * (0.75 + r() * 0.5);
    const tone = (m) => `rgb(${H.map((h) => Math.min(255, h * k * m) | 0).join(',')})`;
    const seed = r();
    wrap(r() * S, r() * S, 70, () => {
      g.rotate(a);
      const half = (side, m) => {
        g.beginPath();
        g.moveTo(-L, 0);
        for (let s = 1; s <= 10; s++) {
          const t = s / 10, w = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.85)), 0.9) * W * (1 + 0.08 * Math.sin(s * 9 + seed * 50));
          g.lineTo(-L + 2 * L * t, side * w + bend * L * Math.sin(Math.PI * t));
        }
        for (let s = 10; s >= 0; s--) g.lineTo(-L + (2 * L * s) / 10, bend * L * Math.sin((Math.PI * s) / 10));
        g.fillStyle = m;
        g.fill();
      };
      g.save();
      g.translate(4, 5);
      half(1, 'rgba(0,0,0,0.5)');
      half(-1, 'rgba(0,0,0,0.5)');
      g.restore();
      half(1, tone(1.15));
      half(-1, tone(0.72));
      g.strokeStyle = tone(1.6);
      g.lineWidth = 1.5;
      g.beginPath();
      for (let s = 0; s <= 10; s++) g.lineTo(-L * 1.15 + (2.15 * L * s) / 10, bend * L * Math.sin((Math.PI * s) / 10));
      g.stroke();
      g.lineWidth = 0.8;
      for (let s = 2; s < 9; s++) for (const d of [-1, 1]) {
        const x = -L + (2 * L * s) / 10, y = bend * L * Math.sin((Math.PI * s) / 10);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + W * 0.4, y + d * W * 0.6 * Math.sin((Math.PI * s) / 10));
        g.stroke();
      }
    });
  }
  for (let i = 0; i < 60; i++) {
    const a = r() * 6.28, L = 40 + r() * 110, w = 1.5 + r() * 3.5, b = (r() - 0.5) * 40;
    wrap(r() * S, r() * S, 160, () => {
      g.rotate(a);
      for (const [dy, col, lw] of [[3, 'rgba(0,0,0,0.6)', w + 2], [0, '#3a3127', w], [-w * 0.25, '#6d6250', w * 0.35]]) {
        g.strokeStyle = col;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(-L, dy);
        g.quadraticCurveTo(0, b + dy, L, dy);
        g.stroke();
      }
    });
  }
  const t = painted(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
};

/**
 * The banks and the rocks: leaves lie where the ground is flat, moss grows on what faces the sky, and it is wet at the
 * water. The stone's own map (stone.js), but looked up from one side, not from three: under moss and mist
 * nobody can tell, and there is a great deal of ground.
 */
export const forestGround = () => {
  const m = new THREE.MeshStandardMaterial({ color: 0x5a645d, roughness: 0.85, metalness: 0 });
  m.defines = { STANDARD: '', LOCAL_LAMPS: '' };
  const own = { litterMap: { value: litterTexture() }, stoneMap: { value: stoneMap() } };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, own);
    // earth: x is 1 on the banks and 0 on the rocks that lie on them; y, how much light comes down to it (little beside a trunk)
    sh.vertexShader = swap(sh.vertexShader, '#include <common>', '#include <common>\nattribute vec2 earth; varying vec2 vEarth; varying vec3 vGP; varying vec3 vGN;');
    sh.vertexShader = swap(sh.vertexShader, '#include <project_vertex>', '#include <project_vertex>\n vEarth = earth; vGP = (modelMatrix * vec4(transformed, 1.0)).xyz; vGN = mat3(modelMatrix) * objectNormal;');
    sh.fragmentShader = swap(sh.fragmentShader, '#include <common>', '#include <common>\nuniform sampler2D litterMap; uniform sampler2D stoneMap; varying vec2 vEarth; varying vec3 vGP; varying vec3 vGN; float gWet; vec3 gN; float gRough;');
    sh.fragmentShader = swap(
      sh.fragmentShader,
      '#include <color_fragment>',
      `#include <color_fragment>
      {
        gN = normalize(vGN);
        // (from the side that faces most; the slopes by hand, for they jump where the side changes)
        vec3 gx = dFdx(vGP), gy = dFdy(vGP), aN = abs(gN);
        vec2 slant = vGP.xz, sx = gx.xz, sy = gy.xz;
        if (aN.y < 0.55) {
          if (aN.x > aN.z) (slant = vGP.zy), (sx = gx.zy), (sy = gy.zy);
          else (slant = vGP.xy), (sx = gx.xy), (sy = gy.xy);
        }
        #define STONE(k, o) textureGrad(stoneMap, slant * k + o, sx * k, sy * k)
        vec4 s1 = STONE(0.42, 0.0), s2 = texture2D(stoneMap, (vGP.xz + vGP.y * vec2(0.6, 0.47)) * 0.08 + 0.3), s3 = STONE(1.7, 0.0);
        float gUp = smoothstep(0.3, 0.85, gN.y);
        float patch_ = s2.r * 0.65 + STONE(0.21, 0.37).r * 0.35;
        float tuft = s3.r, eyeD = distance(cameraPosition, vGP);
        gWet = 1.0 - smoothstep(-0.02, 0.24, vGP.y);
        vec3 leaf = mix(texture2D(litterMap, vGP.xz * 0.46), texture2D(litterMap, mat2(0.8, 0.6, -0.6, 0.8) * vGP.xz * 0.31 + 0.4), smoothstep(0.42, 0.58, patch_)).rgb;
        // the leaves lie over each other: what is bright lies on top
        float lum = dot(leaf, vec3(1.3, 2.0, 1.0));
        vec2 rise = vec2(dFdx(lum), dFdy(lum)) * vEarth.x * clamp(2.5 / eyeD, 0.0, 1.0);
        leaf *= vec3(1.07, 1.22, 1.22);
        vec3 rock = diffuseColor.rgb * vec3(0.72, 0.8, 0.74) * clamp(2.0 * (0.45 * s1.r + 0.3 * s2.r + 0.25 * s3.r), 0.0, 2.0);
        rock *= 0.8 + 0.6 * smoothstep(0.25, 0.6, s2.r); // (weathered: not one tone all over)
        rock = mix(rock, vec3(0.16, 0.175, 0.14), 0.6 * s1.a * smoothstep(0.42, 0.56, s2.r) * (1.0 - gWet));
        // (where a bank breaks off toward the water there is earth under its leaves, dark and wet: it showed bare stone, a pale strip)
        rock = mix(rock, vec3(0.05, 0.045, 0.032) * (0.45 + 1.2 * s1.r), 0.85 * vEarth.x);
        diffuseColor.rgb = mix(rock, leaf, vEarth.x * (0.55 + 0.45 * gUp));
        // moss: thick on the tops of the rocks, in cushions among the leaves
        float gMoss = gUp * smoothstep(mix(0.4, 0.47, vEarth.x), mix(0.56, 0.62, vEarth.x), patch_ + (tuft - 0.5) * 0.6);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.085, 0.115, 0.058), vec3(0.058, 0.076, 0.042), vEarth.x) * (0.2 + 1.6 * tuft), gMoss * mix(0.7, 0.88, vEarth.x));
        diffuseColor.rgb *= (1.0 - 0.45 * gWet) * vEarth.y;
        vec2 g = ((s1.gb - 0.502) * 5.2 + (s3.gb - 0.502) * 2.6 * (1.0 - smoothstep(3.0, 12.0, eyeD))) * mix(1.0, 0.3 + 0.9 * (1.0 - gUp) + 0.4 * gWet, vEarth.x); // (the edge toward the water is crumbled earth, not a smooth slope)
        vec3 G = vec3(g.x, (g.x + g.y) * 0.4, g.y);
        vec3 dx = dFdx(vGP), dy = dFdy(vGP);
        G += rise.x * dx / max(dot(dx, dx), 1e-7) * 0.004 + rise.y * dy / max(dot(dy, dy), 1e-7) * 0.004;
        G -= gN * dot(G, gN);
        gN = normalize(gN - G * min(1.0, 1.4 / max(length(G), 1e-4)));
        gRough = mix(0.72 + 0.3 * s1.r, 0.42, gWet * 0.85);
      }`,
    );
    sh.fragmentShader = swap(sh.fragmentShader, '#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(gRough, 0.2, 1.0);');
    sh.fragmentShader = swap(sh.fragmentShader, '#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize((viewMatrix * vec4(gN, 0.0)).xyz);');
    addForestLight(sh);
    // (wet earth facing the hollow threw its light back so strongly that the shore looked snowed on)
    sh.fragmentShader = swap(sh.fragmentShader, '#include <opaque_fragment>', 'outgoingLight -= totalSpecular * (1.0 - (1.0 - 0.45 * vEarth.x) / (1.0 + (5.0 + 13.0 * vEarth.x) * max(totalSpecular.g, 0.0)));\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey = () => 'forest-ground-v15';
  return m;
};

/** One frond of a fern, its leaflets drawn; it hangs from the middle of its lower edge. */
const frondTexture = () => {
  const W = 256, H = 512;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const r = rng(88);
  g.fillStyle = g.strokeStyle = '#8f8f8f';
  g.lineCap = 'round';
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(W / 2, H);
  g.lineTo(W / 2, 6);
  g.stroke();
  for (let y = H * 0.86; y > 8; y -= 6 + 13 * (y / H)) {
    const t = 1 - y / (H * 0.84), len = (W / 2 - 4) * Math.pow(Math.sin(Math.PI * (0.16 + 0.84 * Math.pow(1 - t, 0.8)) * 0.62), 0.9);
    for (const s of [-1, 1]) {
      // a leaflet: lobed on both sides, darker at the stalk, with a pale rib
      const L = len * (0.84 + r() * 0.24), dy = -L * (0.3 + r() * 0.1), w = 2.2 + 5.2 * (y / H), n = Math.max(4, Math.round(L / 9));
      const at = (t, side) => [W / 2 + s * L * t, y + dy * t * (0.6 + 0.4 * t) + side * w * Math.pow(1 - t, 0.6) * (0.72 + 0.42 * Math.abs(Math.sin(t * n * 3.14)))];
      const tone = g.createLinearGradient(W / 2, 0, W / 2 + s * L, 0);
      tone.addColorStop(0, '#6a6a6a');
      tone.addColorStop(0.35, '#b4b4b4');
      tone.addColorStop(1, '#f4f4f4');
      g.fillStyle = tone;
      g.beginPath();
      for (let k = 0; k <= 24; k++) g.lineTo(...at(k / 24, 1));
      for (let k = 24; k >= 0; k--) g.lineTo(...at(k / 24, -1));
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.5)';
      g.lineWidth = 1.2;
      g.beginPath();
      for (let k = 0; k <= 8; k++) g.lineTo(...at(k / 9, 0));
      g.stroke();
    }
  }
  const t = painted(c);
  t.anisotropy = 4;
  return t;
};

/**
 * Ferns. places: [x, y, z, size]. One mesh; the fronds rise and bow, and stir a little.
 * Returns { mesh, uniforms }.
 */
export const ferns = (places) => {
  const r = rng(515);
  const FR = 8, SEG = 5;
  const pos = [], uv = [], nor = [], idx = [];
  for (let f = 0; f < FR; f++) {
    const a = (f / FR) * Math.PI * 2 + (r() - 0.5) * 0.5, L = 0.8 + r() * 0.35, up = 0.75 + r() * 0.5, w = 0.15 + r() * 0.03;
    const dx = Math.sin(a), dz = Math.cos(a), o = pos.length / 3;
    for (let s = 0; s <= SEG; s++) {
      const t = s / SEG, d = L * (0.1 + 0.95 * t) * (1 - 0.1 * t), y = L * up * (t * 1.35 - t * t * 1.12), droop = -0.035 * Math.sin(Math.PI * t);
      for (const q of [-1, 0, 1]) {
        pos.push(dx * d + dz * q * w, y + (q ? droop : 0), dz * d - dx * q * w);
        uv.push(0.5 + q * 0.5, t);
        nor.push(dz * q * 0.35 - dx * 0.25, 1, -dx * q * 0.35 - dz * 0.25);
      }
      if (s < SEG) for (const q of [0, 1]) {
        const i = o + s * 3 + q;
        idx.push(i, i + 1, i + 3, i + 3, i + 1, i + 4);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setIndex(idx);
  const uniforms = { fernTime: { value: 0 } };
  const mat = new THREE.MeshLambertMaterial({ map: frondTexture(), alphaTest: 0.5, side: THREE.DoubleSide });
  mat.defines = { LOCAL_LAMPS: '' };
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = swap(sh.vertexShader, '#include <common>', '#include <common>\nuniform float fernTime; varying float vTip; varying float vHue;');
    sh.vertexShader = swap(sh.vertexShader, '#include <begin_vertex>', `#include <begin_vertex>
      vTip = uv.y;
      vHue = fract(instanceMatrix[3].x * 7.13 + instanceMatrix[3].z * 3.7);
      transformed.y += sin(fernTime * 0.9 + instanceMatrix[3].x * 2.0 + position.x * 4.0) * 0.03 * uv.y * uv.y;`);
    sh.fragmentShader = swap(sh.fragmentShader, '#include <common>', '#include <common>\nvarying float vTip; varying float vHue;');
    sh.fragmentShader = swap(sh.fragmentShader, '#include <color_fragment>', `#include <color_fragment>
      diffuseColor.rgb = texture2D(map, vMapUv).r * 0.8 * mix(vec3(0.062, 0.1, 0.055), mix(vec3(0.135, 0.212, 0.118), vec3(0.22, 0.19, 0.095), vHue * vHue * vHue), 0.25 + 0.75 * vTip);`);
    // (lit from above whichever side of the frond is seen: the light comes through it. Turned round for its underside, as
    // three.js does, the normal faced the ground, and most fronds were black)
    sh.fragmentShader = swap(sh.fragmentShader, '#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);\n nonPerturbedNormal = normal;');
    addForestLight(sh, undefined, false);
  };
  mat.customProgramCacheKey = () => 'forest-fern-v4';
  const mesh = new THREE.InstancedMesh(geo, mat, places.length);
  const d = new THREE.Object3D();
  places.forEach(([x, y, z, size], i) => {
    d.position.set(x, y, z);
    d.rotation.set((r() - 0.5) * 0.3, r() * 6.28, (r() - 0.5) * 0.3);
    d.scale.set(size, size * (0.8 + r() * 0.4), size);
    d.updateMatrix();
    mesh.setMatrixAt(i, d.matrix);
  });
  mesh.name = 'ferns';
  mesh.userData.noShadow = true;
  mesh.layers.set(1); // (not in the water's mirror)
  return { mesh, uniforms };
};
