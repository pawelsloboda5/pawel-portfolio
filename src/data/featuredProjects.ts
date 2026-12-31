/**
 * Featured projects, in display order.
 * Every number carries its date. "Built", "live" and "used by people" are
 * separate claims: only say the one that can be shown.
 */

import type { FeaturedProject } from '../types/project';
import { projectLinks, repoLinks } from './links';

export const featuredProjects: FeaturedProject[] = [
  {
    id: 'secuspark',
    title: 'SecuSpark',
    tagline: 'A study game for IT certifications',
    description:
      'SecuSpark turns certification study into a role-playing game you play in the browser. Right answers hurt the enemy and win gear, and questions you’ve faced come back later as flashcards. It has 7,547 questions in 332 practice exams across seven certifications (December 2026), plus live one-on-one duels. I’m the founder and lead engineer. A second team member led the wide-screen redesign of the hub, campaign and inventory pages.',
    mobileDescription:
      'Certification study as a role-playing game in the browser. 7,547 questions, 332 practice exams and seven certifications (December 2026), plus live one-on-one duels. I’m the founder and lead engineer, with a second team member.',
    techStack: ['TypeScript', 'Next.js 16', 'React 19', 'Supabase', 'OpenAI', 'Playwright', 'TLA+'],
    liveUrl: projectLinks.secuspark,
    imageUrl: '/projects/secuspark-inventory.webp',
    imageAlt:
      'The SecuSpark inventory: a blue slime character with four gear slots, beside a grid of items such as a Packet Slicer and a Rootkit Scythe.',
    outcomes: [
      'Live duels sometimes never finished, because two answers landing almost together both read old state. One database function now locks, checks, scores and advances the round.',
      'Checkout failed silently for a week after a provider key expired. Every failed checkout now raises an alert, and a health check runs every hour.',
      '21,466 automated tests passed on the release of 2 December 2026.'
    ],
    features: [
      'Battles where answer speed changes the damage',
      'Live and leave-a-challenge duels with ranked seasons',
      'Flashcards on a spaced-repetition schedule',
      'A free tier and a paid Campaign Pass'
    ]
  },
  {
    id: 'kinetomo',
    title: 'Kinetomo',
    tagline: 'A video editor that people and AI agents can both drive',
    description:
      'Type a sentence in your terminal and the timeline rearranges itself while you watch. Every edit is logged with its author and can be undone, whether a person or an agent made it. In a December 2026 test on one synthetic talk, Kinetomo made a first cut in 49 seconds against 171 for plain Claude, and a small change in 15 against 31. Its caption timing was worse: 87 milliseconds off against 59. It’s a working Windows prototype and isn’t released.',
    mobileDescription:
      'Type a sentence in your terminal and the timeline rearranges itself while you watch. Every edit is logged with its author and can be undone, whether a person or an agent made it. A working Windows prototype, not released.',
    techStack: ['Tauri', 'Rust', 'React', 'TypeScript', 'ffmpeg', 'Whisper', 'TLA+'],
    liveUrl: '',
    imageUrl: '/projects/kinetomo-editor.webp',
    imageAlt:
      'The Kinetomo editor in September 2026: a media list, a preview showing a colour-bar test pattern, and a timeline with three video clips and one audio clip.',
    outcomes: [
      'The first scoreboard, in December 2026, had plain Claude finishing 3 of 3 videos and Kinetomo finishing none. I re-ordered the plan around finishing a video, and two days later it could.',
      'An export check compared 107,536 video frames across 110 exports and found none wrong (27 December 2026).',
      'A 25-minute video with 237 cuts exports in 88 seconds, down from 556 (December 2026).'
    ],
    features: [
      'Imports, transcribes, cuts, captions and exports real recordings',
      '43 commands for AI agents (October 2026)',
      'Every edit is saved to disk before it shows on screen'
    ]
  },
  {
    id: 'agentic-swarm',
    title: 'agentic-swarm',
    tagline: 'A Claude Code plugin for running many agents at once',
    description:
      'When one agent hangs, a large run can wait forever and never tell you. agentic-swarm teaches Claude Code to work in small waves, watch for stalls, resume, and name what’s missing from a partial result. In June 2026 four OpenAI models wrote scripts with and without it, and a Claude model graded how safe each script was: 94% against 30%, 92% against 22%, 89% against 19%, and 77% against 20%. No live runs were tested. I also tested its planning layer three times. It cost about five times as much and didn’t improve the results, so I narrowed the claim.',
    mobileDescription:
      'One hung agent can freeze a large run without telling you. This plugin teaches Claude Code to work in small waves, watch for stalls and resume. I tested its planning layer three times, found no gain in quality, and narrowed the claim.',
    techStack: ['JavaScript', 'Python', 'Claude Code plugin', 'GitHub Actions'],
    liveUrl: '',
    githubUrl: repoLinks.agenticSwarm,
    imageGradient: { from: '#1a1a3a', to: '#4c1d95' },
    outcomes: [
      'The first test was flawed: one model’s answers were cut off, so the judge graded half-finished programs. I found it by reading the transcripts, fixed the limits and changed the judge.'
    ],
    features: ['Small waves with retries', 'A watchdog timer', 'Checkpoint and resume', 'MIT licence']
  },
  {
    id: 'chainit-tool-servers',
    title: 'Public tool servers for coding agents',
    tagline: 'Built at ChainIT, open without a login',
    description:
      'Two servers that a customer’s AI coding agent can connect to. One helps it install ChainIT’s sign-in SDK. The correct package name arrives in the first handshake, and any documented path the server can’t prove is marked unverified. The other builds and checks files for Pactvera, ChainIT’s agreement and escrow product. Its checker has 44 rules (October 2026) and says where a mistake is and what to write instead. A colleague on the Pactvera team supplied example files and tested it.',
    mobileDescription:
      'Two servers that a customer’s AI coding agent can connect to. One helps it install ChainIT’s sign-in SDK. The other builds and checks files for Pactvera, ChainIT’s agreement and escrow product, and says where a mistake is and how to fix it.',
    techStack: ['TypeScript', 'Model Context Protocol', 'Cloudflare Workers', 'Zod', 'Vitest'],
    liveUrl: projectLinks.chainitToolServer,
    imageGradient: { from: '#12122a', to: '#5b21b6' },
    features: [
      'No login on either server',
      'The SDK server’s tools give the right package name, look up a symbol, search, and return a set of checked files',
      'The Pactvera server stores nothing and calls no language model. Its page is https://pactvera-mcp.chainithub.com'
    ]
  },
  {
    id: 'fieldliaison',
    title: 'FieldLiaison',
    tagline: 'A phone-first CRM for clinical liaisons',
    description:
      'Clinical liaisons spend the day driving between referral sources. FieldLiaison is a CRM I’ve worked on that plans the route, logs a visit at the door and keeps saving when the signal drops. Its public page lists 8.7 million provider records (December 2026).',
    mobileDescription:
      'A CRM I’ve worked on for clinical liaisons, who spend the day on the road. It plans the route, logs a visit at the door and keeps saving when the signal drops.',
    techStack: ['Next.js', 'React', 'TypeScript', 'PostgreSQL'],
    liveUrl: projectLinks.fieldliaison,
    imageUrl: '/projects/fieldliaison-home.webp',
    imageAlt:
      'The FieldLiaison homepage. The headline reads “You weren’t hired to do data entry. You were hired to sell.”',
    features: ['Route planning', 'Visit logging', 'Works without a signal', 'A provider directory']
  },
  {
    id: 'cpr-metro',
    title: 'CPR Metro',
    tagline: 'A website for an on-site CPR training company',
    description:
      'CPR Metro teaches CPR and first aid at workplaces around Washington, DC. The site explains each class, covers the cities the company travels to and makes it simple to ask for a quote. I designed and built it, and left the owner a plain-English guide for changing the text. The June 2026 overhaul cut the home page’s blocking time from 430 to 190 milliseconds.',
    mobileDescription:
      'A site that explains each class, covers the cities the company travels to and makes it simple to ask for a quote. I designed and built it, and left the owner a guide for changing the text.',
    techStack: ['Next.js 16', 'React 19', 'Tailwind CSS 4', 'MDX', 'Playwright'],
    liveUrl: projectLinks.cprMetro,
    imageUrl: '/projects/cprmetro-card.webp',
    imageAlt:
      'Part of the CPR Metro homepage: a white checklist card on navy. It lists certified courses, equipment brought to you, same-day cards and groups of 4 to 50 or more.',
    features: ['140 pages in the sitemap (December 2026)', 'A browser test that checks the exact form data sent']
  },
  {
    id: 'back-tester',
    title: 'Crude-oil back-tester',
    tagline: 'The 21,289% return that wasn’t real',
    description:
      'A Python back-tester for micro crude-oil futures. In January 2026 one run reported a 21,289% return. The price file had several contract months mixed together, so the test was buying one contract and “selling” another. On clean data the same strategy lost 152%, more than the whole starting balance, with the loss limits switched off. I stopped at back-testing. The code is public.',
    mobileDescription:
      'In January 2026 one run reported a 21,289% return. The price file had several contract months mixed together. On clean data the same strategy lost 152%, more than the whole starting balance, with the loss limits switched off.',
    techStack: ['Python', 'pandas', 'Numba', 'Plotly', 'Databento'],
    liveUrl: '',
    githubUrl: repoLinks.backTester,
    imageGradient: { from: '#1a1a3a', to: '#3b0764' },
    features: ['Stops, plus position sizing and loss limits you can switch on', 'HTML reports for each run']
  }
];
