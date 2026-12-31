/**
 * The plates, in the order the home page shows them, and the page behind each one.
 * Longer text comes from featuredProjects.ts and experiences.ts, so the two can't disagree.
 * Every figure carries its date. A plate gets a back only when a failure is on record.
 */

import type { Plate, WorkPage } from '../types/work';
import type { FeaturedProject } from '../types/project';
import { experiences } from './experiences';
import { featuredProjects } from './featuredProjects';
import { profile } from './profile';
import { projectLinks, socialLinks } from './links';

const project = (id: string): FeaturedProject => {
  const found = featuredProjects.find((p) => p.id === id);
  if (!found) throw new Error(`No featured project called ${id}`);
  return found;
};

const linksFor = (p: FeaturedProject, siteLabel: string): WorkPage['links'] => [
  ...(p.liveUrl ? [{ label: siteLabel, href: p.liveUrl }] : []),
  ...(p.githubUrl ? [{ label: 'Code on GitHub', href: p.githubUrl }] : [])
];

const chainit = experiences[0];
const kinetomo = project('kinetomo');
const secuspark = project('secuspark');
const swarm = project('agentic-swarm');
const backTester = project('back-tester');
const toolServers = project('chainit-tool-servers');
const fieldliaison = project('fieldliaison');
const cprMetro = project('cpr-metro');

export const heroPlate: Plate = {
  id: 'top',
  title: profile.name,
  lines: ['Pawel', 'Sloboda'],
  colours: { a: '#8fcbff', b: '#0b1c4d' },
  state: 'AI systems engineer',
  say: profile.hero.tagline,
  back: {
    was: { value: '21,289%', label: 'The return one back-test reported in January 2026.' },
    now: {
      value: '−152%',
      label: 'The same strategy on clean data in January 2026, with the loss limits switched off.',
      date: 'January 2026'
    },
    why: [
      'The price file had several contract months mixed together, so the test was buying one contract and “selling” another. I stopped at back-testing.'
    ]
  }
};

export const contactPlate: Plate = {
  id: 'contact',
  title: 'Get in touch',
  lines: ['pawelsloboda5', '@gmail.com'],
  colours: heroPlate.colours,
  state: 'Get in touch',
  say: profile.contact
};

