/**
 * Runs the design spec's acceptance checks 1 to 6 and the link half of check 10 against a
 * running copy of the site, in installed Chrome. The hero is a game, so it is checked in
 * every state: asking, falling and shown, for each of its questions.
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
/** Questions in the hero. */
const CALLS = 3;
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
/** The reveal takes 900 ms. This is long enough for it to have ended. */
const REVEAL_MS = 1300;
/** How long the hero's button stays off after a press that drops no squares. */
const HOLD_MS = 600;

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
  const out = { sideways: null, targets: [], overlaps: [], inlineLinks: 0 };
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

  // Blocks of text inside one section, and the two halves of the header, must not sit on top of each other.
  const textBoxes = (root) => {
    const found = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.textContent.trim()) continue;
      const parent = node.parentElement;
      if (!parent || !shown(parent) || parent.closest('svg, script, style, noscript')) continue;
      // A text box is as tall as the font's own ascent and descent, which for a slab serif
      // is taller than the line. Cut it to the block it sits in, which is what is drawn.
      let block = parent;
      while (block.parentElement && getComputedStyle(block).display.startsWith('inline')) block = block.parentElement;
      const limit = block.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(node);
      for (const box of range.getClientRects()) {
        const rect = {
          left: box.left,
          right: box.right,
          top: Math.max(box.top, limit.top),
          bottom: Math.min(box.bottom, limit.bottom),
          width: box.width
        };
        rect.height = rect.bottom - rect.top;
        if (rect.width > 1 && rect.height > 1) found.push({ rect, parent, text: node.textContent.trim().slice(0, 24) });
      }
    }
    return found;
  };
  const regions = [...document.querySelectorAll('.hero-in, .top-in, .band-in, .site-header .in, .footer, main.resume')].filter(shown);
  for (const region of regions) {
    const boxes = textBoxes(region);
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const a = boxes[i];
        const b = boxes[j];
        if (a.parent === b.parent || a.parent.contains(b.parent) || b.parent.contains(a.parent)) continue;
        const x = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
        const y = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
        // Line boxes are taller than their ink, so a small overlap of boxes is not an overlap of text.
        if (x > 2 && y > Math.min(a.rect.height, b.rect.height) * 0.45) {
          out.overlaps.push(`“${a.text}” and “${b.text}”`);
        }
      }
    }
  }
  out.overlaps = [...new Set(out.overlaps)].slice(0, 6);
  return out;
};

/** Sets the hero's slider by keyboard, so the page hears a real input event. */
async function guess(page, key) {
  await page.locator('#call-guess').focus();
  await page.keyboard.press(key);
}

const heroState = () => {
  const host = document.querySelector('call-it');
  const act = host.querySelector('.act');
  const range = host.querySelector('#call-guess');
  return {
    question: host.querySelector('.question').textContent.trim(),
    number: host.querySelector('.readout .number').textContent.trim(),
    chip: host.querySelector('[data-chip]').textContent.trim(),
    button: act.textContent.trim(),
    busy: act.getAttribute('aria-disabled') === 'true',
    head: host.querySelector('.verdict[aria-live] b').textContent.trim(),
    body: host.querySelector('.verdict[aria-live] span').textContent.trim(),
    sliderShown: !range.hidden,
    value: Number(range.value),
    max: Number(range.max),
    valueText: range.getAttribute('aria-valuetext'),
    top: host.getBoundingClientRect().top + window.scrollY,
    bottom: act.getBoundingClientRect().bottom + window.scrollY,
    focus: document.activeElement === range ? 'slider' : document.activeElement === act ? 'button' : 'elsewhere'
  };
};

for (const [width, height] of SCREENS) {
  const problems = [];
  let exempt = 0;
  let states = 0;
  for (const path of PAGES) {
    const { context, page } = await open(path, { width, height });
    const look = async (when) => {
      const probe = await page.evaluate(layoutProbe);
      states += 1;
      if (probe.sideways) problems.push(`${path}${when}: ${probe.sideways}`);
      for (const target of probe.targets) problems.push(`${path}${when}: target ${target}`);
      for (const overlap of probe.overlaps) problems.push(`${path}${when}: text overlaps, ${overlap}`);
      return probe.inlineLinks;
    };
    exempt += await look('');
    if (path === '/') {
      // The hero changes shape with each answer, so look again after every one.
      for (let i = 0; i < CALLS; i += 1) {
        await page.locator('call-it .act').click();
        await page.waitForTimeout(REVEAL_MS);
        await look(`, answer ${i + 1}`);
        await page.locator('call-it .act').click();
        if (i < CALLS - 1) await look(`, question ${i + 2}`);
      }
    }
    await context.close();
  }
  record(1, `${width} px: no sideways scroll, overlapping text or small target`, problems, `${PAGES.length} pages, ${states} states, ${exempt} links inside sentences exempt`);
}

/* ---------- 2. the hero fits the screen ---------- */

