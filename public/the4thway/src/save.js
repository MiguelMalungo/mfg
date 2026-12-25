/*
 * What the browser remembers between visits: the place the player has reached, and how they like the game set.
 * Every read and write may fail (private windows, embedded panes, a full disk): then nothing is remembered,
 * and nothing else changes. A place saved by an older shape of the game (another V) is left alone.
 */
const V = 1;
const PLACE = 'the4thway.place';
const SETTINGS = 'the4thway.settings';

const read = (key) => {
  try {
    const o = JSON.parse(localStorage.getItem(key));
    return o && o.v === V ? o : null;
  } catch {
    return null;
  }
};
const write = (key, o) => {
  try {
    localStorage.setItem(key, JSON.stringify({ v: V, ...o }));
  } catch {}
};

export const LEVELS = ['plain', 'forest', 'tower', 'lotus', 'ending'];
export const NAMES = { plain: 'The plain', forest: 'The forest', tower: 'The tower', lotus: 'The lotus', ending: 'The ending' };

/** The saved place, or null. Only what the game can use comes back. */
export const loadPlace = () => {
  const p = read(PLACE);
  if (!p || !LEVELS.includes(p.at)) return null;
  const num = (a) => (Array.isArray(a) ? a.filter((n) => Number.isInteger(n) && n >= 0 && n < 99) : []);
  const spot = Array.isArray(p.spot) && p.spot.length === 3 && p.spot.every(Number.isFinite) ? p.spot : null;
  return { at: p.at, stones: num(p.stones), gates: num(p.gates), masks: num(p.masks), lamps: Math.max(0, Math.min(7, p.lamps | 0)), inside: !!p.inside, given: !!p.given, spot };
};
let lastPlace = '';
export const savePlace = (p) => {
  const s = JSON.stringify(p);
  if (s === lastPlace) return;
  lastPlace = s;
  write(PLACE, p);
};
export const forgetPlace = () => {
  lastPlace = '';
  try {
    localStorage.removeItem(PLACE);
  } catch {}
};

/** look: how fast the view turns (1 as made). sound: 0 to 1. large: larger words. taught: the first lessons are known. both: so is attention two ways at once. */
export const settings = { look: 1, sound: 1, large: false, taught: false, both: false };
{
  const s = read(SETTINGS);
  if (s) {
    if (s.look >= 0.3 && s.look <= 2.5) settings.look = +s.look;
    if (s.sound >= 0 && s.sound <= 1) settings.sound = +s.sound;
    settings.large = !!s.large;
    settings.taught = !!s.taught;
    settings.both = !!s.both;
  }
}
export const saveSettings = () => write(SETTINGS, settings);

/* A chapter chosen from the pause menu starts the page afresh; the choice crosses over here. */
const GO = 'the4thway.go';
export const chooseChapter = (level) => {
  try {
    sessionStorage.setItem(GO, level);
  } catch {}
};
export const chosenChapter = () => {
  try {
    const g = sessionStorage.getItem(GO);
    sessionStorage.removeItem(GO);
    return LEVELS.includes(g) ? g : null;
  } catch {
    return null;
  }
};
