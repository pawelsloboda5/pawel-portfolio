# pawelbuilds.com

The source for Pawel Sloboda's portfolio. Each project gets a full-screen plate in two colours with its name stretched to the width of the screen. Where a project went wrong, a bar at the bottom of its plate turns it over and the back says what happened.

## Stack

- [Astro 7](https://astro.build/), built as static pages. One route, `/api/chatbot`, runs on the server through `@astrojs/vercel`.
- No UI framework and no CSS framework. Components are `.astro` files with scoped styles, and `src/styles/global.css` holds the tokens.
- TypeScript throughout. The scripts are small: the plate turn, the name fit, the copy button, the assistant (fetched when you scroll near it), and two demos that load only on their own pages.
- Two variable fonts, served from this site: Anybody for names and Instrument Sans for text.

## Run it

Node 24 is expected (`engines` in `package.json`).

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # static pages in dist/ and .vercel/output/
```

## Checks

```bash
npm run check        # astro check: types in .astro and .ts files
npm test             # vitest: contrast, name fit, copy rules, the assistant's route
npm run build
npm run check:copy   # reads the built pages; run after a build
```

Two more scripts need installed Chrome and a running copy of the site:

```bash
node tests/e2e/serve.mjs 4392                              # serves the build
node tests/e2e/acceptance.mjs http://127.0.0.1:4392        # layout, keyboard, script off, reduced motion, axe, links
node tests/e2e/budget.mjs http://127.0.0.1:4392            # page weight and timings, median of five loads
```

`docs/rebuild/DESIGN-SPEC.md` is the design and lists the ten acceptance checks these scripts cover.

## Where things are

```
src/
├── data/          every string on the site: work.ts (plates and pages), experiences.ts,
│                  featuredProjects.ts, otherProjects.ts, profile.ts, links.ts, chatbotData.ts
├── components/    Plate, PlateName, TopNav, Shot, BarPair, Measured, the two demos, and the
│                  paper sections of the home page
├── layouts/       Base.astro: head, fonts, share tags, the inline name-fit script
├── lib/           name measurement (fontkit), the fit maths, share images, the rate limiter
├── pages/         index, work/[slug], resume, 404, og/[slug].png, api/chatbot
├── scripts/       plates.ts (the turn), duel.ts, swarm.ts, assistant.ts, copy.ts
└── styles/        global.css
tests/             unit tests, plus e2e/ and shots/ scripts that drive Chrome
docs/rebuild/      DESIGN-SPEC.md, COPY.md and the prototypes the design came from
```

### Changing words

Change the string in `src/data/`, then run `npx vitest run -u`. That rewrites `docs/rebuild/COPY.md`, which is generated from the data, and `npm test` fails if the two disagree. Every number needs its date in the same sentence; a test checks the plates.

### Changing colours

Each plate's pair is in `src/data/work.ts` and nowhere else. `tests/contrast.test.ts` fails if a pair drops below 4.5:1 or if a plate colour turns up in a stylesheet.

### How a name fits

At build time `src/lib/nameMetrics.ts` measures each line of each name at 21 widths of the font and writes the numbers into the page. A script in the `<head>` picks the widest setting that fits before the first paint. Without script, CSS sets the narrowest width and sizes the line to fit.

## The assistant

The "Ask the assistant" section posts to `/api/chatbot`, which calls OpenAI with the data files as context. Set `OPENAI_API_KEY` in the host's environment. Without a key, or past its limits, the route answers from written notes in `src/data/chatbotData.ts` and the page says so. `tests/chatbot-route.test.ts` covers the limits.

## Licence

The code is under the MIT License (Non-Commercial): see [LICENSE](LICENSE). You can use, change and share it for personal and educational purposes, but not for commercial use. If you base your own portfolio on it, mention my name, email or one of my links in your README.

The fonts in `src/assets/fonts/` are not covered by that licence. Anybody and Instrument Sans are under the SIL Open Font License; the two `OFL.txt` files beside them hold the terms.

The words, the screenshots and the portrait are mine and are not licensed for reuse.

## Credit

An earlier version of this site used a layout based on [Brittany Chiang's portfolio](https://github.com/bchiang7/v4).

## Contact

- Email: pawelsloboda5@gmail.com
- LinkedIn: [Pawel Sloboda](https://www.linkedin.com/in/pawel-sloboda-383181216/)
- GitHub: [@pawelsloboda5](https://github.com/pawelsloboda5)
