/**
 * Writes docs/rebuild/COPY.md from the data files and fails when the file on disk is out
 * of date, so the copy document can't drift from the site. `npx vitest run -u` rewrites it.
 *
 * Strings that live in components are listed here by hand. A second test checks that each
 * one still appears in the source.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { chatbotConfig, quickActions } from '../src/data/chatbotData';
import { experiences } from '../src/data/experiences';
import { otherProjects } from '../src/data/otherProjects';
import { profile } from '../src/data/profile';
import { shots } from '../src/data/shots';
import { contactEmail, contactPlate, heroPlate, work } from '../src/data/work';
import { generateResponse } from '../src/utils/responseEngine';
import { siteConfig } from '../src/utils/seo';
import type { Plate, WorkPage } from '../src/types/work';

/** Strings written in components and scripts, by where a visitor meets them. */
const fixed = {
  header: ['Skip to content', 'AI systems engineer', 'Work', 'About', 'Resume', 'Email'],
  plates: ['What I got wrong', 'What went wrong', 'Back to the front', 'Read about the back-tester'],
  home: ['More projects', 'Where I’ve worked', 'Read about my work at ChainIT', 'The two public servers', 'Code on GitHub'],
  workPage: [
    'What it is',
    'What I built there',
    'Built with',
    'Links',
    'Next',
    'How this was measured',
    'What was tested',
    'What it can’t tell you',
    'What happened before',
    'Two of these tools are public: read about the tool servers'
  ],
  duel: [
    'A small re-creation, not the real game.',
    'The round’s state',
    'Without the lock',
    'With the lock',
    'Player A answers',
    'Player B answers',
    'Both at the same moment',
    'Start again',
    'Both answers are in. The round moves on to 4.',
    'Both answers read old state. The round shows 1 of 2 and waits for an answer that already came.',
    'Without the lock, two answers that arrive together both read “0 of 2 answers” and both write “1 of 2”, so the round waits for an answer that already came. With the lock, the second answer waits, reads “1 of 2” and writes “2 of 2”, and the round moves on.'
  ],
  swarm: [
    'A simulation with one agent set to hang.',
    '24 agents. One of them is going to hang.',
    'All at once',
    'In waves',
    'Stop',
    'Stopped.',
    'All 24 are working.',
    '23 of 24 done, and still waiting for agent 17. It can wait like this forever. Now try “In waves”.',
    'Agent 17 timed out. Trying it once more.',
    '23 of 24 done. Agent 17 is missing, and the report says so.',
    'All at once: 23 of 24 agents finish, and the run waits for agent 17 with no end. In waves of six: agent 17 times out, is tried once more, and the report names it as missing.'
  ],
  months: [
    'One contract month',
    'Another contract month',
    'Bought here',
    'A drawing, not real prices. The price file had several contract months mixed together, so the test was buying one contract and “selling” another.'
  ],
  assistant: [
    'Ask the assistant',
    'Nobody has scored its answers yet, so check anything that matters against the page. When it can’t reach the model it answers from written notes and says so.',
    'Your question',
    'Send',
    'Looking that up.',
    'From the written notes, not the model: the limit on questions has been reached for now.',
    'From the written notes, not the model, which couldn’t be reached.',
    'I couldn’t reach the server. Email Pawel instead: pawelsloboda5@gmail.com'
  ],
  contact: ['Get in touch', 'Copy address', 'Copied', 'Address copied.', 'Copying didn’t work. Select the address above.', 'GitHub', 'LinkedIn', 'X'],
  footer: [
    'Pawel Sloboda. The',
    'code for this site',
    'is public, for personal and educational use. An earlier version used a layout based on',
    'Brittany Chiang’s'
  ],
  resume: ['Print or save as PDF', 'Summary', 'Experience', 'Projects', 'Tools'],
  notFound: ['Page not found', 'There’s no page here. The projects are on the home page.', 'Go to the home page']
} as const;

const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join('\n');
const quote = (text: string) => text.split('\n').map((line) => `> ${line}`).join('  \n');

