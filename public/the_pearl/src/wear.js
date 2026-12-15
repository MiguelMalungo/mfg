/*
 * What the prince wears and carries (the character session's files in assets/hero/, listed in hero.json): the load
 * on his back, Egypt's dress, and later the robe, the letter, the pearl.
 *
 *   await wear(E, 'dress', true)    puts it on: its armature (a copy of his) rides under his root and its bones take
 *                                   his bones' pose by name each frame; bones of its own (the sash's ends) keep their
 *                                   rest under their parent. The body's materials it `hides` are hidden while it is on.
 *   await wear(E, 'dress', false)   takes it off again
 *   wearing(E, 'dress')             true while it is on
 *   wearUpdate(E)                   once a frame, after he has moved (story.js calls it)
 *
 * A thing that is not there (no file, or not in hero.json) does nothing and returns false, so the stand-ins stay.
 */
let infoP = null;
const files = new Map(); // name -> Promise of the loaded scene (each loaded once; a fresh clone each time it is put on)

function readInfo() {
  infoP ??= fetch('assets/hero/hero.json', { cache: 'no-cache' })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  return infoP;
}

const san = (s) => String(s).replace(/[\s[\].:/]/g, ''); // (three's GLTFLoader drops these from node names)

export async function wear(E, name, on = true) {
  const hero = E.hero;
  hero.worn ??= {};
  if (!on) {
    const w = hero.worn[name];
    if (!w) return false;
    w.group.removeFromParent();
    delete hero.worn[name];
    showHidden(hero);
    return true;
  }
  if (hero.worn[name]) return true;
  const info = await readInfo();
  const t = info?.things?.find((x) => x.name === name);
  if (!t) return false;
  if (!files.has(t.file)) files.set(t.file, E.loadGLB(`assets/hero/${t.file}`).catch(() => null));
  const gltf = await files.get(t.file);
  if (!gltf) return false;
  const { clone } = await import('three/addons/utils/SkeletonUtils.js');
  const group = clone(gltf.scene);
  group.name = `wear-${name}`;
  // his bones by name, and the pairs this thing's bones copy each frame
  const his = new Map();
  hero.model.traverse((o) => o.isBone && his.set(san(o.name), o));
  const pairs = [];
  group.traverse((o) => {
    if (o.isBone && his.has(san(o.name))) pairs.push([o, his.get(san(o.name))]);
    if (o.isMesh) {
      o.frustumCulled = false; // (skinned: its bounds are the rest pose's)
      o.castShadow = hero.model.children.some((c) => c.castShadow);
    }
  });
  // its root stands where his model stands, inside his root (so his facing, lean and growth carry it)
  hero.model.parent.add(group);
  const w = { name, group, pairs, hides: t.hides || [] };
  hero.worn[name] = w;
  showHidden(hero);
  follow(hero, w);
  // (robe.glb draws dark put on fresh; special scenes' gildRobe lights it gold: the mirror's round 3)
  if (name === 'robe') await import('./scenes/robe.js').then((m) => m.gildRobe?.(E)).catch(() => {});
  return true;
}

export const wearing = (E, name) => !!E.hero?.worn?.[name];

function follow(hero, w) {
  const m = hero.model;
  w.group.position.copy(m.position);
  w.group.quaternion.copy(m.quaternion);
  w.group.scale.copy(m.scale);
  for (const [mine, hisB] of w.pairs) {
    mine.position.copy(hisB.position);
    mine.quaternion.copy(hisB.quaternion);
    mine.scale.copy(hisB.scale);
  }
}

/** The body's materials hidden by what he has on (and shown again when nothing on hides them). */
function showHidden(hero) {
  const hide = new Set(Object.values(hero.worn || {}).flatMap((w) => w.hides));
  hero.model.traverse((o) => {
    if (!o.isMesh) return;
    for (const mat of [].concat(o.material)) if (mat?.name) mat.visible = !hide.has(mat.name);
  });
}

export function wearUpdate(E) {
  const hero = E.hero;
  if (!hero?.worn) return;
  for (const w of Object.values(hero.worn)) {
    follow(hero, w);
    w.group.visible = hero.model.visible;
  }
}
