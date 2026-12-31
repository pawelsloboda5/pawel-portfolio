/**
 * Draws a share image at build time: the page's question on the page colour, with the
 * hero's field of squares under it. Letters are drawn as outlines from the font files,
 * so no font has to be installed. The field is at rest: no guess and no measurement is
 * shown, so neither yellow nor cobalt appears.
 */

import * as fontkit from 'fontkit';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import sharp from 'sharp';
import { token } from './tokens';

const DISPLAY_FONT_FILE = 'src/assets/fonts/besley-latin-wght-normal.woff2';
const TEXT_FONT_FILE = 'src/assets/fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2';

const WIDTH = 1200;
const HEIGHT = 630;
const PAD = 64;
/** Matches the headings' letter-spacing in global.css. */
const TRACKING = -0.018;

type VariableFont = fontkit.Font & { getVariation(settings: Record<string, number>): fontkit.Font };

const cache = new Map<string, VariableFont>();

function openFont(file: string): VariableFont {
  let font = cache.get(file);
  if (!font) {
    font = fontkit.create(readFileSync(resolve(process.cwd(), file))) as VariableFont;
    cache.set(file, font);
  }
  return font;
}

function widthOf(file: string, text: string, weight: number, size: number, tracking = 0): number {
  const font = openFont(file);
  const run = font.getVariation({ wght: weight }).layout(text);
  return (run.advanceWidth / font.unitsPerEm + [...text].length * tracking) * size;
}

function outline(file: string, text: string, weight: number, size: number, x: number, baseline: number, tracking = 0): string {
  const font = openFont(file);
  const run = font.getVariation({ wght: weight }).layout(text);
  const scale = size / font.unitsPerEm;
  let pen = x;
  const paths: string[] = [];
  run.glyphs.forEach((glyph, i) => {
    const position = run.positions[i];
    const d = glyph.path.toSVG();
    if (d) {
      const tx = (pen + position.xOffset * scale).toFixed(2);
      const ty = (baseline - position.yOffset * scale).toFixed(2);
      paths.push(`<path transform="translate(${tx} ${ty}) scale(${scale.toFixed(5)} ${(-scale).toFixed(5)})" d="${d}"/>`);
    }
    pen += position.xAdvance * scale + tracking * size;
  });
  return paths.join('');
}

/** Breaks a sentence into lines no wider than `room`. */
export function wrap(text: string, size: number, room: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const tried = line ? `${line} ${word}` : word;
    if (line && widthOf(DISPLAY_FONT_FILE, tried, 640, size, TRACKING) > room) {
      lines.push(line);
      line = word;
    } else {
      line = tried;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** The largest size, from a short list, at which the heading takes three lines or fewer. */
export function headingLayout(text: string, room = WIDTH - PAD * 2): { size: number; lines: string[] } {
  for (const size of [84, 76, 68, 60, 54, 48]) {
    const lines = wrap(text, size, room);
    if (lines.length <= 3) return { size, lines };
  }
  return { size: 48, lines: wrap(text, 48, room) };
}

function field(top: number, bottom: number): string {
  const pitch = 26;
  const side = pitch * 0.7;
  const cols = Math.floor((WIDTH - PAD * 2) / pitch);
  const rows = Math.floor((bottom - top) / pitch);
  const dx = (WIDTH - PAD * 2) / cols;
  const squares: string[] = [];
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = PAD + col * dx + (dx - side) / 2;
      const y = top + row * pitch + (pitch - side) / 2;
      squares.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${side.toFixed(1)}" height="${side.toFixed(1)}"/>`);
    }
  }
  return squares.join('');
}

export function shareSvg(heading: string, footLeft: string, footRight: string): string {
  const { size, lines } = headingLayout(heading);
  const leading = size * 1.08;
  let baseline = PAD + size * 0.82;
  const words = lines
    .map((line) => {
      const drawn = outline(DISPLAY_FONT_FILE, line, 640, size, PAD, baseline, TRACKING);
      baseline += leading;
      return drawn;
    })
    .join('');

  const foot = HEIGHT - PAD + 6;
  const fieldTop = baseline - leading + size * 0.5;
  const left = outline(TEXT_FONT_FILE, footLeft, 650, 32, PAD, foot);
  const right = outline(
    TEXT_FONT_FILE,
    footRight,
    500,
    32,
    WIDTH - PAD - widthOf(TEXT_FONT_FILE, footRight, 500, 32),
    foot
  );

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
<rect width="${WIDTH}" height="${HEIGHT}" fill="${token('page')}"/>
<g fill="${token('rest')}">${field(fieldTop, foot - 56)}</g>
<g fill="${token('ink')}">${words}${left}${right}</g>
</svg>`;
}

export async function sharePng(heading: string, footLeft: string, footRight: string): Promise<Uint8Array<ArrayBuffer>> {
  const png = await sharp(Buffer.from(shareSvg(heading, footLeft, footRight))).png({ compressionLevel: 9 }).toBuffer();
  return new Uint8Array(png);
}
