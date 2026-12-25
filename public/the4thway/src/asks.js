/*
 * What the line should ask for at a stone or before the companion, said only once it is true for a moment: walking
 * past a stone used to change the words eight times in seven seconds. Also when a line that is still true is
 * worth saying again.
 */
// how long each has to hold before it is said (null: nothing near)
const WAIT = { read: 0.15, light: 0.15, go: 0.7, beside: 0.9, round: 1.3, left: 0.9, right: 0.9, behind: 0.9, beyond: 0.9 };
const AGAIN = 30; // seconds without a word, with nothing done

export const createAsks = () => {
  let now = null, next = null, since = 0;
  return {
    /** raw: what would be asked this very moment; calm: the player is not walking on; more: seconds longer, before a side is named anew. */
    settle(raw, t, calm, more = 0) {
      if (raw !== next) (next = raw), (since = t);
      // whoever walks on is not told to turn or go round
      if (!calm && (WAIT[raw] >= 0.9)) since = t;
      if (next !== now && t - since > (WAIT[next] ?? 0.5) + (next === 'ahead' ? 0 : more)) now = next;
      return now;
    },
    /** The line speaks of another place now: what was settled about the last one says nothing about it. to: what is said of the new one at once. */
    clear: (to = null) => (now = next = to),
    get now() {
      return now;
    },
    /** Nothing has been said or done for a while: say it once more. quiet: since when. */
    again: (t, quiet) => t - quiet > AGAIN,
  };
};

const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];
/** The stones still to read. */
export const stonesLeft = (n, read) =>
  read ? `${COUNT[n]} ${n === 1 ? 'stone' : 'stones'} more.${read < 3 ? ' Hold Space to see where the next one stands.' : ''}` : 'Find the standing stones and read each one by your light.';
/** The masks still to face. */
export const masksLeft = (n, faced) => (faced < 2 ? 'The masks with gold in their cracks speak. Hold your light on each, until it falls.' : `${COUNT[n]} more ${n === 1 ? 'mask speaks' : 'masks speak'}.`);
/** The line, with the side on which its place lies when that is out of the picture. */
export const withSide = (line, side) => {
  if (!line || side === 'ahead') return line;
  const at = side === 'behind' ? 'behind you' : side === 'beyond' ? 'beyond the flower' : `to your ${side}`;
  return line.replace(/(Go to the next lamp, [a-z]+|the first lamp, do|where the sleepers walk|the middle of the rings)\./, `$1, ${at}.`);
};
