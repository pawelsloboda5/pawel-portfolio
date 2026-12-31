# pawelbuilds.com

Pawel Sloboda's portfolio. Astro 7, static pages, no UI framework and no CSS framework. `README.md` has the commands and the folder map. `docs/rebuild/DESIGN-SPEC.md` is the design and its acceptance checks.

## The design in five lines

- Each piece of work is a **plate**: a full-screen section in two colours, `a` (ground) and `b` (ink), with its name in Anybody stretched to the plate's width.
- A plate with a failure on record has a bar at its foot. The bar turns the plate over; the back swaps the two colours and says what went wrong. Plates with nothing on record have no bar. Never invent a back.
- Between plates, **paper** sections use `--ink` on white only. No plate colour appears there.
- The name is the only picture on a plate. Screenshots go in the paper section under it.
- Every number has its date in the same sentence, caption or panel, and every piece of work states what it is in words: built, live, or used by people. Those are three different claims.

## Rules that tests enforce

- **Words live in `src/data/`.** `docs/rebuild/COPY.md` is generated from them by `tests/copy-doc.test.ts`. After changing a string, run `npx vitest run -u`. Strings written inside a component are listed in that test and must stay in step.
- **Plate colours live in `src/data/work.ts` only.** `tests/contrast.test.ts` fails on a pair under 4.5:1 and on any colour in a component that isn't a token from `src/styles/global.css`.
- **A figure's label names its year.** `tests/data.test.ts`.
- **The assistant's route keeps its limits.** `tests/chatbot-route.test.ts`. The key is read from `process.env` at request time. Never read it from `import.meta.env`, which is written into the build.
- **`npm run check:copy`** reads the built pages and fails on text that must not be published. Some of its rules are in a local file that is not in the repo; if it is missing the script still runs with the public rule.

## Before calling work done

```bash
npm run check && npm test && npm run build && npm run check:copy
node tests/e2e/serve.mjs 4392            # in another shell
node tests/e2e/acceptance.mjs http://127.0.0.1:4392
```

The end-to-end scripts use installed Chrome (`channel: 'chrome'`); the browser Playwright downloads is not on this machine.

## How the pieces fit

- `Plate.astro` draws both sides. `src/scripts/plates.ts` turns it in two halves (front to its edge, then the back up from its edge), sets `inert` on the hidden side and moves focus to the back's heading. All motion sits inside `prefers-reduced-motion: no-preference`.
- `PlateName.astro` writes each line's measured widths into `data-ems`. `src/lib/fitInline.ts` is the script in the `<head>` that picks a width; `src/lib/fit.ts` is the same maths for the build and the tests, and `tests/fit.test.ts` checks the two agree. Change both together.
- With script off both sides of a plate are stacked and readable, and names fall back to the narrowest width sized by CSS. Anything that only works with script carries the class `needs-js`.
- `work/[slug].astro` builds a page from one entry in `work.ts`. Its `evidence` list picks the blocks: bars, a demo, a drawing, a screenshot, rows.
- Share images (`/og/<slug>.png`) are drawn at build time from the same font files by `src/lib/shareImage.ts`.

## Writing for this site

Plain sentences. No hype, no claims without a source, no emoji. A new fact needs a source Pawel has cleared; if there isn't one, leave it out. Keep each number's date.
