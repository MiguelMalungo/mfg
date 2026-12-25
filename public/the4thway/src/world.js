import * as THREE from 'three';
import { createWater } from './water.js';
import { applyStone, stoneMap } from './stone.js';
import { buildMenhir } from './menhir.js';
import { buildRuins } from './ruins.js';
import { fbm, smoothstep, tileNormalMap, moonTexture, glowTexture } from './textures.js';
import { latticeTexture } from './lattice.js';
import { buildSpire, buildLotus, buildLotusAvenue } from './monuments.js';
import { buildTree } from './forest.js';
import { buildInterior, buildCutscene } from './tower-interior.js';
import { buildLotusInterior } from './lotus-interior.js';
import { giveWay } from './give-way.js';
import { PictureLoader } from './pictures.js';

/*
 * The plain of sleepers: sky, moon, terrain, reflecting water, and the three monuments
 * (the spire of rings, the lotus, the root tree). Everything is generated in code.
 */

export const MOON_POS = new THREE.Vector3(0, 400, -900);
export const START = new THREE.Vector3(0, 0, 34);
export const SPIRE = new THREE.Vector3(-78, 0, -150);
export const LOTUS = new THREE.Vector3(0, 0, -175);
export const TREE = new THREE.Vector3(82, 0, -150);
// The key art's palette: an overcast, moonlit, silver-grey night. Mist is lighter than the stone,
// so distant things read as dark silhouettes fading into it.
const FOG = new THREE.Color(0.078, 0.1, 0.114);
// (the sky as it was darker, before 2026-12-24: still what the lantern's metal mirrors, see envScene)
const ENV_FOG = new THREE.Vector3(0.036, 0.05, 0.058);
// inside the forest the air is a bright teal mist, as in the owner's film (refs/forest-film-*.jpg)
const OLD_FOG = new THREE.Color(0.036, 0.05, 0.058);
const FOREST_FOG = new THREE.Color(0.04, 0.17, 0.15);
const FOREST_DENSITY = 0.021; // trunks 25 m away are a little hazed; at 70 m they are shapes in the mist
// near the tower: a deep blue-teal night, as in the owner's reference
const SPIRE_FOG = new THREE.Color(0.016, 0.034, 0.042);
const INSIDE_FOG = new THREE.Color(0.03, 0.027, 0.024);
// the way to the lotus: warm amber air, as in the owner's reference
const LOTUS_HEMI = new THREE.Color(0xc08a5a);
const MIST_FILL = new THREE.Color(0xaeb8ca);
const LOTUS_FOG = new THREE.Color(0.13, 0.075, 0.04);
// inside the lotus: a dark night over the lake, warm only low on the horizon (refs/lotus-beam.webp)
const LOTUS_IN_FOG = new THREE.Color(0.034, 0.031, 0.027);
// the finale's dawn: warm air, the gate and the crowd clear at 90 m (not used since 2026-11-28: the ending stays night)
const DAWN_FOG = new THREE.Color(0.13, 0.065, 0.06);
// the ending's night, after the owner's film (refs/ending-film-*.jpg): dark warm air, the spires brown-black in it
const VIGIL_FOG = new THREE.Color(0.026, 0.019, 0.013);
const VIGIL_HEMI = new THREE.Color(0.36, 0.4, 0.34);
const STAR_LIGHT = new THREE.Color(1.0, 0.76, 0.54), MOON_LIGHT = new THREE.Color();

/** Ground height at a point. The middle is a shallow flooded basin; mountains ring the horizon. */
export const heightAt = (x, z) => {
  const r = Math.hypot(x, z);
  let h = -0.34 + (fbm(x * 0.06 + 10, z * 0.06 + 5, 4) - 0.5) * 0.5;
  // (no islands and no slab: the owner wants the whole plain to be still grey water)
  // low, distant hills: in the mist they are only a faint line under the moon
  const m = smoothstep(190, 360, r);
  h += m * m * (5 + fbm(x * 0.011 + 3, z * 0.011 + 9, 5) * 70);
  return h;
};

const SKY_VERT = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

