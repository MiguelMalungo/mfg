import * as THREE from 'three';

/*
 * The light in the house, cheaper and alive (2026-12-23). three's own light loop is rewritten here before anything is
 * compiled, so every surface in the game has it (main.js imports this first).
 *
 * 1. Lights that do not reach a point are passed over. There are sixteen in the three levels, and every point of every
 *    surface worked all of them out in full, the ones thirty metres off as well: more than half of a frame's time.
 * 2. The flask's light (the only one with a shadow, so always the first in the loop) comes through round glass and a
 *    moving liquid: soft bright threads wander over whatever it falls on. The time rides in its `decay` (10 + t), which
 *    nothing but this loop reads: no shader needs a new uniform. The real one is FLASK_DECAY.
 */
export const FLASK_DECAY = 1.6;
/** Every frame: gives a light that casts a shadow the time, packed into its decay; any other its plain decay. */
export const drive = (light, t) => {
  light.decay = light.castShadow ? 10 + (t % 600) : FLASK_DECAY;
};

const C = THREE.ShaderChunk;
const INFO = 'getPointLightInfo( pointLight, geometryPosition, directLight );';
const DIRECT = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
const first = '#if ( UNROLLED_LOOP_INDEX == 0 ) && ( NUM_POINT_LIGHT_SHADOWS > 0 )';
let s = C.lights_fragment_begin;
if (s.includes(INFO) && s.includes(DIRECT)) {
  const at = s.indexOf(DIRECT, s.indexOf(INFO)); // the point lights' own
  s = s.slice(0, at) + `${first}\n if ( directLight.visible ) directLight.color *= flaskThreads( pointLight.position - geometryPosition, flaskT );\n #endif\n` + s.slice(at);
  s = s.replace(INFO, `${first}\n float flaskT = pointLight.decay - 10.0; pointLight.decay = ${FLASK_DECAY.toFixed(2)};\n #endif\n ${INFO}`);
  s = s.replaceAll(DIRECT, `if ( directLight.visible && max( directLight.color.r, max( directLight.color.g, directLight.color.b ) ) > 1e-4 ) ${DIRECT}`);
  C.lights_fragment_begin = s;
  C.lights_pars_begin += /* glsl */ `
#if NUM_POINT_LIGHT_SHADOWS > 0
  // v: from the point to the flask, in the eye's space
  float flaskThreads( const in vec3 v, const in float t ) {
    float far = length( v );
    float k = smoothstep( 0.35, 1.6, far );
    if ( k <= 0.0 || t < 0.0 ) return 1.0;
    vec3 p = ( vec4( - v / far, 0.0 ) * viewMatrix ).xyz * 2.4, i = p;
    float c = 0.0;
    for ( int n = 0; n < 3; n ++ ) {
      float q = t * ( 0.46 - 0.09 * float( n ) );
      i = p * ( 1.0 + 0.55 * float( n ) ) + vec3( cos( q - i.y * 1.7 ) + sin( q * 0.7 + i.z * 1.3 ), sin( q * 0.9 - i.z * 1.5 ) + cos( q + i.x * 1.2 ), sin( q * 0.8 - i.x * 1.6 ) + cos( q * 1.1 + i.y * 1.4 ) ) * 0.8;
      float w = 1.0 - abs( sin( dot( i, vec3( 1.0, 0.7, 0.9 ) ) ) );
      c += w * w * w * w;
    }
    return mix( 1.0, 0.80 + 0.62 * c, k * 0.75 );
  }
#endif
`;
} else console.warn('light.js: three changed its light loop; every light is worked out everywhere again');
