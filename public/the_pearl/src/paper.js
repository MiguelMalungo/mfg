/*
 * Paper figures (PLAN.md section 11, "Who is painted and who is 3D"): every figure but the prince and the sleepers is
 * the painted figure cut from its gallery sheet, an upright card on its mark, moved like a shadow puppet: a slow sway
 * standing, a mirror to turn, a small bob along marks, whole-picture poses, parts hinged at a pivot.
 * The cast session's cast.json entry (kind 'paper'):
 *   { who, kind: 'paper', height, painted_tall?, looks: { a: { poses: { stand: { file, feet: [px, py], top, faces } } } },
 *     parts: { lantern: { file, pivot: [px, py], on: { pose, at: [px, py] }, swing } } }
 * A card is scaled so the stand pose's feet-to-top is `height` metres; every pose of a look shares that scale.
 * Before an entry is listed, `<who>_<look>_<pose>.png` files are read by name, feet and top found from the alpha.
 */
import * as THREE from 'three/webgpu';
import { texture, uniform, vec4 } from 'three/tsl';
let maxAniso = 8; // (set from the renderer at the first card: the most the device gives)

const WHITE = new THREE.Color(1, 1, 1);

const loader = new THREE.TextureLoader();
const texCache = new Map();
const textureOf = (file) => {
  if (!texCache.has(file))
    texCache.set(
      file,
      loader.loadAsync(`assets/cast/${file}`).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        return t;
      }),
    );
  return texCache.get(file);
};
// feet (bottom centre of the lowest inked rows) and top (first inked row), from the picture's alpha
function measure(img) {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const a = g.getImageData(0, 0, c.width, c.height).data;
  let top = 0, bottom = c.height - 1;
  const inked = (y) => {
    for (let x = 0; x < c.width; x++) if (a[(y * c.width + x) * 4 + 3] > 128) return true;
    return false;
  };
  while (top < c.height && !inked(top)) top++;
  while (bottom > top && !inked(bottom)) bottom--;
  let sx = 0, n = 0;
  for (let y = Math.max(top, bottom - Math.round(c.height * 0.03)); y <= bottom; y++)
    for (let x = 0; x < c.width; x++) if (a[(y * c.width + x) * 4 + 3] > 128) (sx += x), n++;
  return { feet: [n ? sx / n : c.width / 2, bottom], top };
}

/** The paper entry for `who`: cast.json's, else one read from the file names in assets/cast/ (null: none). */
export function paperEntry(who, info, have) {
  if (info?.kind === 'paper') return info;
  const mine = have.filter((f) => f.startsWith(who + '_') && f.endsWith('.png'));
  const looks = {};
  for (const f of mine) {
    const bits = f.slice(who.length + 1, -4).split('_');
    if (bits.length !== 2) continue; // (a part's file: it needs its pivot and place from the entry)
    (looks[bits[0]] ??= { poses: {} }).poses[bits[1]] = { file: f };
  }
  if (!Object.keys(looks).length) return null;
  return { who, kind: 'paper', height: info?.height, painted_tall: info?.painted_tall, looks, parts: {}, guessed: true };
}

/** One card per pose (a plane whose origin is the figure's feet), sized at `mpp` metres per pixel. */
async function card(pose, mppFor) {
  const tex = await textureOf(pose.file);
  const img = tex.image;
  if (!pose.feet && pose.pivot) pose.feet = pose.pivot; // (the bird hangs from its pivot)
  if (!pose.feet || pose.top == null) Object.assign(pose, { ...measure(img), ...pose });
  const W = img.width, H = img.height;
  const mpp = mppFor(pose, H);
  // (a small negative mip bias: a far, small figure keeps its edges instead of reading smeared; the cast's judges, r18)
  const mat = new THREE.MeshBasicNodeMaterial({ map: tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, depthWrite: true, name: 'figure_paper' });
  mat.colorNode = texture(tex).bias(-0.5).mul(vec4(uniform(mat.color), 1));
  if (pose.hall_tone?.mul) mat.color.setScalar(Math.min(1, 0.55 + pose.hall_tone.mul)); // (until the looks session's tone)
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W * mpp, H * mpp), mat);
  m.position.set((W / 2 - pose.feet[0]) * mpp, (pose.feet[1] - H / 2) * mpp, 0);
  m.castShadow = false;
  m.frustumCulled = false;
  const g = new THREE.Group();
  g.add(m);
  g.visible = false;
  return { group: g, mesh: m, mpp, pose };
}

/**
 * Makes a paper figure. Returns the same shape cast.js's figures have (root, pos, walkTo by the caller's p, ...):
 * { root, tall, poses, setPose(name), update(dt, { moving, speed, facing, t }), answer(), mirror }.
 */
