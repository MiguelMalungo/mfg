import * as THREE from 'three';
import { made } from './maps.js';
import { SIZE, SLOPE } from './stone-map.js';

/*
 * Weathered stone, for everything carved or built in this world (the standing stones, the lotus and its
 * steps, the needle towers, the tower's flagstones). Made in code: one tileable map laid on by world
 * position from three sides (so it needs no uv, never stretches, and has the same grain on a 1 m slab
 * and a 60 m tower), at three scales so no repeat shows: crystals close up, chips and cracks at arm's
 * length, stains from afar.
 *
 * The map: r = tone (0.5 is the material's own colour), g and b = the slope of the relief across and up
 * the tile, a = where lichen grows. The slope is stored, not worked out from the screen, so the relief is
 * smooth up close and calms down by itself far away (no glittering specks).
 *
 * Use: applyStone(shader, options) inside a MeshStandardMaterial's onBeforeCompile
 * (stoneMaterial in world.js does it for plain stone). Options live in uniforms, not in the shader
 * text, so every stone material shares one compiled program per variant.
 */

let map = null;
export const stoneMap = () => {
  if (map) return map;
  map = new THREE.DataTexture(null, SIZE, SIZE, THREE.RGBAFormat);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 8;
  made.stone.then((pixels) => {
    map.image.data = pixels;
    map.needsUpdate = true;
  });
  return map;
};

/**
 * Patches a MeshStandardMaterial's shaders with the stone surface.
 * opts: scale (texture repeats per metre, default 0.3), bump (relief in metres, default 0.035),
 * contrast (0 = leave the colour alone, 1 = full mottling), wet (0..1: dark and shining at the plain's
 * waterline), lichen (0..1), course (height in metres of a course of masonry; 0 = living rock).
 * Two marks stay in the shader for a material that adds its own: STONE_COLOUR (after the colour) and
 * STONE_NORMAL (after the relief). There: stoneS.rgb is the tone, stoneS.a the lichen, vStoneP the place
 * in the world, stoneWet how wet it is.
 */
