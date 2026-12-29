// The seven doors. Each is a model of its own (assets/models/d<n>.glb, n is `door` in games.js) made of named parts; here they get their materials and their life.
import * as THREE from 'three';
import { GAMES } from './games.js';

const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), smooth = (x, a = 0, b = 1) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;

export function doorMaterials(env, shared) {
  const std = (o, e) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, ...o }); m.envMap = env; m.envMapIntensity = e; return m; };
  const M = {
    paint: std({ roughness: 0.86 }, 0.30), feather: std({ roughness: 0.78, side: THREE.DoubleSide }, 0.34), skin: std({ roughness: 0.58, side: THREE.DoubleSide }, 0.42), leaf: std({ roughness: 0.6, side: THREE.DoubleSide }, 0.3),
    water: std({ roughness: 0.24 }, 0.62), horn: std({ roughness: 0.42 }, 0.5), gloss: std({ roughness: 0.14 }, 0.85), stone: std({ roughness: 0.92 }, 0.26), tile: std({ roughness: 0.2 }, 0.7), ink: std({ roughness: 0.27 }, 0.42),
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
  const M = doorMaterials(env, shared), P = doors.map(() => ({})), of = Object.fromEntries(GAMES.map((g, k) => [g.reel, k]));      // of.pl: the place of The Pearl in the order, and so on
  const put = async (k) => {
    const g = await load(`assets/models/d${GAMES[k].door}${phone ? 's' : ''}.glb`, files?.[k]).catch(() => null); if (!g) return false;
    g.scene.traverse((o) => { if (o.isMesh) { const n = o.material.name.replace(/\.\d+$/, ''); o.material = M[n] || M.paint; o.castShadow = o.receiveShadow = true; } if (o.name) P[k][o.name] = o; });
    doors[k].g.add(g.scene); P[k].root = g.scene;
    if (k === of.ad) for (const n of ['angelArm', 'demonArm']) if (P[k][n]) P[k][n].position.z -= 0.85;      // clear of the phone's screen, whatever the beat
    if (P[k].swing) { P[k].swing.add(doors[k].hole); doors[k].hole.position.set(0, -P[k].swing.position.y, 0); }      // the film swings with its ring
    for (const n of ['surfer', 'sail']) if (P[k][n]) P[k][n].rest = P[k][n].position.clone();
    return true;
  };
  return {
    parts: P, materials: M, put,
    /** v.near: how close the walker is to each door, 0 far, 1 before it; v.stir: a door someone points at in the menu, 0..1 for each */
    update(v) {
      const t = v.t || 0, near = (k) => v.near?.[k] || 0, stir = (k) => (v.stir || v.near)?.[k] || 0;
      const a = P[of.ad], lr = P[of.lr], pl = P[of.pl], wp = P[of.wp], fw = P[of.fw], stg = P[of.stg], rb = P[of.rb];
      if (a.angelArm) {                                       // the wings: a slow beat, folded back when nobody is near
        const o = v.open ?? 1, b = Math.sin(t * 1.25), b2 = Math.sin(t * 1.25 - 0.7), amp = 1 + 1.6 * stir(of.ad);
        a.angelArm.rotation.set(0, b * 0.05 * amp, -b * 0.035 * amp + (1 - o) * 0.55); a.angelHand.rotation.set(0, b2 * 0.09 * amp, -b2 * 0.05 * amp + (1 - o) * 0.75);      // they hang, and are raised
        a.demonArm.rotation.set(0, -b * 0.05 * amp, b * 0.035 * amp - (1 - o) * 0.55); a.demonHand.rotation.set(0, -b2 * 0.09 * amp, b2 * 0.05 * amp - (1 - o) * 0.75);
        a.halo.rotation.set(0.82 + Math.sin(t * 0.5) * 0.06, t * 0.28, 0.26, 'ZXY');
      }
      if (rb.surfer) {                                        // the board trims up and down the face; the sail takes a gust
        const s = Math.sin(t * 1.35), q = Math.sin(t * 1.35 - 0.6), amp = 1 + 0.9 * stir(of.rb), up = rb.surfer.rest;
        // to whoever walks in he makes room: up the face, off the lip and away over their head
        const u = v.to === of.rb ? smooth(v.left, 25, 12) : 0, w = 1 - u, air = (a, b, c) => 3 * w * w * u * a + 3 * w * u * u * b + u * u * u * c;
        rb.surfer.position.set(up.x + q * 0.34 * amp * w + air(3.6, 2.6, -5.5), up.y + s * 0.20 * amp * w + air(0.2, 6.4, 11.5), up.z + air(1.4, 4.4, 6.6)); rb.surfer.rotation.set(air(0, -0.5, -0.9), q * 0.10 * amp * w + air(0.2, 0.9, 2.2), -s * 0.07 * amp * w + air(1.3, 1.6, 0.5));
        rb.surfer.visible = u < 0.995;
        rb.sail.rotation.set(Math.sin(t * 0.9) * 0.022 * amp, Math.sin(t * 0.7 + 1) * 0.10 * amp, Math.sin(t * 0.9 + 0.5) * 0.030 * amp);
      }
      if (lr.hand) { lr.hand.rotation.z = Math.sin(t * 0.8) * 0.006 + stir(of.lr) * 0.05; lr.roses.position.z = 0; }
      if (pl.pearl && !v.rolling) pl.pearl.rotation.y = t * 0.25;
      if (fw.leaf) fw.leaf.rotation.y = mix(1.35, 2.15, smooth(near(of.fw), 0, 0.8)) + Math.sin(t * 0.6) * 0.02;
      if (stg.rays) { stg.rays.rotation.z = Math.sin(t * 0.35) * 0.07; stg.crescent.rotation.z = Math.sin(t * 0.35 + 1.4) * 0.05; }
      if (wp.swing) wp.swing.rotation.z = Math.sin(t * 1.15) * 0.30 * (1 - smooth(near(of.wp), 0.35, 0.95));
    },
  };
}
