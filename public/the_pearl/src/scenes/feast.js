/*
 * The play session's name for the court's moments (scene `court`): `await (await import('./scenes/feast.js')).default(S, beat)`.
 *   beat.part: 'feast' | 'service' | 'undoing' (none: the feast, then the service)
 *   beat.take(what) / beat.give(what): the HUD's taking and giving back (README.md). Without them, S.heart is told:
 *     aim -> { text: null }, pull -> { pull: null }, name -> { name: 'servant' }, writing -> { bright: 0, lost: true },
 *     and back: aim -> { text: beat.aimText }, pull -> { pull: beat.pullMark }, name -> { name: 'son of kings' },
 *     writing -> { bright: 1, lost: false }. 'colour' and 'picture' are done by the moment itself.
 *   beat.lines (default true).
 */
import { feast, service, undoing } from './court.js';

export default async function (S, beat = {}) {
  const E = S.E;
  const set = (v) => S.heart?.set?.(v);
  const TAKE = { aim: () => set({ text: null }), pull: () => set({ pull: null }), name: () => set({ name: 'servant' }), writing: () => set({ bright: 0, lost: true }) };
  const GIVE = {
    aim: () => set({ text: beat.aimText ?? null }),
    pull: () => set({ pull: beat.pullMark ?? null }),
    name: () => set({ name: 'son of kings' }),
    writing: () => set({ bright: 1, lost: false }),
  };
  const take = beat.take ?? ((w) => TAKE[w]?.());
  const give = beat.give ?? ((w) => GIVE[w]?.());
  const o = { lines: beat.lines, take, give };
  if (beat.part === 'feast') return feast(E, o);
  if (beat.part === 'service') return service(E, o);
  if (beat.part === 'undoing') return undoing(E, o);
  await feast(E, o);
  return service(E, o);
}
