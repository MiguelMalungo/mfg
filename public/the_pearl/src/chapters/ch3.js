/*
 * Chapter 3, Egypt (SCRIPT.md: chapter 3; "How it is staged", the harbour and the king's court).
 *
 *   egypt   the harbour shore (Places B's painting, its marks). By day: down to the water to look for the serpent
 *           (J 21-22), it does not sleep, an eye opens; along the shore through the townsfolk, who stare (J 23), to
 *           the inn. Night falls: back down to the water through the sleepers on the sand (the chasers session's
 *           chase, bottles at the water's edge); the kinsman, awake too (J 24-25), the load shared, the warning
 *           (J 28); their raiment put on (J 29): the gold on his chest a glimmer, and the sleepers pass him by. At
 *           first light, at the town's edge, he is found out (J 31): up into the town, to the court.
 *   court   the king's court (its marks): to his place at the table, the kinsman beside him; the feast (J 32, five
 *           dishes, five things taken) and the service (J 33 to 35), the special-scenes session's moments; then the
 *           sleep, which is chapter 4's first scene (east).
 *
 * The marks are the places' own names and spots, so the test ground (story.js) lies where the painting's shore lies.
 */
const PI = Math.PI;

/* the picture's tone: the place's own night and dawn when the looks session gives a chapter `tone(name, sec)`; until
   then the picture is dimmed (a stand-in, said in the console once) */
let toldTone = false;
async function tone(S, name, sec = 2.5) {
  if (typeof S.E.tone === 'function') return S.E.tone(name === 'day' ? null : name, sec); // (the looks session's)
  if (typeof S.ch.tone === 'function') return S.ch.tone(name, sec);
  if (!toldTone) {
    toldTone = true;
    console.info('story: no tone(name) on the place yet: night is the picture dimmed (a stand-in)');
  }
  const u = S.E.picture?.u?.fade;
  if (!u) return;
  const from = u.value;
  const to = name === 'night' ? 0.42 : 1;
  await S.tween(sec, (k) => (u.value = from + (to - from) * k));
}

