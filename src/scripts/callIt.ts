/**
 * The hero's game. A visitor sets a guess with the slider or by pressing the field,
 * then asks for the result. Guessed squares past the real value fall off the field,
 * and what is left is the measurement.
 *
 * The slider is a native range input, so the arrow keys, Page Up, Page Down, Home and
 * End work without any code here. The field is a picture of the slider's value and is
 * hidden from assistive technology.
 */

interface Call {
  question: string;
  max: number;
  start: number;
  real: number;
  unit: string;
  head: string;
  body: string;
}

interface Geometry {
  width: number;
  height: number;
  /** Distance between squares, across and down. */
  dx: number;
  dy: number;
  /** Space above the first row. A single row sits in the middle of the field. */
  top: number;
  cols: number;
  /** Side of one square. */
  side: number;
}

const FALL_MS = 900;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const show = (n: number, unit: string) => n.toLocaleString('en-US') + unit;

class CallIt extends HTMLElement {
  private calls: Call[] = [];
  private at = 0;
  private shown = false;
  private busy = false;
  private frame = 0;
  private geo!: Geometry;
  private colour = { rest: '', guess: '', measured: '' };

  private canvas!: HTMLCanvasElement;
  private pen!: CanvasRenderingContext2D;
  private range!: HTMLInputElement;
  private output!: HTMLOutputElement;
  private chip!: HTMLElement;
  private question!: HTMLElement;
  private verdict!: HTMLElement;
  private sizer!: HTMLElement;
  private act!: HTMLButtonElement;

  connectedCallback() {
    this.calls = [...this.querySelectorAll<HTMLElement>('[data-call]')].map((item) => ({
      question: item.querySelector('.q')?.textContent?.trim() ?? '',
      max: Number(item.dataset.max),
      start: Number(item.dataset.start),
      real: Number(item.dataset.real),
      unit: item.dataset.unit ?? '',
      head: item.querySelector('.a b')?.textContent?.trim() ?? '',
      body: item.querySelector('.a span')?.textContent?.trim() ?? ''
    }));
    const canvas = this.querySelector('canvas');
    const pen = canvas?.getContext('2d');
    if (!canvas || !pen || this.calls.length === 0) return;

    this.canvas = canvas;
    this.pen = pen;
    this.range = this.querySelector('input[type="range"]') as HTMLInputElement;
    this.output = this.querySelector('output') as HTMLOutputElement;
    this.chip = this.querySelector('[data-chip]') as HTMLElement;
    this.question = this.querySelector('.question') as HTMLElement;
    this.verdict = this.querySelector('.verdict[aria-live]') as HTMLElement;
    this.sizer = this.querySelector('.sizer') as HTMLElement;
    this.act = this.querySelector('.act') as HTMLButtonElement;

    const style = getComputedStyle(this);
    this.colour = {
      rest: style.getPropertyValue('--rest').trim(),
      guess: style.getPropertyValue('--guess').trim(),
      measured: style.getPropertyValue('--measured').trim()
    };

    this.range.addEventListener('input', () => this.sync());
    this.act.addEventListener('click', () => this.press());
    // The field is a control too: press or drag anywhere on it.
    canvas.addEventListener('pointerdown', (event) => this.pick(event));
    canvas.addEventListener('pointermove', (event) => {
      if (event.buttons) this.pick(event);
    });
    new ResizeObserver(() => this.redraw()).observe(canvas);

    this.load(0);
  }

  private get call(): Call {
    return this.calls[this.at];
  }

  /** The largest squares at which every one of `max` fits in the field. */
  private layout() {
    const { max } = this.call;
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (!width || !height) return;

    let pitch = Math.sqrt((width * height) / max);
    while (Math.floor(width / pitch) * Math.floor(height / pitch) < max) pitch -= 0.05;
    const cols = Math.floor(width / pitch);
    const rows = Math.ceil(max / cols);
    const dx = width / cols;
    const dy = Math.min(dx * 1.2, height / rows);

    const ratio = window.devicePixelRatio || 1;
    this.canvas.width = Math.round(width * ratio);
    this.canvas.height = Math.round(height * ratio);
    this.pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    const top = rows === 1 ? (height - dy) / 2 : 0;
    this.geo = { width, height, dx, dy, top, cols, side: Math.max(2, Math.min(dx, dy) * 0.7) };
  }

  private spot(n: number): [number, number] {
    const { dx, dy, top, cols, side } = this.geo;
    return [(n % cols) * dx + (dx - side) / 2, top + Math.floor(n / cols) * dy + (dy - side) / 2];
  }

