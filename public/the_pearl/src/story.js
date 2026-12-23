/*
 * The story's spine. A chapter (chapters/ch1.js ...) is an ordered list of scenes. A scene is a place by name (its
 * json and GLB in assets/places/, opened by the engine's place loader, chapters/place.js), its people, and its beats:
 * things that happen in order. Leaving by the scene's way out opens the next scene. Progress is saved at each scene
 * (save.js: `pearl.save.v1`, or `pearl.save.test` with ?test) and the game resumes there.
 *
 * A scene, in a chapter file:
 *   { name: 'hall',                         the place's name, and the chapter's name in the engine
 *     marks: { name: { x, z, y?, facing? } },   for the test ground; a place's json `marks` win when it has them all
 *     spawn: 'start',                       a mark
 *     exits: { out: { mark: 'door', to: 'hallend', r: 1.4 } },
 *     ground: { ... },                      the test ground's layout (ground.js), while the place has not landed
 *     start: { heart: { ... } },            how things stand when the scene begins (so a resume needs no replay)
 *     setup: async (S) => {},               people, things, birds (S below)
 *     beats: [ ... ] }
 *
 * Beats, in order (each is reached, then done):
 *   { line: 'J1', sec, wait }       a line of the poem (texts.js), shown as his own voice; waits while it shows
 *                                   unless wait: false
 *   { own: 'id', sec, wait }        one of our own lines
 *   { reach: 'mark', r, route: ['m1', 'm2'], jump: 'm2' }   wait until he reaches a mark (route and jump are for
 *                                   the bot: the way there, and the leg to jump on)
 *   { act: 'id' }                   wait until the thing `id` (made in setup with S.thing) has been used
 *   { walk: 'who', to: 'mark' | ['m1', ...], run, wait }    a figure walks
 *   { heart: { ... } }              heart.set
 *   { lock: true | false }          his hands off or on
 *   { wait: seconds }
 *   { do: async (S) => {} }         anything else, in code
 *   { special: 'feast', ... }       a special scene (web/src/scenes/<name>.js, the special-scenes session):
 *                                   `await mod.default(S, beat)`
 *   { exit: 'out' }                 the way out opens; wait until he takes it; the next scene opens
 *
 * S, the scene handle (also given to special scenes): E, ch, def, mark(name), lock(on), wait(sec), until(fn),
 * reach(mark, r), line(id, sec), own(id, sec), heart, act, cast, audio, jump, thing(o), onAct(fn), obj (things made
 * by setup, by name), save(k, v), skipping.
 *
 * Address: the plain address plays the story from the title (or resumes). ?story&at=<scene>&beat=<n> starts a scene
 * at a beat (the beats before are done at once). Without ?story, ?at=<place> opens the bare place, as before (the
 * looks session's tools). ?ground=test forces the test ground, ?ground=place the place.
 *
 * Debug: __g.story (state(), go(scene), beat, log, S).
 */
import * as THREE from 'three/webgpu';
import { makeNav } from './nav.js';
import { POEM, OWN } from './texts.js';
import { buildGround } from './ground.js';
import { makeAct } from './act.js';
import { makeHeart } from './heart.js';
import { makeCast } from './cast.js';
import { wear, wearUpdate } from './wear.js';
import { ahead } from './ahead.js';

const NOMOVE = { x: 0, y: 0, mode: 'run', k: 0 };

