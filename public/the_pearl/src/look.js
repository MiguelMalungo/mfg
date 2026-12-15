/*
 * The two candidate looks (PLAN.md section 9, question 2: "Show me both first"). Chosen by the address:
 *
 *   ?look=film   the modern 3D animated-film look: light that wraps softly round skin and cloth, a warm key and a cool
 *                fill, a bright rim, skin that lets light through at thin places, wet eyes with a catchlight and a
 *                glint in the iris, a soft contact shadow, a little glow on the brightest things, depth haze, a
 *                painted sky, a film grade.
 *   ?look=ink    the hand-drawn 1990s look: two or three flat tones a material with one clean shadow edge (and the
 *                cast shadows cut just as clean), ink lines of even weight drawn from the depth picture, a flat
 *                painted backdrop, no shine anywhere except one designed highlight in each eye.
 *   ?look=wash   ink and wash on paper (the owner's pointer of 2026-12-08): its own module, wash.js.
 *
 * Without ?look nothing here is loaded and the picture is the plain one of M0.
 *
 * Both looks find their way by MATERIAL NAMES, so any later character or place gets the look with no new code:
 *   skin lid | hair brow | tunic trousers (cloth) | boots belt (leather) | eye_white iris pupil | mouth
 *   test_ground test_block test_box (the test yard) | standin_* (the grey mannequin) | anything else: cloth.
 * A name may carry a suffix (skin.001, tunic_gold): the part before the first . or _ that is not a known name is
 * dropped; see roleOf().
 *
 *   const look = makeLook('film', { renderer, camera, picture })
 *   look.dress(root)        new materials for every mesh under root (hero, props)
 *   look.stage(chapter)     dresses a chapter's scene and sets its light, sky, haze and grade
 *   look.decorate(hero)     things that follow the hero (film: the contact shadow)
 *   look.update(dt)         once a frame (keeps view-space light directions current)
 */
import * as THREE from 'three/webgpu';
import {
  Fn, float, vec3, uniform, normalView, positionViewDirection, diffuseColor, BRDF_Lambert, smoothstep, luminance,
  normalize, dot, mix, materialColor,
} from 'three/tsl';
import { makeWashLook } from './wash.js';

export const LOOKS = ['film', 'ink', 'wash'];

/* ───────── which part is which ───────── */
const ROLES = {
  skin: 'skin', lid: 'skin', hair: 'hair', brow: 'hair', tunic: 'cloth', trousers: 'cloth', boots: 'leather',
  belt: 'leather', eye_white: 'eyeWhite', iris: 'iris', pupil: 'pupil', mouth: 'mouth',
  test_ground: 'ground', test_block: 'stone', test_box: 'wood', standin_grey: 'clay', standin_joint: 'clay',
};
export function roleOf(name = '') {
  const n = name.toLowerCase();
  if (ROLES[n]) return ROLES[n];
  const base = n.split('.')[0];
  if (ROLES[base]) return ROLES[base];
  for (const k of Object.keys(ROLES)) if (base.startsWith(k + '_') || base.startsWith(k)) return ROLES[k];
  return 'cloth';
}

// The test yard is grey in M0; a look shows it in plain warm stone, the same colours for both looks, so the two can be
// compared fairly. (Still a test yard: the yellow line stays.)
const YARD = { ground: 0xb7a688, stone: 0xe9ddc5, wood: 0x8f5a32 };