{
  const { context, page } = await open('/', { width: 390, height: 844 });
  const problems = [];
  const fits = (state, when) => {
    if (state.top < 0 || state.bottom > 844.5) problems.push(`${when}: the hero ends at ${Math.round(state.bottom)} px on an 844 px screen`);
  };
  const seen = [];
  for (let i = 0; i < CALLS; i += 1) {
    const asking = await page.evaluate(heroState);
    seen.push(asking.question);
    fits(asking, `question ${i + 1}`);
    if (asking.chip !== 'your guess' || asking.button !== 'Show the result' || !asking.sliderShown) problems.push(`question ${i + 1}: not in the asking state`);
    if (asking.head || asking.body) problems.push(`question ${i + 1}: the answer is on the page before the guess`);

    // Guess the highest value, so squares have to fall, then press twice at once.
    await guess(page, 'End');
    const high = await page.evaluate(heroState);
    if (high.value !== high.max) problems.push(`question ${i + 1}: End did not move the slider to ${high.max}`);
    await page.locator('call-it .act').click();
    await page.locator('call-it .act').click({ force: true });
    const falling = await page.evaluate(heroState);
    if (!falling.busy) problems.push(`question ${i + 1}: the button is not marked busy during the reveal`);
    if (falling.chip === 'measured') problems.push(`question ${i + 1}: the result showed before the squares fell`);
    await page.waitForTimeout(REVEAL_MS);

    const shown = await page.evaluate(heroState);
    fits(shown, `answer ${i + 1}`);
    if (shown.question !== asking.question) problems.push(`answer ${i + 1}: a second press skipped the answer`);
    if (shown.chip !== 'measured') problems.push(`answer ${i + 1}: the label reads “${shown.chip}”`);
    if (shown.sliderShown) problems.push(`answer ${i + 1}: the slider is still shown`);
    if (!shown.head || !shown.body.startsWith('You said ')) problems.push(`answer ${i + 1}: the answer reads “${shown.head} ${shown.body.slice(0, 30)}”`);
    const last = i === CALLS - 1;
    if (shown.button !== (last ? 'Start again' : 'Call another one')) problems.push(`answer ${i + 1}: the button reads “${shown.button}”`);
    await page.locator('call-it .act').click();
  }
  if (new Set(seen).size !== CALLS) problems.push(`the hero asked ${new Set(seen).size} different questions, not ${CALLS}`);
  const again = await page.evaluate(heroState);
  if (again.question !== seen[0]) problems.push('“Start again” did not return to the first question');

  // An exact guess is told so. The first answer is read from the list the page carries.
  const real = await page.evaluate(() => Number(document.querySelector('call-it [data-call]').dataset.real));
  await page.locator('#call-guess').evaluate((el, value) => {
    el.value = String(value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, real);
  await page.locator('call-it .act').click();
  const exact = await page.evaluate(heroState);
  if (!exact.head.startsWith('You called it. ')) problems.push(`an exact guess reads “${exact.head}”`);
  if (exact.body.startsWith('You said')) problems.push('an exact guess still says “You said”');

  // Pressing the field sets the guess.
  await page.waitForTimeout(HOLD_MS + 150);
  await page.locator('call-it .act').click();
  const box = await page.locator('call-it canvas').boundingBox();
  await page.mouse.click(box.x + 6, box.y + 6);
  const low = await page.evaluate(heroState);
  await page.mouse.click(box.x + box.width - 6, box.y + 6);
  const higher = await page.evaluate(heroState);
  if (!(low.value >= 1 && higher.value > low.value)) problems.push(`pressing the field gave ${low.value} then ${higher.value}`);

  record(2, 'at 390 × 844 the hero fits before and after each reveal, and a second press cannot skip an answer', problems, `${CALLS} questions`);
  await context.close();
}

{
  const { context, page } = await open('/', { width: 390, height: 700 });
  const problems = [];
  for (let i = 0; i < CALLS; i += 1) {
    const asking = await page.evaluate(heroState);
    // One short scroll: the button ends within a screen and a half of the top.
    if (asking.bottom > 700 * 1.5) problems.push(`question ${i + 1}: the button ends at ${Math.round(asking.bottom)} px`);
    await page.locator('call-it .act').click();
    await page.waitForTimeout(REVEAL_MS);
    const shown = await page.evaluate(heroState);
    if (shown.bottom > 700 * 1.5) problems.push(`answer ${i + 1}: the button ends at ${Math.round(shown.bottom)} px`);
    await page.locator('call-it .act').click();
  }
  record(2, 'at 390 × 700 the slider and the button are within one short scroll', problems, `${CALLS} questions`);
  await context.close();
}

/* ---------- 3. keyboard ---------- */

{
  const { context, page } = await open('/', { width: 1024, height: 768 });
  const problems = [];

  // Reach the slider by Tab alone.
  let reached = false;
  for (let step = 0; step < 12 && !reached; step += 1) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => document.activeElement?.id === 'call-guess');
  }
  if (!reached) problems.push('Tab did not reach the slider');

  for (let i = 0; i < CALLS; i += 1) {
    const named = await page.evaluate(() => {
      const range = document.querySelector('#call-guess');
      const label = document.getElementById(range.getAttribute('aria-labelledby'));
      const live = document.querySelector('call-it .verdict[aria-live]');
      return {
        label: label?.textContent.trim() ?? '',
        question: document.querySelector('call-it .question').textContent.trim(),
        live: live.getAttribute('aria-live'),
        liveShown: live.checkVisibility(),
        canvasHidden: document.querySelector('call-it canvas').getAttribute('aria-hidden') === 'true'
      };
    });
    if (!named.label || named.label !== named.question) problems.push(`question ${i + 1}: the slider is not named by the question`);
    if (named.live !== 'polite' || !named.liveShown) problems.push(`question ${i + 1}: the answer has no live region waiting for it`);
    if (!named.canvasHidden) problems.push('the field is not hidden from assistive technology');

    const start = await page.evaluate(heroState);
    if (start.focus !== 'slider') problems.push(`question ${i + 1}: focus is on ${start.focus}, not the slider`);
    await page.keyboard.press('ArrowRight');
    const stepped = await page.evaluate(heroState);
    if (stepped.value !== start.value + 1) problems.push(`question ${i + 1}: the right arrow moved ${start.value} to ${stepped.value}`);
    if (!stepped.valueText || !stepped.valueText.startsWith(stepped.number.replace('%', ''))) problems.push(`question ${i + 1}: the slider says “${stepped.valueText}” for ${stepped.number}`);
    await page.keyboard.press('Home');
    const low = await page.evaluate(heroState);
    if (low.value !== 0) problems.push(`question ${i + 1}: Home left the slider at ${low.value}`);
    await page.keyboard.press('End');
    const high = await page.evaluate(heroState);
    if (high.value !== high.max) problems.push(`question ${i + 1}: End left the slider at ${high.value}`);
    if (high.max > 10) {
      await page.keyboard.press('PageDown');
      const paged = await page.evaluate(heroState);
      if (!(paged.value < high.value)) problems.push(`question ${i + 1}: Page Down did not lower the guess`);
    }

    await page.keyboard.press('Tab');
    const onButton = await page.evaluate(heroState);
    if (onButton.focus !== 'button') problems.push(`question ${i + 1}: Tab from the slider went ${onButton.focus}`);
    await page.keyboard.press('Enter');
    await page.waitForTimeout(REVEAL_MS);
    const shown = await page.evaluate(heroState);
    if (shown.chip !== 'measured' || !shown.head) problems.push(`question ${i + 1}: Enter did not show the result`);
    if (shown.focus !== 'button') problems.push(`answer ${i + 1}: focus moved off the button`);
    await page.keyboard.press('Enter');
    const next = await page.evaluate(heroState);
    if (next.focus !== 'slider') problems.push(`after answer ${i + 1}: focus did not move to the slider`);
    if (next.question === shown.question) problems.push(`after answer ${i + 1}: the question did not change`);
  }

  // Walk every page by Tab: each stop must be something a visitor can see, with a visible outline.
  let stops = 0;
  for (const path of PAGES) {
    await page.goto(base + path, { waitUntil: 'load' });
    const seen = new Set();
    for (let step = 0; step < 400; step += 1) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(() => {
        const active = document.activeElement;
        if (!active || active === document.body) return null;
        const box = active.getBoundingClientRect();
        const style = getComputedStyle(active);
        return {
          key: `${active.tagName}:${(active.textContent || '').trim().slice(0, 30)}:${active.getAttribute('href') ?? active.id}`,
          shown: active.checkVisibility({ visibilityProperty: true }) && box.width > 1 && box.height > 1,
          outlined: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2
        };
      });
      if (!stop) break;
      if (seen.has(stop.key)) break;
      seen.add(stop.key);
      stops += 1;
      if (!stop.shown) problems.push(`${path}: Tab stopped on something hidden, ${stop.key}`);
      if (!stop.outlined) problems.push(`${path}: no visible outline on ${stop.key}`);
    }
  }
  record(3, 'the hero works by keyboard alone, and every Tab stop is visible with an outline', problems, `${CALLS} questions, ${stops} Tab stops on ${PAGES.length} pages`);
  await context.close();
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

