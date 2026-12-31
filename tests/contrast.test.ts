/**
 * Locks text contrast at WCAG 2 level AA, and the rule that yellow is a guess and cobalt
 * is a measurement. Colours are read from the stylesheet, so a palette change that breaks
 * either fails here first. The ratios are the ones printed in docs/rebuild/DESIGN-SPEC.md.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { tokens } from '../src/lib/tokens';

const AA_TEXT = 4.5;
const AA_LARGE = 3;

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

const token = (name: string) => {
  const value = tokens()[name];
  if (!value || !/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`--${name} is not a six-digit hex colour in global.css`);
  return value;
};
const pair = (fg: string, bg: string) => ratio(rgb(token(fg)), rgb(token(bg)));

describe('the contrast maths', () => {
  it('gives 21 for black on white and 1 for a colour on itself', () => {
    expect(ratio(rgb('#000000'), rgb('#ffffff'))).toBeCloseTo(21, 5);
    expect(ratio(rgb('#8fcbff'), rgb('#8fcbff'))).toBeCloseTo(1, 5);
  });

  it('matches a known pair', () => {
    expect(ratio(rgb('#777777'), rgb('#ffffff'))).toBeCloseTo(4.48, 2);
  });
});

describe('text and controls', () => {
  // foreground, background, the floor it must clear, the ratio the spec prints
  it.each([
    ['ink', 'page', AA_TEXT, 13.44],
    ['ink', 'sheet', AA_TEXT, 15.42],
    ['soft', 'page', AA_TEXT, 6.36],
    ['soft', 'sheet', AA_TEXT, 7.29],
    ['ink', 'guess', AA_TEXT, 10.87],
    ['white', 'measured', AA_TEXT, 7.97],
    ['white', 'ink', AA_TEXT, 17.1],
    ['white', 'ink-hover', AA_TEXT, 10.41],
    ['measured', 'page', AA_LARGE, 6.27],
    ['measured', 'sheet', AA_LARGE, 7.19],
    ['edge', 'page', AA_LARGE, 3.19],
    ['edge', 'sheet', AA_LARGE, 3.66]
  ] as const)('--%s on --%s', (fg, bg, floor, printed) => {
    const measured = pair(fg, bg);
    expect(measured).toBeGreaterThanOrEqual(floor);
    expect(Math.abs(measured - printed)).toBeLessThan(0.01);
  });

  it('knows which pairs must never carry meaning alone', () => {
    // Yellow on the page and grey on the page are both under 3:1, so every bar and every
    // guess has its value printed beside it. If a palette change lifts them, say so here.
    expect(pair('guess', 'page')).toBeLessThan(AA_LARGE);
    expect(pair('rest', 'page')).toBeLessThan(AA_LARGE);
  });

  // The rest of the spec's table: pairs that are below 3:1 on purpose. The value printed
  // beside each bar and guess carries the meaning, and the number here keeps the table true.
  it.each([
    ['guess', 'page', 1.24],
    ['guess', 'rest', 1.25],
    ['rest', 'page', 1.54],
    ['rest', 'sheet', 1.77]
  ] as const)('--%s on --%s is the ratio the spec prints', (fg, bg, printed) => {
    const measured = pair(fg, bg);
    expect(measured).toBeLessThan(AA_LARGE);
    expect(Math.abs(measured - printed)).toBeLessThan(0.01);
  });

  it('tells the browser the page colour', () => {
    const layout = readFileSync('src/layouts/Base.astro', 'utf8');
    expect(layout).toContain(`<meta name="theme-color" content="${token('page')}" />`);
  });
});

describe('where colours may appear', () => {
  const files = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      return statSync(path).isDirectory() ? files(path) : [path];
    });

  const sources = files('src')
    .filter((path) => /\.(astro|css|ts)$/.test(path))
    .map((path) => path.replaceAll('\\', '/'));

  it('uses no colour outside the tokens', () => {
    const stray: string[] = [];
    for (const path of sources) {
      if (path === 'src/styles/global.css') continue;
      for (const [hex] of readFileSync(path, 'utf8').matchAll(/#[0-9a-f]{3,8}\b(?![\w-])/gi)) {
        if (!/^#[0-9a-f]{3}$|^#[0-9a-f]{6}$|^#[0-9a-f]{8}$/i.test(hex)) continue;
        // The one place a token can't reach: the browser's own bars.
        if (path === 'src/layouts/Base.astro' && hex.toLowerCase() === token('page').toLowerCase()) continue;
        stray.push(`${path}: ${hex}`);
      }
    }
    expect(stray).toEqual([]);
  });

  it('keeps yellow for a guess and cobalt for a measurement', () => {
    const uses: Record<string, { guess?: number; measured?: number }> = {};
    for (const path of sources) {
      const text = readFileSync(path, 'utf8');
      for (const name of ['guess', 'measured'] as const) {
        const count = [...text.matchAll(new RegExp(`var\\(--${name}\\)|getPropertyValue\\('--${name}'\\)`, 'g'))].length;
        if (count) uses[path] = { ...uses[path], [name]: count };
      }
    }
    expect(uses).toEqual({
      // The focus ring.
      'src/styles/global.css': { measured: 1 },
      // The "your guess" label and the slider; the "measured" label.
      'src/components/CallIt.astro': { guess: 5, measured: 1 },
      // The squares of the field.
      'src/scripts/callIt.ts': { guess: 1, measured: 1 },
      // The bar of the thing that was measured.
      'src/components/BarPair.astro': { measured: 1 }
    });
  });

  it('draws the site icon as the field with one measured square', () => {
    // The icon is a picture of a measurement: grey squares at rest and one in cobalt.
    const icon = readFileSync('public/favicon.svg', 'utf8').toLowerCase();
    const colours = [...new Set([...icon.matchAll(/#[0-9a-f]{6}\b/g)].map(([hex]) => hex))].sort();
    expect(colours).toEqual([token('measured'), token('page'), token('rest')].map((c) => c.toLowerCase()).sort());
    expect(icon.split(token('measured').toLowerCase()).length - 1).toBe(1);
    expect(icon).not.toContain(token('guess').toLowerCase());
  });
});
