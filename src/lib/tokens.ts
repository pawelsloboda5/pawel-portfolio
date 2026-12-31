/**
 * Reads the colour tokens out of the stylesheet, for the few places that can't use a
 * CSS variable: the share images and the tests. Build time only.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

let found: Record<string, string> | undefined;

export function tokens(): Record<string, string> {
  if (!found) {
    const css = readFileSync(resolve(process.cwd(), 'src/styles/global.css'), 'utf8');
    found = Object.fromEntries([...css.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{3,8})\s*;/gi)].map((m) => [m[1], m[2]]));
  }
  return found;
}

export function token(name: string): string {
  const value = tokens()[name];
  if (!value) throw new Error(`No colour token called --${name}`);
  return value;
}
