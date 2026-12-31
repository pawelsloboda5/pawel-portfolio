# Site copy

Every string on the site, written on 30 December 2026. The site renders these from `src/data/` and its components, so change a string there first. The last section holds the strings the new design adds.

Numbers keep their dates. "Built", "live" and "used by people" are separate claims: this file only makes the ones that can be shown.

## Page title and description

- Title: Pawel Sloboda | AI systems engineer
- Description (162 characters): I build AI systems and developer tools, then measure whether they work. Senior AI Systems Engineer at ChainIT, and maker of SecuSpark, Kinetomo and agentic-swarm.
- Share image alt text: Logo: the letters PS between code brackets, in purple on black.

## Header and menu

- Skip link: Skip to content
- Links: About, Experience, Projects, Contact
- Mobile menu: the same four links, plus the AI assistant
- There is no Resume link. It returns when Pawel supplies a current resume.

## Hero

- Greeting: Hi, I’m
- Name: Pawel Sloboda
- Headline: I build AI systems, then I measure whether they work.
- Intro: I’m a Senior AI Systems Engineer at ChainIT. My own projects include SecuSpark, a study game for IT certifications, and Kinetomo, a video editor that people and AI agents can both drive. When a test says I was wrong, I write that down too. Some of those results are on this page.
- Button: See what I’ve built

## About me

I write software by directing AI coding agents, mostly Claude Code, Codex and Cursor, and I do it at high volume. The agents are fast, and they sound sure of themselves when they’re wrong. So I set the design and the rules, build the checks, and review what comes back.

My own results get the same treatment. In January 2026 a 21,289% trading return turned out to be a bad data file. In December 2026 my video editor lost its first test to plain Claude, which finished three videos out of three. Mine finished none.

I started in Scratch and Stencyl, then moved to HTML5 and JavaScript. As a young teenager I published browser games on Kongregate, where they were played tens of thousands of times. I came back to coding in 2022, while I studied computer technology at Bowie State University (B.S., 3.5 GPA) and played college football.

I speak English and Polish. I’m a US citizen, and I previously held a DoD Public Trust determination (not active). I also hold two Microsoft certifications, AZ-900 and AI-900.

Tools behind the work on this page: TypeScript and React; Next.js and Astro; Python and FastAPI; PostgreSQL and Supabase; OpenAI and Claude; Tool servers for AI agents (MCP); Cloudflare Workers; Playwright tests and TLA+ models.

Portrait alt text: Pawel Sloboda in a black polo shirt, in front of a grey wall with a strip of green light.

## Where I’ve worked

### ChainIT

Senior AI Systems Engineer. April 2026 - Present. Remote. https://chainit.com

- I build and run AI systems and developer tools for a company that works on identity, age verification and digital agreements.
- Two of those tools are public: servers that a customer’s AI coding agent can connect to without a login. They’re described under “What I’ve built”.

### FreemanFiling

Lead Developer (contract). December 2025 - March 2026. Remote.

- Contract work for a client, together with other developers. The work belongs to the client, so the details stay off this page.

### Social Impact Enterprises

Full-Stack Engineer. Until November 2025.

- I worked on a public website that helped people look for free and low-cost health care around Washington, DC. The site is no longer online.

### National Defense University

Software Engineer (contract). March 2025 - June 2025.

- A short software contract at a university run by the Department of Defense.

## What I’ve built

### SecuSpark

A study game for IT certifications

SecuSpark turns certification study into a role-playing game you play in the browser. Right answers hurt the enemy and win gear, and questions you’ve faced come back later as flashcards. It has 7,547 questions in 332 practice exams across seven certifications (December 2026), plus live one-on-one duels. I’m the founder and lead engineer. A second team member led the wide-screen redesign of the hub, campaign and inventory pages.

- Short version (phones and the chatbot): Certification study as a role-playing game in the browser. 7,547 questions, 332 practice exams and seven certifications (December 2026), plus live one-on-one duels. I’m the founder and lead engineer, with a second team member.
- Results and lessons, not on the page yet:
  - Live duels sometimes never finished, because two answers landing almost together both read old state. One database function now locks, checks, scores and advances the round.
  - Checkout failed silently for a week after a provider key expired. Every failed checkout now raises an alert, and a health check runs every hour.
  - 21,466 automated tests passed on the release of 2 December 2026.
