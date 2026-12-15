/*
 * The stage: the studio's mark as a place at night, and one light that the visitor carries through it.
 *
 * createStage(canvas, opts) loads the place and returns { frame(state), resize(), vesselReady }.
 * frame() is called once per animation frame by main.js (the page's one clock) with:
 *   state.p        where the page is: 0 = hero, 1 = the lantern, 2 = the vessel, 3 = the ember, 4 = the studio, 5 = the end,
 *                  plus how far through that part (0..1)
 *   state.intro    0..1, the opening move from straight above down to the first view
 *   state.px, py   the pointer, -1..1 (already eased); state.t seconds; state.dt
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { patchMonument, patchGround, SKY_VERT, SKY_FRAG, FINISH } from './shaders.js';
import { makeVessels } from './vessels.js';

const V3 = THREE.Vector3;
const rad = (d) => (d * Math.PI) / 180;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const col = (hex) => new THREE.Color(hex);          // sRGB hex in, linear working colour out
const UP = new V3(0, 1, 0);

export async function createStage(canvas, { onProgress = () => {}, low = false } = {}) {
  /* ---------------- loading ---------------- */
  const manager = new THREE.LoadingManager();
  manager.onProgress = (_url, loaded, total) => onProgress(loaded / total);
  const texLoader = new THREE.TextureLoader(manager);
  const gltfLoader = new GLTFLoader(manager);
  const draco = new DRACOLoader(manager);
  draco.setDecoderPath('vendor/three/examples/jsm/libs/draco/gltf/');
  gltfLoader.setDRACOLoader(draco);
  const json = (u) => fetch(u).then((r) => r.json());
  const [monGltf, M, carve, tCarve, tGrain, tMoon] = await Promise.all([
    gltfLoader.loadAsync('assets/models/monument.glb'),
    json('assets/models/monument.json'),
    json('assets/img/carve.json'),
    texLoader.loadAsync('assets/img/carve.png'),
    texLoader.loadAsync('assets/img/stone.jpg'),
    texLoader.loadAsync('assets/img/moon.webp'),
  ]);
  tCarve.colorSpace = THREE.NoColorSpace;
  tCarve.generateMipmaps = true;
  tCarve.minFilter = THREE.LinearMipmapLinearFilter;
  tCarve.anisotropy = 8;
  tGrain.colorSpace = THREE.NoColorSpace;
  tGrain.wrapS = tGrain.wrapT = THREE.RepeatWrapping;
  tGrain.anisotropy = 8;
  tMoon.colorSpace = THREE.SRGBColorSpace;
  tMoon.wrapS = THREE.RepeatWrapping;

  /* ---------------- the mark's geometry, as numbers (the same as blender/monument.py) ---------------- */
  const HW = M.W / 2;
  const armAngle = (k, tau) => rad(M.arms[k].start_deg + M.sweep_deg * tau);
  const armPoint = (k, tau, out = new V3()) => {
    const a = armAngle(k, tau);
    const r = M.R0 + (M.R1 - M.R0) * tau;
    return out.set(r * Math.cos(a), 0, r * Math.sin(a));
  };
  /** A place on an arm: the point, the way the arm runs (outward), and the way to the inside of the curve. */
  const armFrame = (k, tau) => {
    const p = armPoint(k, tau);
    const t = armPoint(k, Math.min(1, tau + 1e-3)).sub(armPoint(k, Math.max(0, tau - 1e-3))).normalize();
    const n = new V3(-t.z, 0, t.x);
    if (n.dot(p) > 0) n.negate();
    return { p, t, n };
  };
  const wallH = (tau) => M.HT + (M.HMAX - M.HT) * Math.pow(1 - clamp(tau, 0, 1), M.FALL);
  const armU = (k, tau) => {           // metres along the arm at tau, from the table Blender wrote
    const a = M.arms[k];
    const x = clamp(tau, 0, 1) * (a.u.length - 1);
    const i = Math.min(a.u.length - 2, Math.floor(x));
    return lerp(a.u[i], a.u[i + 1], x - i);
  };

  /* ---------------- renderer ---------------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;   // applied by the last pass
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.localClippingEnabled = false;
  const DPR = Math.min(window.devicePixelRatio || 1, low ? 1.25 : 1.6);
  renderer.setPixelRatio(DPR);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b121c, 0.011);
  const camera = new THREE.PerspectiveCamera(30, 1.6, 0.05, 1600);

  /* ---------------- sky ---------------- */
  // the moon stands where the first game's wall points, so the lantern's chapter looks out toward it
  const lookOut = armFrame(0, 0.5).t;
  const moonAz = Math.atan2(lookOut.z, lookOut.x) + 0.1;
  const moonEl = rad(4.6);
  const moonDir = new V3(Math.cos(moonEl) * Math.cos(moonAz), Math.sin(moonEl), Math.cos(moonEl) * Math.sin(moonAz));
  const skyU = {
    uZenith: { value: col('#04060b') }, uHorizon: { value: col('#16233a') }, uGlow: { value: col('#31476b') },
    uMoonCol: { value: col('#dfe8ff') }, uMoonDir: { value: moonDir }, uMoon: { value: 1 }, uStars: { value: 1 },
    uTime: { value: 0 }, uCloud: { value: 0.75 }, tMoon: { value: tMoon },
  };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24),
    new THREE.ShaderMaterial({ uniforms: skyU, vertexShader: SKY_VERT, fragmentShader: SKY_FRAG, side: THREE.BackSide, depthWrite: false, depthTest: true, fog: false }));
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  scene.add(sky);

  // what the shiny things mirror when nothing else is near: a dim night with one bright patch for the moon
  {
    const env = new THREE.Scene();
    env.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { uMoonDir: { value: moonDir } },
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `varying vec3 vD; uniform vec3 uMoonDir; void main(){ vec3 d = normalize(vD); float h = d.y;
        vec3 c = mix(vec3(0.020,0.030,0.050), vec3(0.004,0.006,0.012), smoothstep(-0.1, 0.7, h));
        c = mix(c, vec3(0.002), smoothstep(0.0, -0.4, h));
        float m = max(dot(d, uMoonDir), 0.0);
        c += vec3(0.75,0.85,1.0) * (pow(m, 500.0) * 26.0 + pow(m, 30.0) * 0.14);
        gl_FragColor = vec4(c, 1.0); }`,
    })));
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.02).texture;
    scene.environmentIntensity = 1.0;
    pm.dispose();
  }

  /* ---------------- the monument ---------------- */
  // where each game's words and emblem are cut: on the side of its wall that faces the centre
  const TEXT_AT = [0.44, 0.34, 0.5];        // middle of the inscription along each arm (tau)
  const CAP = [0.25, 0.2, 0.3];             // height of a capital letter, metres
  const TEXT_Y = [1.05, 1.0, 0.75];         // height of the strip's foot above the water
  const EMB_AT = [0.2, 0.17, 0.25];
  const EMB_SIZE = [1.7, 1.6, 1.5];
  const EMB_Y = [1.2, 1.25, 1.0];
  // does "further along the arm" run left to right for someone facing the wall's inner side?
  const f0 = armFrame(0, 0.4);
  const rightWhenFacing = new V3().crossVectors(f0.n.clone().negate(), UP);   // screen-right of a viewer looking at the wall
  const mirrored = rightWhenFacing.dot(f0.t) < 0 ? 1 : 0;
  const monU = {
    tCarve: { value: tCarve }, tGrain: { value: tGrain },
    uText: { value: [] }, uTextUV: { value: [] }, uEmb: { value: [] }, uEmbUV: { value: [] },
  };
  for (let k = 0; k < 3; k++) {
    const T = carve.texts[k];
    const stripH = CAP[k] / T.cap * (T.v1 - T.v0);          // metres the 160-pixel strip stands tall
    const stripL = stripH * (carve.size[0] / ((T.v1 - T.v0) * carve.size[1]));
    monU.uText.value.push(new THREE.Vector4(armU(k, TEXT_AT[k]) - stripL / 2, TEXT_Y[k], stripL, stripH));
    monU.uTextUV.value.push(new THREE.Vector4(T.v0, T.v1, mirrored, 0));
    const E = carve.emblems[k];
    monU.uEmb.value.push(new THREE.Vector4(armU(k, EMB_AT[k]) - EMB_SIZE[k] / 2, EMB_Y[k], EMB_SIZE[k], mirrored));
    monU.uEmbUV.value.push(new THREE.Vector4(E.rect[0], E.rect[1], E.rect[2], E.rect[3]));
  }
  const stoneMat = patchMonument(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0, vertexColors: true, envMapIntensity: 0.9 }), monU, 'stone');
  const goldMat = patchMonument(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 1, vertexColors: true, envMapIntensity: 1.25 }), monU, 'gold');
  const monument = monGltf.scene;
  monument.traverse((o) => {
    if (!o.isMesh) return;
    o.material = /gold/i.test(o.material.name) ? goldMat : stoneMat;
    o.castShadow = true;
    o.receiveShadow = true;
  });
  scene.add(monument);

  /* ---------------- the wet ground and what it mirrors ---------------- */
  const mirrorScale = low ? 0.4 : 0.6;
  const mirrorRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: true, samples: low ? 0 : 2 });
  const mirrorCam = new THREE.PerspectiveCamera();
  const groundU = { tMirror: { value: mirrorRT.texture }, uMirrorMatrix: { value: new THREE.Matrix4() }, tGrain: { value: tGrain }, uTime: skyU.uTime, uMirrorOn: { value: 1 }, uRing: { value: new V3(0, 0, 0.6) } };
  const groundMat = patchGround(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0, envMapIntensity: 0.0 }), groundU);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(700, 64).rotateX(-Math.PI / 2), groundMat);
  ground.receiveShadow = true;
  scene.add(ground);
  const clipAbove = [new THREE.Plane(new V3(0, 1, 0), 0.0)];
  const noClip = [];

  /* ---------------- light ---------------- */
  const hemi = new THREE.HemisphereLight(col('#31466b'), col('#0a0c10'), 0.55);
  scene.add(hemi);
  const moonLight = new THREE.DirectionalLight(col('#b9cdfa'), 0.5);
  moonLight.position.copy(moonDir).multiplyScalar(100);
  scene.add(moonLight);

  // the light in hand
  const lampRig = new THREE.Group();
  scene.add(lampRig);
  const lamp = new THREE.PointLight(col('#ffb45e'), 100, 0, 1.7);   // a little gentler than nature, so far walls still take the light
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(low ? 512 : 1024, low ? 512 : 1024);
  lamp.shadow.camera.near = 0.012;
  lamp.shadow.camera.far = 90;
  lamp.shadow.bias = -0.0006;
  lamp.shadow.normalBias = 0.012;
  lamp.shadow.radius = 1.6;
  lampRig.add(lamp);
  const vessels = makeVessels({ rig: lampRig, lamp, gltfLoader: new GLTFLoader().setDRACOLoader(draco), texLoader: new THREE.TextureLoader(), tGrain, low, time: skyU.uTime });

  /* ---------------- dust in the light ---------------- */
  const DUST = low ? 90 : 200;
  const dustGeo = new THREE.BufferGeometry();
  const dpos = new Float32Array(DUST * 3);
  const dseed = new Float32Array(DUST);
  for (let i = 0; i < DUST; i++) {
    const r = 0.25 + Math.pow(Math.random(), 0.7) * 3.2, a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1);
    dpos[i * 3] = r * Math.sin(b) * Math.cos(a); dpos[i * 3 + 1] = r * Math.cos(b) * 0.7; dpos[i * 3 + 2] = r * Math.sin(b) * Math.sin(a);
    dseed[i] = Math.random();
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  dustGeo.setAttribute('seed', new THREE.BufferAttribute(dseed, 1));
  const dustU = { uTime: skyU.uTime, uColor: { value: col('#ffb45e') }, uPx: { value: 1 }, uAmount: { value: 1 } };
  const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({
    uniforms: dustU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `attribute float seed; uniform float uTime, uPx; varying float vA;
      void main(){ vec3 p = position; float t = uTime * (0.05 + seed * 0.09);
        p += vec3(sin(t * 3.1 + seed * 40.0), sin(t * 2.3 + seed * 17.0) + t * 0.6, cos(t * 2.7 + seed * 29.0)) * 0.22;
        p.y = mod(p.y + 2.2, 4.4) - 2.2;
        float d = length(p); vA = 1.0 / (0.25 + d * d * 1.6) * smoothstep(3.6, 2.0, d) * (0.4 + 0.6 * sin(uTime * (0.7 + seed) + seed * 50.0) * 0.5 + 0.3);
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * (0.5 + seed * 1.1) / max(-mv.z, 0.4); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uAmount; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(uColor * vA * a * 0.55 * uAmount, 1.0); }`,
  }));
  dust.frustumCulled = false;
  lampRig.add(dust);

  /* ---------------- finishing passes ---------------- */
  const target = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: low ? 0 : 4 });
  const composer = new EffectComposer(renderer, target);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.35, 0.55, 1.9);
  composer.addPass(bloom);
  const finish = new ShaderPass(FINISH);
  composer.addPass(finish);
  composer.addPass(new OutputPass());

  /* ---------------- the path: where the eye and the light are in each part of the page ---------------- */
  // A view is kept as a place looked at, and a direction and distance from it, so views can turn into one another.
  const viewFrom = (cam, tgt, extra) => {
    const d = cam.clone().sub(tgt);
    const dist = d.length();
    return { tgt: tgt.clone(), theta: Math.atan2(d.z, d.x), phi: Math.acos(clamp(d.y / dist, -1, 1)), dist, ...extra };
  };
  const NIGHT = { zenith: col('#04060b'), horizon: col('#16233a'), glow: col('#31476b'), fog: col('#131d30'), fogD: 0.0052, moon: 1, moonCol: col('#dfe8ff'), stars: 1, hemiSky: col('#31466b'), hemi: 0.55, moonI: 0.5, exposure: 1.0, bloom: 0.13 };
  const SEPIA = { zenith: col('#050403'), horizon: col('#241808'), glow: col('#4a2f12'), fog: col('#1c1309'), fogD: 0.03, moon: 0.1, moonCol: col('#ffdcae'), stars: 0.25, hemiSky: col('#4a3520'), hemi: 0.34, moonI: 0.06, exposure: 1.0, bloom: 0.42 };
  const TEAL = { zenith: col('#01080a'), horizon: col('#0c3a3f'), glow: col('#1b6f73'), fog: col('#0a3034'), fogD: 0.013, moon: 0.75, moonCol: col('#bfeee6'), stars: 0.8, hemiSky: col('#1a5257'), hemi: 0.6, moonI: 0.32, exposure: 1.0, bloom: 0.38 };
  // the gold paper and ink of The Pearl: a low bright sky, everything in front of it dark
  const INK = { zenith: col('#1b150d'), horizon: col('#a8834a'), glow: col('#e0b978'), fog: col('#8d6d40'), fogD: 0.026, moon: 0.35, moonCol: col('#ffe9c4'), stars: 0, hemiSky: col('#8a6c42'), hemi: 0.5, moonI: 0.12, exposure: 1.0, bloom: 0.3 };
  const DEEP = { ...NIGHT, horizon: col('#101a2c'), glow: col('#22344f'), fogD: 0.008, hemi: 0.45 };

  const heroAz = moonAz + Math.PI + 0.24;      // stand opposite the moon, a little to one side
  const sph = (tgt, theta, phiDeg, dist, extra) => ({ tgt, theta, phi: rad(phiDeg), dist, ...extra });
  const summit = new V3(0, M.HMAX + 2.5, 0);
  const high = new V3(0, 15.5, 0);

  // I. the lantern: beside the first wall, looking out along it to the moon
  const A = armFrame(0, 0.42);
  const lampA = A.p.clone().addScaledVector(A.n, HW + 1.25).setY(1.52);
  // II. the vessel: in the court by the second wall, close, the wall filling the view
  const B = armFrame(1, 0.33);
  const lampB = B.p.clone().addScaledVector(B.n, HW + 1.05).setY(1.45);
  // III. the ember: above the far end of the third wall, looking back up to the summit
  const C = armFrame(2, 0.9);
  const lampC = C.p.clone().setY(2.05);

  // the pearl: on the water inside the curve of the first wall, which lies round it as the serpent does
  const P = armFrame(0, 0.86);
  const lampP = P.p.clone().addScaledVector(P.n, 3.4).setY(0.36);

  // in the page's order; each view names its own vessel, light and mood
  const POSES = [
    // 0 hero
    sph(new V3(0, 1.3, 0), heroAz, 79.5, 46, { fov: 34, lamp: summit, power: 230, vessel: 0, mood: NIGHT, carry: [5.6, 0.0, 4.6], shift: [-0.12, -0.05], ring: 0.5 }),
    // 1 pearl (The Pearl)
    viewFrom(lampP.clone().addScaledVector(P.t, 3.6).addScaledVector(P.n, 0.9).setY(0.85), lampP.clone().addScaledVector(P.t, -2.0).setY(0.95),
      { fov: 36, lamp: lampP, power: 20, vessel: 4, mood: INK, carry: [0.4, 0.0, 0.3], shift: [-0.19, 0.0], ring: 1, up: 0.12 }),
    // 2 ember (The Wild Pendulum)
    viewFrom(lampC.clone().addScaledVector(C.t, 2.6).addScaledVector(C.n, -1.5).setY(1.75), lampC.clone().addScaledVector(C.t, -3.6).addScaledVector(C.n, 0.7).setY(2.1),
      { fov: 36, lamp: lampC, power: 26, vessel: 3, mood: TEAL, carry: [0.5, 0.3, 0], shift: [0.16, 0.02], ring: 1 }),
    // 3 lantern (The Fourth Way)
    viewFrom(lampA.clone().addScaledVector(A.t, -1.3).addScaledVector(A.n, 1.2).setY(1.47), lampA.clone().addScaledVector(A.t, 0.55).addScaledVector(A.n, -0.3).setY(1.56),
      { fov: 33, lamp: lampA, power: 38, vessel: 1, mood: NIGHT, carry: [0.42, 0.2, 0], shift: [-0.19, 0.0], ring: 1 }),
    // 4 vessel (Shadow to Gold)
    viewFrom(lampB.clone().addScaledVector(B.t, 1.05).addScaledVector(B.n, 1.25).setY(1.4), lampB.clone().addScaledVector(B.t, -0.4).addScaledVector(B.n, -0.35).setY(1.5),
      { fov: 33, lamp: lampB, power: 11, vessel: 2, mood: SEPIA, carry: [0.36, 0.18, 0], shift: [0.19, 0.0], ring: 1 }),
    // 5 the studio: high and wide, turning slowly
    sph(new V3(0, 1.6, 0), heroAz + 2.3, 58, 66, { fov: 30, lamp: summit, power: 330, vessel: 0, mood: DEEP, carry: [4.2, 0, 3.6], shift: [0, 0], ring: 0.5 }),
    // 6 the end: straight above, the mark
    sph(new V3(0, 0, 0), heroAz + 3.4, 2.2, 142, { fov: 30, lamp: high, power: 1150, vessel: 0, mood: DEEP, carry: [3.4, 0, 3.4], shift: [0, 0.27], ring: 0.3 }),
  ];
  const MARK_R = M.R1 + M.W;      // the mark's reach from its middle, in metres
  const FLASK_VIEW = POSES.findIndex((p) => p.vessel === 2);      // the sealed vessel's own chapter: before it its contents are black, after it gold
  // the opening: straight above, far off, turning
  const INTRO = sph(new V3(0, 0, 0), heroAz - 2.0, 0.6, 205, { fov: 29, lamp: high, power: 1150, vessel: 0, mood: NIGHT, carry: [0, 0, 0], shift: [0, 0], ring: 0.2 });
  // keep the turning between views the short way round
  for (let i = 1; i < POSES.length; i++) {
    while (POSES[i].theta - POSES[i - 1].theta > Math.PI) POSES[i].theta -= 2 * Math.PI;
    while (POSES[i].theta - POSES[i - 1].theta < -Math.PI) POSES[i].theta += 2 * Math.PI;
  }

  const cur = { tgt: new V3(), theta: 0, phi: 1, dist: 40, fov: 30, lamp: new V3(), power: 0, carry: [0, 0, 0], shift: [0, 0], ring: 0.5, up: 0, w: [1, 0, 0, 0, 0],
    mood: { zenith: new THREE.Color(), horizon: new THREE.Color(), glow: new THREE.Color(), fog: new THREE.Color(), moonCol: new THREE.Color(), hemiSky: new THREE.Color(), fogD: 0.01, moon: 1, stars: 1, hemi: 0.5, moonI: 0.5, exposure: 1, bloom: 0.5 } };
  const MOOD_NUM = ['fogD', 'moon', 'stars', 'hemi', 'moonI', 'exposure', 'bloom'];
  const MOOD_COL = ['zenith', 'horizon', 'glow', 'fog', 'moonCol', 'hemiSky'];
  function mix(a, b, t, drift) {
    cur.tgt.lerpVectors(a.tgt, b.tgt, t);
    cur.theta = lerp(a.theta, b.theta, t) + drift * 0.05;
    cur.phi = lerp(a.phi, b.phi, t);
    // between two close-ups the eye lifts a little, so it flies over the walls instead of through them
    const lift = Math.sin(t * Math.PI);
    const far = a.dist < 12 || b.dist < 12 ? lift : 0;
    cur.dist = lerp(a.dist, b.dist, t) + far * 13 * (a.dist < 12 && b.dist < 12 ? 1 : 0.35);
    cur.phi -= far * 0.5 * (a.dist < 12 && b.dist < 12 ? 1 : 0.2);
    cur.tgt.y += far * 1.2;
    cur.fov = lerp(a.fov, b.fov, t);
    cur.lamp.lerpVectors(a.lamp, b.lamp, t);
    cur.lamp.y += lift * (a.lamp.distanceTo(b.lamp) > 3 ? 2.6 : 0);
    cur.power = Math.exp(lerp(Math.log(a.power), Math.log(b.power), t));
    for (let i = 0; i < 3; i++) cur.carry[i] = lerp(a.carry[i], b.carry[i], t);
    for (let i = 0; i < 2; i++) cur.shift[i] = lerp(a.shift[i], b.shift[i], t);
    cur.ring = lerp(a.ring, b.ring, t);
    cur.up = lerp(a.up || 0, b.up || 0, t);      // (on a phone: how much higher this view's light is lifted, clear of the words)
    for (const k of MOOD_NUM) cur.mood[k] = lerp(a.mood[k], b.mood[k], t);
    for (const k of MOOD_COL) cur.mood[k].lerpColors(a.mood[k], b.mood[k], t);
    // the light changes vessel half way: the old one dies down, the new one catches
    cur.w.fill(0);
    if (a.vessel === b.vessel) cur.w[a.vessel] = 1;
    else { cur.w[a.vessel] = 1 - smooth(0.38, 0.56, t); cur.w[b.vessel] = smooth(0.44, 0.62, t); }
  }

  /* ---------------- one frame ---------------- */
  const dbg = {};
  let tick = 0;
  const eye = new V3(), lampNow = summit.clone(), lampGoal = new V3(), right = new V3(), fwd = new V3(), tmp = new V3();
  const lampColor = new THREE.Color('#ffb45e');
  let size = { w: 1, h: 1 }, first = true, phone = false;
  const mTex = new THREE.Matrix4();

  function frame(state) {
    // state.a and state.b are the two views we are between (state.mix says how far), state.f how far through this part of the page
    const { a, b, intro, px, py, t, dt, still, presence = 1 } = state;
    const f = state.f || 0;
    skyU.uTime.value = t;
    finish.uniforms.uTime.value = t;
    mix(POSES[a], POSES[b], state.mix, f - 0.5);
    let heroView = false;
    if (intro < 1 && a === 0 && b === 0) {
      const e = 1 - Math.pow(1 - intro, 3);
      const heroTheta = cur.theta, heroDist = cur.dist;
      mix(INTRO, POSES[0], smooth(0, 1, e), 0);
      cur.theta = lerp(INTRO.theta, heroTheta, e);
      cur.dist = lerp(INTRO.dist, heroDist, Math.pow(e, 1.6));
    }
    // through the hero's slit the light stands in the opening; once the doors are open the place moves aside for the list
    if (a === 0 && b === 0) {
      const o = smooth(0, 1, state.heroOpen || 0);
      // closed: the light stands exactly in the gap, wherever the gap is on this screen; open: the place moves aside for the list
      cur.shift[0] = lerp(-((state.slitX || 0.58) - 0.5), phone ? 0 : -0.21, o);
      heroView = true;
      // seen through the gap the eye is near the summit and the light; as the doors part it draws back to show the whole place
      cur.dist *= lerp(0.5, 1, o);
      cur.tgt.y += (1 - o) * 5.2;
      cur.phi += (1 - o) * 0.06;
    }
    const mood = cur.mood;

    // the lens: wider on a tall narrow screen
    const aspect = size.w / size.h;
    let fov = cur.fov;
    if (aspect < 1.25) fov = (2 * Math.atan(Math.tan(rad(cur.fov) / 2) * clamp(1.25 / aspect, 1, 2.3) * (aspect < 0.8 ? 0.84 : 1)) * 180) / Math.PI;
    // slide the picture so the light sits beside the words, not under them
    let sx = phone && !heroView ? (cur.dist < 12 ? 0 : cur.shift[0] * 0.4) : cur.shift[0], sy = phone ? (cur.dist < 12 ? 0.2 + cur.up : cur.shift[1] * 0.5) : cur.shift[1];
    // at the end the mark stands whole in the clear space between the frame and the last words (main.js measures that space)
    const endW = b === POSES.length - 1 ? state.mix : 0;
    if (endW > 0 && state.endBottom > state.endTop + 0.05) {
      const want = Math.max(96, Math.min((state.endBottom - state.endTop) * size.h * 0.84, size.w * 0.74, size.h * 0.46));      // how wide the mark may be, in pixels
      cur.dist = lerp(cur.dist, (size.h * MARK_R) / (want * Math.tan(rad(fov) / 2)), endW);
      sx = lerp(sx, 0, endW);
      sy = lerp(sy, 0.5 - (state.endTop + state.endBottom) / 2, endW);
    }

    // the eye
    const sp = Math.sin(cur.phi);
    eye.set(cur.tgt.x + cur.dist * sp * Math.cos(cur.theta), cur.tgt.y + cur.dist * Math.cos(cur.phi), cur.tgt.z + cur.dist * sp * Math.sin(cur.theta));
    eye.y = Math.max(eye.y, 0.35);
    camera.position.copy(eye);
    camera.up.copy(UP);
    camera.lookAt(cur.tgt);
    // a small turn of the head toward the pointer
    camera.rotateY(-px * 0.016);
    camera.rotateX(py * 0.011);
    if (dbg.cam) { camera.position.copy(dbg.cam); camera.lookAt(dbg.at); camera.clearViewOffset(); }
    if (dbg.atLamp) camera.lookAt(dbg.at || cur.lamp);
    camera.fov = fov / (dbg.zoom || 1);
    camera.aspect = aspect;
    if (Math.abs(sx) > 1e-4 || Math.abs(sy) > 1e-4) camera.setViewOffset(size.w, size.h, sx * size.w, sy * size.h, size.w, size.h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();

    // the light: where this part of the page puts it, moved by the hand, never quite still
    right.setFromMatrixColumn(camera.matrixWorld, 0).setY(0).normalize();
    fwd.crossVectors(UP, right);
    lampGoal.copy(cur.lamp)
      .addScaledVector(right, px * cur.carry[0])
      .addScaledVector(fwd, py * cur.carry[2]);
    lampGoal.y += py * cur.carry[1] + Math.sin(t * 0.9) * 0.035;
    lampGoal.addScaledVector(right, Math.sin(t * 0.53) * 0.05);
    if (dbg.lamp) lampGoal.copy(dbg.lamp);
    if (first || still) lampNow.copy(lampGoal);
    lampNow.lerp(lampGoal, 1 - Math.exp(-dt * 4.2));
    lampRig.position.copy(lampNow);
    const flick = 1 + 0.045 * Math.sin(t * 11.3) * Math.sin(t * 7.1) + 0.03 * Math.sin(t * 23.0);
    // hurrying dims your light: the lamp gives less while the page is being rushed
    const v = vessels.update({ w: cur.w, f: state.vf || 0, turn: Math.sign((state.mix > 0.5 ? b : a) - FLASK_VIEW), t, dt: still ? 10 : dt, lampNow, lampGoal, camera, px, py, power: cur.power * flick * (0.38 + 0.62 * presence) });
    lampColor.copy(v.color);
    dustU.uColor.value.copy(v.color);
    dustU.uAmount.value = clamp(60 / cur.power, 0.0, 1.0) * (cur.dist < 14 ? 1 : 0.0);
    dustU.uPx.value = size.h * DPR * scale * 0.012 / Math.tan(rad(camera.fov) / 2);
    groundU.uRing.value.set(lampNow.x, lampNow.z, cur.ring);

    // the air and the sky of this part
    skyU.uZenith.value.copy(mood.zenith);
    skyU.uHorizon.value.copy(mood.horizon);
    skyU.uGlow.value.copy(mood.glow);
    skyU.uMoonCol.value.copy(mood.moonCol);
    skyU.uMoon.value = mood.moon;
    skyU.uStars.value = mood.stars;
    scene.fog.color.copy(mood.fog);
    scene.fog.density = mood.fogD * (cur.dist > 80 ? lerp(1, 0.25, smooth(80, 200, cur.dist)) : 1);
    hemi.color.copy(mood.hemiSky);
    hemi.intensity = mood.hemi;
    moonLight.color.copy(mood.moonCol);
    moonLight.intensity = mood.moonI;
    renderer.toneMappingExposure = mood.exposure;
    bloom.strength = mood.bloom;

    // 1. shadows and the mirror picture (the scene seen from below the water)
    renderer.shadowMap.needsUpdate = !low || still || (tick++ & 1) === 0;     // on a phone the shadows are redrawn every other frame
    mirrorCam.copy(camera);
    mirrorCam.position.set(eye.x, -eye.y, eye.z);
    tmp.set(0, 0, -1).applyQuaternion(camera.quaternion).add(eye);
    tmp.y = -tmp.y;
    mirrorCam.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    mirrorCam.up.y = -mirrorCam.up.y;
    mirrorCam.lookAt(tmp);
    mirrorCam.updateMatrixWorld();
    mirrorCam.projectionMatrix.copy(camera.projectionMatrix);
    mirrorCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    mTex.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
    mTex.multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
    groundU.uMirrorMatrix.value.copy(mTex);
    ground.visible = false;
    dust.visible = false;
    renderer.clippingPlanes = clipAbove;
    renderer.setRenderTarget(mirrorRT);
    renderer.clear();
    renderer.render(scene, mirrorCam);
    renderer.setRenderTarget(null);
    renderer.clippingPlanes = noClip;
    ground.visible = true;
    dust.visible = true;
    // 2. the picture
    composer.render(dt);
    if (!first && !still) pace(state.rawDt || dt);
    first = false;
    return { lamp: lampColor, lampScreen: tmp.copy(lampNow).project(camera) };
  }

  // if the machine cannot keep up, draw fewer pixels rather than fewer frames
  let scale = 1, slowFor = 0, fastFor = 0;
  function pace(dt) {
    // (slower than about 22 frames a second for two seconds; a screen that simply runs at 30 is left alone)
    if (dt > 0.045) { slowFor += dt; fastFor = 0; } else { fastFor += dt; if (fastFor > 1) slowFor = 0; }
    if (slowFor > 2 && scale > 0.56) { scale = Math.max(0.55, scale - 0.15); slowFor = 0; resize(size.w, size.h); }
  }

  function resize(w, h) {
    size = { w, h };
    phone = w < 820;
    const dpr = DPR * scale;
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
    mirrorRT.setSize(Math.max(2, Math.round(bw * mirrorScale)), Math.max(2, Math.round(bh * mirrorScale)));
    bloom.resolution.set(bw / 2, bh / 2);
  }

  return { frame, resize, renderer, scene, camera, vessels, POSES, cur, M, armFrame, armU, lamp, dbg, V3, monU };
}
