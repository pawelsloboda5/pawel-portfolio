# Design spec for “Both sides” (built on another branch)

Written 30 December 2026. Pawel chose “Both sides” from the three prototypes in `docs/rebuild/prototypes/`. Its prototype is `both-sides.html`: open it from disk, no build needed. The words come from `docs/rebuild/COPY.md`. On this branch the build spec is `DESIGN-SPEC.md`, for “Call it”. This file describes the other build, on `feat/rebuild-design`, and is kept for comparison.

## The idea

Every piece of work is a full-screen colour plate. The front says what was built and shows one number. A bar at the bottom turns the plate over, and the back says what went wrong, in the same two colours swapped. The name of the work is the picture: it is set in a typeface with a width axis and stretched until it is exactly as wide as the plate.

What a visitor should remember is a huge name, then a struck-out 21,289%.

The site's claim is that Pawel builds AI systems and then measures them honestly. The design makes the second half physical. A plate with a bar has a recorded failure behind it, and a plate without a bar has none on record yet.

### What is taken from the other two directions

- From “Call it”: the paired bars, the “How this was measured” panel, and the rule that every number keeps its date and its test within reach.
- From “Bench”: the agent simulation, on the agentic-swarm page. The two-player duel on the SecuSpark page is new work.

### What the prototype got wrong, and the fix

| Problem in `both-sides.html` | Fix in the build |
|---|---|
| The page went blank for about 50 ms in the middle of a turn | The two sides are never rotated together. The front turns to its edge, then the back turns up from its edge, so one side is always painted |
| Without JavaScript, long names ran off the right edge | Name widths are measured from the font file at build time, so plain CSS can size each line to fit |
| The name was fitted after the font loaded, which moved the page | The fit is arithmetic on build-time measurements and runs before first paint |
| “Work” was 43 px wide | Every link in the top row is at least 44 px wide and high |
| “Every project here has two sides” | Not true of three projects. The line now reads “Where a project went wrong, you can turn it over.” |

## Rules the whole site follows

1. **A plate owns two colours, and the back swaps them.** The pair appears on that plate, on the top of that work's own page, in its share image, and on the “Next” band that leads to it from the page before. It is used nowhere else. Everything between plates is black ink on white paper.
2. **The bar turns the plate.** A plate with no recorded failure has no bar. Do not invent a back.
3. **Every number has its date and its test within reach**: in the same sentence, the caption, or the “How this was measured” panel under it.
4. **State is written in words**: “Live”, “A working Windows prototype, not released”, “Public code”. No coloured dots or badges.
5. **The name is the only picture on a plate.** No icons, shadows, gradients or rounded corners. Screenshots sit on paper, under the plate they belong to.
6. **No sentence on the front of a plate is a bad result.** Bad results are on backs, where the visitor asked for them.

## Tokens

```css
:root {
  --paper: #ffffff;      /* everything between plates */
  --ink: #111a3a;        /* text on paper */
  --soft: #46506e;       /* captions, secondary text on paper */
  --line: #111a3a33;     /* rules between rows */
  --edge: #6b7391;       /* borders of controls on paper */

  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 20px;
  --space-5: 28px; --space-6: 40px; --space-7: 64px; --space-8: 96px;

  --turn: 620ms;                          /* a plate turning over */
  --quick: 160ms;                         /* page changes */
  --radius: 0;
}
```

There is one theme. Set `color-scheme: light`.

### Plate pairs and measured contrast

`a` is the front's background and the back's text. `b` is the reverse. Because the back only swaps the two, one ratio covers both sides. Ratios were computed with the WCAG 2 formula on 30 December 2026.