/* ---------- printed ---------- */

{
  const problems = [];
  for (const path of ['/', '/work/kinetomo']) {
    const { context, page } = await open(path, { width: 816, height: 1056 });
    await page.emulateMedia({ media: 'print' });
    const found = await page.evaluate((calls) => {
      const out = [];
      const game = document.querySelector('call-it .game');
      if (game && game.checkVisibility()) out.push('the game prints');
      const answers = [...document.querySelectorAll('call-it .plain .a')].filter((el) => el.checkVisibility() && el.getBoundingClientRect().height > 10).length;
      if (game && answers !== calls) out.push(`${answers} of ${calls} answers print`);
      for (const panel of document.querySelectorAll('details')) {
        if (!panel.checkVisibility()) continue;
        const body = [...panel.children].find((child) => child.tagName !== 'SUMMARY');
        if (body && body.getBoundingClientRect().height < 4) out.push(`a closed panel prints closed: “${panel.querySelector('summary').textContent.trim().slice(0, 30)}”`);
      }
      return [...new Set(out)];
    }, CALLS);
    for (const problem of found) problems.push(`${path}: ${problem}`);
    await context.close();
  }

  // Paper has nothing to press: no control prints, and the written version of each one does.
  let sheets = 0;
  for (const path of PAGES) {
    const { context, page } = await open(path, { width: 816, height: 1056 });
    await page.emulateMedia({ media: 'print' });
    const found = await page.evaluate(() => {
      const out = [];
      const shown = (el) => el.checkVisibility() && el.getBoundingClientRect().height > 1;
      for (const control of document.querySelectorAll('button, input, [role="group"]')) {
        if (shown(control)) out.push(`a control prints: “${(control.textContent.trim() || control.getAttribute('aria-label') || control.id).slice(0, 30)}”`);
      }
      for (const text of document.querySelectorAll('.no-js')) if (!shown(text)) out.push('the written version of a demo does not print');
      const written = document.querySelectorAll('ask-assistant .written details');
      if (written.length && ![...written].every(shown)) out.push('the assistant’s written answers do not print');
      for (const bar of document.querySelectorAll('.bar')) {
        if (getComputedStyle(bar).printColorAdjust !== 'exact') {
          out.push('a bar is a background the printer may leave out');
          break;
        }
      }
      return [...new Set(out)];
    });
    sheets += 1;
    for (const problem of found) problems.push(`${path}: ${problem}`);
    await context.close();
  }
  record(4, 'printed, the three answers show without the game, panels are open, and no control prints', problems, `print styles on ${sheets} pages`);

  // The resume is made to be printed, so its length on paper is part of the design.
  const long = [];
  for (const format of ['Letter', 'A4']) {
    const { context, page } = await open('/resume', { width: 1024, height: 768 });
    const pdf = await page.pdf({ format });
    const count = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length;
    if (count !== 2) long.push(`the resume prints on ${count} sheets of ${format}, not 2`);
    await context.close();
  }
  record(4, 'the resume prints on two sheets', long, 'Letter and A4');
}

