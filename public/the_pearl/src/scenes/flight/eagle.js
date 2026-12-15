/*
 * The eagle: the cast's paper eagle (assets/cast/cast.json, who "letter", kind "paper"), cut from the owner's eagle
 * paintings: three poses, each a card, swapped by the beat. It glides while it holds; a beat is its wings raised
 * (wing_up) and brought down (wing_down), then the glide again. Every pose is turned to fly to the right (by its
 * `faces`), sized by the cast's `span_px` (one scale for all three) and laid so its talons sit at one point, the bird's
 * own origin: there the folded letter hangs (letter_a_letter_folded, as paper), the king's seal red on it
 * (letter_a_seal). When a hand comes close the seal flares (flight/ink.js grows the bloom; this says where).
 *
 * Local axes: x forward (it flies to the right), y up; 1 unit = 1 m. The origin is the talons.
 *
 *   update(dt, pose, tint, t)  pose { x, y, z, pitch, roll, flap (1 beats on its own now and then, 0 holds its glide),
 *                              rate (beats a second while flapping), scale (1, less as it goes far) };
 *                              returns true on a downbeat
 *   kick()                     one beat now (a press)
 *   belly(i, out)              where hand i reaches for (world)    drip(out)    where ink drops from (world)
 *   sealWorld(out)             the letter's seal (world)            spanWorld()  its wingspan now (m)
 *   st { beats, pose }, root, dispose()
 */
import * as THREE from 'three/webgpu';
import { texture, uv, uniform, vec2, vec3, float, smoothstep } from 'three/tsl';

export const SPAN = 4.8; // its wingspan in the flight (m): beating, about a third of a wide frame across
// the talons on each card (px of the card as cut, before any mirroring): where the letter is held, and the point the
// three poses share (the cast's own pivots are not one place: the body, the neck, the head)
const TALONS = { glide: [650, 330], wing_up: [470, 240], wing_down: [225, 190] };
const DISSOLVE = { glide: 0.42, wing_up: 0.3 }; // (the share of the card, from its left, that goes into cloud)
const LETTER_K = 1.25; // the letter a little larger than painted, so it reads as a letter at flying size
// the beat: [pose, from (s), to (s)] after the beat begins; the downbeat at wing_down
const BEAT = [['wing_up', 0, 0.19], ['wing_down', 0.19, 0.44], ['glide', 0.44, 9]];
const XF = 0.06; // (each change of pose: the new card over the old for this long)

