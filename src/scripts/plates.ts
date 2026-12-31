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

    // Read the back from its top, not from wherever the bar happened to be. A plate taller
    // than the window goes to the window's top, because "nearest" would keep its foot in
    // view and leave the heading above the screen. On the way back, focus returns to the
    // front's bar, so that is what has to be on screen.
    const tall = plate.getBoundingClientRect().height > window.innerHeight;
    const behavior = still.matches ? 'auto' : 'smooth';
    if (toBack || !tall) plate.scrollIntoView({ block: toBack && tall ? 'start' : 'nearest', behavior });
    else front.querySelector('[data-turn]')?.scrollIntoView({ block: 'nearest', behavior });

    plate.classList.add('moving');
    plate.classList.toggle('turned', toBack);
    front.inert = toBack;
    back.inert = !toBack;

    const target = toBack
      ? back.querySelector<HTMLElement>('.back-title')
      : front.querySelector<HTMLElement>('[data-turn]');

    // The arriving side becomes visible at half time, and focus can't land on it before
    // then. A late frame can delay that, so keep trying until focus is where it should be.
    const land = (triesLeft: number) => {
      target?.focus({ preventScroll: true });
      if (document.activeElement !== target && triesLeft > 0) requestAnimationFrame(() => land(triesLeft - 1));
    };
    setTimeout(() => land(30), wait / 2 + 30);
    setTimeout(() => {
      plate.classList.remove('moving');
      busy = false;
    }, wait + 30);
  });
}

export {};
