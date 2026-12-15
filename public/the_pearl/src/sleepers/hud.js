/*
 * What the sleepers add to the screen (its own elements and styles, added to the page when a chapter with sleepers is
 * entered and taken away when it is left; index.html is not changed):
 *
 *   energy(v)     a small measure just above the gold line: a pale bar that shortens as his energy goes (0..1)
 *   edges(k)      the edges of the picture darken (0 none .. 1 most)
 *   lids(k)       the picture closes like eyelids (0 open .. 1 shut)
 *   words(on)     `know yourself` while he drinks, in the verse's serif italic (the lead, 12-14: brush and ink, no ruled band);
 *                 warm grey with a soft dark edge, the letters coming one after another
 *   sleepWord(text, k)  the word on his closed eyes ('asleep', then 'awake' as they open), shown by k (0..1)
 *   jump          the jump button (touch, and narrow windows such as the Claude app's pane); onJump is called on press.
 *                 Made by jumpButton(onJump) on its own as well, for chapters with the jump and no sleepers (jump.js addJump)
 *   energyEl      the measure's element: a chapter with a HUD of its own may move it into its own row (the play
 *                 session's, beside the gold line); it is drawn here wherever it stands
 */
const JUMP_CSS = `
#sl-jump { position: fixed; right: calc(18px + env(safe-area-inset-right)); bottom: calc(96px + env(safe-area-inset-bottom)); width: 68px; height: 68px; border-radius: 50%; border: 1.5px solid rgba(255, 255, 255, 0.7); background: rgba(20, 18, 15, 0.28); color: #f2eee4; font: 600 11px/1 system-ui, -apple-system, sans-serif; letter-spacing: 0.16em; text-transform: uppercase; text-shadow: 0 0 4px #000; display: none; z-index: 5; touch-action: none; -webkit-user-select: none; user-select: none; padding: 0; }
#sl-jump.show { display: block; }
#sl-jump.down { background: rgba(255, 255, 255, 0.3); }
`;

/** The jump button alone: shown on touch screens and in narrow windows. -> { el, showing, dispose() } */
export function jumpButton(onJump, near = () => true) {
  const style = document.createElement('style');
  style.textContent = JUMP_CSS;
  const jump = document.createElement('button');
  jump.id = 'sl-jump';
  jump.textContent = 'jump';
  jump.type = 'button';
  jump.setAttribute('aria-label', 'jump');
  document.head.append(style);
  document.body.append(jump);
  // a press jumps at once (not on release), and does not reach the picture behind it
  const press = (e) => {
    e.preventDefault();
    e.stopPropagation();
    jump.classList.add('down');
    onJump();
  };
  const lift = (e) => {
    e.stopPropagation();
    jump.classList.remove('down');
  };
  jump.addEventListener('pointerdown', press);
  jump.addEventListener('pointerup', lift);
  jump.addEventListener('pointercancel', lift);
  jump.addEventListener('click', (e) => e.stopPropagation());
  const show = () => jump.classList.toggle('show', (document.body.classList.contains('touch') || innerWidth < 700) && near());
  show();
  const often = setInterval(show, 250); // (it comes and goes with a jump's use: jump.js j.near)
  addEventListener('resize', show);
  const watch = new MutationObserver(show);
  watch.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  return {
    el: jump,
    get showing() {
      return jump.classList.contains('show');
    },
    dispose() {
      removeEventListener('resize', show);
      clearInterval(often);
      watch.disconnect();
      jump.remove();
      style.remove();
    },
  };
}

