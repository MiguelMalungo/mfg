/*
 * Test chapter for the promise at the hall's end (?test&at=try-promise): the real place `hallend`
 * (assets/places/hallend.json, makePlace, as the story opens it), he coming in from the hall's near edge (its mark
 * `start`) in the gold robe (robe.glb, worn as the game wears things), and the moment (scenes/promise.js) called in
 * play's order with stand-ins for play's beats (briefs/promise-target.md):
 *   wake (he walks to the foot of the steps; the cloud wakes), with J 9;
 *   his one act, "let go" (the prompt, then a press): lift, with J 10 while it goes: the frame dissolves into the
 *   target painting itself, a plate (scenes/plate.js, round 11), held about 5 s, and back to him at its figure's
 *   place without his robe; write ('go' shows); he is free: J 12 (waited on) while he walks, then the sea line with
 *   release() as it shows (as play's ch1 has it since 12-14); leave. Each line shows once.
 * Then "Ended. Press to play it again.", and the next press puts the robe back on him and plays it anew.
 *   ch.result   what the last run ended with (null while one runs)
 *   ch.running  true while a run is going
 *   ch.moment   the run's debug state (promise.js P.state, and here: step, acts)
 *   ch.P        the run's promise() handle
 *   ch.runs, ch.ended, ch.input0 (the engine's own input.move / takeActs, to check the hands were given back)
 */
import { exists, until, wait, hands, prompt } from '../scenes/kit.js';
import { LINES } from '../scenes/lines.js';
import makePlace, { readPlaceInfo } from './place.js';
import { wear, wearUpdate } from '../wear.js';

const INFO = (await exists('assets/places/hallend.json')) ? await readPlaceInfo('hallend') : null;
const SIGN = 'TEST: THE PROMISE — NOT A LEVEL';

export default function makeTryPromise(E) {
  const ch = makePlace(E, 'hallend', INFO || {});
  ch.name = 'try-promise';
  ch.real = !!INFO?.shot;
  const at = ch.marks?.start || ch.marks?.stop; // (he comes in and walks to the steps' foot himself)
  if (at && Number.isFinite(at.x)) ch.spawn = { x: at.x, z: at.z, facing: Number.isFinite(at.facing) ? at.facing : Math.PI };
  const enter0 = ch.enter;
  const leave0 = ch.leave;
  let gen = 0;
  Object.assign(ch, { result: null, running: false, moment: null, runs: 0, ended: false, P: null });

  /** Puts the robe on him (the game's way: wear.js, then the look dresses it as a figure). */
  const robeOn = async () => {
    if (!(await wear(E, 'robe', true))) return false;
    const g = E.hero.worn?.robe?.group;
    if (g && !g.userData.dressed) {
      E.look?.figure?.(g);
      g.userData.dressed = true;
    }
    wearUpdate(E);
    return true;
  };

  ch.enter = async (from) => {
    await enter0?.(from);
    E.ui.banner?.(SIGN);
    E.ui.clearCards();
    const my = ++gen;
    if (!(await exists('src/scenes/promise.js'))) return;
    const { promise } = await import('../scenes/promise.js');
    ch.input0 = { move: E.input.move, take: E.input.takeActs };
    (async () => {
      while (my === gen) {
        // (again: the last run's cards cleared first; the robe goes back on him only for a new run)
        if (ch.runs) E.ui.clearCards();
        if (ch.runs && ch.nav && ch.spawn) E.hero.place(ch.nav, ch.spawn.x, ch.spawn.z, ch.spawn.facing, E.hero.pos.y);
        E.glow?.('heart_gold', 0);
        // (the moment's framing from its very first frame: on a phone the tall slice at once, not a zoomed shot first)
        const P = promise(E, { scene: ch.scene, marks: ch.marks });
        ch.P = P;
        P.take(true);
        await robeOn();
        ch.result = null;
        ch.running = true;
        ch.runs++;
        const H = hands(E);
        H.still(true); // (play's lock: he stands at the stop until the promise is written)
        const mom = (ch.moment = P.state);
        Object.assign(mom, { step: 'wake', acts: 0 });
        await wait(E, 0.6);
        // 1. he walks to the foot of the steps; the cloud wakes; J 9 while it does (play: wait false)
        const waking = P.wake();
        E.ui.card(LINES.garment, 6);
        await waking;
        if (my !== gen) break;
        // 2. his one act: let go (play's thing with the word; here the prompt and a press)
        mom.step = 'let go';
        H.catchActs(true);
        H.acts();
        await until(E, () => {
          prompt(E, 'let go');
          return H.acts() > 0 || my !== gen;
        });
        prompt(E, null);
        H.catchActs(false);
        if (my !== gen) break;
        mom.step = 'lift';
        E.hero.play?.('Doff')?.then?.(() => E.hero.unpose?.());
        const lifting = P.lift();
        E.ui.card(LINES.yellowRobe, 5);
        await lifting;
        // 3. the way on shows ('go'), before his hands are given back
        mom.step = 'write';
        await P.write();
        // he is free (play's lock: false): J 12, waited on, while he walks; then the sea line, and release() as it
        // shows (play's ch1 since 12-14: J 14 and J 15 come on the stair)
        mom.step = 'free';
        H.still(false);
        E.ui.card(LINES.ifThouGo, 5.5);
        await wait(E, 5.5);
        if (my !== gen) break;
        E.ui.card(LINES.sea, 5.5);
        mom.step = 'release';
        await P.release();
        mom.step = 'released';
        await wait(E, 4.5);
        // (as play leaves it, with its scene: the moment's framing stays to the chapter's end, no band let go inside the
        // scene, which was the hard cut at the end of round 7's films; his colours come back over 1.5 s)
        await P.fadeOut(1.5);
        P.leave({ keepFrame: true });
        H.release();
        ch.result = { done: P.done };
        ch.running = false;
        mom.step = 'ended';
        if (my !== gen) break;
        E.ui.card({ kind: 'own', t: 'Ended. Press to play it again.' }, 6);
        ch.ended = true;
        const a0 = E.state.acts;
        await until(E, () => E.state.acts > a0 || my !== gen);
        ch.ended = false;
      }
    })();
  };
  // where he is on the screen, for the words to keep off him (as story.js tells the ui in the game; without it the
  // poem's cards lay across his back on a phone, over the writing)
  const figureBox = () => {
    if (!E.ui.figure || !E.camera || !E.canvas) return;
    const h = E.hero;
    const r = E.canvas.getBoundingClientRect();
    const at = (y) => {
      const v = E.hero.pos.clone().setY(h.pos.y + y).project(E.camera);
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height, z: v.z };
    };
    const a = at(0);
    const b = at(h.height * 1.05);
    if (a.z > 1 || b.z > 1) return E.ui.figure(null);
    const hgt = Math.max(8, a.y - b.y);
    E.ui.figure({ x: a.x - hgt * 0.3, y: b.y, w: hgt * 0.6, h: hgt });
  };
  const update0 = ch.update;
  ch.update = (dt) => {
    update0?.(dt);
    wearUpdate(E); // (what he wears takes his pose: the story does this in the game)
    figureBox();
  };
  ch.leave = (to) => {
    gen++;
    ch.P?.leave();
    E.ui.banner?.(null);
    leave0?.(to);
  };
  return ch;
}
