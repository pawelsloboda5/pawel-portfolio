# Design spec for the rebuild: Call it

Written 30 December 2026 and amended the same day to match what was built. Pawel first chose “Both sides”, then asked for “Call it” to be built to the same standard on its own branch, `feat/rebuild-call-it`, so the two can be compared. This file is that build's spec. The other build's spec is kept beside it as `DESIGN-SPEC-both-sides.md`.

The words come from `docs/rebuild/COPY.md`, which is generated from `src/data/`. The three directions are working pages in `docs/rebuild/prototypes/`. Open them from disk, no build needed.

Where Pawel's answers of 30 December 2026 differ from the first draft of this spec, the answers win. They are marked “Pawel's answer” below.

## The three directions

| | Call it | Both sides | Bench |
|---|---|---|---|
| File | `call-it.html` | `both-sides.html` | `bench.html` |
| Idea | You guess a result before you see it | Every project is a colour plate that turns over to show what went wrong | An invented machine runs a small playable version of each project |
| What a visitor remembers | Sliding to 780 and learning the filter's rules caught 1 | A huge name, then a struck-out 21,289% | Beating a golem, or watching agent 17 hang |
| Mixed from | turbopuffer (one dense block that is the argument), The Pudding (guess first, then see), Ciechanowski (a slider beside the sentence it explains), Ink & Switch (plain research writing), Gwern and Nicholas Felton (state and source beside each claim) | Stripe Press (each work owns a colour), Klim (type as the picture), The Pudding, Felton, Our World in Data (every number with its source) | Playdate (character and play), Teenage Engineering (a device explained by its controls), tldraw (the product is the page) |
| Type | Besley, Atkinson Hyperlegible Next | Anybody (width axis), Instrument Sans | Gabarito |
| Best at | Proving the claim in the headline | Being recognised from a thumbnail | Making people stay and play |
| Weak at | Projects with no number need another kind of evidence | Long explanations; the colour does most of the talking | The first screen says "games" before it says "measurement" |

### Recommendation: Call it

The site's one claim is that Pawel builds AI systems and then measures them honestly. In "Call it" the visitor tests that claim in the first ten seconds, by guessing a result and then seeing it with its limits. Two of the three results are losses that Pawel chose to show. The other two directions say he is honest. This one demonstrates it, and nobody else could reuse the page without having results like these.

Take two things from the others:

- From "Both sides": a "What went wrong" section, in the same place on every project page that has something to report.
- From "Bench": the agent simulation becomes the evidence on the agentic-swarm page, and its two big buttons carry over to the SecuSpark page. The two-player duel itself is new work: `bench.html` has a quiz against a golem.

Leave the colour plates and the machine behind. One bold element per site is enough.

## Rules the whole site follows

1. **Yellow is a guess. Cobalt is a measurement.** Neither colour is used for anything else, except that the focus ring is cobalt. No yellow buttons, no cobalt headings.
2. **A project is introduced by the question it answers**, and its name comes second.
3. **Every number has its date and its test within reach**: in the same sentence, the caption, or the "How this was measured" panel under it.
4. **State is written in words**: "Live", "Working prototype, not released", "Public code", "No longer online". No coloured dots or badges.
5. **Text and pictures sit on two flat backgrounds.** No cards, shadows, gradients, rounded corners, or icons used as decoration.

## Tokens

```css
:root {
  --page: #d9e6ee;       /* main background */
  --sheet: #eef4f8;      /* background where evidence is shown */
  --ink: #0f1d29;        /* text, primary button */
  --ink-hover: #2b4256;  /* primary button, hover */
  --soft: #41525f;       /* secondary text */
  --rest: #a9bcc8;       /* the field before a guess, comparison bars */
  --edge: #6b8190;       /* borders of controls */
  --line: #0f1d2933;     /* rules between rows */
  --white: #ffffff;      /* text on ink and on cobalt, the printed page */
  --guess: #ffc61a;
  --measured: #1a3ecf;

  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 20px;
  --space-5: 28px; --space-6: 40px; --space-7: 56px; --space-8: 72px;

  --quick: 160ms;                        /* page changes */
  --radius: 0;
}
```