/** The files in a folder of the dev server, from its listing (SimpleHTTPRequestHandler); [] if there is none. */
async function listing(dir) {
  try {
    const r = await fetch(dir, { cache: 'no-cache' });
    if (!r.ok) return [];
    const html = await r.text();
    return [...html.matchAll(/href="([^"?#/]+\/?)"/g)].map((m) => decodeURIComponent(m[1]));
  } catch {
    return [];
  }
}

let jumpFit = null; // (the jump moves, fitted once)

/* The hour for things laid on the picture that the look does not tone yet (paper figures, paper.js): a colour to
 * multiply them by. Every E.tone(name) call sets it, and so does a scene's own hour on arrival. */
const HOURS = { night: [0.44, 0.48, 0.6], dawn: [1.0, 0.86, 0.78] };
function hourOf(E, name) {
  const h = HOURS[name];
  E.hourTint = h ? new E.THREE.Color(...h) : null;
  if (typeof E.tone === 'function' && !E.tone._hour) {
    const was = E.tone;
    E.tone = Object.assign((n, sec) => (hourOf(E, n), was(n, sec)), { _hour: true });
  }
}

export async function makeStory(E, chapters, opts = {}) {
  const params = E.params;
  const order = [];
  for (const c of chapters) for (const s of c.scenes) order.push({ ...s, chapter: c.n, chapterTitle: c.title });
  const byName = Object.fromEntries(order.map((s) => [s.name, s]));
  const top = await listing('assets/');
  // a place counts once its file and its model are both there (a json may land before its glb is built)
  const placeFiles = await listing('assets/places/');
  const places = new Set(placeFiles.filter((f) => f.endsWith('.json') && placeFiles.includes(f.slice(0, -5) + '.glb')).map((f) => f.slice(0, -5)));
  const castFiles = top.includes('cast/') ? await listing('assets/cast/') : [];

  const act = makeAct(E);
  // a press with nothing near to take it hastens the line being read
  act.onPress(() => !act.near && E.ui.hasten?.());
  const heart = makeHeart(E);
  const story = {
    order,
    started: !!opts.started,
    scene: null,
    beat: -1,
    goal: null,
    log: [],
    S: null,
    audio: opts.audio ?? null,
    ended: false,
    onEnd: null,
    act,
    heart,
  };

  /* the touch buttons (ui.js), once for the whole game */
  let J = null; // the jump of the scene in force
  const touch = E.ui.touch?.({ onActDown: () => act.touch(true), onActUp: () => act.touch(false), onJump: () => J?.request() });

  /* the hands while a scene runs: locked, or his own */
  let locked = false;
  let savedMove = null;
  const hands = {
    on() {
      if (savedMove) return;
      savedMove = E.input.move;
      E.input.move = () => (locked || !story.started ? NOMOVE : savedMove());
      act.attach();
      E.ui.wordMode?.(true);
    },
    off() {
      if (savedMove) E.input.move = savedMove;
      savedMove = null;
      act.detach();
      E.ui.wordMode?.(false);
    },
  };

  async function fitJumpOnce() {
    if (!jumpFit) {
      const { fitJump } = await import('./sleepers/jump.js');
      const heroUrl = params.get('hero') === 'standin' ? 'assets/standin/hero.glb' : 'assets/practice/hero.glb'; // (as the engine: the prince unless ?hero=standin)
      jumpFit = fitJump(E, heroUrl).catch((e) => (console.warn('story: the jump move was not fitted', e), null));
    }
    return jumpFit;
  }

  /* ───────── a scene as an engine chapter ───────── */
  function sceneChapter(def) {
    const ch = { name: def.name, story: true, scene: null, blocks: [], spawn: { x: 0, z: 0, facing: Math.PI }, light: null, walkMesh: null };
    let base = null; // the place's own chapter (place.js), when the scene stands in its place
    let floor = null; // the walk floor (nav.js)
    let ground = null; // the test ground (ground.js), when it does not
    let marks = { ...(def.marks || {}) };
    Object.defineProperty(ch, 'nav', {
      get: () => (J?.air && J.scene === def.name ? J.airNav : floor),
      set: (v) => void (floor = v), // (a moment may hand him a floor of its own for a while: the spiral's path)
      enumerable: true,
    });

    ch.load = async () => {
      const force = params.get('ground');
      let info = null;
      const pname = def.place || def.name; // (two scenes may stand in one place: the court by day and by night)
      ch.placeName = pname;
      if (force !== 'test' && places.has(pname)) {
        const mod = await import('./chapters/place.js');
        info = await mod.readPlaceInfo(pname);
        const exitMarks = new Set(Object.values(def.exits || {}).map((e) => e.mark));
        const need = Object.keys(def.marks || {}).filter((k) => !exitMarks.has(k) || !(info?.exits));
        const have = info?.marks && typeof info.marks === 'object' ? info.marks : {};
        const missing = need.filter((k) => !have[k]);
        if (info && (force === 'place' || !missing.length)) {
          base = mod.default(E, pname, info);
          await base.load();
          for (const [k, val] of Object.entries(base)) if (!['load', 'enter', 'update', 'leave', 'nav', 'name'].includes(k)) ch[k] = val;
          floor = base.nav;
          ch.info ??= info; // (the place's file, for what reads it: the chase's lights and marks)
          marks = { ...marks, ...have };
          // its ways out may carry their own spots; its channels and gaps (`pits`) set back one who falls in
          const exits = Array.isArray(info.exits) ? info.exits : Object.entries(info.exits || {}).map(([name, e]) => ({ name, ...e }));
          for (const e of exits) {
            const own = def.exits?.[e.name];
            const at = Number.isFinite(e.x) ? e : Array.isArray(e.at) ? { x: e.at[0], z: e.at[2] } : e.at; // (some files give the spot as `at`, an object or [x, y, z])
            if (own && Number.isFinite(at?.x) && Number.isFinite(at?.z) && !marks[own.mark]) marks[own.mark] = { x: at.x, z: at.z };
          }
          ch.pits = Array.isArray(info.pits) ? info.pits : [];
        } else if (info) console.info(`story: ${def.name} plays on test ground until its json has the marks ${missing.join(', ')}`);
      }
      // a scene whose place is not there yet but whose moment has a stand-in stage (scenes/stage.js, the special
      // scenes session's): the painting as a card, the painter's eye, a flat walk round the painted figure's spot
      if (!base && def.stage && force !== 'test') {
        const { makeStage, STAGES } = await import('./scenes/stage.js');
        if (STAGES[def.stage]) {
          base = makeStage(E, { ...STAGES[def.stage], ...(def.stageOpts || {}), name: def.name, sign: 'STAND-IN STAGE: THE PLACE IS NOT BUILT YET' });
          await base.load();
          for (const [k, val] of Object.entries(base)) if (!['load', 'enter', 'update', 'leave', 'nav', 'name', 'ground'].includes(k)) ch[k] = val;
          floor = base.nav;
          ch.stage = def.stage;
          marks = { ...(def.stageMarks || marks) }; // (a stage's ground stands round the painted figure's spot, 0 0)
        }
      }
      if (!base) {
        ground = buildGround(def.ground || { x: [-6, 6], z: [-30, 4] });
        ch.scene = ground.scene;
        ch.blocks = ground.blocks;
        ch.walkMesh = ground.walk;
        ch.light = ground.light;
        floor = makeNav(ground.walk);
        ch.ground = ground;
        ch.gates = {};
        for (const [name, ex] of Object.entries(def.exits || {})) {
          const m = marks[ex.mark];
          if (m) ch.gates[name] = ground.gate(name, m.x, m.z, m.facing ?? 0);
        }
      }
      ch.marks = marks;
      // the painter's eye, for the special moments (scenes/README.md: { painting, size, eye, target, fovH }); a
      // place's chapter may give it already, else it is read from the place's file (on the test ground too, whose
      // marks are the file's own)
      if (!ch.shot && info?.shot) ch.shot = shotFrom(info);
      // (the window never leaves the painting, on any screen: no run past its foot (the phone's slice showed a torn
      // edge and a grey slab under the controls, r09 P4-P6); and he is found at once: the frame closes in until he
      // stands a sixth of its height (D4's closeness). The lead, after r09; a scene may still say its own `window`)
      // (since the lead's second word after r09: on a desk the frame is the painting. The whole of it while he is in
      // the near ground, closing slowly as he goes deep, never past 0.75 of it, so the roof, its drips and the opening
      // stay; a place file's own window keeps its own numbers. A tall screen keeps the slice to the painting's foot)
      if (ch.shot) {
        const w0 = ch.shot.window || {};
        const tallScreen = innerHeight > innerWidth;
        ch.shot.window = tallScreen
          ? { ...w0, foot: 0, tall: Math.max(w0.tall ?? 0.12, 1 / 6), close: Math.min(w0.close ?? 0.55, 0.3), ...(def.window || {}) }
          : { ...w0, foot: 0, close: w0.close ?? 0.75, tall: w0.tall ?? 0.12, ...(def.window || {}) };
      }
      const sp = marks[def.spawn] || base?.spawn || { x: 0, z: 0, facing: Math.PI };
      ch.spawn = { x: sp.x, z: sp.z, facing: sp.facing ?? Math.PI, ...(sp.y != null ? { y: sp.y } : {}) };
      ch.floors = (await import('./sleepers/floor.js')).makeFloors(floor);
    };

    let S = null;
    ch.enter = async (from) => {
      await base?.enter?.(from);
      if (ground) E.ui.banner('TEST GROUND, NOT THE GAME’S LOOK');
      // after the letter he stands 8% taller (chapter 4's end), whichever scene the story starts from
      // what he has on in this scene, whichever scene the story starts from (Egypt's dress from its shore to his
      // stripping it off in chapter 6)
      E.ui.cardTone?.(def.words ?? 'dark'); // (the poem's ink for this scene's ground: 'light' at night)
      hourOf(E, def.words === 'light' ? 'night' : null); // (paper figures take the hour: paper.js)
      for (const n of def.wears || []) wear(E, n, true);
      for (const n of def.bare || []) wear(E, n, false);
      // the promise written on his heart (hallend) is there in every scene after it; the pearl in his hand from the
      // coils (chapter 5) home; the robe from the father's house is off once he has let it go
      const at = order.indexOf(def), of = (n) => order.findIndex((d) => d.name === n);
      if (of('hallend') >= 0 && at > of('hallend')) wear(E, 'heart', true);
      if (of('coils') >= 0 && at > of('coils') && !(def.wears || []).includes('pearl')) wear(E, 'pearl', true);
      if (of('hallend') >= 0 && at > of('hallend') && !(def.wears || []).includes('robe')) wear(E, 'robe', false);
      if (def.grown && !story.grown) {
        story.grown = true;
        E.hero.root.scale.setScalar(1.08);
      }
      story.scene = def.name;
      story.beat = -1;
      E.save.set('scene', def.name);
      hands.on();
      locked = false;
      document.body.classList.remove('pp-held');
      act.clear();
      // the jump, from the first scene on (the chasers session's, used as it is)
      const { makeJump } = await import('./sleepers/jump.js');
      // a place's channels and broken places (`pits` in its json) are gaps to the jump: air he may jump over, with
      // no floor beneath (a fall sets him back where he jumped from: jump.js)
      const gaps = (ch.pits || []).map((p) => {
        const wx = p.x[1] - p.x[0], wz = p.z[1] - p.z[0];
        const alongX = wx < wz;
        return { x: (p.x[0] + p.x[1]) / 2, z: (p.z[0] + p.z[1]) / 2, across: alongX ? Math.PI / 2 : 0, len: alongX ? wx : wz, wide: alongX ? wz : wx };
      });
      // a scene's own broken places in its place, from a take-off mark to a landing mark (the road's two gaps)
      if (!ground)
        for (const g of def.gaps || []) {
          const a = marks[g.from], b = marks[g.to];
          if (!a || !b) continue;
          const dx = b.x - a.x, dz = b.z - a.z;
          gaps.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, across: Math.atan2(dx, dz), len: Math.hypot(dx, dz) * (g.share ?? 1.0), wide: g.wide ?? 3 });
        }
      J = makeJump(E, { nav: floor, floors: ch.floors, gaps });
      J.scene = def.name;
      E.ui.jumps?.(false); // (a new scene: the button waits for J.near, or a jump call)
      J.floors = ch.floors; // (what the chasers' makeChase reads: the floors, and the walk floor)
      J.walk = floor;
      fitJumpOnce().then((fit) => {
        if (!fit || J?.scene !== def.name) return;
        for (const k of ['stand', 'run']) if (fit[k]) J.setClip(fit[k].clip, fit[k], k === 'run');
      });
      S = makeS(ch, def, marks);
      story.S = S;
      if (def.start?.heart) heart.set(def.start.heart);
      if (ground && def.start?.heart?.pull && marks[def.start.heart.pull]) heart.set({ pull: marks[def.start.heart.pull] });
      if (def.start?.heart?.pull && marks[def.start.heart.pull]) heart.set({ pull: marks[def.start.heart.pull] });
      const au = story.audio;
      au?.air?.(def.sound?.air ?? 0.4);
      au?.water?.(def.sound?.water ?? 0);
      au?.drone?.(def.sound?.drone ?? 0);
      // (each level its song, each place its share of it: audio.js. A visit's first place asks for it once the title is up
      // (main.js, E.late): it cannot sound before the first press, and its 2 MB kept a phone waiting for the title)
      (E.late ?? ((f) => f()))(() => au?.song?.(def.chapter, def.name));
      opening(S);
      await def.setup?.(S);
      // (from here on the next place comes, while he plays this one; a visit's first place: once the title is up)
      (E.late ?? ((f) => f()))(() => story.scene === def.name && ahead.here(def.name, order[at + 1]?.name));
      edgeWords(S);
      if (S.cast.standins) E.ui.banner(ground ? 'TEST GROUND, NOT THE GAME’S LOOK · STAND-IN FIGURES' : 'STAND-IN FIGURES, NOT FOR JUDGING');
      const from0 = E.params.get('at') === def.name && params.has('beat') && !story.beatTaken ? Math.max(0, +params.get('beat') || 0) : 0;
      if (from0) story.beatTaken = true;
      run(S, from0);
    };
    ch.update = (dt) => {
      base?.update?.(dt);
      if (!S) return;
      // (a painting holding the frame (a moment's plate): our marks go while it holds; ui.js's CSS, the lead)
      if (document.body.classList.contains('pp-plate') !== !!E.momentHold) document.body.classList.toggle('pp-plate', !!E.momentHold);
      if (J) {
        // (a scene may forbid the jump for good: `noJump` on its def, or S.noJump set in its setup (the coils: the path is
        // the only ground there is; this line had switched it back on every step, special scenes / places B)
        J.enabled = !locked && story.started && !S.noJump && !S.def.noJump;
        J.update(dt);
      }
      // (the jump button on glass only while a jump has a use: the chasers' J.near, a gap's edge within 3 m, a crawler
      // awake within 4 m, or in the air; it goes half a second after)
      // (since 12-15 the button is there whenever he may jump, in every chapter: the owner, after playing chapter 1 on a
      // phone, "u cant jump". It had shown only by a gap, and in chapter 1 only within 1.6 m of one mark on a 30 m channel)
      E.ui.jumpNear?.(!!J?.enabled, dt);
      pits(dt);
      steps();
      S._tick(dt);
      act.update(dt);
      heart.update(dt);
      S.cast.update(dt);
      wearUpdate(E); // (what he wears takes his pose: after he has moved)
      def.update?.(S, dt);
      figureBox();
    };
    ch.leave = (to) => {
      for (const f of S?._leaving || []) f();
      base?.leave?.(to);
      E.ui.banner(null);
      S?._kill();
      S?.cast.dispose();
      S = null;
      act.clear();
      J?.dispose?.();
      if (J) J.air = false;
      J = null;
      E.hero.model.rotation.set(0, 0, 0);
      E.hero.model.position.set(0, 0, 0);
      if (!byName[to]) hands.off();
    };

    /* the test ground's channels: one who falls in is set back on the near side */
    let inPit = 0;
    function pits(dt) {
      const list = ground?.pits || ch.pits || [];
      const h = E.hero;
      const p = !J?.air && list.find((q) => h.pos.x > q.x[0] && h.pos.x < q.x[1] && h.pos.z > q.z[0] && h.pos.z < q.z[1] && h.pos.y < (q.floorY ?? -q.depth) + 0.2);
      if (!p) return void (inPit = 0);
      inPit += dt;
      if (inPit > 0.6) {
        inPit = 0;
        const m = marks[p.back];
        if (m) window.__g.tp(m.x, m.z, m.facing ?? h.facing);
        story.falls = (story.falls || 0) + 1;
      }
    }
    return ch;
  }

  /* footsteps: at each footfall of his walk or run cycle (hero.phase passes 0 and 0.5) */
  let lastPh = 0;
  function steps() {
    const h = E.hero;
    const ph = h.phase % 0.5;
    if (h.speed > 0.3 && !(J?.air) && ph < lastPh) story.audio?.step?.(byName[story.scene]?.floor || 'stone', Math.min(1, h.speed / 3));
    lastPh = ph;
  }

  /* where the figure is on screen, for the words to keep off him */
  const v = new THREE.Vector3();
  function figureBox() {
    if (!E.ui.figure) return;
    const h = E.hero;
    const r = E.canvas.getBoundingClientRect();
    const toScreen = (y) => {
      v.set(h.pos.x, h.pos.y + y, h.pos.z).project(E.camera);
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height, z: v.z };
    };
    const a = toScreen(0);
    const b = toScreen(h.height * 1.05);
    if (a.z > 1 || b.z > 1) return E.ui.figure(null);
    const hgt = Math.max(8, a.y - b.y);
    E.ui.figure({ x: a.x - hgt * 0.3, y: b.y, w: hgt * 0.6, h: hgt });
    // (and the others, a few times a second: their boxes from their own size)
    if (!E.ui.figures || (figTick = (figTick + 1) % 6)) return;
    const list = [];
    for (const p of story.S?.cast?.all || []) {
      const o = p.root;
      if (!o?.visible || !o.parent) continue;
      figBox.setFromObject(o);
      if (figBox.isEmpty()) continue;
      const cx = (figBox.min.x + figBox.max.x) / 2, cz = (figBox.min.z + figBox.max.z) / 2;
      v.set(cx, figBox.min.y, cz).project(E.camera);
      if (v.z > 1) continue;
      const fx = r.left + ((v.x + 1) / 2) * r.width, fy = r.top + ((1 - v.y) / 2) * r.height;
      v.set(cx, figBox.max.y, cz).project(E.camera);
      const hy = r.top + ((1 - v.y) / 2) * r.height, fh = Math.max(8, fy - hy);
      list.push({ x: fx - fh * 0.28, y: hy, w: fh * 0.56, h: fh });
    }
    E.ui.figures(list);
  }
  let figTick = 0;
  const figBox = new THREE.Box3();

  /* ───────── the scene handle ───────── */
  function makeS(ch, def, marks) {
    let alive = true;
    const waiters = [];
    const riders = [];
    const t = () => E.state.t;
    const S = {
      E,
      ch,
      def,
      story,
      heart,
      act,
      audio: story.audio,
      obj: {},
      skipping: false,
      get jump() {
        return J;
      },
      get alive() {
        return alive;
      },
      mark(name) {
        const m = marks[name];
        if (!m) throw new Error(`scene ${def.name}: no mark "${name}"`);
        return m;
      },
      lock(on) {
        locked = !!on;
        // (the touch stick goes while his hands are off: it sat over him and the stair through the promise's held beats)
        document.body.classList.toggle('pp-held', locked);
      },
      until(fn) {
        if (S.skipping || fn()) return Promise.resolve();
        return new Promise((resolve) => waiters.push({ fn, resolve }));
      },
      wait(sec) {
        const t0 = t();
        return S.until(() => t() - t0 >= sec);
      },
      /** fn(k) for k from 0 to 1 over `sec` game seconds (eased); at once while skipping. */
      async tween(sec, fn) {
        if (S.skipping) return void fn(1);
        const t0 = t();
        const step = () => {
          const k = Math.min(1, (t() - t0) / sec);
          fn(k * k * (3 - 2 * k));
          return k >= 1;
        };
        step();
        await S.until(step);
      },
      reach(name, r = 1.2) {
        const m = S.mark(name);
        // (on his feet: a mark passed over in mid-jump is not yet reached)
        return S.until(() => !S.jump?.air && Math.hypot(E.hero.pos.x - m.x, E.hero.pos.z - m.z) < r);
      },
      async line(id, sec = 5.5, wait = true) {
        const line = POEM[id] || OWN[id];
        if (!line) throw new Error(`no line "${id}" in texts.js`);
        if (S.skipping) return;
        E.ui.card(line, sec);
        if (!wait) return;
        await S.until(() => E.ui.cardShowing === line);
        // (its reading time, or less when a press hastens it)
        await S.until(() => E.ui.cardShowing !== line);
      },
      own(id, sec = 4, wait = true) {
        return S.line(id, sec, wait);
      },
      /** The thing whose word shows now, if any (one prompt at a time: a chapter's own calls give way to it). */
      get nearThing() {
        return act.near;
      },
      thing(o) {
        // (someone to speak to: the word shows from several steps off, whichever way he faces; the lead, 12-10)
        if (o.word === 'speak') o = { ...o, radius: Math.max(o.radius ?? 1.6, 4), facing: false };
        const th = act.thing({ ...o, at: typeof o.at === 'string' ? S.mark(o.at) : o.at });
        th.used = 0;
        const fn = o.onAct;
        th.onAct = (x) => {
          th.used++;
          fn?.(x, S);
        };
        S.obj[o.id] = th;
        return th;
      },
      onAct(fn) {
        return act.onPress(fn);
      },
      save(k, val) {
        E.save.set(k, val);
      },
      _leaving: [],
      /** fn() when the scene is left (before anything else is put away). */
      onLeave(fn) {
        S._leaving.push(fn);
      },
      /** fn(dt) every step while the scene runs; returns stop(). */
      every(fn) {
        riders.push(fn);
        return () => {
          const i = riders.indexOf(fn);
          if (i >= 0) riders.splice(i, 1);
        };
      },
      _tick(dt) {
        for (const r of [...riders]) if (alive) r(dt);
        for (let i = waiters.length - 1; i >= 0; i--) {
          if (!alive) break;
          if (waiters[i].fn()) waiters.splice(i, 1)[0].resolve();
        }
      },
      _kill() {
        alive = false;
        waiters.length = 0;
        riders.length = 0;
      },
    };
    S.cast = makeCast(E, { scene: ch.scene, nav: ch.nav ? { nearest: (...a) => ch.nav.nearest(...a) } : null, have: castFiles });
    return S;
  }

  /* ───────── the beats ───────── */
  const goalOf = (S, b0) => {
    // (a place may need another way there than the test ground: placeRoute and placeJump, for the bot)
    const b = !S.ch.ground && (b0.placeRoute || b0.placeJump) ? { ...b0, route: b0.placeRoute ?? b0.route, jump: b0.placeJump ?? b0.jump } : b0;
    const pos = (name) => {
      if (typeof name === 'object' && name) return { x: name.x, z: name.z };
      const m = S.ch.marks[name];
      return m ? { x: m.x, z: m.z } : null;
    };
    if (b.reach) return { type: 'reach', mark: b.reach, ...pos(b.reach), r: b.r ?? 1.2, route: (b.route || []).map((n, i) => ({ mark: typeof n === 'string' ? n : `p${i}`, ...pos(n) })), jump: b.jump ?? null };
    if (b.act) {
      const th = S.obj[b.act];
      const at = th?.at?.isObject3D ? th.at.getWorldPosition(new THREE.Vector3()) : th?.at;
      return { type: 'act', thing: th?.id ?? b.act, x: at?.x, z: at?.z, hold: th?.hold ?? 0, route: (b.route || []).map((n, i) => ({ mark: typeof n === 'string' ? n : `p${i}`, ...pos(n) })) };
    }
    if (b.exit) {
      const ex = S.def.exits?.[b.exit];
      return { type: 'exit', exit: b.exit, mark: ex?.mark, ...pos(ex?.mark), r: ex?.r ?? 1.4, route: (b.route || []).map((n, i) => ({ mark: typeof n === 'string' ? n : `p${i}`, ...pos(n) })), jump: b.jump ?? null };
    }
    if (b.special) return { type: 'special', name: b.special, ...(S.goal?.() || {}) };
    if (b.line || b.own || b.wait || b.walk || b.do) return { type: 'watch' };
    return { type: 'none' };
  };

  async function run(S, from) {
    await S.until(() => story.started);
    // the first words wait for the picture: the engine fades the scene in once its enter is done (no line over black)
    const t0 = E.state.t;
    await S.until(() => (!E.state.busy && (E.picture?.u?.fade?.value ?? 1) > 0.9 && !E.ui.veiled) || E.state.t - t0 > 4);
    // (the chapter's name, once its first room is in and the paper has lifted: from the change of scene it came while
    // the paper was still up, and the first chapter's never came at all; the r09 phone stranger saw only "3 · egypt")
    {
      const k = order.findIndex((o) => o.name === S.def.name);
      if (k >= 0 && from === 0 && (k === 0 || order[k - 1].chapter !== order[k].chapter)) {
        const o = order[k];
        E.ui.toast?.(`${o.chapter} · ${(o.chapterTitle || '').toLowerCase()}`, 4);
      }
    }
    const beats = S.def.beats || [];
    for (let i = 0; i < beats.length; i++) {
      if (!S.alive) return;
      const b = beats[i];
      story.beat = i;
      S.skipping = i < from;
      story.goal = goalOf(S, b);
      story.log.push({ scene: S.def.name, beat: i, kind: story.goal.type, t: +E.state.t.toFixed(2), skipped: S.skipping });
      // (a beat with skipIf also ends the moment it comes true: the hall's way is done once the load is taken by any way)
      if (!b.skipIf?.(S)) await (b.skipIf ? Promise.race([doBeat(S, b), S.until(() => b.skipIf(S))]) : doBeat(S, b));
      if (S.skipping && b.reach) {
        const m = S.mark(b.reach);
        window.__g.tp(m.x, m.z, m.facing ?? E.hero.facing);
      }
    }
    S.skipping = false;
  }

  async function doBeat(S, b) {
    if (b.line) return S.line(b.line, b.sec ?? 5.5, b.wait !== false);
    if (b.own) return S.own(b.own, b.sec ?? 4, b.wait !== false);
    if (b.wait) return S.wait(b.wait);
    if (b.lock != null) return S.lock(b.lock);
    if (b.heart) {
      const o = { ...b.heart };
      if (typeof o.pull === 'string') o.pull = S.mark(o.pull);
      return heart.set(o);
    }
    if (b.reach) return S.reach(b.reach, b.r ?? 1.2);
    if (b.act) {
      const th = S.obj[b.act];
      if (!th) throw new Error(`scene ${S.def.name}: no thing "${b.act}"`);
      if (S.skipping) return void th.onAct(th);
      const n0 = th.used;
      // (someone to speak to: the first time, walking up to them is enough to begin; the lead, 12-10)
      const wp = new THREE.Vector3();
      const from = { x: E.hero.pos.x, z: E.hero.pos.z };
      const walkedUp = () => {
        if (th.word !== 'speak' || th.enabled === false) return false;
        // (he must have walked: arriving in a scene beside them is not walking up to them)
        if (Math.hypot(E.hero.pos.x - from.x, E.hero.pos.z - from.z) < 0.5) return false;
        const p = th.at?.isObject3D ? th.at.getWorldPosition(wp) : th.at;
        if (!p || Math.hypot(E.hero.pos.x - p.x, E.hero.pos.z - p.z) > 1.6) return false;
        th.onAct(th);
        return true;
      };
      return S.until(() => th.used > n0 || walkedUp());
    }
    if (b.walk) {
      const p = S.cast.get(b.walk);
      const to = (Array.isArray(b.to) ? b.to : [b.to]).map((n) => S.mark(n));
      if (S.skipping) return void p.place(to.at(-1).x, to.at(-1).z, to.at(-1).facing);
      const go = p.path(to, { run: b.run, speed: b.speed });
      if (b.wait !== false) await go;
      return;
    }
    if (b.do) {
      const p = b.do(S);
      if (b.wait === false) return;
      return p;
    }
    if (b.special) {
      // the special-scenes session's moments (scenes/README.md): `await mod[fn](E, o)`; the feast takes and the
      // letter gives back through the heart
      if (S.skipping) return b.skip?.(S);
      // a moment not there yet: its stand-in (b.missing), said once in the console
      if (!(await listing('src/scenes/')).includes(`${b.special}.js`)) {
        console.info(`story: scenes/${b.special}.js is not there yet: a stand-in plays`);
        return (b.missing || b.skip)?.(S);
      }
      const mod = await import(`./scenes/${b.special}.js`);
      const fn = typeof b.fn === 'function' ? b.fn : mod[b.fn || 'play'] || mod.default; // (a function: a later part)
      // a moment that offers things (its debug.target) shows the bot where to go; one that counts raw presses
      // (b.pass: the letter's undoing) gets them straight
      S.goal = () => {
        const own = b.goal?.(S, mod);
        if (own) return own;
        const t = mod.debug?.target;
        if (t) return { type: 'act', x: t.x, z: t.z, r: 0.6, route: [], word: t.word, table: mod.debug?.table ?? null, boxes: mod.debug?.tables ?? [] };
        return b.pass ? { type: 'press', route: [] } : { route: [] }; // (press: it wants the act key, wherever he is)
      };
      // (the word on the act button while the moment asks for its press: the beat's own `word`, else 'act')
      if (b.pass) act.pass(true, () => { const g = S.goal?.(); return g?.type === 'press' && g.now !== false ? b.word || 'act' : null; });
      try {
        const r = await fn(E, { ...(b.opts || {}), take: (w) => heart.take(w), give: (w) => heart.give(w, b.pull ? S.mark(b.pull) : undefined) });
        S.result = r;
        return r;
      } finally {
        S.goal = null;
        act.pass(false);
      }
    }
    if (b.exit) {
      const ex = S.def.exits?.[b.exit];
      if (!ex) throw new Error(`scene ${S.def.name}: no exit "${b.exit}"`);
      S.ch.gates?.[b.exit]?.open(true);
      // (a way out is the whole edge the painting leads on through, not a small circle in a wide edge (the lead, 12-10:
      // proof's phone stranger walked the hall's left side to its far end, 3.6 m from the mark, and met an invisible
      // wall). So: within r of the mark, or anywhere within `edge` m of it (4 by default) where he walks into the end of
      // the floor, with no floor on across it (a gap to jump is not an end))
      const m = S.mark(ex.mark), R = ex.edge ?? Math.max(4, (ex.r ?? 1.4) * 2.5), nav = S.ch.nav;
      const h = E.hero;
      // (stopped while pushing, by the floor's end or by the frame's edge (the painting ends), not at a gap to jump)
      let ox = h.pos.x, oz = h.pos.z;
      const endAhead = () => {
        const held = Math.hypot(h.pos.x - ox, h.pos.z - oz) < 0.25; // (held: within 0.25 m of where the push began)
        if (!held) (ox = h.pos.x), (oz = h.pos.z);
        if (!nav?.locate || !held) return false;
        const mv = E.input.move?.();
        if (!mv || (mv.k ?? Math.hypot(mv.x, mv.y)) < 0.3) return false;
        const fx = Math.sin(h.facing ?? 0), fz = Math.cos(h.facing ?? 0);
        const L = (d) => nav.locate(h.pos.x + fx * d, h.pos.z + fz * d, h.pos.y);
        return !(!L(0.6) && (L(1.5) || L(2.5) || L(3.5)));
      };
      // (the place's exit of the same name and way, else the one to the same next scene (Sarbug's is 'on' in its file,
      // 'egypt' here); never one to another scene)
      const xs = Array.isArray(S.ch.exits) ? S.ch.exits.filter((e) => !e.trigger && typeof e.has === 'function') : [];
      const pe = xs.find((e) => e.name === b.exit && (e.to === ex.to || ex.sameEdge)) ?? xs.find((e) => e.to === ex.to) ?? null;
      let pushed = 0, lastT = E.state.t;
      // (one who stands at the way out already as the beat begins (set there by a moment, or put there by a test) leaves
      // only once he walks on: the road's look back is 0.6 m from its tip, and the scene went at once (places B, 12-14))
      const x0 = h.pos.x, z0 = h.pos.z;
      let walked = !m || Math.hypot(x0 - m.x, z0 - m.z) >= (ex.r ?? 1.4), walkPush = 0;
      await S.until(() => {
        const dt = E.state.t - lastT;
        lastT = E.state.t;
        if (S.jump?.air || !m) return false;
        walked ||= Math.hypot(h.pos.x - x0, h.pos.z - z0) > 0.3;
        // (or he pushes on into the edge he stands at: at the court's bay edge the heart's pull had brought him there
        // already, and the floor's end held him; he pressed on and nothing came, the bot's whole game run)
        if (!walked) {
          const mv = E.input.move?.();
          walkPush = mv && (mv.k ?? Math.hypot(mv.x, mv.y)) > 0.3 ? walkPush + dt : 0;
          walked = walkPush > 0.35;
        }
        if (!walked) return false;
        const d = Math.hypot(h.pos.x - m.x, h.pos.z - m.z);
        if (d < (ex.r ?? 1.4)) return true;
        // (the place's own way out, where its file holds the whole edge (place.js exitsOf: a box or the painting's pixels))
        if (pe?.has?.(h.pos)) return true;
        pushed = endAhead() && d < R ? pushed + dt : 0;
        return pushed > 0.35;
      });
      if (!S.alive) return;
      return story.next(ex.to);
    }
  }

  /** From one scene to the next. A name with no scene ends the story so far. */
  story.next = async (to) => {
    const cur = byName[story.scene];
    const nxt = byName[to];
    story.log.push({ scene: story.scene, exit: to, t: +E.state.t.toFixed(2) });
    if (!nxt) {
      story.ended = true;
      E.save.set('scene', null);
      return story.onEnd?.(to);
    }
    if (cur && nxt.chapter !== cur.chapter) E.save.set('chapterReached', nxt.chapter);
    // (the last frame held over the new scene while it comes, then dissolved into it: no black between scenes; where
    // the picture cannot be read back, the engine's own fade)
    const held = (await E.ui.holdFrame?.()) ?? false;
    const went = await E.go(to, held ? { instant: true } : {});
    if (held) E.ui.releaseFrame(went ? 1.4 : 0.05);
  };

  /** Registers every scene as a chapter of the engine (under its place's name). */
  story.register = () => {
    for (const def of order) E.add(def.name, async () => ({ default: () => sceneChapter(def) }));
  };
  story.first = order[0]?.name;
  story.resumeAt = () => {
    const s = E.save.get('scene', null);
    return s && byName[s] ? s : null;
  };
  story.begin = () => {
    story.started = true;
  };
  story.state = () => ({
    scene: story.scene,
    chapter: byName[story.scene]?.chapter ?? null,
    beat: story.beat,
    beats: byName[story.scene]?.beats?.length ?? 0,
    goal: story.S?.goal ? { ...story.goal, ...story.S.goal() } : story.goal, // (a special moment's own target, live)
    started: story.started,
    ended: story.ended,
    // (a special moment holds him through its own kit, E.momentHold: told here so the bot and proof know; special scenes)
    locked: locked || !!E.momentHold || !!E.heldStill, // (E.heldStill: a moment holds his feet; E.momentHold: a plate holds the frame)
    held: !!E.heldStill || !!E.momentHold,
    ground: E.chapter?.ground ? 'test' : E.chapter?.story ? 'place' : null,
    standins: story.S?.cast.standins ?? 0,
    falls: story.falls || 0,
    jump: J ? { air: J.air, jumps: J.jumps, fell: J.fell ?? 0, gaps: (J.gaps || []).map((g) => ({ x: g.x, z: g.z, ux: g.ux, uz: g.uz, hl: g.hl, hw: g.hw })), pits: (E.chapter?.ground?.pits || []).map((p) => ({ x: p.x, z: p.z })) } : null,
    heart: heart.state(),
    act: act.state(),
    // the ways out of the scene he is in (for the robots)
    exits: Object.entries(byName[story.scene]?.exits || {}).map(([name, ex]) => {
      const m = E.chapter?.marks?.[ex.mark];
      return { name, to: ex.to, x: m?.x ?? null, z: m?.z ?? null, r: ex.r ?? 1.4 };
    }),
  });
  /** Every beat of every scene, in the story's order (for the robots: "not reached, in order"). */
  Object.defineProperty(story, 'plan', {
    get: () => story.order.flatMap((o) => o.beats.map((b, i) => ({ chapter: o.chapter, scene: o.name, beat: i, kind: Object.keys(b).find((k) => !['wait', 'sec', 'r', 'route', 'jump', 'skip', 'skipIf', 'opts', 'fn'].includes(k)) }))),
  });
  story.touch = touch;
  /**
   * For the robots only (never the game): a way over the walk floor from where he stands to (x, z), as points a
   * step apart, keeping `clear` metres from its edges and out of `boxes` ({ x, z, hx, hz }) (a grid search; null when
   * there is none).
   */
  story.pathTo = (x, z, o = {}) => {
    // (a seat by a table may lie closer to an edge than a comfortable berth: then a narrower one)
    for (const clear of [o.clear ?? 0.3, 0.18, 0.08]) {
      const p = pathOnce(x, z, { ...o, clear });
      if (p) return p;
    }
    return null;
  };
  const pathOnce = (x, z, { step = 0.25, clear = 0.3, margin = 4, boxes = [] } = {}) => {
    const nav = E.chapter?.nav;
    if (!nav?.locate) return null;
    const h = E.hero.pos;
    const x0 = Math.min(h.x, x) - margin, z0 = Math.min(h.z, z) - margin;
    const W = Math.ceil((Math.abs(h.x - x) + 2 * margin) / step) + 1, H = Math.ceil((Math.abs(h.z - z) + 2 * margin) / step) + 1;
    const cell = (i, j) => [x0 + i * step, z0 + j * step];
    const ok = new Int8Array(W * H).fill(-1);
    const free = (i, j) => {
      const k = j * W + i;
      if (ok[k] < 0) {
        const [cx, cz] = cell(i, j);
        const inBox = boxes.some((b) => Math.abs(cx - b.x) < b.hx + clear && Math.abs(cz - b.z) < b.hz + clear); // (things kept out by their own code: a moment's tables)
        ok[k] = !inBox && [[0, 0], [clear, 0], [-clear, 0], [0, clear], [0, -clear]].every(([a, b]) => nav.locate(cx + a, cz + b, h.y)) ? 1 : 0;
      }
      return ok[k] === 1;
    };
    const at = (px, pz) => [Math.round((px - x0) / step), Math.round((pz - z0) / step)];
    const [si, sj] = at(h.x, h.z), [ti, tj] = at(x, z);
    const prev = new Int32Array(W * H).fill(-1);
    const q = [sj * W + si];
    prev[q[0]] = q[0];
    let found = -1;
    for (let qi = 0; qi < q.length && found < 0; qi++) {
      const k = q[qi], i = k % W, j = (k - i) / W;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
        const ni = i + di, nj = j + dj;
        if (ni < 0 || nj < 0 || ni >= W || nj >= H) continue;
        const nk = nj * W + ni;
        if (prev[nk] >= 0) continue;
        // (the goal itself may sit by an edge: it need not be clear)
        const goal = Math.abs(ni - ti) <= 1 && Math.abs(nj - tj) <= 1;
        // (he may stand at an edge himself: the first steps away need only floor under them)
        const nearStart = Math.hypot(ni - si, nj - sj) <= 3 && !!nav.locate(...cell(ni, nj), h.y);
        if (!goal && !nearStart && !free(ni, nj)) continue;
        prev[nk] = k;
        if (goal) {
          found = nk;
          break;
        }
        q.push(nk);
      }
    }
    if (found < 0) return null;
    const pts = [];
    for (let k = found; k !== prev[k]; k = prev[k]) {
      const i = k % W;
      const [px, pz] = cell(i, (k - i) / W);
      pts.push({ x: +px.toFixed(2), z: +pz.toFixed(2) });
    }
    return pts.reverse().filter((_, n, a) => n % 3 === 2 || n === a.length - 1);
  };
  return story;
}