const SKY_FRAG = /* glsl */ `
  uniform float time;
  uniform vec3 moonDir;
  uniform vec3 horizon;
  uniform float teal;
  uniform float dusk;
  uniform float warm;
  uniform float stars;
  uniform float lake;
  uniform float dawn;
  uniform float vigil;
  uniform vec3 treeDir;
  uniform float air;
  uniform sampler2D lattice;
  varying vec3 vDir;
  float hash3(vec3 p) { return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = p - i;
    return texture2D(lattice, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0).r;
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; }
    return v;
  }
  float fbm2(vec2 p) { return 0.6 * noise(p) + 0.38 * noise(p * 2.03 + 7.1); } // (the broad half of it)
  // A far range of hills: how much of it stands at this height above the horizon. The mist hides its foot.
  float range(vec2 az, float el, float freq, float low, float high, float soft) {
    float n = noise(az * freq + 31.7) * 0.6 + noise(az * freq * 2.7 + 11.3) * 0.28 + noise(az * freq * 7.1) * 0.12;
    float top = mix(low, high, smoothstep(0.2, 0.85, n));
    return smoothstep(top + soft, top - soft, el) * smoothstep(-0.2, 0.9, el / top);
  }
  void main() {
    vec3 d = normalize(vDir);
    float up = max(d.y, 0.0);
    float md = max(dot(d, moonDir), 0.0);
    // (where the mist, the lake's night or the ending's covers the whole sky, there is no cloud to work out)
    bool open = teal < 0.7 && lake < 0.995 && vigil < 0.995;
    // in the forest only the mist shows: the clouds, stars and corona below need not be worked out
    if (teal > 0.995 && dusk + warm + lake + dawn + vigil < 0.001) {
      gl_FragColor = vec4(horizon * (0.3 + 0.82 * pow(1.0 - up, 2.0) + 0.3 * pow(max(dot(d, treeDir), 0.0), 5.0)), 1.0);
      return;
    }
    // an overcast night: slate overhead, pale mist at the horizon
    // (air: the plain's grey night of the key art, 1; 0 the darker sky that the metal mirrors)
    vec3 zenith = mix(vec3(0.008, 0.011, 0.016), vec3(0.02, 0.025, 0.032), air);
    vec3 col = mix(horizon, zenith, pow(up, 0.5));
    float c = 0.5;
    float fade = smoothstep(-0.02, 0.3, d.y);
    if (open) {

    // a high, thin deck of cloud covering the whole sky, in two layers that drift apart
    vec2 uv = d.xz / (d.y + 0.22);
    float c1 = fbm(uv * 0.9 + vec2(time * 0.004, time * 0.002));
    float c2 = fbm(uv * 2.3 - vec2(time * 0.006, 0.0) + c1 * 1.5);
    c = smoothstep(0.25, 0.85, c1 * 0.65 + c2 * 0.45);
    // the cloud is dark where it is thick, silver where the moon shines through it
    vec3 lit = vec3(0.26, 0.3, 0.34) * (pow(md, 5.0) * 0.6 + mix(0.04, 0.24, air));
    vec3 shade = mix(vec3(0.014, 0.017, 0.023), vec3(0.024, 0.029, 0.036), air);
    vec3 cloud = mix(lit, shade, smoothstep(0.35, 0.95, c) * (1.0 - pow(md, 6.0) * 0.6));
    float bare = air * (1.0 - min(1.0, 2.0 * max(dusk, warm))); // (near the tower and the lotus the night's own colour covers it)
    if (bare > 0.0 && fade > 0.0 && c < 0.999) {
      // the side of each bank that looks at the moon is silver: less cloud lies that way than here
      vec2 toMoon = normalize(moonDir.xz / (moonDir.y + 0.22) - uv + 1e-4);
      float ahead = fbm2(uv * 0.9 + vec2(time * 0.004, time * 0.002) + toMoon * 0.16);
      float rim = smoothstep(0.0, 0.16, c1 + (c2 - 0.5) * 0.12 - ahead - 0.02);
      cloud += vec3(0.135, 0.158, 0.185) * rim * (0.45 + 0.55 * md * md) * (1.0 - 0.5 * smoothstep(0.7, 1.0, c)) * bare;
    }
    col = mix(col, cloud, (0.55 + 0.45 * c) * fade);
    if (air > 0.0) {
      // the mist stands higher than the hills: they are darker shapes in it, never paler than the sky;
      // and behind the land's own hills two more ranges, each fainter
      float band = air * (1.0 - 0.8 * warm);
      col = mix(col, horizon * 1.5, exp(-up * 6.5) * 0.92 * band);
      vec2 az = normalize(d.xz + 1e-5);
      float el = d.y / max(length(d.xz), 1e-3);
      col = mix(col, horizon * 1.22, range(az, el, 2.6, 0.05, 0.2, 0.012) * 0.75 * band);
      col = mix(col, horizon * 0.98, range(az.yx, el, 3.7, 0.03, 0.13, 0.006) * 0.75 * band);
    }
    }

    // a few stars in the thinnest gaps: round points of several sizes, the brightest ones twinkling
    float star = 0.0;
    float s = 0.0;
    if (teal < 0.7) for (int k = 0; k < 2; k++) {
      vec3 sp = d * (k == 0 ? 150.0 : 310.0);
      vec3 cell = floor(sp);
      float h = hash3(cell + float(k) * 17.0);
      vec3 jit = vec3(hash3(cell + 1.7), hash3(cell + 5.3), hash3(cell + 9.1)) - 0.5;
      float dd = length(fract(sp) - 0.5 - jit * 0.5);
      float keep = step(k == 0 ? 0.985 : 0.988, h);
      float mag = fract(h * 37.0);
      float size = (k == 0 ? 0.2 : 0.27) * (0.45 + 0.75 * mag);
      star += keep * smoothstep(size, size * 0.25, dd) * (0.35 + 0.65 * mag) * (k == 0 ? 0.75 + 0.25 * sin(time * (1.5 + mag * 2.5) + h * 90.0) : 0.55);
      s = max(s, h);
    }
    col += vec3(0.8, 0.85, 1.0) * star * smoothstep(0.1, 0.4, d.y) * mix(1.0 - smoothstep(0.2, 0.5, c), 1.0, clamp(stars - 1.0, 0.0, 1.0) * 0.7) * 0.5 * stars;

    // the moon's corona in the haze: tight and bright, then a wide soft veil
    col += vec3(0.62, 0.68, 0.78) * (pow(md, 90.0) * 0.45 + pow(md, 14.0) * 0.12 + pow(md, 3.0) * 0.025);
    float lum = dot(col, vec3(0.3, 0.59, 0.11));
    // in the forest there is no sky, only the mist: brightest low down and toward the hollow, dark overhead
    if (teal > 0.0) {
      float toTree = pow(max(dot(d, treeDir), 0.0), 5.0);
      vec3 mist = horizon * (0.3 + 0.82 * pow(1.0 - up, 2.0) + 0.3 * toTree); // (the fog in atmosphere.js uses the same shape)
      col = mix(col, mist, smoothstep(0.0, 0.7, teal));
    }
    // near the tower: dark teal-blue, the clouds only faintly silvered
    col = mix(col, vec3(0.012, 0.03, 0.038) + pow(lum, 1.4) * vec3(0.3, 0.5, 0.56), dusk * 0.88);
    // on the way to the lotus: a warm, amber night
    // (glowing low down, over the candles; dark overhead)
    float low = exp(-up * 3.2);
    col = mix(col, vec3(0.036, 0.022, 0.013) + vec3(0.1, 0.055, 0.025) * low + pow(lum, 1.25) * vec3(0.95, 0.58, 0.3), warm * 0.95);
    // over the lotus's lake: a clear, grey-black night with a few stars, a little paler low down (the lens turns its darks green)
    vec3 lakeSky = mix(vec3(0.038, 0.035, 0.031), vec3(0.023, 0.0225, 0.0205), smoothstep(0.0, 0.6, d.y)) + vec3(0.8, 0.85, 1.0) * star * 0.32 * smoothstep(0.1, 0.4, d.y);
    col = mix(col, lakeSky, lake);
    // the finale's dawn (refs/finale-gate.webp): indigo overhead, violet, and an orange-red horizon,
    // strongest toward the gate (-z); the clouds lit orange from below; stars stay
    if (dawn > 0.0) {
      vec3 hz = normalize(vec3(d.x, 0.0, d.z) + 1e-4);
      float toward = pow(max(dot(hz, vec3(0.0, 0.0, -1.0)), 0.0), 2.0);
      vec3 dsky = mix(vec3(0.16, 0.08, 0.2), vec3(0.012, 0.018, 0.075), smoothstep(0.03, 0.45, d.y));
      dsky = mix(dsky, vec3(1.0, 0.34, 0.1) * (0.3 + 0.9 * toward), pow(1.0 - up, 9.0) * (0.6 + 0.4 * toward));
      vec3 dcloud = mix(vec3(0.95, 0.4, 0.18) * (0.3 + 0.7 * toward), vec3(0.06, 0.045, 0.09), smoothstep(0.3, 0.95, c));
      dsky = mix(dsky, dcloud, smoothstep(0.35, 0.8, c) * fade * 0.7);
      dsky += vec3(0.8, 0.85, 1.0) * star * 0.6 * smoothstep(0.15, 0.5, d.y);
      // a milky band rising from behind the gate
      float band = exp(-pow(d.x * 5.0, 2.0)) * smoothstep(0.0, 0.4, -d.z) * smoothstep(0.0, 0.3, d.y);
      dsky += vec3(0.3, 0.26, 0.36) * band * (0.6 + 0.4 * fbm(d.xy * 18.0)) * 0.35;
      col = mix(col, dsky, dawn);
    }
    // the ending's night (refs/ending-film-*.jpg): green-black overhead with a few stars, and a low
    // orange haze on the horizon, strongest toward the lotus (-z)
    if (vigil > 0.0) {
      vec3 hz = normalize(vec3(d.x, 0.0, d.z) + 1e-4);
      float toward = pow(max(dot(hz, vec3(0.0, 0.0, -1.0)), 0.0), 1.5);
      vec3 vs = mix(vec3(0.026, 0.043, 0.033), vec3(0.009, 0.015, 0.011), smoothstep(0.0, 0.5, d.y));
      vs += vec3(0.8, 0.85, 1.0) * star * 0.32 * smoothstep(0.1, 0.4, d.y);
      vs += vec3(0.5, 0.2, 0.06) * pow(1.0 - up, 10.0) * (0.2 + 0.8 * toward) + vec3(0.09, 0.04, 0.018) * pow(1.0 - up, 4.0) * toward;
      col = mix(col, vs, vigil);
    }
    gl_FragColor = vec4(col, 1.0);
  }`;

