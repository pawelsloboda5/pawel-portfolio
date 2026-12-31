import { describe, expect, it } from 'vitest';
import { SAFETY, STOPS, WIDTH_MAX, WIDTH_MIN, fitLine, weightFor } from '../src/lib/fit';
import { FIT_SCRIPT } from '../src/lib/fitInline';
import { lineWidths, measure, NAME_TRACKING } from '../src/lib/nameMetrics';
import { allPlates } from '../src/data/work';

describe('weightFor', () => {
  it('is light when narrow and heavy when wide', () => {
    expect(weightFor(50)).toBe(640);
    expect(weightFor(62.5)).toBe(640);
    expect(weightFor(75)).toBe(720);
    expect(weightFor(87.5)).toBe(800);
    expect(weightFor(150)).toBe(800);
  });
});

describe('lineWidths', () => {
  it('measures one width per stop, growing along the axis', () => {
    const ems = lineWidths('Kinetomo');
    expect(ems).toHaveLength(STOPS.length);
    for (let i = 1; i < ems.length; i += 1) expect(ems[i]).toBeGreaterThan(ems[i - 1]);
  });
});

describe('fitLine', () => {
  const ems = lineWidths('Kinetomo');

  it('fills the room when the room is between the narrowest and widest setting', () => {
    const room = 350;
    const size = 143;
    const fit = fitLine(ems, room, size);
    expect(fit.size).toBe(size);
    expect(fit.width).toBeGreaterThan(WIDTH_MIN);
    expect(fit.width).toBeLessThan(WIDTH_MAX);
    // Measure the real font at the chosen setting: it must fit, and be close to full.
    const actual = measure('Kinetomo', fit.width, fit.weight, NAME_TRACKING) * size;
    expect(actual).toBeLessThanOrEqual(room);
    expect(actual).toBeGreaterThan(room * 0.97);
  });

  it('shrinks the size only when the line is too wide at the narrowest setting', () => {
    const fit = fitLine(ems, 200, 143);
    expect(fit.width).toBe(WIDTH_MIN);
    expect(fit.size).toBeCloseTo((200 * SAFETY) / ems[0], 5);
    expect(ems[0] * fit.size).toBeLessThanOrEqual(200);
  });

  it('stops at the widest setting when there is room to spare', () => {
    const fit = fitLine(ems, 5000, 100);
    expect(fit.width).toBe(WIDTH_MAX);
    expect(fit.size).toBe(100);
  });

  it('never lets any plate name overflow, at any screen from 320 to 1920 px', () => {
    const screens = [
      [320, 568],
      [360, 700],
      [390, 844],
      [430, 932],
      [768, 1024],
      [1024, 768],
      [1440, 900],
      [1920, 1080]
    ];
    for (const [w, h] of screens) {
      const gutter = w >= 900 ? 48 : w >= 600 ? 40 : 20;
      const room = w - gutter * 2;
      for (const plate of allPlates) {
        for (const line of plate.lines) {
          const size = Math.max(52, h * (w >= 900 ? 0.36 : 0.21));
          const fit = fitLine(lineWidths(line), room, size);
          const actual = measure(line, fit.width, fit.weight, NAME_TRACKING) * fit.size;
          expect(actual, `${line} at ${w}x${h}`).toBeLessThanOrEqual(room + 0.5);
        }
      }
    }
  });
});

describe('the inline script', () => {
  /** Runs the script that ships in the page against a stand-in document. */
  function runInPage(ems: number[], room: number, size: number) {
    const line = {
      style: {} as Record<string, string | number>,
      getAttribute: (name: string) => (name === 'data-ems' ? ems.join(',') : null)
    };
    const label = { style: {}, getAttribute: () => null };
    const name = { clientWidth: room, children: [label, line] };
    const classes: string[] = [];
    const fakeWindow: Record<string, unknown> = {};
    const run = new Function(
      'document',
      'window',
      'getComputedStyle',
      'addEventListener',
      'requestAnimationFrame',
      'cancelAnimationFrame',
      `${FIT_SCRIPT}; window.__fit();`
    );
    run(
      { documentElement: { classList: { add: (c: string) => classes.push(c) } }, querySelectorAll: () => [name] },
      fakeWindow,
      () => ({ fontSize: `${size}px` }),
      () => {},
      () => 0,
      () => {}
    );
    return { line, classes };
  }

  it('marks the page as scripted', () => {
    expect(runInPage(lineWidths('Kinetomo'), 350, 143).classes).toContain('js');
  });

  it.each([
    ['Kinetomo', 350, 143],
    ['Kinetomo', 1344, 324],
    ['SecuSpark', 350, 143],
    ['pawelsloboda5', 350, 110],
    ['Pawel', 1344, 225],
    ['CPR', 280, 74]
  ])('agrees with fitLine for %s in %d px at %d px', (text, room, size) => {
    const ems = lineWidths(text);
    const expected = fitLine(ems, room, size);
    const { line } = runInPage(ems, room, size);
    expect(line.style.fontStretch).toBe(`${expected.width}%`);
    expect(line.style.fontWeight).toBe(expected.weight);
  });
});
