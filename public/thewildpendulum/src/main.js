/*
 * The Wild Pendulum. Starts the engine and builds the places (one file each in worlds/).
 * See engine.js for how a place is made, and BUILD.md for the state of each.
 */
import { makeEngine } from './engine.js';
import makePlain, { MODES } from './worlds/plain.js';
import { makeMusic } from './music.js';
import { makeSfx } from './sfx.js';
import { makeGuide } from './guide.js';

const E = await makeEngine({ audioModes: MODES });
// (the songs, played in layers that follow each place: it wraps E.add, so it comes before the places)
E.music = makeMusic(E);
// (short sounds for what you do, in the songs' own notes; and the guide: what each place asks of you)
E.sfx = makeSfx(E);
E.guide = makeGuide(E);
const want = E.params.get('only')?.split(',');
const makers = [
  ['chamber', () => import('./worlds/chamber.js')],
  ['plain', async () => ({ default: makePlain })],
  ['pond', () => import('./worlds/pond.js')],
  ['descent', () => import('./worlds/descent.js')],
  ['tide', () => import('./worlds/tide.js')],
  ['ladder', () => import('./worlds/ladder.js')], // (it adds its five lives itself: ladder, ladder2 … ladder5)
  ['receiver', () => import('./worlds/receiver.js')],
  ['block', () => import('./worlds/block.js')],
  ['beach', () => import('./worlds/beach.js')],
  ['egg', () => import('./worlds/egg.js')],
  ['joke', () => import('./worlds/joke.js')],
];
for (const [name, load] of makers) {
  if (want && !want.includes(name)) continue;
  try {
    const mod = await load();
    E.add(await mod.default(E));
  } catch (e) {
    // (a place that is not built yet, or fails to build, is left out; the rest of the game still runs)
    if (E.DEBUG) console.warn('world not loaded:', name, e);
  }
}
await E.run(E.worlds.chamber ? 'chamber' : 'plain');