The reveal lasts 900 ms. It is drawn on a canvas by script, so its length is a constant in `src/scripts/callIt.ts`, not a token. The same file holds the 600 ms for which the button stays off after any press.

There is one theme. A dark version would need a second yellow and a second cobalt, and the meaning of those two colours is the design. Set `color-scheme: light`.

### Measured contrast

| Pair | Ratio | Use |
|---|---|---|
| ink on page / sheet | 13.44 / 15.42 | All body text |
| soft on page / sheet | 6.36 / 7.29 | Secondary text, captions |
| ink on guess | 10.87 | "your guess" label |
| white on measured | 7.97 | "measured" label |
| white on ink / ink-hover | 17.10 / 10.41 | Button text |
| measured on page / sheet | 6.27 / 7.19 | Bars, focus ring, the framed square |
| edge on page / sheet | 3.19 / 3.66 | Borders of controls |
| guess on page | 1.24 | Never alone: the number and its label carry the meaning |
| guess on rest | 1.25 | Never alone: the slider thumb and the number show the same value |
| rest on page / sheet | 1.54 / 1.77 | Never alone: every bar has its value printed beside it |

Budget: 4.5 for text, 3 for control edges and large text. `tests/contrast.test.ts` reads the CSS file, checks every row above to within 0.01, and fails if a colour that is not a token appears in a component. The site icon is the field with one cobalt square, a picture of a measurement; the same test holds it to that.

## Type

- **Besley** (variable, 400-900) for headings, the big number and project questions. It is modelled on Clarendon, the slab serif from Robert Besley's foundry in the 1840s. Its heavy, open numerals hold up at large sizes.
- **Atkinson Hyperlegible Next** (variable, 200-800) for everything else. It was drawn for low-vision readers, so 1, l and I cannot be confused, and this site is full of numbers.
- Both are under the SIL Open Font License, not this repo's licence. Keep each `OFL.txt` beside its font. The latin files are in `prototypes/assets/fonts` (37 KB and 33 KB). They are self-hosted and both are preloaded. Each has a fallback face (Georgia for Besley, Arial for Atkinson) with `size-adjust` and matched ascent and descent, written in `Base.astro`, so that the swap does not move the page.
- No monospace face, except inside a real code sample.

The sizes below were measured in the prototype. Its root size is 17 px, and 18 px from 900 px up.

| Role | 390 px | 1440 px | Line height | Weight | Tracking |
|---|---|---|---|---|---|
| Headline (h1) | 31.5 | 65 | 1.08 | Besley 640 | -0.018em |
| Project question (h2) | 30 | 56 | 1.08 | Besley 640 | -0.018em |
| Section heading | 26 | 40.5 | 1.08 | Besley 640 | -0.018em |
| Big number | 47 | 49.5 | 1.1 | Besley 700 | -0.03em |
| Verdict | 23 | 24 | 1.25 | Besley 650 | 0 |
| Row title | 20.5 | 21.5 | 1.3 | Besley 600 | 0 |
| Hero question | 17 | 18 | 1.35 | Atkinson 600 | 0 |
| Body | 17 | 18 | 1.5 | Atkinson 400 | 0 |
| Label, button | 17 | 18 | 1.5 | Atkinson 650 | 0 |
| Caption | 16 | 17 | 1.5 | Atkinson 400 | 0 |

Sizes between the two widths come from `clamp()`. Body text is capped at `52ch`. A `ch` is the width of a zero, which is wide in Atkinson, so that is about 70 letters a line and never more than 80. Headings use `text-wrap: balance`. Sentence case everywhere. No text under 15 px, labels on drawings included: they are page text laid over the picture, so they do not shrink with it.

## Grid