const CSS = `
/* the energy: a brush stroke of the heart's gold, not a ruled bar (the lead, 12-14: our marks are brush strokes in
   ink); gone while he is full, and while a painting holds (body.pp-plate) */
#sl-energy { position: fixed; left: 50%; bottom: calc(7px + env(safe-area-inset-bottom)); transform: translateX(-50%); width: 120px; height: 7px; pointer-events: none; z-index: 3; opacity: 1; transition: opacity 1.2s ease; }
#sl-energy.full, body.pp-plate #sl-energy { opacity: 0; }
#sl-energy > span, #sl-energy > i { position: absolute; inset: 0; display: block; }
#sl-energy svg { width: 100%; height: 100%; overflow: visible; display: block; }
#sl-energy .trace { color: rgba(140, 120, 92, 0.45); } /* (a mid warm grey: a faint trace on pale paper and on the night alike) */
#sl-energy > i { color: rgba(201, 162, 76, 0.85); transition: clip-path 0.25s linear; }
#sl-energy.low > i { color: rgba(156, 146, 131, 0.9); }
#sl-energy b { position: absolute; top: -2px; bottom: -2px; width: 2px; margin-left: -1px; pointer-events: none; }
#sl-energy b svg { color: rgba(150, 128, 96, 0.9); }
#sl-edge { position: fixed; inset: 0; pointer-events: none; z-index: 2; opacity: 0; background: radial-gradient(ellipse 75% 70% at 50% 48%, transparent 38%, rgba(18, 15, 12, 0.55) 72%, rgba(10, 8, 6, 0.92) 100%); }
#sl-lids { position: fixed; inset: 0; pointer-events: none; z-index: 4; opacity: 0; visibility: hidden; }
#sl-lids div { position: absolute; left: -5%; right: -5%; height: 0; background: #14110d; }
#sl-lids .top { top: 0; border-radius: 0 0 50% 50% / 0 0 30% 30%; box-shadow: 0 8px 30px 18px #14110d; }
#sl-lids .bot { bottom: 0; border-radius: 50% 50% 0 0 / 30% 30% 0 0; box-shadow: 0 -8px 30px 18px #14110d; }
/* (the words as he drinks: the verse's serif italic in warm grey, no ruled band; the lead, 12-14) */
#sl-words { position: fixed; left: 50%; top: 25%; transform: translate(-50%, -50%); white-space: nowrap; pointer-events: none; z-index: 3; font-family: var(--pp-serif, "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif); font-style: italic; font-weight: 400; font-size: clamp(22px, 5.6vw, 40px); letter-spacing: 0.06em; padding: 0.3em 0.8em; color: #e3d7bd; opacity: 0; text-shadow: 0 0 2px rgba(20, 12, 0, 0.95), 0 0 9px rgba(20, 12, 0, 0.5); }
#sl-words span { opacity: 0; }
/* (the word on the closed eyes: so a sleep reads as a sleep and not as a game stopped; play and proof, 12-14) */
#sl-sleep { position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%); white-space: nowrap; pointer-events: none; z-index: 5; font-family: var(--pp-serif, "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif); font-style: italic; font-size: clamp(20px, 5vw, 34px); letter-spacing: 0.06em; color: #b9ab8e; opacity: 0; }
`;