/** A place file's painter's eye in the special moments' form (the files spell it in two ways so far). */
function shotFrom(info) {
  const s = info.shot;
  const v = (a) => (Array.isArray(a) ? a : [a.x, a.y, a.z]);
  return {
    ...s, // (the file's own keys as they are: kit.shotOf reads fov_h and the lens shift itself)
    painting: s.painting ?? info.painting,
    size: s.size ?? info.size,
    eye: v(s.eye),
    target: v(s.target),
    fovH: s.fovH ?? s.fov_h_deg ?? s.horizontal_fov_deg,
    shift: s.shift ?? [s.shift_x ?? 0, s.shift_y ?? 0],
    fov_h: s.fov_h ?? s.fovH ?? s.fov_h_deg ?? s.horizontal_fov_deg,
  };
}

/* On a desk, a scene begins a little closer on him (0.75 of the painting) and eases out to its own window in about
   two seconds, so the eye is led to him; on a tall screen no opening view (the lead's second word after r09). A lean
   of the scene's own in that time wins. */
function opening(S) {
  const E = S.E, sc = E.shotCam, size = S.ch.shot?.size;
  if (!sc?.lean || !sc.snap || !size || S.def.opening === false || innerHeight > innerWidth) return;
  if (!sc._counted) {
    const lean = sc.lean;
    sc.lean = (...a) => ((sc._leanN = (sc._leanN || 0) + 1), lean(...a));
    sc._counted = true;
  }
  const h = E.hero.pos, p = sc.toPixel?.(h.x, h.y + 0.8, h.z);
  if (!p || !Number.isFinite(p[0])) return;
  sc.lean([p[0], p[1]], 1, 0.75);
  const n = sc._leanN;
  const c = E.canvas;
  sc.snap(E.hero, c?.clientWidth && c.clientHeight ? c.clientWidth / c.clientHeight : innerWidth / innerHeight);
  S.wait(0.4).then(() => S.alive && sc._leanN === n && sc.lean(null));
}

