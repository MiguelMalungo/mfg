/*
 * What each place asks of you, read from the place itself once a frame (as music.js reads it for the songs).
 * The words are in texts.js under `guide`; guide.js shows them. A place's own code does not know of any of this.
 *
 * An entry in GOALS answers:
 *   id       which step you are at (a new id is a new line on the screen)
 *   text     what to do now
 *   by       how: one or two of tune, power, rest, walk, ride, look, act
 *   step, steps   how many steps of the whole puzzle are done, and how many there are (the row of small rings)
 *   n, of    a count inside this step (2 of 3 pebbles)
 *   near     0..1 how close you are, shown as a line that fills, and by the bead on the dial (left out: no line)
 *   dir      -1 or 1: which way to turn Tune (shown only to someone who has been at it a while)
 *   to       where on Tune the answer lies (shown only to someone who has been at it a long while)
 *   lo, hi   what the two ends of the dial are called: with them the dial shows while you tune
 *   marks    places on the dial already found
 *   at       where to go: [x, y, z] (a small ring stands over it). late: only after that many seconds at this step
 *   bare     no ring over it: you are only pointed back to it when you have turned away
 *   tip      a little more help, after a while
 *   done     the place is over: the line rests
 */
import { TX } from './texts.js';
const G = TX.guide;
const c01 = (x) => Math.max(0, Math.min(1, x));
const cents = (a, b) => 1200 * Math.log2(a / b);
const at3 = (v, y) => [v.x, y ?? v.y, v.z];

/** The nine places in the order they are offered, and which place each world belongs to. */
export const ORDER = ['plain', 'pond', 'descent', 'tide', 'block', 'ladder', 'receiver', 'egg', 'joke'];
export const placeOf = (world) => (world === 'beach' ? 'block' : /^ladder/.test(world) ? 'ladder' : world);
/** The Ladder's five lives, by world. */
export const lifeOf = (world) => (/^ladder/.test(world) ? Number(world.slice(6) || 1) : 0);
export const LIVES = ['rock', 'plant', 'dog', 'you', 'sea'];

