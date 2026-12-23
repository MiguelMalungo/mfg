/*
 * Chapter 1, The House of the East (SCRIPT.md: chapter 1 and "How it is staged", scenes 1a to 1c).
 *
 *   hall      he wakes running in the hall; the bird leads him over the two water channels (the jump); by a pillar
 *             the nurses' load: take it, it weighs nothing (J 5); the far end of the hall
 *   hallend   the top of the steps, where the floor ends in cloud; the great forms in the cloud; the robe lifted
 *             and carried off by the twin treasurers (J 9, J 10); the promise written on his heart (J 12, W, J 14,
 *             J 15); the gold line appears; on to the gate
 *   stair     the two guides wait at the gate; speak to them; down the stair into cloud, one guide ahead, one behind
 *
 * Marks and the test ground below are for the test ground only: a place whose json has the same mark names is used
 * instead (story.js). Toward -z is onward.
 */
import * as THREE from 'three/webgpu';
import { overHead, pointOn, flank } from './common.js';
import { readyFolk } from '../folk.js';

const PI = Math.PI;

/* small made things (until the cast and character sessions give real ones) */
function loadBundle() {
  const g = new THREE.Group();
  g.name = 'thing_load';
  const cloth = new THREE.MeshStandardMaterial({ color: 0x9a8f7c, roughness: 1, name: 'cloth' });
  const gold = new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.5, metalness: 0.3, name: 'gold' });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.3), cloth);
  b.position.y = 0.25;
  const k = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 16), gold);
  k.position.set(0, 0.52, 0);
  k.rotation.x = PI / 2;
  g.add(b, k);
  g.traverse((o) => o.isMesh && (o.castShadow = true));
  return g;
}


const pillars = (z0, z1, step, x = 3.4) => {
  const out = [];
  for (let z = z0; z >= z1; z -= step) out.push({ x: -x, z, r: 0.42, h: 5 }, { x, z, r: 0.42, h: 5 });
  return out;
};

