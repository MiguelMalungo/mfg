/*
 * The pause menu, which is also the help: go on, how fast the view turns, the sound, larger words, the chapters,
 * and starting over. While it is open the game stands still, sound and all (main.js, `paused`).
 */
import { settings, saveSettings, LEVELS, NAMES } from './save.js';

const $ = (id) => document.getElementById(id);

/** onClose(): play goes on. onSound(v): the loudness has changed. onChapter(level), onRestart(). */
export const createMenu = ({ touch, onOpen, onClose, onSound, onChapter, onRestart }) => {
  const el = $('help');
  const isOpen = () => !el.classList.contains('hidden');

  const large = () => {
    document.body.classList.toggle('large', settings.large);
    $('setLarge').setAttribute('aria-checked', String(settings.large));
    dispatchEvent(new Event('resize')); // the lines fit themselves again
  };
  const fill = (r) => r.style.setProperty('--k', (r.value - r.min) / (r.max - r.min));
  const look = $('setLook'), sound = $('setSound');
  look.value = settings.look;
  sound.value = settings.sound;
  document.body.classList.toggle('large', settings.large);
  $('setLarge').setAttribute('aria-checked', String(settings.large));
  for (const r of [look, sound]) fill(r);
  look.addEventListener('input', () => {
    settings.look = +look.value;
    fill(look);
    saveSettings();
  });
  sound.addEventListener('input', () => {
    settings.sound = +sound.value;
    fill(sound);
    onSound(settings.sound);
    saveSettings();
  });
  $('setLarge').addEventListener('click', () => {
    settings.large = !settings.large;
    large();
    saveSettings();
  });

  // a second press is asked for where the first would lose something
  let asked = null;
  const unask = () => {
    if (!asked) return;
    asked.classList.remove('confirm');
    asked.textContent = asked.dataset.words;
    asked = null;
  };
  const sure = (b, words, fn) =>
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      if (asked === b) {
        unask();
        fn();
        return;
      }
      unask();
      asked = b;
      b.dataset.words = b.textContent;
      b.textContent = words;
      b.classList.add('confirm');
    });
  sure($('restart'), 'Yes, start over', onRestart);
  for (const level of LEVELS) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = NAMES[level];
    b.dataset.chapter = level;
    $('restart').before(b);
    sure(b, `Go to ${NAMES[level].toLowerCase()}`, () => onChapter(level));
  }
  el.addEventListener('click', (e) => !e.target.closest('button') && unask());
  $('resume').addEventListener('click', () => toggle(false));

  const toggle = (show = !isOpen(), now = '') => {
    if (show === isOpen()) return;
    unask();
    if (show) {
      $('helpNow').textContent = now;
      el.scrollTop = 0;
      el.classList.remove('hidden');
      if (!touch) $('resume').focus({ preventScroll: true });
      onOpen();
    } else {
      el.classList.add('hidden');
      document.activeElement?.blur?.();
      onClose();
    }
  };
  return { isOpen, toggle };
};
