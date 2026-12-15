/*
 * Test chapter for the mirror (?test&at=try-robe): the real robe place (assets/places/robe.json, makePlace, as the
 * story opens it; he stands at its mark robe_meet), else the robe painting as a stand-in stage (scenes/stage.js); and
 * the moment itself (scenes/robe.js) started as the chapter starts it: mirror(), a pause for the speech, reach(). When it ends: "Ended. Press to play it again."
 * and the next press takes the robe off him again and plays it anew. Not a level.
 *   ch.result   what the last run resolved with (null while one runs)
 *   ch.running  true while a run is going
 *   ch.moment   the run's own debug state (robe.js: phase, moved, raised, dist, mirrorErr, ...)
 *   ch.runs     how many runs have started; ch.ended: waiting for the press to play again
 *   ch.input0   the engine's own input.move and input.takeActs, to check the hands were given back
 */
import { makeStage, STAGES } from '../scenes/stage.js';
import { exists, until, wait } from '../scenes/kit.js';
import makePlace, { readPlaceInfo } from './place.js';
import { wearUpdate } from '../wear.js';

// the real robe place (assets/places/robe.json, its GLB and its painting, as the story opens it), else the stand-in
const INFO = (await exists('assets/places/robe.json')) && (await exists('assets/places/robe.glb')) ? await readPlaceInfo('robe') : null;
const SIGN = 'TEST: THE MIRROR — NOT A LEVEL';

function realRobe(E) {
  const ch = makePlace(E, 'robe', INFO);
  ch.name = 'try-robe';
  ch.real = true;
  // he stands where the story stops him (robe_meet), facing where his mirror will stand (the mark `mirror`)
  const at = ch.marks?.robe_meet || ch.marks?.start;
  const to = ch.marks?.mirror;
  if (at && Number.isFinite(at.x)) {
    const facing = to ? Math.atan2(to.x - at.x, to.z - at.z) : Number.isFinite(at.facing) ? at.facing : ch.spawn?.facing ?? 0;
    ch.spawn = { x: at.x, z: at.z, facing };
  }
  const enter0 = ch.enter;
  ch.enter = async (from) => {
    await enter0?.(from);
    E.ui.banner(SIGN);
  };
  const leave0 = ch.leave;
  ch.leave = (to) => {
    E.ui.banner(null);
    leave0?.(to);
  };
  return ch;
}

export default function makeTryRobe(E) {
  const ch = INFO?.shot
    ? realRobe(E)
    : makeStage(E, { ...STAGES.robe, name: 'try-robe', sign: SIGN }); // (the stand-in: the treasurers ~3 m either side)
  ch.real ??= false;
  const enter0 = ch.enter;
  const leave0 = ch.leave;
  let gen = 0;
  ch.result = null;
  ch.running = false;
  ch.moment = null;
  ch.runs = 0;
  ch.ended = false;
  ch.enter = async (from) => {
    await enter0?.(from);
    E.ui.clearCards(); // (no other chapter's words: the yard's hello)
    const my = ++gen;
    if (!(await exists('src/scenes/robe.js'))) return; // (the moment not built yet: the stage alone)
    const m = await import('../scenes/robe.js');
    ch.input0 = { move: E.input.move, take: E.input.takeActs };
    (async () => {
      while (my === gen) {
        m.unrobe(E);
        if (ch.runs && ch.nav && ch.spawn) E.hero.place(ch.nav, ch.spawn.x, ch.spawn.z, ch.spawn.facing, E.hero.pos.y); // (again from where he stops)
        ch.moment = {};
        ch.result = null;
        ch.running = true;
        ch.runs++;
        // (the poem's order: the mirror, then the robe's speech (the play session's cards; here a 3 s pause and no
        // words), then the reach and the pour)
        const still = await m.mirror(E, { moment: ch.moment });
        ch.stillAt = E.state.t;
        await wait(E, 3);
        if (my !== gen) break;
        ch.result = (await still.reach()) ?? true;
        ch.running = false;
        if (my !== gen) break;
        E.ui.card({ kind: 'own', t: 'Ended. Press to play it again.' }, 6);
        ch.ended = true;
        const a0 = E.state.acts;
        await until(E, () => E.state.acts > a0 || my !== gen);
        ch.ended = false;
      }
    })();
  };
  const update0 = ch.update;
  ch.update = (dt) => {
    update0?.(dt);
    wearUpdate(E); // (what he wears takes his pose: the story does this in the game, story.js)
  };
  ch.leave = (to) => {
    gen++;
    leave0(to);
  };
  return ch;
}
