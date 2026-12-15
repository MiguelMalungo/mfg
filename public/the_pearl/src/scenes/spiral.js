/* The play session's name for the spiral (scene `coils`): `await (await import('./scenes/spiral.js')).default(S, beat)`.
 * Only S.E is used; beat.lines (default true). README.md says more. */
import { play } from './coils.js';
export default (S, beat = {}) => play(S.E, { lines: beat.lines });
