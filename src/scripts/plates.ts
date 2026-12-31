/** Turns a plate over when its bar is pressed, and puts keyboard focus on the new side. */

const TURN_MS = 620;
const still = matchMedia('(prefers-reduced-motion: reduce)');

for (const plate of document.querySelectorAll<HTMLElement>('.plate.turns')) {
  const front = plate.querySelector<HTMLElement>('.front');
  const back = plate.querySelector<HTMLElement>('.back');
  if (!front || !back) continue;

  // The hidden side is out of the tab order and unseen by a screen reader.
  back.inert = true;
  let busy = false;

  plate.addEventListener('click', (event) => {
    const bar = (event.target as Element).closest<HTMLElement>('[data-turn]');
    if (!bar || busy) return;
    busy = true;

    const toBack = bar.dataset.turn === 'back';
    const wait = still.matches ? 0 : TURN_MS;

    // Read the new side from its top, not from wherever the bar happened to be.
    plate.scrollIntoView({ block: 'nearest', behavior: still.matches ? 'auto' : 'smooth' });

    plate.classList.add('moving');
    plate.classList.toggle('turned', toBack);
    front.inert = toBack;
    back.inert = !toBack;

    const target = toBack
      ? back.querySelector<HTMLElement>('.back-title')
      : front.querySelector<HTMLElement>('[data-turn]');

    // The arriving side becomes visible at half time. Focus can't land on it before then.
    setTimeout(() => target?.focus({ preventScroll: true }), wait / 2 + 30);
    setTimeout(() => {
      plate.classList.remove('moving');
      busy = false;
    }, wait + 30);
  });
}

export {};
