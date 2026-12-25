import * as THREE from 'three';
import { fbm, noise2, rng, painted, drawScale } from './textures.js';
import { greatPetals } from './great-petals.js';
import { buildGreatHeart } from './great-heart.js';
import { Masonry, brokenWall, needleTower as gothicTower, needleMaterial } from './needles.js';

/*
 * The three monuments, modelled on the key art and the trailer frames:
 *  - the spire (mind) is in spire.js
 *  - the lotus (heart): thick stone petals around a glowing heart, on a stepped dais
 *  - the root tree (body) and its forest are in forest.js
 * Everything is generated in code.
 */

const hdr = (r, g, b, k) => new THREE.Color(r * k, g * k, b * k);
const smooth01 = (x) => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

/** Flat facets (for cut stone): each face gets its own normal. */
const flat = (geo) => {
  const g = geo.toNonIndexed();
  g.computeVertexNormals();
  return g;
};

/** GLSL: 3D value noise, shared by the monument shaders. */
const NOISE3 = /* glsl */ `
  float mh(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float mn(vec3 p) { vec3 i = floor(p); vec3 f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(mh(i), mh(i + vec3(1,0,0)), f.x), mix(mh(i + vec3(0,1,0)), mh(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(mh(i + vec3(0,0,1)), mh(i + vec3(1,0,1)), f.x), mix(mh(i + vec3(0,1,1)), mh(i + vec3(1,1,1)), f.x), f.y), f.z); }
`;

/* ───────────────────────── textures ───────────────────────── */

