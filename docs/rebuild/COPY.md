# Site copy

Every string on the site. `tests/copy-doc.test.ts` writes this file from `src/data/`, and `npm test` fails when it is out of date, so change a string in the data first and then run `npx vitest run -u`.

Numbers keep their dates. “Built”, “live” and “used by people” are separate claims: this file only makes the ones that can be shown.

## Page title and description

- Title: Pawel Sloboda | AI systems engineer
- Description (162 characters): I build AI systems and developer tools, then measure whether they work. Senior AI Systems Engineer at ChainIT, and maker of SecuSpark, Kinetomo and agentic-swarm.
- Share image alt text: The sentence “I build AI systems, then I measure whether they work.” in large dark letters over rows of small grey squares, with “Pawel Sloboda” and “pawelbuilds.com” under them.

## Header

- Skip link: Skip to content
- Home page: “Pawel Sloboda” on the left; links Work, Results, Email
- Other pages: “Pawel Sloboda”, linked to the home page; the same three links, pointing at the home page

## Home page

### Call one

- Headline: I build AI systems, then I measure whether they work.
- Under it: I’m a Senior AI Systems Engineer at ChainIT. Before you read my results, call one.
- Labels beside the number: “your guess”, then “measured”
- Button: “Show the result”, then “Call another one”, and “Start again” after the last question
- The answer starts with what the visitor said, for example “You said 50%.” An exact guess starts with “You called it.” instead.

The questions, in order. With script off all three are on the page as plain text, each with its answer.

**1. agentic-swarm**

- Question: In June 2026 four AI models wrote programs that run many agents at once. One scored 20% for safety. What did it score with my plugin, agentic-swarm?
- Answer: **77%, up from 20%.** The other three went from 30 to 94, 22 to 92 and 19 to 89. A Claude model graded the written programs. No live runs were tested.
- Slider: 0 to 100%, starting at 50%

**2. Kinetomo**

- Question: December 2026, first scoreboard. Plain Claude finished 3 of 3 videos. How many did Kinetomo, the video editor I built, finish?
- Answer: **None.** I re-ordered the plan around finishing a video. Two days later it could finish one.
- Slider: 0 to 3, starting at 2

**3. CyberCane**

- Question: In September 2025 my hackathon team built a phishing filter in 22 hours. We saved one test of its rules, on 1,565 phishing emails. How many did they catch?
- Answer: **They caught 1.** They marked 71 more for review and passed the rest. The test covered only the fixed rules. We never scored the AI step.
- Slider: 0 to 1,565, starting at 780

Under the game, a panel that opens: “How these three were measured”. It is there with script off and it prints open.

- **agentic-swarm, June 2026.** Four OpenAI models wrote scripts with and without the plugin, and a Claude model graded how safe each script was. A model graded written programs. No live runs were tested.
- **Kinetomo, December 2026.** The first scoreboard, on which plain Claude finished 3 of 3 videos. One scoreboard of three videos.
- **CyberCane, September 2025.** The one saved evaluation of the filter’s fixed rules. Only the fixed rules were tested. The AI step was never scored.

### One project in full

- Question: Can an AI edit a video faster with its own editor?
- Under it: Kinetomo. A working Windows prototype, not released. Numbers from December 2026.
- Line: A video editor that people and AI agents can both drive. Type a sentence in your terminal and the timeline rearranges itself while you watch.
- Picture caption: The editor in September 2026, with test footage loaded.
- The three pairs of bars and “How this was measured”, as on its page
- Link: Read about Kinetomo

### Questions the other projects answer

- What breaks when two players answer at the same moment? SecuSpark. Live, free to start. Numbers from December 2026.
- What happens when one agent hangs and nobody notices? agentic-swarm. Public code. Numbers from June 2026.
- Is a 21,289% return ever real? Crude-oil back-tester. Public code, back-testing only. Numbers from January 2026.
- How does a coding agent learn the right package name? Public tool servers. Live, no login. Numbers from October 2026.
- Can a CRM keep saving when the signal drops? FieldLiaison. Live. Numbers from December 2026.
- How much of a slow home page can you win back? CPR Metro. Live. Numbers from June 2026.

### Smaller projects

Each row shows the name and the first sentence. It opens to the rest.

**Cackpot.** Cackpot is a street-heist game for Windows, in development. The server judges every shot, and police respond to what you do. I write the rules and make the design decisions. AI coding agents build it under tests I set. It isn’t released and has no players yet.

**Seekle.** Seekle is a sales-lead tool. AI agents read public posts and listings for signs that a company is ready to buy, and your votes on a few leads steer the next search. I led development. Two other people also wrote code. Its site is live.

- Link: https://www.seekleai.com

