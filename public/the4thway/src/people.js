import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { loadBody } from './bodies.js';
import { PictureLoader } from './pictures.js';

/*
 * The people nearest the player: two scanned bodies (Renderpeople "Nathan" and "Sophia") in plain linen.
 * - Of the scans the game keeps head, hair, neck and hands. Shirt and trousers were cut, sewn and dropped on them
 *   as cloth, the bare feet modelled: tools/drape/make.mjs, read by bodies.js. dif_old.jpg is the same person with
 *   grey hair, who wears another shirt (body_old.bin): so four people, not two.
 * - They wade: the sleepers' ground is a hand's breadth under the water.
 * - The far crowd is drawn as pictures of these same bodies (bakeImpostors), lit by the same lamps.
 */

// phones and tablets: fewer scanned figures at once, and smaller pictures on them
const LOW = matchMedia('(pointer: coarse)').matches && !matchMedia('(pointer: fine)').matches;
const NEAR = LOW ? 7 : 14; // scanned figures shown at once (beyond them the crowd is drawn as pictures: see bakeImpostors)
// ...and none further off than this: from there the far crowd's picture is finer than the screen that shows it
const LIVE_WITHIN = LOW ? 16 : 22;
const FULL_WITHIN = LOW ? 5 : 8; // (metres: nearer than this the whole net of the cloth is drawn, beyond it a third)
const SWAP_EVERY = 0.25; // seconds between re-picking the nearest sleepers
export const WALK_CYCLE = 2.81; // metres the source walk clip covers from end to end (two pairs of steps)
const texLoader = new PictureLoader();
const ANISO = LOW ? 4 : 8;
const tex = (url, srgb) => {
  const t = texLoader.load(url);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = ANISO;
  return t;
};
const texAsync = async (url, srgb) => {
  const t = await texLoader.loadAsync(url);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = ANISO;
  return t;
};

/**
 * Starts the downloads (the two bodies and their maps) and returns them as one promise. main.js calls
 * this first of all, so the files come down while the world is being built; loadPeople waits for them.
 * On a phone the maps are the 1024-pixel copies (a quarter of the memory; the figures are small there).
 */
export const fetchPeople = () => {
  const K = LOW ? '_1k' : '';
  const maps = {}, bodies = {};
  const all = Promise.all([
    texAsync('./assets/people/linen.jpg').then((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      maps.linen = t;
    }),
    ...['nathan', 'sophia'].map(async (n) => {
      // (the grey-haired faces are not waited for: they come when they come)
      const old = tex(`./assets/people/${n}/dif_old${K}.jpg`, true);
      const [body, second, dif, norm, rough] = await Promise.all([loadBody(`./assets/people/${n}/body.bin`), loadBody(`./assets/people/${n}/body_old.bin`), texAsync(`./assets/people/${n}/dif${K}.jpg`, true), texAsync(`./assets/people/${n}/norm${K}.jpg`), texAsync(`./assets/people/${n}/rough.jpg`)]);
      bodies[n] = body;
      bodies[`${n}_old`] = second; // (the grey-haired ones have clothes of their own cut)
      maps[n] = { dif, norm, rough };
      maps[`${n}_old`] = { dif: old, norm, rough, grey: true };
    }),
  ]).then(() => ({ bodies, maps }));
  all.catch(() => {}); // (whoever waits for it hears of a failure; this only keeps the browser from reporting it twice)
  return all;
};