- **Phone (up to 599 px):** one column, 20 px side margins. This is the design; the others are adaptations of it.
- **Tablet (600-899 px):** one column, 40 px margins (the prototype keeps 20), text capped at `52ch`, evidence at full width.
- **Desktop (900 px and up):** 40 px margins, 1240 px maximum. Two columns, 5fr and 7fr, with a 72 px gap. Words on the left, evidence on the right. Rows and charts may span both. The three chart pairs sit side by side only from 1200 px; below that they stack.
- **Below 360 px:** bar labels narrow to 5.4em. Nothing scrolls sideways at 320 px.
- **Very large text** (the root size doubled on a 390 px screen): the header wraps onto a second row, a bar's name goes above its bar, and the big numbers stop growing at 13% of the screen's width, so no word is cut off at the edge.
- Everything aligns left. Nothing is centred except button text on phones.

## Site map

| Route | Page |
|---|---|
| `/` | Home |
| `/work/kinetomo`, `/work/secuspark`, `/work/agentic-swarm`, `/work/back-tester`, `/work/tool-servers`, `/work/fieldliaison`, `/work/cpr-metro` | One page per main project |
| `/work/chainit` | The seven pieces of ChainIT work Pawel cleared, linked from the jobs list |
| `/resume` | The resume, built from the same data. It prints on two sheets |
| `/og/<slug>.png` | A share image per page, drawn at build time |
| `/api/chatbot` | The assistant's route, the only one that runs on a server |
| `/404` | Not found |

Each project page is a link that Pawel can send to someone. Old hash links (`#about`, `#experience`, `#projects`, `#contact`) keep working on the home page.

## Home, section by section (phone first)

### 1. Header

- Phone: name on the left, "Work", "Results" and "Email" on the right, 56 px high. All three fit at 320 px, so there is no menu button and no mobile menu. "Work" goes to the project on the home page, "Results" to the list of questions. On a project page both links go to those places on `/`.
- Desktop: the same, 1240 px wide.
- It scrolls away with the page. A skip link comes first in the tab order.
- States: links are underlined at 1 px; hover makes the line 3 px; focus is a 3 px cobalt outline with a 3 px offset. No link in the header points at the page it is on: on the home page the name is plain text, and the other links are places on the home page, so nothing carries `aria-current`.

### 2. Call one (the hero)

Order on a phone: headline, one line about Pawel, question, field, number and label, slider, button. All of it fits in 390 × 844 before and after each reveal. A phone browser's own bars take part of that height, so also test at 390 × 700: there, the slider and the button must be reachable with one short scroll.

On desktop the headline and the line about Pawel take the left column; everything else takes the right.

**Component: `CallIt`**

| State | What shows |
|---|---|
| Asking | Field filled with yellow up to the guess. Number, "your guess" on yellow, slider, "Show the result" |
| Dragging | Field, number and slider move together. The field accepts a press or drag as well. A press on the first square, when it is the only one lit, takes it away, which is how the field says “none”. A finger that shifts inside the square it pressed has not started a drag |
| Revealing | Yellow squares past the real value fall off the field, last ones first, in 900 ms. The button has `aria-disabled` and ignores presses, so a double-click can't skip the answer and keyboard focus stays put. It stays off for at least 600 ms after every press, also when nothing falls. The second half of a double press on “Call another one” is ignored too, by the button and by the panel that moves up under the pointer |
| Shown | Field in cobalt at the real value. "measured" on cobalt. The slider's place is taken by the verdict: one Besley line, then what it means and what the visitor said. The button reads "Call another one". The verdict's height is reserved at the press, from a hidden copy of the same text, so nothing below it moves when the words arrive 900 ms later |
| Shown, tiny value | If the real value is under 2% of the total, every guessed square falls, and then one square is framed in cobalt in the middle of the field. No cobalt shows during the fall, so the square does not jump. A note in the code says its position means nothing |
| Next question | Focus moves to the slider, whose label is the new question |
| Last question | The button reads "Start again" |
| Exact guess | The verdict begins "You called it." |
| Guess at or below the answer | Nothing falls; the field goes straight to cobalt and the answer is there at once. The button still waits its 600 ms |
| No JavaScript | Question and answer as plain text, no slider |

