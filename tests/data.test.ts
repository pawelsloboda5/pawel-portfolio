/** Rules the copy has to keep: dated numbers, the agreed order, and nothing left over from the old site. */

import { describe, expect, it } from 'vitest';
import { calls } from '../src/data/calls';
import { featured, nextLine, nextWork, questionRows, stateLine, work } from '../src/data/work';
import { featuredProjects } from '../src/data/featuredProjects';
import { experiences } from '../src/data/experiences';
import { otherProjects } from '../src/data/otherProjects';
import { profile } from '../src/data/profile';
import { shots } from '../src/data/shots';
import { RateLimiter } from '../src/lib/rateLimit';
import { generateResponse } from '../src/utils/responseEngine';

const YEAR = /\b20\d\d\b/;

describe('numbers keep their dates', () => {
  const figures = work.flatMap((item) => [
    ...(item.figure ? [[`${item.title}, figure`, item.figure] as const] : []),
    ...(item.correction ? [[`${item.title}, corrected figure`, item.correction.now] as const] : [])
  ]);

  it.each(figures)('%s: the label says when', (_where, figure) => {
    expect(figure.date).toMatch(YEAR);
    // The date has to be on the page, not only in the data.
    expect(figure.label).toMatch(YEAR);
  });

  it('a corrected figure says when the first number was reported', () => {
    for (const item of work) if (item.correction) expect(item.correction.was.label, item.slug).toMatch(YEAR);
  });

  it.each(work.filter((item) => item.figure).map((item) => [item.title, item] as const))(
    '%s: the line under the question dates its numbers',
    (_title, item) => {
      expect(item.latest).toBe(item.figure?.date);
      expect(stateLine(item)).toContain(`Numbers from ${item.latest}.`);
    }
  );

  it.each(work.flatMap((item) => (item.bars ?? []).map((pair) => [`${item.title}: ${pair.label}`, pair] as const)))(
    '%s has a date and a scale that can be drawn',
    (_label, pair) => {
      expect(pair.date).toMatch(YEAR);
      expect(pair.mine.value).toBeGreaterThan(0);
      expect(pair.other.value).toBeGreaterThan(0);
    }
  );

  it.each(work.filter((item) => item.bars).map((item) => [item.title, item] as const))(
    '%s: a page with bars says how they were measured',
    (_title, item) => {
      expect(item.measured?.tested ?? item.bars?.[0].note).toMatch(YEAR);
    }
  );
});

describe('a number in a sentence has its date in the same paragraph', () => {
  // A paragraph is one string in the data files. A job's dates are part of its entry.
  const paragraphs: [string, string][] = [
    ...work.flatMap((item) => [
      ...item.description.map((text) => [`${item.slug}, what it is`, text] as [string, string]),
      ...(item.facts ?? []).map((text) => [`${item.slug}, a fact`, text] as [string, string]),
      ...(item.wentWrong ?? []).map((text) => [`${item.slug}, what went wrong`, text] as [string, string]),
      ...(item.rows ?? []).map((row) => [`${item.slug}, ${row.title}`, row.text] as [string, string]),
      ...Object.values(item.measured ?? {}).map((text) => [`${item.slug}, how it was measured`, text] as [string, string])
    ]),
    ...featuredProjects.flatMap((project) => [
      [`${project.id}, description`, project.description] as [string, string],
      [`${project.id}, short description`, project.mobileDescription ?? ''] as [string, string],
      ...(project.outcomes ?? []).map((text) => [`${project.id}, an outcome`, text] as [string, string]),
      ...(project.features ?? []).map((text) => [`${project.id}, a feature`, text] as [string, string])
    ]),
    ...experiences.flatMap((job) => [
      ...job.description.map((text) => [`${job.company}`, `${job.duration}. ${text}`] as [string, string]),
      ...(job.work ?? []).map((piece) => [`${job.company}, ${piece.title}`, piece.text] as [string, string])
    ]),
    ...otherProjects.map((project) => [project.title, project.description] as [string, string]),
    ...profile.bio.map((text, i) => [`About, paragraph ${i + 1}`, text] as [string, string]),
    ...calls.map((call) => [`hero, ${call.id}`, `${call.question} ${call.head} ${call.body}`] as [string, string]),
    // An entry of the hero's panel is headed by the project and the date.
    ...calls.map((call) => [`hero panel, ${call.id}`, `${call.project}, ${call.date}. ${call.source} ${call.limits}`] as [string, string]),
    ...Object.entries(shots).map(([name, shot]) => [`caption, ${name}`, shot.caption] as [string, string])
  ];

  /** Paragraphs with a digit and no date, each with the reason it is allowed. */
  const allowed: Record<string, string> = {
    'About, paragraph 4': 'AZ-900 and AI-900 are the names of two certificates. No date for either is on record.'
  };

  it('covers the copy', () => {
    expect(paragraphs.length).toBeGreaterThan(100);
  });

  it('finds no undated number', () => {
    const undated = paragraphs
      .filter(([, text]) => /\d/.test(text) && !YEAR.test(text))
      .map(([where]) => where)
      .filter((where) => !(where in allowed));
    expect(undated).toEqual([]);
  });

  it('has no exception that is no longer needed', () => {
    for (const where of Object.keys(allowed)) {
      const text = paragraphs.find(([name]) => name === where)?.[1] ?? '';
      expect(/\d/.test(text) && !YEAR.test(text), where).toBe(true);
    }
  });

  it.each(work.map((item) => [item.slug, item] as const))('%s: a number in its question has a date in the line under it', (_slug, item) => {
    if (/\d/.test(item.question)) {
      expect(stateLine(item)).toMatch(YEAR);
      expect(nextLine(item)).toMatch(YEAR);
    }
  });
});