/* ───────── 1a the hall ───────── */
const hall = {
  name: 'hall',
  wears: ['robe'], // (the robe of glory, his in the father's house until it is let go in 1b)
  spawn: 'start',
  marks: {
    start: { x: 0, z: 1.5, facing: PI },
    bird0: { x: 0.8, z: -4.5 },
    ch1near: { x: 0, z: -8.2, facing: PI },
    ch1far: { x: 0, z: -12.0, facing: PI },
    bird1: { x: 0.9, z: -12.6 },
    ch2near: { x: 0, z: -17.2, facing: PI },
    ch2far: { x: 0, z: -21.0, facing: PI },
    bird2: { x: -0.9, z: -21.6 },
    loadNear: { x: 1.4, z: -24.6, facing: PI / 2 },
    load: { x: 2.3, z: -25.0, y: 0 },
    nurseA: { x: 2.6, z: -26.3, facing: -PI / 2 + 0.4 },
    nurseB: { x: 1.7, z: -26.8, facing: -0.3 },
    birdOff: { x: 0, z: -40 },
    door: { x: 0, z: -32.5, facing: PI },
  },
  exits: { out: { mark: 'door', to: 'hallend', r: 1.5 } },
  sound: { air: 0.35, water: 0.45 },
  ground: {
    x: [-5, 5],
    z: [-34, 3],
    pits: [
      { x: [-5, 5], z: [-10.6, -9.4], depth: 0.5, back: 'ch1near' },
      { x: [-5, 5], z: [-19.6, -18.4], depth: 0.5, back: 'ch2near' },
    ],
    posts: pillars(-3, -30, 6),
    tone: '#d6ccb4',
  },
  start: { heart: { on: false } },
  async setup(S) {
    const scn = S.ch.scene;
    // (the take's group a figure's width in from the painting's right edge, where it stood hard against the frame; the
    // lead after r09 quick look 4. Moved along the eye's left, only if every new spot is on the floor, and only once)
    {
      const R = new THREE.Vector3().setFromMatrixColumn(S.E.camera.matrixWorld, 0).setY(0).normalize();
      const names = ['nurseA', 'nurseB', 'load', 'loadNear'].filter((n) => { try { return S.mark(n); } catch { return false; } });
      // (as far as the floor allows, up to 0.75 m: the walk's floor ends half a metre in from his spot)
      const nav = S.ch.nav;
      const fits = (a) => names.every((n) => { const m = S.mark(n); return !nav?.locate || nav.locate(m.x - R.x * a, m.z - R.z * a, m.y ?? 0); });
      const AIR = [0.75, 0.6, 0.5, 0.4, 0.3].find(fits);
      if (AIR) for (const n of names) { const m = S.mark(n); if (!m._air) ((m.x -= R.x * AIR), (m.z -= R.z * AIR), (m._air = true)); }
    }
    S.obj.bird = S.cast.bird({ ...S.mark('bird0'), y: 0.5 });
    // the nurses packing the load by a pillar
    // (paper figures: the side-view nurse stooping over the bundle, and the old nurse seen from the front)
    // (sized against him as drawn: a good head over the child, about 1.3 times his height on screen when he stands at
    // the load, whatever their depth; both judges of cast-r8 saw them barely taller than he)
    const cam = S.E.camera.position, ln = S.mark('loadNear');
    const over = (n) => {
      const m = S.mark(n), d = (p) => Math.hypot(p.x - cam.x, (p.y ?? 0) - cam.y, p.z - cam.z);
      return Math.min(2.05, Math.max(1.6, S.E.hero.height * 1.3 * (ln ? d(m) / d(ln) : 1)));
    };
    // (nurse A holds his bale out by its strap, one card (the cast's 'a_offer', 12-10): she is turned to him, and when he
    // takes it she is her plain self on the same mark; the floor load is only for a missing card)
    let nA = null;
    try {
      nA = await S.cast.add({ id: 'nurseA', who: 'nurse', variant: 'a_offer', pose: 'stand', at: S.mark('nurseA'), tallExact: over('nurseA'), face: 'hero' });
    } catch {}
    const offer = nA && !nA.standin && nA.paper?.look === 'a_offer';
    // (on the phone the slice cannot hold the boy and both women alone: hold them in once he is near (places A, r5))
    {
      // (from as far as the load's verse shows (4.2 m), not only at loadNear: cast-r17 saw the group squeezed into the
      // corner under J 4-5 while he was still coming)
      const ln = S.mark('nurseA') || S.mark('loadNear');
      let held = false;
      const stopHold = S.every(() => {
        const d = Math.hypot(S.E.hero.pos.x - ln.x, S.E.hero.pos.z - ln.z);
        const want = !S.obj.hasLoad && d < 4.6;
        const sc = S.E.shotCam;
        if (want && !held) {
          const a = S.cast.get('nurseA')?.root, b = S.cast.get('nurseB')?.root;
          // (on a phone only the one who holds the load out to him: a hold of both women and him could not be kept at
          // full height and the window became a letterboxed band (the judges, r08 P7-P9; the lead: the tall slice, he
          // and the nurse sharing it at the take))
          // (and since r09's second quick look none on a phone: a hold wider than the slice bands the window, and the band's
          // paper showed as "a flat torn-paper band ... as if the picture ran out" under the thumb; the slice follows him,
          // and the nurse stands at his side)
          if (innerWidth >= innerHeight) sc?.hold?.([a, b].filter(Boolean));
          // (on a wide screen the window is the whole painting and the group sat in its corner, small (cast-r21): the
          // frame leans to the group and closes in to 0.55 of the painting; special scenes' call)
          if (innerWidth > innerHeight && a && b && sc?.lean && sc.toPixel) {
            const h = S.E.hero.pos;
            const px = sc.toPixel((a.position.x + b.position.x + h.x) / 3, 0.8, (a.position.z + b.position.z + h.z) / 3);
            if (px) sc.lean(px.slice(0, 2), 1, 0.75); // (never closer than 0.75 on a desk: the lead's second word after r09)
          }
          // (a phone: the slice leans to the middle between him and the nurse with the load, so the hand-over stays in
          // shot with him; following him alone it "pushes the event off screen", r09 quick look 3. A lean, not a hold:
          // no band)
          if (innerWidth <= innerHeight && a && sc?.lean && sc.toPixel) {
            const h = S.E.hero.pos;
            const px = sc.toPixel((a.position.x * 2 + h.x) / 3, 0.8, (a.position.z * 2 + h.z) / 3);
            if (px) sc.lean(px.slice(0, 2), 1);
          }
        }
        if (!want && held && (S.obj.hasLoad || d > 6)) (sc?.hold?.(null), !S.obj.hasLoad && sc?.lean?.(null)); // (at the take the lean is let go in take(), before the way back's own lean)
        else if (!want) return;
        held = want;
      });
      S.onLeave(() => (stopHold(), held && (S.E.shotCam?.hold?.(null), S.E.shotCam?.lean?.(null))));
    }
    if (offer) {
      // (after the take: the same pose with empty hands, 'a_given' (the cast, C10c), so the bundle is never in two places.
      // She is fetched once the title is up (main.js, E.late), for a phone's line; should he take the bundle before she is
      // there, it goes out of nurse A's hands, and she follows when she comes)
      const after = (variant) => S.cast.add({ id: 'nurseA_after', who: 'nurse', variant, pose: 'stand', at: S.mark('nurseA'), tallExact: over('nurseA'), face: 'hero' });
      (S.E.late ?? ((f) => f()))(async () => {
        const n = await after('a_given').catch(() => after('a'));
        if (!S.alive) return n.root.removeFromParent();
        n.show(false);
        S.obj.nurseAfter = n;
        if (S.obj.handed) handOver();
        else if (n.folk) S.obj.nurseReady = readyFolk(n, S.every);
      });
    } else {
      nA?.show?.(false);
      await S.cast.add({ id: 'nurseA', who: 'nurse', variant: 'a', pose: 'stand', at: S.mark('nurseA'), tallExact: over('nurseA'), face: { ...S.mark('load') } });
    }
    await S.cast.add({ id: 'nurseB', who: 'nurse', variant: 'b', at: S.mark('nurseB'), tallExact: over('nurseB'), face: 'hero' });
    // the load on the floor: the cast's paper card (pale wrapped cloth, red cord); the made bundle only if it is missing
    const m = offer ? S.mark('nurseA') : S.mark('load');
    let card = null;
    if (!offer) {
      try {
        card = await S.cast.add({ id: 'load', who: 'load', variant: 'a', pose: 'stand', at: m, tall: 0.65 });
      } catch {}
      if (card?.standin) (card.show(false), (card = null));
    }
    const bundle = loadBundle();
    bundle.position.set(m.x, (m.y ?? 0) + 0.02, m.z);
    if (!card && !offer) scn.add(bundle);
    S.obj.bundle = bundle;
    const floorLoad = card ? card.root : bundle;
    // (the load is taken from beside it or from beside either nurse, whichever way he faces: proof's stranger went to
    // the people, knelt by them and pressed there, and nothing answered)
    const handOver = () => {
      S.obj.handed = true;
      S.obj.nurseReady?.();
      const A = S.cast.get('nurseA');
      if (S.obj.nurseAfter) (A?.show(false), S.obj.nurseAfter.show(true));
      else A?.root.traverse((n) => /^load/.test(n.name) && (n.visible = false));
    };
    const take = () => {
      if (S.obj.hasLoad) return;
      S.obj.hasLoad = true;
      S.E.shotCam?.lean?.(null);
      for (const th of S.obj.takers) th.enabled = false;
      // it is as big as he is, and weighs nothing: on his back
      S.E.hero.play('Lift').then(() => S.E.hero.unpose());
      // (on his back as he heaves it over his shoulder, 1.1 s into the character's Lift (2.10 s since 12-14): before
      // that his hands are down at it and gripping)
      S.wait(1.05).then(() => {
        card?.show(false);
        if (offer) handOver(); // (she lets it go to him)
        bundle.removeFromParent();
        bundle.position.set(0, E_heroH(S) * 0.42, -0.22);
        bundle.scale.setScalar(0.62);
        S.E.hero.root.add(bundle);
        import('../wear.js').then(({ wear }) => wear(S.E, 'load')).then((ok) => ok && bundle.removeFromParent());
      });
      S.audio?.chime?.();
      S.save('carry', ['load']);
    };
    // the verse of the load (J 4-5) as he nears it, before the take: what it is, and whose (cast-r8's judges)
    const hero = S.E.hero;
    const verse = S.every(() => {
      if (S.obj.loadVerse) return verse();
      if (S.obj.hasLoad || Math.hypot(hero.pos.x - m.x, hero.pos.z - m.z) < 4.2) {
        S.obj.loadVerse = true;
        verse();
        S.line('J4_5', 8, false);
      }
    });
    // where the bot stands to take it: a step short, 1 m back from the load the way he came (toward ch2far), so the boy,
    // the bundle and both nurses read apart in the frame (the cast's judges saw him on top of them at loadNear; a step
    // toward the eye only made him bigger in front of them)
    {
      const c = S.mark('ch2far'), dx = c.x - m.x, dz = c.z - m.z, d = Math.hypot(dx, dz) || 1;
      let p = { x: m.x + (dx / d) * 1.0, z: m.z + (dz / d) * 1.0 };
      const nav = S.ch.nav;
      if (nav && !nav.locate(p.x, p.z, m.y ?? 0)) p = S.mark('loadNear');
      S.ch.marks.takeStand = { ...p, facing: Math.atan2(m.x - p.x, m.z - p.z), what: 'a step short of the load, the way he came (ch1)' };
    }
    // ("take" just over the bundle, never over the women's faces: the judges of cast-r10)
    const loadTop = card?.paper?.tall ?? 0.65;
    const overLoad = { x: m.x, y: (m.y ?? 0) + loadTop, z: m.z };
    if (offer) {
      // ("take" over the bale in her card: its third on her facing side (painted right, so mirrored = screen left), at
      // about half her height; it follows her turn)
      const P = S.cast.get('nurseA').paper, camR = new THREE.Vector3(), box = new THREE.Box3(), sz = new THREE.Vector3();
      const place = () => {
        camR.setFromMatrixColumn(S.E.camera.matrixWorld, 0);
        camR.y = 0;
        camR.normalize();
        box.setFromObject(P.root).getSize(sz);
        const half = Math.max(0.2, (Math.abs(sz.x * camR.x) + Math.abs(sz.z * camR.z)) / 2);
        const s = (P.painted === 'left' ? -1 : 1) * (P.side ?? 1);
        overLoad.x = m.x + camR.x * s * half * 0.6;
        overLoad.z = m.z + camR.z * s * half * 0.6;
        overLoad.y = (m.y ?? 0) + (P.tall ?? 1.9) * 0.36; // (just over the bale she holds out, not on her head; cast-r22)
      };
      place();
      const stopPlace = S.every(() => (S.obj.hasLoad ? stopPlace() : place()));
      // (where to stand to take it: beside her across the picture, on the side he comes from, not in front of her
      // toward the eye: cast-r17 saw him over her and her bale)
      const nav = S.ch.nav, from = S.mark('ch2far') || S.mark('loadNear');
      camR.setFromMatrixColumn(S.E.camera.matrixWorld, 0);
      camR.y = 0;
      camR.normalize();
      const sg = Math.sign((from.x - m.x) * camR.x + (from.z - m.z) * camR.z) || 1;
      for (const k of [sg, -sg]) {
        const p = { x: m.x + camR.x * k * 1.55, z: m.z + camR.z * k * 1.55 }; // (a small gap, ~0.3 m, between him and the bale; cast-r22)
        if (!nav || nav.locate(p.x, p.z, m.y ?? 0)) {
          S.ch.marks.takeStand = { ...p, facing: Math.atan2(m.x - p.x, m.z - p.z), what: 'beside nurse A across the picture (ch1)' };
          break;
        }
      }
    }
    S.obj.load = S.thing({ id: 'load', at: floorLoad, wordAt: overLoad, word: 'take', radius: offer ? 2.4 : 2.0, facing: false, onAct: take });
    S.obj.takers = [S.obj.load];
    for (const n of offer ? ['nurseB'] : ['nurseA', 'nurseB']) {
      const nm = S.mark(n);
      if (nm) S.obj.takers.push(S.thing({ id: 'load_' + n, at: { x: nm.x, y: (nm.y ?? 0) + 1.0, z: nm.z }, wordAt: overLoad, word: 'take', radius: 1.6, facing: false, onAct: take }));
    }
    // a small gesture of giving as he comes in reach: nurse A answers toward him, nurse B leans to the bundle
    {
      const nA = S.cast.get('nurseA'), nB = S.cast.get('nurseB');
      const v = new THREE.Vector3(), side = (p) => (v.set(p.x, p.y ?? 0, p.z).project(S.E.camera), v.x);
      let given = false;
      const stop = S.every(() => {
        if (S.obj.hasLoad) {
          nB?.paper?.lean?.(0, 1.2);
          return stop();
        }
        const near = Math.hypot(hero.pos.x - m.x, hero.pos.z - m.z) < 2.6;
        if (near && !given) {
          given = true;
          nA?.paper?.answer?.();
          if (nB) nB.paper?.lean?.(side(m) < side(nB.pos) ? 4 : -4, 0.9);
        } else if (!near && given) ((given = false), nB?.paper?.lean?.(0, 1.0));
      });
    }
  },
  beats: [
    // (the first line over the hall itself, a little dimmed, not over black: the judges read black as no scene)
    // (his hands are his from the first moment: a stranger held still 20 s took the keys for broken. The words lie over
    // the picture while he finds his feet, and a quiet mark says how to walk until he does)
    { do: (S) => S.tween(0.6, (k) => S.E.ui.ink?.((S.obj.hush ??= S.E.ui.arriving ? 0 : 0.35) * k)) }, // (no dimming while the hall is still painting itself: living.js)
    { line: 'J1_2', sec: 7, wait: false }, // (the nurses in view: they are the nurturers of verse 2)
    { do: (S) => teachWalk(S) },
    { do: (S) => glance(S), wait: false },
    { do: (S) => S.tween(1.2, (k) => S.E.ui.ink?.((S.obj.hush ?? 0.35) * (1 - k))), wait: false },
    // (the bird's way: straight to the channel on the load's side, then over it, then to the load. Either channel,
    // crossed anywhere (the plank too), counts; if he finds the load first, by any way, the way is done. Proof's r02
    // stranger walked past a perch the story then waited for, and jumped where no single landing point counted)
    { do: (S) => S.obj.bird.flyTo(lip(S), 1.4), skipIf: taken },
    { do: (S) => teachJump(S, [['ch2near', 'ch2far'], ['ch1near', 'ch1far'], ['ch1far', 'ch1near']]) },
    { reach: 'ch2near', r: 1.6, route: ['ch1near', 'ch1far', 'ch2near'], jump: 'ch1far', placeRoute: ['ch2near'], skipIf: (S) => taken(S) || over(S, 'ch2near', 'ch2far') },
    { do: (S) => S.obj.bird.flyTo({ ...S.mark('bird2'), y: 0.45 }, 1.1), skipIf: taken },
    { reach: 'ch2far', r: 0.6, route: ['ch2near', 'ch2far'], jump: 'ch2far', skipIf: (S) => taken(S) || over(S, 'ch2near', 'ch2far') },
    { do: (S) => S.obj.bird.flyTo({ ...S.mark('load'), y: 0.7 }, 1.0), skipIf: taken },
    { act: 'load', route: ['loadNear'], placeRoute: ['takeStand'], skipIf: taken },
    // (then the bird goes ahead to the way out and waits there, his goal in sight; it flies off up as he comes)
    { do: (S) => birdToDoor(S), wait: false },
    { do: (S) => teachBack(S), wait: false }, // (the way back over the channel, shown: proof's phone stranger roamed the right floor)
    { line: 'J4_5', sec: 7, skipIf: (S) => S.obj.loadVerse }, // (if he took it without coming near first)
    { exit: 'out', placeRoute: [{ x: 4.18, z: -3.24 }, { x: 1.2, z: -3.24 }] },
  ],
};
const E_heroH = (S) => S.E.hero.height;
function taken(S) {
  return !!S.obj.hasLoad;
}

