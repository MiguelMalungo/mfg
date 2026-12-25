/*
 * The graphics card can be taken away from a page (a phone short of memory, a driver that stumbled). Mostly it is
 * given back at once, and main.js draws everything again. Where it is not, the game went on without a picture: now
 * it says so, and offers to open the page anew. The place is saved, so nothing is lost.
 */
const PATIENCE = 5; // seconds, with the page in sight

export const watchForLoss = (canvas) => {
  let gone = 0, clock = 0, card = null;
  const back = () => {
    clearInterval(clock);
    card?.remove();
    card = null;
    gone = 0;
  };
  canvas.addEventListener('webglcontextrestored', back);
  canvas.addEventListener('webglcontextlost', () => {
    back();
    clock = setInterval(() => {
      if (document.hidden || card || document.body.classList.contains('loading') || ++gone < PATIENCE) return;
      card = document.createElement('div');
      card.className = 'overlay lost';
      card.setAttribute('role', 'alert');
      card.innerHTML = '<p>The picture went out. Your place is kept.</p><button type="button" class="card-go">Open it again</button>';
      card.querySelector('button').addEventListener('click', () => location.reload());
      document.exitPointerLock?.();
      document.body.append(card);
    }, 1000);
  });
};
