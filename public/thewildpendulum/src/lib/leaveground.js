/*
  A dark ground under the word "leave".

  The word (index.html, #leave; engine.js, "a way out of a world") stands at the top right of the view in dim gold
  until it is pointed at. Over bright work behind it, dim gold is nearly lost. A ground or a shadow of the word's
  own cannot save it: the whole word is shown at about half strength, its ground with it, so even a black one lets
  nearly half of the picture through. So a place that is bright behind the word lays a piece of the page of its own
  just beneath it: the word's size, dark with a soft edge, taking no clicks. The word itself, its dimness and its
  ways are untouched, and so are index.html and engine.js.

  A place makes one, lays it in enter(), lifts it in leave(), and says in update(), every frame, how much of it
  what is before you asks for (0..1). It follows the word: gone whenever the word is (the title card, a fade between
  places, a field note, a still).

    const leaveGround = makeLeaveGround();
    enter()  { ...; leaveGround.lay(true); }
    leave()  { ...; leaveGround.lay(false); }
    update() { ...; leaveGround.show(1); }

  World 3 (the Descent) has it come and go with its stages, and none as you arrive; world 2 (the pond), a bright
  place all round, has it always. BUILD.md, world 3, "The "leave" word in the Descent", and world 2.
  The owner, shown the word lost over the Descent's skin (2026-11-30): "Yes, fix it"; and of the pond: "Yes, the
  pond too".
*/
export function makeLeaveGround(colour = 'rgba(11,10,4,0.86)') {
  const g = { word: null, el: null, seen: null, k: 0 };
  const fit = () => {
    if (!g.el) return;
    const r = g.word.getBoundingClientRect();
    Object.assign(g.el.style, { right: `${document.documentElement.clientWidth - r.right}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
  };
  return {
    /** Puts the ground on the page beneath the word (true), or takes it off (false). None of it shows yet. */
    lay(on) {
      if (on === !!g.el) return;
      if (on) {
        const word = document.getElementById('leave');
        if (!word) return;
        const el = document.createElement('div');
        el.id = 'leave-ground';
        Object.assign(el.style, { position: 'fixed', pointerEvents: 'none', zIndex: getComputedStyle(word).zIndex, borderRadius: '4px', background: colour, boxShadow: `0 0 12px 6px ${colour}`, opacity: '0', transition: 'opacity 0.5s ease' });
        word.parentNode.insertBefore(el, word); // (before the word on the page and at its height: beneath it)
        Object.assign(g, { word, el, k: 0, seen: new ResizeObserver(fit) }); // (the word is wider while it asks "leave? once more")
        g.seen.observe(word);
        addEventListener('resize', fit);
        fit();
      } else {
        g.seen.disconnect();
        removeEventListener('resize', fit);
        g.el.remove();
        Object.assign(g, { word: null, el: null, seen: null, k: 0 });
      }
    },
    /** Shows as much of it as `need` (0..1) while the word is shown, and none while it is not. Call it every frame. */
    show(need) {
      if (!g.el) return;
      const k = g.word.classList.contains('on') ? Math.max(0, Math.min(1, need)) : 0;
      if (k === g.k || (Math.abs(k - g.k) < 0.02 && k > 0 && k < 1)) return;
      g.k = k;
      g.el.style.opacity = k.toFixed(2);
    },
  };
}