Three questions, in this order. **Pawel's answer:** the home page does not open with the 1 of 1,565 result, so that question is last.

1. agentic-swarm, 20% to 77% (June 2026). A good result, with the note that a Claude model graded written programs and no live runs were tested.
2. Kinetomo, 0 of 3 videos (December 2026). A loss, and what changed after it.
3. CyberCane, 1 of 1,565 phishing emails (September 2025). Always say that the test covered only the fixed rules and that the AI step was never scored.

The field is one `<canvas>`, hidden from assistive technology. The slider is a real `<input type="range">` labelled by the question, with `aria-valuetext`. The verdict is a polite live region, read as one piece. The big number is plain text, not an `<output>`, so a screen reader hears each slider move once. Arrow keys, Page Up, Page Down, Home and End work because the input is native. Question data lives in one typed file, `src/data/calls.ts`, and each entry requires `source`, `date` and `limits` fields. The component writes all three questions and answers into the page as a list; the script reads its data from that list, so the script-off page and the game cannot disagree. When printed, the list shows and the game does not.

Under the game sits a `Measured` panel, “How these three were measured”, with one entry per question: the project, the date, the `source` and the `limits`. It is on the page with script off and prints open, so each of the three numbers has its test within reach.

### 3. One project in full

Kinetomo, on the sheet colour, as built in the prototype: question, state line, lead paragraph, screenshot, three pairs of bars, "How this was measured". The third pair shows Kinetomo losing and says so. A link at the end goes to the project page: "Read about Kinetomo".

**Component: `BarPair`.** Two bars with a printed value each, in three columns: label, bar, value. The value has its own column so that it can never run off the screen. It has no interactive states. Within a pair both bars share one scale that starts at zero. A percentage runs to 100, so the four agentic-swarm pairs can be compared with each other; any other unit runs to the larger of the two values. Pawel's system is cobalt because it was measured; the comparison is grey. Which direction is better is stated once, in the panel. A bar is told to print (`print-color-adjust: exact`), and in a forced colour scheme the measured bar is solid and the other is an outline.

**Component: `Measured`.** A native `<details>`. Closed: a 56 px row with a plus sign. Open: a minus sign and up to three answers, "What was tested", "What it can't tell you" and, where there was an earlier attempt, "What happened before". The answers sit in columns only where the panel itself is at least 880 px wide, which is the home page on desktop; anywhere narrower they stack, so no answer runs in a column of a few words. It opens instantly with no height animation. When printed it is open. On a project page it closes the evidence block.

### 4. Questions the other projects answer

Six ruled rows, in the order below. The prototype shows four of them. Question in Besley, then name, state and the date of the latest number in secondary text, so a number in a question has its date in the same row. The whole row is the link and at least 64 px high. On desktop the two parts sit in 7fr and 5fr columns. Hover and focus underline the question. No thumbnails.

| Project | Question |
|---|---|
| SecuSpark | What breaks when two players answer at the same moment? |
| agentic-swarm | What happens when one agent hangs and nobody notices? |
| Crude-oil back-tester | Is a 21,289% return ever real? |
| Public tool servers | How does a coding agent learn the right package name? |
| FieldLiaison | Can a CRM keep saving when the signal drops? |
| CPR Metro | How much of a slow home page can you win back? |

### 5. Smaller projects

Thirteen ruled rows, three of them added by Pawel's answers (Cackpot, Seekle, MissionIndex): name in Besley, one line of text, one link. A row opens to the full description from `COPY.md` with a native `<details>`. Each description says what the project is in words: in development, a prototype, live, or code that is public. The category filter and "Show more" go away: thirteen rows are quicker to scan than to filter.

### 6. Where I've worked

