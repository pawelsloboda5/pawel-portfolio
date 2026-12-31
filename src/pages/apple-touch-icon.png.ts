import type { APIRoute } from 'astro';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

/** The favicon at the size phones ask for. */
export const GET: APIRoute = async () => {
  const svg = await readFile('public/favicon.svg');
  const png = await sharp(svg, { density: 600 }).resize(180, 180).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'content-type': 'image/png' } });
};
