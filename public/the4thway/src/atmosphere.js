import * as THREE from 'three';
import { latticeTexture } from './lattice.js';

/*
 * Atmosphere: replaces three's fog with
 *  - the same exponential distance fog as before,
 *  - a low mist that hugs the water (height fog, thickest at the surface),
 *    broken into drifting banks by world-space noise,
 *  - light scattered in the air around the three monuments: red near the lotus,
 *    blue near the spire, green near the tree (computed along the whole view ray,
 *    so you see the glow hanging in the air between you and them).
 * Patched into ShaderChunk, so every material with fog enabled gets it. Import before anything compiles.
 */

/*
 * A lamp lights nothing beyond its reach (three fades it to exactly zero there), nor any side that is turned away
 * from it, yet every lit pixel did the whole sum for every lamp in the world: the lotus's, the tower's, the avenue's,
 * wherever it was (fifteen of them, for a pixel that one or two could reach), and for the moon on every side in
 * shadow. Now a pixel out of a lamp's reach, a side turned away from it, or a lamp that is turned down to nothing,
 * skips that sum (and the moon's shadow with it). The picture is the same to the last bit.
 * All three are asked as one question (is the least of these numbers above nothing?): asked one after the other they
 * were three branches a lamp, and cost more than half a millisecond a frame. So every lamp must have a reach.
 * (LOCAL_LAMPS: the forest's materials also leave out the great lamps of the lotus, which reach across the plain:
 * they cast no shadow, so they shone red through the whole wood onto its wet bark.)
 * hall-stone.js, lantern.js and people.js put their own words into this text: change them together.
 */
{
  let chunk = THREE.ShaderChunk.lights_fragment_begin;
  const swap = (from, to, all = false) => {
    if (!chunk.includes(from)) throw new Error('atmosphere: not among the lamps: ' + from);
    chunk = all ? chunk.replaceAll(from, to) : chunk.replace(from, to);
  };
  const point = 'getPointLightInfo( pointLight, geometryPosition, directLight );';
  const call = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  const from = chunk.indexOf(point), to = chunk.indexOf(call, from) + call.length;
  if (from < 0 || to < from) throw new Error('atmosphere: the lamp loop was not found');
  chunk =
    '#ifdef LOCAL_LAMPS\n\t#define NEAR_LAMP( l ) ( 125.0 - l.distance )\n#else\n\t#define NEAR_LAMP( l ) 1.0\n#endif\n' +
    // (a varnish has a surface of its own, which may face the lamp when what is under it does not)
    '#ifdef USE_CLEARCOAT\n\t#define FACES( way ) 1.0\n#else\n\t#define FACES( way ) dot( geometryNormal, way )\n#endif\n' +
    chunk.slice(0, from) +
    '{ vec3 lampWay = pointLight.position - geometryPosition;\n\t\tif ( min( min( pointLight.distance * pointLight.distance - dot( lampWay, lampWay ), dot( pointLight.color, vec3( 1.0 ) ) ), min( FACES( lampWay ), NEAR_LAMP( pointLight ) ) ) > 0.0 ) {\n\t\t' +
    chunk.slice(from, to) +
    '\n\t\t} }' +
    chunk.slice(to);
  swap('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n\t\tdirectLight.visible = min( dot( directLight.color, vec3( 1.0 ) ), FACES( directLight.direction ) ) > 0.0;');
  // the moon and the far fill: after the last lamp in the text
  const dir = chunk.indexOf('DirectionalLight directionalLight;'), at = chunk.indexOf(call, dir);
  if (dir < 0 || at < dir) throw new Error('atmosphere: the moon was not found');
  chunk = chunk.slice(0, at) + 'if ( directLight.visible ) ' + chunk.slice(at);
  THREE.ShaderChunk.lights_fragment_begin = chunk;
}