/* ───────── 3a the harbour ───────── */
const egypt = {
  name: 'egypt',
  spawn: 'spawn',
  marks: {
    spawn: { x: 9.874, z: -17.992, facing: -PI / 2 },
    lookout: { x: 9.28, z: -20.45 },
    kinsman: { x: 3.66, z: -18.33 },
    townsfolk_a: { x: -4.65, z: -19.05 },
    townsfolk_b: { x: -2.23, z: -16.75 },
    townsfolk_c: { x: 1.42, z: -19.43 },
    townsfolk_d: { x: -7.89, z: -17.83 },
    near: { x: -5.69, z: -16.75 },
    townEdge: { x: -9.6, z: -17.99, facing: PI / 2 },
    strip_robe: { x: -0.11, z: -17.99 },
    sleeper_1: { x: -8.71, z: -18.68 },
    sleeper_2: { x: -3.35, z: -17.05 },
    sleeper_3: { x: 2.09, z: -17.35 },
    sleeper_4: { x: 5.92, z: -19.05 },
    bottle_1: { x: -7.75, z: -20.45 },
    bottle_2: { x: 0.67, z: -20.24 },
    bottle_3: { x: 7.42, z: -20.24 },
  },
  exits: { town: { mark: 'townEdge', to: 'court', r: 1.4 } },
  ground: { x: [-10.6, 10.6], z: [-21.2, -15.2], tone: '#d8cdb4' },
  start: { heart: { on: true, bright: 0.85, pull: 'lookout' } },
  sound: { air: 0.35, water: 0.55 },
  async setup(S) {
    S.onLeave(() => S.E.picture?.u?.fade && (S.E.picture.u.fade.value = 1));
    // (townsfolk_b is the water-carrier, look 'e'; a and e carry jars and stand at their own file heights, 2.0 m)
    for (const id of ['townsfolk_a', 'townsfolk_b', 'townsfolk_c', 'townsfolk_d']) await S.cast.add({ id, who: 'townsfolk', variant: id === 'townsfolk_b' ? 'e' : id.slice(-1), at: S.mark(id), tall: 1.7 });
    // (the servants on the strand, at the place's own marks when it has them)
    for (const id of ['servant_a', 'servant_b']) if (S.ch.marks?.[id] || S.def.marks?.[id]) await S.cast.add({ id, who: 'servant', variant: id.slice(-1), at: S.mark(id), tall: 1.65 });
    const kin = await S.cast.add({ id: 'kinsman', who: 'kinsman', variant: 'b_lamp', pose: 'stand', at: S.mark('kinsman'), tall: 1.55 });
    kin.show(false);
    // the townsfolk turn to look at the stranger as he passes (J 23): in each pair standing together, the one nearer
    // him turns his way and answers with a small start (the cast's judges, r14: nobody turned)
    // (only at the dress, by day, where the poem gives its reason (J 29): under J 23 he is alone and no one stares; the
    // lead's correction of the script, 12-10)
    S.obj.staring = false;
    const folk = ['townsfolk_a', 'townsfolk_b', 'townsfolk_c', 'townsfolk_d', 'servant_a', 'servant_b'].map((id) => S.cast.get(id)).filter(Boolean);
    const pairs = [];
    {
      const left = [...folk];
      while (left.length) {
        const a = left.shift();
        let bi = -1, bd = 3.5;
        left.forEach((b, i) => {
          const d = Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
          if (d < bd) (bd = d), (bi = i);
        });
        pairs.push(bi >= 0 ? [a, left.splice(bi, 1)[0]] : [a]);
      }
    }
    // (one left over stands with no one (cast-r19: 2, 2, 1, 2 read as a stray): it stays out of the day)
    S.obj.lone = pairs.filter((pr) => pr.length === 1).map((pr) => pr[0]);
    S.obj.pairs = pairs.filter((pr) => pr.length > 1);
    const looking = new Set(), stepped = new Set();
    S.obj.folk = folk;
    // (under J 23 the town is far off about its own business: only two, on the place's far marks; the pairs come by
    // day, for the dress (J 29); the cast and places B, 12-10)
    for (const q of folk) q.show(false);
    S.obj.far = [];
    // (at least 8 m from where J 23 shows (the lookout): one at his elbow is not "alone"; cast-r19)
    const look = S.mark('lookout');
    for (const [id, v] of [['far_a', 'c'], ['far_b', 'b']]) { // (c: the woman with a basket; b: the old man with a stick; not d, the pointing child; cast-r19)
      const fm = S.ch.marks?.[id] || S.def.marks?.[id];
      if (!fm || (look && Math.hypot(fm.x - look.x, fm.z - look.z) < 8)) continue;
      S.obj.far.push(await S.cast.add({ id: 'townsfolk_' + id, who: 'townsfolk', variant: v, at: S.mark(id), tall: 1.7 }));
      // (about their own business up the strand and back, never nearer him; the paper ones could only stand)
      S.obj.far.at(-1).roam?.([{ x: fm.x + (id === 'far_a' ? 3.2 : -3.4), z: fm.z - 0.1 }, { x: fm.x, z: fm.z }], { speed: id === 'far_a' ? 0.85 : 0.6, rest: [2, 6] });
    }
    S.every(() => {
      if (!S.obj.staring) return;
      const h = S.E.hero.pos, dist = (p) => Math.hypot(p.pos.x - h.x, p.pos.z - h.z);
      for (const pr of pairs) {
        // (as he comes within 2 m the pair draws back half a step from the stranger, both turned to him: the cast's
        // judges, r16: the crowd must answer him)
        // (from 3.2 m, so the turn and the step are seen before he is among them; cast-r24)
        if (!stepped.has(pr) && pr.some((q) => dist(q) < 3.2)) {
          stepped.add(pr);
          for (const q of pr) {
            const d = dist(q) || 1;
            q.pose('turn'); // (the cast's turn pose where a card has one: a lean away from him; the step back carries the rest)
            q.face('hero');
            q.walkTo({ x: q.pos.x + ((q.pos.x - h.x) / d) * 0.6, z: q.pos.z + ((q.pos.z - h.z) / d) * 0.6 }, { speed: 0.8 }).then(() => (q.pose('turn'), q.face('hero')));
            q.paper?.answer?.();
          }
        }
        const p = pr.length > 1 && dist(pr[1]) < dist(pr[0]) ? pr[1] : pr[0];
        if (dist(p) < 6.5) {
          if (!looking.has(p)) (looking.add(p), p.paper?.answer?.());
          p.face('hero');
        } else if (looking.has(p) && dist(p) > 8) looking.delete(p);
      }
    });
  },
  beats: [
    // by day: down to the water, to see whether it sleeps
    { line: 'J21_22', sec: 8, wait: false },
    { reach: 'lookout', r: 1.5 },
    { lock: true },
    {
      do: async (S) => {
        // it does not sleep: a slow breath out in the bay (the painting's plume is the looks session's), and one eye
        S.audio?.breath?.(true, { period: 8 });
        await S.wait(3.5);
        S.audio?.breath?.(false);
      },
    },
    { lock: false },
    { heart: { pull: 'near' } },
    // (the verse lands as he crosses open strand, not inside a group: none of them within 3 m, or after 8 s at most)
    { do: (S) => Promise.race([S.wait(8), S.until(() => !(S.obj.folk || []).some((q) => Math.hypot(q.pos.x - S.E.hero.pos.x, q.pos.z - S.E.hero.pos.z) < 3))]) },
    // (under J 23 he walks, a stranger alone, not a carefree run; and on a phone the far townsfolk are kept in the
    // window: the judges saw an empty strand; cast-r24)
    { do: (S) => walkOnly(S, true) },
    { line: 'J23', sec: 7, wait: false }, // (the whole verse: alone, cut off from his own people; nobody stares)
    { reach: 'near', r: 1.5 },
    { do: (S) => walkOnly(S, false) },
    // the inn; he waits; night
    { lock: true },
    {
      do: async (S) => {
        // (the verse is read over the shore and its people first: the dark comes after it, never under it (r14))
        await S.until(() => !S.E.ui.cardShowing);
        S.E.ui.ink?.(1);
        await S.wait(1.6);
        for (const q of [...(S.obj.folk || []), ...(S.obj.far || [])]) q.show(false);
        await tone(S, 'night', 0.1);
        S.E.ui.cardTone?.('light'); // (night: pale ink)
        S.E.ui.ink?.(0);
        await S.wait(1.2);
      },
    },
    { lock: false },
    { heart: { pull: 'lookout' } },
    // the shore by night: the sleepers on the sand come for the one stranger who is awake
    {
      do: async (S) => {
        const { chase } = await import('./common.js');
        const m = (n) => S.mark(n);
        S.obj.chase = await chase(S, {
              lights: [{ name: 'inn', ...m('near'), y: 2.2, reach: 3.0 }],
          sleepers: [
            { kind: 'walker', ...m('sleeper_1'), facing: PI / 2 },
            { kind: 'crawler', ...m('sleeper_2'), facing: -PI / 2 },
            { kind: 'walker', ...m('sleeper_3'), facing: PI / 2 },
            { kind: 'crawler', ...m('sleeper_4'), facing: -PI / 2 },
          ],
          bottles: ['bottle_1', 'bottle_2', 'bottle_3'].map((n) => ({ ...m(n), y: 0 })),
        });
      },
    },
    { reach: 'lookout', r: 1.6 },
    {
      do: async (S) => {
        // still it does not sleep; and on the shore someone else is awake
        S.audio?.breath?.(true, { period: 8 });
        await S.wait(2);
        S.audio?.breath?.(false);
        const k = S.cast.get('kinsman');
        k.show(true);
        k.face('hero');
      },
    },
    {
      do: (S) => {
        // (the lead's rule from chapter 1: he turns to him, his word shows from several steps off, and walking up to him
        // begins it)
        S.thing({ id: 'kinsman', at: S.cast.get('kinsman').root, word: 'speak', radius: 4, facing: false, onAct: (th) => (th.enabled = false) });
      },
    },
    { act: 'kinsman', skipIf: (S) => nearKin(S) < 2.4 }, // (walking up to him begins it; the lead, 12-14)
    {
      do: (S) => {
        if (S.obj.kinsman) S.obj.kinsman.enabled = false;
        // (12-22: he comes up to him, his lamp in his hand. His word reaches four metres and a phone sees under two to
        // each side: "there I saw my kinsman" was said there with nobody but the prince on the picture)
        const k = S.cast.get('kinsman'), h = S.E.hero.pos, d = nearKin(S), to = 1.15 / d;
        if (k?.folk && d > 1.3) k.walkTo({ x: h.x + (k.pos.x - h.x) * to, z: h.z + (k.pos.z - h.z) * to }, { speed: 1 });
      },
    },
    { line: 'J24_25', sec: 7 },
    {
      do: (S) =>
        S.thing({
          id: 'share',
          at: S.cast.get('kinsman').root,
          word: 'share',
          radius: 4.5,
          facing: false,
          onAct: (th) => {
            // half the load is his now: a second bundle on the kinsman's back
            th.enabled = false;
            if (S.obj.shared) return;
            S.obj.shared = true;
            // (no made box on his back: on the paper figure it read as a hard black square on his shoulder; cast-r24)
            S.audio?.chime?.();
            // (and he offers the drink: the chasers' bottle by his lantern comes into reach only now, so the take
            // button never has to choose between it and his word; J 27, "partaker in my journey")
            const C = S.obj.chase;
            (C?.B?.offer ?? C?.offer)?.call(C?.B?.offer ? C.B : C, 'kinsman');
          },
        }),
    },
    // (walking up to him begins it, as with his first word: the prince walks off during the verse, and a first-time player
    // stood at the shore with no sign that "share" waits at the kinsman, Egypt beat 23, proof's stranger 12-15. The thing's
    // own effect is run, not skipped: the shared load and the drink he offers)
    {
      act: 'share',
      skipIf: (S) => {
        if (nearKin(S) >= 2.4) return false;
        const th = S.obj.share;
        if (th && th.enabled !== false) S.obj.share.onAct?.(th);
        return true;
      },
    },
    { line: 'J28', sec: 7 },
    // day comes: the sleepers go with the night, the town is about its business again (the poem's order: the kinsman,
    // then the dress by day, then found out)
    { lock: true },
    {
      do: async (S) => {
        await S.until(() => !S.E.ui.cardShowing);
        S.obj.chase?.present?.(false);
        // (the night's lamp glows on the sand go with the night: by day they read as white halos; cast-r24. They lie in the
        // ink under the figures since 12-14 night, so the chasers' glows(false) puts them out)
        (S.obj.chase?.glows ? S.obj.chase.glows(false) : S.ch.scene.traverse((o) => o.name === 'light_halo' && (o.visible = false)));
        await tone(S, 'dawn', 2.5);
        // (then full day before the town comes: the lamps on the strand lit by day read as dusk; cast-r19)
        await tone(S, 'day', 3);
        S.E.ui.cardTone?.(S.def.words ?? 'dark');
        for (const q of S.obj.folk || []) if (!S.obj.lone?.includes(q)) q.show(true);
        // (the kinsman by day: his plain look, no lantern (b_lamp is the night shore's), and at the boy's side from
        // here, "my friend and partaker in my journey" (J 27); the cast, r19: he stood alone on the strand)
        const kin = S.cast.get('kinsman');
        let day = null;
        try {
          // (with the load shared (J 27), the cast's 'b_load': look b with a small linen bundle on a strap; plain b until
          // that card is in)
          const at = { x: kin.pos.x, z: kin.pos.z };
          if (S.obj.shared) {
            day = await S.cast.add({ id: 'kinsman_day', who: 'kinsman', variant: 'b_load', pose: 'stand', at, tall: 1.55 });
            if (day?.standin || day?.paper?.look !== 'b_load') (day?.show?.(false), (day = null));
          }
          day ??= await S.cast.add({ id: S.obj.shared ? 'kinsman_day_b' : 'kinsman_day', who: 'kinsman', variant: 'b', pose: 'stand', at, tall: 1.55 });
        } catch {}
        if (day && !day.standin) {
          kin.show(false);
          const { flank } = await import('./common.js');
          S.obj.kinEscort = flank(S, [day.id]);
          S.onLeave(() => S.obj.kinEscort?.());
        } else day?.show?.(false);
      },
    },
    { lock: false },
    // their raiment, left out on the shore: by day the townsfolk turn to look at him and draw back; he puts it on,
    // lest he seem strange
    { heart: { pull: 'strip_robe' } },
    // (and no night lamp glows by day, whichever way the day was come to: a resume lands here past the dawn)
    { do: (S) => ((S.obj.staring = true), (S.obj.chase?.glows ? S.obj.chase.glows(false) : S.ch.scene.traverse((o) => o.name === 'light_halo' && (o.visible = false)))) },
    {
      do: (S) =>
        S.thing({
          id: 'raiment',
          at: { ...S.mark('strip_robe'), y: 0.6 },
          word: 'put on',
          radius: 3.4,
          facing: false,
          onAct: (th) => {
            th.enabled = false;
            // the cloth covers the writing on his chest: only a glimmer shows through; the sleepers pass him by
            S.heart.set({ bright: 0.22 });
            // (the dress goes on 1.0 s into Don, his arms straight up over his head: the change hidden; character r2)
            S.E.hero.play('Don').then(() => S.E.hero.unpose());
            S.wait(1.0).then(() => import('../wear.js')).then(({ wear }) => wear(S.E, 'dress'));
            if (S.obj.chase) S.obj.chase.dressed = true;
            S.story.dressed = true;
            S.E.save.set('dressed', true);
          },
        }),
    },
    // (walking up to it begins it, as with the share and his first word: a stranger stood by the kinsman at (4.9,-20.5), 5 m
    // off, with nothing to say "put on" waited at the raiment; Egypt beat 31, proof's strangers r09 and r10. Its effect runs)
    {
      act: 'raiment',
      skipIf: (S) => {
        const m = S.mark('strip_robe'), h = S.E.hero.pos;
        if (Math.hypot(h.x - m.x, h.z - m.z) >= 2.4) return false;
        const th = S.obj.raiment;
        if (th && th.enabled !== false) th.onAct?.(th);
        return true;
      },
    },
    // (under J 29 the nearest pair comes up to look at the stranger, within a figure's width of him, then turns to him
    // and draws a foot back: seen from where he stands, not 650 px off; cast-r27)
    {
      do: (S) => {
        const h = S.E.hero.pos, dist = (q) => Math.hypot(q.pos.x - h.x, q.pos.z - h.z);
        const pr = (S.obj.pairs || []).filter((p) => p.every((q) => q.root.visible)).sort((a, b) => Math.min(...a.map(dist)) - Math.min(...b.map(dist)))[0];
        if (!pr) return;
        const mid = { x: (pr[0].pos.x + pr[1].pos.x) / 2, z: (pr[0].pos.z + pr[1].pos.z) / 2 };
        const d = Math.hypot(mid.x - h.x, mid.z - h.z) || 1, ux = (mid.x - h.x) / d, uz = (mid.z - h.z) / d;
        const onNav = (p) => (S.ch.nav?.locate ? (S.ch.nav.locate(p.x, p.z, h.y) ? p : null) : p);
        pr.forEach((q, i) => {
          const side = i ? 1 : -1, at = (r) => onNav({ x: h.x + ux * r - uz * side * 0.45, z: h.z + uz * r + ux * side * 0.45 });
          const near = at(1.25) ?? at(1.6);
          if (!near) return;
          q.pose('stand');
          q.walkTo(near, { speed: 1.1 }).then(() => {
            q.pose('turn');
            q.face('hero');
            q.paper?.answer?.();
            return q.walkTo(at(1.6) ?? near, { speed: 0.6 }).then(() => (q.pose('turn'), q.face('hero')));
          });
        });
      },
    },
    { line: 'J29', sec: 7.5, wait: false },
    {
      // and now they smile and pass him by
      do: async (S) => {
        await S.wait(2.5);
        S.obj.staring = false;
        for (const q of S.obj.folk || []) (q.paper?.answer?.(), q.face(null));
      },
      wait: false,
    },
    { heart: { pull: 'townEdge' } },
    // first light, at the town's edge: found out
    { reach: 'townEdge', r: 2.6 },
    { lock: true },
    { line: 'J31', sec: 6 },
    { lock: false },
    { exit: 'town' },
  ],
};