/* over the channel from mark a to mark b: anywhere along it, past its far lip, and up on the floor (not in the water) */
function over(S, a, b) {
  const A = S.mark(a), B = S.mark(b), h = S.E.hero;
  if (!A || !B) return false;
  const d = Math.hypot(B.x - A.x, B.z - A.z) || 1;
  const along = ((h.pos.x - A.x) * (B.x - A.x) + (h.pos.z - A.z) * (B.z - A.z)) / d;
  return along > d - 0.3 && h.pos.y > -0.15;
}

/* the bird's perch on the walkway lip of the load's channel, a little ahead of where he would stand */
function lip(S) {
  const A = S.mark('ch2near'), B = S.mark('ch2far');
  const d = Math.hypot(B.x - A.x, B.z - A.z) || 1;
  return { x: A.x + ((B.x - A.x) / d) * 0.25 - ((B.z - A.z) / d) * 0.5, y: 0.45, z: A.z + ((B.z - A.z) / d) * 0.25 + ((B.x - A.x) / d) * 0.5 };
}

/* the bird flies off and is gone: far off over the cloud it read as a small dark triangle over him, a marker (the
   judges, r08, P10; the lead: it goes) */
function birdAway(S) {
  const b = S.obj.bird;
  if (!b) return;
  b.flyTo({ ...S.mark('birdOff'), y: 3 }, 2.5);
  S.wait(0.9).then(() => (b.root.visible = false));
}

