/*
 * The flight's living ink, every piece a real mark of the paint kit, only moved (briefs/living-ink.md; the pieces are
 * cut by flight/cut.py into flight/ink/):
 *   the seal's bloom   a K10 wash blot in the seal's red, grown from its heart by its own values (its green: when each
 *                      pixel shows), held a second, then broken by a blot's shapes as it dries and is left behind;
 *                      G1-1's gold ring round the seal as it is pressed
 *   the beat's spray   a K09 dry stroke revealed from the brush's first touch along its length behind the wings, then
 *                      drying away (its thin parts first) as the air carries it back
 */
import * as THREE from 'three/webgpu';
import { texture, uv, uniform, vec2, vec3, float, mix, smoothstep } from 'three/tsl';
import { SEAL_RED } from './eagle.js';

const PALE_RED = new THREE.Color().setRGB(0.6, 0.27, 0.21, THREE.SRGBColorSpace);

export function makeInk(scene, sheets) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const mats = [];
  const meshes = [];
  const add = (mat, order, name) => {
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = order;
    m.frustumCulled = false;
    m.visible = false;
    m.name = name;
    scene.add(m);
    mats.push(mat);
    meshes.push(m);
    return m;
  };

  /* ───────── the seal's blooms (a few, for hands that come close one after another) ───────── */
  const blooms = [];
  for (let i = 0; i < 3; i++) {
    const tex = sheets.ink.blooms[i % sheets.ink.blooms.length];
    const thr = uniform(1);
    const brk = uniform(0);
    const vis = uniform(1);
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false });
    const s = texture(tex, uv());
    const d = s.r;
    const shown = smoothstep(thr, thr.add(0.06), s.g);
    // (it breaks where a blot's wash is thinnest first, as wet ink parts)
    const n = texture(sheets.blots, uv().mul(1.6).add(vec2(i * 0.37, i * 0.21))).r;
    const kept = smoothstep(brk.sub(0.12), brk, n.mul(0.7).add(d.mul(0.3)));
    mat.colorNode = mix(vec3(PALE_RED.r, PALE_RED.g, PALE_RED.b), vec3(SEAL_RED.r, SEAL_RED.g, SEAL_RED.b), d.pow(0.6));
    mat.opacityNode = shown.mul(kept).mul(float(0.38).add(d.mul(0.75)).clamp(0, 0.95)).mul(vis);
    const m = add(mat, 8.6 + i * 0.01, 'flight_bloom');
    blooms.push({ m, thr, brk, vis, age: 9, life: 2.7, size: 6, at: new THREE.Vector3(), rot: 0 });
  }
  let nextBloom = 0;

  /* ───────── the gold ring, pressed round the seal ───────── */
  const ringVis = uniform(0);
  const ringTint = uniform(new THREE.Color(1, 1, 1));
  const ringMat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false });
  {
    const s = texture(sheets.ink.ring, uv());
    // (gold as painted, a little greyed: the least saturated thing that still reads as gold)
    const l = s.r.mul(0.2126).add(s.g.mul(0.7152)).add(s.b.mul(0.0722));
    ringMat.colorNode = mix(vec3(l), s.rgb, 0.8).mul(vec3(ringTint));
    ringMat.opacityNode = s.a.mul(ringVis);
  }
  const ring = add(ringMat, 9.8, 'flight_ring');
  let ringAge = 9;

  /* ───────── the beat's spray ───────── */
  const sprays = [];
  for (let i = 0; i < 4; i++) {
    const tex = sheets.ink.sprays[1 + (i % 2)]; // (the splayed ones: the dry block read as a bar)
    const rv = uniform(0);
    const dry = uniform(0);
    const col = uniform(new THREE.Color(0.1, 0.09, 0.08));
    const op = uniform(0.6);
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false });
    const s = texture(tex, uv()).r;
    const from = float(1).sub(uv().x); // (0 at the brush's first touch, the right)
    const drawn = smoothstep(rv, rv.sub(0.1), from);
    const left = smoothstep(dry, dry.add(0.25), s); // (its thin, dry parts go first)
    mat.colorNode = vec3(col);
    mat.opacityNode = s.mul(drawn).mul(left).mul(op);
    const m = add(mat, 8.8, 'flight_spray');
    m.userData.aspect = tex.image.width / tex.image.height;
    sprays.push({ m, rv, dry, col, op, age: 9, len: 3 });
  }
  let nextSpray = 0;

  const _v = new THREE.Vector3();
  return {
    /** The seal flares at `at` (world): a bloom `size` m across (and the ring, `ringSize` m). */
    flare(at, size, ringSize) {
      const b = blooms[nextBloom];
      nextBloom = (nextBloom + 1) % blooms.length;
      b.age = 0;
      b.size = size;
      b.at.copy(at);
      b.rot = (Math.random() - 0.5) * 0.8;
      b.m.visible = true;
      ringAge = 0;
      ring.userData.size = ringSize;
      ring.position.copy(at).setZ(at.z + 0.05);
      ring.visible = true;
    },
    /** A beat's spray behind the wings: from `at` (world, its first touch), `len` m long, trailing back. */
    spray(at, len, color, opacity = 0.6) {
      const s = sprays[nextSpray];
      nextSpray = (nextSpray + 1) % sprays.length;
      s.age = 0;
      s.len = len;
      s.m.scale.set(len, len / s.m.userData.aspect, 1);
      s.m.rotation.z = 0.35 + (Math.random() - 0.5) * 0.3; // (back and a little up, along the wing's sweep)
      s.m.position.set(at.x - (len / 2) * Math.cos(s.m.rotation.z), at.y - (len / 2) * Math.sin(s.m.rotation.z), at.z - 0.2);
      s.col.value.copy(color);
      s.op.value = opacity;
      s.m.visible = true;
    },
    /** How old the newest bloom is (s), for the test. */
    get bloomAge() {
      return Math.min(...blooms.map((b) => b.age));
    },
    /** follow: where the seal is now (world), the blooms ride with it until they break; back: m/s the air goes by. */
    update(dt, follow, back, tint) {
      for (const b of blooms) {
        if (!b.m.visible) continue;
        b.age += dt;
        const a = b.age;
        // grows (fast, then slower, as ink spreads in wet paper), holds, breaks and is left behind
        const g = Math.min(1, a / 0.6);
        b.thr.value = 1.02 - 1.0 * (1 - (1 - g) ** 2.2);
        b.brk.value = Math.max(0, (a - 1.6) / 1.1) * 1.15;
        b.vis.value = 1 - Math.max(0, (a - 2.4) / 0.3);
        if (a < 1.6) b.at.lerp(follow, 1 - Math.exp(-6 * dt));
        else (b.at.x -= back * 0.35 * dt), (b.at.y -= 0.5 * (a - 1.6) * dt);
        b.m.position.set(b.at.x, b.at.y, b.at.z - 0.15);
        const sz = b.size * (0.92 + 0.08 * g);
        b.m.scale.set(sz, sz, 1);
        b.m.rotation.z = b.rot;
        if (a > b.life) b.m.visible = false;
      }
      if (ring.visible) {
        ringAge += dt;
        const k = ringAge;
        ring.position.lerp(_v.copy(follow).setZ(follow.z + 0.05), 1 - Math.exp(-8 * dt));
        const s = ring.userData.size * (0.85 + 0.3 * Math.min(1, k / 0.5));
        ring.scale.set(s, s, 1);
        ringVis.value = Math.min(1, k / 0.12) * (1 - Math.max(0, (k - 0.9) / 0.6));
        ringTint.value.copy(tint);
        if (k > 1.5) ring.visible = false;
      }
      for (const s of sprays) {
        if (!s.m.visible) continue;
        s.age += dt;
        s.rv.value = Math.min(1.1, s.age / 0.22);
        s.dry.value = Math.max(0, (s.age - 0.35) / 0.9);
        s.m.position.x -= back * 0.15 * dt;
        s.m.position.y -= 0.4 * dt;
        if (s.age > 1.25) s.m.visible = false;
      }
    },
    dispose() {
      for (const m of meshes) scene.remove(m);
      for (const m of mats) m.dispose();
      geo.dispose();
    },
  };
}
