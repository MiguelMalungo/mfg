/*
 * The air of a place: cloud for its sky, puffs of mist standing in it, and soft discs of light.
 *
 * First built for the ending's two faces (worlds/joke.js) after the owner's reference 05. On 2026-11-28 the owner
 * asked for the same kind of air in the other worlds ("Yes, the others too"). Each place colours it its own way and
 * decides how much of it there is; the look of a place still answers to its own reference and its measured brightness.
 *
 *   clouds(dn, t, light, opts)   cloud on the dome of a sky: its body, its lit edge, how thin it is
 *   makeMist(E, opts)            small clouds standing in the place, turned to the light, drawn far to near
 *   makeDiscs(E, opts)           soft discs of light rising about a point
 *
 * What it costs: clouds() is some fifteen looks at noise for every pixel it is asked for. Ask it only for the sky
 * itself, and only while the sky shows (a real branch: `Fn` with `If`); what is thin or far, and a mirror that has
 * its own picture, should take the place's plain sky. The mist is big see-through sheets: a hundred of them cost a
 * quarter of a frame in the ending.
 */
import * as THREE from 'three/webgpu';
import { uniform, vec2, vec3, float, uv, mix, smoothstep, exp, normalize, texture, attribute, length, mx_fractal_noise_float, mx_fractal_noise_vec3 } from 'three/tsl';
import { leaveLayers } from './look.js';

/**
 * Cloud on a sky's dome. `dn` is the way you look (a unit vector), `t` the place's time (the cloud drifts very slowly),
 * `light` the way to the light that catches the cloud's edges (a unit vector, on the same dome).
 *
 *   scale   how many billows across the sky (2.6: great ones; 5: a mackerel sky)
 *   bend    how much they curl (0: plain cloud; 0.55: curling; 1: marbled)
 *   low, high   the cloud's body runs from 0 at density `low` to 1 at `high`: raise both for a clearer sky
 *   reach   how far toward the light the lit edge is looked for
 *
 * Gives { dens, cloud, lit, thin }: the raw density (about -1 to 1), the body (0 to 1), how lit this part of the cloud
 * is from the light's side (0 to 1, 0.5 in the flat), and how much shows through it (1 where there is none).
 */
export const clouds = (dn, t, light, { scale = 2.6, bend = 0.55, low = -0.2, high = 0.45, reach = 0.16, octaves = 5, speed = 1 } = {}) => {
  const q3 = dn.mul(scale).add(vec3(0, t.mul(-0.004 * speed), t.mul(0.002 * speed)));
  const qq = bend ? q3.add(mx_fractal_noise_vec3(q3.add(vec3(1.7, 9.2, 4.1)), 2, 2.0, 0.5).mul(bend)) : q3;
  const dens = mx_fractal_noise_float(qq, octaves, 2.1, 0.6);
  const cloud = smoothstep(low, high, dens);
  const toL = normalize(light.sub(dn));
  const lit = dens.sub(mx_fractal_noise_float(qq.add(toL.mul(reach)), octaves, 2.1, 0.6)).mul(2.0).add(0.5).clamp(0, 1);
  return { dens, cloud, lit, thin: exp(cloud.mul(-1.7)) };
};

let mistPromise = null;
const mistPic = () =>
  (mistPromise ??= new THREE.TextureLoader().loadAsync('assets/air/mist.png').then((t) => {
    t.flipY = false;
    t.anisotropy = 8;
    return t;
  }));