function plateBlock(plate: Plate, frontBar: string, backTitle: string, link?: string): string {
  const out = [
    `- Name, as set: ${plate.lines.join(' / ')}`,
    `- State: ${plate.state}`,
    `- Line: ${plate.say}`
  ];
  if (plate.figure) out.push(`- Figure: **${plate.figure.value}** ${plate.figure.label}`);
  if (link) out.push(`- Link: ${link}`);
  if (plate.back) {
    out.push(`- Bar: ${frontBar}`, `- Back, heading: ${backTitle}`);
    if (plate.back.was) out.push(`- Back, struck out: **${plate.back.was.value}** ${plate.back.was.label}`);
    out.push(`- Back, figure: **${plate.back.now.value}** ${plate.back.now.label}`);
    for (const line of plate.back.why) out.push(`- Back: ${line}`);
    out.push('- Back, bar: Back to the front');
  } else {
    out.push('- No back. Nothing is on record as having gone wrong.');
  }
  return out.join('\n');
}

function pageBlock(item: WorkPage): string {
  const shot = shots[item.slug];
  const out = [
    `### /work/${item.slug}`,
    '',
    `- Page title: ${item.title}: ${item.summary} | ${siteConfig.name}`,
    `- Share image alt text: ${item.title} in tall letters on a plain colour.`,
    '- The plate at the top is the one from the home page, with the same back.',
    '',
    '**What it is**',
    '',
    ...item.description.flatMap((p) => [p, '']),
    ...(item.facts?.length ? [list(item.facts), ''] : []),
    `**${item.question ?? (item.kind === 'job' ? 'What I built there' : 'The evidence')}**`,
    ''
  ];
  for (const row of item.rows ?? []) out.push(`- **${row.title}.** ${row.text}`);
  if (item.rows?.length) out.push('');
  for (const pair of item.bars ?? []) {
    const unit = pair.unit === '%' ? '%' : ` ${pair.unit}`;
    out.push(
      `- ${pair.label}, ${pair.date}: ${pair.mine.name} ${pair.mine.value}${unit}; ${pair.other.name} ${pair.other.value}${unit}.${pair.note ? ` ${pair.note}` : ''}`
    );
  }
  if (item.bars?.length) out.push('');
  if (item.evidence.includes('duel')) out.push('- The duel re-creation (strings under “Demos”).', '');
  if (item.evidence.includes('swarm')) out.push('- The agent simulation (strings under “Demos”).', '');
  if (item.evidence.includes('months')) out.push('- The contract-months drawing (strings under “Demos”).', '');
  if (shot && item.evidence.includes('shot')) {
    out.push(`- Picture alt text: ${shot.alt}`);
    if (shot.phone) out.push(`- Picture alt text on a phone, also shown in the caption: ${shot.phone.alt}`);
    out.push(`- Caption: ${shot.caption}`, '');
  }
  if (item.measured) {
    out.push('**How this was measured**', '', `- What was tested: ${item.measured.tested}`);
    out.push(`- What it can’t tell you: ${item.measured.cantTell}`);
    if (item.measured.before) out.push(`- What happened before: ${item.measured.before}`);
    out.push('');
  }
  if (item.wentWrong) out.push('**What went wrong**', '', ...item.wentWrong.flatMap((p) => [p, '']));
  if (item.builtWith.length) out.push(`**Built with** ${item.builtWith.join(', ')}.`, '');
  if (item.links.length) out.push(...item.links.map((link) => `- Link: ${link.label} (${link.href})`), '');
  return out.join('\n');
}

