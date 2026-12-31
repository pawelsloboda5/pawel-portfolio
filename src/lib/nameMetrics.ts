/**
 * Build-time measurement of a plate name. Reads the display font and returns how wide a
 * line of text is, in ems, at each stop along the width axis. Server only.
 */

import * as fontkit from 'fontkit';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { STOPS, weightFor } from './fit';

export const DISPLAY_FONT_FILE = 'src/assets/fonts/anybody-latin-standard-normal.woff2';
export const TEXT_FONT_FILE = 'src/assets/fonts/instrument-sans-latin-wght-normal.woff2';

/** Matches `letter-spacing` on `.name` in Plate.astro. */
export const NAME_TRACKING = -0.02;

type VariableFont = fontkit.Font & { getVariation(settings: Record<string, number>): fontkit.Font };

const cache = new Map<string, VariableFont>();

export function openFont(file: string): VariableFont {
  let font = cache.get(file);
  if (!font) {
    font = fontkit.create(readFileSync(resolve(process.cwd(), file))) as VariableFont;
    cache.set(file, font);
  }
  return font;
}

export function measure(text: string, width: number, weight: number, tracking = 0): number {
  const font = openFont(DISPLAY_FONT_FILE);
  const run = font.getVariation({ wdth: width, wght: weight }).layout(text);
  return run.advanceWidth / font.unitsPerEm + [...text].length * tracking;
}

/** Width of one name line, in ems, at every stop. */
export function lineWidths(text: string): number[] {
  return STOPS.map((width) => Number(measure(text, width, weightFor(width), NAME_TRACKING).toFixed(4)));
}