- Features, not on the page yet:
  - Battles where answer speed changes the damage
  - Live and leave-a-challenge duels with ranked seasons
  - Flashcards on a spaced-repetition schedule
  - A free tier and a paid Campaign Pass
- Built with: TypeScript, Next.js 16, React 19, Supabase, OpenAI, Playwright, TLA+
- Site: https://www.secuspark.com
- Code: not public
- Image: `/projects/secuspark-inventory.webp`. Alt text: The SecuSpark inventory: a blue slime character with four gear slots, beside a grid of items such as a Packet Slicer and a Rootkit Scythe.

### Kinetomo

A video editor that people and AI agents can both drive

Type a sentence in your terminal and the timeline rearranges itself while you watch. Every edit is logged with its author and can be undone, whether a person or an agent made it. In a December 2026 test on one synthetic talk, Kinetomo made a first cut in 49 seconds against 171 for plain Claude, and a small change in 15 against 31. Its caption timing was worse: 87 milliseconds off against 59. It’s a working Windows prototype and isn’t released.

- Short version (phones and the chatbot): Type a sentence in your terminal and the timeline rearranges itself while you watch. Every edit is logged with its author and can be undone, whether a person or an agent made it. A working Windows prototype, not released.
- Results and lessons, not on the page yet:
  - The first scoreboard, in December 2026, had plain Claude finishing 3 of 3 videos and Kinetomo finishing none. I re-ordered the plan around finishing a video, and two days later it could.
  - An export check compared 107,536 video frames across 110 exports and found none wrong (27 December 2026).
  - A 25-minute video with 237 cuts exports in 88 seconds, down from 556 (December 2026).
- Features, not on the page yet:
  - Imports, transcribes, cuts, captions and exports real recordings
  - 43 commands for AI agents (October 2026)
  - Every edit is saved to disk before it shows on screen
- Built with: Tauri, Rust, React, TypeScript, ffmpeg, Whisper, TLA+
- Site: none to link
- Code: not public
- Image: `/projects/kinetomo-editor.webp`. Alt text: The Kinetomo editor in September 2026: a media list, a preview showing a colour-bar test pattern, and a timeline with three video clips and one audio clip.

### agentic-swarm

A Claude Code plugin for running many agents at once

When one agent hangs, a large run can wait forever and never tell you. agentic-swarm teaches Claude Code to work in small waves, watch for stalls, resume, and name what’s missing from a partial result. In June 2026 four OpenAI models wrote scripts with and without it, and a Claude model graded how safe each script was: 94% against 30%, 92% against 22%, 89% against 19%, and 77% against 20%. No live runs were tested. I also tested its planning layer three times. It cost about five times as much and didn’t improve the results, so I narrowed the claim.

- Short version (phones and the chatbot): One hung agent can freeze a large run without telling you. This plugin teaches Claude Code to work in small waves, watch for stalls and resume. I tested its planning layer three times, found no gain in quality, and narrowed the claim.
- Results and lessons, not on the page yet:
  - The first test was flawed: one model’s answers were cut off, so the judge graded half-finished programs. I found it by reading the transcripts, fixed the limits and changed the judge.
- Features, not on the page yet:
  - Small waves with retries
  - A watchdog timer
  - Checkpoint and resume
  - MIT licence
- Built with: JavaScript, Python, Claude Code plugin, GitHub Actions
- Site: none to link
- Code: https://github.com/pawelsloboda5/agentic-swarm
- Image: none; the current layout shows a plain gradient

### Public tool servers for coding agents

Built at ChainIT, open without a login

Two servers that a customer’s AI coding agent can connect to. One helps it install ChainIT’s sign-in SDK. The correct package name arrives in the first handshake, and any documented path the server can’t prove is marked unverified. The other builds and checks files for Pactvera, ChainIT’s agreement and escrow product. Its checker has 44 rules (October 2026) and says where a mistake is and what to write instead. A colleague on the Pactvera team supplied example files and tested it.

- Short version (phones and the chatbot): Two servers that a customer’s AI coding agent can connect to. One helps it install ChainIT’s sign-in SDK. The other builds and checks files for Pactvera, ChainIT’s agreement and escrow product, and says where a mistake is and how to fix it.
- Features, not on the page yet:
  - No login on either server
  - The SDK server’s tools give the right package name, look up a symbol, search, and return a set of checked files
  - The Pactvera server stores nothing and calls no language model. Its page is https://pactvera-mcp.chainithub.com
