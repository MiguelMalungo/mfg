/* The play session's name for the mirror (scene `robe`): `await (await import('./scenes/mirror.js')).default(S, beat)`.
 * Only S.E is used; beat.lines (default true), beat.onPour(hero) dresses him in the robe. README.md says more. */
import { play } from './robe.js';
export default (S, beat = {}) => play(S.E, { lines: beat.lines, onPour: beat.onPour });
