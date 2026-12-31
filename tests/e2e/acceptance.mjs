/**
 * Runs the design spec's acceptance checks 1 to 6 and the link half of check 10 against a
 * running copy of the site, in installed Chrome.
 *
 *   node tests/e2e/acceptance.mjs <base-url> [report.json] [--skip-external]
 *
 * Exits 1 when any check fails. Checks 7 and 8 are unit tests; check 9 is tests/e2e/budget.mjs.
 */

import { chromium } from 'playwright-core';
import { AxeBuilder } from '@axe-core/playwright';
import { writeFileSync } from 'node:fs';

const [base, reportPath] = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const skipExternal = process.argv.includes('--skip-external');
if (!base) {
  console.error('Give the base URL, for example http://127.0.0.1:4392');
  process.exit(1);
}

const SLUGS = ['chainit', 'kinetomo', 'secuspark', 'agentic-swarm', 'back-tester', 'tool-servers', 'fieldliaison', 'cpr-metro'];
const PAGES = ['/', ...SLUGS.map((slug) => `/work/${slug}`), '/resume'];
const SCREENS = [
  [320, 568],
  [360, 740],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080]
];
const TURN_MS = 900;

const results = [];
const record = (check, name, problems, note = '') => {
  results.push({ check, name, pass: problems.length === 0, problems, note });
  const mark = problems.length === 0 ? 'pass' : 'FAIL';
  console.log(`[${check}] ${mark}  ${name}${note ? `  (${note})` : ''}`);
  for (const problem of problems.slice(0, 12)) console.log(`       ${problem}`);
  if (problems.length > 12) console.log(`       … and ${problems.length - 12} more`);
};

const browser = await chromium.launch({ channel: 'chrome' });

async function open(path, { width = 390, height = 844, js = true, reducedMotion = 'no-preference' } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, javaScriptEnabled: js, reducedMotion });
  const page = await context.newPage();
  await page.goto(base + path, { waitUntil: 'load' });
  if (js) await page.evaluate(() => document.fonts.ready);
  return { context, page };
}

/* ---------- 1. widths ---------- */

const layoutProbe = () => {
  const out = { sideways: null, targets: [], names: [], overlaps: [], inlineLinks: 0 };
  const view = document.documentElement.clientWidth;
  if (document.documentElement.scrollWidth > view) {
    out.sideways = `page is ${document.documentElement.scrollWidth} px wide in a ${view} px window`;
  }

  const shown = (el) => {
    if (el.closest('[inert], [hidden], .visually-hidden')) return false;
    // Also false inside a closed <details>, whose content the browser skips.
    if (!el.checkVisibility({ visibilityProperty: true })) return false;
    const box = el.getBoundingClientRect();
    return box.width > 1 && box.height > 1;
  };
  const label = (el) => `${el.tagName.toLowerCase()} “${(el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40)}”`;

  // WCAG 2.5.8 exempts a link inside a sentence, whose size the line of text sets.
  const inSentence = (el) => {
    if (el.tagName !== 'A' || getComputedStyle(el).display !== 'inline') return false;
    const parent = el.parentElement;
    const own = (el.textContent || '').trim().length;
    return (parent.textContent || '').trim().length > own + 8;
  };

  for (const el of document.querySelectorAll('a[href], button, summary, input, select, textarea')) {
    if (!shown(el)) continue;
    if (inSentence(el)) {
      out.inlineLinks += 1;
      continue;
    }
    // A radio or checkbox takes its target from the label around it.
    const target = el.matches('input[type=radio], input[type=checkbox]') ? el.closest('label') || el : el;
    const box = target.getBoundingClientRect();
    if (box.height < 43.5 || box.width < 43.5) {
      out.targets.push(`${label(el)} is ${Math.round(box.width)} × ${Math.round(box.height)} px`);
    }
  }

  for (const name of document.querySelectorAll('[data-fit]')) {
    if (!shown(name)) continue;
    const room = name.clientWidth;
    for (const line of name.querySelectorAll('.line')) {
      const range = document.createRange();
      range.selectNodeContents(line);
      const width = range.getBoundingClientRect().width;
      out.names.push({ text: line.textContent, width: Math.round(width * 10) / 10, room });
    }
  }

  // Blocks inside one plate side, and the two halves of the header, must not sit on top of each other.
  const textBoxes = (root) => {
    const found = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.textContent.trim()) continue;
      const parent = node.parentElement;
      if (!parent || !shown(parent) || parent.closest('svg, script, style, noscript')) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const rect of range.getClientRects()) {
        if (rect.width > 1 && rect.height > 1) found.push({ rect, parent, text: node.textContent.trim().slice(0, 24) });
      }
    }
    return found;
  };
  const regions = [...document.querySelectorAll('.side, .paper-in, .nav, .footer, .next')].filter(shown);
  for (const region of regions) {
    const boxes = textBoxes(region);
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.parent === b.parent || a.parent.contains(b.parent) || b.parent.contains(a.parent)) continue;
        const x = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
        const y = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
        // Tall display type has empty space inside its line box, so small overlaps of boxes are not overlaps of ink.
        if (x > 2 && y > Math.min(a.rect.height, b.rect.height) * 0.45) {
          out.overlaps.push(`“${a.text}” and “${b.text}”`);
        }
      }
    }
  }
  out.overlaps = [...new Set(out.overlaps)].slice(0, 6);
  return out;
};

