import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { fetchFile } from './files.js';
import { PictureLoader } from './pictures.js';
import { carve } from './hand.js';

/*
 * The player's arm, modelled in Blender (../blender/02_arm.py, after bible/keyart.png): Nathan's
 * scanned hand closed in a fist over the top of the lantern's carrying ring, thumb through the ring,
 * and a heavy herringbone coat sleeve that runs back to the lower right corner, toward the shoulder.
 *
 * assets/arm/arm.glb holds two meshes, 'hand' and 'sleeve', already in the lantern group's own space:
 * the game only adds them to the lantern. Each has one morph target, 'raised': the same arm with the
 * lantern lifted (the fist stays on the ring, the wrist and the sleeve take the change). lantern.js
 * blends to it as the lantern rises. The skin uses the scan's own maps, and hand.js models back what the
 * posing smoothed away (knuckles, tendons, veins); the cloth uses assets/arm/tweed.jpg and tweed_n.jpg
 * (tileable; tools/tweed.py weaves them).
 *
 * The scene's lamps leave an arm this close to the eye nearly black (the lantern's own light is
 * placed low and ahead, for the ground), so both materials add two lights of their own:
 * the flame, a forearm's length below the fist, and the air's light on the side turned to the eye.
 */

/** Starts the arm's own downloads (the model and the cloth's two maps); main.js calls it first of all. */
export const fetchArm = () => {
  const tl = new PictureLoader();
  const model = fetchFile('./assets/arm/arm.glb').then(async (f) => new GLTFLoader().parseAsync(await f.arrayBuffer(), './assets/arm/'));
  const all = Promise.all([model, tl.loadAsync('./assets/arm/tweed.jpg'), tl.loadAsync('./assets/arm/tweed_n.jpg')]);
  all.catch(() => {}); // (loadArm hears of a failure; this only keeps the browser from reporting it twice)
  return all;
};

/**
 * @param files    what fetchArm() returned
 * @param skinMaps Nathan's maps as the scanned people wear them ({ dif, norm, rough }). The hand is his,
 *                 so it uses those very textures; without them (the people failed to load) it loads its own.
 */
