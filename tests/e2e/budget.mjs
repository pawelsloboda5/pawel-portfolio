/**
 * Acceptance check 9: measures the home page against the spec's budget, as the median of
 * five cold loads in installed Chrome on a phone-sized screen with a slowed network and CPU.
 *
 *   node tests/e2e/budget.mjs <base-url> [report.json] [--runs=5] [--header=name:value]
 *
 * Throttling follows Lighthouse's phone profile: 1.6 Mbit/s down, 750 kbit/s up, 150 ms
 * round trip, CPU slowed four times. Sizes are bytes on the wire, so run it against a host
 * that compresses, not the local file server, for the size rows to mean anything.
 */

import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { brotliCompressSync } from 'node:zlib';

const args = process.argv.slice(2);
const [base, reportPath] = args.filter((arg) => !arg.startsWith('--'));
const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
const runs = Number(option('runs') ?? 5);
const header = option('header');
if (!base) {
  console.error('Give the base URL.');
  process.exit(1);
}

/** The squares in the largest field: the third question's. */
const LARGEST = 430;

const BUDGET = {
  lcp: { limit: 1500, unit: 'ms', name: 'Largest Contentful Paint' },
  inp: { limit: 100, unit: 'ms', name: 'Interaction to Next Paint (guessing, revealing, dragging)' },
  cls: { limit: 0.02, unit: '', name: 'Cumulative Layout Shift' },
  redraw: { limit: 8, unit: 'ms', name: `Field redraw at ${LARGEST} squares, slowest of 60` },
  redrawShort: { limit: 8, unit: 'ms', name: 'The same on five shorter phones (320 × 568 to 412 × 760), the slowest of them' },
  script: { limit: 12 * 1024, unit: 'bytes', name: 'JavaScript, home page, before the assistant loads' },
  font: { limit: 75 * 1024, unit: 'bytes', name: 'Fonts' },
  total: { limit: 250 * 1024, unit: 'bytes', name: 'Home page, first load, before lazy images' }
};

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

const browser = await chromium.launch({ channel: 'chrome' });
const samples = [];
const extraHTTPHeaders = header ? { [header.split(':')[0]]: header.split(':').slice(1).join(':') } : undefined;

/** One redraw per slider step, timed inside the page. Returns the slowest of 60. */
const sixtySteps = (top) => {
  const slider = document.querySelector('#call-guess');
  let slowest = 0;
  for (let step = 0; step < 60; step += 1) {
    slider.value = String(Math.round((top * (step + 1)) / 61));
    const began = performance.now();
    slider.dispatchEvent(new Event('input', { bubbles: true }));
    slowest = Math.max(slowest, performance.now() - began);
  }
  return slowest;
};

/**
 * On a shorter screen the field is lower and its squares sit closer together, which is
 * where a repaint is hardest to keep small. Reduced motion only shortens the way to the
 * third question; the slider steps are the same.
 */
const SHORT = [
  [320, 568, 2],
  [360, 740, 3],
  [375, 667, 2],
  [412, 760, 2.625],
  [390, 664, 3]
];
async function shortScreens() {
  let slowest = 0;
  for (const [width, height, deviceScaleFactor] of SHORT) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor, isMobile: true, hasTouch: true, reducedMotion: 'reduce', extraHTTPHeaders });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await page.goto(`${base}/`, { waitUntil: 'load' });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const act = page.locator('call-it .act');
    for (let press = 0; press < 4; press += 1) {
      await act.tap();
      await page.waitForTimeout(900);
    }
    const max = Number(await page.locator('#call-guess').getAttribute('max'));
    if (max < LARGEST) throw new Error(`At ${width} × ${height} the third question was not reached: the slider runs to ${max}.`);
    slowest = Math.max(slowest, await page.evaluate(sixtySteps, max));
    await context.close();
  }
  return slowest;
}