- Built with: TypeScript, Model Context Protocol, Cloudflare Workers, Zod, Vitest
- Site: https://sdk.chainit.online/docs/mcp
- Code: not public
- Image: none; the current layout shows a plain gradient

### FieldLiaison

A phone-first CRM for clinical liaisons

Clinical liaisons spend the day driving between referral sources. FieldLiaison is a CRM I’ve worked on that plans the route, logs a visit at the door and keeps saving when the signal drops. Its public page lists 8.7 million provider records (December 2026).

- Short version (phones and the chatbot): A CRM I’ve worked on for clinical liaisons, who spend the day on the road. It plans the route, logs a visit at the door and keeps saving when the signal drops.
- Features, not on the page yet:
  - Route planning
  - Visit logging
  - Works without a signal
  - A provider directory
- Built with: Next.js, React, TypeScript, PostgreSQL
- Site: https://www.fieldliaison.com
- Code: not public
- Image: `/projects/fieldliaison-home.webp`. Alt text: The FieldLiaison homepage. The headline reads “You weren’t hired to do data entry. You were hired to sell.”

### CPR Metro

A website for an on-site CPR training company

CPR Metro teaches CPR and first aid at workplaces around Washington, DC. The site explains each class, covers the cities the company travels to and makes it simple to ask for a quote. I designed and built it, and left the owner a plain-English guide for changing the text. The June 2026 overhaul cut the home page’s blocking time from 430 to 190 milliseconds.

- Short version (phones and the chatbot): A site that explains each class, covers the cities the company travels to and makes it simple to ask for a quote. I designed and built it, and left the owner a guide for changing the text.
- Features, not on the page yet:
  - 140 pages in the sitemap (December 2026)
  - A browser test that checks the exact form data sent
- Built with: Next.js 16, React 19, Tailwind CSS 4, MDX, Playwright
- Site: https://www.cprmetro.org
- Code: not public
- Image: `/projects/cprmetro-card.webp`. Alt text: Part of the CPR Metro homepage: a white checklist card on navy. It lists certified courses, equipment brought to you, same-day cards and groups of 4 to 50 or more.

### Crude-oil back-tester

The 21,289% return that wasn’t real

A Python back-tester for micro crude-oil futures. In January 2026 one run reported a 21,289% return. The price file had several contract months mixed together, so the test was buying one contract and “selling” another. On clean data the same strategy lost 152%, more than the whole starting balance, with the loss limits switched off. I stopped at back-testing. The code is public.

- Short version (phones and the chatbot): In January 2026 one run reported a 21,289% return. The price file had several contract months mixed together. On clean data the same strategy lost 152%, more than the whole starting balance, with the loss limits switched off.
- Features, not on the page yet:
  - Stops, plus position sizing and loss limits you can switch on
  - HTML reports for each run
- Built with: Python, pandas, Numba, Plotly, Databento
- Site: none to link
- Code: https://github.com/pawelsloboda5/algo_trading_bot
- Image: none; the current layout shows a plain gradient

## Smaller projects

Filters: All, AI, Web apps, Data, Tools. Buttons: Show More, Show Less.

### Apicus

Shows an automation consultant what a workflow is worth. Draw it on a canvas, enter a few numbers, and get the return and a PDF report, with pricing models for Zapier, Make and n8n. Another contributor made two commits to the April 2025 version.

- Filter: Web apps
- Built with: Next.js 15, React Flow, Azure OpenAI, Cosmos DB
- Code: https://github.com/pawelsloboda5/apicus-mvp-1

### USIDLaws

A public reference for US ID and age-verification law, state by state. I built the platform it runs on. A teammate at ChainIT designed how it looks, built the state pages and has led the site since late August 2026.

- Filter: Web apps
- Built with: Next.js 16, Cloudflare Workers, D1, Drizzle
- Link: https://usidlaws.com

### CyberCane

A phishing filter for health clinics, built in 22 hours at a September 2025 hackathon. I led the team of three. It checks each message against fixed rules, then shows the closest known attack beside its verdict. It’s a prototype. The one saved evaluation tested only the rules: they caught 1 of 1,565 phishing emails and marked 71 for review. The AI step was never scored.

- Filter: AI
- Built with: Next.js, FastAPI, PostgreSQL, pgvector, OpenAI
- Link: https://www.loom.com/share/bbf84dcad8484863bbf4febc4674518b
- Code: https://github.com/pawelsloboda5/UMBC-hackathon