/* An edge of the walk that is not a way out: when he walks into it a moment, its reason in our own small lettering at his
   feet (the place's `turn_` marks, each an `edge` segment and a `why`, or its `turn_back` list by side), so he is
   turned back by something he can see, not stopped by nothing (the lead, 12-10). The words after the colon only:
   "the ledge's lip: below it only cloud" shows "below it only cloud". */
function edgeWords(S) {
  const E = S.E, h = E.hero, info = S.ch.info || {};
  // (since 12-14 no words at an edge: the lead, after proof's phone stranger read "the picture ends there" and "no way
  // in but the road" as notes for the builder. One small brush stroke in the game's ink at his feet, pointing the way:
  // toward what the story waits on now, else where the heart pulls. The place files' `why` lines stay unread)
  void info;
  const fwd = new E.THREE.Vector3(), gv = new E.THREE.Vector3();
  const wayOf = () => {
    const g = S.story?.goal;
    if (g && Number.isFinite(g.x) && Number.isFinite(g.z) && ['reach', 'act', 'exit'].includes(g.type)) return g;
    const p = S.heart?.state?.()?.pull;
    return p && Number.isFinite(p.x) ? p : null;
  };
  let pushed = 0, lastT = E.state.t, quietTill = 0, shown = null, px = h.pos.x, pz = h.pos.z;
  // (and where he has stood or wandered about 8 s with no step nearer the goal, the same stroke points to it, and goes
  // once he heads that way: the lead after the r09 phone stranger, "no goal was ever shown" on Egypt's shore)
  // (since 12-15, the owner on a phone in the hall, "i dont understand where he should go": it comes after 3 s, not 8,
  // under a verse too, and stays by him, turning with the way, until he heads there; and what the story waits on is
  // marked where it lies, while it is in the window, by an open brush ring on the ground)
  let bestD = Infinity, since = E.state.t, wayKey = '', guiding = null, ring = null, ringSince = E.state.t, offFrame = false;
  const rv = new E.THREE.Vector3(), rv2 = new E.THREE.Vector3();
  const ringOff = () => ring && (ring.fade(0.4), (ring = null));
  const goalRing = (way, d, t) => {
    const g = S.story?.goal;
    if (way !== g || d < 2.4 || t - ringSince < 1.2) return ringOff(); // (the story's own goal, not the heart's pull)
    const y = (S.ch.marks?.[g.mark]?.y ?? h.pos.y) + 0.03;
    rv.set(way.x, y, way.z).project(E.camera);
    if (!(rv.z < 1) || Math.abs(rv.x) > 0.93 || rv.y > 0.86 || rv.y < -0.8) return ringOff();
    const M = E.camera.matrixWorld.elements;
    const rl = Math.hypot(M[0], M[1], M[2]) || 1;
    rv2.set(way.x + (M[0] / rl) * 0.55, y + (M[1] / rl) * 0.55, way.z + (M[2] / rl) * 0.55).project(E.camera);
    const r = Math.max(10, Math.min(46, Math.abs(rv2.x - rv.x) * 0.5 * innerWidth));
    // (a circle on the floor, seen from the painting's eye: as flat as the eye looks level)
    const k = Math.max(0.22, Math.min(0.75, Math.abs(M[9]) / (Math.hypot(M[8], M[9], M[10]) || 1)));
    ring ||= ringMark();
    ring.move((rv.x * 0.5 + 0.5) * innerWidth, (-rv.y * 0.5 + 0.5) * innerHeight, r, k);
  };
  const point = (way) => {
    fwd.set(h.pos.x, h.pos.y + 0.4, h.pos.z).project(E.camera);
    const hx = (fwd.x * 0.5 + 0.5) * innerWidth, hy = (-fwd.y * 0.5 + 0.5) * innerHeight;
    // (he is outside the window, a moment's glance away from him: no stroke by an edge he is not at)
    if ((offFrame = hx < 12 || hx > innerWidth - 12)) return null;
    // (the way in the picture's own terms: its bearing against the eye's right and forward along the ground, so a way
    // behind him, toward the eye, points down the screen; projected, a point behind the eye came out mirrored and the
    // stroke pointed up and away at the court's stair, proof r10 courtnight 13)
    const M = E.camera.matrixWorld.elements;
    const rl = Math.hypot(M[0], M[2]) || 1, fl = Math.hypot(M[8], M[10]) || 1;
    const wx = way.x - h.pos.x, wz = way.z - h.pos.z;
    let dx = (wx * M[0] + wz * M[2]) / rl;
    let dy = (wx * M[8] + wz * M[10]) / fl; // (camera looks down its -z: a way ahead has the positive of col 2 negative; so +dy is toward the eye = down)
    if (fl < 0.2) dy = 0;
    const len = Math.hypot(dx, dy);
    if (len < 0.3) return null;
    const ang = Math.atan2(dy, dx), r = 84;
    // (a way ahead, up the picture, starts from over his head, not his chest: the stroke lay on him at the stair)
    let ox = hx, oy = hy;
    if (dy < 0 && Math.abs(dy) > Math.abs(dx) * 0.6) {
      fwd.set(h.pos.x, h.pos.y + 1.5, h.pos.z).project(E.camera);
      (ox = (fwd.x * 0.5 + 0.5) * innerWidth), (oy = (-fwd.y * 0.5 + 0.5) * innerHeight);
    }
    const x = Math.max(40, Math.min(innerWidth - 40, ox + (dx / len) * r)), y = Math.max(80, Math.min(innerHeight - 160, oy + (dy / len) * r));
    return { x, y, ang };
  };
  S.every(() => {
    const t = E.state.t;
    const way = wayOf();
    const held = document.body.classList.contains('pp-held') || E.momentHold || E.heldStill || !S.story?.started;
    if (!way || held || S.nearThing) {
      since = t;
      if (guiding) (guiding.fade(0.3), (guiding = null));
      ringOff();
      return;
    }
    const key = `${way.x.toFixed(1)},${way.z.toFixed(1)}`;
    const d = Math.hypot(h.pos.x - way.x, h.pos.z - way.z);
    if (key !== wayKey) (wayKey = key), (bestD = d), (since = t), (ringSince = t);
    if (d < bestD - 0.5) {
      bestD = d;
      since = t;
      if (guiding) (guiding.fade(0.5), (guiding = null)); // (he heads that way: it goes)
    }
    const a = !shown && d > 1.5 && (guiding || t - since > 3) ? point(way) : null;
    if (a && guiding) guiding.move(a.x, a.y, a.ang);
    else if (a) guiding = brushMark(a.x, a.y, a.ang, 1.8, true); // (larger than the edge strokes: missed at the court's stair, proof r10)
    else if (guiding) (guiding.fade(0.4), (guiding = null), offFrame || (since = t));
    goalRing(way, d, t);
  });
  S.onLeave(() => (guiding?.remove?.(), (guiding = null), ring?.remove?.(), (ring = null)));
  S.every(() => {
    const t = E.state.t, dt = t - lastT;
    lastT = t;
    // (held where he is: within 0.25 m of where the push began; at an edge he jitters as the walk sets him back)
    const held = Math.hypot(h.pos.x - px, h.pos.z - pz) < 0.25;
    if (!held) (px = h.pos.x), (pz = h.pos.z);
    const nav = S.ch.nav; // (read each step: the walk is laid after the scene's setup)
    if (!nav?.locate || t < quietTill || S.jump?.air || S.nearThing || E.ui.cardShowing) return void (pushed = 0);
    const mv = E.input.move?.();
    const fx = Math.sin(h.facing ?? 0), fz = Math.cos(h.facing ?? 0);
    // (stopped while pushing, by the floor's end or by the frame, but not at a gap with floor across it: that is a jump)
    const L = (d) => nav.locate(h.pos.x + fx * d, h.pos.z + fz * d, h.pos.y);
    const end = !!mv && (mv.k ?? Math.hypot(mv.x, mv.y)) > 0.3 && !(!L(0.6) && (L(1.5) || L(2.5) || L(3.5)));
    pushed = end && held ? pushed + dt : 0;
    if (pushed < 0.8) return;
    pushed = 0;
    const way = wayOf();
    if (!way) return;
    quietTill = t + 5;
    shown?.remove?.();
    fwd.set(h.pos.x, h.pos.y + 0.4, h.pos.z).project(E.camera);
    gv.set(way.x, h.pos.y + 0.4, way.z).project(E.camera);
    const hx = (fwd.x * 0.5 + 0.5) * innerWidth, hy = (-fwd.y * 0.5 + 0.5) * innerHeight;
    let dx = (gv.x * 0.5 + 0.5) * innerWidth - hx, dy = (-gv.y * 0.5 + 0.5) * innerHeight - hy;
    if (gv.z > 1) (dx = -dx), (dy = -dy); // (behind the eye: the way is toward the eye)
    const len = Math.hypot(dx, dy);
    if (len < 4) return;
    const ang = Math.atan2(dy, dx), r = 64;
    const x = Math.max(40, Math.min(innerWidth - 40, hx + (dx / len) * r)), y = Math.max(80, Math.min(innerHeight - 160, hy + (dy / len) * r));
    const mark = (shown = brushMark(x, y, ang));
    // (gone in 2.6 s of the clock, whatever the game does meanwhile, and at once when the scene ends or a verse comes:
    // they had stayed for good and piled up over verses and the pause menu, the r09 phone stranger)
    setTimeout(() => mark.fade(0.7), 2600);
  });
  S.every(() => shown && E.ui.cardShowing && (shown.fade(0.3), (shown = null)));
  S.onLeave(() => (shown?.remove?.(), (shown = null), document.querySelectorAll('.pp-way').forEach((el) => el.remove())));
}

