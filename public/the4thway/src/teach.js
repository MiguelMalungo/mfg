/*
 * The first minute teaches by doing: look, walk, raise the light, remember yourself. One at a time, each only when
 * it is wanted, and gone as soon as it is done; whoever does it without being told never sees the words. One that is
 * not taken up steps back after some seconds, and comes again later: it stands where the line says what to do next.
 * (The whole list is in the menu.) A player who has been here before is not taught again.
 */
import { caps } from './words.js';

export const createTeach = ({ touch, input, settings, saveSettings }) => {
  const done = {};
  if (settings.taught) for (const k of ['look', 'walk', 'light', 'remember', 'hurry']) done[k] = true;
  const rests = {}; // until when a lesson nobody took up keeps quiet
  let now = null, since = 0, began = null, walked = 0, hurried = 0, readAt = 0;

  const LESSONS = {
    look: {
      words: () => (touch ? 'Slide your right thumb to look round.' : input.locked() ? 'Move the mouse to look round.' : 'Look round: two fingers on the trackpad, or move the mouse.'),
      wanted: (w) => w.t - began > 1.4,
      // (to have seen the view move once is to know how. A third of a turn was asked, and whoever had already found the
      // first stone, a little to the right, was told to look round all the way there and never how to walk or light it)
      met: (w) => input.turned.total > 0.2 || walked > 3 || w.read > 0,
    },
    walk: {
      words: () => (touch ? 'Walk with your left thumb.' : 'Walk: [W] [A] [S] [D]'),
      wanted: () => done.look,
      met: (w) => walked > 1.2 || w.read > 0,
    },
    light: {
      patience: 14,
      words: () => (touch ? 'Hold Light, and turn it on the stone.' : 'Hold the mouse button to raise your light.'),
      wanted: (w) => done.walk && w.nearStone,
      met: (w) => w.raise > 0.8,
    },
    remember: {
      patience: 9,
      words: () => (touch ? 'Stand still and hold Remember.' : 'Stand still and hold [Space] to remember yourself.'),
      wanted: (w) => done.walk && w.raise < 0.3 && (w.presence < 0.62 || (readAt && w.t - readAt > 4.5)) && !w.asleep,
      met: (w) => w.breathing > 0.85,
    },
    // (on the first long way: between the far stones, or after the companion)
    hurry: {
      words: () => (touch ? 'Push your thumb further to hurry.' : 'Hold [Shift] to hurry.'),
      wanted: (w) => now === 'hurry' || (done.remember && walked > 25 && w.speed > 1.5 && w.far > 20),
      met: (w) => hurried > 1 || (now === 'hurry' && w.t - since > 7),
    },
  };

  return {
    get now() {
      return now;
    },
    /** Whether the first steps are known, so that the line may say what to do. */
    get over() {
      return began === null || !!done.walk;
    },
    /** The game has begun; `known`: a place was taken up again, so nothing needs teaching. */
    begin(t, known) {
      began = t;
      if (known) for (const k in LESSONS) done[k] = true;
    },
    /** Once a frame. Returns the lesson's words (html), or null. */
    update(w) {
      if (began === null) return null;
      walked += w.speed * w.dt;
      if (w.read > 0) readAt ||= w.t; // (the words on the stone first)
      if (w.hurry && w.speed > 2.4) hurried += w.dt;
      for (const k in LESSONS) {
        if (done[k]) continue;
        // (something being held long enough counts whether or not it was asked for)
        if (LESSONS[k].met(w) && (k !== now || w.t - since > 1.3)) {
          done[k] = true;
          if (k === 'remember' && !settings.taught) {
            settings.taught = true;
            saveSettings();
          }
        }
      }
      // done, or no longer the moment for it (you have walked away from the stone)
      if (now && (done[now] || !LESSONS[now].wanted(w))) now = null;
      if (now && w.t - since > (LESSONS[now].patience ?? Infinity)) (rests[now] = w.t + 18), (now = null);
      if (!now && w.clear) {
        now = Object.keys(LESSONS).find((k) => !done[k] && w.t > (rests[k] ?? -1) && LESSONS[k].wanted(w)) || null;
        since = w.t;
      }
      document.body.dataset.lesson = now || '';
      return now ? caps(LESSONS[now].words()) : null;
    },
  };
};