| Plate | a | b | Ratio | Front reads as |
|---|---|---|---|---|
| Pawel Sloboda, and Get in touch | `#8fcbff` | `#0b1c4d` | 9.44 | sky |
| ChainIT | `#cbbcff` | `#23104f` | 9.68 | lilac |
| Kinetomo | `#ffa561` | `#38110a` | 8.63 | orange |
| SecuSpark | `#1c6b3f` | `#dcf6b4` | 5.55 | deep green |
| agentic-swarm | `#ffdf3f` | `#3b1d00` | 11.66 | yellow |
| Crude-oil back-tester | `#14120f` | `#efe8d8` | 15.32 | black |
| Public tool servers | `#84e6d6` | `#06353b` | 9.03 | mint |
| FieldLiaison | `#ffb0c8` | `#4d0a26` | 8.87 | pink |
| CPR Metro | `#c2212b` | `#ffeadb` | 5.09 | red |

On paper: ink on paper is 17.04, soft on paper is 7.98.

Budget: 4.5 for all text, 3 for control edges and for the struck-out figure, which is large text at 62% strength. A unit test reads the pairs from the data file and fails the build of any pair under 4.5, any struck-out figure under 3, or any pair that is added without a test row.

The colour rule of “Call it” (yellow for a guess, cobalt for a measurement) does not carry over. Nothing on this site is a guess by the visitor, and yellow here is only the agentic-swarm plate.

## Type

- **Anybody** (variable: width 50 to 150, weight 100 to 900) for names, figures and headings. Its width axis is the reason it was chosen: a short name and a long name can fill the same line at the same height.
- **Instrument Sans** (variable, weight 400 to 700) for everything else.
- Both are under the SIL Open Font License, not this repo's licence. Keep each `OFL.txt` beside its font. Self-host both and preload both. The latin files are 60 KB and 29 KB.
- No monospace face, except inside a real code sample or a protocol message.

The root size is 17 px, and 18 px from 900 px up.

| Role | 390 px | 1440 px | Line height | Face and weight | Notes |
|---|---|---|---|---|---|
| Name on a plate | fitted | fitted | 0.86 | Anybody 640 to 800 | See “Name fit” |
| Figure | 82 | 171 | 0.9 | Anybody 750, width 80 | `clamp(4rem, 21vw, 8rem)`, then 9.5rem from 900 px |
| Section heading on paper | 40 | 72 | 0.95 | Anybody 760, width 72 | `text-wrap: balance` |
| Row title | 24 | 25 | 1.1 | Anybody 700, width 85 | |
| Plate sentence | 23.4 | 24.75 | 1.32 | Instrument 400 | 30 characters wide at most |
| Bar, top row, labels, links | 17 to 19 | 18 to 20 | 1.3 | Instrument 650 | |
| Body | 17 | 18 | 1.5 | Instrument 400 | 60 characters wide at most |
| Caption | 16 | 17 | 1.45 | Instrument 400 | |

Sentence case everywhere. No text under 15 px. Everything aligns left.

### Name fit

Each plate name is one to three lines. Every line is set at the same size and stretched along the width axis until it is exactly as wide as the plate's text area.

- Size comes from the height of the screen, so a name takes the same share of every plate: 21svh a line for the two-line hero, 17svh for a one-line name, 13svh a line for two lines, 10.5svh for three. From 900 px: 25svh, 36svh, 22svh and 16svh.
- Weight follows width: 640 up to width 62.5, rising evenly to 800 at width 87.5. Narrow letters at weight 800 fill in.
- If a line is still too wide at width 50, its size drops until it fits. That is the only time size changes.
- **Build time:** a helper reads the font file and records the width of each line, in ems, at 21 points along the width axis. The numbers go into the HTML as custom properties and a data attribute.
- **No JavaScript:** each line is set at width 50 and sized with `min()` so that it fits. It is narrower than it could be, and nothing is cut off.
- **With JavaScript:** a small inline function picks the widest setting that fits, by interpolation. It measures nothing, so it does not wait for the font and runs before first paint. It runs again on resize.
- Size uses `svh`, so a phone's address bar sliding away does not resize the names.

## Grid