**MissionIndex.** MissionIndex is a demo I built in four days in March 2026. You ask one question, and it decides whether the answer is in a table or a document, then replies with a citation. It runs on demo data.

**Apicus.** Shows an automation consultant what a workflow is worth. Draw it on a canvas, enter a few numbers, and get the return and a PDF report, with pricing models for Zapier, Make and n8n. Another contributor made two commits to the April 2025 version. The code is public.

- Built with Next.js 15, React Flow, Azure OpenAI, Cosmos DB.
- Code on GitHub (a screen reader hears “Code on GitHub, Apicus”): https://github.com/pawelsloboda5/apicus-mvp-1

**USIDLaws.** A public reference for US ID and age-verification law, state by state. I built the platform it runs on. A teammate at ChainIT designed how it looks, built the state pages and has led the site since late August 2026.

- Built with Next.js 16, Cloudflare Workers, D1, Drizzle.
- Link: https://usidlaws.com

**CyberCane.** A phishing filter for health clinics, built in 22 hours at a September 2025 hackathon. I led the team of three. It checks each message against fixed rules, then shows the closest known attack beside its verdict. It’s a prototype. The one saved evaluation, from September 2025, tested only the rules: they caught 1 of 1,565 phishing emails and marked 71 for review. The AI step was never scored.

- Built with Next.js, FastAPI, PostgreSQL, pgvector, OpenAI.
- Link: https://www.loom.com/share/bbf84dcad8484863bbf4febc4674518b
- Code on GitHub (a screen reader hears “Code on GitHub, CyberCane”): https://github.com/pawelsloboda5/UMBC-hackathon

**NPI Lookup.** A tool server that lets an AI agent look up and check US health providers in the federal registry. Written in July 2025, and my first public Model Context Protocol server. The code is public.

- Built with Python, Model Context Protocol, Pydantic, RapidFuzz.
- Code on GitHub (a screen reader hears “Code on GitHub, NPI Lookup”): https://github.com/pawelsloboda5/NPI_Lookup_MCP_Server

**Healthcare Cost Navigator.** Ask in plain English what a procedure costs at US hospitals and get an answer from public Medicare data. The model’s SQL goes through a read-only safety check before it runs. The hosted demo’s server is off, so the link goes to the code.

- Built with Python, FastAPI, PostgreSQL, PostGIS, pgvector, SQLGlot.
- Code on GitHub (a screen reader hears “Code on GitHub, Healthcare Cost Navigator”): https://github.com/pawelsloboda5/Healthcare-Cost-Navigator

**FATS.** An applicant tracking system for applicants: it ranks the jobs, not you. A Claude skill that scores postings against your profile and drafts a resume for the ones you pick. A script flags numbers, skills, schools and certificates that aren’t in your profile, so you can check them before saving. The code is public.

- Built with Python, Claude skill.
- Code on GitHub (a screen reader hears “Code on GitHub, FATS”): https://github.com/pawelsloboda5/fats

**Founder dashboard.** A private dashboard that reads seven sources of SecuSpark data (September 2026) and shows where they disagree. Every percentage carries its raw count. A source that fails shows as a red block, never as a zero.

- Built with TypeScript, Next.js, React, Vercel.

**FFmpeg, a small fork.** Threads shared one flag in FFmpeg’s report writer, so log lines sometimes lost their prefix. My fork adds a lock, and a recipe that builds the Windows version twice and fails unless both copies are identical. It’s only in my fork. FFmpeg itself doesn’t have it.

- Built with C, Docker.
- Code on GitHub (a screen reader hears “Code on GitHub, FFmpeg, a small fork”): https://github.com/pawelsloboda5/FFmpeg/tree/engine/43dbc011fa

**CalWORKs analysis.** Uses Census survey data on 167,262 California households to estimate who qualifies for the state’s cash aid (2024). An early version dropped households with no income before the test ran. I fixed that and added a check for it. The code is public.

- Built with Python, pandas, Census PUMS.
- Code on GitHub (a screen reader hears “Code on GitHub, CalWORKs analysis”): https://github.com/pawelsloboda5/calworks-analysis

**SaaS pricing extraction.** Finds a product’s official pricing page and turns the plans, limits and usage prices into typed records. It flags hidden prices and repairs broken model output. Part of the work behind Apicus. The code is public.

- Built with Python, OpenAI.
- Code on GitHub (a screen reader hears “Code on GitHub, SaaS pricing extraction”): https://github.com/pawelsloboda5/Datamine_pricing_data

### Where I’ve worked

**ChainIT.** Senior AI Systems Engineer. April 2026 - Present, Remote.

I build and run AI systems and developer tools for a company that works on identity, age verification and digital agreements.

