/**
 * Reads the built site and fails on an old resume, a picture or font a page asks for that
 * the build doesn't hold, or any text in the optional copy-check.local.json. Run after `npm run build`.
 *
 * It first plants one bad string per rule, so a rule that can't fire fails too.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

// Extra rules, one { name, pattern, plant } each, kept out of the repo.
const LOCAL = 'copy-check.local.json';
const local = existsSync(LOCAL) ? JSON.parse(readFileSync(LOCAL, 'utf8')) : [];
const RULES = [
  { name: 'old resume', pattern: /resume[^"'`\s]*\.pdf|download resume/i, plant: '/old-resume.pdf' },
  ...local.map((rule) => ({ ...rule, pattern: new RegExp(rule.pattern, 'i') }))
];

const TEXT = /\.(html|js|mjs|css|json|txt|xml|svg)$/;
// Only the site's own output: bundled packages under node_modules hold none of its copy.
const SKIP = new Set(['node_modules', '.git']);

const ASSET = /(?:["'\s,(]|pawelbuilds\.com)(\/[\w./@%-]+\.(?:avif|webp|jpe?g|png|svg|woff2))(?=["'\s,)])/g;

const violations = (text) => RULES.filter((rule) => rule.pattern.test(text));

function* files(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else yield path;
  }
}

const deaf = RULES.filter((rule) => !violations(rule.plant).includes(rule));
if (deaf.length) {
  console.error(`These rules did not catch their own planted text: ${deaf.map((r) => r.name).join(', ')}`);
  process.exit(1);
}

const roots = ['dist', '.vercel/output'].filter(existsSync);
if (!roots.length) {
  console.error('Nothing to check. Run `npm run build` first.');
  process.exit(1);
}

let checked = 0;
let sawCopy = false;
const problems = [];
const imagePaths = new Set();
const served = new Set();

for (const root of roots) {
  for (const path of files(root)) {
    served.add(path.replaceAll('\\', '/'));
    if (!TEXT.test(path)) continue;
    checked += 1;
    const text = readFileSync(path, 'utf8');
    sawCopy ||= text.includes('then I measure whether they work');
    for (const rule of violations(text)) {
      problems.push(`${relative('.', path)}: ${rule.name} (${text.match(rule.pattern)[0]})`);
    }
    if (!path.endsWith('.html')) continue;
    // Every picture, share image, icon and font a page asks for, srcset entries included.
    for (const [, image] of text.matchAll(ASSET)) imagePaths.add(image);
  }
}

// A check that read the wrong folder would pass on anything.
if (!sawCopy) problems.push('the hero text was not found in the build, so this check read the wrong files');
if (imagePaths.size < 20) problems.push(`only ${imagePaths.size} pictures and fonts were found in the pages`);
for (const image of imagePaths) {
  if (![...served].some((path) => path.endsWith(image))) problems.push(`a page asks for a file the build does not hold: ${image}`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Copy check passed: ${RULES.length} rules (${local.length} local), ${checked} files, ${imagePaths.size} pictures and fonts.`);
