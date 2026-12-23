/*
 * The next place, brought while he is still in this one (2026-12-23, the owner's "Yes, do it").
 *
 * A place used to ask for its files when he came to it, and one after another: its json, its shape, its painting, what
 * moves in it, and then its people. On a phone's line that was up to eight seconds of bare paper (Egypt). Now:
 *   - while he plays, the next place's files are brought quietly, three at a time, after whatever this place still
 *     needs for its own special moments; they are kept in memory, and the place opens out of it;
 *   - a place opened before they have all come (or with none of them, from a saved game) asks for all it lacks at
 *     once, and opens when they are there. Its song is not waited for;
 *   - when a place has been open a moment, what was kept for it is let go.
 *
 * Which files: ahead-list.js, written by tools/ahead.mjs from what the game was seen to ask for. A file that is not in
 * it, or will not come, is asked for by the game itself as before, so a list gone old costs time and nothing else.
 *
 * The game's own loading is not changed. A fetch (the models, the json files, the songs) is answered from here when the
 * file is here or on its way; a picture's address is changed for the kept one by three.js's loading manager, or by
 * soon(address) and arrived(address) where the game makes the picture itself. To compare: ?ahead=off.
 */
import { DefaultLoadingManager, ImageLoader } from 'three';
import { LIST } from './ahead-list.js';

const PAGE = typeof document !== 'undefined'; // (some tests read the scenes' files with no page at all)
const OFF = !PAGE || new URLSearchParams(location.search).get('ahead') === 'off';
const LANES = 3; // (files at a time while he plays)
const REST = 1200; // (ms after a place has opened: its own last loads go first, out of what is kept for it)
const LONGEST = 20000; // (ms a place waits for its files to be brought; then the game asks for them itself)

const full = (u) => new URL(u, document.baseURI).href;
const kept = new Map(); // full address -> { p: until it has come (or will not), blob, url, stop: calls it off }
const named = new Set(); // the modules brought: never waited for here (a browser may not say when one has come), the game's import does
const asked = new Set(); // what the game has asked for itself since this place began to open: not brought twice
let queue = [], running = 0, timer = 0;

/* the browser's own way to bring a module without running it; one that has none has it in its cache then */
const MODULES = PAGE && !!document.createElement('link').relList?.supports?.('modulepreload');
function bringModule(u) {
  if (named.has(u)) return;
  named.add(u);
  if (!MODULES) return void ask(u).then((r) => r.arrayBuffer()).catch(() => {});
  const l = document.createElement('link');
  l.rel = 'modulepreload';
  l.href = u;
  document.head.appendChild(l);
}

const ask = globalThis.fetch?.bind(globalThis);
function bring(u, quiet = false) {
  if (u.endsWith('.js')) return bringModule(u);
  let k = kept.get(u);
  if (!k) {
    kept.set(u, (k = { blob: null, url: null, stop: new AbortController() }));
    k.p = ask(u, { signal: k.stop.signal, ...(quiet && { priority: 'low' }) })
      .then((r) => (r.ok ? r.blob() : null))
      .catch(() => null)
      .then((b) => {
        k.blob = b;
        if (!b && kept.get(u) === k) kept.delete(u); // (it did not come: the game asks for it itself)
      });
  }
  return k.p;
}
function letGo(u) {
  const k = kept.get(u);
  kept.delete(u);
  if (k?.url) setTimeout(() => URL.revokeObjectURL(k.url), 15000); // (a picture may still be reading it)
}
const byItself = (u) => (asked.add(u), (queue = queue.filter((q) => q !== u)), null); // (the game's own request: ours is not needed)
function pump() {
  while (running < LANES && queue.length) {
    running++;
    Promise.resolve(bring(queue.shift(), true)).then(() => (running--, pump()));
  }
}

if (!OFF) {
  window.fetch = async (input, init) => {
    const how = (init?.method ?? input?.method ?? 'GET').toUpperCase();
    const u = how === 'GET' || how === 'HEAD' ? full(typeof input === 'string' ? input : input?.url ?? String(input)) : null;
    const k = u && (kept.get(u) ?? byItself(u));
    if (k) {
      await k.p;
      if (k.blob) return new Response(how === 'HEAD' ? null : k.blob, { headers: { 'Content-Type': k.blob.type || 'application/octet-stream' } });
    }
    return ask(input, init);
  };
  DefaultLoadingManager.setURLModifier((u) => (/\.(?:jpe?g|png|webp)$/i.test(u) ? soon(u) : u));
  // (and a picture asked for while it is still on its way waits for it, or it would be sent twice)
  const load = ImageLoader.prototype.load;
  ImageLoader.prototype.load = function (u, ...then) {
    const k = kept.get(full((this.path ?? '') + u));
    if (!k || k.blob) return load.call(this, u, ...then);
    k.p.then(() => load.call(this, u, ...then));
  };
}

/** A picture's address: the kept one's if it has come, else its own. */
export function soon(u) {
  if (OFF) return u;
  const k = kept.get(full(u)) ?? byItself(full(u));
  return k?.blob ? (k.url ??= URL.createObjectURL(k.blob)) : u;
}
/** The same, once it has come if it is on its way. */
export const arrived = async (u) => (await kept.get(full(u))?.p, soon(u));

// (a few pictures are for a tall screen only, or for a wide one)
const fits = (f) => (Array.isArray(f) ? (f[0] === 'tall') === innerHeight > innerWidth && f[1] : f);
const files = (name, part) => (LIST[name]?.[part] || []).map(fits).filter(Boolean).map(full);

export const ahead = {
  /** Before a place is made: everything it waits for, all at once; until it has come. */
  async open(name) {
    if (OFF || !LIST[name]) return;
    queue = []; // (what still waited its turn: this place's is asked for now, the rest later or never)
    asked.clear();
    clearTimeout(timer);
    // (and what is still on its way for the place he leaves is called off: this one has the line to itself)
    const mine = new Set(['open', 'along', 'later', 'song'].flatMap((part) => files(name, part)));
    for (const [u, k] of kept) if (!k.blob && !mine.has(u)) k.stop.abort();
    let t = 0;
    await Promise.race([Promise.all(files(name, 'open').map((f) => bring(f))), new Promise((done) => (t = setTimeout(done, LONGEST)))]);
    clearTimeout(t);
  },
  /** He is in `name`: what its moments will ask for, then the place after it, then that one's song if it is another. */
  here(name, next) {
    if (OFF) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      const song = files(next, 'song');
      const own = files(name, 'later').filter((u) => !asked.has(u)); // (what the game has asked for already is on its way)
      const want = [...own, ...files(next, 'open'), ...files(next, 'along'), ...(song[0] === files(name, 'song')[0] ? [] : song)];
      const keep = new Set(want);
      for (const u of [...kept.keys()]) if (!keep.has(u)) letGo(u);
      queue = navigator.connection?.saveData ? [] : want.filter((u) => !kept.has(u));
      pump();
    }, REST);
  },
  /** For the tests: what is kept, what is still coming, what waits its turn. */
  state: () => ({ kept: [...kept].filter(([, k]) => k.blob).length, coming: running, waiting: queue.length, bytes: [...kept.values()].reduce((s, k) => s + (k.blob?.size || 0), 0) }),
};