- **Phone (up to 599 px):** one column, 20 px side margins. This is the design; the others adapt it.
- **Tablet (600 to 899 px):** one column, 40 px margins.
- **Desktop (900 px and up):** 48 px margins. On a plate, the sentence takes the left half and the figure the right, both resting on the bottom edge. The first plate has no figure, so its sentence sits on the right, under the end of the name. On paper, 1240 px maximum and two columns, 5fr and 7fr with a 64 px gap: heading on the left, content on the right.
- A plate is at least `100svh` high and grows if its text needs more. Nothing scrolls sideways at 320 px.

## Site map

| Route | Page |
|---|---|
| `/` | Home |
| `/work/chainit` | The ChainIT job |
| `/work/kinetomo`, `/work/secuspark`, `/work/agentic-swarm`, `/work/back-tester`, `/work/tool-servers`, `/work/fieldliaison`, `/work/cpr-metro` | One page per main project |
| `/resume` | Resume, written from the same data files, with a print layout |
| `/api/chatbot` | The assistant's server route (the only route that runs on demand) |
| `/404` | Not found |

Old hash links (`#about`, `#experience`, `#projects`, `#contact`) keep working on the home page.

## Home, top to bottom (phone first)

### 1. The first plate: Pawel Sloboda

Front, in this order: top row, name, headline, one line about Pawel, bar.

- Top row, 56 px: links “Work”, “About”, “Resume” and “Email”. From 480 px the words “AI systems engineer” sit to their left. There is no menu button. A skip link comes first in the tab order.
- Name: “Pawel” and “Sloboda” on two lines. It is the `h1`.
- Headline: “I build AI systems, then I measure whether they work.”
- Line: “I’m a Senior AI Systems Engineer at ChainIT. Where a project went wrong, you can turn it over.”
- Bar: “What I got wrong”.

Back: “21,289%” struck through, “−152%” under it, each with its label, then the two sentences of explanation and a link to the back-tester page.

The front fits in 390 × 844 with no scrolling. So does the back.

### 2. Eight work plates

In this order. The first five turn over.

| Plate | Name as set | State | Figure on the front | Back |
|---|---|---|---|---|
| ChainIT | ChainIT | Senior AI Systems Engineer, April 2026 to now | 4,616 calls in nine working days | 49% of 294 calls answered |
| Kinetomo | Kinetomo | A working Windows prototype, not released | 49 s for a first cut | 0 of 3 videos |
| SecuSpark | SecuSpark | Live, free to start | 7,547 questions | 1 week of failed checkouts |
| agentic-swarm | agentic- / swarm | Public code | 77% | 5× the cost, no better result |
| Crude-oil back-tester | Crude-oil / back-tester | Public code, back-testing only | 21,289% | −152% |
| Public tool servers | Public / tool servers | Live, no login | 44 rules | none |
| FieldLiaison | Field / Liaison | Live | 8.7M records | none |
| CPR Metro | CPR / Metro | Live | 190 ms | none |

The full text of each side is in `COPY.md` under “Strings for the new design”.

A screenshot, where the project has one, sits on paper directly under its plate with a caption and one paragraph. Kinetomo, SecuSpark, FieldLiaison and CPR Metro have one. Projects without a picture do not get a placeholder.

**Component: `Plate`**

Anatomy of the front: top row (state, in bold), name, sentence, a text link “Read about (work)”, figure with its label, bar. Anatomy of the back: top row (“(Work): what went wrong” as a heading), figure with its label, one or two short paragraphs, bar.

| State | What shows |
|---|---|
| Front | Background `a`, text `b`. The bar is the reverse, and reads “What went wrong” with a turn icon |
| Turning | The front tips back to its edge in the first half of 620 ms. The back rises from its edge in the second half. The bar ignores presses until the turn ends |
| Back | Background `b`, text `a`. The bar reads “Back to the front”. Keyboard focus is on the back's heading |
| Returned | The front again. Focus is on the front's bar |
| One side only | No bar. The text link is the only control |
| Not fully on screen when pressed | The plate scrolls to the nearest edge of the window, so the new side is read from its top. A plate taller than the window goes to the window's top when it turns to its back, and on the way back the front's bar is kept on screen |
| Reduced motion | The sides swap at once |
| No JavaScript, or printed | Both sides stacked, front first, with no bars. Printed, closed panels are open |
| Hover on the bar | The turn icon rotates a quarter turn. Inside `@media (hover: hover)` |

