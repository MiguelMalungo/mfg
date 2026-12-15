/*
 * Test chapter for the spiral (?test&at=try-coils): the real `coils` place (assets/places/coils.json and .glb, the
 * painting assets/paintings/coils.jpg; chapters/place.js, as the story opens it; he starts at its `start` mark, where
 * he comes off the rock onto the whirl), or, where those files are not there, the spiral painting as a stand-in
 * stage (scenes/stage.js); and the moment itself (scenes/coils.js) started as a chapter would start it. When it ends: "Ended. Press to play it
 * again." and the next press plays it anew (from the painting as painted). Not a level.
 *   ch.result   what the last run resolved with (null while one runs)
 *   ch.running  true while a run is going
 *   ch.moment   the run's own debug state (coils.js: phase, s, length, dist, near, took, ripples, glints, path ...)
 *   ch.runs     how many runs have started; ch.ended: waiting for the press to play again
 *   ch.input0   the engine's own input.move and input.takeActs, to check the hands were given back
 *   ch.nav0     the stage's own floor, to check it was given back
 *
 * On the stand-in stage the painter stood on a cliff: the eye is high and looks down (pitch -12 fits the painted
 * vortex's rings: tools/coils-cam.py draws circles of the sea's plane over the painting), his rock's top is y 0 and
 * the sea 2 m below. In the real place the whirl is walked as level ground, y 0, and the eye stands 9.2 m over it.
 */
import { makeStage } from '../scenes/stage.js';
import { exists, until, every, fade } from '../scenes/kit.js';
import { wear, wearUpdate } from '../wear.js';
import makePlace, { readPlaceInfo } from './place.js';

const REAL = (await exists('assets/places/coils.json')) && (await exists('assets/places/coils.glb')) ? await readPlaceInfo('coils') : null;

function realCoils(E) {
  const ch = makePlace(E, 'coils', REAL);
  ch.name = 'try-coils';
  const st = ch.marks?.start;
  if (st) ch.spawn = { x: st.x, z: st.z, facing: st.facing ?? Math.PI };
  const enter0 = ch.enter;
  ch.enter = (from) => {
    enter0?.(from);
    E.ui.banner('TEST: THE SPIRAL — NOT A LEVEL');
  };
  return ch;
}

export default function makeTryCoils(E) {
  const ch = REAL?.shot ? realCoils(E) : stage(E);
  ch.real = !!REAL?.shot;
  return withCoils(E, ch);
}

function stage(E) {
  const ch = makeStage(E, {
    name: 'try-coils',
    paintings: ['assets/paintings/coils-2x.jpg', 'assets/paintings/coils.jpg', 'src/scenes/standin/11-serpent-3.jpg'],
    fovH: 60,
    pitch: -12,
    stand: { u: 0.454, v: 0.83, h: 0.08 },
    walk: { left: 1.5, right: 1.5, near: 0.8, far: 0.8 },
    zoom: { wide: 1, far: 2.3, farAt: 24 },
    sign: 'TEST: THE SPIRAL — NOT A LEVEL',
  });
  ch.shot.sea = -2;
  return ch;
}

function withCoils(E, ch) {
  const enter0 = ch.enter;
  const leave0 = ch.leave;
  let gen = 0;
  let stopWear = null;
  ch.result = null;
  ch.running = false;
  ch.moment = null;
  ch.runs = 0;
  ch.ended = false;
  ch.enter = async (from) => {
    enter0(from);
    const my = ++gen;
    if (!(await exists('src/scenes/coils.js'))) return; // (the moment not built yet: the stage alone)
    const m = await import('../scenes/coils.js');
    // (what he wears takes his pose each frame: story.js does this in the game; here, for the worn pearl)
    stopWear?.();
    stopWear = every(E, () => wearUpdate(E));
    ch.input0 = { move: E.input.move, take: E.input.takeActs };
    ch.nav0 = ch.nav;
    (async () => {
      while (my === gen) {
        await wear(E, 'pearl', false); // (each run starts with the pearl still in the whirl)
        ch.moment = {};
        ch.result = null;
        ch.running = true;
        ch.runs++;
        // (round 2: it holds on its end, under the ink, with "Ended"; the picture comes back only for the next run)
        ch.result = (await m.play(E, { moment: ch.moment, fadeIn: false })) ?? true;
        ch.running = false;
        if (my !== gen) break;
        E.ui.card({ kind: 'own', t: 'Ended. Press to play it again.' }, 6);
        ch.ended = true;
        const a0 = E.state.acts;
        await until(E, () => E.state.acts > a0 || my !== gen);
        ch.ended = false;
        if (my === gen) await fade(E, 1, 0.6);
      }
    })();
  };
  ch.leave = (to) => {
    gen++;
    fade(E, 1, 0); // (never leave the picture under the ink)
    stopWear?.();
    stopWear = null;
    leave0(to);
  };
  return ch;
}
