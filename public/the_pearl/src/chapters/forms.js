/*
 * The great forms of light (chapter 1's end of the hall, chapter 7's received) and the story's own painted things:
 * real brush strokes of the paint kit, cut by tools/strokes.py into assets/story/, laid as ink (E.ink.stand).
 */
import * as THREE from 'three/webgpu';

/* painted things of the story's own, cut from real brush strokes of the paint kit (tools/strokes.py) */
const STORY = new URL('../../assets/story/', import.meta.url).href;
export const texOf = (() => {
  const seen = new Map();
  return (name) => {
    if (!seen.has(name)) {
      const t = new THREE.TextureLoader().load(STORY + name);
      t.colorSpace = THREE.SRGBColorSpace;
      seen.set(name, t);
    }
    return seen.get(name);
  };
})();
export const inkMat = (name, o = {}) => new THREE.MeshBasicMaterial({ map: texOf(name), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false, name: 'ink_' + name.replace('.png', ''), ...o });
export const lay = (S, obj) => (S.E.ink?.stand ? S.E.ink.stand(obj) : S.ch.scene.add(obj));

/** The great forms of light in the cloud: tall soft shapes, faces never shown (SCRIPT.md, "Who is in it"): each a
 * wide dry stroke of the brush, as light, its foot lost in the cloud. */
export function greatForms(S, at, own = {}) {
  const forms = [
    { x: -3.2, h: 11, name: 'father' },
    { x: 3.2, h: 10.4, name: 'mother' },
    { x: 7.6, h: 8.6, name: 'brother' },
  ].map((f) => {
    // (a scene that marks each form, form_father ..., gives its centre; they stand from the cloud's floor up)
    const mk = own[f.name];
    // (standing in the opening, their heads under the beam across its top: 17 m at the hallend's 45 m; the brother less)
    const h = mk ? Math.min(Math.max(8, 2 * mk.y), f.name === 'brother' ? 14.5 : 17) : f.h;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(h / 3, h), inkMat(`form_${f.name}.png`, { opacity: 0 }));
    if (mk) m.position.set(mk.x, h / 2, mk.z);
    else m.position.set(at.x + f.x, f.h / 2 - 1.5, at.z);
    m.name = 'form_' + f.name;
    lay(S, m);
    return m;
  });
  let t = 0;
  S.every((dt) => {
    // (they breathe a little in the cloud: never still, never moving)
    t += dt;
    forms.forEach((m, i) => (m.scale.y = 1 + 0.012 * Math.sin(t * 0.5 + i * 2.1)));
  });
  return {
    forms,
    fade(k, top = 0.42) {
      for (const m of forms) m.material.opacity = top * k;
    },
  };
}