The hidden side has `visibility: hidden` and the `inert` attribute, so it is out of the tab order and unseen by a screen reader. The bar is a `<button>`. A struck-out figure carries a visually hidden “was” before it, and a struck line drawn in CSS.

### 3. More projects

Thirteen ruled rows on paper. Name in Anybody, then the first sentence of the description. A native `<details>` opens the rest, what it was built with, and its links. There is no filter: thirteen rows are quicker to scan than to filter.

### 4. Where I've worked

Four entries in one list, newest first. Each has company, title, dates and text, all visible. ChainIT shows its two sentences and a link to its page, because its seven pieces of work are there. From 1100 px, dates and company take the left column. Between 900 and 1100 px that column would be 160 px wide, so the entry stays stacked.

### 5. About

The four paragraphs from `COPY.md`, at 60 characters. The portrait is shown no wider than half its pixel width, so it stays sharp. Tools are one sentence, not a grid of labels.

### 6. Ask the assistant

See “The assistant” below. It is a section on paper, not a floating button.

### 7. The last plate: Get in touch

The sky pair again, with no back. The email address is the name: “pawelsloboda5” and “@gmail.com” on two lines, fitted like any other name, and the whole name is a `mailto:` link. Under it: the sentence from `COPY.md`, a “Copy address” button, and text links to GitHub, LinkedIn and X. After a press the button reads “Copied” for two seconds and says so to a screen reader.

The footer is the bottom of this plate: the copyright line, the note about the code, and the credit to Brittany Chiang, whose layout the earlier version of the site was based on.

## Work page template

Phone order. Desktop uses the paper grid.

1. **The plate**, as on the home page, with the name as `h1`. Its top row is the site header: “Pawel Sloboda” (to the home page), “Work”, “Resume”, “Email”. With script off both sides are stacked, so the page then has two first-level headings, the name and the back's. The state moves to a line above the sentence. The plate is 78svh high at least, so the page below shows.
2. **What it is**: the description from `COPY.md`.
3. **Evidence**: one block from the table below, under the project's question as a heading.
4. **How this was measured**: the `Measured` panel, when `COPY.md` has its answers. It closes the evidence block, so each number has its test directly under it.
5. **What went wrong**: heading and full text, for the five plates that turn. This is the long version of the back.
6. **Built with** as one sentence, then links: site, code.
7. **Next**: a band in the next work's two colours with its name, linking to its page.

| Work | Question | Evidence block |
|---|---|---|
| ChainIT | none | Seven titled paragraphs, one per piece of work, and a link to the tool servers page |
| Kinetomo | Can an AI edit a video faster with its own editor? | Three bar pairs, plus export time 556 to 88 seconds for a 25-minute video with 237 cuts |
| SecuSpark | What breaks when two players answer at the same moment? | `DuelDemo`, then the inventory screenshot |
| agentic-swarm | What happens when one agent hangs and nobody notices? | `SwarmDemo`, then four bar pairs: 30 to 94, 22 to 92, 19 to 89, 20 to 77 |
| Back-tester | Is a 21,289% return ever real? | A drawing of two contract months in one price file, with the buy on one and the “sell” on the other |
| Tool servers | How does a coding agent learn the right package name? | The four things the servers do, as rows. A handshake transcript is added only if its text is in the public documentation |
| FieldLiaison | Can a CRM keep saving when the signal drops? | Screenshot |
| CPR Metro | How much of a slow home page can you win back? | Screenshot and one bar pair: blocking time 430 to 190 ms (June 2026) |

**Component: `BarPair`.** Two bars with a printed value each, in three columns: label, bar, value. The value has its own column so that it can never run off the screen. Both bars share one scale that starts at zero. Pawel's bar is filled with ink. The comparison is an empty outline. Which direction is better is stated once, in the panel. It has no interactive states.

