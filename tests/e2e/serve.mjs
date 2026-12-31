/**
 * Serves the built site the way the host does: clean addresses, and 404.html for a miss.
 * The assistant's route is not served, so the page falls back to its "couldn't reach" text.
 *
 *   node tests/e2e/serve.mjs [port] [folder]
 */

import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const port = Number(process.argv[2] ?? 4392);
const root = resolve(process.argv[3] ?? '.vercel/output/static');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2'
};

const find = (path) => {
  const clean = normalize(decodeURIComponent(path)).replace(/^([/\\])+/, '');
  const file = join(root, clean);
  if (!file.startsWith(root)) return null;
  for (const candidate of [file, `${file}.html`, join(file, 'index.html')]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
};

createServer((request, response) => {
  const path = new URL(request.url ?? '/', 'http://localhost').pathname;
  const file = find(path);
  const sent = file ?? join(root, '404.html');
  response.writeHead(file ? 200 : 404, {
    'content-type': TYPES[extname(sent)] ?? 'application/octet-stream',
    'cache-control': 'no-store'
  });
  response.end(readFileSync(sent));
}).listen(port, '127.0.0.1', () => console.log(`Serving ${root} at http://127.0.0.1:${port}`));
