/*
 * Test chapter for the court (?test&at=try-court): the real court scene (assets/places/court.json and its painting,
 * chapters/place.js, as the story opens it; he starts at its feast_seat mark), or, where those files are not there,
 * the hall painting as a stand-in stage (scenes/stage.js); and the three moments of scenes/court.js run as the
 * chapters will run them:
 * the feast, the service (ending in the dark), then the undoing. After the undoing: "Ended. Press to play it again."
 * Not a level.
 *
 * The stand-in HUD (the play session's HUD does this in the game): a small panel of our own lettering, top left,
 * showing the five things the feast takes and the letter gives back: what he came for, the gold pull toward the bay,
 * his name, his clothes' colour (the moment dulls the hero himself; the panel shows a swatch), and the gold writing
 * (E.ui.heart).
 *
 * For tests: ch.result, ch.running, ch.moment (court.js's debug), ch.hud (what the panel shows), ch.runs.
 */
import { makeStage } from '../scenes/stage.js';
import { exists, every, until, wait } from '../scenes/kit.js';
import { makeCast } from '../cast.js';
import makePlace, { readPlaceInfo } from './place.js';

const INFO = (await exists('assets/places/court.json')) ? await readPlaceInfo('court') : null;

const own = (t) => ({ kind: 'own', t });

function makeHUD(E) {
  const el = document.createElement('div');
  el.id = 'court-hud';
  el.className = 'pp-strip pp-own';
  el.innerHTML = `<div data-k="aim">bring back the pearl</div>
<div data-k="pull"><span class="arrow">&#x2190;</span> the bay</div>
<div data-k="name"><span class="nm">son of kings</span></div>
<div data-k="colour"><span class="sw"></span> his robe</div>
<div data-k="writing">the gold writing</div>`;
  const st = document.createElement('style');
  st.textContent = `#court-hud { position: fixed; left: calc(10px + env(safe-area-inset-left)); top: calc(46px + env(safe-area-inset-top)); z-index: 3; pointer-events: none;
  font-size: 10.5px; line-height: 1.75; padding: .5em 1.6em .55em 1.3em; }
@media (max-width: 699px) { #court-hud { top: calc(150px + env(safe-area-inset-top)); } }
/* (on a tall screen in the camera's band, the slip goes onto the paper under the band, its five in a row: over the
   band's top it sat on the roof's ink and could not be read) */
body.banded #court-hud { top: calc(var(--band-bottom, 0px) + 34px); left: 12px; right: 12px; display: flex; flex-wrap: wrap; justify-content: center; gap: 0 1.3em; }
#court-hud > div { transition: opacity 1.2s ease, color 1.2s ease; }
#court-hud .off { opacity: .16; text-decoration: line-through; }
#court-hud .arrow { color: #b8892c; font-weight: 700; }
#court-hud .sw { display: inline-block; width: .9em; height: .9em; border-radius: 50%; vertical-align: -1px; margin-right: .35em; background: #6b3a8c; transition: background 1.5s ease; }
#court-hud .grey .sw { background: #7a7670; }
#court-hud .servant { color: #6a625a; }`;
  document.head.append(st);
  document.body.append(el);
  const S = { aim: true, pull: true, name: 'son of kings', colour: true, writing: true };
  const row = (k) => el.querySelector(`[data-k="${k}"]`);
  const show = () => {
    row('aim').classList.toggle('off', !S.aim);
    row('pull').classList.toggle('off', !S.pull);
    const nm = row('name').querySelector('.nm');
    nm.textContent = S.name;
    nm.classList.toggle('servant', S.name !== 'son of kings');
    row('colour').classList.toggle('grey', !S.colour);
    row('colour').classList.toggle('off', !S.colour);
    row('writing').classList.toggle('off', !S.writing);
    E.ui.heart(S.writing ? 1 : 0);
  };
  const set = (k, v) => {
    if (k === 'name') S.name = v ? 'son of kings' : 'servant';
    else if (k in S) S[k] = v;
    show();
  };
  show();
  return {
    S,
    take: (w) => set(w, false),
    give: (w) => set(w, true),
    reset: () => {
      Object.assign(S, { aim: true, pull: true, name: 'son of kings', colour: true, writing: true });
      show();
    },
    remove: () => {
      el.remove();
      st.remove();
      E.ui.heart(0);
    },
  };
}

function realCourt(E) {
  const ch = makePlace(E, 'court', INFO);
  ch.name = 'try-court';
  const seat = ch.marks?.feast_seat ?? ch.marks?.near_seat; // (his feast seat, as the story brings him in)
  if (seat) ch.spawn = { x: seat.x, z: seat.z, facing: Math.PI };
  const enter0 = ch.enter;
  ch.enter = (from) => {
    enter0?.(from);
    E.ui.banner('TEST: THE COURT — NOT A LEVEL');
  };
  const leave0 = ch.leave;
  ch.leave = (to) => {
    E.ui.banner(null);
    leave0?.(to);
  };
  return ch;
}

export default function makeTryCourt(E) {
  const ch = INFO?.shot ? realCourt(E) : stage(E);
  return withCourt(E, ch);
}

