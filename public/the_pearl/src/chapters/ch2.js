/*
 * Chapter 2, The Road Down (SCRIPT.md: chapter 2; "How it is staged", scenes 2a to 2c).
 *
 *   road      the ledge road, a quiet passage between his guides; near its tip he looks back at the palace (J 16-17)
 *   maishan   the merchants' harbour (J 18): the first Speak, greet the merchants, who marvel at the load
 *   sarbug    the walls of Sarbug by night: torch to torch, the walkers and crawlers coming down (the chasers
 *             session's), the first bottle, the big break gone round, and the boundary stone, where the guides stop (J 20)
 *
 * Marks and grounds are for the test ground (story.js): a place whose json has the same marks is used instead.
 */
import { escort, flank, torches, chase, carryLoad, stone, bundle, pointOn } from './common.js';

const PI = Math.PI;

/* ───────── 2a the road down ───────── */
const road = {
  name: 'road',
  spawn: 'spawn',
  // (Places B's road: the ledge along the painting's middle, whole as painted, from its left edge down to its tip. The
  // lead, 12-10: no gaps and no jumps here; any notch read as battlements against the cloud. A quiet passage between
  // his guides; near the tip he turns to look back at the palace far off (J 16-17), then on down to Maishan)
  marks: {
    spawn: { x: -14.66, z: -26.48, facing: 1.19 },
    guides_wait_start: { x: -9.41, z: -24.82 },
    guides_wait_mid: { x: -4.15, z: -23.34 },
    guides_wait_tip_a: { x: -0.65, z: -21.67 },
    look_back: { x: -1.6, z: -21.9, facing: 1.1 },
    city_far: { x: -30, y: 6, z: -60 },
    tip: { x: -0.07, z: -20.67, facing: 1.1 },
  },
  exits: { on: { mark: 'tip', to: 'maishan', r: 0.9 } },
  ground: { x: [-16, 1], z: [-28, -19], tone: '#c9c2b0' },
  start: { heart: { on: true, bright: 0.85, pull: 'tip' } },
  sound: { air: 0.6 },
  async setup(S) {
    carryLoad(S);
    // the guides go before and behind him along the ledge
    await S.cast.add({ id: 'guideA', who: 'guide', variant: 'a', at: S.mark('guides_wait_start'), tall: 1.75 });
    await S.cast.add({ id: 'guideB', who: 'guide', variant: 'b', at: { x: S.mark('spawn').x - 1.4, z: S.mark('spawn').z - 0.5 }, tall: 1.75 });
  },
  beats: [
    { do: (S) => (S.obj.escort = escort(S, { ahead: 'guideA', behind: 'guideB', path: ['guides_wait_mid', 'guides_wait_tip_a'] })) },
    { reach: 'look_back', r: 1.4 },
    // he turns to look back: the palace far off on its rock; the frame leans to it while the line is read
    { lock: true },
    { do: (S) => lookBack(S, true) },
    { line: 'J16_17', sec: 6.5 },
    { do: (S) => lookBack(S, false) },
    { lock: false },
    { exit: 'on' },
  ],
};

/* the look back from the ledge: he turns toward the far city, the frame leans there (special scenes' shotCam.lean);
   and back again */