Two of those tools are public: servers that a customer’s AI coding agent can connect to without a login.

- Links: Read about my work at ChainIT; The two public servers

**FreemanFiling.** Lead Developer (contract). December 2025 - March 2026, Remote.

I led development of a product that asks Medicaid questions in plain language, reads uploaded documents and saves progress at every step. A browser agent then fills in the state’s own website. In the California version it stops at review and signature, so a person sends the application. I wrote 96% of the commits in the product repository. A second developer wrote the rest.

**Social Impact Enterprises.** Full-Stack Engineer (contract). Until November 2025.

I built a public website, and its AI assistant, for people looking for free and low-cost health care around Washington, DC. You could ask for a free dental cleaning that doesn’t require a Social Security number and get real clinics, sorted by distance and eligibility. A colleague designed some of the pages. The company has since closed the site.

**National Defense University.** Software Engineer (contract). March 2025 - June 2025.

A short contract at a university run by the Department of Defense. I led the move of 80 lab laptops from Windows 7 to Windows 11 and scripted their set-up.

### About

I write software by directing AI coding agents, mostly Claude Code, Codex and Cursor, and I do it at high volume. The agents are fast, and they sound sure of themselves when they’re wrong. So I set the design and the rules, build the checks, and review what comes back.

My own results get the same treatment. In January 2026 a 21,289% trading return turned out to be a bad data file. In December 2026 my video editor lost its first test to plain Claude, which finished three videos out of three. Mine finished none.

I started in Scratch and Stencyl, then moved to HTML5 and JavaScript. As a young teenager I published browser games on Kongregate, where they were played tens of thousands of times. I came back to coding in 2022.

I speak English and Polish. I’m a US citizen, and I previously held a DoD Public Trust determination (not active). I also hold two Microsoft certifications, AZ-900 and AI-900.

Tools behind the work on this page: TypeScript and React; Next.js and Astro; Python and FastAPI; PostgreSQL and Supabase; OpenAI and Claude; Tool servers for AI agents (MCP); Cloudflare Workers; Playwright tests and TLA+ models.

Portrait alt text: Pawel Sloboda in a black T-shirt, in front of a dark teal backdrop.

### Ask the assistant

- Heading: Ask the assistant
- I’m an AI assistant, not Pawel. I answer from the notes behind this site: his projects, his work history and how to reach him.
- Nobody has scored its answers yet, so check anything that matters against the page. When it can’t reach the model it answers from written notes and says so.
- Field label and button: Your question; Send
- While waiting: Looking that up.
- Under an answer that came from the notes: From the written notes, not the model: the limit on questions has been reached for now.
- Or: From the written notes, not the model, which couldn’t be reached.
- When the server can’t be reached: a starter question gets its written answer below with the line “From the written notes, not the model, which couldn’t be reached.”; any other question gets “I couldn’t reach the server. Email Pawel instead: pawelsloboda5@gmail.com”
- While an answer is on its way the starter buttons and “Send” are dimmed and do nothing.

Starter questions, each with the written answer. With script off these are the whole section.

**“What have you built?”**

> The main ones:  
>   
> SecuSpark: A study game for IT certifications  
> Kinetomo: A video editor that people and AI agents can both drive  
> agentic-swarm: A Claude Code plugin for running many agents at once  
> Public tool servers for coding agents: Built at ChainIT, open without a login  
> FieldLiaison: A phone-first CRM for clinical liaisons  
> CPR Metro: A website for an on-site CPR training company  
> Crude-oil back-tester: The 21,289% return of January 2026 that wasn’t real  
>   
> There are 13 smaller ones too. Which one do you want to know about?

**“Tell me about a result that turned out to be wrong”**

> In Pawel’s words: “My own results get the same treatment. In January 2026 a 21,289% trading return turned out to be a bad data file. In December 2026 my video editor lost its first test to plain Claude, which finished three videos out of three. Mine finished none.” The back-tester entry on this page has more on the first one.

**“Where have you worked?”**

> Senior AI Systems Engineer, ChainIT (April 2026 - Present)  
> Lead Developer (contract), FreemanFiling (December 2025 - March 2026)  
> Full-Stack Engineer (contract), Social Impact Enterprises (Until November 2025)  
> Software Engineer (contract), National Defense University (March 2025 - June 2025)  
>   
> Which one do you want to know about?

**“How can I contact you?”**

> Email is the best way to reach Pawel: pawelsloboda5@gmail.com  
>   
> LinkedIn: https://www.linkedin.com/in/pawel-sloboda-383181216/  
>   
> GitHub: https://github.com/pawelsloboda5

Other written answers:

**“Do you have a resume?”**