for (let run = 0; run < runs; run += 1) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    extraHTTPHeaders
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  const kinds = new Map();
  const bytes = { script: 0, font: 0, image: 0, document: 0, other: 0 };
  const files = [];
  cdp.on('Network.responseReceived', (event) => kinds.set(event.requestId, { type: event.type, url: event.response.url, encoding: event.response.headers['content-encoding'] ?? event.response.headers['Content-Encoding'] ?? '' }));
  cdp.on('Network.loadingFinished', (event) => {
    const seen = kinds.get(event.requestId);
    if (!seen) return;
    const kind = { Script: 'script', Font: 'font', Image: 'image', Document: 'document' }[seen.type] ?? 'other';
    bytes[kind] += event.encodedDataLength;
    files.push({ url: seen.url.replace(base, ''), kind, bytes: event.encodedDataLength, encoding: seen.encoding });
  });

  await page.addInitScript(() => {
    window.__vitals = { lcp: 0, lcpElement: '', cls: 0, shifts: [], events: [] };
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        window.__vitals.lcp = entry.startTime;
        window.__vitals.lcpElement = `${entry.element?.tagName.toLowerCase() ?? '?'} “${(entry.element?.textContent ?? '').trim().slice(0, 40)}”`;
      }
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.hadRecentInput) continue;
        window.__vitals.cls += entry.value;
        window.__vitals.shifts.push(`${entry.value.toFixed(4)} at ${Math.round(entry.startTime)} ms`);
      }
    }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (entry.interactionId) window.__vitals.events.push(entry.duration);
    }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
  });

  const response = await page.goto(`${base}/`, { waitUntil: 'networkidle' });
  if (!response || response.status() !== 200) {
    console.error(`The page answered ${response?.status()}. If the host asks for a sign-in, pass --header.`);
    process.exit(1);
  }
  await page.waitForTimeout(800);
  const firstLoad = { ...bytes };
  const firstFiles = [...files];

  // Play the hero through: every question is revealed, and the last one, with the most
  // squares, is dragged first.
  const act = page.locator('call-it .act');
  const range = page.locator('#call-guess');
  let redraw = 0;
  let lcpElement = '';
  for (let question = 0; question < 3; question += 1) {
    const max = Number(await range.getAttribute('max'));
    if (max >= LARGEST) {
      const box = await page.locator('call-it canvas').boundingBox();
      await page.touchscreen.tap(box.x + box.width * 0.8, box.y + box.height * 0.8);
      await range.focus();
      for (let press = 0; press < 12; press += 1) await page.keyboard.press('ArrowLeft');
      // One redraw per slider step, timed inside the page, with the CPU still slowed.
      redraw = await page.evaluate(sixtySteps, max);
    } else {
      await range.focus();
      await page.keyboard.press('ArrowRight');
    }
    await act.tap();
    await page.waitForTimeout(1300);
    await act.tap();
    await page.waitForTimeout(300);
  }
  lcpElement = await page.evaluate(() => window.__vitals.lcpElement);

  const vitals = await page.evaluate(() => window.__vitals);
  // Script written into the page counts too. It travels inside the document, so it is
  // compressed here on its own to give it a size.
  const inline = await page.evaluate(() =>
    [...document.querySelectorAll('script:not([src]):not([type="application/ld+json"])')].map((s) => s.textContent).join('\n')
  );
  const inlineBytes = brotliCompressSync(Buffer.from(inline)).length;
  samples.push({
    lcp: vitals.lcp,
    cls: vitals.cls,
    inp: vitals.events.length ? Math.max(...vitals.events) : 0,
    interactions: vitals.events.length,
    redraw,
    redrawShort: await shortScreens(),
    lcpElement,
    shifts: vitals.shifts,
    script: firstLoad.script + inlineBytes,
    inlineScript: inlineBytes,
    font: firstLoad.font,
    total: Object.values(firstLoad).reduce((sum, value) => sum + value, 0),
    files: firstFiles
  });
  await context.close();
}

await browser.close();

const rows = Object.entries(BUDGET).map(([key, budget]) => {
  const values = samples.map((sample) => sample[key]);
  const value = median(values);
  return { key, ...budget, median: value, values, pass: value <= budget.limit };
});

const show = (value, unit) =>
  unit === 'bytes' ? `${(value / 1024).toFixed(1)} KB` : unit === 'ms' ? `${value < 20 ? value.toFixed(1) : Math.round(value)} ms` : value.toFixed(3);
for (const row of rows) {
  console.log(`${row.pass ? 'pass' : 'FAIL'}  ${row.name}: ${show(row.median, row.unit)} (budget ${show(row.limit, row.unit)}; runs ${row.values.map((v) => show(v, row.unit)).join(', ')})`);
}
const sample = samples[0];
console.log(`\nFirst load, run 1: ${sample.files.length} files`);
for (const file of sample.files) console.log(`  ${String(file.bytes).padStart(7)}  ${file.kind.padEnd(8)} ${file.encoding.padEnd(5)} ${file.url.slice(0, 80)}`);
console.log(`Script written into the page: ${sample.inlineScript} bytes compressed, counted in the JavaScript row.`);
console.log(`The largest paint was ${sample.lcpElement}.`);
console.log(sample.shifts.length ? `Layout shifts: ${sample.shifts.join('; ')}.` : 'No layout shift was recorded.');
if (!sample.interactions) console.log('\nNo interaction was timed over 16 ms, so the interaction row is reported as 0 ms.');

if (reportPath) writeFileSync(reportPath, JSON.stringify({ base, when: new Date().toISOString(), runs, rows, samples }, null, 2));
process.exit(rows.every((row) => row.pass) ? 0 : 1);
