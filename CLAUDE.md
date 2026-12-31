# pawelbuilds.com

Pawel Sloboda's portfolio. Astro 7, static pages, no UI framework and no CSS framework. `README.md` has the commands and the folder map. `docs/rebuild/DESIGN-SPEC.md` is the design ("Call it") and its acceptance checks.

## The design in five lines

- The home page opens with a result to guess. The visitor slides to a number, presses "Show the result", and sees what was measured and what the test can't tell them.
- **Yellow is a guess. Cobalt is a measurement.** Neither colour is used for anything else, except that the focus ring is cobalt. No yellow buttons, no cobalt headings.
- A piece of work is introduced by the question it answers. Its name comes second, in a state line with the date of its latest number.
- Text and pictures sit on two flat backgrounds, `--page` and `--sheet`. No cards, shadows, gradients, rounded corners or decorative icons.
- Every number has its date in the same sentence, caption or panel, and every piece of work states what it is in words: built, live, or used by people. Those are three different claims.

## Rules that tests enforce

- **Words live in `src/data/`.** `docs/rebuild/COPY.md` is generated from them by `tests/copy-doc.test.ts`. After changing a string, run `npx vitest run -u`. Strings written inside a component are listed in that test and must stay in step.
- **Colours are tokens in `src/styles/global.css` only.** `tests/contrast.test.ts` fails on a text pair under 4.5:1, on any colour in a component that isn't a token, and on a use of `--guess` or `--measured` outside its list of allowed places. Adding a use means adding it to that list, with a reason that fits the rule above.
- **A figure's label names its year, and each of the three questions has a source, a date and its limits.** `tests/data.test.ts`.
- **A paragraph with a number in it has a year in it.** The same file reads every paragraph in `src/data/` and keeps a short list of exceptions, each with its reason. A smaller project says what it is in words: in development, a prototype, live, or public code.
- **The first question is not the 1 of 1,565 result.** Pawel decided the page does not open with it. `tests/data.test.ts` holds the order.
- **The assistant's route keeps its limits.** `tests/chatbot-route.test.ts`. The key is read from `process.env` at request time. Never read it from `import.meta.env`, which is written into the build.
- **`npm run check:copy`** reads the built pages and fails on text that must not be published. Some of its rules are in a local file that is not in the repo; if it is missing the script still runs with the public rule.

## Before calling work done

```bash
npm run check && npm test && npm run build && npm run check:copy
node tests/e2e/serve.mjs 4392            # in another shell
node tests/e2e/acceptance.mjs http://127.0.0.1:4392
node tests/e2e/budget.mjs http://127.0.0.1:4392
```

The end-to-end scripts use installed Chrome (`channel: 'chrome'`); the browser Playwright downloads is not on this machine.

## How the pieces fit

- `CallIt.astro` writes the three questions and answers from `src/data/calls.ts` into the page as a list. `src/scripts/callIt.ts` reads its data from that list and draws the game: a canvas field, a native range input named by the question, and a polite live region for the verdict.
- The answer arrives 900 ms after the press. Its height is reserved at the press from a hidden copy of the same text (`.sizer`), because a shift that late counts against the page. Keep the two in step.
- With script off, and on paper, the list shows and the game does not. Anything that only works with script carries the class `needs-js`, which also keeps it off paper. Its written version carries `no-js` and shows with script off and in print. Don't use `<noscript>` for text: it can't be printed from a browser that runs script.
- A drag repaints only the squares between the old guess and the new one (`paint` in `callIt.ts`). A square that leaves the guess is cleared on whole canvas pixels, which needs one pixel between squares; below that the field is drawn whole. The acceptance script holds the result to the picture a whole draw gives at ten screen sizes, and `budget.mjs` times it on five short phones.
- After any press the hero's button stays off for 600 ms (`HOLD_MS`), so two quick presses can't skip an answer when nothing falls.
- A button that hides itself hands keyboard focus to another button first.
- `Measured.astro` puts its answers in columns only where the panel is wide enough, by a container query. Bars print because they ask to (`print-color-adjust: exact`).
- `work/[slug].astro` builds a page from one entry in `work.ts`. Its `evidence` list picks the blocks: bars, a demo, a drawing, a screenshot, rows. A `correction` shows a struck-out number beside the one that replaced it.
- The duel demo's rules are in `src/lib/duelRound.ts` with their own tests; `src/scripts/duel.ts` only draws them.
- Fonts have fallback faces with matched metrics in `Base.astro`, so the swap does not move the page.
- Share images (`/og/<slug>.png`) are drawn at build time from the same font files by `src/lib/shareImage.ts`.

## Writing for this site

Plain sentences. No hype, no claims without a source, no emoji. A new fact needs a source Pawel has cleared; if there isn't one, leave it out. Keep each number's date.
