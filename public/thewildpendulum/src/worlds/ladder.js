/*
 * World 6, The Ladder. Short 7: "A rock. A plant. A dog. You." One valley, lived in four ways, and at the top the
 * calm sea. Each life is a place of its own in the engine (ladder, ladder2 … ladder5), all but the last in the one
 * valley of ladder/place.js. The first is the one the home room's piece opens; each leads to the next, and the
 * sea leads home.
 */
import { makePlace } from './ladder/place.js';
import { makeRock } from './ladder/rock.js';
import { makePlant } from './ladder/plant.js';
import { makeDog } from './ladder/dog.js';
import { makeYou } from './ladder/you.js';
import { makeSea } from './ladder/sea.js';

export default async function makeLadder(E) {
  const place = await makePlace(E);
  const rock = makeRock(E, place);
  for (const w of [makePlant(E, place), makeDog(E, place), makeYou(E, place), makeSea(E, place)]) E.add(w);
  return rock;
}