export function makeEagle(scene, sheets) {
  const root = new THREE.Group();
  root.name = 'flight_eagle';
  scene.add(root);
  const tilt = new THREE.Group(); // (pitch and roll, round the talons)
  root.add(tilt);
  const geo = new THREE.PlaneGeometry(1, 1);
  const mats = [];
  const tintU = uniform(new THREE.Color(1, 1, 1));

  /* ───────── the three poses ───────── */
  const info = sheets.cast?.poses ?? {};
  const cards = {};
  for (const [name, tex] of Object.entries(sheets.cast?.tex ?? {})) {
    const p = info[name];
    if (!p) continue;
    const [w, h] = p.size;
    const m = SPAN / p.span_px; // (metres a pixel)
    const flip = p.faces === 'left';
    const [ax, ay] = TALONS[name] ?? p.pivot;
    const mat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const s = texture(tex, uv());
    mat.colorNode = s.rgb.mul(vec3(tintU));
    const op = uniform(name === 'glide' ? 1 : 0);
    // (where the painting lets a part go into cloud (glide's tail, wing_up's far wing: the card's left) it is let go
    // further, through a blot's wash, so the card's own quick fade never reads as a cut)
    const lose = DISSOLVE[name] ?? 0;
    let a = s.a.mul(op);
    if (lose > 0) {
      const n = texture(sheets.blots, uv().mul(vec2(1.3, 0.9)).add(vec2(0.2, name.length * 0.1))).r;
      a = a.mul(smoothstep(0.0, lose, uv().x.add(n.sub(0.5).mul(lose * 0.7))));
    }
    mat.opacityNode = a;
    mats.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.scale.set((flip ? -w : w) * m, h * m, 1);
    mesh.position.set(flip ? (ax - w / 2) * m : -(ax - w / 2) * m, (ay - h / 2) * m, 0);
    mesh.renderOrder = 9 + (name === 'glide' ? 0 : name === 'wing_up' ? 0.01 : 0.02);
    mesh.frustumCulled = false;
    mesh.name = `flight_eagle_${name}`;
    tilt.add(mesh);
    // (a point on the card, px, to the bird's own frame)
    const at = (px, py) => new THREE.Vector3(flip ? -(px - ax) * m : (px - ax) * m, -(py - ay) * m, 0);
    cards[name] = { mesh, op, w, h, m, at };
  }
  const poses = Object.keys(cards);
  if (!cards.glide) console.warn('flight: the cast paper eagle is missing its glide pose');

  /* ───────── the letter in its talons, the seal on it ───────── */
  const letter = new THREE.Group(); // (hangs from the talons, swings a little)
  tilt.add(letter);
  let sealMesh = null;
  if (sheets.cast?.letter) {
    const lw = 49;
    const lh = 63;
    const lm = (SPAN / 864) * LETTER_K;
    const pv = sheets.cast.letterPivot ?? [24, 6];
    const lmat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const s = texture(sheets.cast.letter, uv());
    // (as painted it is dark: laid as paper, its own marks kept as the paper's shading)
    const l = s.r.mul(0.2126).add(s.g.mul(0.7152)).add(s.b.mul(0.0722));
    // (its marks kept: the texture's values are linear, so they are lifted back toward the painting's own steps first)
    lmat.colorNode = vec3(0.8, 0.71, 0.56).mul(float(0.12).add(l.max(0.0001).pow(0.4545).mul(2.0)).clamp(0, 1.0)).mul(vec3(tintU));
    lmat.opacityNode = s.a;
    mats.push(lmat);
    const lp = new THREE.Mesh(geo, lmat);
    lp.scale.set(lw * lm, lh * lm, 1);
    lp.position.set(-(pv[0] - lw / 2) * lm, (pv[1] - lh / 2) * lm + 0.12, 0.01);
    lp.renderOrder = 9.5;
    lp.frustumCulled = false;
    lp.name = 'flight_letter';
    letter.add(lp);
    if (sheets.cast.seal) {
      const smat = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
      const ss = texture(sheets.cast.seal, uv());
      const sl = ss.r.mul(0.2126).add(ss.g.mul(0.7152)).add(ss.b.mul(0.0722));
      // (the king's seal in red: its own pressed relief kept as light and dark in the red)
      smat.colorNode = vec3(SEAL_RED.r, SEAL_RED.g, SEAL_RED.b).mul(float(0.55).add(sl.mul(0.85))).mul(vec3(tintU).mul(0.4).add(0.6));
      smat.opacityNode = ss.a;
      mats.push(smat);
      sealMesh = new THREE.Mesh(geo, smat);
      const d = lw * lm * 0.36;
      sealMesh.scale.set(d, d, 1);
      sealMesh.position.set(lp.position.x + lw * lm * 0.1, lp.position.y - lh * lm * 0.05, 0.02);
      sealMesh.renderOrder = 9.6;
      sealMesh.frustumCulled = false;
      sealMesh.name = 'flight_seal';
      letter.add(sealMesh);
    }
  }

  /* ───────── beats ───────── */
  const st = { beats: 0, pose: 'glide', since: 9, wait: 1.2, kicked: false };
  const shown = { glide: 1 };
  let last = 'glide';
  let changed = 9; // (seconds since the pose last changed)
  const _v = new THREE.Vector3();
  const spanNow = () => SPAN * root.scale.x;

  return {
    root,
    st,
    cast: poses.length === 3,
    kick() {
      st.kicked = true;
    },
    sealWorld: (out = new THREE.Vector3()) => (sealMesh ? sealMesh.getWorldPosition(out) : letter.getWorldPosition(out)),
    spanWorld: spanNow,
    belly: (i, out = new THREE.Vector3()) => out.set(((i % 4) / 3 - 0.55) * 0.36 * SPAN, -0.18, 0).applyMatrix4(tilt.matrixWorld),
    drip: (out = new THREE.Vector3()) => out.set(-(0.2 + Math.random() * 0.25) * SPAN, 0.02 + Math.random() * 0.1, 0).applyMatrix4(tilt.matrixWorld),
    update(dt, pose, tint, t) {
      let down = false;
      tintU.value.copy(tint);
      // a beat now and then while it flies on its own (more often climbing), and at once on a press
      st.since += dt;
      st.wait -= dt * (pose.flap ?? 1);
      if ((st.kicked || st.wait <= 0) && st.since > 0.5) {
        st.since = 0;
        st.wait = 1 / Math.max(0.2, pose.rate ?? 0.5);
      }
      st.kicked = false;
      let want = 'glide';
      for (const [name, a, b] of BEAT) if (st.since >= a && st.since < b) want = name;
      if (!cards[want]) want = 'glide';
      if (want !== st.pose) {
        if (want === 'wing_down') {
          st.beats++;
          down = true;
        }
        last = st.pose;
        st.pose = want;
        changed = 0;
      }
      changed += dt;
      // (the new card comes in over the old; the old goes when the new is whole)
      const k = Math.min(1, changed / XF);
      for (const name of poses) {
        const c = cards[name];
        const v = name === st.pose ? k : name === last ? (k < 1 ? 1 : 0) : 0;
        c.op.value = v;
        c.mesh.visible = v > 0.001;
        c.mesh.renderOrder = name === st.pose ? 9.2 : 9;
        shown[name] = v;
      }
      const sc = pose.scale ?? 1;
      root.scale.setScalar(sc);
      root.position.set(pose.x, pose.y, pose.z);
      tilt.rotation.set(pose.roll ?? 0, 0, pose.pitch ?? 0);
      // (the letter swings a little under the beat)
      letter.rotation.z = 0.3 + 0.08 * Math.sin(t * 2.1) - (pose.pitch ?? 0) * 0.6 + (st.pose === 'wing_down' ? -0.12 : 0);
      root.updateMatrixWorld(true);
      return down;
    },
    /** Its box on the screen, CSS px. */
    screenRect(cam) {
      const c = cards[st.pose] ?? cards.glide;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const [px, py] of [[0, 0], [c.w, 0], [0, c.h], [c.w, c.h]]) {
        _v.copy(c.at(px, py)).applyMatrix4(tilt.matrixWorld).project(cam);
        const x = ((_v.x + 1) / 2) * innerWidth;
        const y = ((1 - _v.y) / 2) * innerHeight;
        x0 = Math.min(x0, x), x1 = Math.max(x1, x), y0 = Math.min(y0, y), y1 = Math.max(y1, y);
      }
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    },
    dispose() {
      scene.remove(root);
      geo.dispose();
      for (const m of mats) m.dispose();
    },
  };
}

/** The seal's red (sRGB as painted: vermilion seal paste, not a screen red). */
export const SEAL_RED = new THREE.Color().setRGB(0.52, 0.11, 0.08, THREE.SRGBColorSpace);