**Component: `Measured`.** A native `<details>`. Closed: a 56 px row with a plus sign. Open: a minus sign and up to three answers, “What was tested”, “What it can’t tell you” and “What happened before”. From 900 px the answers sit in three columns. It opens at once, with no height animation. When printed it is open.

**Component: `Shot`.** A `<figure>` with a picture and a caption. No states.

**Component: `DuelDemo`** (SecuSpark). Three buttons, “Player A answers”, “Player B answers” and “Both at the same moment”, and a switch between “Without the lock” and “With the lock”. An answer reads the round when its button is pressed and writes 900 ms later. Without the lock, a second answer inside that time also reads “0 of 2”, both write “1 of 2”, and the round is stuck. With the lock, the second answer waits, reads “1 of 2”, writes “2 of 2”, and the round moves on. Every answer that arrives is written, so the demo always ends, and a button that can do nothing more is dimmed. Each step is a line of text in a live region, so the demo works without sight. It is labelled “A small re-creation, not the real game”. The round's rules are in `src/lib/duelRound.ts` and have their own unit tests.

**Component: `SwarmDemo`** (agentic-swarm). Twenty-four numbered squares, one set to hang, and two buttons: “All at once” and “In waves”. All at once: 23 finish and the run waits for agent 17 with a rising count of minutes. In waves: six at a time, agent 17 times out, is tried once more, and the report names it as missing. A “Stop” button shows while it runs. It is labelled “A simulation with one agent set to hang”. Finished squares are filled, the hung one is outlined, and each carries its number, so no state depends on colour alone.

Demos move only after a press. With reduced motion they jump between their named steps.

## The assistant

Pawel is keeping it. It moves from a floating button to a section on paper called “Ask the assistant”, near the end of the home page.

- Its first line says what it is: “I’m an AI assistant, not Pawel. I answer from the notes behind this site: his projects, his work history and how to reach him.” A second line says that nobody has scored its answers yet.
- Four starter buttons, a text field with a visible label, a “Send” button, and the conversation above the field in a polite live region.
- It is a custom element in TypeScript. Its script loads when the section comes near the screen, so the rest of the page does not pay for it.
- Without JavaScript the section shows the four starter questions with their written answers.

The server route has these limits before it goes live:

- A limit on requests per address, and a ceiling on model calls per server instance per hour. Past either one, the route answers from the written fallback, not from the model, and says so.
- A new message is capped at 500 characters, history at 12 turns of at most 1,000 characters each, and replies at 500 tokens.
- The key is read from `process.env` at request time. From Astro 6 on, `import.meta.env` values are written into the build, so a key must never be read from there.
- A monthly spending cap at the provider. This is set in the provider's account, not in code.

It needs a server and a paid API. It should earn a score: a fixed set of at least 50 questions, answers graded, the result and its date printed beside the box.

## Resume

`/resume` is one page written from the data files, so it cannot disagree with the site. It has a print layout on one or two sheets of paper, and a button that opens the print window. There is no phone number, home address or education section.

## Controls

| Control | Rest | Hover | Pressed | Focus |
|---|---|---|---|---|
| Bar on a plate | reverse of the plate, 64 px high, full width | icon turns a quarter | moves down 2 px | 3 px outline in its own text colour, inside the bar |
| Button on paper | ink background, white text, 52 px high | `#2a3560` | moves down 2 px | 3 px ink outline, 3 px away |
| Quiet button on paper | paper, 1 px `--edge` border, 48 px high | border 2 px, no size change | moves down 2 px | same |
| Text link | 1 px underline | 3 px underline | same | 3 px outline in the text colour |

Targets are at least 44 × 44 px. Hover styles sit inside `@media (hover: hover)`.

## Motion

Two things move by design:

1. **The turn.** 620 ms, started by the visitor.
2. **Page changes.** Native cross-document view transitions with a 160 ms cross-fade. The name travels from its plate on the home page to the plate on its own page. Browsers without support change page normally.