const stoneMaterial = (normalMap, color = 0x3b4049, repeat = 1, stone = {}) => {
  const n = normalMap.clone();
  n.repeat.set(repeat, repeat);
  n.needsUpdate = true;
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.05, normalMap: n, normalScale: new THREE.Vector2(0.35, 0.35) });
  // weathered stone (stone.js); a material that sets its own onBeforeCompile calls applyStone itself
  m.onBeforeCompile = (sh) => applyStone(sh, { wet: 1, lichen: 0.5, ...stone });
  return m;
};


export const buildWorld = async (scene, renderer, letters = null) => {
  // phones and tablets get smaller shadow and reflection maps
  const LOW = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
  // Graphics chips that sort out hidden surfaces by themselves before shading (every phone's and
  // tablet's, and Apple's in its computers): drawing the forest's wood once for depth alone gains
  // them nothing, and costs the same triangles twice (see forest.js).
  const sortsItself = (() => {
    if (LOW) return true;
    try {
      const gl = renderer.getContext();
      const info = gl.getExtension('WEBGL_debug_renderer_info');
      return /Apple|Mali|Adreno|PowerVR/i.test(String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)));
    } catch {
      return false;
    }
  })();
  scene.fog = new THREE.FogExp2(FOG, 0.0046);
  scene.background = FOG.clone();
  const normalMap = tileNormalMap(256, 20, 2.4, 7);
  const glowTex = glowTexture();
  const updaters = [];
  const colliders = [];
  const moonDir = MOON_POS.clone().normalize();
  /*
   * The plain and all that stands on it. The tower's hall, the thread scene and the lake inside the
   * lotus stand far off and are never seen from the plain, nor it from them; so only the place you are
   * in is drawn, mirrored in its water and lit by its lamps (see `update`). Before, all of them were
   * drawn all the time: the hall's seventy-two masks were a quarter of every frame on the plain.
   */
  const outdoor = new THREE.Group();
  outdoor.name = 'plain';
  scene.add(outdoor);

  /* ── sky and moon ── */
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { time: { value: 0 }, moonDir: { value: moonDir }, air: { value: 1 }, lattice: { value: latticeTexture() }, horizon: { value: new THREE.Vector3(FOG.r, FOG.g, FOG.b) }, teal: { value: 0 }, dusk: { value: 0 }, warm: { value: 0 }, stars: { value: 1 }, lake: { value: 0 }, dawn: { value: 0 }, vigil: { value: 0 }, treeDir: { value: new THREE.Vector3(0, 0, -1) } },
    vertexShader: SKY_VERT,
    fragmentShader: SKY_FRAG,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2400, 48, 24), skyMat);
  sky.name = 'sky';
  // Drawn after everything solid (it used to be first): the clouds and stars are worked out only for
  // the pixels where the sky is really seen, not behind the water, the towers and the trees as well.
  sky.renderOrder = 30;
  sky.frustumCulled = false;
  scene.add(sky);

  // The moon fills a third of the sky, as in the key art. Its disc darkens toward the limb,
  // and the haze in front of it lifts its shadows.
  const moonMat = new THREE.ShaderMaterial({
    fog: false,
    uniforms: { map: { value: null }, tint: { value: 0 }, fade: { value: 0 }, gain: { value: 1.12 }, haze: { value: new THREE.Vector3(FOG.r, FOG.g, FOG.b) } },
    vertexShader: /* glsl */ `varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() { vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `uniform sampler2D map; uniform float tint; uniform float fade; uniform float gain; uniform vec3 haze; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main() {
        vec3 albedo = texture2D(map, vUv).rgb;
        float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0);
        float limb = 0.78 + 0.22 * pow(mu, 0.5); // a full moon is nearly flat-lit
        // stretch the photo's contrast a little: highlands bright, the seas a clear grey
        float l = dot(albedo, vec3(0.3, 0.59, 0.11));
        vec3 col = vec3(pow(l, 1.05) * 1.5) * limb * vec3(0.96, 0.99, 1.06) * gain;
        // thin cloud passing in front
        col = mix(col, haze * 4.0, 0.1 + 0.1 * (1.0 - mu));
        // the amber moon of the lotus avenue: dimmer, so the tone curve doesn't bleach its colour
        col *= mix(vec3(1.0), vec3(0.8, 0.44, 0.2), tint);
        gl_FragColor = vec4(col, 1.0 - fade);
      }`,
  });
  moonMat.transparent = true; // it fades out at dawn
  const moon = new THREE.Mesh(new THREE.SphereGeometry(250, 96, 64), moonMat);
  moon.position.copy(MOON_POS);
  moon.rotation.y = -Math.PI / 2; // the map's centre (the familiar near side) faces the plain
  // NASA's LRO colour mosaic (public domain, assets/moon/SOURCE.txt); the procedural moon is the fallback.
  // Everyone begins with the half-size copy, a sixth of the download; on a computer the full one takes its place
  // while the dark lifts from the first picture (sharpenMoon). Phones and tablets keep the small one.
  const moonPicture = (url, then, otherwise) =>
    new PictureLoader().load(
      url,
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        then(t);
      },
      undefined,
      otherwise,
    );
  const moonThere = new Promise((done) => {
    const show = (t) => (moonMat.uniforms.map.value = t);
    moonPicture('./assets/moon/moon_2k.jpg', (t) => done(show(t)), () => done(show(moonTexture())));
  });
  // pale placeholder until the photo arrives (the procedural map is only built if it fails)
  moonMat.uniforms.map.value = Object.assign(new THREE.DataTexture(new Uint8Array([214, 216, 222, 255]), 1, 1), { needsUpdate: true });
  moon.name = 'moon';
  outdoor.add(moon);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xc4cfe6, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.position.copy(MOON_POS);
  halo.scale.set(1500, 1500, 1);
  outdoor.add(halo);

  // The sky also lights the metal of the lantern through an environment map. The map is made from
  // copies of the sky and the moon that keep their own settings, so that it can be made again just as
  // it was if the graphics are lost and given back (see `restore`).
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  const envCopies = [sky, moon].map((m) => {
    const copy = m.clone();
    copy.material = m.material.clone();
    const U = copy.material.uniforms;
    // (the sky it mirrors is the darker one the lantern and the arm were made under)
    if (U.air) (U.air.value = 0), (U.lattice.value = latticeTexture()), U.horizon.value.copy(ENV_FOG);
    if (U.haze) U.haze.value.copy(ENV_FOG);
    if (U.gain) U.gain.value = 1.3;
    envScene.add(copy);
    return { copy, of: m };
  });
  const bakeEnv = () => {
    const old = scene.environment;
    scene.environment = pmrem.fromScene(envScene, 0, 1, 4000).texture;
    old?.dispose();
  };
  // On a first visit its shaders take the graphics card a third of a second, and the page would stand still for it. So
  // they are asked for now, by a baking that draws nothing, and the map itself is made when the plain is built.
  pmrem._renderer = Object.create(renderer, { render: { value: (s, eye) => renderer.compile(s, eye) } });
  pmrem.fromScene(envScene, 0, 1, 4000).dispose();
  pmrem._renderer = renderer;
  scene.environmentIntensity = 0.7;

  await giveWay();
  /* ── light ── */
  const hemi = new THREE.HemisphereLight(0x7d8798, 0x2b313a, 1.5);
  scene.add(hemi);
  const HEMI = hemi.color.clone();
  const HEMI_FOREST = new THREE.Color(0x3f8f86);
  const moonLight = new THREE.DirectionalLight(0xd3dcf0, 2.5);
  moonLight.position.copy(moonDir).multiplyScalar(100);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.set(LOW ? 1024 : 2048, LOW ? 1024 : 2048);
  moonLight.shadow.bias = -0.0004;
  moonLight.shadow.normalBias = 0.03;
  const sc = moonLight.shadow.camera;
  sc.left = sc.bottom = -32;
  sc.right = sc.top = 32;
  sc.near = 1;
  sc.far = 260;
  scene.add(moonLight);
  scene.add(moonLight.target);
  // The moon is behind everything you walk toward, so on its own it leaves only silhouettes.
  // The mist scatters its light back: a soft, shadowless fill from behind the walker, as in the key art.
  const mistFill = new THREE.DirectionalLight(0xaeb8ca, 0.8);
  const MIST_FROM = new THREE.Vector3(20, 22, 100);
  mistFill.position.copy(MIST_FROM);
  scene.add(mistFill);

  /* ── terrain ── */
  const terrainGeo = new THREE.PlaneGeometry(760, 760, 240, 240);
  terrainGeo.rotateX(-Math.PI / 2);
  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    pos.setY(i, heightAt(x, z));
    const tone = 0.75 + fbm(x * 0.08, z * 0.08, 3) * 0.5;
    colors[i * 3] = tone * 0.95;
    colors[i * 3 + 1] = tone;
    colors[i * 3 + 2] = tone * 1.08;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  await giveWay();
  terrainGeo.computeVertexNormals();
  // The whole basin lies under the water, which lets nothing through: its triangles are left out.
  // (A margin is kept: anything that comes within a hand of the surface stays.)
  {
    const src = terrainGeo.index.array;
    const keep = [];
    for (let i = 0; i < src.length; i += 3) {
      if (pos.getY(src[i]) > -0.06 || pos.getY(src[i + 1]) > -0.06 || pos.getY(src[i + 2]) > -0.06) keep.push(src[i], src[i + 1], src[i + 2]);
    }
    terrainGeo.setIndex(keep);
  }
  const terrainMat = stoneMaterial(normalMap, 0x4a505a, 110);
  terrainMat.vertexColors = true;
  // The flooded temple floor: large paving stones in staggered rows, dark joints, per-stone tone.
  // It blends into natural rock toward the mountains.
  terrainMat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\n vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vWPos;
        float ph(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float paveJoint;`,
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          vec2 p = vWPos.xz;
          float rowH = 1.7;
          float row = floor(p.y / rowH);
          float off = ph(vec2(row, 3.1)) * 4.0;
          float w = 1.5 + ph(vec2(row, 7.7)) * 1.9;
          float col = floor((p.x + off) / w);
          float fx = fract((p.x + off) / w);
          float fy = fract(p.y / rowH);
          float edge = min(min(fx, 1.0 - fx) * w, min(fy, 1.0 - fy) * rowH);
          paveJoint = 1.0 - smoothstep(0.012, 0.055, edge);
          vec2 cell = vec2(col, row);
          float tone = 0.78 + 0.38 * ph(cell);
          // chipped corners and worn patches inside each stone
          float wear = smoothstep(0.55, 0.95, ph(floor(p * 3.0) + cell));
          float inBasin = 0.0; // no paving: the plain is water (owner, 2026-11-12)
          diffuseColor.rgb *= mix(1.0, tone * (1.0 - paveJoint * 0.82) * (1.0 - wear * 0.12), inBasin);
          paveJoint *= inBasin;
          // stone under the water is darker and slightly tinted by it
          float under = 1.0 - smoothstep(-0.12, 0.04, vWPos.y);
          diffuseColor.rgb *= mix(vec3(1.0), vec3(0.42, 0.5, 0.56), under);
        }
        {
        }`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        // wet stone at and below the waterline is glossier; joints stay rough
        float wetBand = smoothstep(-0.12, 0.0, vWPos.y) * (1.0 - smoothstep(0.0, 0.25, vWPos.y));
        roughnessFactor = mix(roughnessFactor, 0.55, wetBand * (1.0 - paveJoint));`,
      );
  };
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.name = 'terrain';
  terrain.receiveShadow = true;
  // after the water (and the water after the things that stand in it), so what is hidden is not shaded
  terrain.renderOrder = 20;
  outdoor.add(terrain);

  await giveWay();
  /* ── water (see water.js): a still, dark mirror; footsteps send rings across it ── */
  const waterNormals = tileNormalMap(512, 30, 1.5, 23);
  const waterObj = createWater({
    size: 760,
    normalMap: waterNormals,
    // (as many pixels as 1024 × 1024, in the shape of a screen)
    mirrorSize: LOW ? 512 : 1344,
    mirrorHeight: LOW ? 512 : 768,
    margin: 3,
    wind: 1,
    damp: 0.985,
    settle: 0.0035,
    deepColor: 0x11151a,
    calm: 0.016,
    reflectBase: 0.24,
    reach: 70,
    sparkle: 0.5,
    ripples: true,
    rippleSize: 64,
    bed: stoneMap(),
  });
  const water = waterObj.mesh;
  water.name = 'water';
  water.renderOrder = 10;
  outdoor.add(water);

  /* ── the three monuments (see monuments.js) ── */
  // lights that the fog does not touch (rings, halos, the avenue's lamps) are dimmed by hand where the air is thick
  const farDim = { value: 1 };
  // in the ending the other places' own lights (the tower's cold rings, the forest's veins) are hushed
  const hush = { value: 1 };
  const ctx = { scene: outdoor, glowTex, stoneMaterial, normalMap, updaters, colliders, farDim, hush };
  // (how long each part took to build: performance.getEntriesByType('mark') in the console)
  // (and between them the page gets its turn: give-way.js)
  const mark = (name) => (performance.mark('fw:built ' + name), giveWay());
  waterObj.ask(renderer);
  await mark('sky, land and water');
  const spire = buildSpire({ ...ctx, pos: SPIRE });
  await mark('spire');
  const lotus = buildLotus({ ...ctx, pos: LOTUS });
  await mark('lotus');
  const forest = await buildTree({ ...ctx, pos: TREE, depthFirst: !sortsItself, lite: LOW });
  forest.water = waterObj;
  {
    // the mirror is a second drawing of the world: the forest gives it a lighter wood (forest.js)
    const mirror = water.onBeforeRender;
    water.onBeforeRender = (...a) => {
      forest.mirrored(true);
      mirror(...a);
      forest.mirrored(false);
    };
  }
  await mark('forest');
  const avenue = buildLotusAvenue({ ...ctx, lotusPos: LOTUS });
  await mark('avenue');
  const ruins = buildRuins({ scene: outdoor, colliders });
  await mark('ruins');
  // (the places that cannot be seen from here come later: see buildHidden)
  let interior = null, cutscene = null, lotusIn = null;

  /* ── the standing stones, with words cut in both faces (menhir.js) ── */
  const steles = [];
  const _look = new THREE.Vector3();
  // The words are cut when their typeface is here. It comes from another house: the whole opening used to wait for it, up
  // to six seconds. Now the stones stand blank until then, under the title, where nobody can tell (main.js: `carved`).
  const uncut = [];
  let typeThere = !letters;
  const wordsCut = Promise.resolve(letters).then(async () => {
    typeThere = true;
    for (; uncut.length; await giveWay()) uncut.shift().cut();
  });
  const addStele = (x, z, faceYaw, lines, opts = {}) => {
    const y = Math.max(heightAt(x, z), forest.groundAt(x, z), -0.1);
    const stone = buildMenhir(opts.symbol, lines, Math.round(x * 37 + z * 11) + 4000);
    if (typeThere) stone.cut();
    else uncut.push(stone);
    stone.group.position.set(x, y, z);
    stone.group.rotation.y = faceYaw;
    outdoor.add(stone.group);
    colliders.push({ x, z, r: 1.1 });
    updaters.push((t, dt, camera) => stone.update(Math.hypot(camera.position.x - x, camera.position.z - z)));
    steles.push({
      pos: new THREE.Vector3(x, y + 1.9, z), // the middle of what is carved
      facing: new THREE.Vector3(Math.sin(faceYaw), 0, Math.cos(faceYaw)),
      light: stone.light,
      reveal: 0,
      progress: 0,
      readAt: -99,
      seen: false,
      required: !!opts.required,
      read: false,
      lines,
      /** From an eye looking along dir: how far it is, how far off the line of sight (radians), how squarely its words are seen (0 edge on, 1 full). */
      from(eye, dir) {
        const s = this;
        _look.copy(s.pos).sub(eye);
        const d = Math.max(0.01, Math.hypot(_look.x, _look.z));
        const off = Math.acos(Math.min(1, Math.max(-1, (_look.x * dir.x + _look.y * dir.y + _look.z * dir.z) / _look.length())));
        return { d, off, face: Math.abs(_look.x * s.facing.x + _look.z * s.facing.z) / d };
      },
    });
  };
  addStele(START.x + 3.4, START.z - 7.5, -0.35, ['Here nothing', 'is lost.', 'Only time,', 'and distance.'], { symbol: 'hourglass', required: true });
  // Teaching stones: the ideas of the Fourth Way, in a few carved words each (original lines,
  // after Gurdjieff and Ouspensky). Each faces the way you come from.
  // the plain's teaching stones are the level's first task: read each one with the raised lantern
  const teach = (x, z, lines, opts) => addStele(x, z, Math.atan2(START.x - x, START.z - z), lines, { ...opts, required: true });
  await giveWay();
  teach(-7.2, 22, ['Self-observation:', 'see yourself', 'as you are,', 'without judging', 'or changing.'], { symbol: 'observe' });
  await giveWay();
  addStele(-9, 6, 0.6, ['What sleeps', 'cannot be carried.', 'Only lit.'], { symbol: 'sleep', required: true });
  await giveWay();
  teach(10, 4, ['Self-remembering:', 'attention', 'two ways at once,', 'out to what I see,', 'and back to me.'], { symbol: 'attention' });
  await giveWay();
  teach(-12, -22, ['Three brains:', 'each works', 'at its own speed,', 'and each wants', 'to rule alone.'], { symbol: 'brains' });
  await giveWay();
  teach(14, -48, ['Seven centres:', 'thinking, feeling,', 'moving, instinctive,', 'sexual, and two', 'higher ones,', 'always awake.'], { symbol: 'seven' });

  // everything solid casts moon shadows; the sky, moon, glows and water do not
  const castShadows = (o) => {
    if (o.isMesh && !o.userData.noShadow && o !== terrain && o !== water && o !== sky && o !== moon && o.material.blending === THREE.NormalBlending && !o.material.transparent && !o.material.isShaderMaterial && !o.material.isMeshBasicMaterial) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  };
  scene.traverse(castShadows);
  await giveWay();
  bakeEnv();
  const shadowTexel = 64 / 2048;

  const DEEP = waterObj.uniforms.deepColor.value.clone(), DEEP_OLD = new THREE.Color(0x020304);
  let forestAmt = 0;
  // in the forest the light comes from the bright mist round the hollow, toward the way in
  const FOREST_FROM = forest.out.clone().multiplyScalar(-100).setY(28);
  const FOREST_LIGHT = new THREE.Color(0.3, 0.95, 0.8);
  const _treeAt = new THREE.Vector3();
  let spireAmt = 0;
  let lotusAmt = 0;
  let lotusInAmt = 0;
  let dawn = 0;
  let vigil = 0, vigilLight = 0.6;
  MOON_LIGHT.copy(moonLight.color);
  const world = {
    /** The ambient light of the place you are in, for things that are not lit by the scene's lamps. */
    crowdLight: new THREE.Color(0.5, 0.56, 0.66),
    water,
    waterObj,
    /** The plain and all that stands on it: what belongs to the plain is added here, not to the scene. */
    outdoor,
    /** Keeps the moon's shadow box centred on the player, snapped to texels so it doesn't shimmer. */
    followShadow(p) {
      const x = Math.round(p.x / shadowTexel) * shadowTexel;
      const z = Math.round(p.z / shadowTexel) * shadowTexel;
      moonLight.target.position.set(x, 0, z);
      moonLight.position.set(x + moonDir.x * 150, moonDir.y * 150, z + moonDir.z * 150);
      moonLight.target.updateMatrixWorld();
    },
    /** What cannot be made out from where the game begins: the first picture does not wait for it (main.js). */
    late: [...forest.late, ruins.mesh],
    lotus,
    spire,
    forest,
    interior,
    cutscene,
    lotusIn,
    /** The tower's hall, the thread scene and the lake inside the lotus: main.js has them built when the plain is done. */
    async buildHidden() {
      world.interior = interior = await buildInterior({ scene, glowTex });
      await giveWay();
      world.cutscene = cutscene = buildCutscene({ scene, glowTex, normalMap });
      await mark('tower hall');
      world.lotusIn = lotusIn = buildLotusInterior({ scene, glowTex, normalMap });
      for (const place of [interior, cutscene, lotusIn]) place.group.traverse(castShadows);
      await mark('lotus lake');
    },
    addStele,
    /** The words are in the stones (they wait for their typeface). */
    wordsCut,
    /** (the first picture waits for it) */
    moonThere,
    /** The moon at its full sharpness: main.js asks for it when the first picture is up. */
    sharpenMoon: async () => {
      if (LOW) return;
      await moonThere;
      await new Promise((done) =>
        moonPicture('./assets/moon/moon.jpg', (t) => {
          const small = moonMat.uniforms.map.value;
          renderer.initTexture(t);
          moonMat.uniforms.map.value = t;
          small.dispose();
          done();
        }, done),
      );
    },
    /** The three places wake when the companion does. */
    openDoors() {
      spire.open();
      lotus.doOpen();
      forest.open();
    },
    steles,
    colliders,
    /** What the lens should know of this place (picture.js `place`), every frame. */
    lens: { forest: 0, lake: 0, vigil: 0, avenue: 0, hall: false, scene: false, mist: 0, air: new THREE.Color() },
    get lotusInAmt() {
      return lotusInAmt;
    },
    /** How far inside the forest the eye is, 0 to 1. */
    get forestAmt() {
      return forestAmt;
    },
    /** The finale's dawn, 0 (night) to 1. */
    get dawn() {
      return dawn;
    },
    set dawn(v) {
      dawn = v;
    },
    /** The ending's night, 0 to 1 (finale.js asks for it). */
    get vigil() {
      return vigil;
    },
    set vigil(v) {
      vigil = v;
    },
    /** How brightly the ending's star shines on the plain (of the moon's own light). */
    set starlight(v) {
      vigilLight = v;
    },
    /** Everything on the plain shows and hides itself as it does for an eye there (before the first picture: main.js). */
    settle(eye) {
      for (const u of updaters) u(0, 0, eye);
    },
    /** Re-render the environment map from the sky as it is now (a brief hitch: call it rarely). */
    refreshEnv() {
      for (const { copy, of } of envCopies) {
        for (const [name, u] of Object.entries(of.material.uniforms)) {
          if (name === 'air' || name === 'gain') continue;
          const to = copy.material.uniforms[name];
          if (u.value?.isVector3 || u.value?.isColor) to.value.copy(u.value);
          else to.value = u.value;
        }
      }
      bakeEnv();
    },
    /** The graphics were lost and given back: make again what was made once (the environment map). */
    restore() {
      scene.environment = null; // (what it held is gone with the old graphics)
      bakeEnv();
    },
    update(t, dt, camera) {
      skyMat.uniforms.time.value = t;
      // how far inside the forest the camera is: near the root tree, or along the path out of it
      {
        const tx = TREE.x, tz = TREE.z;
        const ux = forest.out.x, uz = forest.out.z;
        const px = camera.position.x - tx, pz = camera.position.z - tz;
        const along = Math.max(0, Math.min(95, px * ux + pz * uz));
        const d = Math.hypot(px - ux * along, pz - uz * along);
        const inRing = Math.hypot(px, pz);
        // (the wood is some 40 m wide on each side of its channel)
        const f = Math.max(1 - smoothstep(32, 50, d), 1 - smoothstep(50, 70, inRing));
        forestAmt += (f - forestAmt) * (1 - Math.exp(-dt * 1.5));
        forest.here = forestAmt;
        // the tower's zone: its dais and the stepping stones toward the plain
        const sx = 0 - SPIRE.x, sz = 34 - SPIRE.z;
        const sl = Math.hypot(sx, sz);
        const qx = camera.position.x - SPIRE.x, qz = camera.position.z - SPIRE.z;
        const sAlong = Math.max(0, Math.min(75, (qx * sx + qz * sz) / sl));
        const sd = Math.hypot(qx - (sx / sl) * sAlong, qz - (sz / sl) * sAlong);
        const sf = 1 - smoothstep(25, 55, sd);
        spireAmt += (sf - spireAmt) * (1 - Math.exp(-dt * 1.5));
        // the lotus avenue's zone: the band of water between the towers, up to the lotus
        const lz = camera.position.z, lx = camera.position.x;
        const inLotus = lotusIn.contains(camera.position);
        const inAve = inLotus ? 1 : (1 - smoothstep(30, 60, Math.abs(lx))) * smoothstep(-70, -100, lz) * (1 - smoothstep(-200, -215, lz));
        lotusAmt += (inAve - lotusAmt) * (1 - Math.exp(-dt * 1.5));
        lotusInAmt = inLotus ? 1 : 0; // (one only ever comes there out of a white-out: its own night is there at once)
        // only the place you are in is drawn (and each mirror costs a whole second drawing)
        const inHall = interior.contains(camera.position);
        lotusIn.group.visible = inLotus;
        interior.group.visible = inHall;
        outdoor.visible = !inLotus && !inHall && !cutscene.active;
        water.visible = !inLotus;
        // (the plain's bright air is left behind at the first trees: the forest was made with a darker night round it)
        const underTrees = smoothstep(0.03, 0.5, forestAmt);
        scene.fog.color.copy(FOG).lerp(OLD_FOG, underTrees).lerp(SPIRE_FOG, spireAmt).lerp(FOREST_FOG, forestAmt).lerp(LOTUS_FOG, lotusAmt);
        scene.fog.color.lerp(LOTUS_IN_FOG, lotusInAmt);
        skyMat.uniforms.warm.value = lotusAmt * (1 - 0.75 * lotusInAmt);
        skyMat.uniforms.stars.value = 1 + 3 * lotusInAmt;
        skyMat.uniforms.lake.value = lotusInAmt;
        moonMat.uniforms.tint.value = lotusAmt;
        // over the lake the pillar is the only great light: no moon
        moon.visible = halo.visible = !inLotus;
        mistFill.color.copy(MIST_FILL).lerp(LOTUS_HEMI, lotusAmt).lerp(FOREST_LIGHT, forestAmt);
        mistFill.position.lerpVectors(MIST_FROM, FOREST_FROM, forestAmt);
        skyMat.uniforms.dusk.value = spireAmt;
        halo.material.opacity = 0.07 * (1 - spireAmt * 0.8);
        scene.background.copy(scene.fog.color);
        skyMat.uniforms.horizon.value.set(scene.fog.color.r, scene.fog.color.g, scene.fog.color.b);
        skyMat.uniforms.teal.value = forestAmt;
        skyMat.uniforms.air.value = 1 - underTrees;
        farDim.value = 1 - smoothstep(0.1, 0.65, forestAmt);
        terrain.visible = forestAmt < 0.98; // (from inside the wood the mist hides the plain's shores altogether)
        skyMat.uniforms.treeDir.value.copy(_treeAt.copy(forest.doorPos).setY(4)).sub(camera.position).normalize();
        // the forest's water is not the plain's mirror: it moves a little, and breaks what it reflects
        waterObj.uniforms.calm.value = 0.016 + 0.12 * forestAmt;
        // (the wind and the grey depth are the plain's; the forest and the ending keep their black glass)
        const plainness = (1 - smoothstep(0.05, 0.6, forestAmt)) * (1 - vigil);
        waterObj.uniforms.wind.value = Math.max(plainness, 0.2 * vigil * (1 - lotusInAmt)); // (a light breath in the ending: the pillar's path on the water breaks into glitter, as in the film)
        waterObj.uniforms.reflectBase.value = 0.24 + 0.1 * plainness;
        waterObj.uniforms.deepColor.value.lerpColors(DEEP_OLD, DEEP, plainness);
        // points of light are sized for the screen's height: in the plain's mirror, for the mirror's
        waterObj.points = 1 - 0.4 * plainness;
        // (over the lake and its avenue the air is warm: so is the light in it, on the arm and the crowd too)
        hemi.color.copy(HEMI).lerp(HEMI_FOREST, forestAmt * 0.8).lerp(LOTUS_HEMI, (lotusAmt * 0.35 + lotusInAmt * 0.1) * (1 - vigil));
        // inside the tower: a warm, dusty dark; no open sky
        const inside = interior.contains(camera.position) ? 1 : 0;
        scene.fog.color.lerp(INSIDE_FOG, inside);
        scene.fog.density = inside ? 0.011 : 0.0046 + (FOREST_DENSITY - 0.0046) * forestAmt * forestAmt - 0.0024 * lotusInAmt;
        hemi.intensity = inside ? 0.28 : 1.5;
        mistFill.intensity = inside ? 0 : 0.8 + 0.25 * forestAmt;
        if (inside) interior.update(t, dt, camera.position, world.noRender ? null : renderer);
        if (inLotus) {
          lotusIn.update(t, dt, camera.position);
          if (!world.noRender) lotusIn.waterObj.update(renderer, t, dt, camera.position.x, camera.position.z);
        }
        // the finale's dawn over the plain
        if (dawn > 0) {
          scene.fog.color.lerp(DAWN_FOG, dawn);
          scene.fog.density += (0.003 - scene.fog.density) * dawn;
          scene.background.copy(scene.fog.color);
          skyMat.uniforms.horizon.value.set(scene.fog.color.r, scene.fog.color.g, scene.fog.color.b);
          hemi.color.lerp(new THREE.Color(0xb08a90), dawn * 0.6);
        }
        skyMat.uniforms.dawn.value = dawn;
        // the ending's night: the pillar is the only great light
        if (vigil > 0) {
          scene.fog.color.lerp(VIGIL_FOG, vigil);
          scene.fog.density += (0.003 - scene.fog.density) * vigil;
          scene.background.copy(scene.fog.color);
          skyMat.uniforms.horizon.value.set(scene.fog.color.r, scene.fog.color.g, scene.fog.color.b);
          hemi.color.lerp(VIGIL_HEMI, vigil * 0.85);
          hemi.intensity *= 1 - 0.5 * vigil;
          mistFill.intensity *= 1 - 0.72 * vigil;
          mistFill.color.lerp(VIGIL_HEMI, vigil);
        }
        skyMat.uniforms.vigil.value = vigil;
        hush.value = 1 - 0.97 * vigil;
        ruins.show(1 - Math.min(1, vigil * 2));
        lotus.setLit(vigil);
        avenue.setLow(vigil);
        // the moon is gone at dawn and in the ending's night, and hidden by the mist in the forest
        const noMoon = Math.max(Math.min(1, dawn / 0.6), smoothstep(0.15, 0.75, forestAmt), vigil);
        moonMat.uniforms.fade.value = noMoon;
        if (noMoon > 0.995) moon.visible = halo.visible = false;
        halo.material.opacity *= 1 - noMoon;
        // the thread scene: only its own lights; no sky, moon or mist reach it
        const cin = cutscene.active;
        hemi.intensity = cin ? cutscene.fill : hemi.intensity;
        mistFill.intensity = cin ? 0 : mistFill.intensity;
        moonLight.intensity = cin ? cutscene.moonlight : 2.5 * (1 - 0.9 * forestAmt) * (1 - 0.8 * lotusInAmt) * (1 + (vigilLight - 1) * vigil); // (no moon over the lake)
        // (in the ending's night its lamp stands for the star over the lotus, which is in the same quarter of the sky)
        moonLight.color.copy(MOON_LIGHT).lerp(STAR_LIGHT, vigil);
        scene.environmentIntensity = cin ? 0.04 : 0.7;
        if (cin) {
          scene.fog.density = 0.0005;
          if (!world.noRender) cutscene.waterObj.update(renderer, t, dt, cutscene.centre.x, cutscene.centre.z);
        }
      }
      {
        const L = world.lens;
        L.forest = forestAmt;
        L.lake = lotusInAmt;
        L.vigil = vigil;
        L.avenue = lotusAmt;
        L.hall = interior.group.visible;
        L.scene = cutscene.active;
        // the banks of mist lie on the open plain; the forest has its own air, and the ending is clear
        L.mist = outdoor.visible ? (1 - smoothstep(0.05, 0.6, forestAmt)) * (1 - vigil) * (1 - dawn) * (1 - 0.35 * spireAmt) : 0;
        L.air.copy(scene.fog.color).multiplyScalar(2.4);
      }
      world.crowdLight.copy(hemi.color).multiplyScalar(((2.3 * hemi.intensity) / 1.5) * (1 - 0.4 * vigil));
      if (interior.group.visible) world.crowdLight.add(interior.air); // (in the hall: the fire's, by how near you are)
      sky.position.copy(camera.position);
      if (!world.noRender && outdoor.visible) waterObj.update(renderer, t, dt, camera.position.x, camera.position.z);
      for (const u of updaters) u(t, dt, camera);
    },
  };
  return world;
};
