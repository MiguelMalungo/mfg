/*
 * The spiral's own things, cut from its target (refs/moments/M3-pearl-taken-1.jpeg; coils/target.py cuts them into
 * coils/paint/): the moment is built so that its key frame is that picture (briefs/target-method.md, coils-target.md).
 *
 *   const TT = await loadTarget()        the textures and target.json (once)
 *   hollowCard(shot, TT, T, dist)        the pale hollow at the spiral's heart, the target's own pixels (its boy taken
 *                                        out), laid on the painting where the target has it; userData.u.k (0..1)
 *                                        opens it from its own pixels, the palest first and the darkest last
 *   lightCard(TT)                        the small white light in his hands, the target's own; userData.u.op;
 *                                        userData.px: its card's size in painting px at the target's size
 * Both are the target's paint only moved (faded in by their own values); nothing is drawn.
 */
import * as THREE from 'three/webgpu';
import { texture, uniform, uv, vec2, vec3, float, smoothstep, dot } from 'three/tsl';
import { paint } from '../kit.js';

const DIR = 'src/scenes/coils/paint/';
let loaded = null;
export function loadTarget() {
  if (loaded) return loaded;
  loaded = (async () => {
    const [hollow, light, info] = await Promise.all([
      paint(DIR + 'target-hollow.png'),
      paint(DIR + 'target-light.png'),
      fetch(DIR + 'target.json').then((r) => r.json()),
    ]);
    return { hollow, light, info };
  })();
  return loaded;
}

/** The hollow: { k } opens it (0 none .. 1 the target's), its palest pixels first, its darkest last. */
export function hollowCard(shot, TT, T, dist) {
  const [W, H] = TT.info.size;
  const [x0, y0, x1, y1] = TT.info.hollow;
  const u = { k: uniform(0) };
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false });
  const p = uv();
  const c = texture(TT.hollow, p);
  const lum = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
  // (how dark each pixel is, against the hollow's palest; a little of the paper's own blots in it, so the front is
  // ragged as a wash, not a contour line)
  const n = T?.blots ? texture(T.blots, p.mul(vec2(2.3, 1.1)).add(vec2(0.17, 0.41))).r.sub(0.5).mul(0.16) : float(0);
  const dark = float(1).sub(lum.div(0.62)).clamp(0, 1).add(n);
  const front = u.k.mul(1.35).sub(0.2);
  const shown = smoothstep(dark.sub(0.02), dark.add(0.14), front);
  m.colorNode = c.rgb;
  m.opacityNode = c.a.mul(shown).clamp(0, 1);
  const card = shot.card(x0 / W, y0 / H, x1 / W, y1 / H, dist, m);
  card.name = 'coils-hollow';
  card.renderOrder = -7;
  card.frustumCulled = false;
  card.userData.u = u;
  return card;
}

/** The light in his hands: a card facing the eye, its own pixels; { op }. Its painting size: userData.px. */
export function lightCard(TT) {
  const b = TT.info.light.box;
  const u = { op: uniform(0) };
  const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false });
  const c = texture(TT.light, uv());
  m.colorNode = c.rgb;
  m.opacityNode = c.a.mul(u.op).clamp(0, 1);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), m);
  mesh.name = 'coils-light';
  mesh.renderOrder = 6;
  mesh.frustumCulled = false;
  mesh.userData.u = u;
  mesh.userData.px = b[2] - b[0];
  return mesh;
}