for (const [width, height] of SCREENS) {
  const problems = [];
  let lines = 0;
  let exempt = 0;
  for (const path of PAGES) {
    const { context, page } = await open(path, { width, height });
    const probe = await page.evaluate(layoutProbe);
    if (probe.sideways) problems.push(`${path}: ${probe.sideways}`);
    for (const target of probe.targets) problems.push(`${path}: target ${target}`);
    for (const overlap of probe.overlaps) problems.push(`${path}: text overlaps, ${overlap}`);
    for (const name of probe.names) {
      lines += 1;
      if (name.width > name.room + 2) problems.push(`${path}: “${name.text}” is ${name.width} px in ${name.room} px`);
    }
    exempt += probe.inlineLinks;
    await context.close();
  }
  record(1, `${width} px: no sideways scroll, overlap, small target or overflowing name`, problems, `${PAGES.length} pages, ${lines} name lines, ${exempt} links inside sentences exempt`);
}

/* ---------- 2. each side fits the screen ---------- */

const sideProbe = (limit) => {
  const problems = [];
  for (const plate of document.querySelectorAll('.plate')) {
    const side = plate.querySelector(plate.classList.contains('turned') ? '.back' : '.front');
    if (!side) continue;
    const which = `${plate.id} ${plate.classList.contains('turned') ? 'back' : 'front'}`;
    const box = side.getBoundingClientRect();
    if (limit && box.height > limit + 0.5) problems.push(`${which} is ${Math.round(box.height)} px tall`);
    if (side.scrollHeight > side.clientHeight + 1) problems.push(`${which} holds ${side.scrollHeight} px in ${side.clientHeight} px`);
    for (const child of side.querySelectorAll('p, h1, h2, h3, a, button, b, span')) {
      const style = getComputedStyle(child);
      if (style.display === 'none' || child.closest('.visually-hidden')) continue;
      const rect = child.getBoundingClientRect();
      if (rect.height === 0) continue;
      if (rect.bottom > box.bottom + 1 || rect.top < box.top - 1) {
        problems.push(`${which}: “${child.textContent.trim().slice(0, 30)}” runs outside its side`);
        break;
      }
    }
  }
  return problems;
};

const turnAll = async (page) => {
  const count = await page.locator('.plate.turns').count();
  for (let i = 0; i < count; i += 1) {
    const bar = page.locator('.plate.turns').nth(i).locator('.front [data-turn]');
    await bar.scrollIntoViewIfNeeded();
    await bar.click();
    await page.waitForTimeout(TURN_MS);
  }
  return count;
};

for (const [width, height, limit, name] of [
  [390, 844, 844, 'each side of each home plate fits 390 × 844'],
  [390, 700, 0, 'nothing is cut off at 390 × 700']
]) {
  const { context, page } = await open('/', { width, height });
  // The contact plate carries the footer and is allowed to be taller than the screen.
  const fronts = (await page.evaluate(sideProbe, limit)).filter((p) => !(limit && p.startsWith('contact ')));
  const turned = await turnAll(page);
  const backs = await page.evaluate(sideProbe, limit);
  record(2, name, [...fronts, ...backs], `${await page.locator('.plate').count()} plates, ${turned} backs`);
  await context.close();
}

/* ---------- 3. keyboard ---------- */

