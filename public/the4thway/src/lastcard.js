import { LEVELS, NAMES } from './save.js';

/*
 * The words and signs of the ending that are not a line of text: the offering's three marks (body, heart, mind)
 * under the line that asks for them, and the last card, which is what the light leaves behind.
 */
const $ = (id) => document.getElementById(id);

/** Three small lights with their names, under the line, while the offering is being made. */
export const createOfferingMarks = () => {
  const box = document.createElement('div');
  box.id = 'acts';
  box.setAttribute('aria-hidden', 'true');
  box.innerHTML = ['body', 'heart', 'mind'].map((w) => `<span class="${w}"><i></i>${w}</span>`).join('');
  $('signs').append(box);
  const marks = [...box.children];
  let was = '';
  return {
    update(on, acts, whole) {
      const now = on ? acts.map((a) => (a > 0.5 ? 1 : 0)).join('') + (whole > 0.5 ? 'w' : '') : '-';
      if (now === was) return;
      was = now;
      document.body.classList.toggle('offering', on);
      box.classList.toggle('whole', whole > 0.5);
      marks.forEach((m, k) => m.classList.toggle('done', on && acts[k] > 0.5));
    },
  };
};

/* The enneagram, 9 at the top and then clockwise, as it was drawn round the star. */
const nine = () => {
  const p = (n) => {
    const a = ((n * 40 - 90) * Math.PI) / 180;
    return `${(Math.cos(a) * 46).toFixed(2)} ${(Math.sin(a) * 46).toFixed(2)}`;
  };
  const way = (list) => 'M' + list.map(p).join('L') + 'Z';
  const line = (d) => `<path pathLength="1" d="${d}"/>`;
  return line(way([0, 3, 6])) + line(way([1, 4, 2, 8, 5, 7])) + line('M0 -46A46 46 0 0 1 0 46A46 46 0 0 1 0 -46');
};

/** The last card. again(), stay(), chapter(level): what its buttons do. */
export const createLastCard = ({ again, stay, chapter }) => {
  const end = $('end');
  $('nine').innerHTML = nine();
  // rays of the same light, still turning a little behind the words: no two alike
  {
    let s = 977;
    const dice = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const stops = [];
    for (let a = 0; a < 360; ) {
      const wide = 1.2 + 5 * dice() * dice(), gap = 1 + 5 * dice();
      stops.push(`transparent ${a.toFixed(1)}deg`, `rgba(255,255,255,${(0.25 + 0.75 * dice()).toFixed(2)}) ${(a + wide / 2).toFixed(1)}deg`, `transparent ${(a + wide).toFixed(1)}deg`);
      a += wide + gap;
    }
    $('endRays').style.background = `conic-gradient(${stops.filter((x) => parseFloat(x.split(' ').at(-1)) <= 360).join(',')})`;
  }
  for (const level of LEVELS.slice(0, 4)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = NAMES[level];
    b.addEventListener('click', () => chapter(level));
    $('endChapters').append(b);
  }
  const shown = () => end.classList.contains('light') && !end.classList.contains('hidden');
  /* (a key still held down from the walk must not choose for the player: only a chosen button does anything) */
  addEventListener('keydown', (e) => {
    if (shown() && (e.code === 'Space' || e.code === 'Enter') && !e.target.closest?.('button')) e.preventDefault(), e.stopImmediatePropagation();
  }, true);
  $('stay').addEventListener('click', (e) => {
    e.stopPropagation();
    if (!shown()) return;
    end.classList.add('hidden');
    document.activeElement?.blur?.();
    setTimeout(() => end.classList.remove('light', 'in'), 1500);
    stay();
  });
  return {
    show({ line, credits }) {
      $('endTitle').textContent = 'The Fourth Way';
      $('endSmall').innerHTML = line;
      $('endPrompt').innerHTML = credits;
      $('again').textContent = 'Play again';
      $('again').onclick = again;
      end.classList.remove('brief', 'in');
      end.classList.add('light');
      end.scrollTop = 0;
      end.classList.remove('hidden');
      void end.offsetWidth;
      end.classList.add('in');
    },
  };
};