> Pawel’s resume is at https://pawelbuilds.com/resume. You can print it or save it as a PDF from there. For anything it doesn’t cover, email him: pawelsloboda5@gmail.com

**“hello”**

> Hello. Ask me about Pawel’s projects, his work history or how to reach him.

**“What skills do you have?”**

> Tools behind the work on this page: TypeScript and React, Next.js and Astro, Python and FastAPI, PostgreSQL and Supabase, OpenAI and Claude, Tool servers for AI agents (MCP), Cloudflare Workers, Playwright tests and TLA+ models.

**“What is the weather?”**

> I don’t have an answer for that. I know about Pawel’s projects and work history. For anything else, email him: pawelsloboda5@gmail.com

Project and job answers quote the short version above, word for word, after “In Pawel’s words:”. The model gets the same data files and is told to say it doesn’t know when the answer isn’t in them.

### Get in touch

- Heading: Get in touch
- Line: Ask me about anything on this page, or send me a problem you’re stuck on. Email is the best way to reach me.
- Address, as a link that opens an email: pawelsloboda5@gmail.com
- Button: Copy address, which changes to “Copied” for two seconds
- Said to screen readers: Address copied. If copying fails: Copying didn’t work. Select the address above.
- Links: GitHub, LinkedIn, X, Resume

### Footer

© (current year) Pawel Sloboda. The code for this site is public, for personal and educational use. An earlier version used a layout based on Brittany Chiang’s portfolio.

## Work pages

Each page opens with its question and ends with “Next question” and the question of the page after it.

### /work/chainit

- Page title: ChainIT: AI systems and developer tools at ChainIT | Pawel Sloboda
- Share image alt text: “Which of the tools I built at ChainIT got used?” in large letters, with ChainIT under it.
- Heading: Which of the tools I built at ChainIT got used?
- Under the heading: ChainIT. Senior AI Systems Engineer, April 2026 to now. Numbers from September 2026.
- Description for search and share previews, and the line on the resume: I build and run AI systems and developer tools for a company that works on identity, age verification and digital agreements.

**What it is**

I build and run AI systems and developer tools for a company that works on identity, age verification and digital agreements.

Two of those tools are public: servers that a customer’s AI coding agent can connect to without a login.

- Figure: **4,616** calls from 28 outside developers through the tool gateway I built, in nine working days of late September 2026. 82% were answered.

**What I built there**

- **The tool gateway.** I designed and built a gateway that lets AI coding agents search the company’s code, tickets and documents through one address, with sign-in, permissions, rate limits and an audit log. It can only read. In late September 2026, 28 outside developers made 4,616 calls through it in nine working days, and 82% were answered.
- **Permissions for AI agents.** An AI agent will call any tool it can name, so hiding a tool isn’t a permission. I built checks that run when the call is made. New data sources stay hidden until someone approves them.
- **The code map.** I built a service that reads 23 repositories into a map of what calls what, so an agent can look up who uses a function before changing it. Every answer names the commit it came from. It was slow and incomplete in late September 2026: it answered 49% of 294 calls.
- **Document search.** I built search over six company sources for AI assistants, with a citation and a date on every result. The old test sets always scored 100%, so they couldn’t catch anything. By late September 2026 I had replaced them with 200 real questions from developers.
- **The company assistant.** I was the main builder of a chat assistant that answers staff questions from the company’s own sources. Its links can only come from search results, so it can’t cite a page that doesn’t exist. Few people used it: one to eight a week from mid-July to late September 2026.
- **State company registers.** I designed and mainly built a service that keeps its own copies of nine states’ company registers and answers whether a business is registered and active, with a source for every field. When the data is old or a word is unfamiliar, it says “unknown”. A teammate added the status tables for several states. Real customer sign-ups don’t use it yet (December 2026).
- **The internal home page.** I designed and built the start page for the company’s internal tools. One search box finds tools, meeting notes, specs, people and documents, and it says when a source didn’t answer.

- Link under the list: Two of these tools are public: read about the tool servers (/work/tool-servers)

**What went wrong**

The code map was slow and incomplete in late September 2026: it answered 49% of 294 calls.

Few people used the company assistant: one to eight a week from mid-July to late September 2026.

The old test sets for document search always scored 100%, so they couldn’t catch anything. By late September 2026 I had replaced them with 200 real questions from developers.

