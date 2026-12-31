/**
 * The duel re-creation. Each answer reads how many answers the round has, then writes that
 * number plus one. Two answers inside half a second both read the old number unless the
 * lock is on.
 */

const TOGETHER_MS = 500;
const STEP_MS = 450;
const still = matchMedia('(prefers-reduced-motion: reduce)');

type Player = 'A' | 'B';

class DuelDemo extends HTMLElement {
  private count = 0;
  private round = 3;
  private waiting: Player | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private answered = new Set<Player>();
  private run = 0;

  connectedCallback() {
    this.addEventListener('click', (event) => {
      const target = event.target as Element;
      if (target.closest('[data-reset]')) return this.reset();
      const key = target.closest<HTMLElement>('[data-player]');
      if (!key) return;
      const who = key.dataset.player;
      if (who === 'both') this.together();
      else if (who === 'A' || who === 'B') this.press(who);
    });
    this.addEventListener('change', () => this.reset());
  }

  private get locked() {
    return this.querySelector<HTMLInputElement>('input[value="locked"]')?.checked ?? false;
  }

  private press(player: Player) {
    if (this.answered.has(player)) return;
    if (this.waiting && this.waiting !== player) {
      clearTimeout(this.timer);
      this.waiting = null;
      return this.together();
    }
    if (this.waiting) return;
    this.waiting = player;
    this.timer = setTimeout(() => {
      this.waiting = null;
      void this.alone(player);
    }, TOGETHER_MS);
  }

  private async alone(player: Player) {
    this.answered.add(player);
    const before = this.count;
    const done = await this.steps([
      `Player ${player} reads the round: ${before} of 2 answers.`,
      `Player ${player} writes ${before + 1} of 2.`
    ]);
    if (!done) return;
    this.setCount(before + 1);
    if (this.count === 2) this.finish(true);
  }

  private together() {
    if (this.answered.size) return;
    this.answered.add('A').add('B');
    if (this.locked) {
      void this.steps([
        'Player A takes the lock and reads the round: 0 of 2 answers.',
        'Player B waits for the lock.',
        'Player A writes 1 of 2 and lets go of the lock.',
        'Player B takes the lock and reads the round: 1 of 2 answers.',
        'Player B writes 2 of 2.'
      ]).then((done) => {
        if (!done) return;
        this.setCount(2);
        this.finish(true);
      });
    } else {
      void this.steps([
        'Player A reads the round: 0 of 2 answers.',
        'Player B reads the round: 0 of 2 answers.',
        'Player A writes 1 of 2.',
        'Player B writes 1 of 2.'
      ]).then((done) => {
        if (!done) return;
        this.setCount(1);
        this.finish(false);
      });
    }
  }

  /** Writes the lines one at a time. Resolves false if the demo was reset meanwhile. */
  private async steps(lines: string[]) {
    const mine = this.run;
    const log = this.querySelector('.log');
    for (const line of lines) {
      if (!still.matches) await new Promise((resolve) => setTimeout(resolve, STEP_MS));
      if (mine !== this.run || !log) return false;
      const item = document.createElement('li');
      item.textContent = line;
      log.append(item);
    }
    return true;
  }

  private setCount(count: number) {
    this.count = count;
    const out = this.querySelector('[data-count]');
    if (out) out.textContent = String(count);
  }

  private finish(ok: boolean) {
    const log = this.querySelector('.log');
    if (ok) {
      this.round += 1;
      const out = this.querySelector('[data-round]');
      if (out) out.textContent = String(this.round);
    }
    const item = document.createElement('li');
    item.className = 'end';
    item.textContent = ok
      ? 'Both answers are in. The round moves on to 4.'
      : 'Both answers read old state. The round shows 1 of 2 and waits for an answer that already came.';
    log?.append(item);
    const reset = this.querySelector<HTMLElement>('[data-reset]');
    if (reset) reset.hidden = false;
  }

  private reset() {
    this.run += 1;
    clearTimeout(this.timer);
    this.waiting = null;
    this.answered.clear();
    this.round = 3;
    this.setCount(0);
    const round = this.querySelector('[data-round]');
    if (round) round.textContent = '3';
    this.querySelector('.log')?.replaceChildren();
    const reset = this.querySelector<HTMLElement>('[data-reset]');
    if (reset) reset.hidden = true;
  }
}

if (!customElements.get('duel-demo')) customElements.define('duel-demo', DuelDemo);

export {};