/* ---------- 4. script off ---------- */

{
  const problems = [];
  let strings = 0;
  const first = await open('/');
  const answers = await first.page.evaluate(() =>
    [...document.querySelectorAll('call-it [data-call]')].map((item) =>
      ['.q', '.a b', '.a span'].map((part) => item.querySelector(part).textContent.replace(/\s+/g, ' ').trim())
    )
  );
  await first.context.close();
  if (answers.length !== CALLS) problems.push(`the page carries ${answers.length} questions, not ${CALLS}`);
  for (const path of PAGES) {
    // What the page says, taken from the scripted page.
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
    const sideways = await plain.page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    const dead = await plain.page.evaluate(() =>
      [...document.querySelectorAll('.needs-js')].filter((el) => el.checkVisibility()).map((el) => el.className)
    );
    const unwritten = await plain.page.evaluate(() => [...document.querySelectorAll('.no-js')].filter((el) => !el.checkVisibility()).length);
    if (unwritten) problems.push(`${path}: without script, the written version of a demo is hidden`);
    await plain.context.close();

    if (path === '/') {
      // The hero's questions and answers are hidden while the game runs, so name them here.
      for (const call of answers) for (const text of call) expected.push(text);
      if (!visible.includes(answers[0][1])) problems.push('the answer to the first question is not readable without script');
    }

    strings += expected.length;
    for (const text of expected) if (!visible.includes(text)) problems.push(`${path}: not readable without script: “${text.slice(0, 60)}”`);
    if (sideways) problems.push(`${path}: without script, the page scrolls sideways`);
    for (const name of dead) problems.push(`${path}: a control that needs script is shown without it, .${name}`);
  }
  record(4, 'with script off, all text is readable, the hero’s three answers included', problems, `${strings} strings on ${PAGES.length} pages`);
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
    if (path === '/') {
      // A guess far too high would make squares fall. With reduced motion the result is there at once.
      await guess(page, 'End');
      await page.locator('call-it .act').click();
      const state = await page.evaluate(heroState);
      if (state.chip !== 'measured' || !state.head) problems.push('the reveal still takes time with reduced motion');
      await still('just after a reveal');
    }
    await context.close();
  }
  record(5, 'with reduced motion, no animation or transition runs and the reveal is instant', problems, `${PAGES.length} pages, at rest and just after a reveal`);
}

/* ---------- 6. axe ---------- */