- Link: chainit.com (https://chainit.com)

- Next question: Can an AI edit a video faster with its own editor? Kinetomo. A working Windows prototype, not released. Numbers from December 2026.

### /work/kinetomo

- Page title: Kinetomo: A video editor that people and AI agents can both drive | Pawel Sloboda
- Share image alt text: “Can an AI edit a video faster with its own editor?” in large letters, with Kinetomo under it.
- Heading: Can an AI edit a video faster with its own editor?
- Under the heading: Kinetomo. A working Windows prototype, not released. Numbers from December 2026.
- Description for search and share previews, and the line on the resume: A video editor that people and AI agents can both drive. Type a sentence in your terminal and the timeline rearranges itself while you watch.

**What it is**

Type a sentence in your terminal and the timeline rearranges itself while you watch. Every edit is logged with its author and can be undone, whether a person or an agent made it. In a December 2026 test on one synthetic talk, Kinetomo made a first cut in 49 seconds against 171 for plain Claude, and a small change in 15 against 31. Its caption timing was worse: 87 milliseconds off against 59. It’s a working Windows prototype and isn’t released.

- Figure: **49 s** to make a first cut. Plain Claude took 171. One synthetic talk, December 2026.

- An export check compared 107,536 video frames across 110 exports and found none wrong (27 December 2026).
- A 25-minute video with 237 cuts exports in 88 seconds, down from 556 (December 2026).
- Imports, transcribes, cuts, captions and exports real recordings
- 43 commands for AI agents (October 2026)
- Every edit is saved to disk before it shows on screen

**The evidence**

- Time to a first cut, December 2026: Kinetomo 49 s; Plain Claude 171 s.
- Time to make a small change, December 2026: Kinetomo 15 s; Plain Claude 31 s.
- Caption timing error, December 2026: Kinetomo 87 ms; Plain Claude 59 ms. Kinetomo loses this one.

- Picture alt text: The Kinetomo editor in September 2026: a media list, a preview showing a colour-bar test pattern, and a timeline with three video clips and one audio clip.
- On a phone the picture is a closer crop, and the caption begins: A close view of the Kinetomo timeline with three clips on one video track.
- Caption: The editor in September 2026, with test footage loaded.

**How this was measured**

- What was tested: One synthetic talk, in December 2026. Shorter bars are better in all three charts.
- What it can’t tell you: How it does on real footage, or on more than one video.
- What happened before: In the first scoreboard, in December 2026, plain Claude finished 3 of 3 videos and Kinetomo finished none. Two days later it could finish one.

**What went wrong**

The first scoreboard, in December 2026, had plain Claude finishing 3 of 3 videos and Kinetomo finishing none. I re-ordered the plan around finishing a video, and two days later it could.

In the later test, in December 2026 on one synthetic talk, its caption timing was worse than plain Claude’s: 87 milliseconds off against 59.

**Built with** Tauri, Rust, React, TypeScript, ffmpeg, Whisper, TLA+.

- Next question: What breaks when two players answer at the same moment? SecuSpark. Live, free to start. Numbers from December 2026.

### /work/secuspark

- Page title: SecuSpark: A study game for IT certifications | Pawel Sloboda
- Share image alt text: “What breaks when two players answer at the same moment?” in large letters, with SecuSpark under it.
- Heading: What breaks when two players answer at the same moment?
- Under the heading: SecuSpark. Live, free to start. Numbers from December 2026.
- Description for search and share previews, and the line on the resume: A study game for IT certifications. Right answers hurt the enemy and win gear.

**What it is**

SecuSpark turns certification study into a role-playing game you play in the browser. Right answers hurt the enemy and win gear, and questions you’ve faced come back later as flashcards. It has 7,547 questions in 332 practice exams across seven certifications (December 2026), plus live one-on-one duels. I’m the founder and lead engineer. A second team member led the wide-screen redesign of the hub, campaign and inventory pages.

- Figure: **7,547** questions in 332 practice exams across seven certifications, December 2026.

- 21,466 automated tests passed on the release of 2 December 2026.
- Battles where answer speed changes the damage
- Live and leave-a-challenge duels with ranked seasons
- Flashcards on a spaced-repetition schedule
- A free tier and a paid Campaign Pass

**The evidence**

- The duel re-creation (strings under “Demos”).

- Picture alt text: The SecuSpark inventory: a blue slime character with four gear slots, beside a grid of items such as a Packet Slicer and a Rootkit Scythe.
- Caption: The inventory screen.

**What went wrong**

Live duels sometimes never finished, because two answers landing almost together both read old state. One database function now locks, checks, scores and advances the round.

In 2026 checkout failed silently for a week after a provider key expired. Every failed checkout now raises an alert, and a health check runs every hour.

**Built with** TypeScript, Next.js 16, React 19, Supabase, OpenAI, Playwright, TLA+.

- Link: secuspark.com (https://www.secuspark.com)

- Next question: What happens when one agent hangs and nobody notices? agentic-swarm. Public code. Numbers from June 2026.

### /work/agentic-swarm

- Page title: agentic-swarm: A Claude Code plugin for running many agents at once | Pawel Sloboda
- Share image alt text: “What happens when one agent hangs and nobody notices?” in large letters, with agentic-swarm under it.
- Heading: What happens when one agent hangs and nobody notices?
- Under the heading: agentic-swarm. Public code. Numbers from June 2026.
- Description for search and share previews, and the line on the resume: A Claude Code plugin for running many agents at once. When one agent hangs, a large run can wait forever and never tell you.

**What it is**

When one agent hangs, a large run can wait forever and never tell you. agentic-swarm teaches Claude Code to work in small waves, watch for stalls, resume, and name what’s missing from a partial result. In June 2026 four OpenAI models wrote scripts with and without it, and a Claude model graded how safe each script was: 94% against 30%, 92% against 22%, 89% against 19%, and 77% against 20%. No live runs were tested. I also tested its planning layer three times that month. It cost about five times as much and didn’t improve the results, so I narrowed the claim.

- Figure: **77%** for safety, up from 20% without the plugin. It is the lowest of four models’ scores. A Claude model graded written scripts in June 2026. No live runs were tested.

- Small waves with retries
- A watchdog timer
- Checkpoint and resume
- MIT licence

**The evidence**

- The agent simulation (strings under “Demos”).

- Model A, June 2026: With the plugin 94%; Without 30%.
- Model B, June 2026: With the plugin 92%; Without 22%.
- Model C, June 2026: With the plugin 89%; Without 19%.
- Model D, June 2026: With the plugin 77%; Without 20%.

**How this was measured**

- What was tested: In June 2026 four OpenAI models wrote scripts with and without the plugin, and a Claude model graded how safe each script was. Longer bars are better.
- What it can’t tell you: How it does in a live run. No live runs were tested.
- What happened before: The first test was flawed: one model’s answers were cut off, so the judge graded half-finished programs.

**What went wrong**

I tested its planning layer three times in June 2026. It cost about five times as much and didn’t improve the results, so I narrowed the claim.

The first test was flawed: one model’s answers were cut off, so the judge graded half-finished programs. I found it by reading the transcripts, fixed the limits and changed the judge.

**Built with** JavaScript, Python, Claude Code plugin, GitHub Actions.

- Link: Code on GitHub (https://github.com/pawelsloboda5/agentic-swarm)

- Next question: Is a 21,289% return ever real? Crude-oil back-tester. Public code, back-testing only. Numbers from January 2026.

### /work/back-tester

- Page title: Crude-oil back-tester: The 21,289% return of January 2026 that wasn’t real | Pawel Sloboda
- Share image alt text: “Is a 21,289% return ever real?” in large letters, with Crude-oil back-tester under it.
- Heading: Is a 21,289% return ever real?
- Under the heading: Crude-oil back-tester. Public code, back-testing only. Numbers from January 2026.
- Description for search and share previews, and the line on the resume: A Python back-tester for micro crude-oil futures.

**What it is**

A Python back-tester for micro crude-oil futures. In January 2026 one run reported a 21,289% return. The price file had several contract months mixed together, so the test was buying one contract and “selling” another. On clean data the same strategy lost 152%, more than the whole starting balance, with the loss limits switched off. I stopped at back-testing. The code is public.

- Stops, plus position sizing and loss limits you can switch on
- HTML reports for each run

**The evidence**

- Struck out: **21,289%** The return one run reported in January 2026.
- Under it: **−152%** The same strategy on clean data in January 2026: a loss larger than the whole starting balance, with the loss limits switched off.

- The contract-months drawing (strings under “Demos”).

**How this was measured**

- What was tested: One strategy on micro crude-oil futures, run in January 2026, first on the mixed price file and then on clean data.
- What it can’t tell you: Whether the strategy could make money. The loss limits were switched off in these runs, and I stopped at back-testing.

**What went wrong**

In January 2026 one run reported a 21,289% return. The price file had several contract months mixed together, so the test was buying one contract and “selling” another.

On clean data in January 2026 the same strategy lost 152%, more than the whole starting balance, with the loss limits switched off.

**Built with** Python, pandas, Numba, Plotly, Databento.

- Link: Code on GitHub (https://github.com/pawelsloboda5/algo_trading_bot)

- Next question: How does a coding agent learn the right package name? Public tool servers. Live, no login. Numbers from October 2026.

### /work/tool-servers

- Page title: Public tool servers: Two servers for coding agents, built at ChainIT | Pawel Sloboda
- Share image alt text: “How does a coding agent learn the right package name?” in large letters, with Public tool servers under it.
- Heading: How does a coding agent learn the right package name?
- Under the heading: Public tool servers. Live, no login. Numbers from October 2026.
- Description for search and share previews, and the line on the resume: Two servers that a customer’s AI coding agent can connect to. I built them at ChainIT.

**What it is**

Two servers that a customer’s AI coding agent can connect to. One helps it install ChainIT’s sign-in SDK. The correct package name arrives in the first handshake, and any documented path the server can’t prove is marked unverified. The other builds and checks files for Pactvera, ChainIT’s agreement and escrow product. Its checker has 44 rules (October 2026) and says where a mistake is and what to write instead. A colleague on the Pactvera team supplied example files and tested it.

- Figure: **44** rules in the checker for Pactvera files (October 2026). It says where a mistake is and what to write instead.

- No login on either server
- The SDK server’s tools give the right package name, look up a symbol, search, and return a set of checked files
- The Pactvera server stores nothing and calls no language model.

**The evidence**

- **The package name comes first.** The correct package name arrives in the first handshake.
- **Unproven paths are marked.** Any documented path the server can’t prove is marked unverified.
- **Files are built and checked.** The second server builds and checks files for Pactvera, ChainIT’s agreement and escrow product.
- **A mistake comes with its fix.** Its checker has 44 rules (October 2026) and says where a mistake is and what to write instead.

**Built with** TypeScript, Model Context Protocol, Cloudflare Workers, Zod, Vitest.

- Link: The SDK server’s documentation (https://sdk.chainit.online/docs/mcp)
- Link: The Pactvera server’s page (https://pactvera-mcp.chainithub.com)

- Next question: Can a CRM keep saving when the signal drops? FieldLiaison. Live. Numbers from December 2026.

### /work/fieldliaison

- Page title: FieldLiaison: A phone-first CRM for clinical liaisons | Pawel Sloboda
- Share image alt text: “Can a CRM keep saving when the signal drops?” in large letters, with FieldLiaison under it.
- Heading: Can a CRM keep saving when the signal drops?
- Under the heading: FieldLiaison. Live. Numbers from December 2026.
- Description for search and share previews, and the line on the resume: A phone-first CRM for clinical liaisons. It plans the route, logs a visit at the door and keeps saving when the signal drops.

**What it is**

Clinical liaisons spend the day driving between referral sources. FieldLiaison is a CRM I built that plans the route, logs a visit at the door and keeps saving when the signal drops. Its public page lists 8.7 million provider records (December 2026).

- Figure: **8.7M** provider records listed on its public page, December 2026.

- Route planning
- Visit logging
- Works without a signal
- A provider directory

**The evidence**

- Picture alt text: The FieldLiaison homepage. The headline reads “You weren’t hired to do data entry. You were hired to sell.”
- Caption: The FieldLiaison home page.

**Built with** Next.js, React, TypeScript, PostgreSQL.

- Link: fieldliaison.com (https://www.fieldliaison.com)

- Next question: How much of a slow home page can you win back? CPR Metro. Live. Numbers from June 2026.

### /work/cpr-metro

- Page title: CPR Metro: A website for an on-site CPR training company | Pawel Sloboda
- Share image alt text: “How much of a slow home page can you win back?” in large letters, with CPR Metro under it.
- Heading: How much of a slow home page can you win back?
- Under the heading: CPR Metro. Live. Numbers from June 2026.
- Description for search and share previews, and the line on the resume: A website for a company that teaches CPR and first aid at workplaces around Washington, DC. I designed and built it.

**What it is**

CPR Metro teaches CPR and first aid at workplaces around Washington, DC. The site explains each class, covers the cities the company travels to and makes it simple to ask for a quote. I designed and built it, and left the owner a plain-English guide for changing the text. The June 2026 overhaul cut the home page’s blocking time from 430 to 190 milliseconds.

- Figure: **190 ms** of blocking time on the home page after the June 2026 overhaul, down from 430.

- 140 pages in the sitemap (December 2026)
- A browser test that checks the exact form data sent

**The evidence**

- Blocking time on the home page, June 2026: After the overhaul 190 ms; Before 430 ms.

- Picture alt text: Part of the CPR Metro homepage: a white checklist card on navy. It lists certified courses, equipment brought to you, same-day cards and groups of 4 to 50 or more.
- Caption: Part of the CPR Metro home page.

**How this was measured**

- What was tested: The home page’s blocking time before and after the overhaul, in June 2026. Blocking time is how long a page keeps the browser too busy to answer a tap while it loads. Shorter is better.
- What it can’t tell you: What the page scores today. Both figures are from June 2026.

**Built with** Next.js 16, React 19, Tailwind CSS 4, MDX, Playwright.

- Link: cprmetro.org (https://www.cprmetro.org)

- Next question: Which of the tools I built at ChainIT got used? ChainIT. Senior AI Systems Engineer, April 2026 to now. Numbers from September 2026.

## Demos

**The duel, on the SecuSpark page**

- A small re-creation, not the real game.
- The round’s state
- Without the lock
- With the lock
- Player A answers
- Player B answers
- Both at the same moment
- Start again
- Both answers are in. The round moves on to 4.
- Both answers read old state. The round shows 1 of 2 and waits for an answer that already came.
- An answer reads the round when its button is pressed and writes a moment later. A second answer that arrives in between reads the old number.
- Without the lock, two answers that arrive together both read “0 of 2 answers” and both write “1 of 2”, so the round waits for an answer that already came. With the lock, the second answer waits, reads “1 of 2” and writes “2 of 2”, and the round moves on.
- Status line: Round 3. 0 of 2 answers recorded.
- Steps without the lock, both at once: Player A reads the round: 0 of 2 answers. Player B reads the round: 0 of 2 answers. Player A writes 1 of 2. Player B writes 1 of 2.
- Steps with the lock, both at once: Player A takes the lock and reads the round: 0 of 2 answers. Player B waits for the lock. Player A writes 1 of 2 and lets go of the lock. Player B takes the lock and reads the round: 1 of 2 answers. Player B writes 2 of 2 and lets go of the lock.
- A button that can do nothing more is dimmed. It has no words of its own.

**The agent simulation, on the agentic-swarm page**

- A simulation with one agent set to hang.
- 24 agents. One of them is going to hang.
- All at once
- In waves
- Stop
- Stopped.
- All 24 are working.
- 23 of 24 done, and still waiting for agent 17. It can wait like this forever. Now try “In waves”.
- Agent 17 timed out. Trying it once more.
- 23 of 24 done. Agent 17 is missing, and the report says so.
- All at once: 23 of 24 agents finish, and the run waits for agent 17 with no end. In waves of six: agent 17 times out, is tried once more, and the report names it as missing.
- While waiting: 23 of 24 done. Waiting for agent 17. (10 to 40) minutes.
- While running in waves: Wave (1 to 4) of 4.

**The contract-months drawing, on the back-tester page**

- One contract month
- Another contract month
- Bought here
- Label on the second mark: “Sold”
- Read by a screen reader in place of the picture: Two contract months in one price file. Two price lines at different levels, one for each contract month. A trade is bought on the lower line and “sold” on the upper one.
- Caption: A drawing, not real prices. The price file had several contract months mixed together, so the test was buying one contract and “selling” another.

## Names a screen reader hears

- The header links: “Site”
- The assistant’s conversation: “Conversation”; its starter buttons: “Some places to start”
- The duel’s list of steps: “What happened”
- The link at the foot of a work page: “Next question”

## Resume page

- Page title: Resume | Pawel Sloboda
- Description: Resume of Pawel Sloboda, Senior AI Systems Engineer at ChainIT.
- Heading and role: Pawel Sloboda; Senior AI Systems Engineer
- Contact line: pawelsloboda5@gmail.com, pawelbuilds.com, the GitHub address, the LinkedIn address. There is no phone number, street address or education.
- Button: Print or save as PDF
- Summary: I build AI systems, then I measure whether they work. I write software by directing AI coding agents, mostly Claude Code, Codex and Cursor, and I do it at high volume. The agents are fast, and they sound sure of themselves when they’re wrong. So I set the design and the rules, build the checks, and review what comes back.
- Experience: the four jobs above, with the seven pieces of ChainIT work from /work/chainit
- Projects: Kinetomo, SecuSpark, agentic-swarm, Crude-oil back-tester, Public tool servers, FieldLiaison, CPR Metro. Each has its state, its line and its figure. The back-tester has both paragraphs of “What went wrong” in place of the figure, so the first return never appears without the loss.
- Tools: the tools sentence from About, then: I speak English and Polish. I’m a US citizen, and I previously held a DoD Public Trust determination (not active). I also hold two Microsoft certifications, AZ-900 and AI-900.

## Page not found

- Page title: Page not found | Pawel Sloboda
- Page not found
- There’s no page here. The projects are on the home page.
- Go to the home page

## Dropped by the new design

- The hero greeting “Hi, I’m”, the longer hero intro and the button “See what I’ve built”
- The header links About, Experience, Projects, Contact and Resume, and the phone menu. The old addresses #about, #experience, #projects and #contact still land on their sections, and the resume is linked from “Get in touch”.
- The project filter labels, “Show More” and “Show Less”
- The “Fork this site” section. The footer keeps the link to the code and the credit.
- The assistant’s speech bubble and floating button. The assistant is now a section of the home page.
- The line about university in About, at Pawel’s request
- The resume answer “There’s no resume on the site right now”, replaced by a link to the resume page
