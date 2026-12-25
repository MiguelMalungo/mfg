/*
 * The two largest pictures made in code, the stone (stone-map.js) and the forest's bark (bark-map.js), are made beside
 * the page, each by a worker, while the page builds the world: on a phone that is five seconds of the loading. The
 * textures exist from the start and fill themselves when their pixels come; main.js waits for `mapsMade` before the
 * first picture. Where there are no workers, or a worker's own scripts do not come, they are made here, as before.
 */
const here = {
  stone: () => import('./stone-map.js').then((m) => m.stonePixels()),
  bark: () => import('./bark-map.js').then((m) => m.barkMaps()),
};
const beside = (what) =>
  new Promise((done) => {
    let worker = null, late = 0, over = false;
    const fallBack = () => {
      if (over) return;
      over = true;
      clearTimeout(late);
      worker?.terminate();
      done(here[what]());
    };
    try {
      worker = new Worker(new URL('./maps-worker.js', import.meta.url), { type: 'module' });
      late = setTimeout(fallBack, 12000); // (from its first word on it is only at work, however long that takes)
      worker.onmessage = ({ data }) => {
        clearTimeout(late);
        if (data === 'here' || over) return;
        over = true;
        worker.terminate();
        done(data);
      };
      worker.onerror = fallBack;
      worker.postMessage(what);
    } catch {
      fallBack();
    }
  });

/** Promises: the stone's pixels; the bark's two maps. */
export const made = { stone: beside('stone'), bark: beside('bark') };
export const mapsMade = Promise.all([made.stone, made.bark]);