{
  const { context, page } = await open('/', { width: 1024, height: 768 });
  const problems = [];
  const count = await page.locator('.plate.turns').count();
  for (let i = 0; i < count; i += 1) {
    const plate = page.locator('.plate.turns').nth(i);
    const id = await plate.getAttribute('id');
    await plate.locator('.front [data-turn]').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(TURN_MS);
    const after = await plate.evaluate((el) => ({
      onHeading: document.activeElement === el.querySelector('.back .back-title'),
      frontInert: el.querySelector('.front').inert,
      backInert: el.querySelector('.back').inert
    }));
    if (!after.onHeading) problems.push(`${id}: focus did not land on the back's heading`);
    if (!after.frontInert || after.backInert) problems.push(`${id}: the front is still reachable after turning`);

    // Tab forward from the heading: every stop must be on the back until the back's bar.
    let reachedBar = false;
    for (let step = 0; step < 8 && !reachedBar; step += 1) {
      await page.keyboard.press('Tab');
      const where = await plate.evaluate((el) => {
        const active = document.activeElement;
        if (el.querySelector('.front').contains(active)) return 'front';
        if (active?.matches('.back [data-turn]')) return 'bar';
        return el.querySelector('.back').contains(active) ? 'back' : 'outside';
      });
      if (where === 'front') problems.push(`${id}: Tab reached the hidden front`);
      if (where === 'outside') problems.push(`${id}: Tab left the plate before the back's bar`);
      reachedBar = where === 'bar';
      if (where !== 'back' && where !== 'bar') break;
    }
    if (!reachedBar) problems.push(`${id}: Tab did not reach “Back to the front”`);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(TURN_MS);
    const home = await plate.evaluate((el) => ({
      onBar: document.activeElement === el.querySelector('.front [data-turn]'),
      backInert: el.querySelector('.back').inert
    }));
    if (!home.onBar) problems.push(`${id}: focus did not return to the front's bar`);
    if (!home.backInert) problems.push(`${id}: the back is still reachable after turning back`);
  }

  // Walk the whole page by Tab and make sure no stop is on a hidden side.
  // A fresh load, so Tab starts from the top and not from the last plate turned.
  await page.reload({ waitUntil: 'load' });
  let stops = 0;
  const seen = new Set();
  for (let step = 0; step < 400; step += 1) {
    await page.keyboard.press('Tab');
    const stop = await page.evaluate(() => {
      const active = document.activeElement;
      if (!active || active === document.body) return null;
      const side = active.closest('.side');
      const hiddenSide = side ? side.inert || getComputedStyle(side).visibility === 'hidden' : false;
      return { key: `${active.tagName}:${(active.textContent || '').trim().slice(0, 30)}:${active.getAttribute('href') ?? ''}`, hiddenSide };
    });
    if (!stop) break;
    if (seen.has(stop.key) && stops > 20 && stop.key.startsWith('A:Skip')) break;
    seen.add(stop.key);
    stops += 1;
    if (stop.hiddenSide) problems.push(`Tab stopped on a hidden side at ${stop.key}`);
  }
  record(3, 'every plate turns by keyboard, focus moves and returns, hidden sides are skipped', problems, `${count} plates turned, ${stops} Tab stops walked`);
  await context.close();
}

// On a window shorter than the plate, the back still has to be read from its top.
for (const [width, height] of [[320, 568], [844, 390]]) {
  const { context, page } = await open('/', { width, height });
  const problems = [];
  const count = await page.locator('.plate.turns').count();
  for (let i = 0; i < count; i += 1) {
    const plate = page.locator('.plate.turns').nth(i);
    const id = await plate.getAttribute('id');
    const bar = plate.locator('.front [data-turn]');
    await bar.scrollIntoViewIfNeeded();
    await bar.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(TURN_MS + 500);
    const after = await plate.evaluate((el) => {
      const heading = el.querySelector('.back .back-title');
      const box = heading.getBoundingClientRect();
      return { top: Math.round(box.top), bottom: Math.round(box.bottom), focused: document.activeElement === heading, screen: window.innerHeight };
    });
    if (!after.focused) problems.push(`${id}: focus did not land on the back's heading`);
    if (after.top < -1 || after.bottom > after.screen + 1) problems.push(`${id}: the back's heading is at ${after.top} px, off a ${after.screen} px screen`);
    await plate.locator('.back [data-turn]').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(TURN_MS + 500);
    const home = await plate.evaluate((el) => {
      const box = el.querySelector('.front [data-turn]').getBoundingClientRect();
      return { top: Math.round(box.top), bottom: Math.round(box.bottom), screen: window.innerHeight };
    });
    if (home.bottom < 1 || home.top > home.screen - 1) problems.push(`${id}: after turning back, the bar is at ${home.top} px, off the screen`);
  }
  record(3, `at ${width} × ${height} the back is read from its top`, problems, `${count} plates turned`);
  await context.close();
}