async function birdToDoor(S) {
  // first to the walkway's lip of the load's channel, in view from the right floor, until he is back over it
  if (over(S, 'ch2near', 'ch2far')) {
    await S.obj.bird.flyTo(lip(S), 1.2);
    await S.until(() => !over(S, 'ch2near', 'ch2far'));
  }
  const d = S.mark('door');
  if (!d) return birdAway(S);
  S.obj.bird.flyTo({ x: d.x, y: (d.y ?? 0) + 0.45, z: d.z + 1.2 }, 2.2);
  const h = S.E.hero;
  const stop = S.every(() => {
    if (Math.hypot(h.pos.x - d.x, h.pos.z - d.z - 1.2) < 4) (stop(), birdAway(S));
  });
  S.onLeave(() => S.obj.bird && (S.obj.bird.root.visible = false));
}

/* after the take, while he is still on the load's floor: the frame leans a moment to the way back, and "jump" stands
   over the channel (kept inside the window) until he is back over it */
function teachBack(S) {
  if (!over(S, 'ch2near', 'ch2far')) return;
  const E = S.E, sc = E.shotCam, v = new THREE.Vector3();
  const A = S.mark('ch2near'), B = S.mark('ch2far');
  if (sc?.lean && sc.toPixel) {
    const [px, py] = sc.toPixel((A.x + B.x) / 2, 0, (A.z + B.z) / 2);
    sc.lean([px, py], 0.5);
    S.wait(4).then(() => sc.lean?.(null));
  }
  let shown = null;
  const btn = () => document.getElementById('pp-jump');
  const stop = S.every(() => {
    const back = !over(S, 'ch2near', 'ch2far');
    if (back) {
      shown?.fade?.(0.5);
      btn()?.classList.remove('pp-call');
      return stop();
    }
    if (S.nearThing) return shown && (shown.remove?.(), (shown = null));
    v.set((A.x + B.x) / 2, E.hero.pos.y + 0.4, (A.z + B.z) / 2).project(E.camera);
    // (no words: "jump back" was read as how to leave (proof r05, the lead). The bird waits across the water at the
    // lip (birdToDoor) and the frame leans there; the jump button calls until he is over)
    if (!shown) (shown = true), S.def.jumps !== false && btn()?.classList.add('pp-call');
  });
}

