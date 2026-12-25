/*
 * Type fitted to its slab. Anybody has a width axis (50 to 150): each word is squeezed or stretched along it until it
 * exactly fills its slab, so words become bars. A short word that is not wide enough at its widest grows taller instead.
 */
const inner = (el) => { const c = getComputedStyle(el); return el.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); };

export function fitBars(root = document) {
  const items = [...root.querySelectorAll('.bar > b')].filter((b) => b.offsetParent !== null || b.getClientRects().length).map((b) => ({ b, room: inner(b.parentElement), base: parseFloat(getComputedStyle(b.parentElement).getPropertyValue('--size')) || 0 }));
  for (const it of items) { it.b.style.fontSize = ''; it.b.style.fontStretch = '50%'; }
  for (const it of items) { it.size = parseFloat(getComputedStyle(it.b).fontSize); it.min = it.b.offsetWidth; }
  for (const it of items) { it.b.style.fontStretch = '150%'; }
  for (const it of items) { it.max = it.b.offsetWidth; }
  for (const it of items) {
    if (!it.room || !it.min) continue;
    if (it.min > it.room) { it.b.style.fontStretch = '50%'; it.b.style.fontSize = (it.size * it.room / it.min * 0.998).toFixed(2) + 'px'; continue; }
    if (it.max < it.room) { const grow = Math.min(it.room / it.max, +it.b.parentElement.dataset.grow || 1.5); it.b.style.fontSize = (it.size * grow * 0.998).toFixed(2) + 'px'; continue; }
    let lo = 50, hi = 150;
    for (let n = 0; n < 9; n++) { const mid = (lo + hi) / 2; it.b.style.fontStretch = mid + '%'; if (it.b.offsetWidth > it.room) hi = mid; else lo = mid; }
    it.b.style.fontStretch = lo.toFixed(1) + '%';
  }
}