{
  const problems = [];
  let passes = 0;
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    for (const path of [...PAGES, '/404.html']) {
      const { context, page } = await open(path, { width, height });
      for (const state of ['as loaded', 'after a reveal']) {
        if (state === 'after a reveal') {
          if (path !== '/') break;
          await page.locator('call-it .act').click();
          await page.waitForTimeout(REVEAL_MS);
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
  record(6, 'axe finds nothing serious or critical', problems, `${passes} rule passes over ${PAGES.length + 1} pages at two widths, the home page also after a reveal`);
}


/* ---------- 3. a double press when nothing falls ---------- */

{
  const problems = [];
  let presses = 0;
  for (const reducedMotion of ['no-preference', 'reduce']) {
    for (const [width, height] of [[390, 844], [1440, 900]]) {
      const { context, page } = await open('/', { width, height, reducedMotion });
      for (const how of ['Enter', 'Space', 'click']) {
        // The starting guess is under the first answer, so no square falls and the answer is there at once.
        const asking = await page.evaluate(heroState);
        if (how === 'click') {
          await page.locator('call-it .act').dblclick();
        } else {
          await page.locator('call-it .act').focus();
          await page.keyboard.press(how);
          await page.keyboard.press(how);
        }
        presses += 1;
        const shown = await page.evaluate(heroState);
        const what = `${how} twice at ${width} px${reducedMotion === 'reduce' ? ', reduced motion' : ''}`;
        if (shown.question !== asking.question) problems.push(`${what}: the second press skipped the answer`);
        if (shown.chip !== 'measured' || !shown.head) problems.push(`${what}: the answer is not showing`);
        // Once the button is live again, go round to the first question.
        await page.waitForTimeout(HOLD_MS + 150);
        const live = await page.evaluate(heroState);
        if (live.busy) problems.push(`${what}: the button is still off ${HOLD_MS + 150} ms after the press`);
        for (let i = 0; i < CALLS; i += 1) {
          await page.locator('call-it .act').click();
          const state = await page.evaluate(heroState);
          if (state.chip === 'measured') await page.waitForTimeout(REVEAL_MS);
        }
        const back = await page.evaluate(heroState);
        if (back.question !== asking.question || back.chip !== 'your guess') {
          await page.reload({ waitUntil: 'load' });
        }
      }
      await context.close();
    }
  }
  record(3, 'two quick presses never skip an answer, also when no square falls', problems, `${presses} double presses, by key and by pointer, with and without reduced motion`);
}

/* ---------- a double press on "Call another one" ---------- */

{
  const problems = [];
  const widths = [320, 390, 430, 768, 1024, 1440];
  for (const width of widths) {
    const { context, page } = await open('/', { width, height: 844 });
    await page.locator('call-it .act').click();
    await page.waitForTimeout(REVEAL_MS);
    await page.locator('call-it .act').dblclick();
    await page.waitForTimeout(100);
    const state = await page.evaluate(() => ({
      open: document.querySelector('call-it details').open,
      focus: document.activeElement?.id || document.activeElement?.tagName,
      chip: document.querySelector('call-it [data-chip]').textContent.trim()
    }));
    if (state.open) problems.push(`at ${width} px a double press on “Call another one” opened the panel under it`);
    if (state.chip !== 'your guess') problems.push(`at ${width} px a double press on “Call another one” did not leave the second question asking`);
    if (state.focus !== 'call-guess') problems.push(`at ${width} px focus is on ${state.focus} after the double press, not the slider`);
    // The panel still opens when it is pressed on purpose.
    await page.waitForTimeout(HOLD_MS + 150);
    await page.locator('call-it details summary').click();
    if (!(await page.evaluate(() => document.querySelector('call-it details').open))) problems.push(`at ${width} px the panel does not open when pressed`);
    await context.close();
  }
  record(3, 'a double press on “Call another one” lands on the next question and opens nothing', problems, `${widths.length} widths`);
}

/* ---------- the field can say "none", and the tiny answer does not jump ---------- */

{
  const { context, page } = await open('/', { width: 390, height: 844 });
  const problems = [];
  await page.locator('call-it .act').click();
  await page.waitForTimeout(REVEAL_MS);
  await page.locator('call-it .act').click();
  const second = await page.evaluate(heroState);
  if (second.max !== 3) problems.push(`the second question runs to ${second.max}, so this check needs rewriting`);
  const box = await page.locator('call-it canvas').boundingBox();
  const firstSquare = [box.x + box.width / 6, box.y + box.height / 2];
  await page.mouse.click(...firstSquare);
  const one = await page.evaluate(heroState);
  // The second press shifts by a pixel before it lifts, as a finger does.
  await page.mouse.move(...firstSquare);
  await page.mouse.down();
  await page.mouse.move(firstSquare[0] + 1, firstSquare[1] + 1);
  await page.mouse.up();
  const none = await page.evaluate(heroState);
  if (one.value !== 1 || none.value !== 0) problems.push(`pressing the first square twice gave ${one.value} then ${none.value}, not 1 then 0`);
  // Below the single row is still the square in that column, and a press on the last lit square leaves it lit.
  await page.mouse.click(box.x + box.width / 2, box.y + box.height - 2);
  const below = await page.evaluate(heroState);
  if (below.value !== 2) problems.push(`a press under the middle square of three gave ${below.value}, not 2`);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  const again = await page.evaluate(heroState);
  if (again.value !== 2) problems.push(`a second press on the last lit square changed the guess to ${again.value}`);
  await page.mouse.click(...firstSquare);
  await page.mouse.click(...firstSquare);
  if (none.valueText !== '0 of 3') problems.push(`the slider says “${none.valueText}” for none`);

  // Third question: one square in 1,565. While the guesses fall, no cobalt square sits in the corner.
  await page.locator('call-it .act').click();
  await page.waitForTimeout(HOLD_MS + 150);
  await page.locator('call-it .act').click();
  await guess(page, 'End');
  await page.locator('call-it .act').click();
  await page.waitForTimeout(300);
  const cobalt = () => {
    const canvas = document.querySelector('call-it canvas');
    const want = getComputedStyle(canvas).getPropertyValue('--measured').trim();
    const [r, g, b] = [1, 3, 5].map((at) => parseInt(want.slice(at, at + 2), 16));
    const { data, width, height } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
    let count = 0;
    let left = width;
    let top = height;
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const i = (y * width + x) * 4;
        if (data[i + 3] > 200 && Math.abs(data[i] - r) < 12 && Math.abs(data[i + 1] - g) < 12 && Math.abs(data[i + 2] - b) < 12) {
          count += 1;
          left = Math.min(left, x);
          top = Math.min(top, y);
        }
      }
    }
    return { count, left: left / width, top: top / height };
  };
  const falling = await page.evaluate(cobalt);
  if (falling.count) problems.push(`a cobalt square shows during the fall, ${Math.round(falling.left * 100)}% across`);
  await page.waitForTimeout(REVEAL_MS);
  const shown = await page.evaluate(cobalt);
  if (!shown.count) problems.push('no cobalt square shows after the fall');
  else if (shown.left < 0.3 || shown.left > 0.7 || shown.top < 0.2 || shown.top > 0.8) problems.push(`the framed square is at ${Math.round(shown.left * 100)}% across and ${Math.round(shown.top * 100)}% down, not in the middle`);
  record(2, 'the field can set a guess of none, and the framed square appears in the middle without a jump', problems, 'questions 2 and 3 at 390 × 844');
  await context.close();
}

/* ---------- a drag paints only what changed, and the picture is the one a whole draw gives ---------- */

{
  const problems = [];
  const screens = [
    { width: 390, height: 844, deviceScaleFactor: 3 },
    { width: 390, height: 844, deviceScaleFactor: 1 },
    { width: 1024, height: 768, deviceScaleFactor: 1.5 },
    { width: 1440, height: 900, deviceScaleFactor: 1 },
    // Shorter phones, where the squares sit closest together.
    { width: 320, height: 568, deviceScaleFactor: 1 },
    { width: 320, height: 568, deviceScaleFactor: 2 },
    { width: 360, height: 740, deviceScaleFactor: 3 },
    { width: 375, height: 667, deviceScaleFactor: 2 },
    { width: 412, height: 760, deviceScaleFactor: 2.625 },
    { width: 390, height: 664, deviceScaleFactor: 3 }
  ];
  let compared = 0;
  for (const { width, height, deviceScaleFactor } of screens) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor });
    const page = await context.newPage();
    await page.goto(base + '/', { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const where = `${width} px at ×${deviceScaleFactor}`;
    for (let question = 0; question < 3; question += 1) {
      // Up, down, to both ends and by single steps, the way a drag moves.
      const steps = await page.evaluate(() => {
        const slider = document.querySelector('#call-guess');
        const max = Number(slider.max);
        const pen = CanvasRenderingContext2D.prototype;
        const fill = pen.fillRect;
        let fills = 0;
        pen.fillRect = function (...args) {
          fills += 1;
          return fill.apply(this, args);
        };
        const move = (value) => {
          fills = 0;
          slider.value = String(value);
          slider.dispatchEvent(new Event('input', { bubbles: true }));
          return fills;
        };
        for (const part of [0.9, 0.2, 0.55, 0, 1, 0.37, 0.62]) move(Math.round(max * part));
        // Then forty moves of every size, the same ones each run.
        let seed = 7;
        for (let turn = 0; turn < 40; turn += 1) {
          seed = (seed * 1103515245 + 12345) % 2147483648;
          move(seed % (max + 1));
        }
        const at = Number(slider.value);
        const out = { max, up: move(at + 1), down: move(at), far: move(max) + move(0) };
        move(Math.round(max * 0.43));
        pen.fillRect = fill;
        return out;
      });
      // One square, or none when the field is copied in whole with nothing lit.
      if (steps.up > 1 || steps.down > 1) problems.push(`${where}, question ${question + 1}: one step paints ${steps.up} squares going up and ${steps.down} going down, not 1`);
      const picture = () => page.evaluate(() => document.querySelector('call-it canvas').toDataURL());
      const dragged = await picture();
      // A change of width and back makes the field draw itself whole at the same size.
      await page.setViewportSize({ width: width + 48, height });
      await page.waitForTimeout(150);
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(150);
      const whole = await picture();
      compared += 1;
      if (dragged !== whole) problems.push(`${where}, question ${question + 1}: after a drag the field is not the picture a whole draw gives`);
      await page.locator('call-it .act').click();
      await page.waitForTimeout(REVEAL_MS);
      await page.locator('call-it .act').click();
      await page.waitForTimeout(HOLD_MS + 150);
    }
    await context.close();
  }
  record(9, 'a drag paints only the squares that changed, and the field matches a whole draw', problems, `${compared} fields: three questions at ${screens.length} screen sizes and pixel ratios`);
}