/** The light that comes up from the water in the ending (sleepers.js `under`): one for all. */
const UNDER = { value: new THREE.Color(0, 0, 0) };
/** Skin, hair and linen in moonlight. `flat`: for the far crowd's pictures, it draws the surface itself, unlit. */
const personMaterial = (maps, linen, flat = false) => {
  const m = new THREE.MeshStandardMaterial({ map: maps.dif, normalMap: maps.norm, roughness: 1, metalness: 0 });
  const u = {
    waterY: { value: 0 }, // where the water stands on them (far below: dry)
    tone: { value: 1 }, // no two bolts of linen are quite the same
    heart: { value: new THREE.Vector3(0, -99, 0) }, // the light behind the breastbone: where, and how bright
    inner: { value: 0 },
    gold: { value: 0 }, // the moment of waking
    under: UNDER,
    linenMap: { value: linen },
    grey: { value: maps.grey ? 1 : 0 },
    rim: { value: 0 }, // the moon's light round the edge of those who stand before it (the scene of the thread)
  };
  m.userData.u = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    const put = (code, at, text) => {
      if (!code.includes(at)) throw new Error('people.js: no ' + at);
      return code.replace(at, text);
    };
    const v = put(sh.vertexShader, '#include <common>', '#include <common>\nattribute vec4 wear; varying vec4 vWear; varying vec3 vAt; varying vec3 vBody;');
    sh.vertexShader = put(v, '#include <project_vertex>', `#include <project_vertex>
      vAt = (modelMatrix * vec4(transformed, 1.0)).xyz; vWear = wear; vBody = position;
      // the trousers, where the tunic hangs over them: six centimetres further from the eye, in depth alone, so the
      // thigh never comes through the hem at a step (not at the shin: the bare leg stands in them there)
      if (wear.x > 0.85 && wear.x < 0.95) {
        vec4 far1 = projectionMatrix * (mvPosition - vec4(0.0, 0.0, 0.06 * smoothstep(40.0, 56.0, position.y), 0.0));
        gl_Position.z = far1.z / far1.w * gl_Position.w;
      }
      // the ends of the hair lie on the shirt, not in it: half a centimetre nearer to the eye, in depth alone
      if (wear.x < 0.2 && wear.w > 0.02) {
        vec4 near1 = projectionMatrix * (mvPosition + vec4(0.0, 0.0, 0.005, 0.0));
        gl_Position.z = near1.z / near1.w * gl_Position.w;
      }`);
    let f = sh.fragmentShader;
    f = put(f, '#include <common>', `#include <common>
      varying vec4 vWear; varying vec3 vAt; varying vec3 vBody;
      uniform float waterY; uniform float tone; uniform vec3 heart; uniform float inner; uniform float gold; uniform vec3 under; uniform sampler2D linenMap; uniform float grey; uniform float rim;
      const vec3 LINEN = vec3(0.335, 0.32, 0.288);
      float strand(vec2 p) { vec2 i = floor(p), f = p - i; f = f * f * (3.0 - 2.0 * f); vec4 h = fract(sin(vec4(dot(i, vec2(12.99, 78.23)), dot(i + vec2(1.0, 0.0), vec2(12.99, 78.23)), dot(i + vec2(0.0, 1.0), vec2(12.99, 78.23)), dot(i + 1.0, vec2(12.99, 78.23)))) * 4375.85); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }`);
    // A lamp an arm's length away is no point: it falls off slowly there. (By the rule for a point, the raised
    // lantern bleached whoever stood before it to plaster, with a hard edge between lit and dark.)
    f = put(f, '#include <lights_pars_begin>', put(THREE.ShaderChunk.lights_pars_begin, 'light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );',
      `float near1 = getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
      light.color *= near1 / ( 1.0 + 2.6 * near1 );`));
    f = put(f, '#include <map_fragment>', `
      float cloth = step(0.75, vWear.x), shade = vWear.y, up = vAt.y - waterY, wet = 0.0, rough = 0.58;
      vec3 mapN = vec3(0.0, 0.0, 1.0);
      // (what is under the water is not drawn: the water's mirror looks a hand below its surface, for the stones, and
      // showed the shins there upside down behind the legs, a black rag on the water)
      if (up < -0.012) discard;
      // (a triangle is all linen or all skin, so each looks up only its own pictures)
      if (vWear.x > 0.75) {
        vec3 crease = texture2D(linenMap, vNormalMapUv * 2.4).xyz - 0.5, thread = texture2D(linenMap, vNormalMapUv.yx * 6.7 + 0.37).xyz - 0.5;
        mapN.xy = crease.xy * 1.25 + thread.xy * 0.7;
        // the linen drinks: dark and heavy to the knee, the line uneven; old stains above it
        wet = 1.0 - smoothstep(0.08, 0.5, up + crease.z * 0.55);
        float hem = vWear.z * 0.06, seam = smoothstep(0.0026, 0.0008, abs(hem - 0.02)) * step(vWear.z, 0.98);
        float worn = 1.0 + crease.z * 0.75 + thread.z * 0.55;
        diffuseColor.rgb = LINEN * tone * worn * mix(vec3(0.27, 0.262, 0.25), vec3(1.0), shade) * (1.0 - 0.3 * seam) * (vNormalMapUv.y > 0.96 ? 0.86 : 1.0);
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.72, 0.715, 0.69), smoothstep(1.05, 0.35, up + crease.z * 0.9) * (1.0 - wet));
        diffuseColor.rgb *= mix(vec3(1.0), vec3(0.37, 0.375, 0.375), wet);
        rough = mix(0.95, 0.5, wet);
      } else if (vWear.x > 0.25) {
        // a bare foot, wet
        diffuseColor.rgb = vec3(0.235, 0.185, 0.155) * (0.35 + 0.65 * shade);
        rough = 0.42;
      } else {
        // the ends of the hair part into strands where the scan went over into its old clothes
        if (vWear.w > 0.02 && vWear.w + (strand(vec2(atan(vBody.x, vBody.z) * 46.0, vBody.y * 0.16)) - 0.5) * 0.3 > 0.3) discard;
        diffuseColor.rgb = texture2D(map, vMapUv).rgb;
        mapN = texture2D(normalMap, vNormalMapUv).xyz * 2.0 - 1.0;
        // (and what was left of the white in them there takes the hair's colour)
        float white = smoothstep(0.62, 0.86, diffuseColor.b / max(diffuseColor.r, 0.02)) * smoothstep(0.06, 0.2, diffuseColor.r) * smoothstep(0.03, 0.2, vWear.w);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.05, 0.03, 0.021), vec3(0.2), grey), white);
        // (grey hair darker than the face it hangs round: as pale as its map has it, it was the brightest thing in the moonlight)
        diffuseColor.rgb *= 1.0 - 0.5 * grey * smoothstep(1.5, 1.1, diffuseColor.r / max(diffuseColor.b, 0.02));
        // moonlight drains colour: skin sits close to the silver of the scene
        float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, 0.6) * 0.92;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(l * 0.92), step(diffuseColor.r, diffuseColor.b) * 0.8); // (the old ones' hair was dyed blue by its map)
        diffuseColor.rgb *= 0.4 + 0.6 * shade;
      }`);
    f = put(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = rough;');
    f = put(f, '#include <normal_fragment_maps>', 'normal = normalize(tbn * mapN);');
    f = put(f, '#include <lights_fragment_end>', `#include <lights_fragment_end>
      {
        // where the cloth just turns away from the eye the moon behind it lit single points of the outline, a dotted
        // seam: there the light fades instead
        float turned = mix(1.0, smoothstep(0.0, 0.3, dot(normal, normalize(vViewPosition))), cloth); // (of the cloth alone: on a face it drew a black line round nose and lips)
        reflectedLight.directDiffuse *= 0.3 + 0.7 * turned;
        reflectedLight.directSpecular *= turned;
      }`);
    f = put(f, '#include <opaque_fragment>', `
      #if NUM_DIR_LIGHTS > 0
      {
        // the moon behind them: thin linen lets some of it through
        float nl = dot(normal, directionalLights[0].direction);
        outgoingLight += directionalLights[0].color * diffuseColor.rgb * cloth * (1.0 - wet) * 0.05 * smoothstep(0.1, -0.9, nl);
        // (its light comes round their edge: by the bend of the body, for by the cloth's it broke into dots)
        float edge = 1.0 - clamp(dot(normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0), normalize(vViewPosition)), 0.0, 1.0);
        outgoingLight += rim * vec3(0.62, 0.74, 0.95) * pow(edge, 2.6) * mix(1.0, 0.35, smoothstep(0.12, 0.5, fwidth(edge))) * (0.3 + 0.7 * shade) * smoothstep(0.1, -0.7, directionalLights[0].direction.z);
      }
      #endif
      // the spiral's gold on the water shines up at them
      outgoingLight += under * diffuseColor.rgb * exp(-max(up, 0.0) * 0.55) * (0.65 - 0.5 * dot(normal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
      // the body closes on itself: less sky reaches it low down
      outgoingLight *= mix(0.66, 1.0, smoothstep(0.0, 1.15, up));
      // awake: a light carried in the breast. It shows through the cloth there, and warms what is round it
      {
        vec3 to = heart - vAt;
        float d = length(to), on = dot(normal, (viewMatrix * vec4(to / max(d, 1e-3), 0.0)).xyz);
        // through the linen over it; then, as from a small lamp there, on what faces it: chin, sleeves, hands
        float through = 1.7 * exp(-d * d / 0.011) + 0.5 * exp(-d * d / 0.045);
        float onto = 0.85 * clamp(on * 0.75 + 0.25, 0.0, 1.0) / (1.0 + d * d * 16.0) * smoothstep(1.1, 0.3, d);
        outgoingLight += inner * vec3(1.0, 0.6, 0.26) * (diffuseColor.rgb + 0.03) * (through + onto);
      }
      outgoingLight += gold * vec3(1.0, 0.72, 0.35) * diffuseColor.rgb * (0.25 + 0.9 * pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.0));
      // a lantern held close would burn the face out: roll the highlights off like film
      outgoingLight = outgoingLight / (1.0 + outgoingLight * 0.85);
      #include <opaque_fragment>`);
    if (flat) {
      // for the far crowd's pictures: the bend of the surface, and how light it is (cloth in the upper half)
      f = put(f, '#include <dithering_fragment>', `
        float lum = clamp(dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * 2.0, 0.0, 1.0);
        gl_FragColor = vec4(normal.xy * 0.5 + 0.5, cloth > 0.5 ? 0.5 + 0.5 * lum : 0.5 * lum, 1.0);`);
    }
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => (flat ? 'person-flat-10' : 'person-v19');
  return m;
};

/*
 * Their feet, seen through the water. Near you the plain's water is clear to its bed (water.js), and the legs ended at
 * its surface like stumps. What stands under it is drawn after it, as far as the bed itself shows there: in the same
 * light, a little nearer to the surface than it is, and trembling. In depth it lies on the water.
 * One material for all; W: the water's own numbers.
 */
const feetMaterial = (W) =>
  new THREE.ShaderMaterial({
    name: 'FeetInWater',
    transparent: true,
    depthWrite: false,
    uniforms: { waterY: { value: 0 }, tone: { value: 1 }, lampPos: W.lampPos, lampColor: W.lampColor, wind: W.wind, time: W.time, reflectBase: W.reflectBase },
    vertexShader: /* glsl */ `
      #include <common>
      #include <skinning_pars_vertex>
      attribute vec4 wear; uniform float waterY; uniform float time;
      varying vec4 vWear; varying vec3 vAt; varying vec3 vTurn; varying vec3 vOn;
      void main() {
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        #include <skinning_vertex>
        vec4 w = modelMatrix * vec4(transformed, 1.0);
        vAt = w.xyz;
        vWear = wear;
        vTurn = mat3(modelMatrix) * objectNormal;
        float deep = max(waterY - w.y, 0.0);
        w.y += deep * 0.25;
        w.xz += deep * 0.12 * vec2(sin(w.z * 21.0 + time * 1.9), cos(w.x * 19.0 - time * 1.5));
        vOn = mix(cameraPosition, w.xyz, min(1.0, (cameraPosition.y - waterY - 0.004) / max(cameraPosition.y - w.y, 1e-3)));
        gl_Position = projectionMatrix * viewMatrix * w;
        vec4 on = projectionMatrix * viewMatrix * vec4(vOn, 1.0);
        gl_Position.z = on.z / on.w * gl_Position.w;
      }`,
    fragmentShader: /* glsl */ `
      uniform float waterY; uniform float tone; uniform vec3 lampPos; uniform vec3 lampColor; uniform float wind; uniform float reflectBase;
      varying vec4 vWear; varying vec3 vAt; varying vec3 vTurn; varying vec3 vOn;
      void main() {
        float deep = waterY - vAt.y;
        vec3 V = cameraPosition - vOn;
        float dist = length(V);
        V /= dist;
        // (as far as the bed shows: the same sum as in water.js)
        float see = wind * smoothstep(13.0, 3.0, dist) * smoothstep(0.1, 0.5, V.y);
        if (deep < 0.0 || see < 0.004) discard;
        vec3 n = normalize(vTurn), toLamp = lampPos - vAt;
        float bl = length(toLamp);
        vec3 c = vWear.x > 0.75 ? vec3(0.335, 0.32, 0.288) * 0.34 * tone : vec3(0.162, 0.139, 0.125) * (0.4 + 0.6 * vWear.y);
        vec3 lamp = mix(vec3(dot(lampColor, vec3(0.3, 0.59, 0.11))), lampColor, 0.62); // (its full orange boils skin red)
        c *= vec3(0.17, 0.2, 0.235) * (0.55 + 0.45 * n.y) + lamp * 26.0 * max(dot(n, toLamp / bl) * 0.85 + 0.15, 0.0) / (1.0 + bl * bl * 0.3);
        gl_FragColor = vec4(c * exp(-deep * vec3(5.2, 4.4, 4.0)), see * (1.0 - reflectBase) * (1.0 - pow(1.0 - V.y, 4.0)) * smoothstep(0.0, 0.006, deep));
      }`,
  });

/* The far crowd: flat pictures of the scanned people, baked once at load (see bakeImpostors). */
// ANG directions of the camera; PH steps of the walk (one pair of steps: half the clip); VAR bodies; the cell in pixels and in metres
const IMP = { ANG: LOW ? 8 : 16, PH: 12, VAR: 2, CW: 60, CH: 108, W: 1.12, H: 2.016 };
IMP.ROWS = IMP.PH * 2 + 1;

export const loadPeople = async (scene, glowTex, renderer = null, crowd = null, files = fetchPeople(), water = null) => {
  const { bodies, maps } = await files;
  const feetMat = water && feetMaterial(water);
  const variants = [
    { ...bodies.sophia, maps: maps.sophia },
    { ...bodies.nathan, maps: maps.nathan },
    { ...bodies.sophia_old, maps: maps.sophia_old },
    { ...bodies.nathan_old, maps: maps.nathan_old },
  ];

  /*
   * Standing at ease. Sophia's own standing clip is a model's pose (hand on the hip, ankles crossed) and Nathan
   * has none, so the pose is made from the walk: the two moments when both feet are on the ground, one step
   * apart, meet half way. The legs come together under the body and the arms hang.
   */
  const standClip = (v, lean) => {
    const obj = SkeletonUtils.clone(v.src);
    const bones = {};
    obj.traverse((o) => o.isBone && (bones[o.name] = o));
    const mixer = new THREE.AnimationMixer(obj);
    const walk = mixer.clipAction(v.walk);
    walk.play();
    const L = new THREE.Vector3(), R = new THREE.Vector3();
    const at = { l: [-1e9, 0], r: [-1e9, 0] };
    let ground = 1e9;
    for (let k = 0; k < 34; k++) {
      walk.time = (k / 67) * v.walk.duration;
      mixer.update(0);
      obj.updateMatrixWorld(true);
      bones.ball_l.getWorldPosition(L);
      bones.ball_r.getWorldPosition(R);
      ground = Math.min(ground, L.y, R.y);
      if (L.z - R.z > at.l[0]) at.l = [L.z - R.z, walk.time];
      if (R.z - L.z > at.r[0]) at.r = [R.z - L.z, walk.time];
    }
    const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
    const tracks = v.walk.tracks.map((t) => {
      const read = t.createInterpolant();
      const a = Array.from(read.evaluate(at.l[1])), b = Array.from(read.evaluate(at.r[1]));
      let val;
      if (a.length === 4) val = q1.fromArray(a).slerp(q2.fromArray(b), lean).toArray();
      else val = a.map((x, i) => x + (b[i] - x) * lean);
      return new t.constructor(t.name, [0], val);
    });
    const clip = new THREE.AnimationClip('stand', 1, tracks);
    // the straighter legs reach further down: the hip goes up by as much, so the feet stand where they walked
    mixer.stopAllAction();
    mixer.clipAction(clip).play();
    mixer.update(0);
    obj.updateMatrixWorld(true);
    const low = Math.min(bones.ball_l.getWorldPosition(L).y, bones.ball_r.getWorldPosition(R).y);
    const hip = clip.tracks.find((t) => t.name === 'hip.position');
    const lift = new THREE.Vector3(0, ground - low, 0).applyQuaternion(bones.hip.parent.getWorldQuaternion(q1).invert());
    hip.values[0] += lift.x;
    hip.values[1] += lift.y;
    hip.values[2] += lift.z;
    return clip;
  };
  variants.forEach((v, i) => (v.stand = standClip(v, [0.44, 0.57, 0.55, 0.42][i])));

  // (whose eye is looking: in the water's mirror the lighter net does)
  let eye = null;
  const makeFigure = (v, flat = false, wades = !!feetMat && !flat) => {
    const obj = SkeletonUtils.clone(v.src);
    let mesh = null;
    obj.traverse((o) => {
      if (o.isSkinnedMesh) {
        mesh = o;
        o.frustumCulled = false;
        // no moon shadow from the walkers: on the open water there is nothing for it to fall on,
        // and skinning every body a second time for the shadow map was a fifth of the frame
        o.castShadow = false;
        o.receiveShadow = true;
      }
    });
    const mat = personMaterial(v.maps, maps.linen, flat);
    mesh.material = mat;
    // the whole net of the cloth near by; a third of it from further off, and in the water
    const geo = mesh.geometry, { near, far } = geo.userData;
    const fig = { full: true };
    mesh.onBeforeRender = (r, sc, cam) => (fig.full && (!eye || cam === eye) ? geo.setDrawRange(0, near) : geo.setDrawRange(near, far));
    if (wades) {
      const feet = (fig.feet = new THREE.SkinnedMesh(geo.userData.feet, feetMat));
      feet.bind(mesh.skeleton, mesh.bindMatrix);
      feet.frustumCulled = feet.visible = false;
      feet.userData.noShadow = true;
      feet.layers.set(1); // (for the eye alone: the water's mirror looks from below)
      feet.onBeforeRender = () => {
        feetMat.uniforms.waterY.value = mat.userData.u.waterY.value;
        feetMat.uniforms.tone.value = mat.userData.u.tone.value;
        feetMat.uniformsNeedUpdate = true;
      };
      mesh.parent.add(feet);
    }
    const mixer = new THREE.AnimationMixer(obj);
    const walk = mixer.clipAction(v.walk);
    walk.play();
    const stand = mixer.clipAction(v.stand);
    stand.play();
    stand.weight = 0;
    const bones = {};
    obj.traverse((o) => o.isBone && (bones[o.name] = o));
    // the bones that are bent by hand after the clips (see place), as the clips left them
    const bent = ['spine_01', 'spine_03', 'neck', 'head', 'eyelid_l', 'eyelid_r'].filter((n) => bones[n]).map((n) => ({ bone: bones[n], q: bones[n].quaternion.clone() }));
    obj.visible = false;
    scene.add(obj);
    return Object.assign(fig, { obj, mat, mixer, walk, stand, bones, bent, crown: geo.userData.crown, faceQ: v.look, slot: -1, move: 1, yaw: 0, pitch: 0 });
  };

  // Pools: enough per variant to cover the nearest set, plus the companion.
  const pools = variants.map((v) => Array.from({ length: Math.ceil(NEAR / variants.length) + 3 }, () => makeFigure(v)));
  const companionFig = makeFigure(variants[0]);
  const active = new Map(); // sleeper index → figure
  let swapTimer = 0;
  const _q = new THREE.Quaternion();
  const _pq = new THREE.Quaternion();
  const _iq = new THREE.Quaternion();
  const _axis = new THREE.Vector3();
  const _v = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  const _side = new THREE.Vector3();
  let LID = 0.55;

  /** Adds a rotation around a world axis to a bone, after the animation has posed it. */
  const bendBone = (bone, axis, angle) => {
    if (!bone || Math.abs(angle) < 1e-4) return;
    bone.parent.getWorldQuaternion(_pq);
    _q.setFromAxisAngle(axis, angle);
    // local delta = parent⁻¹ · world delta · parent
    bone.quaternion.premultiply(_iq.copy(_pq).invert().multiply(_q).multiply(_pq));
    bone.updateMatrixWorld(true);
  };
  /*
   * The mixer writes a bone only when its clip's value has changed since the last frame. A body standing still
   * keeps the bend of the frame before, and one more on top, sixty times a second (the woken men's heads turned
   * through their chests). So the bends are taken off before the clips are read, and what the clips left is kept.
   */
  const pose = (fig, dt) => {
    for (const b of fig.bent) b.bone.quaternion.copy(b.q);
    fig.mixer.update(dt);
    for (const b of fig.bent) b.q.copy(b.bone.quaternion);
    fig.obj.updateMatrixWorld(true);
  };

  /* Whether a walker can be seen: in the view itself, or in the water's mirror (someone above the top
     edge of the view still shows in the water at your feet: their image is tested too). */
  const _frustum = new THREE.Frustum();
  const _pv = new THREE.Matrix4();
  const _inv = new THREE.Matrix4();
  const _sph = new THREE.Sphere();
  const inSight = (s) => {
    _sph.radius = 1.6;
    _sph.center.set(s.x, s.y + 1.0, s.z);
    if (_frustum.intersectsSphere(_sph)) return true;
    _sph.center.y = -_sph.center.y;
    return _frustum.intersectsSphere(_sph);
  };

  /**
   * One figure as its sleeper stands now (s: sleepers.js `state`). s.phase: how far through the walk, in whole
   * clips; s.move: walking (1) or standing (0); s.look: what the awake look at.
   */
  const place = (fig, s, dt, t, cull = false) => {
    const { obj, mat, walk, stand, bones } = fig;
    // out of sight: not drawn, and not moved either
    if (cull && !inSight(s)) {
      obj.visible = false;
      return false;
    }
    obj.visible = true;
    if (fig.feet) fig.feet.visible = !!fig.wades && water.wind.value > 0.02;
    const { awake, face } = s;
    const sleep = 1 - awake;
    const stir = (s.stir || 0) * sleep, bow = sleep - 0.62 * stir; // (stirred, asleep still: the head comes up half-way, toward you)
    obj.position.set(s.x, s.y, s.z);
    obj.rotation.set(0, face, 0);
    obj.scale.setScalar(0.01 * s.size); // centimetres → metres
    walk.timeScale = stand.timeScale = 0;
    walk.time = (s.phase - Math.floor(s.phase)) * walk.getClip().duration;
    walk.weight = s.move;
    stand.weight = 1 - s.move;
    pose(fig, dt);
    _axis.set(Math.cos(face), 0, -Math.sin(face)); // their own left and right: a turn round it bows
    // breath, and the small sway of someone standing
    const own = t + s.seed * 40;
    const breath = Math.sin(own * (1.05 + 0.3 * s.seed));
    bendBone(bones.spine_01, _axis, (1 - s.move) * 0.012 * Math.sin(own * 0.31));
    bendBone(bones.spine_03, _axis, 0.09 * sleep - 0.012 * breath);
    // awake: the head turns to what they look at, unhurried, no further than a neck goes
    let yaw = 0, pitch = 0;
    if (s.look && awake > 0.01) {
      const dx = s.look.x - s.x, dz = s.look.z - s.z;
      const rel = Math.atan2(Math.sin(Math.atan2(dx, dz) - face), Math.cos(Math.atan2(dx, dz) - face));
      if (Math.abs(rel) < 2.0) {
        yaw = Math.max(-1.0, Math.min(1.0, rel));
        pitch = Math.max(-0.6, Math.min(0.3, -Math.atan2(s.look.y - s.y - 1.62 * s.size, Math.hypot(dx, dz))));
      }
    } else if (awake > 0.01) yaw = 0.12 * Math.sin(own * 0.23);
    const ease = dt > 0 ? 1 - Math.exp(-dt * 2.2) : 1;
    fig.yaw += (yaw - fig.yaw) * ease;
    fig.pitch += (pitch - fig.pitch) * ease;
    // asleep: head and neck bowed, rolling a little with the walk. All of it is let go on waking
    const nod = sleep * 0.03 * Math.sin(own * 0.7);
    const to = stir > 0.01 ? Math.max(-0.8, Math.min(0.8, Math.atan2(Math.sin(s.toward - face), Math.cos(s.toward - face)))) * stir * 0.55 : 0;
    bendBone(bones.neck, UP, fig.yaw * 0.4 * awake + to * 0.4);
    bendBone(bones.neck, _axis, 0.3 * bow + nod + fig.pitch * 0.35 * awake);
    bendBone(bones.head, UP, fig.yaw * 0.6 * awake + to * 0.6 + sleep * 0.05 * Math.sin(own * 0.4));
    bendBone(bones.head, _axis, 0.4 * bow + nod + (fig.pitch * 0.65 - 0.06) * awake);
    // eyes shut in sleep; awake they open, and blink
    const shut = Math.max(sleep, own % 4.3 < 0.13 && awake > 0.9 ? 1 : 0) * LID;
    _side.crossVectors(UP, _v.set(0, 0, 1).applyQuaternion(bones.head.getWorldQuaternion(_pq).multiply(fig.faceQ))).normalize();
    bendBone(bones.eyelid_l, _side, shut);
    bendBone(bones.eyelid_r, _side, shut);
    const u = mat.userData.u;
    u.waterY.value = s.water;
    u.tone.value = s.tone;
    u.gold.value = s.gold || 0;
    u.inner.value = s.inner || 0;
    if (s.inner) {
      // just under the cloth of the breast
      bones.spine_03.getWorldPosition(u.heart.value);
      u.heart.value.x += Math.sin(face) * 0.1;
      u.heart.value.z += Math.cos(face) * 0.1;
      u.heart.value.y += 0.03;
    }
    return true;
  };
  /** Where the thread is tied: the crown of a placed figure's head, in the world. */
  const crownOf = (fig) => _v.copy(fig.crown).applyMatrix4(fig.bones.head.matrixWorld);

  /*
   * The far crowd. Beyond the nearest few, each sleeper is a flat picture of a scanned person that turns to face
   * the camera: for each of the two bodies, ANG directions × (12 steps of the bowed sleepwalk + 12 steps of the
   * upright, awake walk + 1 standing, looking up), drawn once here into one atlas. What is drawn is not a lit
   * picture but the surface: which way it faces and how pale it is. sleepers.js draws them all in a single call
   * and lights them by the same lamps as the bodies near by, so nobody changes as they come close.
   */
  // (`into`: draw them again into the same buffer, after the graphics were taken away and given back)
  const bakeImpostors = (into = null) => {
    const { ANG, PH, VAR, CW, CH, W, H, ROWS } = IMP;
    const rt = into || new THREE.WebGLRenderTarget(ANG * VAR * CW, ROWS * CH, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    const bscene = new THREE.Scene();
    const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 20);
    bscene.add(cam);
    const save = { target: renderer.getRenderTarget(), viewport: renderer.getViewport(new THREE.Vector4()), scissor: renderer.getScissor(new THREE.Vector4()), scissorTest: renderer.getScissorTest(), clear: renderer.getClearColor(new THREE.Color()), alpha: renderer.getClearAlpha(), auto: renderer.autoClear };
    renderer.autoClear = false;
    renderer.setRenderTarget(rt);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    const crowns = [];
    rt.scissorTest = true;
    for (let v = 0; v < VAR; v++) {
      const fig = makeFigure(variants[v], true);
      bscene.add(fig.obj);
      const tie = [0, 0, 0, 0];
      for (let r = 0; r < ROWS; r++) {
        const asleep = r < PH;
        const standing = r === PH * 2;
        place(fig, { x: 0, y: 0, z: 0, face: 0, size: 1, tone: 1, seed: 0, awake: asleep ? 0 : 1, phase: ((r % PH) / PH) * 0.5, move: standing ? 0 : 1, water: -100, look: standing ? { x: 0, y: 6, z: 10 } : null }, 0, 0);
        if (!standing) {
          const c = crownOf(fig), k = asleep ? 0 : 2;
          tie[k] += c.z / PH;
          tie[k + 1] += c.y / PH;
        }
        for (let k = 0; k < ANG; k++) {
          const a = (k / ANG) * Math.PI * 2;
          cam.position.set(Math.sin(a) * 6, H / 2, Math.cos(a) * 6);
          cam.lookAt(0, H / 2, 0);
          cam.updateMatrixWorld(true);
          rt.viewport.set((v * ANG + k) * CW, r * CH, CW, CH);
          rt.scissor.copy(rt.viewport);
          renderer.setRenderTarget(rt);
          rt.texture.generateMipmaps = v === VAR - 1 && r === ROWS - 1 && k === ANG - 1; // once, after the last
          renderer.render(bscene, cam);
        }
      }
      crowns.push(tie);
      bscene.remove(fig.obj);
      fig.mat.dispose();
    }
    rt.scissorTest = false;
    rt.viewport.set(0, 0, rt.width, rt.height);
    renderer.autoClear = save.auto;
    renderer.setRenderTarget(save.target);
    renderer.setViewport(save.viewport);
    renderer.setScissor(save.scissor);
    renderer.setScissorTest(save.scissorTest);
    renderer.setClearColor(save.clear, save.alpha);
    return { texture: rt.texture, target: rt, crowns, ...IMP };
  };
  /*
   * They are drawn when the graphics card has put their shader together (`baked` says when). Asked to draw at once, it
   * would first do all it was given before, and the page would stand still for it: four seconds, on a first visit.
   */
  let farPictures = null, baked = null;
  if (renderer && crowd?.useImpostors) {
    const { ANG, VAR, CW, CH, ROWS } = IMP, crowns = [], was = renderer.getRenderTarget();
    farPictures = new THREE.WebGLRenderTarget(ANG * VAR * CW, ROWS * CH, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter });
    crowd.useImpostors({ texture: farPictures.texture, target: farPictures, crowns, ...IMP });
    const flat = makeFigure(variants[0], true), alone = new THREE.Scene().add(flat.obj);
    renderer.setRenderTarget(farPictures);
    baked = renderer
      .compileAsync(alone, new THREE.OrthographicCamera())
      .then(() => crowns.push(...bakeImpostors(farPictures).crowns))
      .catch((e) => console.warn('the far crowd could not be drawn', e))
      .finally(() => flat.mat.dispose());
    renderer.setRenderTarget(was);
  }

  /**
   * A person for a scene of its own (the end of the tower chapter): one of the four (variants),
   * placed by hand, standing at ease. update()'s headTilt lifts (below 0) or bows the head.
   */
  const makeActor = (vi = 2) => {
    const fig = makeFigure(variants[vi], false, false);
    fig.obj.scale.setScalar(0.01);
    fig.walk.weight = 0;
    fig.stand.weight = 1;
    const u = fig.mat.userData.u;
    u.waterY.value = -100; // dry
    u.rim.value = 0.5;
    const axis = new THREE.Vector3();
    return {
      obj: fig.obj,
      show(v) {
        fig.obj.visible = v;
      },
      update(t, dt, headTilt = 0) {
        pose(fig, dt);
        const f = fig.obj.rotation.y;
        axis.set(Math.cos(f), 0, -Math.sin(f));
        bendBone(fig.bones.spine_03, axis, -0.012 * Math.sin(t * 1.15));
        bendBone(fig.bones.head, axis, headTilt);
        bendBone(fig.bones.neck, axis, headTilt * 0.5);
      },
      bones: fig.bones,
    };
  };

  return {
    _debug: { companionFig, active, variants, set lid(v) { LID = v; } },
    /** (a promise: the far crowd's pictures are there) */
    baked,
    /** The graphics were lost and given back: what was drawn once is drawn again (the far crowd's pictures). */
    restore() {
      if (farPictures) bakeImpostors(farPictures);
    },
    /** The scans' maps ({ nathan, sophia, nathan_old, sophia_old }, each { dif, norm, rough }): the player's arm shares Nathan's. */
    maps,
    makeActor,
    /** The player's hand, built from the scan in code: only for when the modelled arm cannot be loaded. */
    buildHand: async () => (await import('./scanhand.js')).buildHand(maps),
    /**
     * @param sleepers  the procedural crowd from sleepers.js (positions and state per index)
     * @param playerPos player position
     * @param camera    the eye: figures it cannot see (nor the water's mirror) are not drawn
     */
    update(t, dt, sleepers, playerPos, camera = null) {
      if (sleepers.under) UNDER.value.copy(sleepers.under);
      if (camera) {
        eye = camera;
        camera.updateWorldMatrix(true, false);
        _frustum.setFromProjectionMatrix(_pv.multiplyMatrices(camera.projectionMatrix, _inv.copy(camera.matrixWorld).invert()));
      }
      const cull = !!camera;
      swapTimer -= dt;
      if (swapTimer <= 0) {
        swapTimer = SWAP_EVERY;
        // pick the NEAR closest sleepers (index 0, the companion, has its own figure)
        const order = [];
        for (let i = 1; i < sleepers.count; i++) {
          const s = sleepers.state[i];
          order.push([(s.x - playerPos.x) ** 2 + (s.z - playerPos.z) ** 2, i]);
        }
        order.sort((a, b) => a[0] - b[0]);
        // (one already walking as a scan keeps it a little further out, so nobody flickers at the edge)
        const want = new Set();
        const taken = pools.map(() => 0);
        for (const [d2, i] of order.slice(0, NEAR)) {
          const v = i % pools.length;
          if (taken[v] < pools[v].length && d2 < (active.has(i) ? (LIVE_WITHIN + 3) ** 2 : LIVE_WITHIN ** 2)) taken[v]++, want.add(i);
        }
        for (const [i, fig] of active) {
          if (!want.has(i)) {
            fig.obj.visible = false;
            fig.slot = -1;
            active.delete(i);
            sleepers.setHidden(i, false);
          }
        }
        for (const i of want) {
          if (active.has(i)) continue;
          const fig = pools[i % pools.length].find((f) => f.slot === -1);
          if (!fig) continue;
          fig.slot = i;
          fig.yaw = fig.pitch = 0;
          active.set(i, fig);
          sleepers.setHidden(i, true);
        }
      }
      const off = (s) => (s.x - playerPos.x) ** 2 + (s.z - playerPos.z) ** 2;
      for (const [i, fig] of active) {
        fig.full = off(sleepers.state[i]) < FULL_WITHIN ** 2;
        fig.wades = off(sleepers.state[i]) < 81;
        if (place(fig, sleepers.state[i], dt, t, cull)) sleepers.tieThread(i, crownOf(fig));
      }
      companionFig.full = off(sleepers.state[0]) < FULL_WITHIN ** 2;
      companionFig.wades = off(sleepers.state[0]) < 81;
      sleepers.setHidden(0, true);
      if (place(companionFig, sleepers.state[0], dt, t, cull)) sleepers.tieThread(0, crownOf(companionFig));
    },
  };
};