export const loadArm = async (files = fetchArm(), skinMaps = null) => {
  const [gltf, tweed, tweedN] = await files;
  for (const t of [tweed, tweedN]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    t.repeat.set(0.5, 0.5); // (the model's cloth coordinates were made for a tile half as large)
  }
  tweed.colorSpace = THREE.SRGBColorSpace;
  const shared = !!skinMaps;
  let dif, norm, rough;
  if (shared) ({ dif, norm, rough } = skinMaps);
  else {
    const tl = new THREE.TextureLoader();
    [dif, norm, rough] = await Promise.all(['dif', 'norm', 'rough'].map((n) => tl.loadAsync(`./assets/people/nathan/${n}.jpg`)));
    // the scan's maps on a glTF mesh: its uvs run top-down, so the images are not flipped
    for (const t of [dif, norm, rough]) {
      t.flipY = false;
      t.anisotropy = 8;
    }
    dif.colorSpace = THREE.SRGBColorSpace;
  }

  // shared by both materials; lantern.js and main.js keep them current
  const uniforms = {
    uLampPos: { value: new THREE.Vector3(0.36, -0.34, -0.72) }, // the flame, in view space
    uLampCol: { value: new THREE.Color(0, 0, 0) },
    uFillCol: { value: new THREE.Color(0.2, 0.22, 0.26) }, // the air's light
  };
  /** Adds the two lights to a standard material's shader. lamp, fill: their strength on this material; skin: light creeps further round, red furthest. */
  const light = (sh, { lamp = 1, fill = 1, skin = false } = {}) => {
    Object.assign(sh.uniforms, uniforms);
    const put = (from, to) => {
      if (!sh.fragmentShader.includes(from)) throw new Error('arm: not in the shader: ' + from);
      sh.fragmentShader = sh.fragmentShader.replace(from, to);
    };
    put('#include <common>', '#include <common>\nuniform vec3 uLampPos; uniform vec3 uLampCol; uniform vec3 uFillCol;');
    put(
      '#include <lights_fragment_end>',
      `#include <lights_fragment_end>
        {
          // the flower and its avenue throw a deep orange: at its full strength it boils skin red
          float grey = dot(reflectedLight.directDiffuse, vec3(0.3, 0.59, 0.11));
          reflectedLight.directDiffuse = mix(grey * vec3(1.12, 0.96, 0.8), reflectedLight.directDiffuse, 0.6);
        }
        // (behind the hand stands the moon: a shine on the last hair's breadth of its outline is a drawn line, thinner than a point)
        float facing = clamp(dot(geometryNormal, geometryViewDir), 0.0, 1.0);
        reflectedLight.directSpecular *= smoothstep(0.02, 0.45, facing) * ${skin ? '0.85' : '0.3'};
        reflectedLight.directDiffuse *= 0.35 + 0.65 * smoothstep(0.0, 0.3, facing);
        {
          vec3 toL = uLampPos - geometryPosition;
          float d2 = dot(toL, toL);
          vec3 l = toL * inversesqrt(d2);
          float nl = dot(geometryNormal, l);
          // light creeps round a soft thing; through skin the red goes furthest
          vec3 w = ${skin ? 'vec3(0.46, 0.32, 0.26)' : 'vec3(0.3)'};
          vec3 lit = clamp((nl + w) / (1.0 + w), 0.0, 1.0);
          // (straight above the flame stands the lantern's own roof: what is there gets what its holes let by)
          float roof = 1.0 - 0.5 * smoothstep(0.7, 0.97, -l.y);
          reflectedLight.directDiffuse += material.diffuseColor * uLampCol * lit * lit * (${lamp.toFixed(2)} * roof / (1.0 + d2 * 5.0));
          // the air's light: from above and from the eye's side, so the arm never falls to a black shape
          ${skin ? `// (on the skin it comes more from one side and creeps less far: knuckles and tendons stand out)
          float nf = dot(geometryNormal, normalize(vec3(-0.62, 0.74, 0.27)));
          w *= 0.62;` : 'float nf = dot(geometryNormal, normalize(vec3(-0.45, 0.75, 0.5)));'}
          vec3 fl = clamp((nf + w) / (1.0 + w), 0.0, 1.0);
          reflectedLight.directDiffuse += material.diffuseColor * max(uFillCol, vec3(0.074, 0.071, 0.068)) * fl * ${fill.toFixed(2)};
          ${skin ? '' : `// the soft pale edge that wool's loose fibres give against the light
          float turned = 1.0 - facing;
          reflectedLight.directDiffuse += (uFillCol * 0.030 + uLampCol * lit * 0.02 * roof) * turned * turned * turned;`}
        }`,
    );
    put(
      '#include <opaque_fragment>',
      `// the flame is a hand's width away: roll off the hot spots instead of clipping
        outgoingLight = outgoingLight / (1.0 + outgoingLight * 0.9);
        #include <opaque_fragment>`,
    );
    return put;
  };

  // (the people's copies of the maps lie the other way up, as three stores pictures: with them the
  // hand's uvs are turned over below, and so is the sense of the normal map's "up")
  const skin = new THREE.MeshStandardMaterial({ map: dif, normalMap: norm, normalScale: new THREE.Vector2(0.8, shared ? 0.8 : -0.8), roughnessMap: rough, roughness: 1, metalness: 0, envMapIntensity: 0.8 });
  skin.onBeforeCompile = (sh) => {
    const put = light(sh, { lamp: 0.95, fill: 1.5, skin: true });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 under; varying vec3 vUnder;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vUnder = under;');
    put('#include <common>', '#include <common>\nvarying vec3 vUnder;');
    put(
      '#include <map_fragment>',
      `#include <map_fragment>
      {
        // by moon and candle, not in the scan's studio: skin is a greyed brown, a little redder at the knuckles, a little bluer
        // over the veins
        float tone = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        vec3 c = mix(vec3(tone), diffuseColor.rgb, 0.46 + 0.12 * vUnder.y) * vec3(1.0, 0.965, 0.83);
        c *= mix(vec3(1.0), vec3(0.80, 0.90, 0.98), vUnder.x * 0.5);
        // the valleys between the knuckles lie in their own shade
        c *= mix(vec3(1.0), vec3(0.56, 0.47, 0.44), vUnder.z);
        diffuseColor.rgb = c * 0.74;
      }`,
    );
    // dry skin: it shines nowhere like wax
    put('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = 0.56 + 0.34 * smoothstep(0.2, 0.8, roughnessFactor);');
  };
  skin.customProgramCacheKey = () => 'arm-skin-v9';

  // wool: matt
  const cloth = new THREE.MeshStandardMaterial({ map: tweed, normalMap: tweedN, normalScale: new THREE.Vector2(0.65, 0.65), color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: 0.7, side: THREE.DoubleSide });
  cloth.onBeforeCompile = (sh) => {
    const put = light(sh, { lamp: 1.3, fill: 1.7 });
    put(
      '#include <map_fragment>',
      `#include <map_fragment>
      // worn, its threads have grown together
      diffuseColor.rgb = mix(vec3(0.0330, 0.0328, 0.0330), diffuseColor.rgb, 0.6);
      // inside the cuff: the hem and the lining, in shadow. (The model marks them with v below zero;
      // the glTF file stores v upside down, so here that reads as above one; half that with the larger tile.)
      #ifdef USE_MAP
        if (vMapUv.y > 0.52) diffuseColor.rgb *= 0.28;
      #endif`,
    );
  };
  cloth.customProgramCacheKey = () => 'arm-cloth-v8';

  const root = gltf.scene;
  const meshes = [];
  root.traverse((o) => {
    if (!o.isMesh) return;
    const sleeve = /sleeve/i.test(o.name);
    o.material = sleeve ? cloth : skin;
    if (shared && !sleeve) {
      const uv = o.geometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
      uv.needsUpdate = true;
    }
    if (!sleeve) carve(o.geometry);
    o.frustumCulled = false;
    o.castShadow = o.receiveShadow = false;
    if (o.morphTargetInfluences) meshes.push(o);
  });
  return {
    root,
    skin,
    cloth,
    uniforms,
    /** 0: the lantern carried; 1: lifted. */
    setRaise(k) {
      for (const m of meshes) m.morphTargetInfluences[0] = k;
    },
  };
};