export const GOALS = {
  chamber(E, w) {
    const T = G.chamber, s = w.s;
    if (!s.didRest) {
      const swing = Math.abs(Math.sin(s.phase));
      return { id: 'hold', step: 0, text: T.hold, by: ['walk', 'act'], at: [w.jw.x, w.jw.y, w.jw.z], near: s.near?.jewel ? swing ** 3 : undefined, tip: T.holdTip };
    }
    const n = ORDER.filter((k) => E.save.get(k)).length;
    const nextUp = ORDER.find((k) => !E.save.get(k) && E.worlds[k]);
    if (!nextUp && (E.save.get('crown') || s.crowning)) return { id: 'all', text: T.all, step: n, steps: ORDER.length, done: true };
    // (all nine done: the last thing to do is the first thing you did)
    if (!nextUp) return { id: 'last', text: T.last, by: ['walk', 'act'], step: n, steps: ORDER.length, at: [w.jw.x, w.jw.y, w.jw.z], near: s.near?.jewel ? Math.abs(Math.sin(s.phase)) ** 3 : undefined, tip: T.lastTip };
    const p = w.pieces.find((q) => q.world === nextUp);
    return { id: 'next-' + nextUp, text: T.next + G[nextUp].name, by: ['walk', 'act'], step: n, steps: ORDER.length, at: p ? [p.at.x, p.at.y + 0.2, p.at.z] : undefined, tip: T.nextTip };
  },

  plain(E, w) {
    const T = G.plain, s = w.s;
    const n = (s.found[0] ? 1 : 0) + (s.found[1] ? 1 : 0);
    const spot = (hz) => Math.log2(hz / 110) / 2;
    const marks = w.MODES.filter((_, i) => s.found[i]).map((m) => spot(m.hz));
    if (s.stage >= 6) return { id: 'out', step: 2, steps: 3, text: T.out, by: ['walk'], at: [0, 1.4, 0], marks };
    if (n === 2) return { id: 'both', step: 2, steps: 3, text: T.both, marks };
    let c = 1e9, k = 0;
    w.MODES.forEach((m, i) => {
      const d = cents(s.hz, m.hz);
      if (!s.found[i] && Math.abs(d) < Math.abs(c)) (c = d), (k = i);
    });
    const on = Math.abs(c) < 40 && s.formed[k] > 0.03;
    return {
      id: n ? 'second' : 'first', step: n, steps: 3, text: on ? T.hold : n ? T.second : T.first, by: ['tune'], lo: T.lo, hi: T.hi, marks,
      near: on ? 1 : c01(1 - Math.abs(c) / 460) ** 1.5 * 0.94, dir: c > 0 ? -1 : 1, to: spot(w.MODES[k].hz), tip: n ? T.secondTip : T.firstTip, at: [0, 5, 0], bare: true,
    };
  },

  pond(E, w) {
    const T = G.pond, s = w.s, n = E.tune.n, S = 6;
    const glass = [w.LAY.sheet.x, 1.4, w.LAY.sheet.z];
    if (s.stage <= 1) return { id: 'pebbles', step: 0, steps: S, text: T.pebbles, by: ['look', 'act'], n: Math.min(3, s.landed), of: 3, tip: T.pebblesTip, at: glass, bare: true };
    if (s.stage <= 3 && !(s.frozen > 0)) return { id: 'freeze', step: 1, steps: S, text: T.freeze, by: ['rest'], near: c01(s.restHeld / 6.2), tip: T.freezeTip };
    if (s.stage === 3) return { id: 'rise', step: 1, steps: S, text: T.rise, at: glass, bare: true };
    if (s.stage === 4) {
      const d = n - w.T_ANGLE;
      return { id: 'light', step: 2, steps: S, text: T.light, by: ['tune'], lo: T.turn, hi: T.turn, near: c01(1 - Math.abs(d) / 0.3) ** 1.5, dir: d > 0 ? -1 : 1, to: w.T_ANGLE, tip: T.lightTip, at: glass, bare: true };
    }
    if (s.stage === 5) {
      const c = cents(s.hz, w.NOTE);
      return { id: 'note', step: 3, steps: S, text: T.note, by: ['tune'], lo: T.lo, hi: T.hi, near: c01(1 - Math.abs(c) / 460) ** 1.5, dir: c > 0 ? -1 : 1, to: Math.log2(w.NOTE / 110) / 2, tip: T.noteTip, at: glass, bare: true };
    }
    if (s.stage === 6 && s.held < 0) return { id: 'shard', step: 4, steps: S, text: T.shard, by: ['walk', 'act'], at: s.shat > 0.9 ? w.aShard() : undefined, tip: T.shardTip };
    if (s.stage === 6) return { id: 'whole', step: 5, steps: S, text: T.whole };
    return { id: 'out', step: 5, steps: S, text: T.out, by: ['act', 'walk'], at: [w.DOOR.x, 0.35, w.DOOR.y], late: 40, tip: T.outTip };
  },

  descent(E, w) {
    const T = G.descent, s = w.s, S = 4;
    if (s.phase === 'fall') return { id: 'fall', step: 0, steps: S, text: s.d > 0.02 ? T.deeper : T.fall, by: ['power'], near: c01(s.d / w.END), tip: T.fallTip };
    const n = w.FIELDS.filter((f) => f.lock).length;
    if (s.phase === 'back' || s.done) return { id: 'back', step: S, steps: S, text: T.back, done: true };
    const f = s.sel >= 0 ? w.FIELDS[s.sel] : null;
    if (!f || f.lock) return { id: 'find', step: 1 + n, steps: S, text: T.find, by: ['look'], n, of: 3, tip: T.findTip, at: w.aField(), late: 14 };
    const off = f.rate - w.HEART_RATE;
    return { id: 'match', step: 1 + n, steps: S, text: T.match, by: ['tune'], n, of: 3, lo: T.lo, hi: T.hi, near: c01(1 - Math.abs(off) / 0.5) ** 1.5, dir: off > 0 ? -1 : 1, to: (w.HEART_RATE - 0.4) / 1.1, tip: T.matchTip };
  },

  tide(E, w) {
    const T = G.tide, s = w.s, S = 4;
    if (s.stage <= 1) return { id: 'ring', step: 0, steps: S, text: T.ring, by: ['look', 'walk'], at: [w.TREE.x, 6, w.TREE.z], lo: T.lo, hi: T.hi };
    if (s.stage === 2) {
      const off = s.period - w.TURN;
      return { id: 'beat', step: 1, steps: S, text: T.beat, by: ['tune'], lo: T.lo, hi: T.hi, near: c01(1 - Math.abs(off) / 0.75) ** 1.5, dir: off > 0 ? -1 : 1, to: (w.TURN - 1.1) / 1.6, tip: T.beatTip, at: [w.TREE.x, 6, w.TREE.z], bare: true };
    }
    if (s.stage === 3) return { id: 'still', step: 2, steps: S, text: T.still, by: ['rest'], near: c01(s.still / 6), tip: T.stillTip };
    return { id: 'earth', step: 3, steps: S, text: T.earth, by: ['look'], at: [w.earth.position.x, Math.max(8, w.earth.position.y + 90), w.earth.position.z], done: s.tStage > 14 };
  },

  block(E, w) {
    const T = G.block, s = w.s, S = 3;
    const off = s.tau - w.T_STAIR;
    // (the mark goes up the stair ahead of you, a few plates at a time)
    const up = w.stair[Math.min(w.stair.length - 1, Math.max(0, s.on + 5))].at, at = s.on < 0 ? [w.stair[0].at.x, 1.2, w.stair[0].at.z] : [up.x, up.y + 1, up.z];
    if (E.player.pos.y > 2.2 && Math.abs(off) < 6) return { id: 'climb', step: 1, steps: S, text: T.climb, by: ['walk'], near: c01(E.player.pos.y / w.topStep.y), at, tip: T.climbTip };
    if (Math.abs(off) < 2.6) return { id: 'stay', step: 1, steps: S, text: s.calm > 0.5 ? T.climb : T.stay, by: s.calm > 0.5 ? ['walk'] : ['rest'], at, tip: T.climbTip };
    return { id: 'find', step: 0, steps: S, text: T.find, by: ['tune', 'rest'], lo: T.lo, hi: T.hi, near: c01(1 - Math.abs(off) / 150) ** 1.6, dir: off > 0 ? -1 : 1, to: w.T_STAIR / w.TMAX, tip: T.findTip };
  },
  beach(E, w) {
    const T = G.block;
    return { id: 'ember', step: 2, steps: 3, text: T.ember, by: ['walk'], at: [w.DIAL.x, 1.3, w.DIAL.z], done: w.s.stage >= 3 };
  },

  // the Ladder: the row of rings is the five lives
  ladder(E, w) {
    const T = G.ladder, s = w.s, base = { step: 0, steps: 5 };
    const asks = s.vis.some((v) => v.state === 'asking');
    if (s.phase === 'spirit') return { ...base, id: 'spirit', text: w.trickNow() ? T.trick : T.spirit, by: w.trickNow() ? ['act'] : [] };
    if (s.phase === 'gathered') return { ...base, id: 'gathered', text: T.gathered };
    const learn = s.phase === 'learn' && s.G < 2 ? { n: s.G, of: 2 } : {}; // (the two you learn by are counted; the years' are not)
    if (asks && s.W > 0.12) return { ...base, id: 'give', text: T.give, by: ['act'], ...learn };
    if (s.phase === 'ages' || s.G >= 2) return { ...base, id: 'ages', text: T.ages, by: ['act'], near: s.phase === 'ages' ? c01(s.pt / 34) : 0 };
    const night = w.place.clock.e < -0.03;
    return { ...base, id: night ? 'wait' : 'warm', text: night ? T.wait : T.warm, ...learn, near: night ? undefined : c01(s.W) };
  },
  ladder2(E, w) {
    const T = G.ladder, s = w.s, base = { step: 1, steps: 5 };
    if (s.phase !== 'grow') return { ...base, id: 'bloom', text: T.bloom, done: s.pt > 8 };
    const sun = w.place.u.sun.value, e = E.camera.position;
    return { ...base, id: 'grow', text: T.grow, by: ['look'], near: s.grow, tip: T.growTip, at: w.place.clock.e > 0.03 ? [e.x + sun.x * 60, e.y + sun.y * 60, e.z + sun.z * 60] : undefined, bare: true };
  },
  ladder3(E, w) {
    const T = G.ladder, s = w.s, base = { step: 2, steps: 5 };
    if (s.phase === 'pack') return { ...base, id: 'run', text: T.run, by: ['walk'], near: c01(Math.max(s.ran / 150, s.pt / 26)) };
    const p = E.player.pos, far = (x, z) => Math.hypot(x - w.END.x, z - w.END.z);
    return { ...base, id: 'seek', text: T.seek, by: ['walk'], near: c01(1 - far(p.x, p.z) / far(w.spawn[0], w.spawn[1])), tip: T.seekTip, at: [w.END.x, 1.2, w.END.z], late: 45 };
  },
  ladder4(E, w) {
    const T = G.ladder, s = w.s, base = { step: 3, steps: 5 };
    if (s.stage < 3 || w.u.drawn.value < 0.7) return { ...base, id: 'sky', text: T.sky, by: ['look'] };
    const n = E.tune.n;
    return { ...base, id: 'climb', text: T.climb, by: ['tune'], lo: T.lo, hi: T.hi, near: c01(n), dir: 1, to: 0.99, tip: T.climbTip };
  },
  ladder5(E, w) {
    const T = G.ladder, s = w.s, base = { step: 4, steps: 5 };
    if (s.stage < 2) return { ...base, id: 'walk', text: T.walk, by: ['walk'], near: c01(s.walked / 30) };
    if (s.stage === 2) {
      const low = s.low < 1.5, n = E.tune.n;
      return { ...base, id: low ? 'low' : 'high', text: low ? T.low : T.high, by: ['tune'], lo: T.lo, hi: T.hi, n: low ? 0 : 1, of: 3, near: low ? c01(1 - (n - 0.18) / 0.5) : c01(1 - Math.abs(n - 0.74) / 0.5), dir: low ? -1 : n < 0.74 ? 1 : -1, to: low ? 0.1 : 0.74 };
    }
    return { ...base, id: 'top', text: T.top, by: ['tune'], lo: T.lo, hi: T.hi, n: 2, of: 3, near: c01((E.tune.n - 0.5) * 2), dir: 1, to: 0.99, done: s.ending };
  },

  receiver(E, w) {
    const T = G.receiver, s = w.s, S = 4;
    if (s.stage < 2) return { id: 'arrive', step: 0, steps: S, text: T.arrive, by: ['walk'] };
    if (s.stage === 2) return { id: 'thoughts', step: 0, steps: S, text: T.thoughts, by: ['rest'], n: Math.min(2, s.arrived), of: 2 };
    if (s.stage === 3) return { id: 'follow', step: 1, steps: S, text: T.follow, by: s.quiet < 0.5 ? ['rest'] : ['look', 'act'], tip: T.followTip };
    if (s.stage === 4) return { id: 'riding', step: 1, steps: S, text: T.riding };
    if (s.stage === 5) {
      const n = [1, 2, 3].filter((i) => s.seen[i] > 3.2).length;
      const left = [1, 2, 3].filter((i) => s.seen[i] <= 3.2);
      if (s.quiet < 0.5) return { id: 'quiet', step: 2, steps: S, text: T.quiet, by: ['rest'], n, of: 3, near: c01(s.quiet * 2) };
      if (!left.length) return { id: 'heard', step: 3, steps: S, text: T.heard, n, of: 3 };
      const here = Math.round(s.sel), on = left.includes(here) && Math.abs(s.sel - here) < 0.25;
      const to = left.reduce((a, b) => (Math.abs(b - s.sel) < Math.abs(a - s.sel) ? b : a));
      return { id: 'faint', step: 2, steps: S, text: T.faint, by: ['tune'], lo: T.lo, hi: T.hi, n, of: 3, near: on ? 0.4 + 0.6 * c01(s.seen[here] / 3.2) : 0.12, dir: to > s.sel ? 1 : -1, to: w.STATIONS[to], marks: [1, 2, 3].filter((i) => s.seen[i] > 3.2).map((i) => w.STATIONS[i]), tip: T.faintTip };
    }
    if (s.stage === 6) return { id: 'heard', step: 3, steps: S, text: T.heard };
    return { id: 'dark', step: 3, steps: S, text: T.dark, by: ['rest'], done: s.done };
  },

  egg(E, w) {
    const T = G.egg, s = w.s, n = w.hours?.rung() ?? 0, of = w.hours?.of ?? 0;
    // (which way the next hour lies: 1 to your right, -1 to your left; the test player steers by it)
    const steer = ({ hours, s }) => { const g = hours.next(); return g && Math.abs(g.lon - s.lon) > 0.02 ? Math.sign((g.lon - s.lon) * s.steer) : 0; };
    if (s.phase === 'ride') return s.q > 0.93 ? { id: 'ember', step: 1, steps: 3, text: T.ember, by: ['ride'], n, of, near: c01(s.q) } : { id: 'ride', step: 0, steps: 3, text: n === of ? T.all : T.ride, by: ['ride'], n, of, near: c01(s.q), steer: steer(w), tip: T.rideTip };
    if (s.phase === 'rise') return { id: 'ember', step: 1, steps: 3, text: T.ember, n, of };
    return { id: 'above', step: 2, steps: 3, text: T.above, n, of, done: s.phase === 'seed' };
  },

  joke(E, w) {
    const T = G.joke, s = w.s, S = 6;
    const far = Math.hypot(E.player.pos.x, E.player.pos.z);
    if (s.phase === 'dark') return { id: 'walk', step: 0, steps: S, text: T.walk, by: ['walk'] };
    if (s.phase === 'sea') return { id: 'dark', step: 0, steps: S, text: T.dark, by: ['walk'] };
    if (s.phase === 'seed') return { id: 'seed', step: 0, steps: S, text: T.seed, by: far < 3.4 ? ['act'] : ['walk'], at: [0, 1.15, 0] };
    if (s.phase === 'tree') return { id: 'grow', step: 1, steps: S, text: T.grow, near: s.grow, at: [0, 4, 0], bare: true };
    if (s.phase === 'currents') {
      const m = w.u.meet.value;
      return { id: 'currents', step: 1, steps: S, text: T.currents, by: ['tune'], lo: T.lo, hi: T.hi, near: c01(1 - Math.abs(m) / 34) ** 1.5, dir: m > 0 ? -1 : 1, to: 0.5, tip: T.currentsTip, at: [0, 4, 0], bare: true };
    }
    if (s.phase === 'pendulum') return { id: 'hold', step: 2, steps: S, text: T.hold, by: ['act'], near: c01(1 - Math.abs(s.th) / 0.54), at: at3(w.bob.g.position), tip: T.holdTip };
    if (s.phase === 'ride') return { id: 'rideup', step: 3, steps: S, text: T.ride };
    if (s.phase === 'top') return { id: 'still', step: 3, steps: S, text: T.still, by: ['rest'], near: c01(s.still / 1.6) };
    if (s.phase === 'faces') {
      const c = w.cupAt, d = Math.hypot(E.player.pos.x - c.x, E.player.pos.z - c.z);
      return { id: 'cup', step: 4, steps: S, text: d < 2.6 ? T.drink : T.cup, by: d < 2.6 ? ['act'] : ['walk'], at: [c.x, 1.25, c.z] };
    }
    return { id: 'end', step: S, steps: S, text: T.end, done: true };
  },
};
