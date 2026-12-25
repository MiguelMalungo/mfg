/*
 * A file that the game asks for while it opens. On a phone one request in a great many is lost, or never answered; the
 * game used to wait for it for ever, or to go without (plain figures instead of the scanned people). So each file is
 * asked for a second time, and given up only then: whoever asked has something else ready.
 * "Never answered" means that nothing at all has come down for a while: on a slow connection one file may well have to
 * wait until the others are through, and must not be asked for again meanwhile.
 */
const QUIET = 15000;
let heard = 0; // when something last came down, for whatever file

/** The file as a Blob. how: more for `fetch` (its priority). */
export const fetchFile = async (url, how = {}) => {
  for (let again = false; ; again = true) {
    const stop = new AbortController();
    heard = performance.now();
    const watch = setInterval(() => performance.now() - heard > QUIET && stop.abort(), 1000);
    try {
      const r = await fetch(url, { ...how, signal: stop.signal, cache: again ? 'reload' : 'default' });
      if (!r.ok) throw Object.assign(new Error(`${r.status} ${url}`), { missing: r.status === 404 });
      const parts = [], way = r.body.getReader();
      for (let p; !(p = await way.read()).done; heard = performance.now()) parts.push(p.value);
      return new Blob(parts, { type: r.headers.get('content-type') || '' });
    } catch (e) {
      if (again || e.missing) throw e;
      await new Promise((go) => setTimeout(go, 700));
    } finally {
      clearInterval(watch);
    }
  }
};