  /**
   * Draws the field. `lit` squares take `colour`. During the reveal, `fall` carries the
   * guess and how far the animation has run, from 0 to 1.
   */
  private draw(lit: number, colour: string, fall?: { from: number; t: number }) {
    if (!this.geo) return;
    const { max, real } = this.call;
    const { width, height, side } = this.geo;
    const pen = this.pen;
    // One square in 1,565 can't be seen, so it gets a frame.
    const tiny = this.shown && !fall && real > 0 && real < max / 50;

    pen.clearRect(0, 0, width, height);
    pen.globalAlpha = this.shown ? 0.5 : 1;
    pen.fillStyle = this.colour.rest;
    for (let n = 0; n < max; n++) {
      const [x, y] = this.spot(n);
      pen.fillRect(x, y, side, side);
    }
    pen.globalAlpha = 1;
    if (tiny) return this.frameOne();

    pen.fillStyle = colour;
    const stop = fall ? Math.min(lit, real) : lit;
    for (let n = 0; n < stop; n++) {
      const [x, y] = this.spot(n);
      pen.fillRect(x, y, side, side);
    }

    if (fall) {
      // Wrong guesses drop off the field, last ones first.
      pen.fillStyle = this.colour.guess;
      for (let n = real; n < fall.from; n++) {
        const [x, y] = this.spot(n);
        const t = Math.max(0, fall.t * 1.7 - 0.7 * (1 - n / fall.from));
        const drop = t * t * height * 1.6;
        if (y + drop < height) pen.fillRect(x, y + drop, side, side);
      }
    }
  }

  /** Marks one square in the middle of the field. Its position means nothing. */
  private frameOne() {
    const { cols, side, height, dy } = this.geo;
    const pen = this.pen;
    const middle = Math.floor(height / dy / 2) * cols + Math.floor(cols / 2);
    const [x, y] = this.spot(middle);
    const gap = side * 2.2;
    pen.clearRect(x - gap, y - gap, side + gap * 2, side + gap * 2);
    pen.fillStyle = this.colour.measured;
    pen.fillRect(x, y, side, side);
    pen.strokeStyle = this.colour.measured;
    pen.lineWidth = 3;
    pen.strokeRect(x - gap, y - gap, side + gap * 2, side + gap * 2);
  }

  private redraw() {
    this.layout();
    if (this.busy) return;
    if (this.shown) this.draw(this.call.real, this.colour.measured);
    else this.draw(Number(this.range.value), this.colour.guess);
  }

  /** Brings the number, the slider's track and the field in line with the slider. */
  private sync() {
    const { max, unit } = this.call;
    const value = Number(this.range.value);
    this.output.value = show(value, unit);
    this.range.style.setProperty('--at', `${(value / max) * 100}%`);
    this.range.setAttribute('aria-valuetext', unit ? show(value, unit) : `${show(value, '')} of ${show(max, '')}`);
    this.draw(value, this.colour.guess);
  }

  private load(index: number) {
    cancelAnimationFrame(this.frame);
    this.at = index;
    this.shown = false;
    const call = this.call;
    this.question.textContent = call.question;
    this.range.max = String(call.max);
    this.range.value = String(call.start);
    this.range.hidden = false;
    for (const part of [...this.verdict.children, ...this.sizer.children]) part.textContent = '';
    this.verdict.style.minHeight = '';
    this.act.textContent = 'Show the result';
    this.chip.textContent = 'your guess';
    this.chip.className = 'chip guess';
    this.layout();
    this.sync();
  }

  private press() {
    // A second press during the fall must not skip the answer.
    if (this.busy) return;
    if (!this.shown) return this.reveal();
    this.load((this.at + 1) % this.calls.length);
    this.range.focus();
  }

  private reveal() {
    const call = this.call;
    const from = Number(this.range.value);
    this.shown = true;
    this.busy = true;
    this.act.setAttribute('aria-disabled', 'true');

    // The slider gives its place to the answer now, while the press is fresh, and the
    // answer's room is held open. The words arrive when the squares have fallen.
    const exact = from === call.real;
    const head = (exact ? 'You called it. ' : '') + call.head;
    const body = (exact ? '' : `You said ${show(from, call.unit)}. `) + call.body;
    this.sizer.children[0].textContent = head;
    this.sizer.children[1].textContent = body;
    this.range.hidden = true;
    this.verdict.style.minHeight = `${this.sizer.offsetHeight}px`;

    const end = () => {
      this.busy = false;
      this.act.removeAttribute('aria-disabled');
      this.draw(call.real, this.colour.measured);
      this.output.value = show(call.real, call.unit);
      this.chip.textContent = 'measured';
      this.chip.className = 'chip measured';
      this.verdict.children[0].textContent = head;
      this.verdict.children[1].textContent = body;
      this.verdict.style.minHeight = '';
      this.act.textContent = this.at < this.calls.length - 1 ? 'Call another one' : 'Start again';
    };

    if (still.matches || from <= call.real) return end();
    const began = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - began) / FALL_MS);
      this.draw(call.real, this.colour.measured, { from, t });
      if (t < 1) this.frame = requestAnimationFrame(step);
      else end();
    };
    this.frame = requestAnimationFrame(step);
  }

  private pick(event: PointerEvent) {
    if (this.shown || !this.geo) return;
    const { max } = this.call;
    const box = this.canvas.getBoundingClientRect();
    const col = Math.min(this.geo.cols - 1, Math.max(0, Math.floor((event.clientX - box.left) / this.geo.dx)));
    const row = Math.max(0, Math.floor((event.clientY - box.top - this.geo.top) / this.geo.dy));
    this.range.value = String(Math.max(0, Math.min(max, row * this.geo.cols + col + 1)));
    this.sync();
  }
}

if (!customElements.get('call-it')) customElements.define('call-it', CallIt);

export {};