/* ---------- 3. the two demos keep keyboard focus ---------- */

{
  const problems = [];
  const duel = await open('/work/secuspark', { width: 1024, height: 768 });
  await duel.page.locator('duel-demo [data-player="both"]').click();
  await duel.page.locator('duel-demo [data-reset]').waitFor({ state: 'visible' });
  await duel.page.locator('duel-demo [data-reset]').focus();
  await duel.page.keyboard.press('Enter');
  const afterReset = await duel.page.evaluate(() => document.activeElement?.getAttribute('data-player') ?? document.activeElement?.tagName);
  if (afterReset !== 'A') problems.push(`after “Start again” focus is on ${afterReset}, not the first player’s button`);
  const says = await duel.page.evaluate(() => [...document.querySelectorAll('duel-demo > p')].filter((p) => p.checkVisibility()).map((p) => p.textContent.replace(/\s+/g, ' ').trim()));
  if (!says.some((text) => text.startsWith('An answer reads the round'))) problems.push('with script on, the duel has no sentence saying what it shows');
  await duel.context.close();

  const swarm = await open('/work/agentic-swarm', { width: 1024, height: 768 });
  await swarm.page.locator('swarm-demo [data-run="all"]').click();
  await swarm.page.locator('swarm-demo [data-stop]').waitFor({ state: 'visible' });
  await swarm.page.locator('swarm-demo [data-stop]').focus();
  await swarm.page.keyboard.press('Enter');
  const stopped = await swarm.page.evaluate(() => ({
    focus: document.activeElement?.getAttribute('data-run') ?? document.activeElement?.tagName,
    working: document.querySelectorAll('swarm-demo .run').length,
    status: document.querySelector('swarm-demo .status').textContent
  }));
  if (stopped.focus !== 'all') problems.push(`after “Stop” focus is on ${stopped.focus}, not the first button`);
  if (stopped.working) problems.push(`after “Stop” ${stopped.working} squares still look as if they are working`);
  if (stopped.status !== 'Stopped.') problems.push(`after “Stop” the status reads “${stopped.status}”`);
  // "Stop" also goes away when a run ends on its own.
  await swarm.page.locator('swarm-demo [data-run="waves"]').click();
  await swarm.page.locator('swarm-demo [data-stop]').focus();
  await swarm.page.locator('swarm-demo [data-stop]').waitFor({ state: 'hidden', timeout: 15000 });
  const ended = await swarm.page.evaluate(() => document.activeElement?.getAttribute('data-run') ?? document.activeElement?.tagName);
  if (ended !== 'all') problems.push(`when a run ends with focus on “Stop”, focus goes to ${ended}`);
  await swarm.context.close();
  record(3, 'the two demos never drop keyboard focus', problems, '“Start again”, “Stop”, and a run that ends on its own');
}

/* ---------- 8. dates within reach ---------- */

{
  const problems = [];
  let lines = 0;
  for (const slug of SLUGS) {
    const { context, page } = await open(`/work/${slug}`);
    const next = await page.evaluate(() => ({
      question: document.querySelector('.next .next-question').textContent.trim(),
      under: document.querySelector('.next .soft').textContent.trim()
    }));
    lines += 1;
    if (/\d/.test(next.question) && !/\b20\d\d\b/.test(next.under)) problems.push(`/work/${slug}: “${next.question}” has a number and “${next.under}” has no date`);
    await context.close();
  }
  const home = await open('/');
  const panel = await home.page.evaluate(() => {
    const details = document.querySelector('call-it details.measured');
    return details ? [...details.querySelectorAll('dl > div')].map((row) => row.textContent.replace(/\s+/g, ' ').trim()) : null;
  });
  if (!panel) problems.push('the hero has no “How these three were measured” panel');
  else {
    if (panel.length !== CALLS) problems.push(`the hero’s panel has ${panel.length} entries, not ${CALLS}`);
    for (const row of panel) if (!/\b20\d\d\b/.test(row)) problems.push(`the hero’s panel has an entry with no date: “${row.slice(0, 50)}”`);
  }
  await home.context.close();
  record(8, 'a number in a “Next question” link has its date under it, and each hero question has its test within reach', problems, `${lines} links, ${panel?.length ?? 0} entries in the hero’s panel`);
}