Demos move only after a press. Nothing animates on load or on scroll. There are no fade-ins, parallax, custom cursors or smooth-scroll libraries.

**Reduced motion** (`prefers-reduced-motion: reduce`): the sides swap at once, page changes are instant, `scroll-behavior` is `auto`, and demos jump between steps. Write every animation rule inside `prefers-reduced-motion: no-preference`, so that off is the default.

## Images

- Sources: the pictures already on this branch, plus any later stills that Pawel has cleared for the public site.
- Show screenshots straight and uncropped where they can be read, with no browser frame, tilt, shadow or tint.
- On phones a full desktop screenshot cannot be read. Give it a phone crop of the part the text is about, with `<picture>`. For Kinetomo that is the timeline.
- AVIF with WebP fallback, widths 390, 780, 1200 and 1600 where the file is large enough, with `width` and `height` set. Everything is lazy-loaded: no picture is on the first screen.
- Alt text comes from `COPY.md`. Captions add the date, not a second description.
- Do not show SecuSpark exam questions. Use the inventory screenshot.
- CPR Metro: use the cropped card, not the whole home page.
- Share images: one per page, 1200 × 630, drawn at build time from the plate: its two colours and its fitted name.

## Stack

- Astro 7 (checked 30 December 2026: `astro` 7.5.5, `@astrojs/vercel` 12.0.3, `@astrojs/sitemap` 3.7.8). It needs Node 22.23.4 or later.
- Static output. The Vercel adapter is there for one route, `/api/chatbot`, which sets `prerender = false`.
- No React and no Tailwind. Components are `.astro` files with scoped styles and one token file. The turn, the name fit, the copy button, the two demos and the assistant are small scripts or custom elements in TypeScript, loaded only on pages that use them.
- Data stays in `src/data/*.ts` as the single source for pages, metadata, structured data, share images, the resume and the assistant. Each plate has `colours`, `lines`, `state`, `figure` and, where there is one, `back`. A figure without a date is a type error.
- `npm run check` runs the type check, `npm test` runs the unit tests, and `npm run check:copy` reads the built site. All three run before a push.

## Performance budget

| Measure | Budget, phone, 4G throttling |
|---|---|
| Largest Contentful Paint | 1.8 s (the name, which waits for one font) |
| Interaction to Next Paint | 100 ms, the turn included |
| Cumulative Layout Shift | 0.02 |
| JavaScript, home page, before the assistant loads | 12 KB compressed |
| Fonts | 95 KB, two files |
| Home page, first load | 250 KB before lazy images |

Core Web Vitals call 2.5 s, 200 ms and 0.1 good. These budgets are tighter because the page is mostly text. The font budget is 20 KB above the “Call it” spec's, because Anybody carries two axes.

## Acceptance checks

1. At 320, 360, 390, 430, 768, 1024, 1440 and 1920 px: no sideways scroll, no overlapping text, no target under 44 px, and every name line within 2 px of the plate's text width or narrower.
2. At 390 × 844, each side of each home plate fits the screen. At 390 × 700 nothing is cut off.
3. Every plate turns by keyboard alone. Focus lands on the back's heading, then returns to the front's bar. The hidden side cannot be reached by Tab.
4. With JavaScript off, all of the page's text from `COPY.md` is readable, including every back. The last section of `COPY.md` lists what the new design drops.
5. With reduced motion on, no animation or transition runs.
6. Contrast test green; axe finds nothing serious.
7. Each plate pair appears only on its own plate, page and share image. Paper sections use ink and white only. Search the CSS.
8. Every number on the page has a date in the same sentence, caption or panel.
9. Budgets met on the Vercel preview, with the median of five runs.
10. `npm run check`, `npm test`, `npm run build` and `npm run check:copy` pass, and all links return the right page, not only a 200.

## What this spec has not been checked for

The prototype was checked in desktop Chrome with phone-sized windows. Real phones, Safari, Firefox and screen readers are the rebuild's job. The budgets are targets until the preview is measured.
