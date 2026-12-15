/*
 * The title, the pause and the end card (own elements and styles, added to the page by these functions; index.html is
 * not changed). The look is ui.js's: paper and ink. Every word here is ours (spaced lower-case sans) except the
 * game's name and the closing lines of the poem passed to showEnd, which are set in the poem's serif.
 *
 *   showTitle({ canResume, onMute, muted }) -> Promise<'new' | 'resume'>
 *       a wash of warm paper over the running picture, "The Pearl", and "continue" / "begin again" or "begin", with a
 *       small sound toggle. Enter or Space takes the chosen one (continue first when there is a save); the arrow keys
 *       move between them. Resolves after a 0.8 s fade.
 *   makePause({ onPause(on), onMute(muted), muted, onTitle }) -> { paused, set(on), muted(m), dispose() }
 *       a small pause button top right with the sound beside it; Escape or P. While paused, a paper panel: "go on",
 *       "sound on/off", "to the title". "to the title" closes the panel, calls onPause(false), then onTitle().
 *       set(on) only changes what is shown (it does not call onPause).
 *   showEnd({ lines, sources }) -> Promise
 *       ink comes over the picture; the closing lines one by one on paper, the sources, "the end", "to the title".
 *       Resolves on that button or Enter (a first Enter shows everything at once).
 *
 * While one of these is open, keys go to it and not to the game (a capture listener on window stops them; key-ups
 * pass, so nothing is left held). Pointer presses on them never reach the canvas.
 */
import { ensureLook, esc } from './ui.js';
import { OWN } from './texts.js';

