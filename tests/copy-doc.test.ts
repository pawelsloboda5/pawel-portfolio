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
import { calls } from '../src/data/calls';
import { chatbotConfig, quickActions } from '../src/data/chatbotData';
import { experiences } from '../src/data/experiences';
import { otherProjects } from '../src/data/otherProjects';
import { profile } from '../src/data/profile';
import { shots } from '../src/data/shots';
import { contactEmail, featured, nextLine, nextWork, questionRows, stateLine, work } from '../src/data/work';
import { generateResponse } from '../src/utils/responseEngine';
import { siteConfig } from '../src/utils/seo';
import type { WorkPage } from '../src/types/work';

/** Strings written in components and scripts, by where a visitor meets them. */
const fixed = {
  header: ['Skip to content', 'Pawel Sloboda', 'Work', 'Results', 'Email'],
  hero: [
    'your guess',
    'measured',
    'Show the result',
    'Call another one',
    'Start again',
    'You called it. ',
    'You said ',
    'How these three were measured'
  ],
  home: [
    'Questions the other projects answer',
    'Smaller projects',
    'Where I’ve worked',
    'Read about my work at ChainIT',
    'The two public servers',
    'Code on GitHub'
  ],
  workPage: [
    'What it is',
    'What I built there',
    'The evidence',
    'What went wrong',
    'Built with',
    'Links',
    'Next question',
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
    'An answer reads the round when its button is pressed and writes a moment later. A second answer that arrives in between reads the old number.',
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
    'Two contract months in one price file',
    'Two price lines at different levels, one for each contract month. A trade is bought on the lower line and “sold” on the upper one.',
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
  notFound: ['Page not found', 'There’s no page here. The projects are on the home page.', 'Go to the home page'],
  /** Names read by a screen reader and not shown. */
  spoken: ['Site', 'Conversation', 'Some places to start', 'What happened', 'Next question']
} as const;

const list = (items: readonly string[]) => items.map((item) => `- ${item}`).join('\n');
const quote = (text: string) => text.split('\n').map((line) => `> ${line}`).join('  \n');

function pageBlock(item: WorkPage): string {
  const shot = shots[item.slug];
  const out = [
    `### /work/${item.slug}`,
    '',
    `- Page title: ${item.title}: ${item.summary} | ${siteConfig.name}`,
    `- Share image alt text: “${item.question}” in large letters, with ${item.title} under it.`,
    `- Heading: ${item.question}`,
    `- Under the heading: ${stateLine(item)}`,
    `- Description for search and share previews, and the line on the resume: ${item.say}`,
    '',
    '**What it is**',
    '',
    ...item.description.flatMap((p) => [p, '']),
    ...(item.figure && !item.correction ? [`- Figure: **${item.figure.value}** ${item.figure.label}`, ''] : []),
    ...(item.facts?.length ? [list(item.facts), ''] : []),
    `**${item.kind === 'job' ? 'What I built there' : 'The evidence'}**`,
    ''
  ];
  if (item.correction) {
    out.push(
      `- Struck out: **${item.correction.was.value}** ${item.correction.was.label}`,
      `- Under it: **${item.correction.now.value}** ${item.correction.now.label}`,
      ''
    );
  }
  // In the order the page shows them.
  for (const kind of item.evidence) {
    if ((kind === 'work-items' || kind === 'servers') && item.rows?.length) {
      for (const row of item.rows) out.push(`- **${row.title}.** ${row.text}`);
      out.push('');
    }
    if (kind === 'bars' && item.bars?.length) {
      for (const pair of item.bars) {
        const unit = pair.unit === '%' ? '%' : ` ${pair.unit}`;
        out.push(
          `- ${pair.label}, ${pair.date}: ${pair.mine.name} ${pair.mine.value}${unit}; ${pair.other.name} ${pair.other.value}${unit}.${pair.note ? ` ${pair.note}` : ''}`
        );
      }
      out.push('');
    }
    if (kind === 'duel') out.push('- The duel re-creation (strings under “Demos”).', '');
    if (kind === 'swarm') out.push('- The agent simulation (strings under “Demos”).', '');
    if (kind === 'months') out.push('- The contract-months drawing (strings under “Demos”).', '');
    if (kind === 'shot' && shot) {
      out.push(`- Picture alt text: ${shot.alt}`);
      if (shot.phone) out.push(`- On a phone the picture is a closer crop, and the caption begins: ${shot.phone.alt}`);
      out.push(`- Caption: ${shot.caption}`, '');
    }
  }
  if (item.measured) {
    out.push('**How this was measured**', '', `- What was tested: ${item.measured.tested}`);
    if (item.measured.cantTell) out.push(`- What it can’t tell you: ${item.measured.cantTell}`);
    if (item.measured.before) out.push(`- What happened before: ${item.measured.before}`);
    out.push('');
  }
  if (item.slug === 'chainit') out.push(`- Link under the list: ${fixed.workPage[11]} (/work/tool-servers)`, '');
  if (item.wentWrong) out.push('**What went wrong**', '', ...item.wentWrong.flatMap((p) => [p, '']));
  if (item.builtWith.length) out.push(`**Built with** ${item.builtWith.join(', ')}.`, '');
  if (item.links.length) out.push(...item.links.map((link) => `- Link: ${link.label} (${link.href})`), '');
  const next = nextWork(item.slug);
  out.push(`- Next question: ${next.question} ${nextLine(next)}`, '');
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
    '- Home page: “Pawel Sloboda” on the left; links Work, Results, Email',
    '- Other pages: “Pawel Sloboda”, linked to the home page; the same three links, pointing at the home page',
    '',
    '## Home page',
    '',
    '### Call one',
    '',
    `- Headline: ${profile.hero.tagline}`,
    `- Under it: ${profile.hero.intro}`,
    '- Labels beside the number: “your guess”, then “measured”',
    '- Button: “Show the result”, then “Call another one”, and “Start again” after the last question',
    '- The answer starts with what the visitor said, for example “You said 50%.” An exact guess starts with “You called it.” instead.',
    '',
    'The questions, in order. With script off all three are on the page as plain text, each with its answer.',
    '',
    ...calls.flatMap((call, i) => [
      `**${i + 1}. ${call.project}**`,
      '',
      `- Question: ${call.question}`,
      `- Answer: **${call.head}** ${call.body}`,
      `- Slider: 0 to ${call.max.toLocaleString('en-US')}${call.unit}, starting at ${call.start.toLocaleString('en-US')}${call.unit}`,
      ''
    ]),
    `Under the game, a panel that opens: “${fixed.hero[7]}”. It is there with script off and it prints open.`,
    '',
    ...calls.map((call) => `- **${call.project}, ${call.date}.** ${call.source} ${call.limits}`),
    '',
    '### One project in full',
    '',
    `- Question: ${featured.question}`,
    `- Under it: ${stateLine(featured)}`,
    `- Line: ${featured.say}`,
    `- Picture caption: ${shots[featured.slug].caption}`,
    '- The three pairs of bars and “How this was measured”, as on its page',
    `- Link: Read about ${featured.linkName ?? featured.title}`,
    '',
    '### Questions the other projects answer',
    '',
    ...questionRows.map((item) => `- ${item.question} ${stateLine(item)}`),
    '',
    '### Smaller projects',
    '',
    'Each row shows the name and the first sentence. It opens to the rest.',
    '',
    ...otherProjects.flatMap((project) => [
      `**${project.title}.** ${project.description}`,
      '',
      ...(project.techStack.length ? [`- Built with ${project.techStack.join(', ')}.`] : []),
      ...(project.externalUrl ? [`- Link: ${project.externalUrl}`] : []),
      ...(project.githubUrl ? [`- Code on GitHub (a screen reader hears “Code on GitHub, ${project.title}”): ${project.githubUrl}`] : []),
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
    `- When the server can’t be reached: a starter question gets its written answer below with the line “${fixed.assistant[6]}”; any other question gets “${fixed.assistant[7]}”`,
    '- While an answer is on its way the starter buttons and “Send” are dimmed and do nothing.',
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
    '### Get in touch',
    '',
    `- Heading: ${fixed.contact[0]}`,
    `- Line: ${profile.contact}`,
    `- Address, as a link that opens an email: ${contactEmail}`,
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
    'Each page opens with its question and ends with “Next question” and the question of the page after it.',
    '',
    ...work.flatMap((item) => [pageBlock(item)]),
    '## Demos',
    '',
    '**The duel, on the SecuSpark page**',
    '',
    list(fixed.duel),
    '- Status line: Round 3. 0 of 2 answers recorded.',
    '- Steps without the lock, both at once: Player A reads the round: 0 of 2 answers. Player B reads the round: 0 of 2 answers. Player A writes 1 of 2. Player B writes 1 of 2.',
    '- Steps with the lock, both at once: Player A takes the lock and reads the round: 0 of 2 answers. Player B waits for the lock. Player A writes 1 of 2 and lets go of the lock. Player B takes the lock and reads the round: 1 of 2 answers. Player B writes 2 of 2 and lets go of the lock.',
    '- A button that can do nothing more is dimmed. It has no words of its own.',
    '',
    '**The agent simulation, on the agentic-swarm page**',
    '',
    list(fixed.swarm),
    '- While waiting: 23 of 24 done. Waiting for agent 17. (10 to 40) minutes.',
    '- While running in waves: Wave (1 to 4) of 4.',
    '',
    '**The contract-months drawing, on the back-tester page**',
    '',
    list(fixed.months.slice(0, 3)),
    '- Label on the second mark: “Sold”',
    `- Read by a screen reader in place of the picture: ${fixed.months[3]}. ${fixed.months[4]}`,
    `- Caption: ${fixed.months[5]}`,
    '',
    '## Names a screen reader hears',
    '',
    '- The header links: “Site”',
    '- The assistant’s conversation: “Conversation”; its starter buttons: “Some places to start”',
    '- The duel’s list of steps: “What happened”',
    '- The link at the foot of a work page: “Next question”',
    '',
    '## Resume page',
    '',
    `- Page title: Resume | ${profile.name}`,
    `- Description: Resume of ${profile.name}, ${profile.role} at ChainIT.`,
    `- Heading and role: ${profile.name}; ${profile.role}`,
    `- Contact line: ${contactEmail}, pawelbuilds.com, the GitHub address, the LinkedIn address. There is no phone number, street address or education.`,
    `- Button: ${fixed.resume[0]}`,
    `- Summary: ${profile.hero.tagline} ${profile.bio[0]}`,
    '- Experience: the four jobs above, with the seven pieces of ChainIT work from /work/chainit',
    `- Projects: ${projects.map((item) => item.title).join(', ')}. Each has its state, its line and its figure. The back-tester has both paragraphs of “What went wrong” in place of the figure, so the first return never appears without the loss.`,
    `- Tools: the tools sentence from About, then: ${profile.bio[3]}`,
    '',
    '## Page not found',
    '',
    `- Page title: Page not found | ${profile.name}`,
    list(fixed.notFound),
    '',
    '## Dropped by the new design',
    '',
    '- The hero greeting “Hi, I’m”, the longer hero intro and the button “See what I’ve built”',
    '- The header links About, Experience, Projects, Contact and Resume, and the phone menu. The old addresses #about, #experience, #projects and #contact still land on their sections, and the resume is linked from “Get in touch”.',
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
