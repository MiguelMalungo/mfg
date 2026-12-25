// The six doors. Each is a model of its own (assets/models/d1.glb ... d6.glb) made of named parts; here they get their materials and their life.
import * as THREE from 'three';

const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

export function doorMaterials(env, shared) {
  const std = (o, e) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o }); m.envMap = env; m.envMapIntensity = e; return m; };
  const M = {
    paint: std({ roughness: 0.86 }, 0.30), feather: std({ roughness: 0.78, side: THREE.DoubleSide }, 0.34), skin: std({ roughness: 0.58, side: THREE.DoubleSide }, 0.42), leaf: std({ roughness: 0.6, side: THREE.DoubleSide }, 0.3),
    horn: std({ roughness: 0.42 }, 0.5), gloss: std({ roughness: 0.14 }, 0.85), stone: std({ roughness: 0.92 }, 0.26), tile: std({ roughness: 0.2 }, 0.7), ink: std({ roughness: 0.27 }, 0.42),
    metal: std({ roughness: 0.32, metalness: 1 }, 0.95), gold: std({ roughness: 0.26, metalness: 1 }, 1.12), pearl: std({ roughness: 0.2 }, 0.95), glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
  };
  // skin and feathers let a little of the sun through
  for (const [k, amt] of [['skin', 0.55], ['feather', 0.28], ['leaf', 0.3]]) M[k].onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
    #if NUM_DIR_LIGHTS > 0
      { float th = max(-dot(normal, directionalLights[0].direction), 0.); outgoingLight += diffuseColor.rgb * directionalLights[0].color * th * ${amt.toFixed(2)} * RECIPROCAL_PI; }
    #endif
    #include <opaque_fragment>`); };
  M.pearl.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `
    { float f = 1. - abs(dot(normal, normalize(vViewPosition))); vec3 ir = .5 + .5 * cos(6.2832 * (f * 1.1 + vec3(.0, .33, .62)) + normal.y * 2.2); outgoingLight = mix(outgoingLight, outgoingLight * (.72 + .55 * ir) + ir * .05, .55); outgoingLight += vec3(1., .96, .9) * pow(f, 3.) * .18; }
    #include <opaque_fragment>`); };
  return M;
}

export async function buildDoors({ doors, load, files, env, shared, phone }) {
  const M = doorMaterials(env, shared), P = doors.map(() => ({}));
  const put = async (k) => {
    const g = await load(`assets/models/d${k + 1}${phone ? 's' : ''}.glb`, files?.[k]).catch(() => null); if (!g) return false;
    g.scene.traverse((o) => { if (o.isMesh) { const n = o.material.name.replace(/\.\d+$/, ''); o.material = M[n] || M.paint; o.castShadow = o.receiveShadow = true; } if (o.name) P[k][o.name] = o; });
    doors[k].g.add(g.scene); P[k].root = g.scene;
    if (k === 0) for (const n of ['angelArm', 'demonArm']) if (P[0][n]) P[0][n].position.z -= 0.85;      // clear of the phone's screen, whatever the beat
    if (P[k].swing) { P[k].swing.add(doors[k].hole); doors[k].hole.position.set(0, -P[k].swing.position.y, 0); }      // the film swings with its ring
    return true;
  };
  const rest = P.map(() => ({}));
  return {
    parts: P, materials: M, put,
    /** v.near: how close the walker is to each door, 0 far, 1 before it; v.stir: a door someone points at in the menu, 0..1 for each */
    update(v) {
      const t = v.t || 0, near = v.near || [0, 0, 0, 0, 0, 0], stir = v.stir || near;
      const a = P[0];
      if (a.angelArm) {                                       // the wings: a slow beat, folded back when nobody is near
        const o = v.open ?? 1, b = Math.sin(t * 1.25), b2 = Math.sin(t * 1.25 - 0.7), amp = 1 + 1.6 * (stir[0] || 0);
        a.angelArm.rotation.set(0, b * 0.05 * amp, -b * 0.035 * amp + (1 - o) * 0.55); a.angelHand.rotation.set(0, b2 * 0.09 * amp, -b2 * 0.05 * amp + (1 - o) * 0.75);      // they hang, and are raised
        a.demonArm.rotation.set(0, -b * 0.05 * amp, b * 0.035 * amp - (1 - o) * 0.55); a.demonHand.rotation.set(0, -b2 * 0.09 * amp, b2 * 0.05 * amp - (1 - o) * 0.75);
        a.halo.rotation.set(0.82 + Math.sin(t * 0.5) * 0.06, t * 0.28, 0.26, 'ZXY');
      }
      if (P[1].hand) { const o = smooth(near[1]), w = Math.sin(t * 0.8) * 0.006 + (stir[1] || 0) * 0.05; P[1].hand.rotation.z = w; P[1].roses.position.z = 0; }
      if (P[2].pearl) P[2].pearl.rotation.y = t * 0.25;
      if (P[4].leaf) P[4].leaf.rotation.y = mix(1.35, 2.15, smooth(near[4], 0, 0.8)) + Math.sin(t * 0.6) * 0.02;
      if (P[5].rays) { P[5].rays.rotation.z = Math.sin(t * 0.35) * 0.07; P[5].crescent.rotation.z = Math.sin(t * 0.35 + 1.4) * 0.05; }
      if (P[3].swing) P[3].swing.rotation.z = Math.sin(t * 1.15) * 0.30 * (1 - smooth(near[3], 0.35, 0.95));
    },
  };
}