/* ---------- layout the first pass missed ---------- */

{
  const problems = [];
  // The panel's answers are readable columns, or stacked.
  for (const [slug, width] of [['kinetomo', 1024], ['agentic-swarm', 1024], ['kinetomo', 900], ['back-tester', 1440]]) {
    const { context, page } = await open(`/work/${slug}`, { width, height: 900 });
    const narrow = await page.evaluate(() => {
      const panel = document.querySelector('details.measured');
      panel.open = true;
      return [...panel.querySelectorAll('dd')].map((dd) => Math.round(dd.getBoundingClientRect().width)).filter((w) => w < 240);
    });
    if (narrow.length) problems.push(`/work/${slug} at ${width} px: an answer in the panel is ${narrow[0]} px wide`);
    await context.close();
  }

  // Percentages share one scale that ends at 100.
  {
    const { context, page } = await open('/work/agentic-swarm', { width: 390, height: 844 });
    const off = await page.evaluate(() =>
      [...document.querySelectorAll('.bar-row')]
        .map((row) => [row.querySelector('.value').textContent.trim(), row.querySelector('.bar').style.getPropertyValue('--share')])
        .filter(([value, share]) => value.endsWith('%') && share !== value)
    );
    for (const [value, share] of off) problems.push(`a bar for ${value} is drawn at ${share}`);
    await context.close();
  }

  // The drawing's labels stay at reading size and clear of each other on the smallest phone.
  for (const width of [320, 360, 1440]) {
    const { context, page } = await open('/work/back-tester', { width, height: 800 });
    const labels = await page.evaluate(() => {
      const frame = document.querySelector('.months .drawing').getBoundingClientRect();
      return [...document.querySelectorAll('.months .label')].map((el) => {
        const box = el.getBoundingClientRect();
        return { text: el.textContent, size: parseFloat(getComputedStyle(el).fontSize), l: box.left, r: box.right, t: box.top, b: box.bottom, inside: box.left >= frame.left - 1 && box.right <= frame.right + 1 };
      });
    });
    if (labels.length !== 4) problems.push(`the drawing has ${labels.length} labels at ${width} px`);
    for (const label of labels) {
      if (label.size < 15) problems.push(`“${label.text}” is ${label.size} px at ${width} px`);
      if (!label.inside) problems.push(`“${label.text}” runs outside the drawing at ${width} px`);
    }
    for (let i = 0; i < labels.length; i += 1) {
      for (let j = i + 1; j < labels.length; j += 1) {
        const [a, b] = [labels[i], labels[j]];
        if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) problems.push(`“${a.text}” and “${b.text}” overlap at ${width} px`);
      }
    }
    await context.close();
  }

  // No text under 15 px anywhere, pictures included.
  for (const path of PAGES) {
    for (const width of [320, 1440]) {
      const { context, page } = await open(path, { width, height: 800 });
      const small = await page.evaluate(() => {
        const out = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const el = walker.currentNode.parentElement;
          if (walker.currentNode.textContent.trim().length < 1 || !el.checkVisibility()) continue;
          if (el.closest('script, style, noscript, title, desc, .visually-hidden')) continue;
          let size = parseFloat(getComputedStyle(el).fontSize);
          const svg = el.closest('svg');
          if (svg && svg.viewBox.baseVal.width) size *= svg.getBoundingClientRect().width / svg.viewBox.baseVal.width;
          if (size < 14.95) out.push(`“${walker.currentNode.textContent.trim().slice(0, 30)}” at ${size.toFixed(1)} px`);
        }
        return [...new Set(out)].slice(0, 4);
      });
      for (const text of small) problems.push(`${path} at ${width} px: ${text}`);
      await context.close();
    }
  }

  // The rules between jobs are as long as the list's own.
  {
    const { context, page } = await open('/', { width: 768, height: 900 });
    const short = await page.evaluate(() => {
      const list = document.querySelector('.jobs').getBoundingClientRect();
      return [...document.querySelectorAll('.jobs .job')].map((job) => Math.round(list.right - job.getBoundingClientRect().right)).filter((gap) => gap > 1);
    });
    if (short.length) problems.push(`a rule between jobs stops ${short[0]} px short of the list’s rule`);
    await context.close();
  }
  record(1, 'panel columns, percent bars, the drawing’s labels, text size and the job rules', problems, 'what the independent check found in the layout');
}

/* ---------- very large text on a phone ---------- */