export function makeHud({ onJump, restUpTo = 0.6 } = {}) {
  const style = document.createElement('style');
  style.id = 'sl-style';
  style.textContent = CSS;
  const el = (tag, id, html = '') => {
    const e = document.createElement(tag);
    e.id = id;
    e.innerHTML = html;
    return e;
  };
  // (the notch: as far as a light fills him; only a bottle fills him past it)
  // (the stroke drawn twice: a faint ink trace of the whole, and the gold that shortens over it)
  const STROKE = `<svg viewBox="0 0 400 7" preserveAspectRatio="none" aria-hidden="true"><path filter="url(#pp-rough-s)" fill="currentColor" d="M3 4.2 C 70 2.6 150 2.7 230 3.2 S 360 3.4 397 2.6 C 395 4.6 360 5.2 260 5 S 110 5.5 40 5.4 S 8 5.4 3 4.2Z"/></svg>`;
  const TICK = `<svg viewBox="0 0 2 11" preserveAspectRatio="none" aria-hidden="true"><path filter="url(#pp-rough-s)" fill="currentColor" d="M0.6 0.5 L1.6 0.8 L1.3 10.4 L0.4 10.6Z"/></svg>`;
  const bar = el('div', 'sl-energy', `<span class="trace">${STROKE}</span><i>${STROKE}</i><b style="left:${(restUpTo * 100).toFixed(1)}%">${TICK}</b>`);
  bar.classList.add('full');
  const edge = el('div', 'sl-edge');
  const lids = el('div', 'sl-lids', '<div class="top"></div><div class="bot"></div>');
  const word = 'know yourself';
  const words = el('div', 'sl-words', [...word].map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join(''));
  const letters = [...words.children];
  document.head.append(style);
  const sleepWord = el('div', 'sl-sleep');
  document.body.append(edge, lids, bar, words, sleepWord);
  const jb = onJump ? jumpButton(onJump) : null;

  const fill = bar.querySelector('i');
  const top = lids.querySelector('.top'), bot = lids.querySelector('.bot');
  const last = { e: -1, edge: -1, lids: -1, words: null };
  const hud = {
    energy(v) {
      v = Math.max(0, Math.min(1, v));
      if (Math.abs(v - last.e) < 0.002) return;
      last.e = v;
      fill.style.clipPath = `inset(-4px ${(100 - v * 100).toFixed(1)}% -4px -4px)`; // (the gold cut where his energy ends)
      bar.classList.toggle('low', v < 0.3);
      bar.classList.toggle('full', v >= 0.985); // (full, it is not there: it comes when he begins to tire)
    },
    edges(k) {
      if (Math.abs(k - last.edge) < 0.004) return;
      last.edge = k;
      edge.style.opacity = k.toFixed(3);
    },
    lids(k) {
      if (Math.abs(k - last.lids) < 0.002) return;
      last.lids = k;
      const h = `${(k * 52).toFixed(2)}%`;
      top.style.height = h;
      bot.style.height = h;
      // (open, the lids are not there at all: their soft shadow would still lie 40 px into the top and foot of the
      // frame, over the townsfolk's feet (the cast's judges and looks, 12-14); it comes in with the first closing)
      lids.style.visibility = k > 0.001 ? 'visible' : 'hidden';
      lids.style.opacity = Math.min(1, k * 8).toFixed(3);
    },
    /** The word on his closed eyes: text ('asleep', 'awake') and how much it shows (0..1). */
    sleepWord(text, k) {
      if (text && sleepWord.textContent !== text) sleepWord.textContent = text;
      const v = Math.max(0, Math.min(1, k)).toFixed(3);
      if (sleepWord.style.opacity !== v) sleepWord.style.opacity = v;
    },
    /** on: shown or not; t: game time (the letters come one after another, and go together, by game time). */
    words(on, t) {
      if (on !== last.words) {
        last.words = on;
        last.wordsAt = t;
        last.wordsFrom = letters.map((l) => +l.style.opacity || 0);
      }
      const dt = t - last.wordsAt;
      letters.forEach((l, i) => {
        const k = on ? Math.min(1, Math.max(0, (dt - i * 0.035) / 0.35)) : Math.max(0, last.wordsFrom[i] * (1 - dt / 0.6));
        const v = (k * k * (3 - 2 * k)).toFixed(3);
        if (l.style.opacity !== v) l.style.opacity = v;
      });
      // (the strip: laid just before the first letter, lifted after the last)
      const k = on ? Math.min(1, dt / 0.25) : Math.max(0, (last.wordsFrom[0] ?? 0) * (1 - dt / 0.6));
      const v = (k * k * (3 - 2 * k)).toFixed(3);
      if (words.style.opacity !== v) words.style.opacity = v;
    },
    get wordsShowing() {
      return !!last.words;
    },
    get jumpShowing() {
      return !!jb?.showing;
    },
    jumpButton: jb?.el ?? null,
    energyEl: bar,
    /** Shows or hides the measure. */
    showEnergy(on) {
      bar.style.display = on ? '' : 'none';
    },
    dispose() {
      jb?.dispose();
      for (const e of [style, bar, edge, lids, words, sleepWord]) e.remove();
    },
  };
  return hud;
}
