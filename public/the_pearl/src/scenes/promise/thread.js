/*
 * The promise's gold (step 3): a thread of gold ink from the light between the forms down to his chest, and the few
 * short strokes it writes there.
 *
 * The thread is one stroke of a brush drawn slowly: a ribbon turned to the eye, its ink a long stroke cut from the
 * paint kit (K09-2: thick where the brush first touched, running thin, dry streaks in it), widest at the light and
 * finest at him, with two dry breaks and a drop that gathers on it and falls. Its width is kept in the painting's
 * pixels (wide far off, fine near), so it reads as one stroke laid on the picture, and it wavers slowly. Laid with
 * E.ink.stand: it goes into him where his body is nearer the eye, and takes the air with distance.
 *
 * The writing: five short strokes (K09-1), laid on his chest, facing the way he faces, each written from its top down as
 * a brush writes; laid over everything (E.ink.over), so the gold shows on him from whichever side he is seen.
 *
 * Round 3 (briefs/promise-round3.md): the thread is two real strokes joined (paint/gold-thread.png: G1-4's broad wet
 * "spoon" head thinning to a run, then G1-3's stream with its two dry breaks, drips and end drop), laid in one strip of
 * one width so the stroke's own width varies (about 10x); old gold (a share of the paint's saturation, the place's
 * tone only in part). The writing: four short thick G1b foot strokes on his back, no bloom halo.
 * Round 2 (briefs/promise-round2.md, briefs/living-ink.md): the stroke is real gold ink (paint/gold-thread.png, cut by
 * promise/cut.py from G1-3: a thin gold stroke with a dab at its head), in its own matte colour tinted by the place,
 * laid wider where it leaves the light, its two dry breaks the streaks of a real dry stroke (paint/dry.png), a few
 * leaf flakes of gold thrown off it (paint/gold-flakes.png, G1-4); no hook at its top: first the light gathers into a
 * point (a kit bloom, paint/glow.png), then the stroke leaves it. The writing goes on the side of him that faces the eye (his back, as he
 * stands looking at the forms), each stroke facing the eye, large enough to read at his size, a soft gold glow behind
 * (the kit bloom) that stays after release(). Gold: the kit's black strokes tinted, the least saturated gold that reads.
 */
import * as THREE from 'three/webgpu';
import { texture, uv, vec2, vec3, float, uniform, smoothstep, step, abs, max, mix, dot, mx_noise_float } from 'three/tsl';
import { paint, shotOf, clamp, lerp } from '../kit.js';
import { layInk } from './light.js';

const DIR = 'src/scenes/standin/';
const OWN = 'src/scenes/promise/paint/';
const cache = new Map();
const tex = (f) => {
  const url = f.startsWith('paint/') ? OWN + f.slice(6) : DIR + f;
  if (!cache.has(url)) cache.set(url, paint(url));
  return cache.get(url);
};
export const preload = () => Promise.all(['paint/gold-thread.png', 'paint/dry.png', 'paint/glow.png', 'paint/gold-write.png', 'paint/gold-flakes.png', 'promise-drop.png'].map(tex));

// (the real paint is matte pale gold, about #d8b07a: these only for what is not cut from it, the glows and the drop)
const GOLD = new THREE.Color(0xc29d68);
const PALE = new THREE.Color(0xe8d3a8);
// (on the pale cloud the paint is laid a little deeper, so it reads as gold there and not as paper: the same hue)
const ONCLOUD = 0.8;
const ONBACK = 0.62;
// round 3: on the bright cloud and on his pale back the matte paint read pale ("only a pale glow"): laid deeper
// The colour itself (probed 12-10, promise-probe.mjs): the paint's own RGB came out orange on screen, and the ink
// layers lift it (the over layer shows 0.5 grey as near white). So the gold is one old gold, the robe's, at the
// numbers that read as gold where it lies, and the paint gives only its values (its light and dark, its texture).
const GOLD_T = [0.22, 0.14, 0.048]; // (the thread, laid on the bright cloud: an old gold a little deeper than the light)
const GOLD_W = [0.3, 0.2, 0.075]; // (the marks, laid on his pale tunic and his dark sash)
const valueOf = (rgb) => smoothstep(0.15, 0.75, dot(rgb, LUMW)).mul(0.45).add(0.75); // (0.75 .. 1.2)
// round 3: the strip's width in the painting's pixels (one width all along: the stroke's own width does the rest, 0.46 of
// it at the spoon's head, 0.03 to 0.08 in its run); where its two dry breaks are (cut.py prints them)
const STRIP = 74;
const BREAKS = [0.712, 0.912];
// old gold, as the robe's: the paint's colour kept at this share of its saturation, the place's tone by a share
const OLDSAT = 0.8;
const TONEK = 0.35;
const LUMW = vec3(0.2126, 0.7152, 0.0722);

