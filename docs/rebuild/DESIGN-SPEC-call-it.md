# Design spec for “Call it” (not built)

Pawel chose “Both sides” on 30 December 2026. The build spec is `DESIGN-SPEC.md`. This file is kept because that spec borrows its bar charts, its “How this was measured” panel and its two simulations from here.

Written 30 December 2026. The words come from `docs/rebuild/COPY.md`. The three directions are working pages in `docs/rebuild/prototypes/`. Open them from disk, no build needed.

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

The site's one claim is that Pawel builds AI systems and then measures them honestly. In "Call it" the visitor tests that claim in the first ten seconds, because the first result they uncover is a bad one that Pawel chose to show. The other two directions say he is honest. This one demonstrates it, and nobody else could reuse the page without having results like these.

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
  --guess: #ffc61a;
  --measured: #1a3ecf;

  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 20px;
  --space-5: 28px; --space-6: 40px; --space-7: 56px; --space-8: 72px; --space-9: 112px;

  --fall: 900ms;                         /* the reveal */
  --quick: 160ms;                        /* panels, page changes */
  --ease: cubic-bezier(.2, .7, .2, 1);
  --radius: 0;
}
```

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

Budget: 4.5 for text, 3 for control edges and large text. Lock the text rows with a unit test that reads the CSS file.

## Type

- **Besley** (variable, 400-900) for headings, the big number and project questions. It is modelled on Clarendon, the slab serif from Robert Besley's foundry in the 1840s. Its heavy, open numerals hold up at large sizes.
- **Atkinson Hyperlegible Next** (variable, 200-800) for everything else. It was drawn for low-vision readers, so 1, l and I cannot be confused, and this site is full of numbers.
- Both are under the SIL Open Font License, not this repo's licence. Keep each `OFL.txt` beside its font. The latin files are in `prototypes/assets/fonts` (37 KB and 33 KB). Self-host them, preload both, and give each a metric-matched fallback so that the swap does not move the page. The Astro Fonts API does this.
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
| Label, button | 17 | 18 | 1.4 | Atkinson 650 | 0 |
| Caption | 16 | 17 | 1.5 | Atkinson 400 | 0 |

Sizes between the two widths come from `clamp()`. Body text runs to 58 characters at most. Headings use `text-wrap: balance`. Sentence case everywhere. No text under 15 px.

## Grid

- **Phone (up to 599 px):** one column, 20 px side margins. This is the design; the others are adaptations of it.
- **Tablet (600-899 px):** one column, 40 px margins (the prototype keeps 20), text capped at 58 characters, evidence at full width.
- **Desktop (900 px and up):** 1240 px maximum. Two columns, 5fr and 7fr, with a 72 px gap. Words on the left, evidence on the right. Rows and charts may span both. The three chart pairs sit side by side only from 1200 px; below that they stack.
- **Below 360 px:** bar labels narrow to 5.4em. Nothing scrolls sideways at 320 px.
- Everything aligns left. Nothing is centred except button text on phones.

## Site map

| Route | Page |
|---|---|
| `/` | Home |
| `/work/secuspark`, `/work/kinetomo`, `/work/agentic-swarm`, `/work/tool-servers`, `/work/fieldliaison`, `/work/cpr-metro`, `/work/back-tester` | One page per main project |
| `/404` | Not found |

Seven project pages give each project a link that Pawel can send to someone. The current single page has no way to do that. Old hash links (`#about`, `#experience`, `#projects`, `#contact`) keep working on the home page.

## Home, section by section (phone first)

### 1. Header

- Phone: name on the left, "Work", "Results" and "Email" on the right, 56 px high. All three fit at 320 px, so there is no menu button and no mobile menu. "Work" goes to the project on the home page, "Results" to the list of questions. On a project page both links go to those places on `/`.
- Desktop: the same, 1240 px wide.
- It scrolls away with the page. A skip link comes first in the tab order.
- States: links are underlined at 1 px; hover makes the line 3 px; focus is a 3 px cobalt outline with a 3 px offset; the current page has `aria-current` and no underline.

### 2. Call one (the hero)

Order on a phone: headline, one line about Pawel, question, field, number and label, slider, button. All of it fits in 390 × 844 before and after the reveal. A phone browser's own bars take part of that height, so also test at 390 × 700: there, the slider and the button must be reachable with one short scroll.

