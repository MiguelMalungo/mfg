/*
 * Test chapter for the three names (?test&at=try-bay): the real bay (assets/places/bay.json, its GLB and its painting,
 * chapters/place.js, as the story opens it; he starts on the rock at its `names` mark, where the painted boy stood),
 * or, where those files are not there, the bay painting as a stand-in stage (scenes/stage.js); and the moment itself
 * (scenes/bay.js) started as a chapter would start it. Not a level.
 *
 * When the moment ends: "Ended. Press to play it again." and the next press (which reaches the engine again, so
 * this also shows the hands were given back) starts it again. For tests: ch.result (what it resolved with, or
 * null while it runs), ch.running (its promise), ch.moment (its own debug state), ch.runs (how many times begun),
 * ch.real (the real place, not the stand-in).
 */
import { makeStage } from '../scenes/stage.js';
import { exists } from '../scenes/kit.js';
import makePlace, { readPlaceInfo } from './place.js';

const ENDED = { kind: 'own', t: 'Ended. Press to play it again.' }; // (the test chapter's own words, not the game's)
const INFO = (await exists('assets/places/bay.json')) && (await exists('assets/places/bay.glb')) ? await readPlaceInfo('bay') : null;

function realBay(E) {
  const ch = makePlace(E, 'bay', INFO);
  ch.name = 'try-bay';
  ch.real = true;
  const at = ch.marks?.names;
  if (at && Number.isFinite(at.x)) ch.spawn = { x: at.x, z: at.z, facing: Number.isFinite(at.facing) ? at.facing : ch.spawn?.facing ?? Math.PI };
  const enter0 = ch.enter;
  ch.enter = (from) => {
    enter0?.(from);
    E.ui.banner('TEST: THE THREE NAMES — NOT A LEVEL');
  };
  const leave0 = ch.leave;
  ch.leave = (to) => {
    E.ui.banner(null);
    leave0?.(to);
  };
  return ch;
}

function stage(E) {
  const ch = makeStage(E, {
    name: 'try-bay',
    paintings: ['assets/paintings/bay.jpg', 'src/scenes/standin/11-serpent-4.jpg'],
    fovH: 55,
    pitch: -4,
    stand: { u: 0.219, v: 0.755, h: 0.087 },
    walk: { left: 2.5, right: 3, near: 1, far: 2.5 },
    window: { close: 1, tall: 0 }, // (the whole painting: the coil round the pearl is the scene)
    sign: 'TEST: THE THREE NAMES — NOT A LEVEL',
  });
  ch.real = false;
  return ch;
}

export default function makeTryBay(E) {
  const ch = INFO?.shot ? realBay(E) : stage(E);
  let m = null;
  let acts0 = 0;
  ch.runs = 0;
  ch.result = null;
  const begin = () => {
    ch.result = null;
    ch.moment = {};
    ch.runs++;
    ch.running = m.play(E, { state: ch.moment }).then(
      (r) => {
        ch.result = r ?? true;
        E.ui.card(ENDED, 600);
        acts0 = E.state.acts;
      },
      (e) => console.error(e),
    );
  };
  const enter0 = ch.enter;
  ch.enter = async (from) => {
    await enter0?.(from);
    if (!(await exists('src/scenes/bay.js'))) return; // (the moment not built yet: the scene alone)
    m = await import('../scenes/bay.js');
    begin();
  };
  const update0 = ch.update;
  ch.update = (dt) => {
    update0?.(dt);
    // ended, and a press came to the engine: again
    if (m && ch.result && E.state.acts > acts0) {
      E.ui.clearCards();
      begin();
    }
  };
  return ch;
}
