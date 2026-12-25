/*
 * The few words and signs over the picture, all in one place: what to do now (or the lesson of the moment),
 * under it the ring of presence and the stones' diamonds. On a computer they stand at the lower left, where the
 * water is dark and nothing happens; on a phone, or in a narrow window, at the top, clear of the thumbs.
 * Also the soft light at the picture's edge that says "it is over there", and the rings round the phone's buttons.
 */
const $ = (id) => document.getElementById(id);
const RING = 138.23; // the rings' length (r = 22)

/** Long enough to be read twice, unhurried. */
export const readTime = (line) => Math.max(5, 2.5 + line.split(' ').length * 0.42);

/** On a phone the lines name the buttons on the screen instead of the keys. */
const forThumbs = (line) =>
  line
    .replace(/\b(hold|press)( down)? (the )?(mouse button|mouse|button|click)\b/gi, (m, v) => `${v} Light`)
    .replace(/Hold Light to raise your light to (the stone|them)/, 'Hold Light, and turn it on $1')
    .replace(/\bSpace( ?bar)?\b/g, 'Remember');
/** A line in the words of this player's hands, without its count. */
export const inHand = (line, touch) => (touch ? forThumbs(line) : line).replace(COUNT, '');
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** "(2 of 6)" at the end of a line is taken off it and shown as marks under it. */
const COUNT = /\s*\((\d+) of (\d+)[^)]*\)\s*$/;
/** A key named in a line looks like a key: [W], [Space]. */
export const caps = (s) => escape(s).replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>');
/** The same for a line that only says Space. */
const keyed = (s, touch) => (touch ? escape(s) : caps(s.replace(/\bSpace\b/g, '[Space]')));

const gem = (got) =>
  `<svg viewBox="-9 -12 18 24" class="${got ? 'full' : ''}"><path d="M0 -11 L8 -3 L0 11 L-8 -3 Z M-8 -3 L8 -3 M0 -11 L-3 -3 L0 11 L3 -3 Z"/></svg>`;

export const createWords = ({ touch }) => {
  const say = $('say'), text = $('goal'), gems = $('gems'), tally = $('tally');
  const arcs = [...document.querySelectorAll('.arc-presence')], lights = [...document.querySelectorAll('.arc-light')];
  const dots = [...document.querySelectorAll('.arc-core')];
  let html = null, plain = '', count = '', up = false, swapAt = null;
  let clock = 0;

  /* two lines at most (three for whoever asked for larger words): a long line is set a little smaller rather than taller */
  const fits = () => {
    text.style.fontSize = '';
    if (!text.textContent) return true;
    const base = parseFloat(getComputedStyle(text).fontSize);
    for (const k of [1, 0.94, 0.88, 0.82]) {
      text.style.fontSize = base * k + 'px';
      const lh = parseFloat(getComputedStyle(text).lineHeight);
      if (Math.round(text.scrollHeight / lh) <= (document.body.classList.contains('large') ? 3 : 2)) return true;
    }
    return false;
  };
  /* what no two lines can hold is said a sentence or two at a time, one after the other */
  let pages = [], page = 0, turnAt = Infinity;
  const showPage = (k) => {
    page = k;
    if (pages.length > 1) text.textContent = pages[k];
    fits();
    turnAt = k + 1 < pages.length ? clock + Math.max(3.4, 1.6 + pages[k].split(' ').length * 0.42) : Infinity;
  };
  const fit = () => {
    pages = [];
    text.innerHTML = html ?? '';
    if (!fits()) {
      for (const sentence of plain.match(/[^.!?…]+(?:[.!?…]+[”"')]*|$)\s*/g) || [plain]) {
        const last = pages.length - 1;
        text.textContent = last < 0 ? sentence : pages[last] + sentence;
        if (last >= 0 && fits()) pages[last] += sentence;
        else pages.push(sentence);
      }
    }
    showPage(0);
  };
  addEventListener('resize', fit);
  document.fonts?.ready?.then(fit);

  const put = (next) => {
    html = next.html;
    plain = next.plain;
    text.classList.toggle('lesson', !!next.lesson);
    if (next.count !== count) {
      count = next.count;
      const m = count && count.split('/').map(Number);
      tally.innerHTML = m && m[1] <= 12 ? Array.from({ length: m[1] }, (_, i) => `<i class="${i < m[0] ? 'full' : ''}"></i>`).join('') : '';
    }
    fit();
  };

  let marks = null;
  return {
    fit,
    /** [done, of] for the marks under a line that names no count of its own; null: none. */
    marks: (m) => (marks = m),
    /** The diamonds: n stones, got of them read; pop: the last one has just been won. */
    gems(n, got, pop) {
      gems.innerHTML = Array.from({ length: n }, (_, i) => gem(i < got)).join('');
      if (pop && got > 0) gems.children[got - 1]?.classList.add('got');
    },
    /**
     * Once a frame. line: what to do now; show: whether it is wanted on the screen; lesson: { plain, html } goes
     * before it; inPlay: false hides everything; gemsHere: whether the diamonds mean something here.
     */
    update({ dt, line, show, lesson, inPlay, gemsHere }) {
      clock += dt;
      const m = COUNT.exec(line);
      let next;
      if (lesson) next = { html: lesson, plain: lesson, count: '', lesson: true };
      else {
        const bare = inHand(line, touch);
        next = { html: keyed(bare, touch), plain: bare, count: gemsHere ? '' : m ? `${m[1]}/${m[2]}` : marks ? marks.join('/') : '', lesson: false };
      }
      const want = inPlay && (show || !!lesson) && !!next.plain;
      const differs = next.html !== html || next.count !== count;
      if (differs && !want && !up) put(next); // nothing is seen: change it at once
      else if (differs) {
        // only the marks moved on: no need to take the words away
        if (next.html === html) put(next);
        else {
          // the old words go out first
          swapAt ??= clock + (up ? 0.3 : 0);
          if (clock >= swapAt) {
            put(next);
            swapAt = null;
          }
        }
      } else {
        swapAt = null;
        if (up && clock >= turnAt - 0.3) {
          text.classList.add('turning');
          if (clock >= turnAt) showPage(page + 1), text.classList.remove('turning');
        }
      }
      const on = want && swapAt === null;
      if (on !== up || say.dataset.in !== String(inPlay)) {
        if (on && !up && page) showPage(0); // (asked for again: from its start)
        up = on;
        say.classList.toggle('up', up);
        say.dataset.in = String(inPlay);
        document.body.classList.toggle('inplay', inPlay);
      }
      gems.classList.toggle('here', gemsHere);
    },
    /** The rings. presence, light: 0..1 (light: how far the thing in the lantern's light has come). */
    rings({ presence, light, breathing, asleep }) {
      for (const a of arcs) a.setAttribute('stroke-dashoffset', (RING * (1 - presence)).toFixed(2));
      for (const a of lights) {
        a.setAttribute('stroke-dashoffset', (RING * (1 - light)).toFixed(2));
        a.style.opacity = light > 0.01 ? 1 : 0;
      }
      for (const c of dots) c.setAttribute('r', (2.2 + breathing * 3).toFixed(2));
      document.body.classList.toggle('fading', presence < 0.25 && !asleep);
      document.body.classList.toggle('asleep', asleep);
    },
  };
};