/* ───────── 3b the king's court ───────── */
const court = {
  name: 'court',
  wears: ['dress'],
  spawn: 'start',
  marks: {
    start: { x: 0, z: -7.72, facing: PI },
    feast_seat: { x: -5.7, z: -10.75 },
    kinsman: { x: -7.3, z: -10.75 },
    king: { x: 0, y: 2.181, z: -24.721 }, // (the shadow king's seat between the two stones; the cast, 12-14)
  },
  exits: {},
  ground: { x: [-9.5, 9.5], z: [-26, -6.5], tone: '#d9c9a6' },
  start: { heart: { on: true, bright: 0.22, pull: 'feast_seat' } },
  sound: { air: 0.25 },
  async setup(S) {
    const k = await S.cast.add({ id: 'kinsman', who: 'kinsman', variant: 'b_court', pose: 'stand', at: S.mark('kinsman'), tall: 1.55 });
    k.face(0);
    // the king of Egypt: the feast target's large dark king, backlit on his throne between the two stones, the same in
    // every beat of the court; he never walks and does not rock, only breathes (a y scale of 1 +- 0.006 over 4 s;
    // the lead and the cast, 12-14)
    const king = await S.cast.add({ id: 'king', who: 'king', variant: 'shadow', pose: 'seated', at: { x: 0, y: 2.181, z: -24.721, facing: 0 }, // (between the stones: the place's own 'king' mark, x -2.22, is the old small king's seat on the left one)
       tall: 1.75, face: 0 });
    const P = king?.paper, sway = P?.root?.children[0]?.children[0];
    if (P?.update && sway) {
      const up = P.update.bind(P);
      let t = 0;
      P.update = (dt, ...rest) => {
        const r = up(dt, ...rest);
        t += dt;
        sway.rotation.z = 0;
        sway.scale.y = 1 + 0.006 * Math.sin((t * 2 * Math.PI) / 4);
        return r;
      };
    }
    S.obj.picture = S.E.picture?.u?.fade;
    if (S.obj.picture) S.obj.picture.value = 1;
    S.onLeave(() => S.obj.picture && (S.obj.picture.value = 1));
  },
  beats: [
    // a welcome is laid for him: to his place
    { reach: 'feast_seat', r: 1.6 },
    { heart: { pull: null } },
    // the feast: five dishes, and each takes one thing (the heart's line does the taking)
    {
      special: 'court',
      fn: 'feast',
      skip: (S) => ['aim', 'pull', 'name', 'colour', 'writing'].forEach((w) => S.heart.take(w)),
    },
    // the service, the forgetting, the sleep (J 33, 34, 35); it ends with the picture dark
    { special: 'court', fn: 'service' },
    // the sleep is the next chapter's first scene: the East, resolving (4a)
    { do: (S) => S.story.next('east') },
  ],
};

/* his hands keep to a walk (a stranger alone, J 23); the story's own wrapper of the move is kept under it */
function walkOnly(S, on) {
  const I = S.E.input;
  if (on && !S.obj.walkMove) {
    const prev = I.move;
    const mine = () => {
      const m = prev();
      return m && m.k > 0 ? { ...m, mode: 'walk', k: 1 } : m;
    };
    S.obj.walkMove = { prev, mine };
    I.move = mine;
    S.onLeave(() => walkOnly(S, false));
  } else if (!on && S.obj.walkMove) {
    if (I.move === S.obj.walkMove.mine) I.move = S.obj.walkMove.prev;
    S.obj.walkMove = null;
  }
}

function nearKin(S) {
  const k = S.cast.get('kinsman')?.pos, h = S.E.hero.pos;
  return k ? Math.hypot(h.x - k.x, h.z - k.z) : 99;
}

export default { n: 3, title: 'Egypt', scenes: [egypt, court] };
