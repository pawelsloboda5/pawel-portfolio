/**
 * Takes screenshots of pages for a person to look at. Not a test: it asserts nothing.
 *   node tests/shots/shoot.mjs <base-url> <out-dir> <spec> [<spec> ...]
 * A spec is path@WIDTHxHEIGHT[:full][:turn=N][:at=selector][:nojs][:dpr=1][:wait=ms][:name=label]
 * Chrome can't draw a picture taller than 16,384 px, so use dpr=1 for a long page.
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const [base, out, ...specs] = process.argv.slice(2);
mkdirSync(out, { recursive: true });

// The bundled browser is missing on this machine, so use installed Chrome.
const browser = await chromium.launch({ channel: 'chrome' });

for (const spec of specs) {
  const [target, ...flags] = spec.split(':');
  const [path, size] = target.split('@');
  const [width, height] = size.split('x').map(Number);
  const flag = (name) => flags.find((f) => f === name || f.startsWith(`${name}=`))?.split('=')[1] ?? flags.includes(name);

  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: Number(flag('dpr')) || 2,
    javaScriptEnabled: !flag('nojs')
  });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const turn = flag('turn');
  if (turn !== false && turn !== undefined) {
    const bar = page.locator('.plate.turns').nth(Number(turn)).locator('.front [data-turn]');
    await bar.scrollIntoViewIfNeeded();
    await bar.click();
    await page.waitForTimeout(900);
  }
  const at = flag('at');
  if (typeof at === 'string') {
    await page.locator(at).first().scrollIntoViewIfNeeded();
    await page.evaluate((sel) => document.querySelector(sel)?.scrollIntoView({ block: 'start' }), at);
    await page.waitForTimeout(250);
  }

  const wait = Number(flag('wait'));
  if (wait) await page.waitForTimeout(wait);

  if (flag('full')) {
    // Walk down the page so pictures that load on approach are there for the picture.
    await page.evaluate(async () => {
      for (let y = 0; y < document.documentElement.scrollHeight; y += 600) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      scrollTo(0, 0);
      // A picture that never loads must not hold the run up.
      const wait = new Promise((r) => setTimeout(r, 4000));
      await Promise.race([wait, Promise.all([...document.images].map((img) => img.decode().catch(() => {})))]);
    });
  }

  const label = flag('name') || `${path.replace(/\W+/g, '_') || 'home'}`;
  const file = join(out, `${label}-${width}x${height}${flag('full') ? '-full' : ''}.png`);
  await page.screenshot({ path: file, fullPage: Boolean(flag('full')) });
  console.log(file, errors.length ? `ERRORS: ${errors.join(' | ')}` : 'ok');
  await context.close();
}

await browser.close();