const CSS = `
.pp-over { position: fixed; inset: 0; z-index: 8; display: flex; flex-direction: column; align-items: center; justify-content: center; box-sizing: border-box;
  padding: calc(24px + env(safe-area-inset-top)) 20px calc(24px + env(safe-area-inset-bottom)); opacity: 0; transition: opacity .8s ease; touch-action: none; -webkit-user-select: none; user-select: none; }
.pp-over.on { opacity: 1; }
.pp-btn { appearance: none; -webkit-appearance: none; background: none; border: 0; margin: 0; cursor: pointer; outline: none; position: relative; -webkit-tap-highlight-color: transparent;
  font-family: var(--pp-sans); font-weight: 500; text-transform: lowercase; letter-spacing: .26em; color: var(--pp-ink-soft); padding: .7em 1.2em .8em calc(1.2em + .26em); transition: color .25s ease; }
.pp-btn::after { content: ''; position: absolute; left: 18%; right: 18%; bottom: .32em; height: 7px; background: currentColor;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 14' preserveAspectRatio='none'%3E%3Cpath d='M2 9 C 40 4 90 5 140 6 S 190 8 198 4 C 190 11 150 11 100 10.5 S 30 12 2 9Z'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
          mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 14' preserveAspectRatio='none'%3E%3Cpath d='M2 9 C 40 4 90 5 140 6 S 190 8 198 4 C 190 11 150 11 100 10.5 S 30 12 2 9Z'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
  transform: scaleX(0); transform-origin: left center; transition: transform .35s cubic-bezier(.3, .7, .2, 1); opacity: .8; }
.pp-btn.focus { color: var(--pp-ink); }
.pp-btn.focus::after { transform: scaleX(1); }

/* the title: the palace stair painting (the lead's choice, assets/paintings/title.jpg), the lettering on the empty
   paper sky and the sea of cloud at its right; in a tall window the gate and the stair above, the lettering below */
#pp-title { background: radial-gradient(ellipse 30% 40% at 76% 52%, rgba(var(--pp-paper), .78), rgba(var(--pp-paper), .45) 55%, rgba(var(--pp-paper), 0) 100%), url(assets/paintings/title.jpg) 30% center / cover no-repeat, rgb(var(--pp-paper));
  padding-left: max(20px, 50vw); padding-right: max(20px, 2vw); }
@media (max-aspect-ratio: 4/5) {
  #pp-title { background: linear-gradient(to bottom, rgba(var(--pp-paper), 0) 44%, rgba(var(--pp-paper), .92) 60%, rgb(var(--pp-paper)) 70%), url(assets/paintings/title.jpg) 37% top / auto 64vh no-repeat, rgb(var(--pp-paper));
    padding-left: 20px; padding-right: 20px; justify-content: flex-end; padding-bottom: calc(6vh + env(safe-area-inset-bottom)); }
}
#pp-title .name { position: relative; margin: 0; font-family: var(--pp-serif); font-weight: 400; font-size: clamp(50px, 11vw, 104px); line-height: 1; letter-spacing: .015em; color: var(--pp-ink);
  text-shadow: 0 0 1px rgba(30, 23, 18, .5); white-space: nowrap; }
#pp-title .seal { position: absolute; right: -.34em; top: .04em; width: .24em; height: .24em; min-width: 16px; min-height: 16px; transform: rotate(-4deg); opacity: .82; }
#pp-title .stroke { display: block; width: min(330px, 66vw); height: 16px; margin: clamp(14px, 2.6vh, 22px) 0 clamp(10px, 2vh, 16px); color: var(--pp-ink); opacity: .78; }
#pp-title .sub { font-size: clamp(10.5px, calc(9px + .3vw), 12.5px); letter-spacing: .3em; padding-left: .3em; color: var(--pp-ink-soft); text-align: center; text-shadow: 0 0 6px rgb(var(--pp-paper)), 0 0 12px rgb(var(--pp-paper)); }
#pp-title nav { display: flex; flex-direction: column; align-items: center; margin-top: clamp(26px, 6vh, 54px); gap: 2px; }
#pp-title nav .pp-btn { font-size: clamp(14px, calc(11px + .35vw), 16px); }
#pp-title nav .pp-btn.small { font-size: clamp(11px, calc(9.5px + .2vw), 12.5px); letter-spacing: .24em; }
#pp-title nav .pp-btn.sound { color: rgba(93, 82, 71, .8); margin-top: clamp(14px, 3vh, 26px); font-size: 10.5px; letter-spacing: .24em; }

/* the pause button and the sound beside it */
#pp-bar { position: fixed; top: calc(10px + env(safe-area-inset-top)); right: calc(10px + env(safe-area-inset-right)); z-index: 6; display: flex; gap: 6px; }
#pp-bar button { appearance: none; -webkit-appearance: none; width: 38px; height: 38px; padding: 0; border: 0; border-radius: 50%; cursor: pointer; outline: none; color: var(--pp-ink); touch-action: none;
  background: radial-gradient(circle at 50% 45%, rgba(var(--pp-paper), .78), rgba(var(--pp-paper), .55) 66%, rgba(var(--pp-paper), 0) 71%); -webkit-tap-highlight-color: transparent; }
#pp-bar button svg { width: 100%; height: 100%; display: block; }
#pp-bar button:active { transform: scale(.93); }

/* the pause panel: a sheet of paper over a dimmed picture */
#pp-pause { z-index: 7; background: rgba(18, 14, 10, .38); transition-duration: .35s; }
#pp-pause .sheet { position: relative; display: flex; flex-direction: column; align-items: center; padding: 30px 44px 26px; min-width: min(240px, 78vw); box-sizing: border-box; isolation: isolate; }
#pp-pause .sheet::before { content: ''; position: absolute; inset: 0; z-index: -1; background: var(--pp-grain), rgba(var(--pp-paper), .97); filter: url(#pp-rough); box-shadow: 0 14px 40px -18px rgba(10, 8, 5, .7); }
#pp-pause h2 { margin: 0 0 14px; font-size: 12px; font-weight: 600; letter-spacing: .42em; padding-left: .42em; color: var(--pp-ink-own); }
#pp-pause .pp-btn { font-size: 14px; }

/* the end: ink over everything, the last lines on paper */
#pp-end { background: radial-gradient(ellipse 80% 75% at 50% 45%, #1a1611 0, #0f0c09 100%); transition-duration: 1.6s; justify-content: center; gap: 0; overflow: hidden; }
#pp-end .lines { display: flex; flex-direction: column; align-items: center; gap: 12px; max-width: min(640px, calc(100vw - 24px)); }
#pp-end .line { position: relative; isolation: isolate; padding: .55em 2.2em .62em; max-width: 100%; box-sizing: border-box; text-align: center; font-family: var(--pp-serif); font-size: clamp(17px, calc(10px + .95vw), 22px); line-height: 1.42;
  color: var(--pp-ink); opacity: 0; transition: opacity 1.4s ease; text-wrap: pretty; }
#pp-end .sources { margin-top: clamp(24px, 5vh, 44px); max-width: min(520px, calc(100vw - 48px)); text-align: center; font-size: clamp(10px, calc(8.5px + .25vw), 11.5px); line-height: 1.8; letter-spacing: .16em; color: rgba(230, 223, 207, .68); text-transform: none; opacity: 0; transition: opacity 1.4s ease; }
#pp-end .fin { margin-top: clamp(22px, 5vh, 40px); font-size: clamp(13px, calc(11px + .3vw), 15px); letter-spacing: .5em; padding-left: .5em; color: rgba(240, 233, 216, .9); opacity: 0; transition: opacity 1.6s ease; }
#pp-end .pp-btn { margin-top: clamp(10px, 2.4vh, 20px); font-size: 12px; color: rgba(230, 223, 207, .62); opacity: 0; transition: opacity 1.2s ease, color .25s ease; }
#pp-end .pp-btn.focus { color: rgba(244, 238, 224, .95); }
#pp-end .show { opacity: 1; }
`;

