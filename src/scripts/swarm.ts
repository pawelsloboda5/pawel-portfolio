/** The agent simulation. It moves only after a press and can be stopped. */

const still = matchMedia('(prefers-reduced-motion: reduce)');
const HUNG = 16; // agent 17
const ORDER = [3, 9, 0, 14, 20, 7, 11, 1, 22, 5, 18, 2, 12, 6, 23, 8, 15, 4, 19, 10, 21, 13, 17];

class SwarmDemo extends HTMLElement {
  private run = 0;

  connectedCallback() {
    this.addEventListener('click', (event) => {
      const target = event.target as Element;
      if (target.closest('[data-stop]')) return this.stop('Stopped.');
      const mode = target.closest<HTMLElement>('[data-run]')?.dataset.run;
      if (mode === 'all') void this.allAtOnce();
      if (mode === 'waves') void this.inWaves();
    });
  }

  private get dots() {
    return [...this.querySelectorAll<HTMLElement>('[data-agent]')];
  }

  private say(text: string) {
    const status = this.querySelector('.status');
    if (status) status.textContent = text;
  }

  private running(on: boolean) {
    const stop = this.querySelector<HTMLElement>('[data-stop]');
    if (!stop) return;
    // "Stop" is about to go, so focus moves to the first button and isn't dropped.
    if (!on && stop === document.activeElement) this.querySelector<HTMLElement>('[data-run]')?.focus();
    stop.hidden = !on;
  }

  private stop(text: string) {
    this.run += 1;
    // Nothing is working any more, so no square keeps its "working" frame.
    for (const dot of this.dots) if (dot.className === 'run') dot.className = '';
    this.running(false);
    this.say(text);
  }

  /** Waits, then says whether this run is still the current one. With reduced motion it doesn't wait. */
  private async step(ms: number, mine: number) {
    if (!still.matches) await new Promise((resolve) => setTimeout(resolve, ms));
    return mine === this.run;
  }

  private begin() {
    this.run += 1;
    for (const dot of this.dots) dot.className = '';
    this.running(!still.matches);
    return this.run;
  }

  private async allAtOnce() {
    const mine = this.begin();
    const dots = this.dots;
    for (const dot of dots) dot.className = 'run';
    this.say('All 24 are working.');
    for (const i of ORDER) {
      if (!(await this.step(70, mine))) return;
      dots[i].className = 'ok';
    }
    dots[HUNG].className = 'hung';
    for (let minutes = 10; minutes <= 40; minutes += 10) {
      this.say(`23 of 24 done. Waiting for agent 17. ${minutes} minutes.`);
      if (!(await this.step(900, mine))) return;
    }
    this.running(false);
    this.say('23 of 24 done, and still waiting for agent 17. It can wait like this forever. Now try “In waves”.');
  }

  private async inWaves() {
    const mine = this.begin();
    const dots = this.dots;
    for (let wave = 0; wave < 4; wave += 1) {
      const group = dots.slice(wave * 6, wave * 6 + 6);
      for (const dot of group) dot.className = 'run';
      this.say(`Wave ${wave + 1} of 4.`);
      if (!(await this.step(420, mine))) return;
      for (const dot of group) if (dot !== dots[HUNG]) dot.className = 'ok';
      if (group.includes(dots[HUNG])) {
        dots[HUNG].className = 'hung';
        this.say('Agent 17 timed out. Trying it once more.');
        if (!(await this.step(1000, mine))) return;
        dots[HUNG].className = 'gone';
      }
      if (!(await this.step(220, mine))) return;
    }
    this.running(false);
    this.say('23 of 24 done. Agent 17 is missing, and the report says so.');
  }
}

if (!customElements.get('swarm-demo')) customElements.define('swarm-demo', SwarmDemo);

export {};