/** How many metres one of the painting's pixels is at distance d from the eye. */
function pxAt(shot, E) {
  const focal = shot ? shot.size[0] / 2 / Math.tan((shot.fovH * Math.PI) / 360) : 900;
  return (d) => Math.max(0.05, d) / focal;
}

export async function makeThread(E, { scene, from }) {
  const [threadT, dropT, dryT, glowT, flakeT] = await Promise.all([tex('paint/gold-thread.png'), tex('promise-drop.png'), tex('paint/dry.png'), tex('paint/glow.png'), tex('paint/gold-flakes.png')]);
  const shot = shotOf(E);
  const eye = shot ? shot.cam.position.clone() : E.camera.getWorldPosition(new THREE.Vector3());
  const fwd = shot ? shot.fwd.clone() : new THREE.Vector3(0, 0, -1).applyQuaternion(E.camera.quaternion);
  const mPerPx = pxAt(shot, E);
  const N = 80;
  const pos = new Float32Array((N + 1) * 2 * 3);
  const uvs = new Float32Array((N + 1) * 2 * 2);
  const idx = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    uvs.set([0, s, 1, s], i * 4);
    if (i < N) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  const U = { draw: uniform(0), thin: uniform(0), a: uniform(1), gather: uniform(0), tone: uniform(new THREE.Color(1, 1, 1)) };
  const s = uv().y; // 0 at the light, 1 at him
  const u = uv().x;
  // (the stroke's own ink: its broad head at the light, its fine tail at him)
  const paintS = threadT ? texture(threadT, vec2(u, float(1).sub(s.mul(0.97).add(0.01)))) : null;
  const ink = paintS ? smoothstep(0.03, 0.6, paintS.a) : float(1);
  const rag = mx_noise_float(vec3(u.mul(3), s.mul(40), 0.3)).mul(0.018); // (the drawing front's raggedness only)
  const front = U.draw.mul(1.06);
  const drawn = smoothstep(front, front.sub(0.025), s.add(rag));
  const thinFront = U.thin.mul(1.15);
  const kept = smoothstep(thinFront.sub(0.12), thinFront, s.sub(rag));
  // (round 3: its two dry breaks and its drips are the strokes' own, G1-3's stream: nothing made here)
  const dry = float(1);
  const fromLight = smoothstep(0.0, 0.015, s); // (it comes out of the gathered light: no cut end up there)
  const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide });
  // (paler where it leaves the light and at the wet front of the brush)
  const wet = smoothstep(front.sub(0.05), front, s).mul(smoothstep(front.add(0.01), front, s));
  // (the paint's own colour, deeper below its head; its wet front paler)
  const own = paintS ? paintS.rgb : vec3(GOLD.r, GOLD.g, GOLD.b);
  // (old gold, the robe's: the paint's own colour at a share of its saturation, deeper below its head, and the place's
  // tone only by a share: on the peach cloud the full tone made it orange)
  const g = vec3(...GOLD_T).mul(paintS ? valueOf(own) : float(1));
  const toneK = mix(vec3(1, 1, 1), U.tone, 0.2);
  mat.colorNode = mix(g, vec3(...GOLD_T).mul(1.6), wet.mul(0.5)).mul(toneK);
  mat.opacityNode = ink.mul(drawn).mul(kept).mul(dry).mul(fromLight).mul(U.a).clamp(0, 1);
  mat.fog = false;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = 'promise-thread';
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  layInk(E, mesh, 'stand', scene);

  // the light gathering into a point, where the stroke will leave it (a kit bloom, grown from nothing)
  let gatherM = null;
  if (glowT) {
    gatherM = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowT, color: PALE.clone(), transparent: true, opacity: 0, depthWrite: false, fog: false }));
    gatherM.name = 'promise-gather';
    gatherM.frustumCulled = false;
    gatherM.renderOrder = 3;
    layInk(E, gatherM, 'stand', scene);
  }
  // flecks: a few small blots of the kit thrown off the stroke where it runs dry (fixed along it, drawn with it)
  const flecks = [];
  const FLECKS = [[BREAKS[0] - 0.005, -1.8, 0.7, 0], [BREAKS[0] + 0.02, 1.6, 0.55, 5], [BREAKS[1] - 0.01, 1.9, 0.55, 1]]; // (three, at the breaks)
  if (flakeT)
    for (const [fs, side, sz, cell] of FLECKS) {
      const t = flakeT.clone();
      t.repeat.set(0.25, 0.5);
      t.offset.set((cell % 4) * 0.25, cell < 4 ? 0.5 : 0);
      t.needsUpdate = true;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(...GOLD_T.map((v) => v / 0.5)), transparent: true, opacity: 0, depthWrite: false, fog: false }));
      m.name = 'promise-fleck';
      m.frustumCulled = false;
      m.renderOrder = 4;
      layInk(E, m, 'stand', scene);
      flecks.push({ m, s: fs, side, sz, t });
    }
  // the drop: a blot of gold that gathers on the thread and falls
  const drops = [];
  const dropGeo = new THREE.PlaneGeometry(1, 1.9);
  const camQ = shot ? shot.cam.quaternion : E.camera.quaternion;

  const S = new THREE.Vector3().copy(from);
  const P = [];
  for (let i = 0; i <= N; i++) P.push(new THREE.Vector3());
  const tan = new THREE.Vector3();
  const toEye = new THREE.Vector3();
  const side = new THREE.Vector3();
  const c1 = new THREE.Vector3();
  const c2 = new THREE.Vector3();
  let t = 0;
  const T = {
    mesh,
    U,
    end: new THREE.Vector3(),
    widthK: 1,
    /** Builds it from the light to `end` (world) for this frame. */
    set(end, dt) {
      t += dt;
      T.end.copy(end);
      // a slow S of a stroke: straight down out of the light (no hook above it), a little to one side, then to him
      const d = end.clone().sub(S);
      // (round 3: it leaves the light straight down, as ink falls: far off, a step toward the eye or to the side shows
      // as a long slant in the picture, and its broad head lay across the gap as "a stray diagonal line")
      c1.copy(S).add(new THREE.Vector3(0, -Math.max(2, Math.abs(d.y) * 0.55), 0));
      c2.copy(S).addScaledVector(d, 0.7).add(new THREE.Vector3(-d.length() * 0.02, 0, 0));
      const front = U.draw.value * 1.06;
      for (let i = 0; i <= N; i++) {
        const k = i / N;
        const a = (1 - k) ** 3, b = 3 * (1 - k) ** 2 * k, c = 3 * (1 - k) * k * k, e = k ** 3;
        P[i].set(0, 0, 0).addScaledVector(S, a).addScaledVector(c1, b).addScaledVector(c2, c).addScaledVector(end, e);
      }
      for (let i = 0; i <= N; i++) {
        const k = i / N;
        const p = P[i];
        tan.copy(P[Math.min(N, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize();
        toEye.copy(eye).sub(p).normalize();
        side.crossVectors(tan, toEye).normalize();
        const depth = p.clone().sub(eye).dot(fwd);
        const px = mPerPx(depth);
        // it wavers, slowly, more in its middle (in the painting's pixels)
        const wav = Math.sin(Math.PI * k) * (Math.sin(5.5 * k + t * 0.8) * 3.2 + Math.sin(13 * k - t * 1.3) * 1.2);
        // broad and wet where it leaves the light, thinning fast, then a fine run to him (painting pixels); a bead of
        // ink at the wet front while it is drawn
        // (the paint fills about a third of its strip: the strip is laid wide, the stroke in it as it was painted)
        // (round 3: one width, the stroke's own pressure inside it; a little more at the wet front while drawn)
        let w = STRIP;
        if (front < 1.04) w *= 1 + 0.25 * Math.exp(-(((k - front) / 0.018) ** 2));
        w *= T.widthK;
        const q = p.clone().addScaledVector(side, wav * px);
        pos.set([q.x - side.x * w * px * 0.5, q.y - side.y * w * px * 0.5, q.z - side.z * w * px * 0.5], i * 6);
        pos.set([q.x + side.x * w * px * 0.5, q.y + side.y * w * px * 0.5, q.z + side.z * w * px * 0.5], i * 6 + 3);
        if (i === N) T.end.copy(q);
      }
      geo.attributes.position.needsUpdate = true;
      // the gathered light at the stroke's head
      if (gatherM) {
        const depth = S.clone().sub(eye).dot(fwd);
        const g = U.gather.value;
        gatherM.position.copy(S);
        gatherM.quaternion.copy(camQ);
        gatherM.scale.setScalar(mPerPx(depth) * (30 + 60 * g) * T.widthK);
        gatherM.material.opacity = 0.85 * Math.min(1, g * 1.5) * (1 - U.thin.value) * U.a.value;
      }
      // the flecks: where the stroke has been drawn
      for (const f of flecks) {
        const i = Math.round(f.s * N);
        const p = P[i];
        tan.copy(P[Math.min(N, i + 1)]).sub(P[Math.max(0, i - 1)]).normalize();
        toEye.copy(eye).sub(p).normalize();
        side.crossVectors(tan, toEye).normalize();
        const px = mPerPx(p.clone().sub(eye).dot(fwd));
        const w = STRIP * 0.08;
        f.m.position.copy(p).addScaledVector(side, f.side * w * px * 0.9);
        f.m.quaternion.copy(camQ);
        f.m.scale.setScalar(px * 9 * f.sz);
        const shown = U.draw.value * 1.06 > f.s + 0.02 ? 1 : 0;
        const kept = U.thin.value * 1.15 < f.s ? 1 : 0;
        f.m.material.opacity = 0.85 * shown * kept * U.a.value;
      }
      // the drops fall
      for (let i = drops.length - 1; i >= 0; i--) {
        const dr = drops[i];
        dr.age += dt;
        const hang = 0.9; // (it gathers, hangs, then falls)
        const k = dr.age < hang ? 0 : (dr.age - hang) / dr.fall;
        const at = P[Math.round(dr.s * N)];
        if (dr.age < hang) dr.at.copy(at);
        dr.m.position.copy(dr.at).addScaledVector(new THREE.Vector3(0, -1, 0), 2.2 * k * k);
        const grow = clamp(dr.age / hang);
        dr.m.scale.setScalar(dr.size * (0.4 + 0.6 * grow));
        dr.m.material.opacity = 0.9 * grow * (1 - smooth01(0.55, 1, k)) * U.a.value;
        if (k >= 1) {
          dr.m.removeFromParent();
          dr.m.material.dispose();
          drops.splice(i, 1);
        }
      }
    },
    /** Hides it (true) or shows it again: for the test, to see what the thread itself adds to the picture. */
    hide(h) {
      mesh.visible = !h;
      if (gatherM) gatherM.visible = !h;
      for (const f of flecks) f.m.visible = !h;
      for (const d of drops) d.m.visible = !h;
    },
    /** A drop gathers at the share s of the way down, hangs and falls. */
    drop(s = 0.5) {
      if (!dropT) return;
      const m = new THREE.Mesh(dropGeo, new THREE.MeshBasicMaterial({ map: dropT, color: GOLD.clone().lerp(PALE, 0.2), transparent: true, depthWrite: false, opacity: 0, fog: false }));
      m.name = 'promise-drop';
      m.quaternion.copy(camQ);
      m.frustumCulled = false;
      const at = P[Math.round(s * N)];
      const depth = at.clone().sub(eye).dot(fwd);
      layInk(E, m, 'stand', scene);
      drops.push({ m, s, age: 0, fall: 1.4, at: at.clone(), size: mPerPx(depth) * 16 });
    },
    dispose() {
      mesh.removeFromParent();
      geo.dispose();
      mat.dispose();
      if (gatherM) gatherM.removeFromParent(), gatherM.geometry.dispose(), gatherM.material.dispose();
      for (const f of flecks) f.m.removeFromParent(), f.m.geometry.dispose(), f.m.material.dispose(), f.t.dispose();
      for (const d of drops) d.m.removeFromParent(), d.m.material.dispose();
      drops.length = 0;
      dropGeo.dispose();
    },
  };
  return T;
}
const smooth01 = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/* ───────── the writing on his back ───────── */
// Round 3: four short thick strokes of real gold (paint/gold-write.png: the foot strokes of the G1b sheets, cut.py),
// each laid at its own aspect, at least 0.13 m thick so that at 1280 x 720 each is 7 px or more across: read as marks
// without any glow. No bloom halo behind them (it read as "only a pale glow on his shirt"); heart_gold is the faint glow.
// each: its cell, where (m, across and up from the writing's middle, as the eye sees it), its length (m, across), its
// aspect (w/h, the stroke's own), its turn (radians), in the order written (each from its left end, as a brush moves)
// round 4 (the coordinator, 12-14: the old four read as one yellow band across his head and shoulders, "a blindfold"):
// smaller marks written one under another down his back, from under his shoulders to his waist, never at his head
const STROKES = [
  { cell: 0, x: 0.0, y: -0.02, len: 0.19, asp: 2.699, turn: -0.06 },
  { cell: 1, x: 0.02, y: -0.13, len: 0.14, asp: 1.728, turn: 0.1 },
  { cell: 2, x: -0.02, y: -0.24, len: 0.12, asp: 1.429, turn: -0.14 },
  { cell: 3, x: 0.0, y: -0.35, len: 0.07, asp: 0.639, turn: 0.08 },
];
const CELLS = 4;

export async function makeWriting(E, { scene }) {
  const writeT = await tex('paint/gold-write.png');
  const shot = shotOf(E);
  const eye = shot ? shot.cam.position.clone() : E.camera.getWorldPosition(new THREE.Vector3());
  const camQ = shot ? shot.cam.quaternion.clone() : E.camera.quaternion.clone();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camQ);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(camQ);
  const tone = uniform(new THREE.Color(1, 1, 1)); // (the place's tone, for paint laid on the picture)
  const parts = STROKES.map((st) => {
    const k = uniform(0); // how far written, 0..1
    const a = uniform(1);
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide });
    const ux = uv().x; // 0 at its left end
    const paintW = writeT ? texture(writeT, vec2(ux.div(CELLS).add(st.cell / CELLS), uv().y)) : null;
    const ink = paintW ? paintW.a : float(1);
    // written from its left end, the brush's front a little ragged; its wet front paler
    const front = k.mul(1.08);
    const rag = mx_noise_float(vec3(ux.mul(6), uv().y.mul(5), st.cell)).mul(0.04);
    const shown = smoothstep(front, front.sub(0.05), ux.add(rag));
    const wet = smoothstep(front.sub(0.14), front, ux).mul(float(1).sub(step(0.999, k)));
    // (old gold laid deep enough to read on his pale tunic: the paint's own colour, a share of its saturation)
    const own = paintW ? paintW.rgb : vec3(GOLD.r, GOLD.g, GOLD.b);
    const old = vec3(...GOLD_W).mul(paintW ? valueOf(own) : float(1));
    // (the place's tone not laid on it: on his back in the peach hall it turned the gold orange)
    mat.colorNode = mix(old, vec3(...GOLD_W).mul(1.5), wet.mul(0.4));
    mat.opacityNode = smoothstep(0.08, 0.45, ink).mul(shown).mul(a).clamp(0, 1);
    mat.fog = false;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(st.len, st.len / st.asp), mat);
    m.name = 'promise-writing';
    m.frustumCulled = false;
    m.renderOrder = 6;
    m.visible = false;
    layInk(E, m, 'over', scene);
    return { st, m, k, a, mat };
  });
  const at = new THREE.Vector3();
  const W = {
    parts,
    glow: null,
    at,
    /** On the side of him that faces the eye, at his chest's height (chest: world, the bone in his breast). */
    set(chest, facing, out = 0.17) {
      // (toward the eye from the bone: his back as he stands looking at the forms, his breast if he turns round)
      const t = E.toneAt?.(chest);
      if (t) tone.value.copy(t);
      const toEye = eye.clone().sub(chest);
      toEye.y = 0;
      toEye.normalize();
      at.copy(chest).addScaledVector(toEye, out).addScaledVector(up, -0.06);
      for (const p of parts) {
        p.m.position.copy(at).addScaledVector(right, p.st.x).addScaledVector(up, p.st.y);
        p.m.quaternion.copy(camQ).multiply(new THREE.Quaternion().setFromAxisAngle(zAxis, p.st.turn));
      }
    },
    /** Stroke i written to k (0..1). */
    write(i, k) {
      const p = parts[i];
      if (!p) return;
      p.k.value = k;
      p.m.visible = k > 0;
    },
    /** All of it at strength a (1 written fresh, about 0.4 the faint gold it stays). */
    fade(a) {
      for (const p of parts) p.a.value = Math.min(1, a * 1.15);
    },
    get written() {
      return parts.filter((p) => p.k.value >= 1).length;
    },
    /** Hides it (true) or shows it again: for the test, to see what the writing itself adds to the picture. */
    hide(h) {
      for (const p of parts) p.m.visible = !h && p.k.value > 0;
    },
    dispose() {
      for (const p of parts) {
        p.m.removeFromParent();
        p.m.geometry.dispose();
        p.mat.dispose();
      }
    },
  };
  return W;
}