export const applyStone = (sh, { scale = 0.3, bump = 0.035, contrast = 1, wet = 0, lichen = 0, course = 0 } = {}) => {
  sh.uniforms.stoneMap = { value: stoneMap() };
  sh.uniforms.stoneK = { value: new THREE.Vector3(scale, bump, contrast) };
  sh.uniforms.stoneW = { value: new THREE.Vector3(wet, lichen, course) };
  const put = (from, to, vertex) => {
    const k = vertex ? 'vertexShader' : 'fragmentShader';
    if (!sh[k].includes(from)) throw new Error('stone: not in the shader: ' + from);
    sh[k] = sh[k].replace(from, to);
  };
  put('#include <common>', '#include <common>\nvarying vec3 vStoneP; varying vec3 vStoneN;', true);
  put(
    '#include <project_vertex>',
    `#include <project_vertex>
      vStoneP = cameraPosition + transpose(mat3(viewMatrix)) * mvPosition.xyz;
      vStoneN = normalize(transpose(mat3(viewMatrix)) * transformedNormal);`,
    true,
  );
  put(
    '#include <common>',
    `#include <common>
      varying vec3 vStoneP; varying vec3 vStoneN; uniform sampler2D stoneMap; uniform vec3 stoneK; uniform vec3 stoneW;
      vec4 stoneS; vec3 stoneG = vec3(0.0); float stoneWet = 0.0;
      // the map from three sides; k: how much of its slope is felt
      vec4 stoneTri(vec3 p, vec3 w, float k) {
        vec4 a = texture2D(stoneMap, p.zy), b = texture2D(stoneMap, p.xz), c = texture2D(stoneMap, p.xy);
        vec2 ga = a.gb - 0.502, gb = b.gb - 0.502, gc = c.gb - 0.502;
        stoneG += k * (w.x * vec3(0.0, ga.y, ga.x) + w.y * vec3(gb.x, 0.0, gb.y) + w.z * vec3(gc, 0.0));
        return a * w.x + b * w.y + c * w.z;
      }
      float stoneHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }`,
  );
  put(
    '#include <color_fragment>',
    `#include <color_fragment>
      {
        vec3 w = pow(abs(vStoneN) + 1e-4, vec3(4.0));
        w /= (w.x + w.y + w.z);
        // two scales everywhere (so no repeat shows): chips and cracks, and broad stains and weathering
        vec4 s1 = stoneTri(vStoneP * stoneK.x, w, 1.0), s2 = stoneTri(vStoneP * stoneK.x * 0.19 + 7.3, w, 0.35);
        float tone = s1.r * 0.6 + s2.r * 0.4;
        // and the crystals, from close by: one look from the side that faces you most
        float near = smoothstep(9.0, 2.5, distance(vStoneP, cameraPosition));
        vec3 fp = vStoneP * 1.9, px = dFdx(fp), py = dFdy(fp);
        if (near > 0.0) {
          bool ax = w.x > w.y && w.x > w.z, ay = !ax && w.y > w.z;
          vec2 q = ax ? fp.zy : ay ? fp.xz : fp.xy, qx = ax ? px.zy : ay ? px.xz : px.xy, qy = ax ? py.zy : ay ? py.xz : py.xy;
          vec4 f = textureGrad(stoneMap, q, qx, qy);
          vec2 g = (f.gb - 0.502) * near * 0.4;
          stoneG += ax ? vec3(0.0, g.y, g.x) : ay ? vec3(g.x, 0.0, g.y) : vec3(g, 0.0);
          tone += (f.r - textureLod(stoneMap, q, 5.0).r) * near * 1.1;
        }
        // laid stone: courses of blocks, each a shade of its own, with sunk joints between them
        if (stoneW.z > 0.0 && w.y < 0.5) {
          float along = w.x > w.z ? vStoneP.z : vStoneP.x;
          float row = floor(vStoneP.y / stoneW.z), len = stoneW.z * (1.5 + 0.9 * stoneHash(vec2(row, 2.7)));
          float at = along / len + stoneHash(vec2(row, 9.1)) * 7.0, block = stoneHash(vec2(floor(at), row));
          vec2 e = vec2((0.5 - abs(fract(at) - 0.5)) * len, (0.5 - abs(fract(vStoneP.y / stoneW.z) - 0.5)) * stoneW.z);
          float d = min(e.x, e.y) + (tone - 0.5) * 0.05, px1 = length(vec2(length(px), length(py))) / 1.9;
          float joint = (1.0 - smoothstep(0.012, 0.045 + px1, d)) * clamp(0.05 / (px1 + 0.02), 0.0, 1.0);
          tone = tone * (0.8 + 0.4 * block) * (1.0 - 0.62 * joint);
          stoneG += (vec3(stoneHash(vec2(block, 1.0)), stoneHash(vec2(block, 2.0)), stoneHash(vec2(block, 3.0))) - 0.5) * 0.12;
        }
        tone = clamp(tone, 0.02, 1.0);
        // a hint of warmth in the pale parts, cool in the dark
        stoneS = vec4(tone * vec3(0.97 + 0.07 * tone, 1.0, 1.04 - 0.08 * tone), 0.0);
        diffuseColor.rgb *= mix(vec3(1.0), stoneS.rgb * 2.0, stoneK.z);
        // the plain's water: a dark band it has soaked, its edge drawn by the stone's own grain
        stoneWet = stoneW.x * (1.0 - smoothstep(0.12, 0.36 + 0.9 * (s2.r - 0.4) + 0.25 * (s1.r - 0.5), vStoneP.y));
        if (0.9 * s2.r + 0.25 * s1.r < 0.275) stoneWet *= step(vStoneP.y, 0.14); // (in a deep pit the two edges change places, and it was wet all the way up: black as spilt ink)
        // lichen: grey-green crusts where the stone is dry, more of them on what faces up
        stoneS.a = stoneW.y * max(s1.a * smoothstep(0.42, 0.56, s2.r), s2.a * 0.8 * smoothstep(0.4, 0.55, s1.r)) * (0.55 + 0.45 * smoothstep(-0.3, 0.7, vStoneN.y)) * (1.0 - stoneWet);
        float dc = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
        diffuseColor.rgb = mix(diffuseColor.rgb, (dc * 1.3 + 0.018) * vec3(0.98, 1.06, 0.88), stoneS.a * 0.75);
        // green-black slime at the water itself, then dark wet stone
        diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.2, 0.25, 0.2), vec3(0.42), smoothstep(0.02, 0.2, vStoneP.y)), stoneWet);
      }
      // STONE_COLOUR`,
  );
  put(
    '#include <normal_fragment_maps>',
    `#ifndef USE_NORMALMAP
      #include <normal_fragment_maps>
      #endif
      // (a wavy normal map laid on by uv stretches on tall things: the stone's own relief takes its place)
      {
        vec3 n0 = inverseTransformDirection(normal, viewMatrix);
        vec3 G = stoneG * (${(2 * SLOPE * SIZE).toFixed(1)} * stoneK.x * stoneK.y) * (1.0 - 0.6 * stoneWet);
        G -= n0 * dot(G, n0);
        normal = normalize((viewMatrix * vec4(n0 - G, 0.0)).xyz);
      }
      // STONE_NORMAL`,
  );
  put(
    '#include <roughnessmap_fragment>',
    `#include <roughnessmap_fragment>
      roughnessFactor = clamp(roughnessFactor * (0.8 + 0.46 * stoneS.g), 0.08, 1.0);
      roughnessFactor = mix(roughnessFactor, 0.34 + 0.3 * stoneS.g, stoneWet * 0.85);`,
  );
};