### NPI Lookup

A tool server that lets an AI agent look up and check US health providers in the federal registry. Written in July 2025, and my first public Model Context Protocol server.

- Filter: AI
- Built with: Python, Model Context Protocol, Pydantic, RapidFuzz
- Code: https://github.com/pawelsloboda5/NPI_Lookup_MCP_Server

### Healthcare Cost Navigator

Ask in plain English what a procedure costs at US hospitals and get an answer from public Medicare data. The model’s SQL goes through a read-only safety check before it runs. The hosted demo’s server is off, so the link goes to the code.

- Filter: AI
- Built with: Python, FastAPI, PostgreSQL, PostGIS, pgvector, SQLGlot
- Code: https://github.com/pawelsloboda5/Healthcare-Cost-Navigator

### FATS

An applicant tracking system for applicants: it ranks the jobs, not you. A Claude skill that scores postings against your profile and drafts a resume for the ones you pick. A script flags numbers, skills, schools and certificates that aren’t in your profile, so you can check them before saving.

- Filter: Tools
- Built with: Python, Claude skill
- Code: https://github.com/pawelsloboda5/fats

### Founder dashboard

A private dashboard that reads seven sources of SecuSpark data and shows where they disagree. Every percentage carries its raw count. A source that fails shows as a red block, never as a zero.

- Filter: Tools
- Built with: TypeScript, Next.js, React, Vercel

### FFmpeg, a small fork

Threads shared one flag in FFmpeg’s report writer, so log lines sometimes lost their prefix. My fork adds a lock, and a recipe that builds the Windows version twice and fails unless both copies are identical. It’s only in my fork. FFmpeg itself doesn’t have it.

- Filter: Tools
- Built with: C, Docker
- Code: https://github.com/pawelsloboda5/FFmpeg/tree/engine/43dbc011fa

### CalWORKs analysis

Uses Census survey data on 167,262 California households to estimate who qualifies for the state’s cash aid. An early version dropped households with no income before the test ran. I fixed that and added a check for it (2024).

- Filter: Data
- Built with: Python, pandas, Census PUMS
- Code: https://github.com/pawelsloboda5/calworks-analysis

### SaaS pricing extraction

Finds a product’s official pricing page and turns the plans, limits and usage prices into typed records. It flags hidden prices and repairs broken model output. Part of the work behind Apicus.

- Filter: Data
- Built with: Python, OpenAI
- Code: https://github.com/pawelsloboda5/Datamine_pricing_data

## Get in touch

Ask me about anything on this page, or send me a problem you’re stuck on. Email is the best way to reach me.

pawelsloboda5@gmail.com

## Fork this site

The code for this site is public. You can fork it for your own portfolio or to learn from, but not for commercial use. The layout is based on Brittany Chiang’s portfolio, so please credit both of us.

Why Astro? Most of this page never changes, so Astro sends it as plain HTML. JavaScript is added for the animations, the project filter and the chatbot.

Labels: Astro 5, React 19, TypeScript, Tailwind CSS 4. Button: View on GitHub

## Footer

- Built by Pawel Sloboda
- © (current year) Pawel Sloboda. Layout based on Brittany Chiang’s portfolio. The code is public, for personal and educational use.
- GitHub: https://github.com/pawelsloboda5
- LinkedIn: https://www.linkedin.com/in/pawel-sloboda-383181216/

## AI assistant

- Speech bubble: Ask me about Pawel’s projects or work history.
- Heading above the starters: Some places to start:
- Welcome message: I’m an AI assistant, not Pawel. I answer from the notes behind this site: his projects, his work history and how to reach him.

Starters, each with the answer given when the model can’t be reached:

**Projects**: “What have you built?”

> The main ones:  
> SecuSpark: A study game for IT certifications  
> Kinetomo: A video editor that people and AI agents can both drive  
> agentic-swarm: A Claude Code plugin for running many agents at once  
> Public tool servers for coding agents: Built at ChainIT, open without a login  
> FieldLiaison: A phone-first CRM for clinical liaisons  
> CPR Metro: A website for an on-site CPR training company  
> Crude-oil back-tester: The 21,289% return that wasn’t real  
> There are 10 smaller ones too. Which one do you want to know about?  

**A wrong result**: “Tell me about a result that turned out to be wrong”