const SEAL = `<svg class="seal" viewBox="0 0 40 40" aria-hidden="true"><g filter="url(#pp-rough-s)"><rect x="3" y="3" width="34" height="34" rx="3" fill="#a4432a"/><circle cx="20" cy="20" r="8.5" fill="rgba(241,233,214,.95)"/><circle cx="17.5" cy="17.2" r="2.4" fill="#a4432a" opacity=".25"/></g></svg>`;
const STROKE = `<svg class="stroke" viewBox="0 0 330 16" preserveAspectRatio="none" aria-hidden="true"><path filter="url(#pp-rough-s)" fill="currentColor" d="M4 10 C 50 5.5 120 6 200 7 S 300 7.5 326 5 C 322 9 300 11.5 240 11 S 120 12.5 60 12.2 S 14 12.5 4 10Z"/></svg>`;
const PAUSE_ICON = `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor" filter="url(#pp-rough-s)"><path d="M14.6 12.5 c1.1-.4 2.3-.3 2.6.4 l.2 14.4 c-.4.9-2 .9-2.8.2z"/><path d="M22.6 12.3 c1-.3 2.4-.2 2.7.5 l-.1 14.6 c-.5.8-2 .8-2.7.1z"/></g></svg>`;
const soundIcon = (muted) =>
  `<svg viewBox="0 0 40 40" aria-hidden="true"><g filter="url(#pp-rough-s)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 17.3h4l5.4-4.6v14.6l-5.4-4.6h-4z" fill="currentColor" stroke-width="1.4"/>${
    muted ? '<path d="M24.5 16.5l6 7M30.5 16.5l-6 7" stroke-width="1.9"/>' : '<path d="M24.3 16.4c1.4 2.2 1.4 5 0 7.2" stroke-width="1.8"/><path d="M27.4 13.6c2.7 3.8 2.7 9 0 12.8" stroke-width="1.6"/>'
  }</g></svg>`;

let open = 0; // how many of these are on screen (the pause keys wait while the title or the end is up)
function ensureStyle() {
  ensureLook();
  if (document.getElementById('pp-title-style')) return;
  const s = document.createElement('style');
  s.id = 'pp-title-style';
  s.textContent = CSS;
  document.head.append(s);
}
const swallow = (e) => {
  e.stopPropagation();
  if (e.cancelable) e.preventDefault();
};
const noPointer = (el) => {
  // (a touchstart is only stopped, not cancelled: cancelling it would also cancel the tap's click)
  for (const ev of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'touchmove', 'wheel', 'contextmenu', 'dblclick']) el.addEventListener(ev, swallow, { passive: false });
  el.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
};
const button = (text, cls = '') => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `pp-btn pp-own ${cls}`.trim();
  b.tabIndex = -1; // (the keys are ours: a focused button would also take a Space on its own)
  b.textContent = text;
  return b;
};
const giveBackFocus = () => document.getElementById('view')?.focus({ preventScroll: true });
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

/**
 * A list of buttons moved through with the arrow keys and taken with Enter or Space; the mouse focuses what it is
 * over. Returns { keys(e) -> handled, focus(i), dispose() }.
 */
