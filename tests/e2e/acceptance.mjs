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
    number: host.querySelector('output').textContent.trim(),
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
  record(4, 'printed, the three answers show without the game, and panels are open', problems, 'print styles on / and /work/kinetomo');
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
      if (state.chip !== 'measured' || state.busy) problems.push('the reveal still takes time with reduced motion');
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