On desktop the headline and the line about Pawel take the left column; everything else takes the right.

**Component: `CallIt`**

| State | What shows |
|---|---|
| Asking | Field filled with yellow up to the guess. Number, "your guess" on yellow, slider, "Show the result" |
| Dragging | Field, number and slider move together. The field accepts a press or drag as well |
| Revealing | Yellow squares past the real value fall off the field, last ones first, in 900 ms. The button has `aria-disabled` and ignores presses, so a double-click can't skip the answer and keyboard focus stays put |
| Shown | Field in cobalt at the real value. "measured" on cobalt. The slider's place is taken by the verdict: one Besley line, then what it means and what the visitor said. The button reads "Call another one" |
| Shown, tiny value | If the real value is under 2% of the total, one square is framed in cobalt in the middle of the field. A note in the code says its position means nothing |
| Next question | Focus moves to the slider, whose label is the new question |
| Last question | The button reads "Start again" |
| Exact guess | The verdict begins "You called it." |
| Guess at or below the answer | Nothing falls; the field goes straight to cobalt |
| No JavaScript | Question and answer as plain text, no slider |

Three questions, in this order:

1. CyberCane, 1 of 1,565 phishing emails. The worst result goes first. Always say that the test covered only the fixed rules and that the AI step was never scored.
2. agentic-swarm, 20% to 77%. A good result, with the note that a Claude model graded written programs and no live runs were tested.
3. Kinetomo, 0 of 3 videos. A loss, and what changed after it.

The field is one `<canvas>`, hidden from assistive technology. The slider is a real `<input type="range">` labelled by the question, with `aria-valuetext`. The verdict is a polite live region. Arrow keys, Page Up, Page Down, Home and End work because the input is native. Question data lives in one typed file, and each entry requires `source`, `date` and `limits` fields.

### 3. One project in full

Kinetomo, on the sheet colour, as built in the prototype: question, state line, lead paragraph, screenshot, three pairs of bars, "How this was measured". The third pair shows Kinetomo losing and says so. Add a link at the end to the project page: "Read about Kinetomo". The prototype doesn't have it.

**Component: `BarPair`.** Two bars with a printed value each, in three columns: label, bar, value. The value has its own column so that it can never run off the screen. It has no interactive states. Within a pair both bars share one scale that starts at zero. Pawel's system is cobalt because it was measured; the comparison is grey. Which direction is better is stated once, in the panel.

**Component: `Measured`.** A native `<details>`. Closed: a 56 px row with a plus sign. Open: a minus sign and three answers, "What was tested", "What it can't tell you" and "What happened before". On desktop the answers sit in three columns. It opens instantly with no height animation. When printed it is open.

### 4. Questions the other projects answer

Six ruled rows, in the order below. The prototype shows four of them. Question in Besley, then name and state in secondary text. The whole row is the link and at least 64 px high. On desktop the two parts sit in 7fr and 5fr columns. Hover and focus underline the question. No thumbnails.

| Project | Question |
|---|---|
| SecuSpark | What breaks when two players answer at the same moment? |
| agentic-swarm | What happens when one agent hangs and nobody notices? |
| Crude-oil back-tester | Is a 21,289% return ever real? |
| Public tool servers | How does a coding agent learn the right package name? |
| FieldLiaison | Can a CRM keep saving when the signal drops? |
| CPR Metro | How much of a slow home page can you win back? |

### 5. Smaller projects

Ten ruled rows: name in Besley, one line of text, one link. A row opens to the full description from `COPY.md` with a native `<details>`. The category filter and "Show more" go away: ten rows are quicker to scan than to filter.

### 6. Where I've worked

Four entries in one list, newest first. Each has company, title, dates and text, all visible. The tabs go away, because on a phone they hide three of the four jobs. On desktop, dates and company take the left column.

### 7. About

The four paragraphs from `COPY.md`, at 58 characters. The portrait file is about 249 × 270 px, so show it no wider than 125 CSS px on phones and desktop until Pawel supplies a larger one. Tools are one sentence, not a grid of labels.

### 8. Contact and footer