function stage(E) {
  const ch = makeStage(E, {
    name: 'try-court',
    paintings: ['assets/paintings/court.jpg', 'src/scenes/standin/court-hall.jpg', 'src/scenes/standin/07-hall-1.jpg'],
    fovH: 50,
    pitch: -4,
    stand: { u: 0.502, v: 0.85, h: 0.06 },
    walk: { left: 5, right: 5, near: 9.2, far: 0.4 },
    zoom: { wide: 1.5, far: 1, farAt: 12 },
    sign: 'TEST: THE COURT — NOT A LEVEL',
  });
  ch.spawn = { x: 0, z: 4.6, facing: Math.PI }; // (near the eye, the table between him and the stair)
  return ch;
}

function withCourt(E, ch) {
  const enter0 = ch.enter;
  const leave0 = ch.leave;
  let hud = null;
  let stopWatch = null;
  let stopRules = null;
  let cast = null;
  ch.runs = 0;
  ch.enter = async (from) => {
    enter0(from);
    hud?.remove();
    hud = makeHUD(E);
    ch.hud = hud.S;
    // play's rules (story.js), here too: the action word is laid at the thing (the engine's own prompt is kept but not
    // shown), and a press with nothing near hastens the poem's line
    E.ui.wordMode?.(true);
    let acts0 = E.state.acts;
    stopRules?.();
    stopRules = every(E, (dt) => {
      if (E.state.acts > acts0 && !E.ui.promptShowing) E.ui.hasten?.();
      acts0 = E.state.acts;
      cast?.update(dt);
    });
    // the kinsman at the near table, as the story stands him (cast.json kinsman, look b)
    cast?.dispose();
    cast = null;
    const km = ch.marks?.near_kinsman;
    if (km) {
      cast = makeCast(E, { scene: ch.scene, nav: ch.nav ? { nearest: (...a) => ch.nav.nearest(...a) } : null, have: [] });
      try {
        const k = await cast.add({ id: 'kinsman', who: 'kinsman', variant: 'b', pose: 'stand', at: { x: km.x, z: km.z, facing: Math.PI }, tall: 1.55 });
        k.face(Math.PI);
      } catch (e) {
        console.warn('try-court: no kinsman', e);
      }
      // the king on his throne, as the story seats him (ch3, 12-14: the cast's shadow king between the two stones at
      // x 0, not the place's old mark; no rock, only the breath)
      try {
        const { KING_AT, kingBreath } = await import('../scenes/court.js');
        const kg = await cast.add({ id: 'king', who: 'king', variant: 'shadow', pose: 'seated', at: { ...KING_AT, facing: 0 }, tall: 1.75, face: 0 });
        kingBreath(kg);
      } catch (e) {
        console.warn('try-court: no king', e);
      }
    }
    if (!(await exists('src/scenes/court.js'))) return;
    const m = await import('../scenes/court.js');
    ch.moment = m.debug;
    const go = () => {
      ch.result = null;
      ch.runs++;
      hud.reset();
      const o = { take: hud.take, give: hud.give, cast };
      // (?court=undoing: the waking alone, from the dark the service leaves; ?court=feast: the feast and the service)
      const from = new URLSearchParams(location.search).get('court');
      ch.running = (async () => {
        if (from !== 'undoing') {
          await m.feast(E, o);
          await m.service(E, o);
          // (?court=feast: the feast and the service alone, a test's start point; the picture opened again after)
          if (from === 'feast') {
            await m.openEyes(E, 1.5);
            for (const w of ['aim', 'name', 'colour', 'writing']) hud.give(w);
            return true;
          }
        } else {
          // (as the service leaves it: the picture dark, and all the feast took still taken)
          if (E.picture?.u?.fade) E.picture.u.fade.value = 0;
          for (const w of ['aim', 'pull', 'name', 'colour', 'writing']) hud.take(w);
        }
        await m.undoing(E, o);
        return true;
      })().then(
        async (r) => {
          ch.result = r;
          ch.running = null;
          // (one line gone before the next shows: on a phone two lines cross-faded into a smear)
          if (E.ui.cardShowing) {
            await until(E, () => !E.ui.cardShowing);
            await wait(E, 0.45);
          }
          E.ui.card(own('Ended. Press to play it again.'), 30);
          // the next press the engine gets (the hands are back) starts it again
          const a0 = E.state.acts;
          stopWatch?.();
          stopWatch = every(E, () => {
            if (E.state.acts > a0 && !ch.running) {
              stopWatch();
              stopWatch = null;
              E.ui.clearCards();
              go();
            }
          });
        },
        (e) => {
          ch.running = null;
          console.error(e);
        },
      );
    };
    go();
  };
  ch.leave = (to) => {
    stopWatch?.();
    stopWatch = null;
    stopRules?.();
    stopRules = null;
    cast?.dispose();
    cast = null;
    E.ui.wordMode?.(false);
    E.ui.clearMarks?.();
    hud?.remove();
    hud = null;
    leave0(to);
  };
  return ch;
}