/* One small brush stroke in the game's ink, an open chevron, at (x, y) CSS px, pointing along `ang` (radians, screen). */
function brushMark(x, y, ang, scale = 1, alive = false) {
  const el = document.createElement('div');
  el.className = 'pp-way';
  el.style.cssText = 'position:fixed;left:0;top:0;width:44px;height:30px;margin:-15px 0 0 -22px;pointer-events:none;z-index:3;opacity:0;transition:opacity .5s ease';
  // (one that stays by him is moved each step, and beckons a little along its own way: ui.js's pp-way-go)
  const move = (X, Y, A) => (el.style.transform = `translate(${X.toFixed(1)}px, ${Y.toFixed(1)}px) rotate(${A.toFixed(3)}rad) scale(${scale})`);
  move(x, y, ang);
  const chevron = 'M6 4 C16 9 26 13 37 15 C27 17.5 17 21 7 26.5';
  // (the one that leads him is a whole arrow, shaft and head, pale with an ink edge: the chevron alone, ink in a pale
  // halo, came out on the hall's dark floor as a hollow "7" that pointed nowhere; the owner on a phone, 12-15)
  const arrow = 'M3 16 C13 13.6 24 13.8 37 15 M26 5.5 C30 9.5 35 13 41 15 C35 17.5 30 21 26.5 25.5';
  el.innerHTML = alive
    ? `<svg viewBox="0 0 44 30" width="44" height="30" style="overflow:visible;animation:pp-way-go 1.5s ease-in-out infinite"><path d="${arrow}" fill="none" stroke="rgba(30,23,16,.85)" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/><path d="${arrow}" fill="none" stroke="#f6eedb" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    : `<svg viewBox="0 0 44 30" width="44" height="30"><path d="${chevron}" fill="none" stroke="rgba(244,236,218,.75)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="${chevron}" fill="none" stroke="#2a2118" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/></svg>`;
  document.body.append(el);
  void el.offsetWidth; // (laid out at 0 first, so the change to 1 fades in)
  el.style.opacity = '1';
  return {
    el,
    move,
    remove: () => el.remove(),
    fade: (sec = 0.6) => ((el.style.transition = `opacity ${sec}s ease`), (el.style.opacity = '0'), setTimeout(() => el.remove(), sec * 1000 + 50)),
  };
}

