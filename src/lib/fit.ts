/**
 * The arithmetic behind a fitted name. The build measures each line with these stops,
 * and the same rules run in the page (see the inline script in Base.astro).
 */

export const WIDTH_MIN = 50;
export const WIDTH_MAX = 150;
export const WIDTH_STEP = 5;

/** Widths along the axis at which every line is measured: 50, 55 ... 150. */
export const STOPS = Array.from(
  { length: (WIDTH_MAX - WIDTH_MIN) / WIDTH_STEP + 1 },
  (_, i) => WIDTH_MIN + i * WIDTH_STEP
);

/** Narrow letters fill in at heavy weights, so weight follows width. */
export function weightFor(width: number): number {
  const t = (width - 62.5) / 25;
  return Math.round(640 + Math.min(1, Math.max(0, t)) * 160);
}

/** Leaves the line a hair narrower than its room, so rounding never pushes it past the edge. */
export const SAFETY = 0.992;

export interface Fit {
  width: number;
  weight: number;
  /** Font size in px. Smaller than asked for only when the line is too wide at the narrowest width. */
  size: number;
}

/**
 * @param ems  the line's width in ems at each stop
 * @param room the space the line may fill, in px
 * @param size the font size asked for, in px
 */
export function fitLine(ems: number[], room: number, size: number): Fit {
  const target = (room * SAFETY) / size;
  if (ems[0] >= target) {
    return { width: WIDTH_MIN, weight: weightFor(WIDTH_MIN), size: (room * SAFETY) / ems[0] };
  }
  let i = 0;
  while (i < ems.length - 1 && ems[i + 1] <= target) i += 1;
  if (i === ems.length - 1) return { width: WIDTH_MAX, weight: weightFor(WIDTH_MAX), size };
  const t = (target - ems[i]) / (ems[i + 1] - ems[i]);
  const width = Math.floor((STOPS[i] + t * WIDTH_STEP) * 10) / 10;
  return { width, weight: weightFor(width), size };
}