/* on a narrow window (a phone held upright) the nurses stand outside the frame when he wakes: under the first verse the
   frame goes to them and comes back, so that he has seen where they are (the owner on a phone, 12-15: "i dont understand
   where he should go"). His first step ends it at once. */
function glance(S) {
  const E = S.E, sc = E.shotCam, A = S.mark('nurseA') || S.mark('load'), B = S.mark('nurseB') || A;
  if (!sc?.lean || !sc.toPixel || !sc.win || !A) return;
  S.wait(1.4).then(() => {
    // (the middle between the two women, at their waists)
    const [px, py] = sc.toPixel((A.x + B.x) / 2, (A.y ?? 0) + 0.9, (A.z + B.z) / 2);
    if (px > sc.win.x + sc.win.w * 0.1 && px < sc.win.x + sc.win.w * 0.9) return; // (they are in the window: a wide screen)
    const h = E.hero, from = { x: h.pos.x, z: h.pos.z }, st = S.mark('start');
    if (taken(S) || (st && Math.hypot(h.pos.x - st.x, h.pos.z - st.z) > 1)) return; // (he is on his way already)
    let on = true, stop = null;
    const end = () => on && ((on = false), sc.lean?.(null), stop?.());
    sc.lean([px, py], 1, null, { free: true });
    stop = S.every(() => Math.hypot(h.pos.x - from.x, h.pos.z - from.z) > 0.4 && end());
    S.wait(5).then(end); // (the frame takes some 2.5 s to come to them, eased)
  });
}

/* the first steps: a quiet mark under him, "walk" and the keys, gone once he has gone two metres */
function teachWalk(S) {
  const h = S.E.hero, from = { x: h.pos.x, z: h.pos.z };
  const touch = document.body.classList.contains('touch');
  const m = S.E.ui.mark?.('walk', { x: touch ? Math.max(70, innerWidth * 0.21) : innerWidth / 2, y: touch ? innerHeight - 225 : innerHeight * 0.86, /* (on glass: over the stick's ring) */ kind: 'task', call: true, key: { desk: 'W A S D', touch: touch ? 'the left thumb' : '' }, inSec: 0.8 });
  if (!m) return;
  // (and not before it has been up 8 s: a stranger who moves at once must still have had time to read it)
  const t0 = S.E.state.t;
  const stop = S.every(() => {
    // (and at once when another call comes, take or jump: one prompt at a time)
    if ((Math.hypot(h.pos.x - from.x, h.pos.z - from.z) > 2 && S.E.state.t - t0 > 8) || S.nearThing || S.obj.jumpShown) (stop(), m.fade?.(0.5));
  });
  S.obj.walkMark = m;
}

