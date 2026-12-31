/**
 * Draws a share image for a plate at build time: its two colours and its fitted name.
 * Letters are drawn as outlines from the font files, so no font has to be installed.
 */

import sharp from 'sharp';
import type { Plate } from '../types/work';
import { fitLine } from './fit';
import { DISPLAY_FONT_FILE, NAME_TRACKING, TEXT_FONT_FILE, lineWidths, openFont } from './nameMetrics';

const WIDTH = 1200;
const HEIGHT = 630;
const PAD = 64;

function outline(
  file: string,
  text: string,
  settings: Record<string, number>,
  size: number,
  x: number,
  baseline: number,
  tracking = 0
): string {
  const font = openFont(file);
  const run = font.getVariation(settings).layout(text);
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

export function shareSvg(plate: Plate, footLeft: string, footRight: string): string {
  const room = WIDTH - PAD * 2;
  const asked = plate.lines.length === 1 ? 330 : plate.lines.length === 2 ? 205 : 150;
  let baseline = PAD;
  const name = plate.lines
    .map((line) => {
      const fit = fitLine(lineWidths(line), room, asked);
      baseline += fit.size * 0.8;
      const drawn = outline(
        DISPLAY_FONT_FILE,
        line,
        { wdth: fit.width, wght: fit.weight },
        fit.size,
        PAD,
        baseline,
        NAME_TRACKING
      );
      baseline += fit.size * 0.06;
      return drawn;
    })
    .join('');

  const foot = HEIGHT - PAD + 6;
  const left = outline(TEXT_FONT_FILE, footLeft, { wght: 650 }, 32, PAD, foot);
  const rightFont = openFont(TEXT_FONT_FILE);
  const rightWidth =
    (rightFont.getVariation({ wght: 500 }).layout(footRight).advanceWidth / rightFont.unitsPerEm) * 32;
  const right = outline(TEXT_FONT_FILE, footRight, { wght: 500 }, 32, WIDTH - PAD - rightWidth, foot);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
<rect width="${WIDTH}" height="${HEIGHT}" fill="${plate.colours.a}"/>
<g fill="${plate.colours.b}">${name}${left}${right}</g>
</svg>`;
}

export async function sharePng(plate: Plate, footLeft: string, footRight: string): Promise<Uint8Array<ArrayBuffer>> {
  const png = await sharp(Buffer.from(shareSvg(plate, footLeft, footRight))).png({ compressionLevel: 9 }).toBuffer();
  return new Uint8Array(png);
}
