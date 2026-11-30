/*
 * Type fitted to its bar. Anybody has a width axis (50 to 150): each line is squeezed or stretched along it until it
 * exactly fills its line, so words become bars of different widths. Used by both pages.
 */
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/** The tallest a block's letters may be, as a share of the window's height, by the block's class. */
export const CAP = { hero__title: 0.168, gate__title: 0.6, quote: 0.15, studio__say: 0.27, end__name: 0.3, page__title: 0.2, piece__title: 0.19 };

/** What a block of fitted type has to work with: how long a line may be and the tallest its letters may be. */
export function roomFor(block, plain = false) {
  const upright = getComputedStyle(block).writingMode.startsWith('vertical');
  const box = block.parentElement;
  const cs = getComputedStyle(box);
  const innerW = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const innerH = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const lines = $$('.fit__ln', block);
  const along = upright ? innerH : box.classList.contains('door') ? innerW : block.getBoundingClientRect().width;
  let cap = 0.3;
  for (const k in CAP) if (block.classList.contains(k)) cap = CAP[k];
  let maxFs = innerHeight * (plain ? Math.min(cap, 0.26) : cap);
  if (upright) maxFs = Math.min(maxFs, innerW / 0.84);
  if (block.classList.contains('hero__title')) maxFs = Math.min(maxFs, (innerH * 0.96) / (lines.length * 0.8));
  return { upright, lines, along, maxFs };
}

const lengthOf = (it) => (it.upright ? it.ln.offsetHeight : it.ln.offsetWidth);

/**
 * One size for the given lines (the largest at which each, squeezed as far as it goes, still fits);
 * then each is let out until it fills its own line. `min` is how far a line may be squeezed (50 is the font's limit).
 */
export function fitTogether(items, min = 50) {
  if (!items.length) return;
  const base = Math.max(8, Math.min(...items.map((it) => it.maxFs)));
  let fs = base;
  for (const it of items) { it.ln.style.fontSize = base + 'px'; it.ln.style.fontStretch = min + '%'; }
  for (const it of items) { const w = lengthOf(it); if (w > it.along) fs = Math.min(fs, (base * it.along) / w); }
  for (const it of items) {
    it.ln.style.fontSize = fs.toFixed(2) + 'px';
    it.ln.style.fontStretch = '150%';
    if (lengthOf(it) <= it.along) continue;
    let lo = min, hi = 150;
    for (let k = 0; k < 9; k++) { const mid = (lo + hi) / 2; it.ln.style.fontStretch = mid + '%'; if (lengthOf(it) > it.along) hi = mid; else lo = mid; }
    it.ln.style.fontStretch = lo.toFixed(1) + '%';
  }
}

/** A block whose lines are each fitted by themselves (a headline, a quote). */
export function fitEach(block, plain = false, min = 50) {
  const r = roomFor(block, plain);
  r.lines.forEach((ln, i) => { ln.style.setProperty('--i', i); fitTogether([{ ln, ...r }], min); });
  block.classList.add('is-fit');
}