function chooser(buttons, take, start = 0) {
  let i = start;
  const focus = (j) => {
    i = (j + buttons.length) % buttons.length;
    buttons.forEach((b, k) => b.classList.toggle('focus', k === i));
  };
  focus(i);
  buttons.forEach((b, k) => {
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && focus(k));
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      focus(k);
      take(b, k);
    });
  });
  return {
    keys(e) {
      if (e.code === 'ArrowDown' || e.code === 'ArrowRight' || e.code === 'Tab') focus(i + (e.shiftKey && e.code === 'Tab' ? -1 : 1));
      else if (e.code === 'ArrowUp' || e.code === 'ArrowLeft') focus(i - 1);
      else if ((e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') && !e.repeat) take(buttons[i], i);
      else return false;
      return true;
    },
    focus,
    get at() {
      return i;
    },
  };
}

/* ───────── the title ───────── */
export function showTitle({ canResume = false, onMute = () => {}, muted = false } = {}) {
  ensureStyle();
  open++;
  document.getElementById('pp-title')?.remove();
  const el = document.createElement('div');
  el.id = 'pp-title';
  el.className = 'pp-over';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'The Pearl');
  el.innerHTML = `<h1 class="name">The Pearl${SEAL}</h1>${STROKE}<div class="sub pp-own">after the Hymn of the Pearl</div><nav></nav>`;
  const nav = el.querySelector('nav');
  const list = [];
  if (canResume) list.push([button('continue'), 'resume'], [button('begin again', 'small'), 'new']);
  else list.push([button('begin'), 'new']);
  const soundLabel = (m) => (m ? 'sound off' : 'sound on');
  const sound = button(soundLabel(muted), 'sound');
  for (const [b] of list) nav.append(b);
  nav.append(sound);
  noPointer(el);
  document.body.append(el);

  return new Promise((resolve) => {
    let done = false;
    const take = (b, k) => {
      if (b === sound) {
        muted = !muted;
        sound.textContent = soundLabel(muted);
        onMute(muted);
        return;
      }
      if (done) return;
      done = true;
      el.classList.remove('on');
      removeEventListener('keydown', onKey, true);
      setTimeout(() => {
        el.remove();
        open--;
        giveBackFocus();
        resolve(list[k][1]);
      }, 800);
    };
    const pick = chooser([...list.map(([b]) => b), sound], take, 0);
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      e.stopPropagation();
      if (pick.keys(e) || e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Tab') e.preventDefault();
    };
    addEventListener('keydown', onKey, true);
    nextFrame().then(() => el.classList.add('on'));
  });
}