{
  const problems = [];
  let checked = 0;
  for (const path of PAGES) {
    const { context, page } = await open(path, { width: 390, height: 844 });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%';
    });
    await page.waitForTimeout(150);
    const cut = await page.evaluate(() => {
      const out = [];
      const edge = document.documentElement.clientWidth + 1;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const el = node.parentElement;
        if (node.textContent.trim().length < 1 || !el.checkVisibility() || el.closest('.visually-hidden, .skip, svg, [hidden]')) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        for (const box of range.getClientRects()) {
          if (box.width > 1 && (box.right > edge || box.left < -1)) {
            out.push(`“${node.textContent.trim().slice(0, 30)}” reaches ${Math.round(box.right)} px`);
            break;
          }
        }
      }
      return [...new Set(out)].slice(0, 4);
    });
    checked += 1;
    for (const text of cut) problems.push(`${path}: ${text}`);
    const clash = await page.evaluate(() => {
      const labels = [...document.querySelectorAll('.drawing .label')].map((el) => ({ text: el.textContent.trim(), box: el.getBoundingClientRect() }));
      const out = [];
      for (let a = 0; a < labels.length; a += 1) {
        for (let b = a + 1; b < labels.length; b += 1) {
          const [one, two] = [labels[a].box, labels[b].box];
          if (one.left < two.right && two.left < one.right && one.top < two.bottom && two.top < one.bottom) out.push(`“${labels[a].text}” runs into “${labels[b].text}”`);
        }
      }
      return out;
    });
    for (const text of clash) problems.push(`${path}: ${text}`);
    await context.close();
  }
  record(1, 'at 390 px with text at 200%, no words are cut off at the edge of the screen and the drawing’s labels stay apart', problems, `${checked} pages`);
}

/* ---------- the assistant when its server is away ---------- */

{
  const { context, page } = await open('/', { width: 390, height: 844 });
  const problems = [];
  await page.locator('#assistant').scrollIntoViewIfNeeded();
  await page.locator('ask-assistant [data-prompt]').first().waitFor({ state: 'visible' });
  await page.waitForFunction(() => customElements.get('ask-assistant'));
  // Hold the answer back, so the waiting state can be looked at. A real server is left to answer.
  let release;
  const held = new Promise((resolve) => (release = resolve));
  await page.route('**/api/chatbot', async (route) => {
    await held;
    await route.fallback();
  });
  const starters = page.locator('ask-assistant [data-prompt]');
  await starters.nth(0).click();
  await starters.nth(1).click({ force: true });
  const waiting = await page.evaluate(() => ({
    asked: [...document.querySelectorAll('ask-assistant .log .msg')].filter((msg) => msg.querySelector('.who').textContent === 'You').length,
    dimmed: [...document.querySelectorAll('ask-assistant [data-prompt], ask-assistant button[type="submit"]')].every((el) => el.getAttribute('aria-disabled') === 'true')
  }));
  if (waiting.asked !== 1) problems.push(`a second starter pressed while waiting was taken as a question (${waiting.asked} asked)`);
  if (!waiting.dimmed) problems.push('while waiting, the starters and “Send” do not say they are off');
  // A question typed and sent while waiting is not thrown away.
  await page.locator('ask-assistant input').fill('Where have you worked?');
  await page.locator('ask-assistant input').press('Enter');
  const kept = await page.locator('ask-assistant input').inputValue();
  if (kept !== 'Where have you worked?') problems.push(`a question sent while waiting was emptied from the field (“${kept}” left)`);
  await page.locator('ask-assistant input').fill('');
  release();
  await page.waitForFunction(() => {
    const last = [...document.querySelectorAll('ask-assistant .log .msg')].at(-1);
    return last && last.querySelector('.who').textContent === 'Assistant' && !last.textContent.includes('Looking that up.');
  });
  const answer = await page.evaluate(() => {
    const last = [...document.querySelectorAll('ask-assistant .log .msg')].at(-1);
    return { text: last.querySelector('.text').textContent, note: last.querySelector('.note')?.textContent ?? '', live: [...document.querySelectorAll('ask-assistant [aria-disabled]')].length };
  });
  if (answer.text.includes('I couldn’t reach the server')) problems.push('a starter question got “I couldn’t reach the server” although the page holds its written answer');
  if (!answer.text.includes('SecuSpark')) problems.push(`the answer to the first starter does not name the projects: “${answer.text.slice(0, 50)}”`);
  if (answer.live) problems.push('after the answer, a control still says it is off');
  record(3, 'a starter question is answered even when the server is away, and a second press while waiting does nothing', problems, answer.note ? `answered from the notes: “${answer.note}”` : 'answered by the server');
  await context.close();

  // A long answer makes the conversation scroll. It has to be reachable by keyboard, and axe is run on that state.
  const after = [];
  let runs = 0;
  for (const [width, height] of [[320, 568], [390, 844], [1440, 900]]) {
    const small = await open('/', { width, height });
    await small.page.locator('#assistant').scrollIntoViewIfNeeded();
    await small.page.waitForFunction(() => customElements.get('ask-assistant'));
    const count = await small.page.locator('ask-assistant [data-prompt]').count();
    for (let n = 0; n < count; n += 1) {
      await small.page.locator('ask-assistant [data-prompt]').nth(n).click();
      await small.page.waitForFunction(() => !document.querySelector('ask-assistant [aria-disabled]'));
    }
    const log = await small.page.evaluate(() => {
      const el = document.querySelector('ask-assistant .log');
      return { scrolls: el.scrollHeight > el.clientHeight + 1, tabIndex: el.tabIndex, name: el.getAttribute('aria-label') };
    });
    if (log.scrolls && log.tabIndex !== 0) after.push(`at ${width} px the conversation scrolls and the keyboard cannot reach it`);
    if (!log.name) after.push(`at ${width} px the conversation has no name`);
    const found = await new AxeBuilder({ page: small.page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    runs += 1;
    for (const violation of found.violations) {
      if (violation.impact === 'serious' || violation.impact === 'critical') after.push(`at ${width} px, after ${count} answers: ${violation.impact} ${violation.id}, e.g. ${violation.nodes[0].target.join(' ')}`);
    }
    await small.context.close();
  }
  record(6, 'axe finds nothing serious after the assistant has answered, and the conversation can be reached by keyboard', after, `${runs} widths, every starter question asked`);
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
      else if (path.startsWith('/work/') && !body.includes(`/og/${path.split('/')[2]}.png`)) problems.push(`${from}: ${href} opened a page that is not about ${path.split('/')[2]}`);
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