Four entries in one list, newest first. Each has company, title, dates and text, all visible. The tabs go away, because on a phone they hide three of the four jobs. ChainIT shows its two sentences and a link to `/work/chainit`. From 1100 px, dates and company take the left column; between 900 and 1100 px that column would be too narrow, so the entry stays stacked. **Pawel's answer:** no education entry.

### 7. About

The four paragraphs from `COPY.md`, at the body measure. **Pawel's answer:** use the portrait on his computer. It is large enough to show at 180 px on phones and 260 px on desktop. Tools are one sentence, not a grid of labels.

### 8. Ask the assistant

See “The assistant” below.

### 9. Contact and footer

Heading "Get in touch", one sentence, and the email address in Besley as a `mailto:` link, at section-heading size on desktop and smaller on phones so that it stays on one line at 320 px, with a "Copy address" button beside it. After a press the button reads "Copied" for two seconds and announces it. GitHub, LinkedIn, X and Resume are text links. Her layout is gone, so the README and footer say that an earlier version used a layout based on Brittany Chiang's portfolio. Ask Pawel before removing that line.

## Project page template

Phone order. Desktop uses the same 5fr and 7fr grid.

1. **Question** as h1, then a state line: name, state in words, date of the latest number.
2. **What it is**: the description from `COPY.md`, then the project's one figure with its date, then a list of facts where there are any.
3. **Evidence**, on the sheet colour: one or two blocks, chosen from the table below, closed by the `Measured` panel when the page reports a test: Kinetomo, agentic-swarm, the back-tester and CPR Metro. A count, such as SecuSpark's questions or the tool servers' rules, is not a test. It carries its date in its own sentence, and gets no panel, because the only things to put in one would be claims with no source.
4. **What went wrong**: heading and text. The public copy has this for ChainIT, SecuSpark, Kinetomo, agentic-swarm and the back-tester. The section is left out for the tool servers, FieldLiaison and CPR Metro until Pawel supplies something. Do not invent one.
5. **Built with** as one sentence, then links: site, code.
6. **Next question**: the next entry in the order of `src/data/work.ts`, which is ChainIT, Kinetomo, then the six rows of the home list. The last page links back to the first. Under the question come the name, the state and the date of its numbers, as in the home rows.

| Project | Evidence block |
|---|---|
| Kinetomo | The three bar pairs, then the screenshot, then the panel |
| SecuSpark | A two-player duel the visitor runs with three buttons, one per player and one for both at once, and a switch for the lock. An answer reads the round at the press and writes 900 ms later. Without the lock, a second answer inside that time reads old state and the round is stuck; with the lock it waits its turn. Every answer that arrives is written, so the demo always ends. Labelled "A small re-creation, not the real game". Then the inventory screenshot |
| agentic-swarm | The simulation from `bench.html`: 24 agents, one set to hang, "All at once" and "In waves". Then four bar pairs: 30 to 94, 22 to 92, 19 to 89, 20 to 77 |
| Back-tester | Two numbers, 21,289% struck through and -152%, with a drawing of mixed contract months. Say that the loss limits were off, or a loss above 100% looks like another bug. The figure under "What it is" is left out here, because the same two numbers follow at once |
| Tool servers | Four ruled rows that say what the servers do, in words from the public documentation |
| FieldLiaison | Screenshot. Its question is about saving offline and no cleared picture shows that yet |
| CPR Metro | One bar pair, blocking time 430 to 190 ms (June 2026), then the screenshot, then the panel, which says what blocking time is |
| ChainIT | Seven ruled rows, one per piece of work Pawel cleared, under the heading "What I built there" |

`BarPair`, `Measured`, `Shot` (a `<figure>` with a picture and a caption, no states), `CallIt`, the two demos and the drawing are the components with their own styles.

The 404 page has the header, one sentence and a link to the home page. Rows, buttons and links are plain elements.

## Controls