/* An open brush ring lying on the ground, in the stroke's ink: where the story waits for him (edgeWords' goalRing).
   Placed each step: its middle at (x, y) CSS px, `r` px wide to each side and `k` of that tall (a circle seen aslant). */
function ringMark() {
  const el = document.createElement('div');
  el.className = 'pp-way pp-goal';
  el.style.cssText = 'position:fixed;left:0;top:0;width:60px;height:30px;pointer-events:none;z-index:2;opacity:0;transition:opacity .8s ease';
  const arc = 'M76 13 A45 45 0 1 0 94 41';
  el.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="none" style="display:block;overflow:visible;animation:pp-goal 2.6s ease-in-out infinite"><path d="${arc}" fill="none" stroke="rgba(30,23,16,.8)" stroke-width="6" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="${arc}" fill="none" stroke="#f6eedb" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
  document.body.append(el);
  void el.offsetWidth;
  el.style.opacity = '1';
  let w = 0, hgt = 0;
  return {
    el,
    move(x, y, r, k) {
      const W = Math.round(r * 2), H = Math.max(6, Math.round(r * 2 * k));
      if (W !== w || H !== hgt) ((w = W), (hgt = H), (el.style.width = `${W}px`), (el.style.height = `${H}px`));
      el.style.transform = `translate(${(x - W / 2).toFixed(1)}px, ${(y - H / 2).toFixed(1)}px)`;
    },
    remove: () => el.remove(),
    fade: (sec = 0.6) => ((el.style.transition = `opacity ${sec}s ease`), (el.style.opacity = '0'), setTimeout(() => el.remove(), sec * 1000 + 50)),
  };
}
