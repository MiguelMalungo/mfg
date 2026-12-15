/*
 * The bottles (SCRIPT.md): small bottles of a bright liquid, self-awareness, standing where someone awake left them.
 * Take one (the take button: E, a click, a tap) and he drinks: his energy comes back, and while he drinks the screen
 * reads `know yourself` (hud.js).
 *
 *   const B = makeBottles(E, { scene, list, onDrink })    list: [{ x, z, y? }]; onDrink(bottle) when he begins
 *   B.offer()          offers them to the take button (call on each arrival: the engine forgets usable things)
 *   B.update(dt)       once a step, after the hero's pose is made: carries the bottle to his mouth, his arm with it
 *   B.drinking         the bottle he is drinking from, or null; B.drunk: how many
 *
 * His arm: the engine's moves hold no drinking, so for as long as he drinks his right arm is turned (two bones, worked
 * out each step over whatever pose the moves gave) to bring his hand to his mouth, and his head tips back a little.
 * Bones are found by Mixamo's names (the prince) or the mannequin's (handR, forearmR, upperarmR, head).
 */
import * as THREE from 'three/webgpu';
import { TUNE } from './tune.js';

const STANDIN = { upperarmR: 'RightArm', forearmR: 'RightForeArm', handR: 'RightHand', head: 'Head', neck: 'Neck' };
const plain = (n) => STANDIN[n.replace(/[.\s:]/g, '')] ?? n.replace(/^mixamorig\d*:?/i, '');

function bottleMesh() {
  const g = new THREE.Group();
  g.name = 'bottle';
  // glass: a small round flask with a neck (lathe profile, metres)
  const prof = [
    [0.0, 0.0], [0.055, 0.004], [0.07, 0.03], [0.072, 0.08], [0.06, 0.12], [0.026, 0.15], [0.022, 0.2], [0.028, 0.21], [0.0, 0.212],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = new THREE.MeshBasicMaterial({ color: 0xe9f1f0, transparent: true, opacity: 0.38, depthWrite: false });
  const flask = new THREE.Mesh(new THREE.LatheGeometry(prof, 18), glass);
  // the liquid: bright, a little under the glass
  const lprof = prof.slice(0, 5).map((v) => new THREE.Vector2(v.x * 0.86, v.y * 0.92 + 0.004));
  lprof.push(new THREE.Vector2(0, lprof[lprof.length - 1].y));
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(lprof, 18), new THREE.MeshBasicMaterial({ color: 0xfff0b0 }));
  liquid.name = 'bottle_liquid';
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.03, 10), new THREE.MeshBasicMaterial({ color: 0x5b4632 }));
  cork.position.y = 0.222;
  // a soft glow round it, always facing the camera
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,240,190,0.9)');
  gr.addColorStop(0.35, 'rgba(255,228,160,0.35)');
  gr.addColorStop(1, 'rgba(255,220,150,0)');
  x.fillStyle = gr;
  x.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.setScalar(0.55);
  glow.position.y = 0.09;
  g.add(liquid, flask, cork, glow);
  g.scale.setScalar(0.85); // (0.18 m to the top of the cork: a small bottle in a child's hand)
  return { g, liquid, glow };
}