Heading "Get in touch", one sentence, and the email address in Besley at section-heading size as a `mailto:` link, with a "Copy address" button beside it. After a press the button reads "Copied" for two seconds and announces it. GitHub and LinkedIn are text links. The template credit to Brittany Chiang stays in the README and footer until this layout replaces hers. After that, ask Pawel before removing it.

## Project page template

Phone order. Desktop uses the same 5fr and 7fr grid.

1. **Question** as h1, then a state line: name, state in words, date of the latest number.
2. **What it is**: the description from `COPY.md`.
3. **Evidence**: one block, chosen from the table below.
4. **What went wrong**: heading and text. The public copy has this for SecuSpark, Kinetomo, agentic-swarm and the back-tester. Leave the section out for the tool servers, FieldLiaison and CPR Metro until Pawel supplies something. Do not invent one.
5. **How this was measured**: the `Measured` panel, when the page has numbers.
6. **Built with** as one sentence, then links: site, code.
7. **Next question**: the next row from the home list.

| Project | Evidence block |
|---|---|
| Kinetomo | The three bar pairs, plus export time 556 to 88 seconds for a 25-minute video with 237 cuts |
| SecuSpark | A two-player duel the visitor runs with both buttons. Pressing them together shows both answers reading old state, then the same press with the lock. Labelled "A small re-creation, not the real game" |
| agentic-swarm | The simulation from `bench.html`: 24 agents, one set to hang, "All at once" and "In waves". Then four bar pairs: 30 to 94, 22 to 92, 19 to 89, 20 to 77 |
| Back-tester | Two numbers, 21,289% struck through and -152%, with a drawing of mixed contract months. Say that the loss limits were off, or a loss above 100% looks like another bug |
| Tool servers | The first handshake as a short annotated exchange, with the "unverified" mark explained. Use only text that is in the public documentation |
| FieldLiaison | Screenshot. If Pawel approves it, add the count he corrected in August 2026 |
| CPR Metro | Screenshot and one bar pair: blocking time 430 to 190 ms (June 2026) |

`BarPair`, `Measured`, `Shot` (a `<figure>` with a picture and a caption, no states) and `CallIt` are the only shared components with their own styles.

The 404 page has the header, one sentence and a link to the home page. Rows, buttons and links are plain elements.

## Controls

| Control | Rest | Hover | Pressed | Focus | Disabled |
|---|---|---|---|---|---|
| Primary button | ink, white text, 52 px high, full width on phones | `--ink-hover` | moves down 2 px | cobalt outline | 45% opacity, during the reveal only |
| Secondary button | page colour, 1 px `--edge` border, 48 px high | border 2 px, no size change | moves down 2 px | cobalt outline | not used |
| Slider | 28 × 48 px thumb with ink border, 6 px track | same | grabbing cursor | cobalt outline | hidden after the reveal |
| Text link | 1 px underline | 3 px underline | same | cobalt outline | not used |

Targets are at least 44 × 44 px. Hover styles sit inside `@media (hover: hover)`.

## Motion

Two things move by design:

1. **The reveal.** 900 ms, once per answer, started by the visitor.
2. **Page changes.** Native cross-document view transitions, 160 ms cross-fade, with the project question travelling from its row to the page heading. Browsers without support change page normally.

Simulations on project pages move only after a press and have a stop button if they run longer than five seconds. Nothing animates on load or on scroll. There are no fade-ins, parallax, custom cursors or smooth-scroll libraries.

**Reduced motion** (`prefers-reduced-motion: reduce`): the field goes straight to the result, page changes are instant, `scroll-behavior` is `auto`, and simulations jump between their named steps. The content is the same. Write the view transition rule inside `prefers-reduced-motion: no-preference`, so that off is the default.

## Images

- Sources: `public/projects/` on this branch, plus any later stills that Pawel has cleared for the public site.
- Show screenshots straight, uncropped where they can be read, with no browser frame, tilt, shadow or tint.
- **On phones a full desktop screenshot cannot be read.** Give each one a phone crop of the part the text is about (for Kinetomo, the timeline: `prototypes/assets/kinetomo-timeline.webp`) with `<picture>`. The caption says what is shown and when.
- AVIF with WebP fallback, widths 390, 780, 1200 and 1600, with `width` and `height` set. Lazy-load everything below the first screen.
- Alt text comes from `COPY.md`. Captions add the date, not a second description.
- **Do not show SecuSpark exam questions.** Use the inventory screenshot.
- **CPR Metro:** use the cropped card, not the whole home page.
- Projects without a picture do not get a placeholder.
- Share images: one per page, 1200 × 630, drawn at build time. The question in Besley on the page colour, with the field behind it. No yellow or cobalt unless a guess or a measurement is shown.

