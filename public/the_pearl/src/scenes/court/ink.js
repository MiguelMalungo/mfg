/*
 * The court's living ink (court.js): its pieces cut from the paint kit (court/*.png, made by court/cut.py: blots,
 * strokes, paper and the gold sheets, only moved; round 2's standin/court-*.png for the dishes, steam, mat and lids) laid on
 * the painting as cards that face the painter's eye or lie on the floor, the veil that drains and darkens the court's
 * own painting, a warm haze, and the sleep (ink bleeding in, mist, the waking). Everything made here is tagged (userData.court) and taken out again by
 * dispose().
 *
 * One set of uniforms is shared by everything of the court's at once: `sat` (the colour left, 1 as painted) and
 * `tone` (a multiplier: dimmer, warmer, cooler), so the dishes and jars drain with the painting they stand in.
 */
import * as THREE from 'three/webgpu';
import { texture, uv, uniform, vec2, vec3, vec4, mix, dot, float, positionLocal, clamp, exp, smoothstep } from 'three/tsl';
import { paint } from '../kit.js';

const DIR = 'src/scenes/standin/';
const FILES = ['dishes', 'steam', 'mat'];
const CUT = 'src/scenes/court/';
/**
 * What each moment needs, and only that (round 4: a phone's WebGL lost its device at the feast's taste, play's bot run;
 * each moment loads its own pieces, once a page, and gives back its materials and shapes as it drops them).
 */
const NEED = {
  // (the targets, 12-10: t_feast, the feast's table and dishes; t_scroll and t_table, the waking's letter on the floor
  // and the low table with the lantern; fleck2..5, the small lights its writing lifts off as. Cut from the targets
  // themselves, court/cut.py targets())
  // (feast round 1 of 2, 12-14 late: t_feast cut by the table's own dark, t_plates / t_plates_e its plates in ink and
  // wash, whole and eaten; the service carries one of them to the steps below the throne: no jar, broom, tray or dust)
  feast: ['dishes', 'mat', 'table', 't_feast', 't_plates_e', 't_glow', 't_stones'],
  service: ['dishes', 'mat', 'table', 't_feast', 't_plates', 't_plates_e', 't_stones'],
  undoing: ['t_silk', 't_table', 't_lantern', 'fleck2', 'fleck3', 'fleck4', 'fleck5'],
};
const cache = {};
const E_STANDIN = { on: false }; // (the stand-in stage's veil hazes with the mist at the feast too)

/** The court's textures for one moment (part: 'feast' | 'service' | 'undoing'; none: all), loaded once a page. */
export async function loadInk(part = null) {
  const want = part ? NEED[part] : [...new Set(Object.values(NEED).flat())];
  const CUTS = want.filter((n) => !FILES.includes(n));
  await Promise.all([
    ...FILES.filter((n) => want.includes(n)).map(async (n) => {
      if (cache[n]) return;
      const t = (await paint(`${DIR}court-${n}.png`)) ?? (await paint(`${DIR}court-${n}.png?again`)); // (once more: a file mid-sync)
      if (!t) throw new Error(`court: ${n} would not load`);
      cache[n] = t;
    }),
    ...CUTS.map(async (n) => {
      if (cache[n]) return;
      const t = (await paint(`${CUT}${n}.png`)) ?? (await paint(`${CUT}${n}.png?again`));
      if (!t) throw new Error(`court: ${n} would not load`);
      cache[n] = t;
    }),
  ]);
  if (!cache.mist && (part !== 'feast' || E_STANDIN.on)) {
    const m = await paint('assets/paint/mist.png', { repeat: true });
    if (m) cache.mist = m;
  }
  // (the sleep's sheet is numbers, not colour: read as stored; mirrored where a wide screen runs past its side)
  if (cache.sleep && cache.sleep.colorSpace !== THREE.NoColorSpace) {
    cache.sleep.colorSpace = THREE.NoColorSpace;
    cache.sleep.wrapS = cache.sleep.wrapT = THREE.MirroredRepeatWrapping;
    cache.sleep.needsUpdate = true;
  }
  return cache;
}

const LUM = vec3(0.2126, 0.7152, 0.0722);

/**
 * makeInk(E, shot): the court's things for one run of a moment. shot is kit.shotOf(E).
 */
