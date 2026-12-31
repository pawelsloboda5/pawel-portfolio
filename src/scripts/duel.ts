/**
 * The duel re-creation. Each answer reads the round at once and writes a moment later.
 * With the lock on, a second answer that arrives in between waits and reads the new state.
 * The round itself is in src/lib/duelRound.ts; this file only draws it.
 */

import { Round, type Player } from '../lib/duelRound';

/** How long an answer takes between reading the round and writing to it. */
const WRITE_MS = 900;
const still = matchMedia('(prefers-reduced-motion: reduce)');

class DuelDemo extends HTMLElement {
  private round = this.fresh();
  private timers = new Set<ReturnType<typeof setTimeout>>();

  connectedCallback() {
    this.addEventListener('click', (event) => {
      const target = event.target as Element;
      if (target.closest('[data-reset]')) return this.reset();
      const key = target.closest<HTMLElement>('[data-player]');
      if (!key || key.getAttribute('aria-disabled') === 'true') return;
      const who = key.dataset.player;
      if (who === 'both') this.press('A', 'B');
      else if (who === 'A' || who === 'B') this.press(who);
    });
    this.addEventListener('change', () => this.reset());
  }

  private fresh() {
    return new Round(this.querySelector<HTMLInputElement>('input[value="locked"]')?.checked ?? false);
  }

  /** One or both players answer. All of them read before any of them writes. */
  private press(...players: Player[]) {
    for (const player of players) this.log(this.round.answer(player));
    for (const player of players) if (this.round.due(player)) this.later(player);
    this.keys();
  }

  private later(player: Player) {
    const round = this.round;
    const timer = setTimeout(
      () => {
        this.timers.delete(timer);
        if (round !== this.round) return;
        const { lines, next } = round.write(player);
        this.log(lines);
        this.show('[data-count]', round.count);
        if (next) this.later(next);
        if (round.done) this.finish(round.ok);
      },
      still.matches ? 0 : WRITE_MS
    );
    this.timers.add(timer);
  }

  private log(lines: string[], end = false) {
    const list = this.querySelector('.log');
    for (const line of lines) {
      const item = document.createElement('li');
      if (end) item.className = 'end';
      item.textContent = line;
      list?.append(item);
    }
  }

  private show(selector: string, value: number) {
    const out = this.querySelector(selector);
    if (out) out.textContent = String(value);
  }

  /** A key that can do nothing more says so, and keeps its place in the tab order. */
  private keys() {
    for (const key of this.querySelectorAll<HTMLElement>('[data-player]')) {
      const who = key.dataset.player;
      const spent = who === 'both' ? this.round.answered.size > 0 : this.round.answered.has(who as Player);
      if (spent) key.setAttribute('aria-disabled', 'true');
      else key.removeAttribute('aria-disabled');
    }
  }

  private finish(ok: boolean) {
    if (ok) this.show('[data-round]', 4);
    this.log(
      [
        ok
          ? 'Both answers are in. The round moves on to 4.'
          : 'Both answers read old state. The round shows 1 of 2 and waits for an answer that already came.'
      ],
      true
    );
    const reset = this.querySelector<HTMLElement>('[data-reset]');
    if (reset) reset.hidden = false;
  }

  private reset() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    this.round = this.fresh();
    this.show('[data-count]', 0);
    this.show('[data-round]', 3);
    this.querySelector('.log')?.replaceChildren();
    this.keys();
    const reset = this.querySelector<HTMLElement>('[data-reset]');
    if (!reset) return;
    // The button is about to go, so focus moves to the first key and isn't dropped.
    if (reset === document.activeElement) this.querySelector<HTMLElement>('[data-player]')?.focus();
    reset.hidden = true;
  }
}

if (!customElements.get('duel-demo')) customElements.define('duel-demo', DuelDemo);

export {};
