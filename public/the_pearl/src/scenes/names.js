/* The play session's name for the three names (scene `bay`): `await (await import('./scenes/names.js')).default(S, beat)`.
 * S is the play session's scene handle (only S.E is used); beat.lines (default true). README.md says more. */
import { play } from './bay.js';
export default (S, beat = {}) => play(S.E, { lines: beat.lines });