describe('the smaller projects', () => {
  // Built, live and used by people are different claims, so each entry makes the one it can show.
  const STATE =
    /in development|isn’t released|site is live|runs on demo data|code is public|a prototype|private dashboard|only in my fork|server is off|public reference/;

  it.each(otherProjects.map((project) => [project.title, project] as const))('%s says what it is in words', (_title, project) => {
    expect(project.description).toMatch(STATE);
  });
});

describe('the questions in the hero', () => {
  it('open with a result that held up, and keep the worst one for last', () => {
    // Pawel's answer of 30 December 2026: the home page does not open with the phishing filter.
    expect(calls.map((call) => call.id)).toEqual(['agentic-swarm', 'kinetomo', 'cybercane']);
  });

  it.each(calls.map((call) => [call.id, call] as const))('%s can be drawn and answered', (_id, call) => {
    expect(call.max).toBeGreaterThan(0);
    expect(Number.isInteger(call.max)).toBe(true);
    expect(call.real).toBeGreaterThanOrEqual(0);
    expect(call.real).toBeLessThanOrEqual(call.max);
    expect(call.start).toBeGreaterThan(0);
    expect(call.start).toBeLessThanOrEqual(call.max);
    // A starting guess that is already right would give the game away.
    expect(call.start).not.toBe(call.real);
    expect(call.question.trim().endsWith('?')).toBe(true);
  });

  it.each(calls.map((call) => [call.id, call] as const))('%s says when, from where and with what limits', (_id, call) => {
    expect(call.date).toMatch(YEAR);
    // The date has to be on the page: in the question or in the answer.
    expect(`${call.question} ${call.body}`).toContain(call.date);
    expect(call.source.length).toBeGreaterThan(20);
    expect(call.limits.length).toBeGreaterThan(20);
  });

  it('says what the phishing test did not cover', () => {
    const cybercane = calls.find((call) => call.id === 'cybercane');
    expect(cybercane?.body).toMatch(/only the fixed rules/);
    expect(cybercane?.body).toMatch(/never scored the AI step/);
  });

  it('says the plugin was graded on written programs, not live runs', () => {
    expect(calls.find((call) => call.id === 'agentic-swarm')?.body).toMatch(/No live runs were tested/);
  });
});