export async function makeInk(E, shot, part = null) {
  E_STANDIN.on = !!E.chapter.backdrop?.material?.map;
  const T = await loadInk(part);
  const scene = E.chapter.scene;
  const U = { sat: uniform(1), tone: uniform(new THREE.Color(1, 1, 1)) };
  const made = [];
  const mats = [];
  const geos = [];
  // Where a thing goes: through E.ink when the engine has it (under: ink on the painting, below him; stand: what he
  // passes before or behind; over: over everything), else into the chapter's own scene, as before
  const add = (o, layer = null) => {
    o.userData.court = true;
    if (layer && typeof E.ink?.[layer] === 'function') E.ink[layer](o);
    else scene.add(o);
    made.push(o);
    return o;
  };
  const eyeQ = shot.cam.quaternion.clone();

  /**
   * An ink material from a texture: drained by U.sat, toned by U.tone; part = [u0, v0, u1, v1] of the texture. Its
   * shown share, as a stroke is drawn or dries (round 4): `rev` shows it from its left end to rev (0..1: being
   * drawn), `tail` takes it away again from its left end (drying), `mid` shows it from its middle out (unrolling).
   */
  function mat(tex, { part = null, additive = false, op = 1, tint = [1, 1, 1], own = true } = {}) {
    const opU = uniform(op);
    const tintU = uniform(new THREE.Color(...tint));
    const satU = uniform(1); // the thing's own colour (a tasted dish loses its own)
    const revU = uniform(1.2);
    const tailU = uniform(-0.2);
    const midU = uniform(1.2);
    const uvN = part ? uv().mul(vec2(part[2] - part[0], part[3] - part[1])).add(vec2(part[0], 1 - part[3])) : uv();
    const t = texture(tex, uvN);
    const lum = dot(t.rgb, LUM);
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    const graded = mix(vec3(lum), t.rgb, own ? U.sat.mul(satU) : satU).mul(own ? U.tone : vec3(1)).mul(tintU);
    m.colorNode = graded;
    const u0 = uv().x;
    // (smoothstep's edges always rising: a falling pair is undefined on the GPU)
    const shown = float(1).sub(smoothstep(revU.sub(0.05), revU.add(0.015), u0))
      .mul(smoothstep(tailU.sub(0.015), tailU.add(0.05), u0))
      .mul(float(1).sub(smoothstep(midU.sub(0.02), midU.add(0.01), u0.sub(0.5).abs().mul(2))));
    m.opacityNode = t.a.mul(opU).mul(shown);
    if (additive) m.blending = THREE.AdditiveBlending;
    else {
      // (it writes its own depth where its ink is: a painted scene's picture lays the air with distance by depth, and
      // ink with none of its own would take the distance of the painting behind it and go to paper)
      m.alphaTest = 0.04;
      m.depthWrite = true;
    }
    m.userData = { op: opU, tint: tintU, sat: satU, rev: revU, tail: tailU, mid: midU };
    mats.push(m);
    return m;
  }

  /** A card standing on the floor at p (its foot at p), w x h metres, facing the painter's eye. foot: share of the card below its standing line. */
  function stand(m, p, w, h, foot = 0, order = 1, layer = 'stand') {
    const g = new THREE.PlaneGeometry(w, h);
    g.translate(0, h / 2 - foot * h, 0);
    geos.push(g);
    const o = new THREE.Mesh(g, m);
    o.position.copy(p);
    o.quaternion.copy(eyeQ);
    o.renderOrder = order;
    o.frustumCulled = false;
    return add(o, layer);
  }
  /**
   * A card that shows at the painting's own pixels [x0, y0, x1, y1] (a piece of a target, laid where the target has
   * it), d metres ahead of the painter's eye: what stands nearer passes before it, what stands farther behind.
   */
  function card(m, px, d, order = 1, layer = 'stand') {
    const [W, H] = shot.size;
    const o = shot.card(px[0] / W, px[1] / H, px[2] / W, px[3] / H, d, m);
    geos.push(o.geometry);
    o.renderOrder = order;
    o.frustumCulled = false;
    return add(o, layer);
  }
  /** A card lying flat on the floor, centred at p, w across and d deep. */
  function lie(m, p, w, d, order = 0, layer = 'under') {
    const g = new THREE.PlaneGeometry(w, d);
    g.rotateX(-Math.PI / 2);
    geos.push(g);
    const o = new THREE.Mesh(g, m);
    o.position.copy(p);
    o.position.y += 0.012;
    o.renderOrder = order;
    o.frustumCulled = false;
    return add(o, layer);
  }
  /** A point that can be acted on (E.usable needs an object). */
  function anchor(p) {
    const o = new THREE.Object3D();
    o.position.copy(p);
    add(o);
    o.updateMatrixWorld(true);
    return o;
  }

  const texs = [];

  /* ───────── the veil: the court's own painting again, drained, darkened, toned, hazed ───────── */
  // (laid just in front of the painting the scene shows; where the scene's painting is a card (the stand-in stage,
  // E.chapter.backdrop), its own texture; else the painting by its address). The warm haze is in it: the painting's
  // own darks lifted toward a warm brown, most on the floor, in the drifting shapes of a real mist (paint/mist.png),
  // so it has no edge of its own.
  const veil = { sat: uniform(1), tone: uniform(new THREE.Color(1, 1, 1)), mesh: null };
  const haze = { op: uniform(0), drift: uniform(0) };
  {
    // (only over a painting drawn as a card in the scene: the stand-in stage. A painted scene's picture draws its
    // painting itself, behind the scene, and the court's tone is then laid through the picture's own grading: court.js)
    const bd = E.chapter.backdrop;
    const map = bd?.material?.map ?? null;
    if (map) {
      const dist = bd ? shot.project(bd.getWorldPosition(new THREE.Vector3())).d * 0.97 : E.camera.far * 0.8;
      const base = bd?.material?.color ? bd.material.color.clone() : new THREE.Color(1, 1, 1);
      const t = texture(map);
      const lum = dot(t.rgb, LUM);
      let col = mix(vec3(lum), t.rgb, veil.sat).mul(veil.tone).mul(vec3(base.r, base.g, base.b));
      if (T.mist) {
        const q = uv();
        const m1 = texture(T.mist, q.mul(vec2(1.1, 0.5)).add(vec2(haze.drift, 0.02))).a;
        const m2 = texture(T.mist, q.mul(vec2(2.3, 0.7)).add(vec2(haze.drift.mul(-1.6), 0.1))).a;
        const low = clamp(float(0.78).sub(q.y).div(0.6), 0, 1); // (v from the bottom: most on the floor, none in the roof)
        const k = haze.op.mul(low.mul(0.9).add(0.1)).mul(m1.mul(0.6).add(m2.mul(0.4)).mul(0.7).add(0.3));
        col = mix(col, vec3(0.56, 0.45, 0.32).mul(veil.tone), clamp(k, 0, 0.6));
      }
      const m = new THREE.MeshBasicNodeMaterial({ depthWrite: false, fog: false });
      m.colorNode = col;
      mats.push(m);
      const card = shot.card(0, 0, 1, 1, dist, m);
      geos.push(card.geometry);
      card.renderOrder = -9;
      card.frustumCulled = false;
      add(card);
      veil.mesh = card;
      veil.dist = dist;
    }
  }

  /* ───────── the sleep: ink bleeding in from the edges, mist over it; waking as the mist thins in torn patches ───────── */
  // A quad in clip space over the whole picture (any size, whatever the camera does). Nothing in it is drawn by code:
  // court/sleep.png (cut.py) carries, for each point, when the ink arrives there (R: K10's blots, their darkest
  // first), the ink's own grey there (G), and when the mist thins there on waking (B: K03's clouds, frayed by the
  // blots' rims). With the edge's nearness it gives the order: the dark bleeds in from the screen's sides and spreads
  // as the blots spread, a darker rim where its wet front stands. shut 0..1: how far the ink has come; cover: how
  // much of the court still shows through it (the first second); wash: the grey mist (assets/paint/mist.png) drifting
  // over the dark; open 0..1: the waking. The gold thread (court/thread.png) is drawn out along the middle by seam.
  const sleep = { shut: uniform(0), open: uniform(0), cover: uniform(1), aspect: uniform(1), seam: uniform(0), drift: uniform(0), wash: uniform(0), mesh: null, thread: null, set: () => {} };
  if (T.sleep && T.thread && NEED[part]?.includes("sleep")) { // (round 5, the targets: no moment asks for it now)
    const p = positionLocal;
    const x = p.x;
    const y = p.y;
    const q = vec2(x.add(1).mul(0.5), float(1).sub(y.add(1).mul(0.5)));
    const asp = sleep.aspect;
    const sheetUV = vec2(q.x.mul(asp).mul(0.5).add(0.04), q.y.mul(0.96).add(0.02));
    const sh = texture(T.sleep, sheetUV);
    const dx = q.x.min(float(1).sub(q.x)).mul(asp);
    const dy = q.y.min(float(1).sub(q.y));
    const dEdge = dx.min(dy).div(asp.min(1).mul(0.5)).clamp(0, 1).sqrt();
    const ord = dEdge.mul(0.62).add(sh.r.mul(0.38));
    const s = sleep.shut.mul(1.08).sub(0.04);
    const inked = smoothstep(ord.sub(0.035), ord.add(0.005), s);
    const rim = inked.mul(float(1).sub(smoothstep(ord.add(0.005), ord.add(0.07), s)));
    // (linear values: the ink near black, its own blooms a little lighter; the wet front darker still)
    let col = vec3(0.006, 0.0055, 0.005).add(vec3(0.014, 0.0125, 0.011).mul(sh.g.mul(sh.g))).mul(float(1).sub(rim.mul(0.55)));
    if (T.mist) {
      const xa = x.mul(asp);
      const q1 = texture(T.mist, vec2(xa.mul(0.073).add(sleep.drift.mul(0.35)), y.mul(0.12).add(0.5))).a;
      const q2 = texture(T.mist, vec2(xa.mul(0.061).sub(sleep.drift.mul(0.6)).add(0.37), y.mul(0.1).add(0.47))).a;
      const w = smoothstep(0.25, 0.75, q1.mul(q2.mul(0.8).add(0.2))).mul(sleep.wash);
      col = mix(col, vec3(0.07, 0.068, 0.064), w.mul(0.6));
    }
    // waking: what is still shut turns to mist, and opens where the mist is thinnest first
    const o = sleep.open.mul(1.1).sub(0.05);
    const woke = smoothstep(sh.b.sub(0.04), sh.b.add(0.012), o);
    col = mix(col, vec3(0.1, 0.097, 0.092).mul(sh.b.mul(0.6).add(0.7)), sleep.open.mul(2.2).clamp(0, 1).mul(0.7));
    const a = inked.mul(sleep.cover).mul(float(1).sub(woke));
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: true, depthTest: false, fog: false });
    m.alphaTest = 0.02; // (its depth only where its ink is: near the eye, so no air is laid on it)
    m.vertexNode = vec4(x, y, 0.02, 1);
    m.colorNode = col;
    m.opacityNode = a;
    mats.push(m);
    const geo = new THREE.PlaneGeometry(2, 2, 1, 1);
    geos.push(geo);
    const mesh = new THREE.Mesh(geo, m);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1000;
    mesh.visible = false;
    add(mesh, 'over');
    sleep.mesh = mesh;
    // the gold thread across the middle: a strip in clip space, 0.7 of the screen's width at most, drawn from its left
    // end along its own length by seam (0..1), going as the mist thins
    {
      const th = T.thread;
      const tAsp = th.image.width / th.image.height;
      const g2 = new THREE.PlaneGeometry(2, 2, 1, 1);
      geos.push(g2);
      const u2 = uv();
      const wClip = uniform(0.62);
      sleep.wClip = wClip;
      const hClip = wClip.div(tAsp).mul(asp).mul(1.6);
      const t2 = texture(th, u2);
      const reveal = float(1).sub(smoothstep(sleep.seam.mul(1.08).sub(0.06), sleep.seam.mul(1.08).add(0.01), u2.x));
      const m2 = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false });
      m2.vertexNode = vec4(x.mul(wClip), y.mul(hClip).add(0.04), 0.01, 1);
      m2.colorNode = t2.rgb.mul(1.05);
      m2.opacityNode = t2.a.mul(reveal).mul(float(1).sub(sleep.open.mul(2.5)).clamp(0, 1));
      mats.push(m2);
      const tm = new THREE.Mesh(g2, m2);
      tm.frustumCulled = false;
      tm.renderOrder = 1001;
      tm.visible = false;
      add(tm, 'over');
      sleep.thread = tm;
    }
    /** shut: how far the ink has come (0 none, 1 all); open: how far he has woken (0 none, 1 all). */
    sleep.set = (shut, open = sleep.open.value) => {
      sleep.shut.value = shut;
      sleep.open.value = open;
      sleep.aspect.value = innerWidth / Math.max(1, innerHeight);
      sleep.wClip.value = sleep.aspect.value < 1 ? 0.92 : 0.62;
      mesh.visible = shut > 0.001 && open < 0.999;
      sleep.thread.visible = mesh.visible && sleep.seam.value > 0.001 && open < 0.4;
    };
  }

  return {
    T,
    U,
    veil,
    haze,
    sleep,
    mat,
    stand,
    lie,
    card,
    anchor,
    add,
    /** Everything laid so far (the waking's plate hides them all while it shows, then gives them back). */
    made,
    /** Takes one thing out again, and gives back its shape and material (nothing is left on the GPU till the end). */
    drop(o) {
      if (!o) return;
      o.removeFromParent();
      const i = made.indexOf(o);
      if (i >= 0) made.splice(i, 1);
      if (o.geometry) {
        o.geometry.dispose();
        const g = geos.indexOf(o.geometry);
        if (g >= 0) geos.splice(g, 1);
      }
      if (o.material && !made.some((q) => q.material === o.material)) {
        o.material.dispose();
        const m = mats.indexOf(o.material);
        if (m >= 0) mats.splice(m, 1);
      }
    },
    get count() {
      return made.length;
    },
    dispose() {
      for (const o of made) o.removeFromParent();
      made.length = 0;
      for (const t of texs) t.dispose();
      texs.length = 0;
      for (const m of mats) m.dispose();
      for (const g of geos) g.dispose();
      mats.length = geos.length = 0;
    },
  };
}