/* at a channel's lip, the first time: "jump" and its key, over the water between the two marks, until he has jumped
   (proof's stranger met the channel as an invisible wall, and nothing said jump there) */
function teachJump(S, pairs) {
  const E = S.E, h = E.hero, v = new THREE.Vector3();
  const J = S.jump;
  let shown = null, done = 0, bumps = 0, wasStill = false, lastJumps = J?.jumps ?? 0, want = true, lipAt = null, lipFrom = E.state.t;
  const btn = () => document.getElementById('pp-jump');
  const call = (on) => btn()?.classList.toggle('pp-call', on);
  const stop = S.every(() => {
    if (!J) return stop();
    if (J.jumps > lastJumps) ((lastJumps = J.jumps), (want = false), (bumps = 0), shown?.fade?.(0.6), (shown = null), call(false));
    if (taken(S)) return (shown?.fade?.(0.4), call(false), stop());
    // (walking into a lip and stopping there, three times: say it again)
    const mv = E.input.move?.();
    const atLip = pairs.some(([a]) => { const A = S.mark(a); return A && Math.hypot(h.pos.x - A.x, h.pos.z - A.z) < 0.9; });
    const still = atLip && (h.speed ?? 0) < 0.25 && (mv?.k ?? 0) > 0.05;
    if (still && !wasStill && !want && ++bumps >= 3) want = true;
    wasStill = still;
    // (and anywhere else along a channel, when he stands at its lip turned to the water: the marks are single points on
    // water 30 m long, and on a phone the owner met the rest of it as a wall, "u cant jump", 12-15. The same test as
    // story.js's for a gap to jump: no floor just ahead, and floor again beyond it)
    const fx = Math.sin(h.facing ?? 0), fz = Math.cos(h.facing ?? 0), nav = S.ch.nav, t = E.state.t;
    const L = (d) => nav?.locate?.(h.pos.x + fx * d, h.pos.z + fz * d, h.pos.y);
    const gapAhead = !J.air && !!nav?.locate && !L(0.6) && !!(L(1.6) || L(2.4) || L(3.2));
    if (!gapAhead) lipFrom = t;
    // (whoever has jumped once already, somewhere else, and now stands pushing at the water for a second: say it again)
    if (!want && gapAhead && t - lipFrom > 1 && (mv ? (mv.k ?? Math.hypot(mv.x ?? 0, mv.y ?? 0)) : 0) > 0.3) want = true;
    if (!want) return;
    let near = null;
    for (const [a, b] of pairs) {
      const A = S.mark(a), B = S.mark(b);
      if (A && B && Math.hypot(h.pos.x - A.x, h.pos.z - A.z) < 1.6) near = [A, B];
    }
    if (!near && !lipAt && t - lipFrom > 0.25) lipAt = [{ x: h.pos.x, z: h.pos.z }, { x: h.pos.x + fx * 2.4, z: h.pos.z + fz * 2.4 }];
    if (lipAt && (J.air || Math.hypot(h.pos.x - lipAt[0].x, h.pos.z - lipAt[0].z) > 1.3)) lipAt = null;
    if (!near && lipAt) near = lipAt;
    // (one prompt at a time: an act word ("take") puts the jump word away at once, not by a fade that runs into it)
    if (S.nearThing) {
      if (shown) (shown.remove?.(), (shown = null), call(false));
      return;
    }
    // (and not under a verse: the words of the poem first, then the key; proof saw "jump" beside him under J 1-2)
    if (E.ui.cardShowing && !shown) return;
    if (near) v.set((near[0].x + near[1].x) / 2, h.pos.y + 0.4, (near[0].z + near[1].z) / 2).project(E.camera);
    // (only with the water in the window: proof r05's phone stranger saw "jump" with nothing to jump over in view)
    if (near && (v.z > 1 || Math.abs(v.x) > 0.85 || Math.abs(v.y) > 0.85)) near = null;
    if (near && !shown) {
      call(true);
      S.obj.jumpShown = true;
      shown = E.ui.mark?.('jump', { x: (v.x * 0.5 + 0.5) * innerWidth, y: (-v.y * 0.5 + 0.5) * innerHeight, kind: 'task', call: true, key: { desk: 'F', touch: '' }, inSec: 0.5 });
    } else if (!near && shown) (shown.fade?.(0.5), (shown = null), call(false));
    done++;
  });
}