/*
 * What one lamp gives to one point, for plain surfaces (no varnish, no cloth sheen): three's own sum, in which the way
 * between lamp and eye, and what the surface throws back at that angle, were worked out twice.
 */
{
  const chunk = THREE.ShaderChunk.lights_physical_pars_fragment;
  const from = chunk.indexOf('void RE_Direct_Physical('), to = chunk.indexOf('void RE_IndirectDiffuse_Physical(');
  if (from < 0 || to < from) throw new Error('atmosphere: the sum of a lamp was not found');
  THREE.ShaderChunk.lights_physical_pars_fragment =
    chunk.slice(0, from) +
    /* glsl */ `#if ! defined( USE_CLEARCOAT ) && ! defined( USE_SHEEN ) && ! defined( USE_IRIDESCENCE ) && ! defined( USE_ANISOTROPY ) && ! defined( USE_RETROREFLECTION ) && ! defined( USE_DIFFUSE_ROUGHNESS )
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
  float toLamp = dot( geometryNormal, directLight.direction ), toEye = dot( geometryNormal, geometryViewDir ), between = dot( directLight.direction, geometryViewDir );
  float half1 = inversesqrt( max( 2.0 + 2.0 * between, 1e-6 ) ); // one over the length of the two ways together
  float nl = saturate( toLamp ), nv = saturate( toEye ), nh = saturate( ( toLamp + toEye ) * half1 ), vh = saturate( ( 1.0 + between ) * half1 );
  float a2 = pow4( max( material.roughness, 0.045 ) );
  vec2 g = sqrt( a2 + ( 1.0 - a2 ) * vec2( nv * nv, nl * nl ) );
  float d = nh * nh * ( a2 - 1.0 ) + 1.0;
  float shine = 0.5 * a2 / ( d * d * max( nl * g.x + nv * g.y, EPSILON ) );
  float fresnel = exp2( ( - 5.55473 * vh - 6.98316 ) * vh );
  vec3 light = ( nl * RECIPROCAL_PI ) * directLight.color;
  reflectedLight.directSpecular += light * shine * ( material.specularColorBlended * ( 1.0 - fresnel ) + material.specularF90 * fresnel ) * material.multiScatteringCompensation;
  reflectedLight.directDiffuse += light * material.diffuseContribution * ( 1.0 - ( material.specularColor * ( 1.0 - fresnel ) + material.specularF90 * fresnel ) );
}
#else
` +
    chunk.slice(from, to) +
    '#endif\n' +
    chunk.slice(to);
}

/*
 * The noise the banks of mist are made of: read from a small picture of loose numbers (lattice.js), where eight sines
 * were hashed at every pixel of everything on screen. It has to be among the values of every material that has fog.
 */
const lattice = latticeTexture();
lattice.clone = () => lattice; // (three copies a material's values; of this picture there is one)
THREE.UniformsLib.fog.fogLattice = { value: lattice };
for (const lib of Object.values(THREE.ShaderLib)) if (lib.uniforms?.fogColor) lib.uniforms.fogLattice = { value: lattice };

// monument positions (keep in sync with world.js), their colours, and how far each reaches (squared, over one):
// the lotus, the tower, the tree
const LIGHTS = /* glsl */ `
  const vec3 L_POS[3] = vec3[3](vec3(0.0, 14.0, -175.0), vec3(-78.0, 20.0, -150.0), vec3(82.0, 10.0, -150.0));
  const vec3 L_COL[3] = vec3[3](vec3(1.0, 0.28, 0.18), vec3(0.22, 0.45, 1.0), vec3(0.2, 0.85, 0.72));
  const vec3 L_NEAR = 1.0 / vec3(55.0 * 55.0, 45.0 * 45.0, 62.0 * 62.0);
`;

THREE.ShaderChunk.fog_pars_vertex = /* glsl */ `
#ifdef USE_FOG
  varying vec3 vFogWorld;
#endif`;

THREE.ShaderChunk.fog_vertex = /* glsl */ `
#ifdef USE_FOG
  // world position from the view-space position (works for instanced and skinned meshes too)
  vFogWorld = cameraPosition + transpose(mat3(viewMatrix)) * mvPosition.xyz;
#endif`;

THREE.ShaderChunk.fog_pars_fragment = /* glsl */ `
#ifdef USE_FOG
  uniform vec3 fogColor;
  varying vec3 vFogWorld;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
  ${LIGHTS}
  uniform sampler2D fogLattice;
  float fogNoise(vec2 p) {
    vec2 i = floor(p), f = p - i;
    return texture2D(fogLattice, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0).r;
  }
#endif`;

