/*
 * The Pearl (working title). Starts the engine, registers the test chapters and the story's scenes, and runs the
 * title, the pause and the end. See engine.js for what a chapter is, story.js for a scene, and BUILD.md for the state
 * of things.
 *
 *   the plain address            the story, from the title (or "continue" from the saved scene); ?test&debug alone: the yard
 *   ?story&at=<scene>&beat=<n>   a scene of the story, from a beat (no title unless ?title)
 *   ?at=<place>                  the bare place, as the engine opens it (the looks session's tools)
 *   ?at=<name>                   any other name: chapters/<name>.js (another session's test chapter), else the yard
 *   ?at=yard | washyard | sleepers   the engine's and the chasers session's test places
 */
import { makeEngine } from './engine.js';

// the chapter files of the story that exist (a missing one is not asked for: a 404 is an error in the tests)
const CHAPTER_FILES = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7'];

const E = await makeEngine();
const params = E.params;
// (the words' ground is read from the picture just after it is drawn, while the canvas still holds it: ui.grab)
if (E.picture?.render && E.ui?.grab) {
  const P = E.picture, draw = P.render.bind(P);
  P.render = (...a) => {
    const out = draw(...a);
    E.ui.grab();
    return out;
  };
}
const known = new Set(['yard', 'washyard', 'sleepers']);
E.add('yard', () => import('./chapters/yard.js'));
E.add('washyard', () => import('./chapters/washyard.js'));
E.add('sleepers', () => import('./chapters/sleepers.js'));

const at = params.get('at');
const storyMode = params.has('story') || (!at && !(params.has('test') && params.has('debug'))); // (?test&debug alone: the engine's test yard, as play.mjs expects; ?test alone is the story on the test save, as the proof gate plays it)
let story = null;
let audio = null;
try {
  audio = (await import('./audio.js')).makeAudio();
} catch (e) {
  console.warn('audio: none', e);
}

E.audio = audio; // (scenes/sound.js sends its sounds through E.audio.bus)

// What the first place needs but its title does not (the song, a figure's second state) waits here until the title is up,
// so that a phone's line brings the title first. From then on E.late(f) runs f at once.
let titleUp = false;
const waiting = [];
E.late = (f) => (titleUp ? f() : waiting.push(f));
const lateNow = () => {
  titleUp = true;
  for (const f of waiting.splice(0)) f();
};

// (the song turns on the poem's words, whoever puts them up: the feast's slows as he falls asleep; audio.js, VERSES)
if (audio?.words && E.ui?.card) {
  const card = E.ui.card.bind(E.ui);
  E.ui.card = (line, ...a) => (audio.words(line), card(line, ...a));
}

// (a phone lets sound start only inside a finished tap or a key; the title's own unlock comes 0.8 s after it)
for (const ev of ['pointerup', 'touchend', 'click', 'keydown'])
  addEventListener(ev, () => audio?.ctx?.state !== 'running' && audio?.unlock?.(), { capture: true, passive: true });

// (a phone may take the picture's memory while the page is away: the page is then loaded again, at the saved scene)
if (!params.has('test'))
  E.canvas?.addEventListener('webglcontextlost', () => {
    const back = () => {
      if (document.hidden) return;
      document.removeEventListener('visibilitychange', back);
      if (Date.now() - Number(sessionStorage.getItem('pearl.lost') || 0) < 30000) return; // (never round and round)
      sessionStorage.setItem('pearl.lost', String(Date.now()));
      location.reload();
    };
    document.addEventListener('visibilitychange', back);
    back();
  });

if (storyMode) {
  const { makeStory } = await import('./story.js');
  const chapters = await Promise.all(CHAPTER_FILES.map((f) => import(`./chapters/${f}.js`).then((m) => m.default)));
  story = await makeStory(E, chapters, { audio, started: !!at && !params.has('title') });
  story.register();
  for (const s of story.order) known.add(s.name);
  window.__g.story = story;
}

// an unknown ?at that is not a place: another session's test chapter, chapters/<name>.js
if (at && !known.has(at) && /^[a-z0-9][a-z0-9_-]*$/.test(at)) {
  const r = await fetch('assets/places/', { cache: 'no-cache' }).then((x) => (x.ok ? x.text() : '')).catch(() => '');
  // (only when the file is there: a name with neither falls to the yard without a 404)
  const c = r.includes(`href="${at}.json"`) ? '' : await fetch('src/chapters/', { cache: 'no-cache' }).then((x) => (x.ok ? x.text() : '')).catch(() => '');
  if (c.includes(`href="${at}.js"`)) E.add(at, () => import(`./chapters/${at}.js`));
}

const first = storyMode ? story.resumeAt() || story.first : 'yard';
const titled = storyMode && (!at || params.has('title'));
if (titled && E.picture?.living) E.picture.living.wait = true; // (living.js: the first place paints itself as the title goes, not under it)
await E.start(first);

if (storyMode) {
  let title = null;
  try {
    title = await import('./title.js');
  } catch (e) {
    console.warn('title: none', e);
  }
  const onMute = () => audio?.mute?.();
  const muted = () => !!audio?.muted;
  const sources = (await import('./texts.js')).OWN.endCard?.t ?? '';

  story.onEnd = async () => {
    E.state.hold = false;
    story.act.detach?.();
    if (title?.showEnd) await title.showEnd({ lines: [], sources });
    E.save.set('scene', null);
    location.reload();
  };

  const playing = () => {
    lateNow();
    if (E.picture?.living) E.picture.living.wait = false;
    story.begin();
    audio?.unlock?.();
  };
  if (!at || params.has('title')) {
    const saved = story.resumeAt();
    const canResume = !!saved && saved !== story.first;
    const asked = title?.showTitle ? title.showTitle({ canResume, onMute, muted: muted() }) : 'new';
    lateNow(); // (the title is on the page)
    const choice = await asked;
    if (choice === 'new' && E.chapter?.name !== story.first) {
      E.save.set('scene', null);
      await E.go(story.first, { instant: true });
    }
    playing();
  } else playing();

  title?.makePause?.({
    onPause: (on) => {
      E.state.hold = !!on;
      audio?.hush?.(on);
    },
    onMute,
    muted: muted(),
    onTitle: () => location.reload(),
  });
}
lateNow(); // (a bare place, with no title)
