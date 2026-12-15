/*
 * Test chapter for the flight (?test&at=try-flight): the eagle painting as a plain stand-in stage (scenes/stage.js),
 * and the moment itself (scenes/flight.js) started as a chapter would start it; it takes over the picture for its
 * minute and gives it back. When it has ended: "Ended. Press to play it again." Not a level.
 *
 * For tests: ch.running (true while it flies), ch.result (what it resolved with), ch.moment (its live state),
 * ch.runs, ch.clean (after each end: were the hands, the chapter's scene and the picture given back as they were).
 */
import { makeStage } from '../scenes/stage.js';
import { exists, hands, until } from '../scenes/kit.js';

const AGAIN = { kind: 'own', t: 'Ended. Press to play it again.' };

export default function makeTryFlight(E) {
  const ch = makeStage(E, {
    name: 'try-flight',
    paintings: ['src/scenes/standin/10-letter-eagle-3.jpg'],
    fovH: 50,
    pitch: -2,
    stand: { u: 0.573, v: 0.5, h: 0.08 },
    walk: { left: 1, right: 1, near: 0.5, far: 0.5 },
    tone: 0.45,
    sign: 'TEST: THE FLIGHT — NOT A LEVEL',
  });
  ch.result = null;
  ch.running = false;
  ch.runs = 0;
  ch.clean = null;
  let mod = null;
  Object.defineProperty(ch, 'moment', { get: () => mod?.now ?? null });
  let looping = false;

  async function loop() {
    if (looping) return;
    looping = true;
    try {
      for (;;) {
        const before = { move: E.input.move, take: E.input.takeActs, n: ch.scene.children.length };
        ch.running = true;
        ch.result = null;
        ch.runs++;
        const r = await mod.play(E);
        ch.result = r ?? true;
        ch.running = false;
        ch.clean = {
          hands: E.input.move === before.move && E.input.takeActs === before.take,
          scene: ch.scene.children.length === before.n,
          picture: E.picture.scenePass.scene === ch.scene,
        };
        if (E.chapter !== ch) return;
        E.ui.card(AGAIN, 3600);
        const h = hands(E);
        h.still(true);
        h.catchActs(true);
        await until(E, () => h.acts() > 0 || E.chapter !== ch);
        h.release();
        E.ui.clearCards();
        if (E.chapter !== ch) return;
      }
    } finally {
      looping = false;
    }
  }

  const enter0 = ch.enter;
  ch.enter = async (from) => {
    enter0(from);
    if (!(await exists('src/scenes/flight.js'))) return; // (the moment not built yet: the stage alone)
    mod = await import('../scenes/flight.js');
    loop();
  };
  return ch;
}