| Control | Rest | Hover | Pressed | Focus | Disabled |
|---|---|---|---|---|---|
| Primary button | ink, white text, 52 px high, full width on phones | `--ink-hover` | moves down 2 px | cobalt outline | 45% opacity: during the reveal, on a spent button in the duel, and while the assistant is answering |
| Secondary button | page colour, 1 px `--edge` border, 48 px high | border 2 px, no size change | moves down 2 px | cobalt outline | not used |
| Slider | 28 × 48 px thumb with ink border, 6 px track | same | grabbing cursor | cobalt outline | hidden after the reveal |
| Text link | 1 px underline | 3 px underline | same | cobalt outline | not used |

Targets are at least 44 × 44 px. Hover styles sit inside `@media (hover: hover)`.

## Motion

Two things move by design:

1. **The reveal.** 900 ms, once per answer, started by the visitor.
2. **Page changes.** Native cross-document view transitions, 160 ms cross-fade, with the project question travelling from its row to the page heading. Browsers without support change page normally.

Simulations on project pages move only after a press and have a stop button if they run longer than five seconds. A button that hides itself (“Stop”, “Start again”) first hands keyboard focus to the first button of its demo. Nothing animates on load or on scroll. There are no fade-ins, parallax, custom cursors or smooth-scroll libraries.

**Reduced motion** (`prefers-reduced-motion: reduce`): the field goes straight to the result, page changes are instant, `scroll-behavior` is `auto`, and simulations jump between their named steps. The content is the same. Write the view transition rule inside `prefers-reduced-motion: no-preference`, so that off is the default.

## Images

- Sources: `public/projects/` on this branch, plus any later stills that Pawel has cleared for the public site.
- Show screenshots straight, uncropped where they can be read, with no browser frame, tilt, shadow or tint.
- **On phones a full desktop screenshot cannot be read.** Give each one a phone crop of the part the text is about (for Kinetomo, the timeline: `prototypes/assets/kinetomo-timeline.webp`) with `<picture>`. The caption says what is shown, and when if the date is known.
- AVIF with WebP fallback, widths 390, 780, 1200 and the source's own width (1,440 for the current pictures; 1600 when a source is that wide), with `width` and `height` set. Lazy-load everything below the first screen.
- Alt text comes from `COPY.md`. Captions add the date, not a second description. Only the Kinetomo picture has a date on record (September 2026). The other three captions carry none until Pawel gives one, or the pictures are replaced by dated captures.
- **Do not show SecuSpark exam questions.** Use the inventory screenshot.
- **CPR Metro:** use the cropped card, not the whole home page.
- Projects without a picture do not get a placeholder.
- Share images: one per page, 1200 × 630, drawn at build time. The question in Besley on the page colour, with the field behind it. No yellow or cobalt unless a guess or a measurement is shown.

## The assistant

The first draft of this spec retired the chatbot. **Pawel's answer:** keep it. It moves from a floating button to a section called “Ask the assistant”, between About and Contact.

- Its first line says what it is: “I’m an AI assistant, not Pawel. I answer from the notes behind this site: his projects, his work history and how to reach him.” A second line says that nobody has scored its answers yet. That line matters more on this site than on any other: the page's claim is that results are measured.
- Four starter buttons, a text field with a visible label, a “Send” button, and the conversation above the field in a polite live region.
- It is a custom element in TypeScript. Its script loads when the section comes near the screen, so the rest of the page does not pay for it.
- Without JavaScript, and on paper, the section shows the four starter questions with their written answers.
- When the server does not answer, a starter question gets that same written answer, marked as coming from the notes. Any other question gets one line with the email address. While an answer is on its way the starter buttons and “Send” are dimmed and do nothing, and a question typed in the meantime stays in the field.
- The conversation scrolls once it is long. From its first line it can be reached and scrolled by keyboard.
- It uses no yellow and no cobalt, apart from the focus ring.

The server route has these limits:

- A limit on requests per address, and a ceiling on model calls per server instance per hour. Past either one, the route answers from the written fallback, not from the model, and says so.
- A new message is capped at 500 characters, history at 12 turns of at most 1,000 characters each, and replies at 500 tokens.
- The key is read from `process.env` at request time. From Astro 6 on, `import.meta.env` values are written into the build, so a key must never be read from there.
- A monthly spending cap at the provider. This is set in the provider's account, not in code.