> In Pawel’s words: “My own results get the same treatment. In January 2026 a 21,289% trading return turned out to be a bad data file. In December 2026 my video editor lost its first test to plain Claude, which finished three videos out of three. Mine finished none.” The back-tester entry on this page has more on the first one.  

**Work history**: “Where have you worked?”

> Senior AI Systems Engineer, ChainIT (April 2026 - Present)  
> Lead Developer (contract), FreemanFiling (December 2025 - March 2026)  
> Full-Stack Engineer, Social Impact Enterprises (Until November 2025)  
> Software Engineer (contract), National Defense University (March 2025 - June 2025)  
> Which one do you want to know about?  

**Contact**: “How can I contact you?”

> Email is the best way to reach Pawel: pawelsloboda5@gmail.com  
> LinkedIn: https://www.linkedin.com/in/pawel-sloboda-383181216/  
> GitHub: https://github.com/pawelsloboda5  

Other fallback answers:

**“Do you have a resume?”**

> There’s no resume on the site right now. Email Pawel and ask for one: pawelsloboda5@gmail.com  

**“hello”**

> Hello. Ask me about Pawel’s projects, his work history or how to reach him.  

**“What skills do you have?”**

> Tools behind the work on this page: TypeScript and React, Next.js and Astro, Python and FastAPI, PostgreSQL and Supabase, OpenAI and Claude, Tool servers for AI agents (MCP), Cloudflare Workers, Playwright tests and TLA+ models.  

**“What is the weather?”**

> I don’t have an answer for that. I know about Pawel’s projects and work history. For anything else, email him: pawelsloboda5@gmail.com  

Project and job answers quote the short version above, word for word, after “In Pawel’s words:”. The model gets the same data files and is told to say it doesn’t know when the answer isn’t in them.

## Strings for the new design

These are not on the site yet. The rebuild needs them, and the prototype uses most of them. They repeat facts from the sections above.

**The hero**

- Line about Pawel: I’m a Senior AI Systems Engineer at ChainIT. Before you read my results, call one.
- Labels: your guess; measured
- Buttons: Show the result; Call another one; Start again
- Exact guess, placed before the verdict: You called it.
- Any other guess, placed after it: You said (guess).

| Question | Verdict | Explanation |
|---|---|---|
| In 2025 my hackathon team built a phishing filter in 22 hours. We saved one test of its rules, on 1,565 phishing emails. How many did they catch? | They caught 1. | They marked 71 more for review and passed the rest. We never scored the AI step. I’d rather tell you than leave it out. |
| Four AI models wrote programs that run many agents at once. One model’s programs scored 20% for safety. What did it score with my plugin, agentic-swarm? | 77%, up from 20%. | The other three went from 30 to 94, 22 to 92 and 19 to 89 (June 2026). A Claude model graded the written programs. No live runs were tested. |
| December 2026, first scoreboard. Plain Claude finished 3 of 3 videos. How many did Kinetomo, the video editor I built, finish? | None. | I re-ordered the plan around finishing a video. Two days later it could. |

**Project questions and state lines**

| Project | Question | State |
|---|---|---|
| Kinetomo | Can an AI edit a video faster with its own editor? | A working Windows prototype, not released |
| SecuSpark | What breaks when two players answer at the same moment? | Live, free to start |
| agentic-swarm | What happens when one agent hangs and nobody notices? | Public code |
| Crude-oil back-tester | Is a 21,289% return ever real? | Public code, back-testing only |
| Public tool servers | How does a coding agent learn the right package name? | Live, no login |
| FieldLiaison | Can a CRM keep saving when the signal drops? | Live |
| CPR Metro | How much of a slow home page can you win back? | Live |

**How this was measured (Kinetomo)**

- What was tested: One synthetic talk, in December 2026. Shorter bars are better in all three charts.
- What it can’t tell you: How it does on real footage, or on more than one video.
- What happened before: In the first scoreboard, plain Claude finished 3 of 3 videos and Kinetomo finished none. Two days later it could finish one.

**Controls and headings**

- Headings: Questions the other projects answer; What went wrong; Next question
- Links and buttons: Read about (project); Copy address; Copied; Stop
- Page not found: There’s no page here. The projects are on the home page.

**Dropped by the new design**

- The hero greeting, the longer hero intro and “See what I’ve built”
- The project filter labels, “Show More” and “Show Less”
- The “Fork this site” section, apart from the credit in the footer
- Everything under “AI assistant”, if the assistant is retired