/* ---------- printed ---------- */

{
  const problems = [];
  for (const path of ['/', '/work/kinetomo']) {
    const { context, page } = await open(path, { width: 816, height: 1056 });
    await page.emulateMedia({ media: 'print' });
    const found = await page.evaluate(() => {
      const out = [];
      for (const back of document.querySelectorAll('.plate .back')) {
        const style = getComputedStyle(back);
        if (style.visibility !== 'visible' || back.getBoundingClientRect().height < 20) out.push(`the back of ${back.closest('.plate').id} does not print`);
      }
      const bars = [...document.querySelectorAll('.plate .foot')].filter((bar) => getComputedStyle(bar).display !== 'none').length;
      if (bars) out.push(`${bars} bars print`);
      for (const panel of document.querySelectorAll('details')) {
        // A panel the page has taken away altogether is not one that failed to open.
        if (!panel.checkVisibility()) continue;
        const body = [...panel.children].find((child) => child.tagName !== 'SUMMARY');
        if (body && body.getBoundingClientRect().height < 4) out.push(`a closed panel prints closed: “${panel.querySelector('summary').textContent.trim().slice(0, 30)}”`);
      }
      return [...new Set(out)];
    });
    for (const problem of found) problems.push(`${path}: ${problem}`);
    await context.close();
  }
  record(4, 'printed, both sides of every plate show, with no bars, and panels are open', problems, 'print styles on / and /work/kinetomo');
}

/* ---------- the duel demo ---------- */

{
  // Whatever the gap between the two presses, the round has to end and say how.
  const { context, page } = await open('/work/secuspark', { width: 390, height: 844 });
  const problems = [];
  let rounds = 0;
  for (const mode of ['open', 'locked']) {
    await page.locator(`duel-demo input[value="${mode}"]`).check();
    for (const gap of ['both', 0, 300, 700, 1200]) {
      if (gap === 'both') {
        await page.locator('duel-demo [data-player="both"]').click();
      } else {
        await page.locator('duel-demo [data-player="A"]').click();
        if (gap) await page.waitForTimeout(gap);
        await page.locator('duel-demo [data-player="B"]').click();
      }
      await page.waitForTimeout(2400);
      const state = await page.evaluate(() => {
        const demo = document.querySelector('duel-demo');
        return {
          end: demo.querySelector('.log .end')?.textContent ?? '',
          count: demo.querySelector('[data-count]').textContent,
          round: demo.querySelector('[data-round]').textContent,
          again: !demo.querySelector('[data-reset]').hidden,
          dimmed: [...demo.querySelectorAll('[data-player]')].every((key) => key.getAttribute('aria-disabled') === 'true')
        };
      });
      rounds += 1;
      const what = `${mode === 'locked' ? 'with' : 'without'} the lock, ${gap === 'both' ? 'both at once' : `${gap} ms apart`}`;
      if (!state.end || !state.again) problems.push(`${what}: the round never ended (${state.count} of 2)`);
      if (!state.dimmed) problems.push(`${what}: a spent button still looks live`);
      if (mode === 'locked' && (state.count !== '2' || state.round !== '4')) problems.push(`${what}: ended at ${state.count} of 2, round ${state.round}`);
      // Without the lock, answers under 900 ms apart both read old state; later ones don't.
      const lost = mode === 'open' && (gap === 'both' || gap < 900);
      if (mode === 'open' && (state.count === '1') !== lost) problems.push(`${what}: ended at ${state.count} of 2`);
      await page.locator('duel-demo [data-reset]').click();
    }
  }
  record(3, 'the duel demo ends whatever the gap between the two answers', problems, `${rounds} rounds`);
  await context.close();
}

/* ---------- 4. script off ---------- */

