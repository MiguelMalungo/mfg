import * as THREE from 'three';
import { made } from './maps.js';
import { BARK, DEEP, SLOPE, TILE_U, TILE_V } from './bark-map.js';

/*
 * The forest's wood: its two maps, made in code, and the material that lays them on (used by the trees, the roots
 * and the gates in forest.js).
 *
 * Bark first, light second. The maps are made together, so that the light lies where the bark is open: the veins
 * run along the deep furrows between the plates, inside corridors that climb and fork, and nowhere else. The slope
 * of the bark is stored, not worked out from the screen: it stays smooth close up and calms down by itself far off.
 *
 *   barkMap   r, g: the slope along the wood and round it   b: height   a: the grain of the fibres
 *   veinMap  r: the light in the furrows   g: every furrow, as a line   b: the light, spread (what it lends the
 *             wood beside it)   a: slow patches (moss, and where the light sleeps)
 */

export { TILE_U, TILE_V };

/** A map whose pixels are still being made: it fills itself when they come. */
const dataTexture = (S, pixels) => {
  const t = new THREE.DataTexture(null, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  pixels.then((data) => {
    t.image.data = data;
    t.needsUpdate = true;
  });
  return t;
};

/* ───────────────────────── light for everything that grows here ───────────────────────── */

export const LAMPS = 8;
/** The small lamps on the rocks, as lights for the forest's own materials (cheaper than eight real lamps for the whole world). */
export const lampUniforms = {
  fLampPos: { value: Array.from({ length: LAMPS }, () => new THREE.Vector3(0, -100, 0)) },
  fLampPow: { value: new Array(LAMPS).fill(0) },
  fLampCol: { value: new THREE.Color(1.0, 0.5, 0.17) },
};
/** A replace that must find what it replaces. */
export const swap = (text, from, to) => {
  if (!text.includes(from)) throw new Error('forest: the shader has no ' + from);
  return text.replace(from, () => to);
};
/**
 * The light of the wood on its own things: the lamps on the rocks, and the bright mist in front of them that lights
 * them back, softly, from above and a little to one side of the eye (without it all that faces the walker is black).
 * lent: GLSL, more light on this pixel (what a vein lends the wood beside it). wet: it can shine (not a leaf).
 */
export const addForestLight = (sh, lent = 'vec3(0.0)', wet = true) => {
  // (the plain's sky, as a picture that lights things: a costly sum at every pixel, and hardly seen under these
  // trees. A little even light stands for it.)
  sh.fragmentShader = '#undef USE_ENVMAP\n' + sh.fragmentShader;
  Object.assign(sh.uniforms, lampUniforms);
  sh.fragmentShader = swap(sh.fragmentShader, '#include <common>', `#include <common>\nuniform vec3 fLampPos[${LAMPS}]; uniform float fLampPow[${LAMPS}]; uniform vec3 fLampCol;`);
  sh.fragmentShader = swap(
    sh.fragmentShader,
    '#include <lights_fragment_end>',
    `#include <lights_fragment_end>
    #ifdef USE_FOG
    {
      vec3 lampN = inverseTransformDirection(geometryNormal, viewMatrix);
      vec3 mistFrom = normalize(normalize(cameraPosition - vFogWorld) * 0.5 + vec3(0.34, 0.78, -0.2));
      float mk = max(dot(lampN, mistFrom), 0.0);
      reflectedLight.directDiffuse += material.diffuseColor * (vec3(0.27, 0.62, 0.53) * (0.95 * mk * mk + 0.08) * smoothstep(0.005, 0.018, fogDensity) + vec3(0.03, 0.034, 0.04) + ${lent});
      ${wet ? `// and it shines on whatever is wet
      float gloss = 1.0 - material.roughness;
      float mh = max(dot(lampN, normalize(mistFrom + normalize(cameraPosition - vFogWorld))), 0.0);
      reflectedLight.directSpecular += vec3(0.2, 0.55, 0.47) * (gloss * gloss * pow(mh, 8.0 + 60.0 * gloss) * 0.9 * smoothstep(0.005, 0.018, fogDensity));` : ''}
      for (int i = 0; i < ${LAMPS}; i++) {
        vec3 toL = fLampPos[i] - vFogWorld;
        float d2 = dot(toL, toL);
        if (d2 > 220.0) continue;
        float lit = clamp((dot(lampN, toL * inversesqrt(d2)) + 0.4) / 1.4, 0.0, 1.0);
        reflectedLight.directDiffuse += material.diffuseColor * fLampCol * (fLampPow[i] * lit * (1.0 / (1.0 + d2 * 0.3) - 0.0149));
      }
    }
    #endif`,
  );
};

/* ───────────────────────── the wood ───────────────────────── */

/**
 * What the whole wood shares (uniforms): its breath (0..1), the clock, the two maps, where the root tree stands and which
 * way its channel runs, and how far the light has come:
 *   lead   metres from the tree along the channel: the wood beyond it is awake (it moves in as the roots are crossed)
 *   flash  how brightly the edge of that awakening burns just now
 *   wake   metres from the tree: a wave of light that runs out through the whole wood when the tree wakes (0: none yet)
 */
export const woodShared = (centre, out) => {
  return {
    breath: { value: 0.5 },
    barkTime: { value: 0 },
    barkMap: { value: dataTexture(BARK, made.bark.then((m) => m.bark)) },
    veinMap: { value: dataTexture(BARK / 2, made.bark.then((m) => m.glow)) },
    treeAt: { value: centre },
    chanOut: { value: out },
    lead: { value: 200 },
    flash: { value: 0 },
    wake: { value: 0 },
  };
};

/**
 * Bark for the whole forest: wet plates of wood between deep furrows, moss and lichen on them, and light in the floors
 * of the furrows, climbing a few metres from the roots; it climbs and sinks with the tree's breath.
 * power scales the light. rise: for the root gates, how far they are up and which way they move (a uniform vec4:
 * up, strain, touch x, touch strength), and the vertices carry `lag`.
 */
export const forestBark = (shared, power, { rise = null, near = true } = {}) => {
  const bark = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, metalness: 0 });
  // (LOCAL_LAMPS: the lotus's and the tower's great lamps do not reach in here; see atmosphere.js)
  bark.defines = { STANDARD: '', LOCAL_LAMPS: '', ...(near ? { NEAR_BARK: '' } : {}), ...(rise ? { GATE: '' } : {}) };
  const woodPower = { value: power };
  bark.userData.veinPower = woodPower;
  bark.userData.veinBase = power;
  bark.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, shared, { woodPower }, rise ? { rise } : {});
    let v = sh.vertexShader;
    v = swap(v, '#include <common>', `#include <common>
      varying vec3 vWP; varying vec2 vCu; varying vec3 vNw;
      #ifdef GATE
        attribute vec3 lag; // when this root moves (0 first, 1 last), how far along it we are, which way it sways
        uniform vec4 rise; uniform float barkTime; varying float vAlong;
      #endif`);
    v = swap(v, '#include <begin_vertex>', `#include <begin_vertex>
      #ifdef GATE
      {
        // each root heaves itself up in its own time: the thick wrists first, the fingers after them; and none stands quite still
        float k = clamp(rise.x * 1.55 - lag.x * 0.55, 0.0, 1.0);
        k = k * k * (3.0 - 2.0 * k);
        float tip = lag.y * lag.y;
        transformed.y -= (1.0 - k) * (4.3 + 0.9 * lag.x) + 2.2 * pow(1.0 - k, 6.0); // (the highest tips stand 6.3 m: at the last they go under too)
        transformed.z += lag.z * (1.0 - k) * 1.5 * tip;
        transformed.y += (sin(barkTime * 0.9 + lag.x * 9.0) * 0.07 + rise.y * sin(barkTime * 13.0 + lag.x * 40.0) * 0.012) * tip;
        transformed.x += sin(barkTime * 0.7 + lag.x * 17.0) * 0.06 * tip;
        // pushed at, it leans toward you and tightens
        float at = exp(-(position.x - rise.z) * (position.x - rise.z) * 0.5) * rise.w;
        transformed.z += at * 0.14 * sin(barkTime * 5.0) * tip;
        vAlong = lag.y;
      }
      #endif`);
    v = swap(v, '#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.0)).xyz;\n vCu = uv;\n vNw = mat3(modelMatrix) * objectNormal;');
    sh.vertexShader = v;
    let f = sh.fragmentShader;
    f = swap(f, '#include <common>', `#include <common>
      varying vec3 vWP; varying vec2 vCu; varying vec3 vNw;
      uniform float breath; uniform float barkTime; uniform float woodPower; uniform vec3 treeAt; uniform vec3 chanOut; uniform float lead; uniform float flash; uniform float wake;
      uniform sampler2D barkMap; uniform sampler2D veinMap;
      #ifdef GATE
        uniform vec4 rise; varying float vAlong;
      #endif
      float woodWet; float woodGlow; float woodLent; vec3 woodN; vec4 woodSmooth; float woodRough;`);
    f = swap(f, '#include <color_fragment>', `#include <color_fragment>
      {
        vec3 toEye = cameraPosition - vWP;
        float eyeD = length(toEye);
        toEye /= eyeD;
        vec3 Nw = normalize(vNw);
        // which way the wood runs here (T), and which way is round it (B)
        vec3 dpx = dFdx(vWP), dpy = dFdy(vWP);
        vec2 dux = dFdx(vCu), duy = dFdy(vCu);
        vec3 pp = cross(dpy, Nw), pq = cross(Nw, dpx);
        vec3 T = pp * dux.x + pq * duy.x, B = pp * dux.y + pq * duy.y;
        T *= inversesqrt(max(dot(T, T), 1e-20));
        B *= inversesqrt(max(dot(B, B), 1e-20));
        vec2 buv = vCu;
        #ifdef NEAR_BARK
        {
          // close up, the floor of a furrow lies deeper than its edges: you look past one plate to the next
          float h0 = texture2D(barkMap, buv).b;
          vec2 slant = vec2(dot(toEye, T), dot(toEye, B)) / max(dot(toEye, Nw), 0.4);
          buv += slant * ((h0 - 0.8) * ${DEEP.toFixed(3)} * (1.0 - smoothstep(4.0, 11.0, eyeD))) * vec2(${(1 / TILE_U).toFixed(4)}, ${(1 / TILE_V).toFixed(4)});
        }
        #endif
        vec4 bk = texture2D(barkMap, buv);
        // (the finer looks only where they can be seen; their slopes are taken out here, for a branch has none)
        vec2 bdx = dFdx(buv), bdy = dFdy(buv);
        vec4 fn = vec4(0.5, 0.5, 0.42, 0.5);
        if (eyeD < 40.0) fn = mix(textureGrad(barkMap, buv * vec2(3.3, 2.9) + 0.37, bdx * vec2(3.3, 2.9), bdy * vec2(3.3, 2.9)), fn, smoothstep(28.0, 40.0, eyeD));
        #ifdef NEAR_BARK
          float grainK = 1.0 - smoothstep(2.0, 7.0, eyeD);
          vec4 gr = vec4(0.5);
          if (grainK > 0.0) gr = textureGrad(barkMap, buv * vec2(9.7, 8.3) + 0.13, bdx * vec2(9.7, 8.3), bdy * vec2(9.7, 8.3));
        #else
          float grainK = 0.0;
          vec4 gr = vec4(0.5);
        #endif
        vec4 lt = texture2D(veinMap, buv);
        float slow = texture2D(veinMap, vWP.xz * 0.043 + vWP.y * 0.011).a;
        float fineK = 1.0 - smoothstep(5.0, 22.0, eyeD);
        float up = smoothstep(0.1, 0.75, Nw.y);
        float height = bk.b * 1.06;
        // moss where the wood faces the sky, and creeping up from the ground on some of the trunks; pale lichen on the plates
        float mossy = smoothstep(0.42, 0.62, slow * 0.75 + up * 0.42 + (fn.b - 0.35) * 0.35 + 0.16 * exp(-max(vWP.y, 0.0) * 0.45)) * (0.25 + 0.75 * up);
        float crust = smoothstep(0.6, 0.72, lt.a * 0.62 + fn.b * 0.42) * smoothstep(0.3, 0.6, height) * (1.0 - mossy);
        woodWet = 1.0 - smoothstep(0.05, 1.3 + slow, vWP.y);
        vec3 wood = mix(vec3(0.007, 0.009, 0.007), vec3(0.15, 0.148, 0.118), smoothstep(0.06, 0.8, height));
        wood *= 0.4 + 1.0 * mix(0.42, bk.a * (0.25 + 1.5 * fn.b), 0.35 + 0.65 * fineK);
        wood *= 1.0 + grainK * (gr.b - 0.4) * 1.1;
        wood = mix(wood, vec3(0.2, 0.235, 0.175) * (0.35 + 0.8 * fn.a), crust * 0.55);
        wood = mix(wood, vec3(0.056, 0.066, 0.034) * (0.15 + 1.4 * fn.b) * (0.4 + 0.8 * height) * (1.0 + grainK * (gr.b - 0.4) * 1.6), mossy * 0.85);
        wood *= 1.0 - 0.45 * woodWet;
        // the relief: the plates, and a finer bark on them; moss lies over it
        // (seen edge on, relief finer than a pixel would only glitter)
        float flat_ = smoothstep(0.08, 0.45, dot(Nw, toEye));
        vec2 slope = ((bk.rg * 2.0 - 1.0) * ${SLOPE.toFixed(1)} * (1.0 - 0.45 * mossy) + (fn.rg * 2.0 - 1.0) * ${(SLOPE * 0.62).toFixed(2)} * fineK + (gr.rg * 2.0 - 1.0) * ${(SLOPE * 0.4).toFixed(2)} * grainK) * (0.25 + 0.75 * flat_);
        woodN = normalize(Nw - T * slope.x - B * slope.y);
        woodSmooth = vec4(Nw, 1.0 - smoothstep(2.0, 6.0, eyeD));
        woodRough = mix(0.86, 0.5, woodWet) - 0.18 * (1.0 - smoothstep(0.2, 0.7, height)) + 0.1 * mossy;
        woodGlow = 0.0;
        woodLent = 0.0;
        vec2 fromTree = vWP.xz - treeAt.xz;
        float far = length(fromTree);
        // the wave of the waking tree: it runs out along the ground and up every trunk
        float wv = wake > 0.0 ? wake - far - vWP.y * 0.8 : -1.0;
        float woke = smoothstep(0.0, 9.0, wv) , front = wake > 0.0 ? exp(-wv * wv * 0.02) : 0.0;
        if (vCu.x < 500.0 || wake > 0.0) {
          float along = dot(fromTree, chanOut.xz);
          float awake = smoothstep(lead - 1.0, lead + 7.0, along);
          float edge = (along - lead) / 5.0;
          float beat = 0.5 + 0.5 * sin(vCu.x * 1.7 - barkTime * 1.3 + slow * 6.0);
          #ifdef GATE
            // a root gate carries its light in its wrists; it runs out to the fingers as the gate heaves itself up
            float reach = smoothstep(0.0, 0.25, rise.x * 1.35 - vAlong * 0.95);
            float on = reach * (0.55 + 0.45 * beat + rise.y * 0.7) + rise.w * exp(-(1.0 - vAlong)) * 0.6;
          #else
            // how high the light climbs: not on every trunk the same, and higher as the tree breathes in
            float top = (3.0 + 5.4 * smoothstep(0.3, 0.7, slow)) * (0.82 + 0.3 * breath) + 1.6 * awake + 8.0 * woke;
            float climb = 1.0 - smoothstep(top * 0.25, top, vWP.y);
            float foot = 1.0 + 1.1 * (1.0 - smoothstep(0.0, 1.3, vWP.y));
            float on = climb * foot * (0.62 + 0.38 * beat) * (0.8 + 0.4 * awake - 0.2 * woke) + exp(-edge * edge) * flash * climb * 1.5;
            on += front * 1.6 * (1.0 - smoothstep(16.0, 26.0, vWP.y));
            if (vCu.x >= 500.0) on = front * 0.8 + 0.12 * woke;
          #endif
          // a thread of light on the floor of the furrow; far off, where it is finer than a pixel, its glow stands for it
          float thin = smoothstep(7.0, 34.0, eyeD);
          float ragged = ((fn.b - 0.4) * 0.34 + (slow - 0.5) * 0.3) * fineK + (gr.b - 0.4) * 0.5 * grainK * smoothstep(0.6, 2.6, eyeD); // (from very near its edge was a comb)
          float thread = smoothstep(mix(mix(0.8, 0.56, smoothstep(1.0, 4.5, eyeD)), 0.3, thin), mix(1.04, 0.85, thin), lt.r - ragged) * (0.35 + 0.65 * (1.0 - smoothstep(0.2, 0.75, height)));
          float seep = lt.g * lt.b * 0.5; // and a little of it in the furrows next to it
          // (dim where it leaves the wood, bright only along its middle: a flat band would look painted on)
          float core = thread * thread * thread * thread;
          on *= mix(0.55, 1.0, smoothstep(0.8, 5.0, eyeD)); // (an arm's length away it need not dazzle)
          woodGlow = min((mix(thread * 0.3 + core * core * (0.45 + 1.5 * bk.a), thread * 0.95, thin) + seep) * on, 2.2);
          woodLent = min(lt.b * on, 0.9);
          wood *= 1.0 - 0.7 * thread;
        }
        diffuseColor.rgb = wood;
      }`);
    f = swap(f, '#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(woodRough, 0.25, 1.0);');
    f = swap(f, '#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      normal = normalize((viewMatrix * vec4(woodN, 0.0)).xyz);
      #if NUM_DIR_LIGHTS > 0
      if (woodSmooth.w > 0.0) {
        // (close by, where a trunk just turns out of the light, each ridge was either lit or black, with a hard edge
        // between them, like marble: there the relief lies flatter)
        vec3 wide = normalize((viewMatrix * vec4(woodSmooth.xyz, 0.0)).xyz);
        normal = normalize(mix(normal, wide, 0.6 * woodSmooth.w * (1.0 - smoothstep(0.1, 0.55, abs(dot(wide, directionalLights[0].direction))))));
      }
      #endif`);
    f = swap(f, '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.12, 1.0, 0.72) * woodGlow * (0.8 + 0.4 * breath) * woodPower;');
    sh.fragmentShader = swap(f, '#include <opaque_fragment>', 'outgoingLight -= totalSpecular * (1.0 - 1.0 / (1.0 + 2.5 * max(totalSpecular.g, 0.0)));\n#include <opaque_fragment>');
    addForestLight(sh, 'vec3(0.1, 1.0, 0.72) * (woodLent * woodPower * 3.2)');
  };
  bark.customProgramCacheKey = () => 'forest-bark-v27' + (rise ? 'g' : '') + (near ? 'n' : '');
  return bark;
};