/** A random glyph: a few confident strokes, like a letter of an unknown script. */
const drawGlyph = (g, r, cx, cy, s) => {
  g.save();
  g.translate(cx, cy);
  const n = 2 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const kind = r();
    g.beginPath();
    if (kind < 0.35) {
      const rad = s * (0.18 + r() * 0.3);
      const a0 = r() * Math.PI * 2;
      g.arc((r() - 0.5) * s * 0.4, (r() - 0.5) * s * 0.5, rad, a0, a0 + Math.PI * (0.6 + r() * 1.1));
    } else if (kind < 0.75) {
      const x0 = (r() - 0.5) * s * 0.8;
      const y0 = (r() - 0.5) * s;
      g.moveTo(x0, y0);
      g.quadraticCurveTo((r() - 0.5) * s, (r() - 0.5) * s, (r() - 0.5) * s * 0.8, (r() - 0.5) * s);
    } else {
      const y0 = (r() - 0.5) * s * 0.9;
      g.moveTo(-s * 0.3, y0);
      g.lineTo(s * 0.3, y0 + (r() - 0.5) * s * 0.2);
    }
    g.stroke();
  }
  if (r() > 0.5) {
    g.beginPath();
    g.arc((r() - 0.5) * s * 0.5, (r() - 0.5) * s * 0.8, s * 0.045, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
};

/**
 * One carved panel of the spire as a height map (light = raised): a framed niche with an arch,
 * a column of glyphs, and bands of ornament above and below. Returns the canvas.
 */
const carvedCanvas = (seed) => {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const r = rng(seed);
  g.fillStyle = '#8c8c8c';
  g.fillRect(0, 0, S, S);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // bands of ornament at the top and bottom
  for (const y of [0, S - 70]) {
    g.fillStyle = '#6a6a6a';
    g.fillRect(0, y, S, 70);
    g.strokeStyle = '#b4b4b4';
    g.lineWidth = 7;
    g.beginPath();
    for (let x = -20; x < S + 40; x += 64) {
      // a running meander
      g.moveTo(x, y + 52);
      g.lineTo(x, y + 18);
      g.lineTo(x + 40, y + 18);
      g.lineTo(x + 40, y + 40);
      g.lineTo(x + 20, y + 40);
    }
    g.stroke();
    g.fillStyle = '#3c3c3c';
    g.fillRect(0, y === 0 ? 66 : y - 4, S, 8);
  }
  // the niche: a deep frame, a raised panel, an arch
  g.strokeStyle = '#3a3a3a';
  g.lineWidth = 16;
  g.strokeRect(46, 100, S - 92, S - 200);
  g.fillStyle = '#9c9c9c';
  g.fillRect(70, 124, S - 140, S - 248);
  g.strokeStyle = '#555555';
  g.lineWidth = 9;
  g.beginPath();
  g.moveTo(104, S - 150);
  g.lineTo(104, 250);
  g.arc(S / 2, 250, S / 2 - 104, Math.PI, 0);
  g.lineTo(S - 104, S - 150);
  g.stroke();
  // vertical ribs at the panel's edges
  g.fillStyle = '#b0b0b0';
  g.fillRect(0, 0, 22, S);
  g.fillRect(S - 22, 0, 22, S);
  g.fillStyle = '#4a4a4a';
  g.fillRect(22, 0, 7, S);
  g.fillRect(S - 29, 0, 7, S);
  // glyphs cut into the niche
  g.strokeStyle = '#3e3e3e';
  g.fillStyle = '#3e3e3e';
  g.lineWidth = 8;
  for (let i = 0; i < 3; i++) drawGlyph(g, r, S / 2 + (r() - 0.5) * 30, 215 + i * 62, 50);
  // pitting and wear
  for (let i = 0; i < 2600; i++) {
    const v = r() > 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${0.03 + r() * 0.07})`;
    const rad = 1 + r() * r() * 9;
    g.beginPath();
    g.arc(r() * S, r() * S, rad, 0, Math.PI * 2);
    g.fill();
  }
  // soften the edges, as weathered stone
  const out = document.createElement('canvas');
  out.width = out.height = S;
  const o = out.getContext('2d');
  o.filter = 'blur(1.6px)';
  o.drawImage(c, 0, 0);
  return out;
};

const canvasTex = (canvas, repX, repY, srgb) => {
  const t = painted(canvas);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** A glowing glyph on transparent, for the floating tablets and the spire's faces. */
const glyphTexture = (seed) => {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 192;
  const g = c.getContext('2d');
  const r = rng(seed);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = '#ffffff';
  g.fillStyle = '#ffffff';
  g.shadowColor = '#ffffff';
  g.shadowBlur = 10;
  g.lineWidth = 7;
  drawGlyph(g, r, 64, 70, 78);
  drawGlyph(g, r, 64, 138, 46);
  const t = painted(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

/** A tube that narrows along its length (taper(u) in 0..1 multiplies the radius). */
const taperedTube = (pts, radius, taper, mat, seg = 36, radial = 10) => {
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, seg, radius, radial, false);
  const pp = geo.attributes.position;
  const c = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    curve.getPointAt(i / seg, c);
    const k = taper(i / seg);
    for (let j = 0; j <= radial; j++) {
      const idx = i * (radial + 1) + j;
      const jj = j % radial; // the seam's two vertices must agree
      const lump = 1 + 0.2 * Math.sin(jj * ((Math.PI * 2) / radial) * 3 + i * 0.35) + (noise2(jj * 1.7 + pts[0].x, i * 0.45 + pts[0].z) - 0.5) * 0.5;
      v.fromBufferAttribute(pp, idx).sub(c).multiplyScalar(k * lump).add(c);
      pp.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
};

/* ───────────────────────── the spire ───────────────────────── */

/** Joins geometries (each with position, normal, uv) into one, so a whole grove is one draw call. */
export const mergeGeos = (geos) => {
  let nv = 0, ni = 0;
  for (const g of geos) {
    nv += g.attributes.position.count;
    ni += g.index ? g.index.count : g.attributes.position.count;
  }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2);
  const idx = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const g of geos) {
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, ov * 3);
    nor.set(g.attributes.normal.array, ov * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, ov * 2);
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[oi + i] = g.index.array[i] + ov;
    else for (let i = 0; i < n; i++) idx[oi + i] = ov + i;
    oi += g.index ? g.index.count : n;
    ov += n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
};

/**
 * One mesh in place of many that share a material: each one's own place and turn is put into its
 * vertices. (The picture is the same; it is one call to the graphics card instead of one for each.)
 */
export const mergeMeshes = (meshes, material = meshes[0].material) => {
  const geos = meshes.map((m) => {
    m.updateMatrix();
    return m.geometry.clone().applyMatrix4(m.matrix);
  });
  const out = new THREE.Mesh(mergeGeos(geos), material);
  for (const geo of geos) geo.dispose();
  return out;
};

// (the tower is in a file of its own)
export { buildSpire } from './spire.js';

/* ───────────────────────── the lotus ───────────────────────── */

/** Where the flower stands on its dais, and where its heart burns above it. */
const LOTUS_BASE = 3.5, LOTUS_HEART = 9;
/*
 * Seen from the plain the flower stands under the moon half as wide as it, as in the owner's picture; its true size, two
 * hundred metres off, was a spark between the towers. So it stands larger from afar and comes down to its own size
 * before the first tower of the avenue is reached. (On the way it still grows to the eye with every step.)
 */
const AFAR = { size: 1.5, from: 90, to: 230 };
/** The stair up to it: half its width, where it starts (metres from the middle), where it arrives. */
const STAIR = { half: 3.3, foot: 31.4, head: 19.3 };
/* The fires beside the stair: a dish of oil on each of its twelve blocks. Where the i-th stands (from the flower), and
 * the light all of them give: `stairFires` draws them, the dais's own shader lets them light the steps. */
const FIRE = { x: STAIR.half + 0.62, z: STAIR.foot - 0.2, run: (STAIR.foot - STAIR.head) / 5.6, rise: 3.65 / 5.6, rim: 1.158 };
const fireLight = { fireTime: { value: 0 }, firePower: { value: 1 } };
const fireAt = (q, i) => [q * FIRE.x, Math.min(3.65, i * FIRE.rise), FIRE.z - i * FIRE.run];
const stairFires = (pos) => {
  const geo = new THREE.InstancedBufferGeometry(), at = [];
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) at.push(...fireAt(q, i), i + (q > 0 ? 0 : 6));
  geo.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(at), 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 3, 25), 11);
  const mat = new THREE.ShaderMaterial({
    name: 'StairFires',
    transparent: true,
    depthWrite: false,
    // (the brighter counts, as with the candles: before the lit petals a flame must not add up to white)
    blending: THREE.CustomBlending,
    blendEquation: THREE.MaxEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    uniforms: fireLight,
    vertexShader: /* glsl */ `
      attribute vec4 at; uniform float fireTime; uniform float firePower; varying vec2 vQ; varying vec3 vT; varying float vA;
      void main() {
        vec4 mv = modelViewMatrix * vec4(at.x, at.y + ${(FIRE.rim - 0.03).toFixed(3)}, at.z, 1.0);
        vec3 up = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz), side = normalize(cross(up, -mv.xyz));
        vQ = position.xy;
        vT = vec3(fireTime + at.w * 7.3, 0.88 + 0.12 * sin(fireTime * 3.1 + at.w * 5.0) * sin(fireTime * 1.7 + at.w * 2.0), at.w);
        vA = firePower * (1.0 - smoothstep(45.0, 62.0, -mv.z));
        mv.xyz += side * vQ.x * 0.5 + up * (vQ.y * 0.5 + 0.2);
        gl_Position = projectionMatrix * mv;
        if (vA < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vQ; varying vec3 vT; varying float vA;
      void main() {
        // the flame stands on the oil (vQ.y -0.4) and is some 0.36 m high: narrow at the foot, where it hardly shines,
        // widest a third of the way up, its rim deep orange, its tip torn
        float t = vT.x, h = (vQ.y + 0.4) / (0.74 * vT.y), up = clamp(h, 0.0, 1.0);
        float sway = (0.07 * sin(t * 1.9) + 0.05 * sin(t * 4.7 - up * 5.0)) * up * up;
        float x = vQ.x - sway - 0.024 * sin(up * 10.0 - t * 9.0) * up;
        float w = 0.2 * sqrt(smoothstep(-0.16, 0.34, h)) * pow(1.0 - up, 0.78) * (1.0 + 0.16 * sin(up * 17.0 - t * 12.0 + sign(x) * 1.3) * up);
        float e = clamp(1.0 - abs(x) / max(w, 0.004), 0.0, 1.0);
        // two more tongues beside it, lower, that come and go
        for (int i = 0; i < 2; i++) {
          float f = float(i), u = t * (2.3 + 0.9 * f) + vT.z * 1.7 + f * 2.6, tall = 0.36 + 0.24 * sin(u);
          float h2 = clamp(h / tall, 0.0, 1.0), x2 = vQ.x - (f * 2.0 - 1.0) * (0.085 + 0.03 * sin(u * 0.7)) * (1.0 - 0.5 * h2) - sway * 0.5;
          float w2 = 0.105 * sqrt(smoothstep(-0.16, 0.4, h2)) * pow(1.0 - h2, 0.8);
          e = max(e, 0.72 * clamp(1.0 - abs(x2) / max(w2, 0.004), 0.0, 1.0) * (1.0 - smoothstep(0.8, 0.98, h2)));
        }
        e *= smoothstep(0.0, 0.05, h + 0.07 * (e - 0.6)) * (1.0 - smoothstep(0.93, 1.0, h));
        float foot = smoothstep(0.0, 0.3, h), body = smoothstep(0.0, 0.42, e), hot = smoothstep(0.2, 0.95, e) * (1.0 - 0.45 * up);
        vec3 col = mix(vec3(1.0, 0.22, 0.03), vec3(1.0, 0.68, 0.28), hot) * body * (0.5 + 2.7 * hot) * mix(0.07, 1.0, foot);
        col += vec3(0.08, 0.13, 0.3) * body * (1.0 - foot);
        // and the air round it
        float r = length(vec2(vQ.x, vQ.y + 0.16));
        col += vec3(1.0, 0.42, 0.12) * 0.2 * pow(max(1.0 - r / 0.84, 0.0), 2.2);
        gl_FragColor = vec4(col * vA, 1.0);
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(pos);
  return m;
};
/** What the fires give the stone at vStoneP (the two nearest along the stair; a dish keeps its light off what lies right below it). */
const fireOnStone = (pos) => `
      if (abs(vStoneP.x) < 7.5 && vStoneP.z > ${(pos.z + 17).toFixed(1)}) {
        float at = clamp((${(pos.z + FIRE.z).toFixed(3)} - vStoneP.z) / ${FIRE.run.toFixed(4)}, -1.0, 6.0), from = floor(at), got = 0.0;
        for (int i = 0; i < 2; i++) {
          float k = from + float(i);
          if (k < 0.0 || k > 5.0) continue;
          vec3 l = vec3((vStoneP.x < 0.0 ? -1.0 : 1.0) * ${FIRE.x.toFixed(2)}, min(3.65, k * ${FIRE.rise.toFixed(4)}) + ${(FIRE.rim + 0.17).toFixed(3)}, ${(pos.z + FIRE.z).toFixed(3)} - k * ${FIRE.run.toFixed(4)}) - vStoneP;
          float d2 = dot(l, l), side = 1.0 - (at - k) * (at - k), below = l.y - 0.19;
          float seen = below < 0.0 ? 1.0 : smoothstep(0.75, 1.3, length(l.xz) / (0.245 * l.y / 0.17));
          float own = k + (vStoneP.x < 0.0 ? 6.0 : 0.0);
          got += seen * side * side * (0.2 * smoothstep(0.1, 0.7, d2) + 0.8 * max(dot(normal, normalize((viewMatrix * vec4(l, 0.0)).xyz)), 0.0)) / (0.2 + d2) * (0.88 + 0.12 * sin(fireTime * 3.1 + own * 5.0) * sin(fireTime * 1.7 + own * 2.0));
        }
        totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.47, 0.16) * got * 2.6 * firePower;
      }`;

/**
 * The heart of a lotus: an ember that churns, white-hot in the middle, standing in a crown of golden stamens.
 * R: the ember's radius. Used by the great flower and by the one on the lake.
 */
export const buildHeart = (R, glowTex, stamens = 90, seed = 5) => {
  const g = new THREE.Group();
  const uniforms = { time: { value: 0 }, power: { value: 2.5 }, open: { value: 0 } };
  const emberMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main() { vP = position; vec4 mv = modelViewMatrix * vec4(position * ${R.toFixed(3)}, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `varying vec3 vN; varying vec3 vV; varying vec3 vP; uniform float time; uniform float power;
      ${NOISE3}
      void main() {
        float facing = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        // slow heat that wells up in it, as in a coal: never lines, only brighter and deeper places
        vec3 q = vP * 2.1 + vec3(0.0, -time * 0.22, 0.0);
        float a = mn(q + 1.3 * mn(q * 1.6 + time * 0.1)) * 0.6 + mn(q * 2.9 - time * 0.16) * 0.28 + mn(q * 8.0 + time * 0.3) * 0.12;
        float heat = clamp(facing * 0.75 + (a - 0.5) * 1.1, 0.0, 1.0);
        vec3 col = mix(vec3(0.75, 0.1, 0.015), vec3(1.0, 0.42, 0.11), smoothstep(0.0, 0.45, heat));
        col = mix(col, vec3(1.0, 0.8, 0.5), smoothstep(0.4, 0.95, heat));
        gl_FragColor = vec4(col * power * (0.45 + 0.75 * facing), 1.0);
      }`,
    fog: false,
  });
  const ember = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 26), emberMat);
  g.add(ember);
  // the seed-head it sits in
  const pod = new THREE.Mesh(
    new THREE.LatheGeometry([[0.3, -1.6], [0.42, -1.25], [0.55, -1.0], [0.68, -0.82], [0.74, -0.7], [0.72, -0.62], [0.6, -0.6]].map(([x, y]) => new THREE.Vector2(x * R, y * R)), 36),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: /* glsl */ `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main() { vP = position / ${R.toFixed(3)}; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `varying vec3 vP; varying vec3 vN; varying vec3 vV; uniform float power;
        void main() { float up = smoothstep(-1.6, -0.35, vP.y), a = atan(vP.x, vP.z), f = abs(dot(normalize(vN), normalize(vV)));
          vec3 col = mix(vec3(0.5, 0.09, 0.02), vec3(1.0, 0.45, 0.13), up * up) * (0.8 + 0.2 * cos(a * 26.0)) * (0.55 + 0.45 * f);
          gl_FragColor = vec4(col * power * 0.42, 1.0); }`,
      fog: false,
    }),
  );
  g.add(pod);
  // the stamens: fine threads that rise round it and lean out like grass, each with a grain of gold at its end
  const r = rng(seed);
  const pos = [], along = [], idx = [];
  for (let i = 0; i < stamens; i++) {
    const a = i * 2.39996, tier = r(), tall = 0.75 + 0.5 * r() - 0.25 * tier, lean = 0.6 + 0.95 * tier, w = 0.0042 + 0.003 * r();
    const s = Math.sin(a), c = Math.cos(a), id = r(), n = 9, b = pos.length / 3;
    for (let j = 0; j <= n; j++) {
      const k = j / n, rad = 0.52 + 0.5 * Math.sin(Math.min(1, k * 1.5) * 1.57) + lean * k * k, y = -1.0 + tall * Math.sin(k * 1.35) * 1.05 - 0.12 * lean * k * k * k;
      // (the grain: four times the thread, and pointed)
      const wide = [1.3, 1.1, 1, 0.9, 0.85, 0.8, 0.8, 2.6, 2.9, 0.5][j] * w;
      for (const q of [-1, 1]) {
        pos.push((s * rad + c * wide * q) * R, y * R, (c * rad - s * wide * q) * R);
        along.push(k, id);
      }
      if (j < n) idx.push(b + j * 2, b + j * 2 + 1, b + j * 2 + 2, b + j * 2 + 2, b + j * 2 + 1, b + j * 2 + 3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('along', new THREE.Float32BufferAttribute(along, 2));
  geo.setIndex(idx);
  const threads = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms,
    vertexShader: /* glsl */ `attribute vec2 along; uniform float time; varying vec2 vA;
      void main() { vA = along; vec3 p = position; float k = along.x * along.x * ${(R * 0.05).toFixed(4)};
        p.x += sin(time * 0.9 + along.y * 40.0) * k; p.z += cos(time * 0.7 + along.y * 57.0) * k;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }`,
    fragmentShader: /* glsl */ `uniform float power; varying vec2 vA;
      void main() {
        vec3 col = mix(vec3(1.0, 0.24, 0.03) * 0.5, vec3(1.0, 0.44, 0.1) * 0.9, vA.x);
        col = mix(col, vec3(1.0, 0.6, 0.18) * 1.7, smoothstep(0.7, 0.76, vA.x)) * (0.45 + 0.8 * vA.y);
        gl_FragColor = vec4(col * power * 0.55, 1.0);
      }`,
    fog: false,
  }));
  g.add(threads);
  // and the air it lights
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: new THREE.Color(1.0, 0.5, 0.2), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.scale.setScalar(R * 6.4);
  g.add(halo);
  return { group: g, ember, threads, halo, uniforms };
};

export const buildLotus = ({ scene, pos, glowTex, stoneMaterial, normalMap, updaters, colliders, farDim = { value: 1 } }) => {
  const state = { pulse: 0, open: 0, openTarget: 0, lit: 0, door: 0, doorWanted: false };
  state.doOpen = () => (state.openTarget = 1);
  /** The ending: the whole flower alight, 0..1 (gold within, ember without). */
  state.setLit = (k) => (state.lit = k);
  const g = new THREE.Group();
  g.name = 'lotus';
  g.position.copy(pos);

  /* ── the dais: three broad steps with worn mouldings, and a stair cut into them toward the plain ── */
  const stone = stoneMaterial(normalMap, 0x4c4846, 6, { scale: 0.3, bump: 0.045, contrast: 0.8, course: 0 });
  // (the floor the petals stand on is worn smooth and dark: the heart lies on it as on still water)
  const laid = stone.onBeforeCompile;
  stone.onBeforeCompile = (sh) => {
    laid(sh);
    Object.assign(sh.uniforms, fireLight);
    for (const [from, to] of [
      ['// STONE_COLOUR', 'float worn = smoothstep(3.5, 3.63, vStoneP.y) * smoothstep(0.8, 0.98, vStoneN.y);\n diffuseColor.rgb *= 1.0 - 0.5 * worn;'],
      ['// STONE_NORMAL', 'normal = normalize(mix(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz, 0.72 * worn));'],
      ['roughnessFactor = mix(roughnessFactor, 0.34 + 0.3 * stoneS.g, stoneWet * 0.85);', 'roughnessFactor = mix(roughnessFactor, 0.34 + 0.3 * stoneS.g, stoneWet * 0.85);\n roughnessFactor = mix(roughnessFactor, 0.27 + 0.32 * stoneS.g, worn);'],
      ['#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.directSpecular *= 1.0 - 0.6 * smoothstep(3.5, 3.63, vStoneP.y);'],
      ['#include <common>', '#include <common>\nuniform float fireTime; uniform float firePower;'],
      ['#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + fireOnStone(pos)],
    ]) {
      if (!sh.fragmentShader.includes(from)) throw new Error('lotus: not in the shader: ' + from);
      sh.fragmentShader = sh.fragmentShader.replace(from, to);
    }
  };
  stone.customProgramCacheKey = () => 'lotus-dais-2';
  {
    const pts = [];
    for (const [rad, y0, y1] of [[27.6, -0.8, 0.9], [23.2, 0.9, 2.15], [18.4, 2.15, 3.65]])
      pts.push([rad + 0.7, y0], [rad + 0.55, y0 + 0.28], [rad + 0.12, y0 + 0.36], [rad, y0 + 0.5], [rad, y1 - 0.46], [rad + 0.16, y1 - 0.36], [rad + 0.36, y1 - 0.3], [rad + 0.42, y1 - 0.14], [rad + 0.34, y1 - 0.03], [rad + 0.16, y1]);
    pts.push([0, 3.65]);
    const lathe = new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 120);
    const steps = [];
    const n = 20, rise = 3.65 / n, run = (STAIR.foot - STAIR.head) / n;
    {
      // each step hollowed under its lip, and the lip's edge worn round: that is what shows them from below
      const line = [];
      for (let i = 0; i < n; i++) {
        const z = STAIR.foot - run * i, y = rise * i;
        line.push([z - 0.07, i ? y : -0.6], [z - 0.07, y + rise - 0.085], [z + 0.02, y + rise - 0.06], [z + 0.02, y + rise - 0.03], [z - 0.03, y + rise]);
      }
      line.push([STAIR.head - 1.2, 3.65]);
      const p = [], X = STAIR.half + 0.3;
      for (let i = 0; i + 1 < line.length; i++) {
        const [za, ya] = line[i], [zb, yb] = line[i + 1];
        p.push(-X, ya, za, X, ya, za, X, yb, zb, -X, ya, za, X, yb, zb, -X, yb, zb);
      }
      const b = new THREE.BufferGeometry();
      b.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      b.computeVertexNormals();
      steps.push(b);
    }
    // a low wall down each side of it, with a block for a lamp at every fourth step
    for (const q of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const z = STAIR.foot - 0.2 - i * ((STAIR.foot - STAIR.head) / 5.6), y = Math.max(0, ((STAIR.foot - z) / (STAIR.foot - STAIR.head)) * 3.65);
        const b = new THREE.CylinderGeometry(0.46, 0.66, 3.4, 8);
        b.translate(q * (STAIR.half + 0.62), y - 0.85, z);
        steps.push(flat(b));
        const cap = new THREE.CylinderGeometry(0.62, 0.48, 0.22, 8);
        cap.translate(q * (STAIR.half + 0.62), y + 0.92, z);
        steps.push(flat(cap));
        // the flame (buildLotusAvenue) burns in a dish on it: it hung over the bare stone
        const dish = new THREE.LatheGeometry([[0.14, 0], [0.155, 0.02], [0.1, 0.045], [0.19, 0.075], [0.245, 0.115], [0.235, 0.128], [0.2, 0.112], [0, 0.09]].map(([x, h]) => new THREE.Vector2(x, h)), 26);
        dish.translate(q * (STAIR.half + 0.62), y + 1.03, z);
        steps.push(flat(dish));
      }
    }
    const dais = new THREE.Mesh(mergeGeos([flat(lathe), ...steps]), stone);
    g.add(dais);
  }

  /* ── the petals (great-petals.js) ── */
  const layers = [
    { n: 5, s: 23, tilt: 0.2, r: 3.6, curl: 0.12, off: Math.PI / 5 },
    { n: 7, s: 25, tilt: 0.42, r: 5.8, curl: 0.2, off: 0 },
    { n: 9, s: 24, tilt: 0.74, r: 8.2, curl: 0.3, off: 0 },
    { n: 11, s: 21, tilt: 1.12, r: 11, curl: 0.4, off: Math.PI / 11 },
  ];
  const U = {
    pHeart: { value: new THREE.Vector3(pos.x, pos.y + LOTUS_HEART, pos.z) },
    pAge: { value: 0 },
    pBeat: { value: 1 },
    pPower: { value: 1 },
    pLit: { value: 0 },
    pDoor: { value: 0 },
    pMoon: { value: new THREE.Color(1, 1, 1) },
    pSize: { value: 1 },
  };
  // (the first dice decide the size and the lean of each petal, as the owner knows the flower; the second its twist)
  const r = rng(177), r2 = rng(5501);
  const parting = []; // the six in front that turn aside: { shut, wide, wait }
  const places = [];
  layers.forEach((L, li) => {
    for (let i = 0; i < L.n; i++) {
      const a = (i / L.n) * Math.PI * 2 + L.off;
      // the flower stands open toward the plain: a doorway to the heart
      if ((li === 1 || li === 2) && i === 0) continue;
      if (li === 3 && (i === 0 || i === L.n - 1)) continue;
      const at = Math.atan2(Math.sin(a), Math.cos(a));
      // (each its own size, lean and turn, a little: no two petals of a flower are one petal)
      const p = { s: L.s * (0.96 + 0.08 * ((i * 7) % 3) * 0.5), tilt: L.tilt + (r() - 0.5) * 0.07, turn: a + (r() - 0.5) * 0.06, r: L.r, y: LOTUS_BASE, seed: r(), ring: li, wide: 0.97 + 0.09 * r(), roll: (r() - 0.5) * 0.05 };
      // every petal lays one edge over its neighbour and the other under the next: none cuts through another
      p.curl = L.curl;
      p.twist = 0.2 + 0.1 * r2();
      if (li < 3 && Math.abs(at) < 1) {
        const s = Math.sign(at);
        // (where it comes to rest, west and east: leaning on those behind it and going through none of them)
        const [turn, tilt, away] = [[[1.3, 0.46, 5.5], [1.31, 0.49, 5.5]], [[1.44, 0.8, 8.6], [1.36, 0.87, 8.6]], [[1.38, 0.86, 9.8], [1.38, 0.99, 10.4]]][li][s > 0 ? 1 : 0];
        p.turn = at;
        p.open = { ...p, turn: s * turn, tilt, r: away };
        parting.push({ shut: p, wide: p.open, wait: 2 - li });
      }
      places.push(p);
    }
  });
  // From the plain the doorway is only a gap: seen through it the flower was a fish's tail on a stem. One petal more
  // stands in it for whoever is far off, and lies down as you come.
  const lid = { s: 20.5, tilt: 0.3, turn: 0, r: 7.4, y: LOTUS_BASE, seed: 0.37, ring: 1, wide: 1.1, roll: 0, curl: 0.16, twist: 0 };
  lid.open = { ...lid, tilt: 1.2, r: 8.6 };
  places.push(lid);
  let lidLies = -1;
  const petals = greatPetals({ places, uniforms: U, heart: [[0, 7, 0], [-2.4, 10, 1], [2.4, 9.5, -1]].map((p) => new THREE.Vector3(...p)) });
  g.add(petals.group);

  /* ── the heart ── */
  const heart = buildGreatHeart(glowTex);
  heart.group.position.y = LOTUS_HEART + 0.9;
  g.add(heart.group);
  // the lamps in it: one in the middle, one low in front, that lies on the stair and the water when the petals part
  const GOLD = [1, 0.4, 0.15], LIT = [1, 0.36, 0.105];
  const light = new THREE.PointLight(0xff8a50, 500, 190, 1.6);
  light.position.set(0, LOTUS_HEART, 3);
  g.add(light);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff8a50, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glow.position.set(0, LOTUS_HEART + 1, 6);
  glow.scale.set(60, 50, 1);
  g.add(glow);
  const spill = new THREE.PointLight(0xff8a50, 300, 80, 1.7);
  spill.position.set(0, 6.5, 21);
  g.add(spill);
  scene.add(g);

  /* ── standing on it ── */
  const wall = { x: pos.x, z: pos.z, r: 29.5 };
  colliders.push(wall);
  // (the sides of the stair: met only by one who walks up it)
  for (const q of [-1, 1]) for (let i = 0; i < 9; i++) colliders.push({ x: pos.x + q * (STAIR.half + 1.35), z: pos.z + 14 + i * 2, r: 1 });
  const climb = (z) => Math.max(0, Math.min(1, (STAIR.foot - (z - pos.z)) / (STAIR.foot - STAIR.head)));
  const onStair = (x, z) => Math.abs(x - pos.x) < STAIR.half + 0.4 && z - pos.z > 4;
  /** The height of its stair under (x, z). */
  state.groundAt = (x, z) => (onStair(x, z) ? 3.65 * climb(z) : 0);
  /** Has the player come up the stair and in between the petals? */
  state.entered = (p) => state.door > 0.6 && onStair(p.x, p.z) && p.z - pos.z < STAIR.head - 2.6;

  const BEAT = 1.15;
  const ease = (x) => smooth01(x);
  const mixPlace = (a, b, k) => ({ ...a, turn: a.turn + (b.turn - a.turn) * k, tilt: a.tilt + (b.tilt - a.tilt) * k, r: a.r + (b.r - a.r) * k });
  let doorShown = -1, doorT = 0;
  updaters.push((t, dt = 0.016, camera = null) => {
    const age = t % BEAT, ph = age / BEAT;
    const beat = Math.exp(-ph * 7) + 0.55 * Math.exp(-Math.abs(ph - 0.27) * 22);
    state.pulse = beat;
    state.open += (state.openTarget - state.open) * 0.02;
    const lit = state.lit;
    // the front petals part as you come near, one pair a little after the other (5 seconds), and close behind you
    doorT = Math.max(0, Math.min(1.12, doorT + (state.doorWanted ? dt : -dt) / 5));
    if (doorT !== doorShown) {
      doorShown = doorT;
      state.door = ease(doorT);
      parting.forEach((d, i) => petals.swing(i, mixPlace(d.shut, d.wide, ease((doorT - d.wait * 0.13) / 0.84))));
    }
    wall.r = camera && state.door > 0.6 && onStair(camera.position.x, camera.position.z) ? 0 : 29.5;
    U.pDoor.value = state.door;
    U.pAge.value = age;
    U.pLit.value = lit;
    U.pPower.value = 2.1 + 0.5 * state.open;
    U.pBeat.value = 1.6 * (1 - 0.6 * lit);
    // (no moon in the ending)
    U.pMoon.value.setRGB(0.68, 0.74, 0.86).multiplyScalar(1 - lit);
    // (alight, its heart burns gold)
    light.color.setRGB(...GOLD.map((v, i) => v + (LIT[i] - v) * lit));
    spill.color.copy(light.color);
    heart.uniforms.power.value = 1.7 * farDim.value * (1 + 0.5 * lit);
    heart.uniforms.beat.value = 1.2 * farDim.value;
    heart.uniforms.age.value = age;
    heart.uniforms.time.value = t;
    heart.uniforms.near.value = state.door;
    heart.halo.material.opacity = (0.34 + 0.2 * beat) * farDim.value;
    // (from the plain it is a shape with a lamp in it: fewer faces, and no crown behind the shut doors)
    const off = camera ? Math.hypot(camera.position.x - pos.x, camera.position.z - pos.z) : 0;
    petals.far(off > 95);
    const lies = lit > 0 ? 1 : 1 - smooth01((off - 100) / 50);
    if (lies !== lidLies) {
      lidLies = lies;
      petals.swing(parting.length, { ...mixPlace(lid, lid.open, Math.min(1, lies / 0.6)), y: lid.y - 11 * smooth01((lies - 0.35) / 0.65) }, lies < 1);
    }
    // (never in the ending: its light, its rings and its band of silk are measured on the flower itself)
    const size = 1 + (AFAR.size - 1) * smooth01((off - AFAR.from) / (AFAR.to - AFAR.from)) * (lit > 0 ? 0 : 1);
    if (size !== U.pSize.value) {
      U.pSize.value = size;
      U.pHeart.value.y = pos.y + LOTUS_HEART * size;
      g.scale.setScalar(size);
    }
    heart.crown.visible = state.door > 0.02 || lit > 0 || off < 40;
    heart.dust.visible = state.door > 0.02;
    // (in the ending the star lights the crowd: the flower's own lamps burn lower)
    light.intensity = (300 + beat * 300) * (1 - 0.66 * lit);
    // (it sinks as one climbs under it, or the last steps go flat and pale)
    const up = camera && onStair(camera.position.x, camera.position.z) ? climb(camera.position.z) : 0;
    spill.intensity = (40 + beat * 70) * (1 + state.door * 1.6) * (1 + 0.5 * lit) * (1 - 0.8 * up);
    // (alight, the flower is its own light: the soft glow in front of it would only hide it)
    glow.material.opacity = (0.08 + beat * 0.07) * (1 + state.open) * farDim.value * (1 - 0.75 * lit);
  });
  return state;
};

/* (The root tree and its forest live in forest.js.) */

/* ───────────────────────── the way to the lotus ───────────────────────── */

/**
 * After the owner's reference: the water avenue to the lotus is lined with towers like a city of
 * needles, every ledge and window holding a small warm light, and the water itself is covered in
 * floating candles. Everything here is merged or instanced: one draw for the stone, one for the
 * lights, one for the candles.
 */
/*
 * Where they stand: [x, z, height, the foot's radius, style, what is left of it]. (Measured from the first avenue,
 * which the ending was approved with: the skyline is the same; the towers themselves are new.)
 */
const NEEDLES = [
  // the front row, west and east
  [-20.6, -92, 45.3, 3.5, 1], [-21.5, -101.5, 39.2, 2.9, 0], [-17.2, -112.4, 43.4, 2.6, 0], [-17.6, -120, 31.7, 2.7, 2], [-18.2, -130.6, 23.6, 2.3, 0, 1], [-18.3, -139.2, 26, 2.4, 0], [-19.1, -151.2, 43.1, 3.1, 1], [-17.2, -158.3, 33.5, 3.1, 0],
  [17.8, -92, 30.9, 2.7, 2], [21.7, -102.9, 33.5, 2.2, 0], [19.6, -113.1, 32.2, 2.4, 0], [21.2, -121, 25, 2.5, 0, 1], [18.1, -132.8, 24.2, 3.6, 2], [18.1, -140.7, 45.6, 3.5, 1], [20.8, -150, 25.6, 3.7, 0], [21.4, -160.9, 39.1, 3.6, 0],
  // the tall ones behind
  [-31.8, -96, 78.5, 5.2, 1], [-35.3, -105.7, 65.4, 5.3, 0], [-40.5, -118.8, 82.7, 4.1, 1], [-41.6, -131, 72.5, 3.8, 0], [-39, -145.2, 72.4, 4.1, 0], [-40.4, -156.1, 46.7, 3.3, 0], [-41.5, -166.9, 71.2, 5.2, 0],
  [37.9, -96, 65.5, 5.5, 0], [31.6, -106.2, 76.6, 5.4, 1], [33.7, -120.5, 63.4, 3.3, 0], [30.7, -132, 76.8, 4.5, 1], [41.3, -145.6, 51.8, 4.4, 0], [40.7, -156.3, 54.6, 5.2, 0], [36.8, -166.9, 67.7, 3.2, 0],
];

export const buildLotusAvenue = ({ scene, glowTex, stoneMaterial, normalMap, updaters, colliders, lotusPos, farDim = { value: 1 } }) => {
  const g = new THREE.Group();
  g.name = 'avenue';
  const r = rng(808);
  const lightPts = [];
  const Z_NEAR = -92;
  const low = { value: 0 }, clock = { value: 0 };
  const stone = needleMaterial(0x4b4845, { low, dim: farDim, time: clock });
  {
    // (four towers to a mesh: what is out of sight is left out, and the near ones are drawn before those they hide)
    let M = new Masonry();
    NEEDLES.forEach(([x, z, h, w, style, broken], i) => {
      // (a face toward the water, not quite square to it)
      gothicTower(M, r, lightPts, { x, z, h, w, turn: (x > 0 ? -1 : 1) * Math.PI * 0.5 + (r() - 0.5) * 0.5, detail: Math.abs(x) < 25 ? 2 : 1, style, broken: !!broken });
      colliders.push({ x, z, r: w * 1.3 + 0.5 }); // (round, about a square: its corners too, or the eye went through the stone there)
      if (i % 4 < 3 && i < NEEDLES.length - 1) return;
      const block = new THREE.Mesh(M.geometry(), stone);
      block.castShadow = block.receiveShadow = true;
      g.add(block);
      M = new Masonry();
    });
  }
  {
    // what is left of a wall round the back of the flower: the pale sky showed under its petals like a tear in them
    const M = new Masonry();
    brokenWall(M, rng(9107), { x: lotusPos.x, z: lotusPos.z, rad: 28.4, thick: 1, from: 1.72, to: 4.56, tall: 5.6 });
    // (a stump of it stands on the dais too, under the low petal east of the stair, where the gap showed from nearer)
    brokenWall(M, rng(213), { x: lotusPos.x, z: lotusPos.z, rad: 21.9, thick: 1.1, from: 0.58, to: 0.94, tall: 4.2, foot: 2 });
    const wall = new THREE.Mesh(M.geometry(), stone);
    wall.receiveShadow = true;
    g.add(wall);
  }
  // and a flame on every block beside the flower's stair
  for (const q of [-1, 1]) for (let i = 0; i < 6; i++) {
    const k = i / 5.6;
    lightPts.push([lotusPos.x + q * (STAIR.half + 0.62), Math.min(3.65, k * 3.65 * 1.02) + 1.17, lotusPos.z + STAIR.foot - 0.2 - k * (STAIR.foot - STAIR.head), 2.5 + 0.5 * r()]); // (2: far off only, see stairFires)
  }
  g.add(stairFires(lotusPos));

  // candles floating on the water: they drift together in flotillas, with dark water between, and leave a
  // way open down the middle
  const NC = 1800;
  const flames = [];
  for (let n = 0; flames.length < NC && n < 90000; n++) {
    const z = Z_NEAR + 8 - r() * (Z_NEAR + 8 - lotusPos.z - 31);
    const spread = 15 + Math.max(0, (Z_NEAR - z) * 0.05);
    const x = (r() - 0.5) * 2 * spread;
    const crowd = fbm(x * 0.11 + 7, z * 0.085, 3) + 0.1 * Math.exp(-(((Math.abs(x) - 4.5) / 3) ** 2));
    if (r() > smooth01((crowd - 0.44) / 0.2) + 0.035 || (Math.abs(x) < 1.5 && r() > 0.12)) continue;
    flames.push([x, 0.07, z, r()]);
  }
  // (and the lamps that stand on the towers' ledges: the same flame, on stone)
  flames.push(...lightPts);
  const cp = new Float32Array(flames.length * 3);
  const cs = new Float32Array(flames.length);
  flames.forEach(([x, y, z, k], i) => {
    cp.set([x, y, z], i * 3);
    cs[i] = k;
  });
  const candleGeo = new THREE.BufferGeometry();
  candleGeo.setAttribute('position', new THREE.BufferAttribute(cp, 3));
  candleGeo.setAttribute('seed', new THREE.BufferAttribute(cs, 1));
  // Each a small flame over its own warm halo. Where they crowd together at the far end the brightest one
  // counts and they are not added up (2,600 of them in one line were a white bar), and a few burn
  // bright among many embers.
  const candleMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.MaxEquation,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneFactor,
    uniforms: { time: clock, scale: { value: 600 }, dim: farDim, quiet: { value: 0 }, low, drawScale },
    vertexShader: /* glsl */ `
      attribute float seed; uniform float time; uniform float scale; uniform float dim; uniform float quiet; uniform float low; uniform float drawScale; varying float vA; varying float vNear;
      void main() {
        float stair = step(1.5, seed), one = seed - 2.0 * stair;
        vec3 p = position;
        float afloat = step(p.y, 0.1);
        p.y += (0.05 + sin(time * 0.8 + seed * 30.0) * 0.03) * afloat;
        p.x += sin(time * 0.1 + seed * 9.0) * 0.4 * afloat;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float want = scale * (0.42 + one * 0.22) / -mv.z;
        // (smaller than a pixel or two it fades instead of shrinking)
        float size = clamp(want, 2.2, 46.0);
        vA = (0.75 + 0.25 * sin(time * (1.5 + seed * 3.0) + seed * 40.0)) * dim * mix(mix(1.0, 0.01 + 0.54 * smoothstep(16.0, 3.0, position.y), low), 1.0 - quiet, afloat) * (0.3 + 1.1 * one * one) * min(1.0, want * want / (size * size)) * mix(1.0, 0.5, smoothstep(30.0, 95.0, -mv.z)) * mix(1.0, smoothstep(42.0, 60.0, -mv.z), stair);
        vNear = smoothstep(9.0, 26.0, size);
        gl_PointSize = size * drawScale;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA; varying float vNear;
      void main() {
        vec2 q = gl_PointCoord * 2.0 - 1.0; // y down
        float y = -q.y;
        float r = length(q - vec2(0.0, -0.08 * vNear));
        float halo = pow(max(1.0 - r, 0.0), 2.6);
        // the flame: a drop, wide at the foot, drawn to a point; far away only a spark
        float w = 0.115 * smoothstep(-0.13, 0.02, y) * (1.0 - smoothstep(0.03, 0.44, y));
        // and under it the wax it stands in, lit from within
        float wax = vNear * smoothstep(1.0, 0.72, length(vec2(q.x / 0.21, (y + 0.17) / 0.062)));
        float flame = mix(exp(-r * r * 26.0), smoothstep(w, w * 0.35, abs(q.x) + 0.012) * step(0.001, w), vNear);
        gl_FragColor = vec4((vec3(1.0, 0.42, 0.12) * halo * mix(0.75, 0.34, vNear) + vec3(0.62, 0.25, 0.07) * wax + mix(vec3(1.0, 0.5, 0.16), vec3(1.0, 0.78, 0.44), smoothstep(-0.06, 0.12, y)) * flame * 3.4) * vA, 1.0);
      }`,
  });
  const candles = new THREE.Points(candleGeo, candleMat);
  candles.frustumCulled = false;
  g.add(candles);
  // a few real lights so the stone and water catch the glow (none near the lotus: one stood inside its
  // outer petals and burnt a white ball on them)
  const lamps = [];
  for (const [x, z] of [[-11, -103], [11, -116], [-11, -130], [11, -141]]) {
    const l = new THREE.PointLight(0xffa864, 70, 42, 1.6);
    l.position.set(x, 3, z);
    g.add(l);
    lamps.push(l);
  }
  scene.add(g);
  const resize = () => {
    // (on a phone drawScale already counts the finer drawing: once is enough)
    const k = (innerHeight * Math.min(devicePixelRatio, 1.5) * 0.9) / Math.max(1, drawScale.value);
    candleMat.uniforms.scale.value = k;
  };
  updaters.push((t) => {
    resize();
    clock.value = t;
    fireLight.fireTime.value = t;
    fireLight.firePower.value = farDim.value * (1 - 0.5 * low.value);
  });
  return {
    zNear: Z_NEAR,
    zFar: lotusPos.z,
    /** 0: every ledge and window lit; 1: only the lamps near the water. */
    setLow(k) {
      low.value = k;
      // (and the candles on the water burn lower: seen from the plain, thousands of them in one line were a white bar)
      candleMat.uniforms.quiet.value = 0.93 * k;
      for (const l of lamps) l.intensity = 70 * (1 - 0.65 * k);
    },
  };
};