{
  const problems = [];
  let strings = 0;
  for (const path of PAGES) {
    // What the page says, hidden sides included, taken from the scripted page.
    const scripted = await open(path);
    const expected = await scripted.page.evaluate(() => {
      const out = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const text = node.textContent.replace(/\s+/g, ' ').trim();
        if (text.length < 2) continue;
        // Controls that only work with script are not text a reader loses.
        if (node.parentElement.closest('script, style, noscript, svg, .needs-js, .visually-hidden, [aria-hidden="true"], ask-assistant .log')) continue;
        // Text the stylesheet removes at this width is not lost to script being off.
        let removed = false;
        for (let el = node.parentElement; el && !removed; el = el.parentElement) removed = getComputedStyle(el).display === 'none';
        if (removed) continue;
        out.push(text);
      }
      return out;
    });
    await scripted.context.close();

    const plain = await open(path, { js: false });
    const visible = await plain.page.evaluate(() => {
      for (const details of document.querySelectorAll('details')) details.open = true;
      return document.body.innerText.replace(/\s+/g, ' ');
    });
    const sides = await plain.page.evaluate(() =>
      [...document.querySelectorAll('.side')].filter((side) => {
        const style = getComputedStyle(side);
        return style.visibility === 'hidden' || style.display === 'none' || side.getBoundingClientRect().height < 20;
      }).length
    );
    const clipped = await plain.page.evaluate(() => {
      const found = [];
      for (const name of document.querySelectorAll('[data-fit]')) {
        for (const line of name.querySelectorAll('.line')) {
          const range = document.createRange();
          range.selectNodeContents(line);
          if (range.getBoundingClientRect().width > name.clientWidth + 2) found.push(line.textContent);
        }
      }
      if (document.documentElement.scrollWidth > document.documentElement.clientWidth) found.push('the page scrolls sideways');
      return found;
    });
    await plain.context.close();

    strings += expected.length;
    for (const text of expected) if (!visible.includes(text)) problems.push(`${path}: not readable without script: “${text.slice(0, 60)}”`);
    if (sides) problems.push(`${path}: ${sides} plate sides are hidden without script`);
    for (const text of clipped) problems.push(`${path}: without script, “${text}” overflows`);
  }
  record(4, 'with script off, all text is readable, every back included', problems, `${strings} strings on ${PAGES.length} pages`);
}

/* ---------- 5. reduced motion ---------- */

{
  const problems = [];
  let elements = 0;
  for (const path of PAGES) {
    const { context, page } = await open(path, { reducedMotion: 'reduce' });
    const still = async (when) => {
      const found = await page.evaluate(() => {
        const moving = [];
        for (const el of document.querySelectorAll('*')) {
          const style = getComputedStyle(el);
          const transitions = style.transitionDuration.split(',').some((d) => parseFloat(d) > 0);
          const animations = style.animationName !== 'none' && style.animationDuration.split(',').some((d) => parseFloat(d) > 0);
          if (transitions || animations) moving.push(`${el.tagName.toLowerCase()}.${el.className}`);
        }
        return {
          moving: [...new Set(moving)].slice(0, 5),
          running: document.getAnimations().length,
          smooth: getComputedStyle(document.documentElement).scrollBehavior,
          count: document.querySelectorAll('*').length
        };
      });
      elements = Math.max(elements, found.count);
      for (const el of found.moving) problems.push(`${path} ${when}: ${el} has a transition or animation`);
      if (found.running) problems.push(`${path} ${when}: ${found.running} animations running`);
      if (found.smooth !== 'auto') problems.push(`${path} ${when}: scrolling is ${found.smooth}`);
    };
    await still('at rest');
    const bar = page.locator('.plate.turns .front [data-turn]').first();
    if (await bar.count()) {
      await bar.click();
      await still('just after a turn');
      const turned = await page.locator('.plate.turned').count();
      if (!turned) problems.push(`${path}: the plate did not turn with reduced motion`);
    }
    await context.close();
  }
  record(5, 'with reduced motion, no animation or transition runs', problems, `${PAGES.length} pages, at rest and just after a turn`);
}

/* ---------- 6. axe ---------- */