/* ───────── 1b the end of the hall ───────── */
const hallend = {
  name: 'hallend',
  wears: ['robe'],
  spawn: 'start',
  marks: {
    start: { x: 0, z: 1.5, facing: PI },
    steps: { x: 0, z: -8.6, facing: PI },
    forms: { x: 0, z: -24 },
    treasA: { x: -1.2, z: -9.4, facing: 0 },
    treasB: { x: 1.2, z: -9.4, facing: 0 },
    treasOff: { x: 0, z: -13.5 },
    gate: { x: 5.2, z: -3.0, facing: PI / 2 },
  },
  exits: { gate: { mark: 'gate', to: 'stair', r: 1.4 } },
  ground: { x: [-6, 6], z: [-10, 3], posts: pillars(-2, -8, 6, 4.2), tone: '#ddd3bd' },
  start: { heart: { on: false } },
  async setup(S) {
    // (the promise is special scenes' moment, scenes/promise.js: the forms' light, the robe lifted, the gold thread)
    const { promise } = await import('../scenes/promise.js');
    S.obj.P = promise(S.E, { scene: S.ch.scene, marks: S.ch.marks });
    S.onLeave(() => S.obj.P?.leave?.());
    // (the twin treasurers are in the painting itself and stay there: nobody walks up; PLAN.md section 11)
  },
  beats: [
    { reach: 'steps', r: 4.5 }, // (he stops where the promise stands him, nearer than its target's boy so as to be his size: 4.5 m short of the stop; special scenes' promise-foot)
    { lock: true },
    { do: (S) => S.obj.P.wake(), wait: false }, // ("let go" shows while the forms wake, not after: proof r03)
    { line: 'J9', sec: 6, wait: false },
    // one act of his own: he lets the robe go (SCRIPT.md: no one takes it; it is lifted from him)
    {
      do: (S) =>
        S.thing({
          id: 'robe',
          at: overHead(S),
          word: 'let go',
          radius: 3,
          facing: false,
          onAct: (th) => {
            th.enabled = false;
            S.obj.lifting = S.obj.P.lift();
          },
        }),
    },
    { act: 'robe' },
    { line: 'J10', sec: 5, wait: false },
    { do: (S) => S.obj.lifting },
    {
      do: async (S) => {
        await S.obj.P.write();
        import('../wear.js').then(({ wear }) => wear(S.E, 'heart', true)); // (the writing on his heart)
        S.heart.set({ on: true, bright: 1, pull: null });
      },
    },
    // the promise: he is free to walk the floor while it is written (the thread follows him; the gate waits for its end)
    { lock: false },
    // (while he stands, the covenant's first sentence only (J 12, and the pearl in the sea); he is free as its last part
    // shows, and the rest (J 14, J 15) comes on the stair, while he walks: the lead, 12-14, 40 s at most from his stop
    // to his release, three lines at most)
    { line: 'J12', sec: 5.5 },
    { line: 'W_sea', sec: 5.5, wait: false },
    // (and J 14, the robe he shall put on again, under the hanging robe: the promise's third and last line; the lead,
    // after r09. Queued after W_sea, he is free while it shows)
    { line: 'J14', sec: 6.5, wait: false },
    { do: (S) => S.obj.P.release() },
    { heart: { on: true, bright: 0.85, pull: 'gate' } },
    { exit: 'gate' },
  ],
};