async function lookBack(S, on) {
  const h = S.E.hero, sc = S.E.shotCam;
  if (on) {
    const c = S.mark('city_far');
    S.obj.lookFrom = h.facing;
    const aim = Math.atan2(c.x - h.pos.x, c.z - h.pos.z);
    const d = ((aim - h.facing + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    const f0 = h.facing;
    if (sc?.lean && sc.toPixel) {
      const [px, py] = sc.toPixel(c.x, c.y ?? 0, c.z);
      sc.lean([px, py], 0.7);
    }
    await S.tween(1.1, (k) => (h.facing = f0 + d * (k * k * (3 - 2 * k))));
  } else {
    sc?.lean?.(null);
    const f0 = h.facing, f1 = S.obj.lookFrom ?? f0;
    const d = ((f1 - f0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    await S.tween(0.8, (k) => (h.facing = f0 + d * k));
  }
}

/* ───────── 2b Maishan ───────── */
const maishan = {
  name: 'maishan',
  spawn: 'spawn',
  // (Places B's Maishan: the quay, the merchants' stalls across the back, the way on at the right)
  marks: {
    spawn: { x: -15.05, z: -26.92, facing: PI / 2 },
    guide_wait_a: { x: -11.15, z: -28.2 },
    guide_wait_b: { x: -9.91, z: -26.92 },
    quay_mid: { x: -8.19, z: -25.38 },
    greet: { x: -0.21, z: -29.61, facing: PI },
    stall_front: { x: 2.14, z: -32.66 },
    merchant_a: { x: -8.68, z: -33.14 },
    merchant_b: { x: 0.16, z: -33.14 },
    merchant_c: { x: 7.6, z: -33.14 },
    guide_end_a: { x: 12.21, z: -26.92 },
    guide_end_b: { x: 12.48, z: -26.12 },
    quayEnd: { x: 17.0, z: -30.63, facing: PI / 2 },
  },
  exits: { on: { mark: 'quayEnd', to: 'sarbug', r: 1.6 } },
  ground: { x: [-17, 18], z: [-35, -19], tone: '#d2c8ae' },
  start: { heart: { on: true, bright: 0.85, pull: 'greet' } },
  sound: { air: 0.35, water: 0.3 },
  async setup(S) {
    carryLoad(S);
    if (S.ch.ground) stone(S, 'stall_front', { w: 1.6, h: 0.8, d: 1.0, color: 0x6e5a44, name: 'stall' });
    for (const [id, m] of [['merchantA', 'merchant_a'], ['merchantB', 'merchant_b'], ['merchantC', 'merchant_c']]) await S.cast.add({ id, who: 'merchant', variant: m.slice(-1), at: S.mark(m), tall: 1.7 });
    // (the porter carries his sack along the stalls and back; the paper one could only stand)
    { const m = S.mark('merchant_c'); if (m) S.cast.get('merchantC').roam?.([{ x: m.x - 3.8, z: m.z + 0.9 }, { x: m.x + 0.9, z: m.z + 0.2 }], { speed: 0.7, rest: [2, 6] }); }
    // (both start at his side, a step behind and toward the picture's middle, inside the window: the judges saw them
    // far from him and one cut by the left edge in the opening frame; cast-r23)
    {
      const sp = S.mark('spawn'), nav = S.ch.nav;
      const near = (dx, dz) => {
        const p = { x: sp.x + dx, z: sp.z + dz };
        return !nav || nav.locate?.(p.x, p.z, sp.y ?? 0) ? p : null;
      };
      const atA = near(1.3, -0.5) ?? near(0.9, 0.6) ?? S.mark('guide_wait_a');
      const atB = near(0.8, 0.9) ?? near(1.6, 0.4) ?? { x: sp.x - 1.2, z: sp.z + 0.3 };
      await S.cast.add({ id: 'guideA', who: 'guide', variant: 'a_town', at: atA, tall: 1.75 });
      await S.cast.add({ id: 'guideB', who: 'guide', variant: 'b_town', at: atB, tall: 1.75 });
    }
    // ("speak" over the merchant he can speak to, who is turned toward him: the judges saw it over the awning)
    S.cast.get('merchantB').face('hero');
    S.thing({
      id: 'merchants',
      at: S.cast.get('merchantB').root,
      // (the word just over his head, ~7 px clear at his size, not a quarter of his height up on the awning; cast-r23)
      top: (S.cast.get('merchantB').root.userData.tall ?? 1.7) - 0.27,
      word: 'speak',
      radius: 4,
      facing: false,
      onAct: () => {
        // they marvel at a child carrying such a load so lightly: they turn to him and come round the stall
        for (const id of ['merchantA', 'merchantB']) S.cast.get(id).face('hero'); // (c, the porter, is seen from behind: never turned or mirrored)
        S.obj.merchants.enabled = false;
        S.audio?.chime?.();
      },
    });
  },
  beats: [
    // (on a phone the tall slice that follows him, not a band: the lead, 12-14, after chapter 1's judges)
    { line: 'J18', sec: 5, wait: false },
    // (in the town's square the guides keep close beside him, one each side: the judges read them far apart as passers-by)
    { do: (S) => ((S.obj.escort = flank(S, ['guideA', 'guideB'])), S.onLeave(() => S.obj.escort?.())) },
    // (walking up to the merchant, from any side, begins it; and where to go follows at once; the lead, 12-14)
    { act: 'merchants', route: ['greet'], skipIf: (S) => { const m = S.cast.get('merchantB').pos, h = S.E.hero.pos; return Math.hypot(m.x - h.x, m.z - h.z) < 2.2; } },
    { do: (S) => S.obj.merchants && S.obj.merchants.enabled && (S.obj.merchants.onAct?.(S.obj.merchants)) },
    { walk: 'merchantB', to: 'greet', wait: false },
    { heart: { pull: 'quayEnd' } },
    { do: (S) => pointOn(S, { ...S.mark('quayEnd'), y: 1.2 }, 'on') },
    { wait: 2 },
    { exit: 'on' },
  ],
};

/* ───────── 2c the walls of Sarbug by night ───────── */
// (Places B's painting: the road runs left to right under the walls, torches along its far side, the boundary stone at
// the right. The marks are the file's own names and spots; the guides' places are reckoned from them.)
/* Sarbug's way down: past the boundary stone, at the right edge (the file's 'on' edge), on the walk */
function wayDown(S) {
  const nav = S.ch.nav, st = S.mark('boundary_stone');
  for (const [x, z] of [[17.4, -33.5], [17.0, -31.5], [16.8, -35.5], [st.x + 1.6, st.z - 2], [st.x + 1.2, st.z]]) if (!nav?.locate || nav.locate(x, z, 0)) return { x, z };
  return { x: st.x + 1.5, z: st.z - 2 };
}

const sarbug = {
  name: 'sarbug', words: 'light', // (night: pale ink)
  spawn: 'spawn',
  marks: {
    spawn: { x: -20.51, z: -37.91, facing: PI / 2 },
    mid: { x: -3.52, z: -23.06 },
    torch_side: { x: -1.62, z: -37.05 },
    crack_far: { x: 5.37, z: -29.71 },
    by_stone: { x: 15.4, z: -32.98 },
    boundary_stone: { x: 15.15, z: -29.71 },
    bottle_1: { x: 0.86, z: -37.48 },
    onEdge: { x: 18.3, z: -36.8, facing: PI / 2 }, // (behind the stone, at the right edge: the way on into Egypt)
  },
  exits: { egypt: { mark: 'onEdge', to: 'egypt', r: 1.8 } },
  ground: { x: [-22, 19], z: [-43, -18], tone: '#5b5a5e' },
  start: { heart: { on: true, bright: 0.85, pull: 'by_stone' } },
  sound: { air: 0.5, drone: 0.25 },
  async setup(S) {
    carryLoad(S);
    const m = S.ch.marks;
    const sp = S.mark('spawn'), st = S.mark('by_stone');
    // the guides: one a little ahead, one behind; they stop short of the stone, on this side of it
    Object.assign(m, {
      guideA: { x: sp.x + 1.6, z: sp.z + 0.6, facing: PI / 2 },
      guideB: { x: sp.x - 1.4, z: sp.z - 0.5, facing: PI / 2 },
      g1: { x: -10.5, z: -37.2 },
      g2: { x: -1.6, z: -36.0 },
      g3: { x: 5.0, z: -31.0 },
      guideStopA: { x: st.x - 2.2, z: st.z + 0.7, facing: -PI / 2 },
      guideStopB: { x: st.x - 2.4, z: st.z - 0.9, facing: -PI / 2 },
      // the crack runs the whole floor (the json's pit crack_a): jumped where it is narrowest (under a metre)
      // (crossed at z -35.2, where the rebuilt crack is 1.1 m (x 5.11-6.21) and the runner sleeper_3 at (2.87, -32.02)
      // is over 3 m from the line; at z -33 he stood 1 m from it and caught every run)
      crack_w: { x: 2.6, z: -35.2, facing: PI / 2 }, // (a long run-up: the edge is met at full speed)
      crack_e: { x: 7.4, z: -35.2, facing: PI / 2 }, // (well clear of the far edge: a landing counts only on the floor)
    });
    if (S.ch.ground) S.ch.scene.background?.set?.(0x23252c);
    stone(S, 'boundary_stone', { w: 0.7, h: 1.3, d: 0.4, color: 0x8a847a, name: 'boundary_stone' });
    if (!S.ch.ground) S.ch.scene.getObjectByName('boundary_stone')?.removeFromParent(); // (the painting has its own)
    // (the night looks, a_sarbug with its lantern; the cast, 12-14. Guide B starts beside him toward the middle: from
    // behind him at the painting's far left the phone's edge cut him)
    {
      const nav = S.ch.nav, onNav = (p) => (!nav || nav.locate?.(p.x, p.z, sp.y ?? 0) ? p : null);
      m.guideB = onNav({ x: sp.x + 1.9, z: sp.z + 0.6, facing: PI / 2 }) ?? onNav({ x: sp.x + 1.4, z: sp.z + 1.2, facing: PI / 2 }) ?? m.guideB; // (a step ahead of him, not over him)
    }
    await S.cast.add({ id: 'guideA', who: 'guide', variant: 'a_sarbug', at: S.mark('guideA'), tall: 1.75 });
    await S.cast.add({ id: 'guideB', who: 'guide', variant: 'b_sarbug', at: S.mark('guideB'), tall: 1.75 });
    // the sleepers come down off the walls (the chasers session's drop-in): the file's torches and sleeper marks
    const info = S.ch.info || {};
    const lights = (info.lights || []).map((l) => ({ name: l.name, x: l.x, z: l.z, y: l.flame_y ?? l.y ?? 2, reach: l.reach ?? l.r ?? 1.6 }));
    const kinds = ['walker', 'walker', 'crawler', 'walker', 'crawler', 'walker'];
    S.obj.chase = await chase(S, {
      lights: lights.length ? lights : [{ name: 'torch', ...S.mark('torch_side'), y: 2, reach: 3 }],
      sleepers: [1, 2, 3, 4, 5, 6]
        .map((i) => m[`sleeper_${i}`] && { kind: kinds[i - 1], x: m[`sleeper_${i}`].x, z: m[`sleeper_${i}`].z, facing: m[`sleeper_${i}`].facing ?? 0 })
        .filter(Boolean),
      bottles: [{ ...S.mark('bottle_1'), y: 0 }],
    });
    // (and the way down lit: a warm glow past the stone, at the right edge where the road goes on; the lit thing in
    // the frame is the way. The lead, 12-14, after proof's phone stranger found no road in the dark)
    try {
      const { lightHalo } = await import('../sleepers/chase.js');
      const w = wayDown(S), y = S.ch.nav?.nearest?.(w.x, w.z, 0)?.y ?? 0;
      const glow = lightHalo(2.6, { strength: 0.85 });
      glow.name = 'way_down';
      glow.position.set(w.x, y, w.z);
      S.ch.scene.add(glow);
      S.onLeave(() => glow.removeFromParent());
    } catch {}
    if (S.obj.chase) {
      // the chasers' bottle, offered through the one button (act.js): counted so a beat can wait for it
      const th = S.act.things.find((t) => t.word === 'drink');
      if (th) {
        th.used = 0;
        const f = th.onAct;
        th.onAct = (x) => (th.used++, f(x));
        S.obj.bottle1 = th;
      }
    } else {
      // (no sleepers yet: the first bottle as a stand-in)
      const b = bundle(0x9fd4e0);
      const bm = S.mark('bottle_1');
      b.position.set(bm.x, 0, bm.z);
      b.scale.set(0.35, 0.5, 0.35);
      S.ch.scene.add(b);
      S.obj.bottle1 = S.thing({
        id: 'bottle1',
        at: b,
        word: 'drink',
        radius: 1.8,
        onAct: async () => {
          S.obj.bottle1.enabled = false;
          S.lock(true);
          await S.own('knowYourself', 2.6);
          b.removeFromParent();
          S.lock(false);
        },
      });
    }
  },
  beats: [
    { do: (S) => (S.obj.escort = escort(S, { ahead: 'guideA', behind: 'guideB', path: ['g1', 'g2', 'g3', 'guideStopA'] })) },
    { reach: 'torch_side', r: 2.4 },
    { act: 'bottle1', skipIf: (S) => !S.obj.bottle1 },
    // (in its place the walk is one piece since 12-10 evening: places B dropped the added crack under the lead's rule; the
    // jump there is over the gateway's crawlers, the chasers'. The crack and its jump stay on the test ground only)
    // (the way is the right edge, past the stone: the marks on the way are passed, not found. Once he is past one, or on
    // toward the edge, it counts. Proof's phone stranger, r08: at the right end the edge said "the picture ends there"
    // while the story still waited on a mark behind him, and he stopped there)
    { reach: 'crack_far', r: 2.2, route: ['crack_w', 'crack_e'], jump: 'crack_e', placeRoute: [], placeJump: false, skipIf: (S) => S.E.hero.pos.x > S.mark('crack_far').x - 2 },
    { reach: 'by_stone', r: 3, route: ['crack_w', 'crack_e'], jump: 'crack_e', placeRoute: [], placeJump: false, skipIf: (S) => S.E.hero.pos.x > S.mark('by_stone').x - 3 },
    {
      do: async (S) => {
        // the guides stop at the boundary stone and will not cross it
        S.obj.escort?.();
        // (not waited on: they may be far behind him, and the way on opens with the line, at once)
        const a = S.cast.get('guideA');
        const b = S.cast.get('guideB');
        a.walkTo(S.mark('guideStopA')).then(() => a.face('hero'));
        b.walkTo(S.mark('guideStopB')).then(() => b.face('hero'));
      },
    },
    { line: 'J20', sec: 5.5, wait: false },
    { exit: 'egypt', route: ['crack_w', 'crack_e'], jump: 'crack_e', placeRoute: [], placeJump: false }, // (for the bot on the test ground, if a sleeper set him back over the crack)
  ],
};

export default { n: 2, title: 'The Road Down', scenes: [road, maishan, sarbug] };