{
  const problems = [];
  let passes = 0;
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    for (const path of [...PAGES, '/404.html']) {
      const { context, page } = await open(path, { width, height });
      for (const state of ['fronts', 'backs']) {
        if (state === 'backs') {
          if (!(await page.locator('.plate.turns').count())) break;
          await turnAll(page);
        }
        const found = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
        passes += found.passes.length;
        for (const violation of found.violations) {
          const line = `${path} at ${width} px (${state}): ${violation.impact} ${violation.id}, ${violation.nodes.length} nodes, e.g. ${violation.nodes[0].target.join(' ')}`;
          if (violation.impact === 'serious' || violation.impact === 'critical') problems.push(line);
          else console.log(`       note: ${line}`);
        }
      }
      await context.close();
    }
  }
  record(6, 'axe finds nothing serious or critical', problems, `${passes} rule passes over ${PAGES.length + 1} pages at two widths, fronts and backs`);
}

/* ---------- 10. links ---------- */

{
  const problems = [];
  const links = new Map();
  const titles = new Map();
  const ids = new Map();
  for (const path of [...PAGES, '/404.html']) {
    const { context, page } = await open(path);
    titles.set(path, await page.title());
    ids.set(path, await page.evaluate(() => [...document.querySelectorAll('[id]')].map((el) => el.id)));
    for (const href of await page.evaluate(() => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')))) {
      if (!links.has(href)) links.set(href, path);
    }
    await context.close();
  }

  let internal = 0;
  let external = 0;
  for (const [href, from] of links) {
    if (href.startsWith('mailto:')) {
      if (!/^mailto:[\w.+-]+@[\w-]+\.[\w.]+$/.test(href)) problems.push(`${from}: odd mail link ${href}`);
      continue;
    }
    if (href.startsWith('#') || href.startsWith('/')) {
      internal += 1;
      const [rawPath, hash] = href.split('#');
      const path = rawPath || from;
      const response = await fetch(base + path, { redirect: 'follow' });
      const body = await response.text();
      const title = /<title>([^<]*)<\/title>/.exec(body)?.[1] ?? '';
      if (response.status !== 200) problems.push(`${from}: ${href} returned ${response.status}`);
      else if (/not found/i.test(title)) problems.push(`${from}: ${href} opened the not-found page`);
      else if (path.startsWith('/work/') && !new RegExp(`id="${path.split('/')[2]}"`).test(body)) problems.push(`${from}: ${href} opened a page without its own plate`);
      else if (path === '/resume' && !/Resume \|/.test(title)) problems.push(`${from}: ${href} opened “${title}”`);
      if (hash && !new RegExp(`id="${hash}"`).test(body)) problems.push(`${from}: ${href} points at a missing id`);
      continue;
    }
    if (skipExternal) continue;
    external += 1;
    try {
      const response = await fetch(href, {
        redirect: 'follow',
        headers: { 'user-agent': 'Mozilla/5.0 (link check)', accept: 'text/html,*/*' },
        signal: AbortSignal.timeout(20000)
      });
      const want = new URL(href).hostname.replace(/^www\./, '');
      const got = new URL(response.url).hostname.replace(/^www\./, '');
      // LinkedIn and X answer scripts with 999, 400 or 403 whatever the address, so they are checked by hand.
      const walled = /linkedin\.com|x\.com/.test(want);
      if (walled) console.log(`       note: ${href} answered ${response.status}; this site blocks scripts, check by hand`);
      else if (response.status >= 400) problems.push(`${from}: ${href} returned ${response.status}`);
      else if (!got.endsWith(want.split('.').slice(-2).join('.'))) problems.push(`${from}: ${href} ended at ${response.url}`);
    } catch (error) {
      problems.push(`${from}: ${href} failed, ${error.message}`);
    }
  }

  const missing = await fetch(`${base}/no-such-page-here`);
  const missingBody = await missing.text();
  if (missing.status !== 404) console.log(`       note: a missing page returned ${missing.status} on this server`);
  else if (!/There’s no page here/.test(missingBody)) problems.push('a missing page did not show the not-found text');

  record(10, 'every link opens the right page', problems, `${internal} internal, ${external} external${skipExternal ? ' (external skipped)' : ''}, ${links.size} distinct`);
}

await browser.close();

const failed = results.filter((result) => !result.pass);
if (reportPath) writeFileSync(reportPath, JSON.stringify({ base, when: new Date().toISOString(), results }, null, 2));
console.log(`\n${results.length - failed.length} of ${results.length} groups passed.`);
process.exit(failed.length ? 1 : 0);