export async function makePaper(E, entry, o, tallWanted) {
  if (E.renderer?.getMaxAnisotropy) {
    try {
      maxAniso = Math.max(4, E.renderer.getMaxAnisotropy() || 4);
    } catch {}
  }
  const lookName = o.variant && entry.looks[o.variant] ? o.variant : Object.keys(entry.looks)[0];
  const look = entry.looks[lookName];
  const stand = look.poses.stand || look.poses[o.pose] || Object.values(look.poses)[0];
  // metres per pixel: the stand's feet-to-top is the figure's height (the bird: its span)
  let mppStand = null;
  const mppFor = (pose, H) => {
    if (entry.height_is === 'wingspan' && pose.span_px) return tallWanted / pose.span_px;
    // (a look with no standing card, the seated king: its own px_per_m, scaled as his standing height is; feet-to-top
    // = height drew him 16% large; the cast, 12-10)
    if (mppStand == null && !look.poses.stand && stand.px_per_m > 0) mppStand = tallWanted / (entry.height || tallWanted) / stand.px_per_m;
    if (mppStand == null) {
      const s = stand.feet && stand.top != null ? stand.feet[1] - stand.top : null;
      mppStand = s ? tallWanted / s : tallWanted / (pose.feet[1] - pose.top || H);
    }
    return mppStand;
  };
  // the stand first (its scale serves the rest)
  const poses = {};
  const order = [Object.keys(look.poses).find((k) => look.poses[k] === stand), ...Object.keys(look.poses).filter((k) => look.poses[k] !== stand)];
  for (const k of order) {
    poses[k] = await card(look.poses[k], mppFor);
    if (k === order[0] && mppStand == null) mppStand = poses[k].mpp;
  }
  const root = new THREE.Group(); // on the mark
  const turn = new THREE.Group(); // faces the painter's eye
  const sway = new THREE.Group(); // rocks about the feet
  const flip = new THREE.Group(); // mirrors
  root.add(turn);
  turn.add(sway);
  sway.add(flip);
  for (const c of Object.values(poses)) flip.add(c.group);
  // the ground smudge of each pose (cast.json `shadow`: its own alpha, the same feet pixel): laid by the caller in
  // E.ink.under (on the painting, under every figure), following the card's turn and mirror
  const shadow = new THREE.Group();
  shadow.name = 'paper_shadow';
  const shadowTurn = new THREE.Group();
  shadow.add(shadowTurn);
  const shadows = {};
  let shadowFixed = false; // (cast.json shadow.fixed: the pool runs away from the place's light, whichever way the card is turned)
  for (const [k, c] of Object.entries(poses)) {
    const sh = look.poses[k]?.shadow;
    if (!sh?.file) continue;
    if (sh.fixed) shadowFixed = true;
    try {
      const sc = await card({ file: sh.file, feet: sh.feet ?? c.pose.feet, top: 0 }, () => c.mpp);
      sc.mesh.material.alphaTest = 0;
      sc.mesh.material.depthWrite = false;
      sc.mesh.material.name = 'figure_paper_shadow';
      shadowTurn.add(sc.group);
      shadows[k] = sc;
    } catch (e) {
      console.warn(`cast: shadow ${sh.file} would not load`, e);
    }
  }
  // the hinged parts (a lantern, an arm): on one pose, at a pixel of it
  const parts = [];
  for (const [name, pt] of Object.entries(entry.parts || {})) {
    const on = pt.on?.pose ?? 'stand';
    if (pt.on?.look && pt.on.look !== lookName) continue; // (a part that names its look hangs on that look only)
    if (!poses[on] || !pt.file) continue;
    try {
      const c = await card({ file: pt.file, feet: pt.pivot, top: 0 }, () => poses[on].mpp);
      // (a part's soft halo must tint the body behind it, never cut it: no depth, drawn after its body; the cast, r15)
      c.mesh.material.depthWrite = false;
      c.mesh.renderOrder = 2;
      const P = poses[on];
      const at = pt.on?.at ?? P.pose.feet;
      c.group.position.set((at[0] - P.pose.feet[0]) * P.mpp, (P.pose.feet[1] - at[1]) * P.mpp, 0.004);
      c.group.visible = true;
      P.group.add(c.group);
      parts.push({ name, group: c.group, swing: THREE.MathUtils.degToRad(pt.swing ?? 10), ph: Math.random() * 6 });
    } catch (e) {
      console.warn(`cast: part ${pt.file} would not load`, e);
    }
  }
  const P = {
    root,
    entry,
    look: lookName,
    poses,
    parts,
    pose: null,
    painted: stand.faces ?? 'front', // which way the stand pose looks, as painted
    side: 1, // 1: as painted, -1: mirrored
    flipK: 1,
    ph: Math.random() * Math.PI * 2,
    step: 0,
    lift: 0,
    tall: tallWanted,
    shadow: Object.keys(shadows).length ? shadow : null,
  };
  P.setPose = (name) => {
    if (!poses[name]) return false;
    for (const [k, c] of Object.entries(poses)) c.group.visible = k === name;
    for (const [k, c] of Object.entries(shadows)) c.group.visible = k === name;
    P.pose = name;
    P.painted = poses[name].pose.faces ?? P.painted;
    return true;
  };
  P.setPose(o.pose && poses[o.pose] ? o.pose : order[0]);
  /** Answers when spoken to: a small lift and lean toward him. */
  P.answer = () => void (P.lift = 1);
  /** Leans by deg (positive: its top toward the picture's left) over sec, and holds it; lean(0) stands it up again. */
  P.leanTo = 0;
  P.leanK = 0;
  P.leanRate = 3;
  P.lean = (deg = 0, sec = 0.8) => void ((P.leanTo = (deg * Math.PI) / 180), (P.leanRate = 3 / Math.max(0.1, sec)));
  const camR = new THREE.Vector3();
  const camP = new THREE.Vector3();
  const wp = new THREE.Vector3();
  const wq = new THREE.Quaternion();
  const we = new THREE.Euler();
  P.update = (dt, { moving, speed = 0, facing = 0, t = 0 }) => {
    const cam = E.camera;
    // the card rests flat to the picture, as the painter laid it (turned about its upright only, facing back along the
    // eye's own line, not toward the eye's point: turned toward the point, a card away from the frame's middle was seen
    // a quarter turned and squeezed, nurse A's "plank neck" and the hall's bird "a T, edge-on"; the lead after r09 q4).
    // Its root's own turn is taken out, so a card under a turned root rests flat too
    cam.getWorldDirection(camP);
    const rootYaw = we.setFromQuaternion(root.getWorldQuaternion(wq), 'YXZ').y;
    turn.rotation.y = Math.atan2(-camP.x, -camP.z) - rootYaw;
    void wp;
    // which way it looks on the picture: its facing against the eye's right; mirrored when that is not as painted
    camR.setFromMatrixColumn(cam.matrixWorld, 0);
    const across = Math.sin(facing) * camR.x + Math.cos(facing) * camR.z;
    if (P.painted !== 'front' && Math.abs(across) > 0.2) {
      const wants = across > 0 ? 'right' : 'left';
      const to = wants === P.painted ? 1 : -1;
      // (a turn only for a clear change of way, and not again within 0.6 s: a figure walking near square to the eye,
      // or walking then turning to him, folded back and forth and was caught edge-on, a sliver; cast-r20)
      if (P.flipAt == null) ((P.side = to), (P.flipK = to), (P.flipAt = P.ph)); // (the first look: as it stands, no fold)
      else if (to !== P.side && Math.abs(across) > 0.4 && P.ph - P.flipAt > 0.6) ((P.side = to), (P.flipAt = P.ph));
    }
    // the turn: a quick fold through edge-on, as a puppet is turned in the hand
    P.flipK += (P.side - P.flipK) * (1 - Math.exp(-dt / 0.07));
    flip.scale.x = Math.abs(P.flipK) < 0.04 ? 0.04 * Math.sign(P.flipK || 1) : P.flipK;
    if (P.shadow) {
      shadow.position.copy(wp);
      shadow.visible = root.visible && (root.parent?.visible ?? true);
      shadowTurn.rotation.y = turn.rotation.y;
      shadowTurn.scale.x = shadowFixed ? 1 : flip.scale.x;
    }
    // standing: a slow sway; going: a small bob and a rock from foot to foot
    P.ph += dt;
    const h = P.tall;
    if (moving && speed > 0.05) {
      P.step += (speed * dt) / Math.max(0.25, h * 0.38);
      sway.position.y = Math.abs(Math.sin(P.step * Math.PI)) * 0.025 * h;
      sway.rotation.z = Math.sin(P.step * Math.PI) * 0.035;
    } else {
      sway.position.y += (0 - sway.position.y) * (1 - Math.exp(-dt * 8));
      sway.rotation.z = Math.sin(P.ph * 0.7) * 0.012 + Math.sin(P.ph * 0.31 + 1.3) * 0.006;
    }
    // answering: lifted a little and leaning toward him (on the picture, the way it looks)
    if (P.lift > 0) {
      P.lift = Math.max(0, P.lift - dt / 0.7);
      const k = Math.sin(P.lift * Math.PI);
      sway.position.y += k * 0.03 * h;
      sway.rotation.z += k * 0.06 * -P.side * (P.painted === 'left' ? -1 : 1);
    }
    // a held lean (a gesture: toward a thing, toward him)
    P.leanK += (P.leanTo - P.leanK) * (1 - Math.exp(-dt * P.leanRate));
    sway.rotation.z += P.leanK;
    for (const q of parts) q.group.rotation.z = Math.sin(P.ph * 1.3 + q.ph) * q.swing * (moving ? 1 : 0.35);
    // the hour: the look's own ink at this point when it has it; else the story's tint for the hour (E.hourTint, set
    // by story.js: night and dawn), else as painted
    const tone = (typeof E.toneAt === 'function' && E.toneAt(wp)) || E.hourTint || WHITE;
    for (const c of Object.values(poses)) if (!c.mesh.material.color.equals(tone)) c.mesh.material.color.copy(tone);
  };
  return P;
}