export const work: WorkPage[] = [
  {
    id: 'chainit',
    slug: 'chainit',
    kind: 'job',
    title: 'ChainIT',
    lines: ['ChainIT'],
    colours: { a: '#cbbcff', b: '#23104f' },
    state: 'Senior AI Systems Engineer, April 2026 to now',
    summary: 'AI systems and developer tools at ChainIT',
    say: chainit.description[0],
    figure: {
      value: '4,616',
      label:
        'calls from 28 outside developers through the tool gateway I built, in nine working days of late September 2026. 82% were answered.',
      date: 'September 2026'
    },
    back: {
      now: {
        value: '49%',
        label: 'of 294 calls answered by the code map I built, in late September 2026. It was slow and incomplete.',
        date: 'September 2026'
      },
      why: [
        'A chat assistant I mainly built had few users: one to eight a week from mid-July to late September 2026.',
        'The old test sets for document search always scored 100%, so they couldn’t catch anything. By late September 2026 I had replaced them with 200 real questions from developers.'
      ]
    },
    description: chainit.description,
    evidence: ['work-items'],
    rows: chainit.work?.map((item) => ({ title: item.title, text: item.text })),
    wentWrong: [
      'The code map was slow and incomplete in late September 2026: it answered 49% of 294 calls.',
      'Few people used the company assistant: one to eight a week from mid-July to late September 2026.',
      'The old test sets for document search always scored 100%, so they couldn’t catch anything. By late September 2026 I had replaced them with 200 real questions from developers.'
    ],
    builtWith: [],
    links: [{ label: 'chainit.com', href: chainit.url ?? '' }]
  },
  {
    id: 'kinetomo',
    slug: 'kinetomo',
    kind: 'project',
    title: kinetomo.title,
    lines: ['Kinetomo'],
    colours: { a: '#ffa561', b: '#38110a' },
    state: 'A working Windows prototype, not released',
    summary: kinetomo.tagline,
    say: 'A video editor that people and AI agents can both drive. Type a sentence in your terminal and the timeline rearranges itself while you watch.',
    figure: {
      value: '49 s',
      label: 'to make a first cut. Plain Claude took 171. One synthetic talk, December 2026.',
      date: 'December 2026'
    },
    back: {
      now: {
        value: '0 of 3',
        label: 'videos finished in the first test, December 2026. Plain Claude finished 3 of 3.',
        date: 'December 2026'
      },
      why: [
        'I re-ordered the plan around finishing a video. Two days later it could.',
        'In the later test, in December 2026, its caption timing was worse than plain Claude’s: 87 milliseconds off against 59.'
      ]
    },
    question: 'Can an AI edit a video faster with its own editor?',
    description: [kinetomo.description],
    evidence: ['bars', 'shot'],
    bars: [
      {
        label: 'Time to a first cut',
        unit: 's',
        mine: { name: 'Kinetomo', value: 49 },
        other: { name: 'Plain Claude', value: 171 },
        date: 'December 2026'
      },
      {
        label: 'Time to make a small change',
        unit: 's',
        mine: { name: 'Kinetomo', value: 15 },
        other: { name: 'Plain Claude', value: 31 },
        date: 'December 2026'
      },
      {
        label: 'Caption timing error',
        unit: 'ms',
        mine: { name: 'Kinetomo', value: 87 },
        other: { name: 'Plain Claude', value: 59 },
        date: 'December 2026',
        note: 'Kinetomo loses this one.'
      }
    ],
    facts: [...(kinetomo.outcomes ?? []).slice(1), ...(kinetomo.features ?? [])],
    wentWrong: [
      (kinetomo.outcomes ?? [])[0],
      'In the later test, in December 2026 on one synthetic talk, its caption timing was worse than plain Claude’s: 87 milliseconds off against 59.'
    ],
    measured: {
      tested: 'One synthetic talk, in December 2026. Shorter bars are better in all three charts.',
      cantTell: 'How it does on real footage, or on more than one video.',
      before:
        'In the first scoreboard, in December 2026, plain Claude finished 3 of 3 videos and Kinetomo finished none. Two days later it could finish one.'
    },
    builtWith: kinetomo.techStack,
    links: []
  },
  {
    id: 'secuspark',
    slug: 'secuspark',
    kind: 'project',
    title: secuspark.title,
    lines: ['SecuSpark'],
    colours: { a: '#1c6b3f', b: '#dcf6b4' },
    state: 'Live, free to start',
    summary: secuspark.tagline,
    say: 'A study game for IT certifications. Right answers hurt the enemy and win gear.',
    figure: {
      value: '7,547',
      label: 'questions in 332 practice exams across seven certifications, December 2026.',
      date: 'December 2026'
    },
    back: {
      now: {
        value: '1 week',
        label: 'of checkouts failing silently after a provider key expired, in 2026.',
        date: '2026'
      },
      why: [
        'Now every failed checkout raises an alert, and a health check runs every hour.',
        'Live duels sometimes never finished, because two answers landing almost together both read old state. One database function now locks, checks, scores and advances the round.'
      ]
    },
    question: 'What breaks when two players answer at the same moment?',
    description: [secuspark.description],
    evidence: ['duel', 'shot'],
    facts: [...(secuspark.outcomes ?? []).slice(2), ...(secuspark.features ?? [])],
    wentWrong: (secuspark.outcomes ?? []).slice(0, 2),
    builtWith: secuspark.techStack,
    links: linksFor(secuspark, 'secuspark.com')
  },
  {
    id: 'agentic-swarm',
    slug: 'agentic-swarm',
    kind: 'project',
    title: swarm.title,
    lines: ['agentic-', 'swarm'],
    colours: { a: '#ffdf3f', b: '#3b1d00' },
    state: 'Public code',
    summary: swarm.tagline,
    say: 'A Claude Code plugin for running many agents at once. When one agent hangs, a large run can wait forever and never tell you.',
    figure: {
      value: '77%',
      label:
        'for safety, up from 20% without the plugin. It is the lowest of four models’ scores. A Claude model graded written scripts in June 2026. No live runs were tested.',
      date: 'June 2026'
    },
    back: {
      now: {
        value: '5×',
        label:
          'the cost, roughly, with its planning layer on. Three tests in June 2026 found no better results, so I narrowed the claim.',
        date: 'June 2026'
      },
      why: [(swarm.outcomes ?? [])[0]]
    },
    question: 'What happens when one agent hangs and nobody notices?',
    description: [swarm.description],
    evidence: ['swarm', 'bars'],
    bars: [
      { label: 'Model A', unit: '%', mine: { name: 'With the plugin', value: 94 }, other: { name: 'Without', value: 30 }, date: 'June 2026' },
      { label: 'Model B', unit: '%', mine: { name: 'With the plugin', value: 92 }, other: { name: 'Without', value: 22 }, date: 'June 2026' },
      { label: 'Model C', unit: '%', mine: { name: 'With the plugin', value: 89 }, other: { name: 'Without', value: 19 }, date: 'June 2026' },
      { label: 'Model D', unit: '%', mine: { name: 'With the plugin', value: 77 }, other: { name: 'Without', value: 20 }, date: 'June 2026' }
    ],
    facts: swarm.features,
    wentWrong: [
      'I tested its planning layer three times in June 2026. It cost about five times as much and didn’t improve the results, so I narrowed the claim.',
      (swarm.outcomes ?? [])[0]
    ],
    measured: {
      tested:
        'In June 2026 four OpenAI models wrote scripts with and without the plugin, and a Claude model graded how safe each script was. Longer bars are better.',
      cantTell: 'How it does in a live run. No live runs were tested.',
      before:
        'The first test was flawed: one model’s answers were cut off, so the judge graded half-finished programs.'
    },
    builtWith: swarm.techStack,
    links: linksFor(swarm, '')
  },
  {
    id: 'back-tester',
    slug: 'back-tester',
    kind: 'project',
    title: backTester.title,
    linkName: 'the back-tester',
    lines: ['Crude-oil', 'back-tester'],
    colours: { a: '#14120f', b: '#efe8d8' },
    state: 'Public code, back-testing only',
    summary: backTester.tagline,
    say: 'A Python back-tester for micro crude-oil futures.',
    figure: {
      value: '21,289%',
      label: 'is the return one run reported in January 2026.',
      date: 'January 2026'
    },
    back: {
      was: { value: '21,289%', label: 'The return one run reported.' },
      now: {
        value: '−152%',
        label:
          'on clean data in January 2026: a loss larger than the whole starting balance, with the loss limits switched off.',
        date: 'January 2026'
      },
      why: [
        'The price file had several contract months mixed together, so the test was buying one contract and “selling” another. I stopped at back-testing.'
      ]
    },
    question: 'Is a 21,289% return ever real?',
    description: [backTester.description],
    evidence: ['months'],
    facts: backTester.features,
    wentWrong: [
      'In January 2026 one run reported a 21,289% return. The price file had several contract months mixed together, so the test was buying one contract and “selling” another.',
      'On clean data in January 2026 the same strategy lost 152%, more than the whole starting balance, with the loss limits switched off.'
    ],
    measured: {
      tested: 'One strategy on micro crude-oil futures, run in January 2026, first on the mixed price file and then on clean data.',
      cantTell:
        'Whether the strategy could make money. The loss limits were switched off in these runs, and I stopped at back-testing.'
    },
    builtWith: backTester.techStack,
    links: linksFor(backTester, '')
  },
  {
    id: 'tool-servers',
    slug: 'tool-servers',
    kind: 'project',
    title: 'Public tool servers',
    linkName: 'the tool servers',
    lines: ['Public', 'tool servers'],
    colours: { a: '#84e6d6', b: '#06353b' },
    state: 'Live, no login',
    summary: 'Public tool servers for coding agents, built at ChainIT',
    say: 'Two servers that a customer’s AI coding agent can connect to. I built them at ChainIT.',
    figure: {
      value: '44',
      label:
        'rules in the checker for Pactvera files (October 2026). It says where a mistake is and what to write instead.',
      date: 'October 2026'
    },
    question: 'How does a coding agent learn the right package name?',
    description: [toolServers.description],
    evidence: ['servers'],
    rows: [
      { title: 'The package name comes first', text: 'The correct package name arrives in the first handshake.' },
      { title: 'Unproven paths are marked', text: 'Any documented path the server can’t prove is marked unverified.' },
      {
        title: 'Files are built and checked',
        text: 'The second server builds and checks files for Pactvera, ChainIT’s agreement and escrow product.'
      },
      {
        title: 'A mistake comes with its fix',
        text: 'Its checker has 44 rules (October 2026) and says where a mistake is and what to write instead.'
      }
    ],
    facts: [
      ...(toolServers.features ?? []).slice(0, 2),
      'The Pactvera server stores nothing and calls no language model.'
    ],
    builtWith: toolServers.techStack,
    links: [
      { label: 'The SDK server’s documentation', href: projectLinks.chainitToolServer },
      { label: 'The Pactvera server’s page', href: projectLinks.pactveraServer }
    ]
  },
  {
    id: 'fieldliaison',
    slug: 'fieldliaison',
    kind: 'project',
    title: fieldliaison.title,
    lines: ['Field', 'Liaison'],
    colours: { a: '#ffb0c8', b: '#4d0a26' },
    state: 'Live',
    summary: fieldliaison.tagline,
    say: 'A phone-first CRM for clinical liaisons. It plans the route, logs a visit at the door and keeps saving when the signal drops.',
    figure: {
      value: '8.7M',
      label: 'provider records listed on its public page, December 2026.',
      date: 'December 2026'
    },
    question: 'Can a CRM keep saving when the signal drops?',
    description: [fieldliaison.description],
    evidence: ['shot'],
    facts: fieldliaison.features,
    builtWith: fieldliaison.techStack,
    links: linksFor(fieldliaison, 'fieldliaison.com')
  },
  {
    id: 'cpr-metro',
    slug: 'cpr-metro',
    kind: 'project',
    title: cprMetro.title,
    lines: ['CPR', 'Metro'],
    colours: { a: '#c2212b', b: '#ffeadb' },
    state: 'Live',
    summary: cprMetro.tagline,
    say: 'A website for a company that teaches CPR and first aid at workplaces around Washington, DC. I designed and built it.',
    figure: {
      value: '190 ms',
      label: 'of blocking time on the home page after the June 2026 overhaul, down from 430.',
      date: 'June 2026'
    },
    question: 'How much of a slow home page can you win back?',
    description: [cprMetro.description],
    evidence: ['bars', 'shot'],
    bars: [
      {
        label: 'Blocking time on the home page',
        unit: 'ms',
        mine: { name: 'After the overhaul', value: 190 },
        other: { name: 'Before', value: 430 },
        date: 'June 2026',
        note: 'Shorter is better. Measured in June 2026.'
      }
    ],
    facts: cprMetro.features,
    builtWith: cprMetro.techStack,
    links: linksFor(cprMetro, 'cprmetro.org')
  }
];

export const workBySlug = (slug: string) => work.find((w) => w.slug === slug);

/** The plate after this one, wrapping at the end. */
export const nextWork = (slug: string) => {
  const at = work.findIndex((w) => w.slug === slug);
  return work[(at + 1) % work.length];
};

export const allPlates: Plate[] = [heroPlate, ...work, contactPlate];

export const contactEmail = socialLinks.email.replace('mailto:', '');