export function makeBottles(E, { scene, list, onDrink, want = () => false, day = () => false }) {
  const hero = E.hero;
  const T = TUNE.bottle;
  const bottles = [];
  for (const p of list) {
    const { g, liquid, glow } = bottleMesh();
    g.position.set(p.x, p.y ?? 0, p.z);
    scene.add(g);
    // (`offer`: one handed to him in the story, as the kinsman's at the share: in sight, out of reach until B.offer(name))
    bottles.push({ g, liquid, glow, home: g.position.clone(), taken: false, us: [], set: !!p.set, waitFor: p.offer ?? null, given: false });
  }

  // his bones, by their plain names
  const bones = {};
  hero.model.traverse((o) => {
    if (o.isBone) bones[plain(o.name)] = o;
  });
  const arm = bones.RightArm && bones.RightForeArm && bones.RightHand ? [bones.RightArm, bones.RightForeArm, bones.RightHand] : null;
  // a bone no move turns keeps what we give it from one step to the next: such bones are put back to rest first
  const moved = new Set();
  for (const c of Object.values(hero.clips)) for (const tr of c.tracks) moved.add(tr.name.slice(0, tr.name.lastIndexOf('.')));
  const still = [...(arm || []), bones.Head].filter((o) => o && !moved.has(o.name)).map((o) => ({ o, q: o.quaternion.clone() }));
  const settle = () => still.forEach(({ o, q }) => o.quaternion.copy(q));

  const B = { bottles, drinking: null, drunk: 0, t: 0, arm: !!arm };

  /** Offers every bottle not yet drunk to the take button (the engine forgets usable things on each arrival). */
  /** Put away (the night is over: they go with the sleepers) or brought back. */
  B.present = (on = true) => {
    B.away = !on;
    for (const b of bottles) b.g.visible = on && !b.taken;
    B.offer();
  };
  B.offer = (name) => {
    if (name) for (const b of bottles) if (b.waitFor === name) b.given = true;
    for (const b of bottles) {
      // (the engine finds a usable thing by its mesh's middle: the liquid is in the middle of the bottle)
      // (an offer made before, if the engine still holds it, is put out of reach: one offer a bottle)
      for (const u of b.us) u.radius = -1;
      b.us = [E.usable(b.liquid, { word: 'drink', radius: b.taken || B.away || (b.waitFor && !b.given) ? -1 : T.reach, facing: -1, onAct: () => drink(b) })];
    }
  };

  function drink(b) {
    if (b.taken || B.drinking) return;
    b.taken = true;
    for (const u of b.us) u.radius = -1; // (no longer offered)
    B.drinking = b;
    B.t = 0;
    B.drunk++;
    onDrink?.(b);
  }

  const v = new THREE.Vector3(), w = new THREE.Vector3(), q = new THREE.Quaternion();
  const S = new THREE.Vector3(), El = new THREE.Vector3(), H = new THREE.Vector3(), Tg = new THREE.Vector3();
  const mouth = new THREE.Vector3(), head = new THREE.Vector3();
  const fwd = new THREE.Vector3(), right = new THREE.Vector3();

  /** Turns a bone by a rotation given in the world (about axis, by angle). */
  function turnWorld(bone, axis, angle) {
    if (Math.abs(angle) < 1e-6 || axis.lengthSq() < 1e-10) return;
    const pw = new THREE.Quaternion();
    bone.parent.getWorldQuaternion(pw);
    const bw = new THREE.Quaternion();
    bone.getWorldQuaternion(bw);
    q.setFromAxisAngle(axis.clone().normalize(), angle);
    bone.quaternion.copy(pw.clone().invert().multiply(q).multiply(bw));
    bone.updateMatrixWorld(true);
  }

  /**
   * Two-bone reach: the right hand to Tg (Daniel Holden's way: bend the elbow to the length wanted, in the plane the
   * arm already bends in, swing the shoulder onto the target), then the arm turned about the line from shoulder to
   * hand until the elbow hangs down and out to his side, as a child's does when he drinks.
   */
  function reach(weight) {
    const [a, b, c] = arm;
    const keep = [a.quaternion.clone(), b.quaternion.clone()];
    a.getWorldPosition(S);
    b.getWorldPosition(El);
    c.getWorldPosition(H);
    const la = S.distanceTo(El), lb = El.distanceTo(H);
    const lt = Math.min(la + lb - 1e-3, Math.max(Math.abs(la - lb) + 1e-3, S.distanceTo(Tg)));
    const ang = (x) => Math.acos(Math.min(1, Math.max(-1, x)));
    const ac0 = ang(v.subVectors(H, S).normalize().dot(w.subVectors(El, S).normalize()));
    const ba0 = ang(v.subVectors(S, El).normalize().dot(w.subVectors(H, El).normalize()));
    const ac1 = ang((lb * lb - la * la - lt * lt) / (-2 * la * lt));
    const ba1 = ang((lt * lt - la * la - lb * lb) / (-2 * la * lb));
    let axis0 = new THREE.Vector3().subVectors(H, S).cross(new THREE.Vector3().subVectors(El, S));
    if (axis0.lengthSq() < 1e-8) axis0 = right.clone(); // (a straight arm: bend it about his side-to-side line)
    axis0.normalize();
    turnWorld(a, axis0, ac1 - ac0);
    turnWorld(b, axis0, ba1 - ba0);
    c.getWorldPosition(H);
    const from = new THREE.Vector3().subVectors(H, S).normalize(), to = new THREE.Vector3().subVectors(Tg, S).normalize();
    turnWorld(a, new THREE.Vector3().crossVectors(from, to), ang(from.dot(to)));
    // the elbow down and out: turn about shoulder-to-hand until it points as near the pole as it can
    b.getWorldPosition(El);
    c.getWorldPosition(H);
    const line = new THREE.Vector3().subVectors(H, S).normalize();
    const pole = new THREE.Vector3(0, -1, 0).addScaledVector(right, 0.7).addScaledVector(fwd, -0.15);
    const off = (p) => {
      const d = new THREE.Vector3().subVectors(p, S);
      return d.addScaledVector(line, -d.dot(line)).normalize();
    };
    const e0 = off(El), e1 = pole.addScaledVector(line, -pole.dot(line)).normalize();
    const twist = Math.atan2(new THREE.Vector3().crossVectors(e0, e1).dot(line), e0.dot(e1));
    turnWorld(a, line, twist);
    // only as far as `weight` from the pose the moves gave
    a.quaternion.copy(keep[0].slerp(a.quaternion, weight));
    b.quaternion.copy(keep[1].slerp(b.quaternion, weight));
    a.updateMatrixWorld(true);
  }

  const UP = new THREE.Vector3(0, 1, 0);
  const tipQ = new THREE.Quaternion(), axisUp = new THREE.Vector3(), neck = new THREE.Vector3(), tipped = new THREE.Vector3();
  B.update = (dt) => {
    for (const b of bottles) {
      if (b.taken) continue;
      // (while he needs one it catches the light: a larger, quicker glint, hard to miss when he passes)
      // (one set out for him, as the kinsman's by his lantern, catches it always; by day only a faint glint, glass in
      // the sun, not a lamp left burning: the cast's judges, 12-14)
      if (day()) {
        b.glow.material.opacity = 0.22 + 0.08 * Math.sin(E.state.t * 1.6 + b.home.x);
        b.glow.scale.setScalar(0.3);
        continue;
      }
      const w = b.set || want();
      b.glow.material.opacity = w ? 0.85 + 0.15 * Math.sin(E.state.t * 5 + b.home.x) : 0.75 + 0.25 * Math.sin(E.state.t * 2.4 + b.home.x);
      b.glow.scale.setScalar(w ? 0.95 + 0.25 * Math.max(0, Math.sin(E.state.t * 5 + b.home.x)) : 0.55);
    }
    const b = B.drinking;
    if (!b) return;
    B.t += dt;
    const t = B.t, D = T.drink;
    // his hand up in the first fifth, the bottle tipped to his lips, down and gone in the last tenth
    const lift = Math.min(1, t / (D * 0.2));
    const down = Math.max(0, (t - D * 0.9) / (D * 0.1));
    const k = lift * (1 - down);
    const kk = k * k * (3 - 2 * k);
    const tip0 = Math.min(1, Math.max(0, (t - D * 0.15) / (D * 0.25))) * (1 - down);
    const tip = tip0 * tip0 * (3 - 2 * tip0);
    hero.model.updateMatrixWorld(true);
    fwd.set(Math.sin(hero.facing), 0, Math.cos(hero.facing));
    right.set(-Math.cos(hero.facing), 0, Math.sin(hero.facing)); // (his right)
    if (bones.Head) bones.Head.getWorldPosition(head);
    else head.set(hero.pos.x, hero.pos.y + hero.height * 0.9, hero.pos.z);
    const hs = hero.height / 1.35; // (sized to the figure)
    mouth.copy(head).addScaledVector(fwd, 0.11 * hs).addScaledVector(UP, -0.02 * hs);
    // the bottle's line, base to neck: upright, then tipped so its base rises in front of his face
    tipped.copy(fwd).multiplyScalar(-0.5).addScaledVector(UP, -0.86).normalize();
    tipQ.identity().slerp(new THREE.Quaternion().setFromUnitVectors(UP, tipped), tip);
    axisUp.copy(UP).applyQuaternion(tipQ);
    neck.copy(mouth).addScaledVector(fwd, 0.1 * hs * (1 - tip)).addScaledVector(UP, -0.12 * hs * (1 - tip));
    Tg.copy(neck).addScaledVector(axisUp, -0.1 * hs); // (his hand round the bottle's body)
    settle();
    if (arm && kk > 0) reach(kk);
    if (bones.Head && kk > 0) turnWorld(bones.Head, right, 0.3 * tip); // (his head tips back as he drinks)
    // the bottle in his hand
    if (arm) arm[2].getWorldPosition(H);
    else H.copy(Tg);
    const inHand = new THREE.Vector3().copy(H).addScaledVector(axisUp, 0.1 * hs - 0.222 * 0.85); // (its base, from his hand; 0.85: the bottle's scale)
    const r = Math.min(1, t / (D * 0.1));
    b.g.position.lerpVectors(b.home, inHand, r * r * (3 - 2 * r));
    b.g.quaternion.copy(tipQ);
    b.glow.material.opacity = Math.max(0, 1 - r * 1.5); // (its glow goes out as he takes it: at his face it read as a ball)
    b.liquid.scale.y = Math.max(0.05, 1 - Math.max(0, (t - D * 0.3) / (D * 0.55)));
    if (t >= D) {
      settle();
      b.g.visible = false;
      B.drinking = null;
    }
  };

  /** Puts every bottle back (for the checks; call offer() after it). */
  B.restock = () => {
    for (const b of bottles) {
      b.taken = false;
      for (const u of b.us) u.radius = -1;
      b.g.visible = true;
      b.g.position.copy(b.home);
      b.g.quaternion.identity();
      b.liquid.scale.y = 1;
    }
    B.drinking = null;
  };
  return B;
}