THREE.ShaderChunk.fog_fragment = /* glsl */ `
#ifdef USE_FOG
  {
    vec3 ray = vFogWorld - cameraPosition;
    float dist = length(ray);
    vec3 dir = ray / max(dist, 1e-4);
    #ifdef FOG_EXP2
      float tau = fogDensity * fogDensity * dist * dist;
    #else
      float tau = smoothstep(fogNear, fogFar, dist) * 4.0;
    #endif
    // low mist: density k·exp(-y/H), integrated exactly along the ray
    const float H = 2.2;
    float y0 = max(cameraPosition.y, 0.0), y1 = max(vFogWorld.y, 0.0);
    float dy = y1 - y0;
    float e0 = exp(-y0 / H), e1 = exp(-y1 / H);
    float avg = abs(dy) > 1e-3 ? (e0 - e1) * H / dy : e0;
    // banks of mist: patchy, thicker away from the paths
    vec2 q = vFogWorld.xz * 0.035;
    float bank = 0.45 + 0.9 * (fogNoise(q) * 0.65 + fogNoise(q * 2.7 + 3.1) * 0.35);
    float mist = 0.008 * bank * dist * avg;
    float fogF = 1.0 - exp(-(tau + mist));
    vec3 fcol = fogColor * (1.0 + 0.25 * clamp(mist / (tau + mist + 1e-4), 0.0, 1.0));
    #ifdef FOG_EXP2
      // In the forest (known here by how thick the air is) the mist is lit from the hollow: bright low
      // down and toward it, dark overhead. The sky in world.js is shaped the same way, so far trees
      // melt into what is behind them.
      float inForest = smoothstep(0.013, 0.02, fogDensity);
      float th = max(dot(dir, normalize(vec3(82.2, 4.0, -142.4) - cameraPosition)), 0.0), low = 1.0 - max(dir.y, 0.0);
      float toHollow = th * th * th * th * th;
      fcol *= mix(1.0, 0.3 + 0.82 * low * low + 0.3 * toHollow, inForest);
    #else
      float inForest = 0.0;
    #endif
    // the mist under the moon is brighter (but there is no moon in the forest)
    float um = max(dot(dir, normalize(vec3(0.0, 400.0, -900.0))), 0.0);
    um *= um;
    um *= um;
    fcol *= 1.0 + 0.25 * um * um * (1.0 - inForest);

    // (in the ending's night, known by its thin warm air, the pillar is the only light in the sky: the tower's blue
    // and the forest's green are hushed, and the lotus's red is the pillar's peach)
    #ifdef FOG_EXP2
      float vigil = (1.0 - smoothstep(0.0031, 0.0038, fogDensity)) * smoothstep(1.3, 1.8, fogColor.r / max(fogColor.b, 1e-4));
    #else
      float vigil = 0.0;
    #endif
    // light scattered in the air near the monuments, gathered at the ray's closest approach (the three at once: t is
    // how far along the ray that is, near how far from the light, squared); none if the surface hides the light
    mat3 toL = mat3(L_POS[0] - cameraPosition, L_POS[1] - cameraPosition, L_POS[2] - cameraPosition);
    vec3 along = dir * toL, t = clamp(along, 0.0, dist);
    vec3 near = vec3(dot(toL[0], toL[0]), dot(toL[1], toL[1]), dot(toL[2], toL[2])) + t * (t - 2.0 * along);
    // more air in front of the light → more glow
    vec3 k = exp(-max(near, 0.0) * L_NEAR) * clamp(t / 60.0, 0.0, 1.0);
    // (in the forest all but its own is far off, and hardly counted below: left out there)
    k.xy *= step(inForest, 0.99);
    k.yz *= 1.0 - 0.9 * vigil;
    vec3 glow = mix(L_COL[0], vec3(0.95, 0.46, 0.22), vigil) * k.x + L_COL[1] * k.y + L_COL[2] * k.z;
    // (in the forest the mist already carries the tree's light: the sky there has no such glow to match)
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fcol, fogF) + glow * 0.05 * (0.3 + fogF) * (1.0 - 0.85 * inForest);
  }
#endif`;
