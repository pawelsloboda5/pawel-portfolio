/**
 * The work, in the order the home page lists it, and the page behind each entry.
 * Longer text comes from featuredProjects.ts and experiences.ts, so the two can't disagree.
 * Every figure carries its date.
 */

import type { WorkPage } from '../types/work';
import type { FeaturedProject } from '../types/project';
import { experiences } from './experiences';
import { featuredProjects } from './featuredProjects';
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
const toolServers = project('chainit-tool-servers');
const fieldliaison = project('fieldliaison');
const cprMetro = project('cpr-metro');

export const work: WorkPage[] = [
  {
    id: 'chainit',
    slug: 'chainit',
    kind: 'job',
    title: 'ChainIT',
    state: 'Senior AI Systems Engineer, April 2026 to now',
    summary: 'AI systems and developer tools at ChainIT',
    say: chainit.description[0],
    figure: {
      value: '4,616',
      label:
        'calls from 28 outside developers through the tool gateway I built, in nine working days of late September 2026.',
      date: 'September 2026'
    },
    latest: 'September 2026',
    question: 'What did I build at ChainIT?',
    description: chainit.description,
    evidence: ['work-items'],
    rows: chainit.work?.map((item) => ({ title: item.title, text: item.text })),
    builtWith: [],
    links: [{ label: 'chainit.com', href: chainit.url ?? '' }]
  },
  {
    id: 'kinetomo',
    slug: 'kinetomo',
    kind: 'project',
    title: kinetomo.title,
    state: 'A working Windows prototype',
    summary: kinetomo.tagline,
    say: 'A video editor that people and AI agents can both drive. Type a sentence in your terminal and the timeline rearranges itself while you watch.',
    figure: {
      value: '49 s',
      label: 'to make a first cut. Plain Claude took 171. One synthetic talk, December 2026.',
      date: 'December 2026'
    },
    latest: 'December 2026',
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
      }
    ],
    facts: [...(kinetomo.outcomes ?? []), ...(kinetomo.features ?? [])],
    measured: {
      tested: 'One synthetic talk, in December 2026. Shorter bars are better in both charts.'
    },
    builtWith: kinetomo.techStack,
    links: []
  },
  {
    id: 'secuspark',
    slug: 'secuspark',
    kind: 'project',
    title: secuspark.title,
    state: 'Live, free to start',
    summary: secuspark.tagline,
    say: 'A study game for IT certifications. Right answers hurt the enemy and win gear.',
    figure: {
      value: '7,547',
      label: 'questions in 332 practice exams across seven certifications, December 2026.',
      date: 'December 2026'
    },
    latest: 'December 2026',
    question: 'How does a duel keep count when two players answer at the same moment?',
    description: [secuspark.description],
    evidence: ['duel', 'shot'],
    facts: [...(secuspark.outcomes ?? []), ...(secuspark.features ?? [])],
    builtWith: secuspark.techStack,
    links: linksFor(secuspark, 'secuspark.com')
  },
  {
    id: 'agentic-swarm',
    slug: 'agentic-swarm',
    kind: 'project',
    title: swarm.title,
    state: 'Public code',
    summary: swarm.tagline,
    say: 'A Claude Code plugin for running many agents at once. When one agent hangs, a large run can wait forever and never tell you.',
    figure: {
      value: '77%',
      label:
        'for safety, up from 20% without the plugin. The other three models scored 89% to 94%. A Claude model graded written scripts in June 2026.',
      date: 'June 2026'
    },
    latest: 'June 2026',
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
    measured: {
      tested:
        'In June 2026 four OpenAI models wrote scripts with and without the plugin, and a Claude model graded how safe each script was. The scripts were graded as written, not run. Longer bars are better.'
    },
    builtWith: swarm.techStack,
    links: linksFor(swarm, '')
  },
  {
    id: 'tool-servers',
    slug: 'tool-servers',
    kind: 'project',
    title: 'Public tool servers',
    linkName: 'the tool servers',
    state: 'Live, no login',
    summary: 'Two servers for coding agents, built at ChainIT',
    say: 'Two servers that a customer’s AI coding agent can connect to. I built them at ChainIT.',
    figure: {
      value: '44',
      label:
        'rules in the checker for Pactvera files (October 2026). It says where a mistake is and what to write instead.',
      date: 'October 2026'
    },
    latest: 'October 2026',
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
    state: 'Live',
    summary: fieldliaison.tagline,
    say: 'A phone-first CRM for clinical liaisons. It plans the route, logs a visit at the door and keeps saving when the signal drops.',
    figure: {
      value: '8.7M',
      label: 'provider records listed on its public page, December 2026.',
      date: 'December 2026'
    },
    latest: 'December 2026',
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
    state: 'Live',
    summary: cprMetro.tagline,
    say: 'A website for a company that teaches CPR and first aid at workplaces around Washington, DC. I designed and built it.',
    figure: {
      value: '190 ms',
      label: 'of blocking time on the home page after the June 2026 overhaul, down from 430.',
      date: 'June 2026'
    },
    latest: 'June 2026',
    question: 'How much of a slow home page can you win back?',
    description: [cprMetro.description],
    evidence: ['bars', 'shot'],
    bars: [
      {
        label: 'Blocking time on the home page',
        unit: 'ms',
        mine: { name: 'After the overhaul', value: 190 },
        other: { name: 'Before', value: 430 },
        date: 'June 2026'
      }
    ],
    measured: {
      tested:
        'The home page’s blocking time before and after the overhaul, in June 2026. Blocking time is how long a page keeps the browser too busy to answer a tap while it loads. Shorter is better.'
    },
    facts: cprMetro.features,
    builtWith: cprMetro.techStack,
    links: linksFor(cprMetro, 'cprmetro.org')
  }
];

/** Name, state in words, and the date of the latest number. */
export const stateLine = (item: WorkPage) =>
  [`${item.title}.`, `${item.state}.`, item.latest ? `Numbers from ${item.latest}.` : ''].filter(Boolean).join(' ');

/** The project the home page shows in full, and the rest as rows of questions. */
export const featured = work.find((w) => w.slug === 'kinetomo') as WorkPage;
export const questionRows = work.filter((w) => w.kind === 'project' && w.slug !== 'kinetomo');

export const workBySlug = (slug: string) => work.find((w) => w.slug === slug);

/**
 * The link under a page's "Next question": the question, then the name, the state and
 * the date of its numbers, so a number in the question is never without its date.
 */
export const nextLine = (item: WorkPage) => stateLine(item);

/** The entry after this one, wrapping at the end. */
export const nextWork = (slug: string) => {
  const at = work.findIndex((w) => w.slug === slug);
  return work[(at + 1) % work.length];
};

export const contactEmail = socialLinks.email.replace('mailto:', '');