function build(): string {
  const projects = work.filter((item) => item.kind === 'project');
  const parts = [
    '# Site copy',
    '',
    'Every string on the site. `tests/copy-doc.test.ts` writes this file from `src/data/`, and `npm test` fails when it is out of date, so change a string in the data first and then run `npx vitest run -u`.',
    '',
    'Numbers keep their dates. “Built”, “live” and “used by people” are separate claims: this file only makes the ones that can be shown.',
    '',
    '## Page title and description',
    '',
    `- Title: ${profile.pageTitle}`,
    `- Description (${profile.metaDescription.length} characters): ${profile.metaDescription}`,
    `- Share image alt text: ${siteConfig.imageAlt}`,
    '',
    '## Header',
    '',
    list(fixed.header.slice(0, 1).map((s) => `Skip link: ${s}`)),
    '- Home page: “AI systems engineer” on the left (from 480 px wide); links Work, About, Resume, Email',
    '- Other pages: “Pawel Sloboda”, linked to the home page; links Work, Resume, Email',
    '',
    '## Home page',
    '',
    '### First plate',
    '',
    plateBlock(heroPlate, 'What I got wrong', 'What I got wrong'),
    `- Under the line: ${profile.hero.intro}`,
    '- Back, link: Read about the back-tester',
    '',
    ...work.flatMap((item) => [
      `### ${item.title}`,
      '',
      plateBlock(item, 'What went wrong', `${item.title}: what went wrong`, `Read about ${item.linkName ?? item.title}`),
      ...(shots[item.slug]
        ? [`- Under the plate, beside the picture: ${shots[item.slug].text}`, `- Picture caption: ${shots[item.slug].caption}`]
        : []),
      ''
    ]),
    '### More projects',
    '',
    'Each row shows the name and the first sentence. It opens to the rest.',
    '',
    ...otherProjects.flatMap((project) => [
      `**${project.title}.** ${project.description}`,
      '',
      ...(project.techStack.length ? [`- Built with ${project.techStack.join(', ')}.`] : []),
      ...(project.externalUrl ? [`- Link: ${project.externalUrl}`] : []),
      ...(project.githubUrl ? [`- Code on GitHub: ${project.githubUrl}`] : []),
      ...(project.techStack.length || project.externalUrl || project.githubUrl ? [''] : [])
    ]),
    '### Where I’ve worked',
    '',
    ...experiences.flatMap((job) => [
      `**${job.company}.** ${job.title}. ${job.duration}${job.location ? `, ${job.location}` : ''}.`,
      '',
      ...job.description.flatMap((line) => [line, '']),
      ...(job.id === 'chainit' ? ['- Links: Read about my work at ChainIT; The two public servers', ''] : [])
    ]),
    '### About',
    '',
    ...profile.bio.flatMap((paragraph) => [paragraph, '']),
    `${profile.skillsIntro} ${profile.skills.join('; ')}.`,
    '',
    `Portrait alt text: ${profile.portraitAlt}`,
    '',
    '### Ask the assistant',
    '',
    `- Heading: ${fixed.assistant[0]}`,
    `- ${chatbotConfig.welcomeMessage}`,
    `- ${fixed.assistant[1]}`,
    `- Field label and button: ${fixed.assistant[2]}; ${fixed.assistant[3]}`,
    `- While waiting: ${fixed.assistant[4]}`,
    `- Under an answer that came from the notes: ${fixed.assistant[5]}`,
    `- Or: ${fixed.assistant[6]}`,
    `- When the server can’t be reached: ${fixed.assistant[7]}`,
    '',
    'Starter questions, each with the written answer. With script off these are the whole section.',
    '',
    ...quickActions.flatMap((action) => [`**“${action.prompt}”**`, '', quote(generateResponse(action.prompt)), '']),
    'Other written answers:',
    '',
    ...['Do you have a resume?', 'hello', 'What skills do you have?', 'What is the weather?'].flatMap((question) => [
      `**“${question}”**`,
      '',
      quote(generateResponse(question)),
      ''
    ]),
    'Project and job answers quote the short version above, word for word, after “In Pawel’s words:”. The model gets the same data files and is told to say it doesn’t know when the answer isn’t in them.',
    '',
    '### Last plate',
    '',
    `- Heading: ${contactPlate.title}`,
    `- Name, as set: ${contactPlate.lines.join(' / ')} (a link that opens an email to ${contactEmail})`,
    `- Line: ${contactPlate.say}`,
    `- Button: ${fixed.contact[1]}, which changes to “${fixed.contact[2]}” for two seconds`,
    `- Said to screen readers: ${fixed.contact[3]} If copying fails: ${fixed.contact[4]}`,
    '- Links: GitHub, LinkedIn, X, Resume',
    '',
    '### Footer',
    '',
    '© (current year) Pawel Sloboda. The code for this site is public, for personal and educational use. An earlier version used a layout based on Brittany Chiang’s portfolio.',
    '',
    '## Work pages',
    '',
    'Each page ends with a band that says “Next” and the name of the plate after it.',
    '',
    ...work.flatMap((item) => [pageBlock(item)]),
    '## Demos',
    '',
    '**The duel, on the SecuSpark page**',
    '',
    list(fixed.duel),
    '- Status line: Round 3. 0 of 2 answers recorded.',
    '- An answer reads the round when its button is pressed and writes a moment later. A second answer that arrives in between reads the old number.',
    '- Steps without the lock, both at once: Player A reads the round: 0 of 2 answers. Player B reads the round: 0 of 2 answers. Player A writes 1 of 2. Player B writes 1 of 2.',
    '- Steps with the lock, both at once: Player A takes the lock and reads the round: 0 of 2 answers. Player B waits for the lock. Player A writes 1 of 2 and lets go of the lock. Player B takes the lock and reads the round: 1 of 2 answers. Player B writes 2 of 2 and lets go of the lock.',
    '- A button that can do nothing more is dimmed.',
    '',
    '**The agent simulation, on the agentic-swarm page**',
    '',
    list(fixed.swarm),
    '- While waiting: 23 of 24 done. Waiting for agent 17. (10 to 40) minutes.',
    '- While running in waves: Wave (1 to 4) of 4.',
    '',
    '**The contract-months drawing, on the back-tester page**',
    '',
    list(fixed.months),
    '- Label on the second mark: “Sold”',
    '',
    '## Resume page',
    '',
    `- Page title: Resume | ${profile.name}`,
    `- Heading and role: ${profile.name}; ${profile.role}`,
    `- Contact line: ${contactEmail}, pawelbuilds.com, the GitHub address, LinkedIn. There is no phone number, street address or education.`,
    `- Button: ${fixed.resume[0]}`,
    `- Summary: ${profile.hero.tagline} ${profile.bio[0]}`,
    '- Experience: the four jobs above, with the seven pieces of ChainIT work from /work/chainit',
    `- Projects: ${projects.map((item) => item.title).join(', ')}. Each has its state, its line and its figure from the plate. The back-tester has its correction in place of the figure.`,
    `- Tools: the tools sentence from About, then: ${profile.bio[3]}`,
    '',
    '## Page not found',
    '',
    list(fixed.notFound),
    '',
    '## Dropped by the new design',
    '',
    '- The hero greeting “Hi, I’m”, the longer hero intro and the button “See what I’ve built”',
    '- The header links Experience, Projects and Contact, and the phone menu',
    '- The project filter labels, “Show More” and “Show Less”',
    '- The “Fork this site” section. The footer keeps the link to the code and the credit.',
    '- The assistant’s speech bubble and floating button. The assistant is now a section of the home page.',
    '- The line about university in About, at Pawel’s request',
    '- The resume answer “There’s no resume on the site right now”, replaced by a link to the resume page',
    ''
  ];
  return parts.join('\n').replace(/\n{3,}/g, '\n\n');
}

describe('docs/rebuild/COPY.md', () => {
  it('matches what the data files say', async () => {
    await expect(build()).toMatchFileSnapshot('../docs/rebuild/COPY.md');
  });

  it('lists only component strings that are still in the source', () => {
    const files = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? files(path) : [path];
      });
    const source = files('src')
      .filter((path) => /\.(astro|ts)$/.test(path))
      .map((path) => readFileSync(path, 'utf8'))
      .join('\n')
      .replace(/\s+/g, ' ');
    const missing = Object.values(fixed)
      .flat()
      .filter((text) => !source.includes(text));
    expect(missing).toEqual([]);
  });
});