## The chatbot: retire it

Remove the floating button, the panel, the API route, `chatbotData.ts` and `responseEngine.ts`.

- A site that says "I measure whether AI works" should not greet people with an AI feature nobody has measured.
- With one question per project and all jobs visible, its four starter questions are answered on the page.
- It needs a server and a paid API to answer what the page already says.
- Without it, the site needs no server and no React, and visitors download less.

It can come back when it has a score: a fixed set of at least 50 questions, answers graded, the result and its date printed beside the box. That would make a good fourth question for the hero. Any version that comes back needs a rate limit per address, a monthly spending cap at the provider, and `process.env` or `astro:env` for the key. From Astro 6 on, `import.meta.env` values are written into the build, so a key must never be read from there.

## Stack

Stay on Astro. Nothing a visitor would notice improves by moving.

- Upgrade 5.14 to the current major, 7.x. Checked 30 December 2026: `astro` 7.5.5, `@astrojs/sitemap` 3.7.8, `tailwindcss` and `@tailwindcss/vite` 4.3.5. It needs Node 22.23.4 or later. The upgrade itself has not been run. Read the version 6 and 7 upgrade guides first, and check the versions again.
- Static output. If the chatbot stays, use the Vercel adapter with `prerender = false` on its route only.
- Remove React, `react-dom` and `@astrojs/react`. `CallIt` and the simulations are small custom elements in TypeScript, loaded only on pages that use them.
- Tailwind is optional. The tokens above are plain CSS, and the prototype needs about 150 lines. Pick one approach and use it throughout; the recommendation is Astro scoped styles plus one token file.
- Data stays in `src/data/*.ts` as the single source for pages, metadata, structured data and share images. Add `question`, `state`, `wentWrong` and `measurements[]` (value, unit, date, test, limits) to the project type. A missing date is a type error.
- Keep `npm run check:copy` in the build pipeline. It looks for `/projects/...` image paths, so update that part if images move to Astro's image pipeline.

## Performance budget

| Measure | Budget, phone, 4G throttling |
|---|---|
| Largest Contentful Paint | 1.5 s (the headline, not an image) |
| Interaction to Next Paint | 100 ms, slider drag included |
| Cumulative Layout Shift | 0.02 |
| JavaScript, home page | 12 KB compressed |
| Fonts | 75 KB, two files |
| Home page, first load | 250 KB before lazy images |
| Field redraw at 1,565 squares | under 8 ms a frame on a mid-range phone |

Core Web Vitals call 2.5 s, 200 ms and 0.1 good. These budgets are tighter because the page is mostly text.

## Acceptance checks

1. At 320, 360, 390, 430, 768, 1024, 1440 and 1920 px: no sideways scroll, no overlapping text, no target under 44 px.
2. At 390 × 844 the hero fits before and after each of the three reveals.
3. The hero works by keyboard alone, and a screen reader announces the question, the guess and the verdict.
4. With JavaScript off, all of the page's text from `COPY.md` is readable, including the answer to the first question. The last section of `COPY.md` lists what the new design drops.
5. With reduced motion on, no animation runs.
6. Contrast test green; axe finds nothing serious.
7. Yellow and cobalt appear only where rule 1 allows. Search the CSS.
8. Every number on the page has a date in the same sentence, caption or panel.
9. Budgets met on the Vercel preview, with the median of five runs.
10. `npm run build` and `npm run check:copy` pass, and all links return the right page, not only a 200.

## What the prototypes were checked for

At 320, 390, 900, 1024, 1200 and 1440 px: no sideways scroll. At 390 and 1440 px: no target under 44 px and no console errors. With reduced motion: no running animation. By keyboard: every control is reached and has a visible outline. With JavaScript off: the text is readable. Text contrast passes 4.5 (3 for large text). They were checked in desktop Chrome with phone-sized windows, not on a real phone, in Safari or with a screen reader. That is the rebuild's job.
