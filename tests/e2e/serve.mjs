/**
 * Serves the built site the way the host does: clean addresses, 404.html for a miss, and
 * text sent compressed, so byte counts are close to the host's.
 * The assistant's route is not served, so the page falls back to its "couldn't reach" text.
 *
 *   node tests/e2e/serve.mjs [port] [folder]
 */

import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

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
  const type = TYPES[extname(sent)] ?? 'application/octet-stream';
  const headers = { 'content-type': type, 'cache-control': 'no-store' };
  let body = readFileSync(sent);
  const text = /^text\/|javascript|json|xml|svg/.test(type);
  const accepts = String(request.headers['accept-encoding'] ?? '');
  if (text && /\bbr\b/.test(accepts)) {
    body = brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 5 } });
    headers['content-encoding'] = 'br';
  } else if (text && /\bgzip\b/.test(accepts)) {
    // A browser may not offer Brotli over plain http. Gzip is a little larger, so the count errs high.
    body = gzipSync(body);
    headers['content-encoding'] = 'gzip';
  }
  response.writeHead(file ? 200 : 404, headers);
  response.end(body);
}).listen(port, '127.0.0.1', () => console.log(`Serving ${root} at http://127.0.0.1:${port}`));