/* ───────── painted skies ───────── */
// film: an equirectangular canvas (the horizon stays where the world's is), also the light the sky gives (environment)
function skyTexture() {
  const W = 1024, H = 512;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  const hz = H / 2;
  {
    const sky = g.createLinearGradient(0, 0, 0, hz);
    sky.addColorStop(0, '#3f78c4');
    sky.addColorStop(0.6, '#78aee3');
    sky.addColorStop(0.86, '#a9cbea');
    sky.addColorStop(0.96, '#d8e2e4');
    sky.addColorStop(1, '#f0dcbe');
    g.fillStyle = sky;
    g.fillRect(0, 0, W, hz);
    const ground = g.createLinearGradient(0, hz, 0, H);
    ground.addColorStop(0, '#e8d3b2');
    ground.addColorStop(0.25, '#bfa47c');
    ground.addColorStop(1, '#7d6447');
    g.fillStyle = ground;
    g.fillRect(0, hz, W, H - hz);
    // soft painted clouds: blurred warm-lit shapes, darker undersides
    g.filter = 'blur(5px)';
    const cloud = (x, y, w, h, top, bottom) => {
      const c = g.createLinearGradient(0, y - h, 0, y + h);
      c.addColorStop(0, top);
      c.addColorStop(1, bottom);
      g.fillStyle = c;
      for (let i = 0; i < 7; i++) {
        g.beginPath();
        g.ellipse(x + (i - 3) * w * 0.22, y + Math.sin(i * 1.7) * h * 0.25, w * (0.25 + 0.12 * Math.cos(i * 2.3)), h * (0.6 + 0.3 * Math.sin(i)), 0, 0, Math.PI * 2);
        g.fill();
      }
    };
    for (const [x, y, w, h] of [[140, 222, 70, 10], [430, 212, 90, 13], [700, 228, 55, 8], [900, 204, 75, 11]])
      cloud(x, y, w, h, 'rgba(255,251,243,0.97)', 'rgba(212,214,230,0.92)');
    g.filter = 'none';
    // the sun's glow where the key light comes from (light dir -0.45, 0.8, 0.4)
    const d = new THREE.Vector3(-0.45, 0.8, 0.4).normalize();
    const u = (Math.atan2(d.z, d.x) / (2 * Math.PI) + 0.5) * W;
    const v = (0.5 - Math.asin(d.y) / Math.PI) * H;
    const sun = g.createRadialGradient(u, v, 0, u, v, 140);
    sun.addColorStop(0, 'rgba(255,248,225,1)');
    sun.addColorStop(0.15, 'rgba(255,236,200,0.75)');
    sun.addColorStop(1, 'rgba(255,230,190,0)');
    g.fillStyle = sun;
    g.fillRect(0, 0, W, hz);
  }
  const t = new THREE.CanvasTexture(cv);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ink: a painted backdrop, as in a hand-drawn film: a band round the camera from just under the horizon to 42 degrees
// up, painted at about 22 texels a degree (sharp on a phone), with flat bands of sky, flat clouds with one shade and a
// flat far ground. Above it, the top band's colour. Drawn first and into no depth, so no ink line runs along it.
const BACK = { top: '#6c9fcc', bands: [['#6c9fcc', 42], ['#8bb8da', 24], ['#b3d0e0', 11], ['#dce5da', 3.5]], ground: ['#c2ad86', '#b09a73'] };
function inkBackdrop() {
  const W = 4096, H = 1024, LO = -4, HI = 42; // degrees at the canvas's foot and head; the texture repeats twice round
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  const yOf = (deg) => H * (1 - (deg - LO) / (HI - LO));
  for (let i = 0; i < BACK.bands.length; i++) {
    const [col, from] = BACK.bands[i];
    const to = BACK.bands[i + 1]?.[1] ?? 0;
    g.fillStyle = col;
    g.fillRect(0, yOf(from), W, yOf(to) - yOf(from) + 1);
  }
  g.fillStyle = BACK.ground[0];
  g.fillRect(0, yOf(0), W, H - yOf(0));
  g.fillStyle = BACK.ground[1];
  g.fillRect(0, yOf(-1.2), W, H - yOf(-1.2));
  // a far line of low hills, one flat tone
  g.fillStyle = '#c9b892';
  g.beginPath();
  g.moveTo(0, yOf(0));
  for (let x = 0; x <= W; x += 32) g.lineTo(x, yOf(0.9 + 0.8 * Math.sin(x / 260) + 0.5 * Math.sin(x / 97 + 1.3)));
  g.lineTo(W, yOf(0));
  g.fill();
  const pxDeg = W / 180;
  const cloud = (x, deg, s) => {
    const y = yOf(deg);
    const lobes = [[-1.1, 0.15, 0.55], [-0.45, -0.25, 0.75], [0.3, -0.1, 0.65], [0.95, 0.15, 0.5]];
    g.fillStyle = '#a7c0d4'; // the shade, a little below
    for (const [dx, dy, r] of lobes) (g.beginPath(), g.ellipse(x + dx * s, y + dy * s + s * 0.18, r * s, r * s * 0.6, 0, 0, Math.PI * 2), g.fill());
    g.fillStyle = '#f7f2e6';
    for (const [dx, dy, r] of lobes) (g.beginPath(), g.ellipse(x + dx * s, y + dy * s, r * s, r * s * 0.58, 0, 0, Math.PI * 2), g.fill());
    g.fillStyle = '#a7c0d4';
    g.fillRect(x - 1.55 * s, y + s * 0.32, 3.1 * s, s * 0.1);
  };
  for (const [x, deg, s] of [[0.04, 13, 3.2], [0.2, 20, 4.2], [0.36, 9, 2.4], [0.52, 26, 3.6], [0.66, 15, 3.0], [0.83, 22, 4.0], [0.95, 7, 2.0]])
    cloud(x * W, deg, s * pxDeg);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(2, 1);
  t.anisotropy = 4;
  const R = 150;
  const top = R * Math.tan((HI * Math.PI) / 180), foot = R * Math.tan((LO * Math.PI) / 180);
  const geo = new THREE.CylinderGeometry(R, R, top - foot, 96, 1, true);
  geo.translate(0, (top + foot) / 2, 0);
  const mat = new THREE.MeshBasicNodeMaterial({ map: t, side: THREE.BackSide, depthWrite: false, fog: false });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'backdrop';
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  // under the band, down to straight below: the far ground's flat tone (seen from high up, past a place's edge)
  const skirt = new THREE.Mesh(
    new THREE.ConeGeometry(R, 200, 96, 1, true),
    new THREE.MeshBasicNodeMaterial({ color: new THREE.Color(BACK.ground[1]), side: THREE.DoubleSide, depthWrite: false, fog: false }),
  );
  skirt.rotation.x = Math.PI; // (the cone's point straight down, its rim at the band's foot)
  skirt.position.y = foot - 100;
  skirt.renderOrder = -10;
  skirt.frustumCulled = false;
  mesh.add(skirt);
  return mesh;
}

/* ───────── film: light that wraps, and skin that lets light through ───────── */
class FilmLightingModel extends THREE.PhysicalLightingModel {
  direct(data, builder) {
    const m = builder.material;
    const { lightDirection, lightColor, reflectedLight } = data;
    const dotNL = normalView.dot(lightDirection);
    // wrapped diffuse: the light reaches past the terminator, tinted (skin: the red goes farthest, as under real skin)
    const w = m.filmWrap;
    const wrapped = dotNL.add(w).div(w.add(1)).clamp();
    const extra = wrapped.sub(dotNL.clamp()).max(0);
    reflectedLight.directDiffuse.addAssign(extra.mul(lightColor).mul(m.filmWrapTint).mul(BRDF_Lambert({ diffuseColor: diffuseColor.rgb })));
    if (m.filmSSS) {
      // light through thin places (ears, fingers, the nose's edge) when the light is behind them
      const h = lightDirection.add(normalView.mul(0.4)).normalize();
      const back = positionViewDirection.dot(h.negate()).saturate().pow(3).mul(m.filmSSS);
      reflectedLight.directDiffuse.addAssign(back.mul(lightColor).mul(m.filmSSSColor).mul(diffuseColor.rgb));
    }
    super.direct(data, builder);
  }
}
class FilmMaterial extends THREE.MeshPhysicalNodeMaterial {
  setupLightingModel() {
    return new FilmLightingModel(this.useClearcoat, this.useSheen, false, false, false, false, false, false);
  }
}

/* ───────── ink: flat tones with one clean edge ───────── */
class InkLightingModel extends THREE.LightingModel {
  direct({ lightDirection, lightColor, reflectedLight }, builder) {
    const m = builder.material;
    const dotNL = normalView.dot(lightDirection);
    // lit or not: a clean edge where the surface turns from the sun, and a clean edge where a cast shadow falls
    const facing = smoothstep(m.inkEdge.sub(0.015), m.inkEdge.add(0.015), dotNL);
    const unshadowed = smoothstep(0.4, 0.6, luminance(lightColor).div(m.inkKeyLum));
    const lit = facing.mul(unshadowed);
    // a third, lighter tone where the light falls straight on (hair, skin; cloth has none)
    const hi = smoothstep(0.84, 0.87, dotNL).mul(lit).mul(m.inkHi);
    const base = diffuseColor.rgb;
    reflectedLight.directDiffuse.addAssign(base.mul(m.inkKeyTint.sub(m.inkShade)).mul(lit).add(base.mul(hi)));
  }
  indirect(builder) {
    // the shadow tone: the base colour shifted cool (or warm, for skin), flat; no light from the sky
    builder.context.reflectedLight.indirectDiffuse.addAssign(diffuseColor.rgb.mul(builder.material.inkShade));
  }
}
class InkMaterial extends THREE.MeshStandardNodeMaterial {
  setupLightingModel() {
    return new InkLightingModel();
  }
}

/* ───────── one look ───────── */
export function makeLook(name, { renderer, camera, picture }) {
  if (!LOOKS.includes(name)) throw new Error(`no look named ${name}`);
  if (name === 'wash') return makeWashLook({ renderer, camera, picture }); // (ink and wash on paper: wash.js)
  const FILM = name === 'film';
  const keyDirWorld = new THREE.Vector3(-0.45, 0.8, 0.4).normalize(); // as light.js's default sun
  const keyDirView = uniform(new THREE.Vector3(0, 1, 0)); // toward the key light, in view space (updated each frame)
  const keyLum = uniform(1); // ink: the sun's full brightness, so a cast shadow can be told from light
  const keyTint = uniform(new THREE.Color(1.04, 1.0, 0.93));
  const made = new Map(); // old material -> new (a material shared by meshes is made once)
  let sun = null;
  let backdrop = null;
  // film: blurred (variance) shadow maps, soft without the grain a wide PCF filter shows; ink keeps PCF and cuts it clean
  if (FILM) renderer.shadowMap.type = THREE.VSMShadowMap;

  // the designed highlight in each eye: a spot where the surface faces a fixed direction in view space
  const catchDir = normalize(vec3(-0.32, 0.42, 0.85));
  const catchlight = (lo, hi) => smoothstep(lo, hi, dot(normalView, catchDir));
  const fresnel = float(1).sub(dot(normalView, positionViewDirection).saturate());

  function filmMaterial(src, role) {
    const m = new FilmMaterial();
    m.name = src.name;
    m.color.copy(src.color);
    if (src.map) m.map = src.map;
    if (src.aoMap) (m.aoMap = src.aoMap), (m.aoMapIntensity = 0.85);
    m.side = src.side;
    m.roughness = 0.75;
    m.metalness = 0;
    m.filmWrap = float(0.35);
    m.filmWrapTint = vec3(0.85, 0.85, 0.85);
    m.filmSSS = null;
    let rim = 0.25;
    let rimCol = vec3(1.0, 0.9, 0.75);
    let emissive = null;
    switch (role) {
      case 'skin':
        m.roughness = 0.52;
        m.specularIntensity = 0.35;
        m.filmWrap = float(0.55);
        m.filmWrapTint = vec3(1.0, 0.5, 0.32);
        m.filmSSS = float(0.9);
        m.filmSSSColor = vec3(1.0, 0.32, 0.18);
        rim = 0.38;
        break;
      case 'hair':
        m.roughness = 0.42;
        m.specularIntensity = 0.6;
        m.filmWrap = float(0.3);
        m.sheen = 0.5;
        m.sheenColor = new THREE.Color(0.75, 0.55, 0.38);
        m.sheenRoughness = 0.35;
        rim = 0.5;
        break;
      case 'cloth':
        m.roughness = 0.88;
        m.specularIntensity = 0.2;
        m.filmWrap = float(0.45);
        m.sheen = 0.3;
        m.sheenColor = src.color.clone().lerp(new THREE.Color(1, 1, 1), 0.3);
        m.sheenRoughness = 0.6;
        rim = 0.3;
        break;
      case 'leather':
        m.roughness = 0.5;
        m.specularIntensity = 0.45;
        m.filmWrap = float(0.25);
        rim = 0.22;
        break;
      case 'eyeWhite':
      case 'iris':
      case 'pupil': {
        m.roughness = role === 'eyeWhite' ? 0.35 : 0.3;
        m.clearcoat = 1;
        m.clearcoatRoughness = 0.04;
        m.filmWrap = float(0.4);
        if (role === 'eyeWhite') m.color.lerp(new THREE.Color(0.96, 0.93, 0.9), 0.5);
        rim = 0;
        // a soft catchlight on top of the coat's own reflection, so the eye always reads wet
        let e = vec3(1.0, 0.98, 0.95).mul(catchlight(0.955, 0.985)).mul(1.6);
        // the iris glows on the side away from the light, as light gathers in a real eye's lens
        if (role === 'iris')
          e = e.add(materialColor.rgb.mul(dot(normalView, keyDirView.negate()).saturate().pow(1.5)).mul(1.4));
        emissive = e;
        break;
      }
      case 'mouth':
        m.roughness = 0.45;
        m.filmWrap = float(0.3);
        rim = 0;
        break;
      case 'ground':
        m.color.setHex(YARD.ground);
        m.roughness = 0.95;
        m.filmWrap = float(0.15);
        rim = 0;
        break;
      case 'stone':
        m.color.setHex(YARD.stone);
        m.roughness = 0.9;
        m.filmWrap = float(0.2);
        rim = 0;
        break;
      case 'wood':
        m.color.setHex(YARD.wood);
        m.roughness = 0.7;
        m.filmWrap = float(0.2);
        rim = 0;
        break;
      case 'clay':
        m.roughness = 0.6;
        m.filmWrap = float(0.4);
        rim = 0.3;
        break;
    }
    if (rim > 0) {
      // the rim: brightest on edges that face up and away from the camera, as from a light behind and above
      const r = rimCol.mul(fresnel.pow(3.2)).mul(normalView.y.mul(0.35).add(0.65)).mul(rim);
      emissive = emissive ? emissive.add(r) : r;
    }
    if (emissive) m.emissiveNode = emissive;
    return m;
  }

  // shadow tone (multiplies the base colour), and how much the third tone lifts
  const INK = {
    skin: { shade: [0.86, 0.68, 0.66], hi: 0, edge: -0.08 },
    hair: { shade: [0.58, 0.52, 0.66], hi: 0.22, edge: 0.12 },
    cloth: { shade: [0.64, 0.62, 0.8], hi: 0, edge: 0.05 },
    leather: { shade: [0.6, 0.55, 0.68], hi: 0.12, edge: 0.05 },
    eyeWhite: { shade: [0.86, 0.86, 0.95], hi: 0, edge: -0.2 },
    iris: { shade: [0.75, 0.72, 0.85], hi: 0, edge: -0.2 },
    pupil: { shade: [1, 1, 1], hi: 0, edge: -0.2 },
    mouth: { shade: [0.75, 0.68, 0.75], hi: 0, edge: 0 },
    ground: { shade: [0.7, 0.66, 0.8], hi: 0, edge: 0 },
    stone: { shade: [0.68, 0.65, 0.8], hi: 0, edge: 0.02 },
    wood: { shade: [0.62, 0.56, 0.7], hi: 0, edge: 0.02 },
    clay: { shade: [0.62, 0.62, 0.75], hi: 0, edge: 0.05 },
  };
  function inkMaterial(src, role) {
    const p = INK[role] || INK.cloth;
    const m = new InkMaterial();
    m.name = src.name;
    m.color.copy(src.color);
    if (YARD[role]) m.color.setHex(YARD[role]);
    if (src.map) m.map = src.map;
    m.side = src.side;
    m.roughness = 1;
    m.metalness = 0;
    m.inkShade = vec3(...p.shade);
    m.inkHi = float(p.hi);
    m.inkEdge = float(p.edge);
    m.inkKeyLum = keyLum;
    m.inkKeyTint = keyTint;
    // the one shine allowed: a crisp designed highlight, the same in every eye
    if (role === 'eyeWhite' || role === 'iris' || role === 'pupil') m.emissiveNode = vec3(1, 1, 1).mul(catchlight(0.952, 0.958));
    return m;
  }

  function dressMesh(o) {
    const one = (src) => {
      if (!src || !(src.isMeshStandardMaterial || src.isMeshPhysicalMaterial) || src.wireframe) return src;
      if (made.has(src)) return made.get(src);
      const role = roleOf(src.name);
      const m = FILM ? filmMaterial(src, role) : inkMaterial(src, role);
      made.set(src, m);
      return m;
    };
    o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material);
  }

  const look = {
    name,
    roleOf,
    /** New materials for every mesh under root. */
    dress(root) {
      root.traverse((o) => o.isMesh && dressMesh(o));
    },
    /** Dresses a chapter's scene and sets its light, sky, haze. Call once, after the chapter's load(). */
    stage(ch) {
      const scene = ch.scene;
      look.dress(scene);
      let sky = null;
      if (FILM) {
        // the painted sky on a dome round the camera that the haze does not touch (a scene background would be
        // hazed over); the same picture lights the scene from the sky (environment)
        sky = skyTexture();
        scene.background = new THREE.Color(0x3f78c4);
        const dome = new THREE.Mesh(
          new THREE.SphereGeometry(200, 64, 32),
          new THREE.MeshBasicNodeMaterial({ map: sky, side: THREE.BackSide, depthWrite: false, fog: false }),
        );
        dome.material.map.mapping = THREE.UVMapping; // (a sphere's own UVs are equirectangular)
        dome.name = 'backdrop';
        dome.renderOrder = -10;
        dome.frustumCulled = false;
        scene.add(dome);
        backdrop = dome;
        const env = sky.clone();
        env.mapping = THREE.EquirectangularReflectionMapping;
        env.needsUpdate = true;
        sky = env;
      } else {
        scene.background = new THREE.Color(BACK.top);
        backdrop = inkBackdrop();
        scene.add(backdrop);
      }
      // the grid of the test yard: kept faint, and out of the depth picture (ink would draw every line twice)
      scene.traverse((o) => {
        if (o.isLineSegments && !o.isMesh) {
          o.material.depthWrite = false;
          o.material.color = new THREE.Color(FILM ? 0x7d6a50 : 0x8a7756);
          o.material.opacity = FILM ? 0.18 : 0.22;
        }
      });
      const L = ch.light;
      if (L?.sun) {
        sun = L.sun;
        sun.shadow.bias = -0.0005;
        if (FILM) {
          sun.color.setHex(0xffdcb0);
          sun.intensity = 2.9;
          // (a blurred map needs fewer texels: 1024 instead of 2048 quarters the blur's work; radius scaled to match)
          sun.shadow.mapSize.set(1024, 1024);
          sun.shadow.radius = 3;
          sun.shadow.blurSamples = 8;
          sun.shadow.bias = -0.0008;
          sun.shadow.normalBias = 0.04;
          L.sky.color.setHex(0xb8cff0);
          L.sky.groundColor.setHex(0x9a7c58);
          L.sky.intensity = 0.55;
          // the cool fill, from the side away from the sun; no shadow
          const fill = new THREE.DirectionalLight(0x93b2ff, 0.75);
          fill.position.set(6, 3, -4);
          scene.add(fill);
          scene.environment = sky;
          scene.environmentIntensity = 0.45;
          scene.fog = new THREE.Fog(0xdcdcd4, 22, 120);
        } else {
          sun.color.setHex(0xffffff);
          sun.intensity = 1;
          sun.shadow.radius = 2;
          sun.shadow.bias = -0.001;
          sun.shadow.normalBias = 0.05; // (a flat-toned surface shows any shadow acne as noise)
          keyLum.value = sun.intensity * 0.999;
          L.sky.intensity = 0; // (the ink lighting ignores it; set to 0 so nothing else uses it either)
          scene.fog = new THREE.Fog(0xdce5da, 35, 140); // a painter's lighter, flatter distance
        }
      }
    },
    /** Things that follow the hero: in the film look, a soft shadow where he touches the ground. */
    decorate(hero) {
      if (!FILM) return;
      const cv = document.createElement('canvas');
      cv.width = cv.height = 128;
      const g = cv.getContext('2d');
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(0,0,0,0.62)');
      r.addColorStop(0.45, 'rgba(0,0,0,0.32)');
      r.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
      const tex = new THREE.CanvasTexture(cv);
      const mat = new THREE.MeshBasicNodeMaterial({ color: 0x3a2a1c, alphaMap: tex, transparent: true, depthWrite: false, fog: false });
      const blob = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.7), mat);
      blob.name = 'contactShadow';
      blob.rotation.x = -Math.PI / 2;
      blob.position.y = 0.012;
      blob.renderOrder = 1;
      hero.root.add(blob);
    },
    /** The picture's grade for this look (picture.js setLook). */
    grade: FILM
      ? {
          toneMapping: THREE.ACESFilmicToneMapping,
          exposure: 0.7, // (three's ACES curve brightens by 1 / 0.6 itself)
          tint: [1.02, 1.0, 0.97],
          contrast: 0.2,
          sat: 1.2,
          split: { shadows: [0.88, 0.95, 1.1], highlights: [1.05, 1.0, 0.92], amount: 0.35 },
          vignette: 0.16,
          glow: { strength: 0.25, radius: 0.55, threshold: 1.0 },
        }
      : {
          toneMapping: THREE.NoToneMapping,
          exposure: 1,
          tint: [1, 1, 1],
          contrast: 0,
          sat: 1.06,
          outline: { color: [0.16, 0.1, 0.08], cssPx: 1.2, k0: 0.012, k1: 0.03 },
        },
    update() {
      // (the backdrop stands round the camera, as far as the sky)
      if (backdrop) backdrop.position.set(camera.position.x, camera.position.y, camera.position.z);
      if (sun) {
        const d = sun.position.clone().sub(sun.target.position).normalize();
        keyDirView.value.copy(d.transformDirection(camera.matrixWorldInverse));
      } else keyDirView.value.copy(keyDirWorld).transformDirection(camera.matrixWorldInverse);
    },
  };
  picture.setLook(look.grade);
  return look;
}