/** A chance number that is the same every time for the same i and k. */
export const chance = (i, k) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Puffs of mist: small clouds worked out as volumes (tools/air_mist.py), each a flat picture that faces you, with a
 * lit side and a shaded one.
 *
 *   count
 *   place(i, chance)   where puff i stands: { x, y, z, w, h, op, level?, amp?, warm? }
 *                      w, h its size in metres; op how much it hides (0.15 to 0.4); level: it stays level and only
 *                      turns its lit end to the light (mist on water or ground); amp: how far it drifts (metres);
 *                      warm: fixed warmth 0 to 1 (otherwise by how near the light it is)
 *   light              a THREE.Vector3 (or a function giving one): the puffs turn their lit sides to it
 *   reach              how far from the light the mist is still warmed by it (metres)
 *   cool, warm         [shade, lit] colours of the mist away from the light, and near it
 *   fade               a number node the mist is faded by (a place's own fade), or nothing
 *   tint               a colour node the mist's colour is multiplied by (the hour's light, say), or nothing
 *   near               [a, b]: a puff nearer the eye than a is gone, beyond b is whole (so you can walk through)
 *   along              [a, b], or nothing: for a thin layer lying low. A puff you look at more steeply than b (the
 *                      sine of the angle down or up to it) is gone, less steeply than a is whole: mist over a floor
 *                      shows where you look along it, not where you look down through it (the home room)
 *
 * Returns { mesh, update(t, dt), strength }: add the mesh to the scene, call update each frame; strength is a uniform
 * (1 as made) for the place to fade its mist in and out.
 */
export async function makeMist(E, opts) {
  return mistOf(E, await mistPic(), opts);
}
/** The mist's picture, to be waited for once by a place that then makes several mists at once (mistOf). */
export const mistPicture = () => mistPic();
/** The same as makeMist, at once, for a picture already there. */
export function mistOf(E, pic, { count, place, light, reach = 40, cool = ['#06272F', '#3F97A0'], warm = ['#7C4B1E', '#FFE2B2'], fade = null, tint = null, near = [14, 54], order = 4, along = null, soft = 0.8 }) {
  const strength = uniform(1);
  const geo = new THREE.PlaneGeometry(1, 1);
  const aCell = new THREE.InstancedBufferAttribute(new Float32Array(count * 4), 4); // where in the picture, how warm, how thick
  aCell.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aCell', aCell);
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.fog = false;
  {
    const cell = attribute('aCell', 'vec4');
    // (each puff is looked up a little inside its own square of the picture, and fades to nothing at the sheet's own
    // edge: seen small and flat, the picture's squares would otherwise run into one another and show a line)
    const t = texture(pic, uv().mul(0.94).add(0.03).mul(vec2(0.25, 0.5)).add(cell.xy));
    const e = uv().sub(0.5).abs().mul(2);
    const edge = smoothstep(1.0, soft, e.x).mul(smoothstep(1.0, soft, e.y)); // (soft: where the fading begins)
    const c = (hex) => vec3(...new THREE.Color(hex).toArray());
    const col = mix(mix(c(cool[0]), c(cool[1]), t.r), mix(c(warm[0]), c(warm[1]), t.r), cell.z);
    const tinted = tint ? col.mul(tint) : col;
    m.colorNode = fade ? tinted.mul(fade) : tinted;
    m.opacityNode = fade ? t.a.mul(edge).mul(cell.w).mul(strength).mul(fade) : t.a.mul(edge).mul(cell.w).mul(strength);
    if (E.Q.full) leaveLayers(m);
  }
  const mesh = new THREE.InstancedMesh(geo, m, count);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  const puffs = Array.from({ length: count }, (_, i) => {
    const p = place(i, (k) => chance(i, k));
    return { amp: 10, level: false, warm: null, ...p, cu: (i % 4) * 0.25, cv: ((i >> 2) % 2) * 0.5, sp: 0.03 + chance(i, 8) * 0.05, ph: chance(i, 9) * Math.PI * 2, pos: new THREE.Vector3(), d: 0 };
  });
  const idx = puffs.map((_, i) => i);
  const cR = new THREE.Vector3(), cU = new THREE.Vector3(), tO = new THREE.Vector3(), qv = new THREE.Quaternion(), qr = new THREE.Quaternion(), sc = new THREE.Vector3(), zAxis = new THREE.Vector3(0, 0, 1), m4 = new THREE.Matrix4();
  /** Each frame: the mist drifts, turns its lit side to the light, and is put in order from the farthest to the nearest. */
  const update = (t) => {
    const cam = E.camera;
    const L = typeof light === 'function' ? light() : light;
    cR.set(1, 0, 0).applyQuaternion(cam.quaternion);
    cU.set(0, 1, 0).applyQuaternion(cam.quaternion);
    for (const pf of puffs) {
      pf.pos.set(pf.x + pf.amp * Math.sin(t * pf.sp + pf.ph), pf.y + Math.min(1.6, pf.h * 0.1) * Math.sin(t * 0.17 + pf.ph * 3), pf.z + pf.amp * 0.4 * Math.cos(t * pf.sp * 0.7 + pf.ph));
      pf.d = pf.pos.distanceToSquared(cam.position);
    }
    idx.sort((a, b) => puffs[b].d - puffs[a].d);
    for (let k = 0; k < count; k++) {
      const pf = puffs[idx[k]];
      tO.copy(L).sub(pf.pos);
      const ox = tO.dot(cR), oy = tO.dot(cU);
      qr.setFromAxisAngle(zAxis, pf.level ? (ox >= 0 ? 0 : Math.PI) : Math.atan2(oy, ox));
      qv.copy(cam.quaternion).multiply(qr);
      m4.compose(pf.pos, qv, sc.set(pf.w, pf.h, 1));
      mesh.setMatrixAt(k, m4);
      const warmth = pf.warm ?? Math.min(1, Math.exp(-tO.length() / reach) * 1.5);
      let whole = Math.min(1, Math.max(0, (Math.sqrt(pf.d) - near[0]) / (near[1] - near[0])));
      if (along) {
        // a thin layer lying low: it shows where you look along it and goes where you look down (or up) through it
        const steep = Math.abs(pf.pos.y - cam.position.y) / Math.max(Math.sqrt(pf.d), 1e-3);
        whole *= 1 - Math.min(1, Math.max(0, (steep - along[0]) / (along[1] - along[0])));
      }
      aCell.setXYZW(k, pf.cu, pf.cv, warmth, pf.op * whole);
    }
    mesh.instanceMatrix.needsUpdate = true;
    aCell.needsUpdate = true;
  };
  update(0);
  return { mesh, update, strength, puffs };
}

