/**
 * Locks text contrast at WCAG 2 level AA. Plate pairs are read from the data file and the
 * paper colours from the stylesheet, so a palette change that breaks AA fails here first.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allPlates, work } from '../src/data/work';

const AA_TEXT = 4.5;
const AA_LARGE = 3;
/** Opacity of a struck-out figure, as set on `.was` in Plate.astro. */
const STRUCK = 0.62;

type Rgb = [number, number, number];

const rgb = (hex: string): Rgb => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) throw new Error(`Not a six-digit hex colour: ${hex}`);
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const luminance = ([r, g, b]: Rgb) => {
  const linear = (v: number) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};

const ratio = (one: Rgb, two: Rgb) => {
  const [hi, lo] = [luminance(one), luminance(two)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const blend = (fg: Rgb, bg: Rgb, alpha: number): Rgb =>
  fg.map((v, i) => Math.round(v * alpha + bg[i] * (1 - alpha))) as Rgb;

const css = readFileSync('src/styles/global.css', 'utf8');
const token = (name: string) => {
  const m = new RegExp(`--${name}:\\s*(#[0-9a-f]{6})\\b`, 'i').exec(css);
  if (!m) throw new Error(`--${name} is not a six-digit hex colour in global.css`);
  return m[1];
};

describe('the contrast maths', () => {
  it('gives 21 for black on white and 1 for a colour on itself', () => {
    expect(ratio(rgb('#000000'), rgb('#ffffff'))).toBeCloseTo(21, 5);
    expect(ratio(rgb('#8fcbff'), rgb('#8fcbff'))).toBeCloseTo(1, 5);
  });

  it('matches a known pair', () => {
    expect(ratio(rgb('#777777'), rgb('#ffffff'))).toBeCloseTo(4.48, 2);
  });
});

describe('plate colours', () => {
  it('covers every plate, the first and last included', () => {
    expect(allPlates.length).toBe(work.length + 2);
  });

  // The back swaps the two colours, so one ratio covers both sides and both bars.
  it.each(allPlates.map((plate) => [plate.title, plate.colours.a, plate.colours.b] as const))(
    '%s: text passes AA on both sides',
    (_title, a, b) => {
      expect(ratio(rgb(a), rgb(b))).toBeGreaterThanOrEqual(AA_TEXT);
    }
  );

  it.each(
    allPlates.filter((plate) => plate.back?.was).map((plate) => [plate.title, plate.colours.a, plate.colours.b] as const)
  )('%s: the struck-out figure passes as large text', (_title, a, b) => {
    // On the back the text is `a` on `b`, at 62% strength.
    expect(ratio(blend(rgb(a), rgb(b), STRUCK), rgb(b))).toBeGreaterThanOrEqual(AA_LARGE);
  });

  it('gives each piece of work its own pair', () => {
    const pairs = work.map((item) => `${item.colours.a} ${item.colours.b}`.toLowerCase());
    expect(new Set(pairs).size).toBe(pairs.length);
  });
});

describe('paper colours', () => {
  const paper = rgb(token('paper'));

  it.each([
    ['ink', AA_TEXT],
    ['soft', AA_TEXT],
    ['ink-hover', AA_TEXT],
    ['edge', AA_LARGE]
  ] as const)('--%s on paper', (name, floor) => {
    expect(ratio(rgb(token(name)), paper)).toBeGreaterThanOrEqual(floor);
  });

  it('white text on a button passes at rest and on hover', () => {
    expect(ratio(paper, rgb(token('ink')))).toBeGreaterThanOrEqual(AA_TEXT);
    expect(ratio(paper, rgb(token('ink-hover')))).toBeGreaterThanOrEqual(AA_TEXT);
  });
});

describe('where colours may appear', () => {
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? files(path) : [path];
    });

  const sources = files('src').filter((path) => /\.(astro|css|ts)$/.test(path));
  const allowed = new Set(
    ['paper', 'ink', 'ink-hover', 'soft', 'edge'].map((name) => token(name).toLowerCase())
  );

  it('keeps plate colours in the data file and nowhere else', () => {
    const plateHexes = new Set(allPlates.flatMap((plate) => [plate.colours.a, plate.colours.b]).map((h) => h.toLowerCase()));
    const leaks: string[] = [];
    for (const path of sources) {
      if (path.replaceAll('\\', '/').endsWith('src/data/work.ts')) continue;
      for (const [hex] of readFileSync(path, 'utf8').matchAll(/#[0-9a-f]{6}\b/gi)) {
        if (plateHexes.has(hex.toLowerCase())) leaks.push(`${path}: ${hex}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  it('uses no colour outside the tokens in components and pages', () => {
    const stray: string[] = [];
    for (const path of sources) {
      const normal = path.replaceAll('\\', '/');
      if (normal.endsWith('src/data/work.ts') || normal.endsWith('src/styles/global.css')) continue;
      for (const [hex] of readFileSync(path, 'utf8').matchAll(/#[0-9a-f]{3,8}\b(?![\w-])/gi)) {
        if (/^#[0-9a-f]{3}$|^#[0-9a-f]{6}$|^#[0-9a-f]{8}$/i.test(hex) && !allowed.has(hex.toLowerCase())) {
          stray.push(`${path}: ${hex}`);
        }
      }
    }
    expect(stray).toEqual([]);
  });
});
