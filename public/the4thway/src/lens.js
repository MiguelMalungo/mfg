/*
 * How much of the world is seen, for each shape of screen. The field of view is measured up and down, so a wide,
 * low screen (a phone on its side) would see far too much to each side, with everything small and the edges
 * pulled; and an upright one hardly 36 degrees across. So:
 *   wide:    never more than 96 degrees across (70 up and down at 16:10, 54 on a phone held sideways)
 *   squarish: 70, as the game was composed
 *   upright: 77
 */
const D = Math.PI / 180;
export const fieldOfView = (aspect) => {
  if (aspect >= 1) return Math.max(54, Math.min(70, (2 * Math.atan((Math.tan(35 * D) * 1.6) / aspect)) / D));
  const k = Math.min(1, (1 - aspect) / 0.25);
  return 70 + 7 * k * k * (3 - 2 * k);
};