It should earn a score: a fixed set of at least 50 questions, answers graded, the result and its date printed beside the box. That would make a good fourth question for the hero.

## Stack

- Astro 7 (checked 30 December 2026: `astro` 7.5.5, `@astrojs/vercel` 12.0.3, `@astrojs/sitemap` 3.7.8). It needs Node 22.23.4 or later; the repo expects Node 24.
- Static output. The Vercel adapter is there for one route, `/api/chatbot`, which sets `prerender = false`.
- No React and no Tailwind. Components are `.astro` files with scoped styles and one token file. `CallIt`, the copy button, the two demos and the assistant are small custom elements in TypeScript, loaded only on pages that use them.
- Data stays in `src/data/*.ts` as the single source for pages, metadata, structured data, share images, the resume and the assistant. Each piece of work has `question`, `state`, `latest` and, where there is one, `figure`, `wentWrong` and `correction`. A figure without a date is a type error.
- `npm run check` runs the type check, `npm test` runs the unit tests, and `npm run check:copy` reads the built site. All three run before a push.

## Performance budget

| Measure | Budget, phone, 4G throttling |
|---|---|
| Largest Contentful Paint | 1.5 s (the headline, not an image) |
| Interaction to Next Paint | 100 ms, slider drag included |
| Cumulative Layout Shift | 0.02 |
| JavaScript, home page | 12 KB compressed |
| Fonts | 75 KB, two files |
| Home page, first load | 250 KB before lazy images |
| Field redraw at 1,565 squares | under 8 ms a frame on a mid-range phone. A drag paints only the squares that changed, on phones from 320 × 568 up; the field is drawn whole on first paint, on a change of size and during the reveal |

Core Web Vitals call 2.5 s, 200 ms and 0.1 good. These budgets are tighter because the page is mostly text.

## Acceptance checks

1. At 320, 360, 390, 430, 768, 1024, 1440 and 1920 px: no sideways scroll, no overlapping text, no target under 44 px.
2. At 390 × 844 the hero fits before and after each of the three reveals.
3. The hero works by keyboard alone, and a screen reader announces the question, the guess and the verdict. Two quick presses never skip an answer. The duel demo ends whatever the gap between its two answers, and neither demo drops keyboard focus.
4. With JavaScript off, all of the page's text from `COPY.md` is readable, including the answers to all three questions. Printed, the three answers show, closed panels are open, no control prints, and bars print as bars. The last section of `COPY.md` lists what the new design drops.
5. With reduced motion on, no animation runs.
6. Contrast test green; axe finds nothing serious.
7. Yellow and cobalt appear only where rule 1 allows. Search the CSS.
8. Every number on the page has a date in the same sentence, caption or panel. `tests/data.test.ts` holds the paragraphs of the projects, the jobs, About, the three questions, the hero's panel and the captions to this, by paragraph and by digit, and names its one exception: the two certificate names in About, which have no date on record. What it cannot see is listed in the pull request: counts written as words (the Kongregate plays, the two certificates, the two other people on Seekle), the assistant's count of the smaller projects, which is a count of the page itself, and a job's figures, which are dated by the job's own date line.
9. Budgets met on the Vercel preview, with the median of five runs.
10. `npm run build` and `npm run check:copy` pass, and all links return the right page, not only a 200.

## What the prototypes were checked for

At 320, 390, 900, 1024, 1200 and 1440 px: no sideways scroll. At 390 and 1440 px: no target under 44 px and no console errors. With reduced motion: no running animation. By keyboard: every control is reached and has a visible outline. With JavaScript off: the text is readable. Text contrast passes 4.5 (3 for large text). They were checked in desktop Chrome with phone-sized windows, not on a real phone, in Safari or with a screen reader. That is the rebuild's job.