describe('the work', () => {
  it('is in the agreed order', () => {
    expect(work.map((item) => item.slug)).toEqual([
      'chainit',
      'kinetomo',
      'secuspark',
      'agentic-swarm',
      'back-tester',
      'tool-servers',
      'fieldliaison',
      'cpr-metro'
    ]);
  });

  it('shows Kinetomo in full and lists the other six projects as questions', () => {
    expect(featured.slug).toBe('kinetomo');
    expect(questionRows.map((item) => item.slug)).toEqual([
      'secuspark',
      'agentic-swarm',
      'back-tester',
      'tool-servers',
      'fieldliaison',
      'cpr-metro'
    ]);
  });

  it('introduces every entry by a question of its own', () => {
    const questions = work.map((item) => item.question);
    for (const question of questions) expect(question.trim().endsWith('?'), question).toBe(true);
    expect(new Set(questions).size).toBe(questions.length);
  });

  it('says what went wrong only where a failure is on record', () => {
    expect(work.filter((item) => item.wentWrong).map((item) => item.slug)).toEqual([
      'chainit',
      'kinetomo',
      'secuspark',
      'agentic-swarm',
      'back-tester'
    ]);
  });

  it('never shows the back-tester’s first return without its correction', () => {
    const backTester = work.find((item) => item.slug === 'back-tester');
    expect(backTester?.correction?.was.value).toBe('21,289%');
    expect(backTester?.correction?.now.value).toBe('−152%');
  });

  it('has unique slugs, which become addresses', () => {
    const slugs = work.map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('links round in a loop', () => {
    expect(nextWork('chainit').slug).toBe('kinetomo');
    expect(nextWork('cpr-metro').slug).toBe('chainit');
  });

  it('has a screenshot only where one exists, each with alt text', () => {
    expect(Object.keys(shots).sort()).toEqual(['cpr-metro', 'fieldliaison', 'kinetomo', 'secuspark']);
    for (const shot of Object.values(shots)) expect(shot.alt.length).toBeGreaterThan(20);
  });
});

describe('copy that was withdrawn stays out', () => {
  const everything = JSON.stringify({ profile, experiences, otherProjects, work, calls });

  it('has no education in it', () => {
    expect(everything).not.toMatch(/Bowie|GPA|B\.S\.|college football/i);
  });

  it('does not point at a heading the new design dropped', () => {
    expect(everything).not.toMatch(/What I’ve built/);
  });

  it('lists four jobs and thirteen smaller projects', () => {
    expect(experiences).toHaveLength(4);
    expect(otherProjects).toHaveLength(13);
  });
});

describe('the assistant’s written answers', () => {
  it('answers each starter from the notes', () => {
    expect(generateResponse('What have you built?')).toContain('SecuSpark');
    expect(generateResponse('Where have you worked?')).toContain('ChainIT');
    expect(generateResponse('How can I contact you?')).toContain('pawelsloboda5@gmail.com');
  });

  it('says so when it has nothing', () => {
    expect(generateResponse('What is the weather?')).toMatch(/don’t have an answer/);
  });
});

describe('RateLimiter', () => {
  it('allows up to the limit inside the window, then refuses', () => {
    const limiter = new RateLimiter({ max: 3, windowMs: 1000 });
    expect([0, 1, 2].map((t) => limiter.take('a', t))).toEqual([true, true, true]);
    expect(limiter.take('a', 3)).toBe(false);
  });

  it('counts each key on its own', () => {
    const limiter = new RateLimiter({ max: 1, windowMs: 1000 });
    expect(limiter.take('a', 0)).toBe(true);
    expect(limiter.take('b', 0)).toBe(true);
    expect(limiter.take('a', 1)).toBe(false);
  });

  it('lets calls through again once the window has passed', () => {
    const limiter = new RateLimiter({ max: 1, windowMs: 1000 });
    expect(limiter.take('a', 0)).toBe(true);
    expect(limiter.take('a', 999)).toBe(false);
    expect(limiter.take('a', 1001)).toBe(true);
  });

  it('forgets the oldest key past its size limit', () => {
    const limiter = new RateLimiter({ max: 1, windowMs: 1000 }, 2);
    limiter.take('a', 0);
    limiter.take('b', 0);
    limiter.take('c', 0);
    expect(limiter.take('a', 1)).toBe(true);
    expect(limiter.take('c', 1)).toBe(false);
  });
});