/* ───────── the pause ───────── */
export function makePause({ onPause = () => {}, onMute = () => {}, muted = false, onTitle = () => {} } = {}) {
  ensureStyle();
  document.getElementById('pp-bar')?.remove();
  document.getElementById('pp-pause')?.remove();
  const bar = document.createElement('div');
  bar.id = 'pp-bar';
  const soundB = document.createElement('button');
  soundB.type = 'button';
  const pauseB = document.createElement('button');
  pauseB.type = 'button';
  pauseB.innerHTML = PAUSE_ICON;
  pauseB.setAttribute('aria-label', 'pause');
  soundB.tabIndex = pauseB.tabIndex = -1;
  bar.append(soundB, pauseB);
  noPointer(bar);

  const panel = document.createElement('div');
  panel.id = 'pp-pause';
  panel.className = 'pp-over';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'paused');
  panel.style.display = 'none';
  panel.style.transition = 'opacity .2s ease'; // (a pause answers at once)
  panel.innerHTML = `<div class="sheet"><h2 class="pp-own">paused</h2></div>`;
  const sheet = panel.firstChild;
  const goOn = button('go on');
  const soundP = button('');
  const toTitle = button('to the title');
  // (the sources, one line for the whole poem: the lead after the r09 phone stranger; each verse's own only with ?debug)
  const src = document.createElement('p');
  src.className = 'pp-own pp-sources';
  src.style.cssText = 'margin:1.4em 0 0;font:italic 400 12px/1.5 var(--pp-serif, serif);letter-spacing:.03em;opacity:.7;text-align:center;max-width:30em;text-transform:none;';
  src.textContent = OWN.endCard?.t ?? '';
  sheet.append(goOn, soundP, toTitle, src);
  noPointer(panel);
  document.body.append(bar, panel);

  let paused = false;
  let hideTimer = 0;
  const showSound = () => {
    soundB.innerHTML = soundIcon(muted);
    soundB.setAttribute('aria-label', muted ? 'sound off' : 'sound on');
    soundP.textContent = muted ? 'turn sound on' : 'turn sound off'; // (what it does, not a label: proof r03)
  };
  showSound();
  const toggleSound = () => {
    muted = !muted;
    showSound();
    onMute(muted);
  };
  const show = (on) => {
    paused = on;
    clearTimeout(hideTimer);
    if (on) {
      // (at once, not two frames on: a stranger saw the menu one move late)
      panel.style.display = '';
      void panel.offsetWidth;
      panel.classList.add('on');
      pick.focus(0);
    } else {
      // (gone at once: a ghost of "to the title" stayed over the game while the fade-out ran)
      panel.classList.remove('on');
      panel.style.display = 'none';
      giveBackFocus();
    }
  };
  const toggle = (on = !paused) => {
    if (on === paused) return;
    show(on);
    onPause(on);
  };
  const pick = chooser(
    [goOn, soundP, toTitle],
    (b) => {
      if (b === goOn) toggle(false);
      else if (b === soundP) toggleSound();
      else {
        toggle(false);
        onTitle();
      }
    },
    0,
  );
  pauseB.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle();
  });
  soundB.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleSound();
  });
  panel.addEventListener('click', (e) => {
    // (a press on the dimmed picture round the sheet goes on)
    if (e.target === panel) toggle(false);
  });

  const onKey = (e) => {
    if (open > 0 || e.metaKey || e.ctrlKey || e.altKey) return;
    if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
      e.stopPropagation();
      e.preventDefault();
      toggle();
      return;
    }
    if (!paused) return;
    e.stopPropagation();
    if (pick.keys(e) || e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Tab') e.preventDefault();
  };
  addEventListener('keydown', onKey, true);

  return {
    get paused() {
      return paused;
    },
    set(on) {
      if (!!on !== paused) show(!!on);
    },
    muted(m) {
      if (m === undefined) return muted;
      muted = !!m;
      showSound();
      return muted;
    },
    hide(on) {
      bar.style.display = on ? 'none' : '';
    },
    dispose() {
      removeEventListener('keydown', onKey, true);
      clearTimeout(hideTimer);
      bar.remove();
      panel.remove();
    },
  };
}

/* ───────── the end ───────── */
export function showEnd({ lines = [], sources = '' } = {}) {
  ensureStyle();
  open++;
  document.getElementById('pp-end')?.remove();
  const el = document.createElement('div');
  el.id = 'pp-end';
  el.className = 'pp-over';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-label', 'the end');
  el.innerHTML = `<div class="lines">${lines.map((l) => `<div class="line pp-strip">${esc(l)}</div>`).join('')}</div>${
    sources ? `<div class="sources pp-own">${esc(sources)}</div>` : ''
  }<div class="fin pp-own">the end</div>`;
  const back = button('to the title');
  el.append(back);
  noPointer(el);
  document.body.append(el);

  // what comes, and when (seconds after the ink has come)
  const steps = [];
  let at = 1.8;
  for (const l of el.querySelectorAll('.line')) steps.push([l, at]), (at += 1.9);
  const src = el.querySelector('.sources');
  if (src) steps.push([src, (at += 0.6)]), (at += 2.2);
  steps.push([el.querySelector('.fin'), at], [back, at + 1.4]);
  const timers = [];

  return new Promise((resolve) => {
    let done = false;
    let all = false;
    const showAll = () => {
      all = true;
      timers.forEach(clearTimeout);
      for (const [e] of steps) e.classList.add('show');
    };
    const finish = () => {
      if (done) return;
      if (!all) return showAll();
      done = true;
      removeEventListener('keydown', onKey, true);
      el.classList.remove('on');
      setTimeout(() => {
        el.remove();
        open--;
        giveBackFocus();
      }, 800);
      resolve();
    };
    const pick = chooser([back], finish, 0);
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      e.stopPropagation();
      if (pick.keys(e) || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault();
    };
    addEventListener('keydown', onKey, true);
    nextFrame().then(() => {
      el.classList.add('on');
      for (const [e, s] of steps) timers.push(setTimeout(() => e.classList.add('show'), s * 1000));
      timers.push(setTimeout(() => (all = true), (at + 1.4) * 1000));
    });
  });
}
