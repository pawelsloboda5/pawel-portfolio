# pawelbuilds.com

The source for Pawel Sloboda's portfolio. The home page opens with a result to guess: you slide to a number, then see what was measured and what the test can't tell you. Each project is introduced by the question it answers, and every number has its date and its test beside it.

## Stack

- [Astro 7](https://astro.build/), built as static pages. One route, `/api/chatbot`, runs on the server through `@astrojs/vercel`.
- No UI framework and no CSS framework. Components are `.astro` files with scoped styles, and `src/styles/global.css` holds the tokens.
- TypeScript throughout. The scripts are small: the guessing game, the copy button, the assistant (fetched when you scroll near it), and two demos that load only on their own pages.
- Two variable fonts, served from this site: Besley for headings and numbers, Atkinson Hyperlegible Next for text.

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
npm test             # vitest: contrast, the data's rules, the copy document, the duel, the assistant's route
npm run build
npm run check:copy   # reads the built pages; run after a build
```

Two more scripts need installed Chrome and a running copy of the site:

```bash
node tests/e2e/serve.mjs 4392                              # serves the build
node tests/e2e/acceptance.mjs http://127.0.0.1:4392        # layout, the game, keyboard, script off, print, reduced motion, axe, links
node tests/e2e/budget.mjs http://127.0.0.1:4392            # page weight and timings, median of five loads
```

`docs/rebuild/DESIGN-SPEC.md` is the design and lists the ten acceptance checks these scripts cover.

## Where things are

```
src/
├── data/          every string on the site: calls.ts (the three questions), work.ts (pages),
│                  experiences.ts, featuredProjects.ts, otherProjects.ts, profile.ts, links.ts,
│                  chatbotData.ts
├── components/    CallIt, SiteHeader, Shot, BarPair, Measured, the two demos, and the
│                  sections of the home page
├── layouts/       Base.astro: head, fonts and their fallback faces, share tags
├── lib/           share images, the duel's round, the colour tokens, the rate limiter
├── pages/         index, work/[slug], resume, 404, og/[slug].png, api/chatbot
├── scripts/       callIt.ts (the game), duel.ts, swarm.ts, assistant.ts, copy.ts
└── styles/        global.css
tests/             unit tests, plus e2e/ and shots/ scripts that drive Chrome
docs/rebuild/      DESIGN-SPEC.md, COPY.md and the prototypes the design came from
```

### Changing words

Change the string in `src/data/`, then run `npx vitest run -u`. That rewrites `docs/rebuild/COPY.md`, which is generated from the data, and `npm test` fails if the two disagree. Every number needs its date in the same sentence, caption or panel; a test checks each figure and each of the three questions.

### Changing colours

The colours are tokens in `src/styles/global.css`. Two of them mean something: yellow (`--guess`) is a guess and cobalt (`--measured`) is a measurement, and neither is used for anything else except that the focus ring is cobalt. `tests/contrast.test.ts` holds the list of places where each may appear, checks every text pair against 4.5:1, and fails on a colour that isn't a token.

### How the game works

`src/data/calls.ts` holds the three questions; each needs a source, a date and the limits of its test. `CallIt.astro` writes all three with their answers into the page as a plain list, which is what you get with script off and on paper. `src/scripts/callIt.ts` reads its data from that list, draws the field of squares on a canvas, and uses a native range input, so the keyboard works without extra code.

## The assistant

The "Ask the assistant" section posts to `/api/chatbot`, which calls OpenAI with the data files as context. Set `OPENAI_API_KEY` in the host's environment. Without a key, or past its limits, the route answers from written notes in `src/data/chatbotData.ts` and the page says so. `tests/chatbot-route.test.ts` covers the limits.

## Licence

The code is under the MIT License (Non-Commercial): see [LICENSE](LICENSE). You can use, change and share it for personal and educational purposes, but not for commercial use. If you base your own portfolio on it, mention my name, email or one of my links in your README.

The fonts in `src/assets/fonts/` are not covered by that licence. Besley and Atkinson Hyperlegible Next are under the SIL Open Font License; the two `OFL.txt` files beside them hold the terms.

The words, the screenshots and the portrait are mine and are not licensed for reuse.

## Credit

An earlier version of this site used a layout based on [Brittany Chiang's portfolio](https://github.com/bchiang7/v4).

## Contact

- Email: pawelsloboda5@gmail.com
- LinkedIn: [Pawel Sloboda](https://www.linkedin.com/in/pawel-sloboda-383181216/)
- GitHub: [@pawelsloboda5](https://github.com/pawelsloboda5)