/**
 * Soft discs of light rising about a point (as a lens shows points of light it cannot hold sharp).
 *   count, origin (THREE.Vector3), height (how far they rise, metres), spread [at the foot, at the top] (metres),
 *   size [least, most] (metres), colour (hex), power (how bright: 0.085 in the ending), gain (a node, or nothing)
 */
export function makeDiscs(E, { count, origin, height, spread = [3, 20], size = [1.6, 8], colour = '#FFD699', power = 0.085, gain = null, order = 5 }) {
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  m.fog = false;
  {
    const r = length(uv().sub(0.5).mul(2));
    const disc = float(1).sub(smoothstep(0.82, 1.0, r)).mul(smoothstep(0.35, 0.95, r).mul(0.6).add(0.4));
    const col = vec3(...new THREE.Color(colour).toArray()).mul(disc).mul(power);
    m.colorNode = gain ? col.mul(gain) : col;
    if (E.Q.full) leaveLayers(m);
  }
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m, count);
  mesh.frustumCulled = false;
  mesh.renderOrder = order;
  const of = Array.from({ length: count }, (_, i) => ({ y: chance(i, 21), a: chance(i, 22) * Math.PI * 2, rad: Math.sqrt(chance(i, 23)), v: 0.012 + chance(i, 24) * 0.02, size: size[0] + chance(i, 25) ** 2 * (size[1] - size[0]), wob: chance(i, 26) * Math.PI * 2 }));
  const m4 = new THREE.Matrix4(), at = new THREE.Vector3(), sc = new THREE.Vector3();
  const update = (t, dt) => {
    for (let i = 0; i < count; i++) {
      const dc = of[i];
      dc.y = (dc.y + dc.v * dt) % 1;
      const wide = (spread[0] + (spread[1] - spread[0]) * dc.y) * dc.rad;
      const a = dc.a + 0.4 * Math.sin(t * 0.2 + dc.wob);
      const sz = dc.size * Math.sin(Math.PI * dc.y) ** 0.5 * (0.8 + 0.2 * Math.sin(t * 1.3 + dc.wob * 5));
      m4.compose(at.set(origin.x + Math.cos(a) * wide, origin.y + dc.y * height, origin.z + Math.sin(a) * wide * 0.5), E.camera.quaternion, sc.set(sz, sz, 1));
      mesh.setMatrixAt(i, m4);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  update(0, 0);
  return { mesh, update };
}