/* ───────── 1c the stair and the gate ───────── */
const stair = {
  name: 'stair',
  place: 'stairdown', // (places A's descent, 16b-stairdown-2; the place `stair` is chapter 7's way up)
  spawn: 'start',
  marks: {
    start: { x: 0, z: 1.5, facing: PI },
    gateNear: { x: 0, z: -3.2, facing: PI },
    guideA: { x: -1.1, z: -6.2, facing: 0 },
    guideB: { x: 1.1, z: -6.2, facing: 0 },
    gate: { x: 0, z: -5.0, facing: 0 },
    aheadMid: { x: -0.6, z: -16 },
    aheadLow: { x: 0, z: -27.5 },
    mid: { x: 0, z: -14, facing: PI },
    behind: { x: 0.8, z: -9 },
    foot: { x: 0, z: -29.5, facing: PI },
  },
  exits: { down: { mark: 'foot', to: 'road', r: 1.6 } },
  ground: { x: [-4, 4], z: [-31, 3], steps: { z: [-28, -8], y: -6 }, tone: '#d3ccbc' },
  start: { heart: { on: true, bright: 0.85, pull: 'foot' }, carry: ['load'] },
  async setup(S) {
    S.ch.ground?.gate('stairgate', 0, -5.0, 0);
    // the guides wait at the gate turned to him (the cast's front looks, a_gate with the lantern, b_gate with the
    // staff); when they lead, the stair looks walk in their place (the judges read profiles at the gate as gatekeepers)
    // (sized against him as drawn, as the nurses: about 1.3 times his height on screen where he speaks to them)
    const cam = S.E.camera.position, gn = S.mark('gateNear');
    const dd = (p) => Math.hypot(p.x - cam.x, (p.y ?? 0) - cam.y, p.z - cam.z);
    const tallOf = (n) => Math.min(2.05, Math.max(1.7, S.E.hero.height * 1.3 * (gn ? dd(S.mark(n)) / dd(gn) : 1)));
    // (guide B a little shorter than the lantern-bearer, so the two never read as one shape: the cast, after r09)
    S.obj.guideTall = { guideA: tallOf('guideA'), guideB: tallOf('guideA') * 0.93 };
    const a = await S.cast.add({ id: 'guideA', who: 'guide', variant: 'a_stair', at: S.mark('guideA'), tallExact: S.obj.guideTall.guideA, face: 'hero' });
    // (guide B already turned to lead him down: his walking look, a step below on the path, facing down the stair; only
    // the lantern-bearer faces the boy. The cast's judges, r21, read two upright fronts either side as a gate watch)
    const bm = S.mark('guideB'), below = { x: (bm.x + 0) / 2, z: bm.z - 1.2 };
    const bAt = !S.ch.nav || S.ch.nav.locate?.(below.x, below.z, bm.y ?? 0) ? below : bm;
    const b = await S.cast.add({ id: 'guideB', who: 'guide', variant: 'b_stair', at: { ...bAt, facing: PI }, tallExact: S.obj.guideTall.guideB });
    b.face(null);
    b.place?.(bAt.x, bAt.z, PI);
    const gate = {};
    for (const [id, v, w] of [['guideA', 'a_gate', a]]) {
      try {
        const g = await S.cast.add({ id: id + '_gate', who: 'guide', variant: v, at: S.mark(id), tallExact: S.obj.guideTall[id] });
        if (g && !g.standin) (w.show(false), (gate[id] = g));
        else g?.show(false);
      } catch {}
    }
    S.obj.gate = gate;
    // (both kept wholly in the window while he comes to them and speaks: places A's margin is thin on the phone)
    S.E.shotCam?.hold?.([(gate.guideA ?? a).root, (gate.guideB ?? b).root]);
    // (the lantern-bearer's lamp hangs on his far side, away from the boy, who stands at his left: the front card
    // mirrored; places A, 12-10: the boy's shoulder hid it)
    {
      const gA = (gate.guideA ?? a).paper, hA = S.mark('guideA'), hS = S.mark('start');
      if (gA && gA.painted === 'front' && hS.x > hA.x) gA.side = -1;
    }
    // ("speak" just over the lantern-bearer's head: the judges saw it float in the sky)
    S.thing({ id: 'guide', at: (gate.guideA ?? a).root, top: S.obj.guideTall.guideA - 0.25, word: 'speak', radius: 4, facing: false });
    // (arriving beside them from the promise, the answer comes at once and nothing is asked: no "speak" over him while
    // the beat is already over; the lead after r09)
    if (nearGuides(S) < 4) S.obj.guide.enabled = false;
    // (the lead's rules, 12-10: they turn to him as he comes near; the first time, walking up to them begins it; if he
    // goes past them, they call him back: the lantern-bearer answers, the frame leans to them, the word shows)
    const hero = S.E.hero;
    let answered = false;
    const stopCall = S.every(() => {
      if (S.obj.spoken) return stopCall();
      const A = S.mark('guideA'), B = S.mark('guideB');
      const d = Math.min(Math.hypot(hero.pos.x - A.x, hero.pos.z - A.z), Math.hypot(hero.pos.x - B.x, hero.pos.z - B.z));
      if (d < 5 && !answered) {
        answered = true;
        for (const g of [gate.guideA ?? a, gate.guideB ?? b]) g.paper?.answer?.();
      } else if (d >= 6) answered = false;
    });
    // he still carries the load (a resume at this scene gives it back)
    if (!S.E.hero.root.getObjectByName('thing_load') && !S.E.hero.worn?.load) {
      const b = loadBundle();
      b.position.set(0, S.E.hero.height * 0.42, -0.22);
      b.scale.setScalar(0.62);
      S.E.hero.root.add(b);
      import('../wear.js').then(({ wear }) => wear(S.E, 'load')).then((ok) => ok && b.removeFromParent());
    }
  },
  beats: [
    // (the story listens from where the word shows (4.5 m), or once he is past them: a reach to 1.5 m came first, and
    // presses at the word did nothing; proof r08, the phone stranger)
    { reach: 'gateNear', r: 1.5, skipIf: (S) => nearGuides(S) < 4.5 || pastGuides(S) },
    // (the speak: by E/tap from 4.5 m, or begun by walking up to them (2 m), or, if he walks past them, begun anyway:
    // they come with him; the foot of the stair is never shut)
    { do: (S) => (S.obj.gateFrom = { x: S.E.hero.pos.x, z: S.E.hero.pos.z }) },
    // (walking up to them from any side, inside the 4 m where the word shows, begins it; the lead, 12-14)
    { act: 'guide', skipIf: (S) => (movedFrom(S) > 0.3 && nearGuides(S) < 4) || nearGuides(S) < 2 || pastGuides(S) },
    { do: (S) => ((S.obj.guide.enabled = false), (S.obj.spoken = true), S.cast.get('guideA').paper?.answer?.()) },
    // (and something follows at once: where to go, over the one who sets off down the stair)
    { do: (S) => pointOn(S, S.cast.get('guideB').root, 'follow') },
    // (verse 15, whole, while he walks down with them: no fragment stands alone (r09 D28); the lead after r09)
    { line: 'J15', sec: 6, wait: false },
    // (both guides go down with him, one each side and a little beyond him from the eye, never between him and us;
    // the window holds him alone: the lead after r09, D28-D31)
    {
      do: (S) => {
        gateToStair(S, 'guideA');
        S.E.shotCam?.hold?.(null);
        S.onLeave(flank(S, ['guideA', 'guideB'], { side: 0.9, away: 1.4 }));
      },
    },
    { exit: 'down' },
  ],
};

function nearGuides(S) {
  const h = S.E.hero.pos;
  return Math.min(...['guideA', 'guideB'].map((n) => S.mark(n)).map((m) => Math.hypot(h.x - m.x, h.z - m.z)));
}
function movedFrom(S) {
  const f = S.obj.gateFrom, h = S.E.hero.pos;
  return f ? Math.hypot(h.x - f.x, h.z - f.z) : 0;
}
function pastGuides(S) {
  return S.E.hero.pos.z < Math.min(S.mark('guideA').z, S.mark('guideB').z) - 1.5;
}

/* a guide leaves the gate: his front look goes, his stair look (the one that walks) takes his place */
function gateToStair(S, id) {
  const g = S.obj.gate?.[id];
  if (!g) return;
  g.show(false);
  S.cast.get(id).show(true);
}

export default { n: 1, title: 'The House of the East', scenes: [hall, hallend, stair] };
