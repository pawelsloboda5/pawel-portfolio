/** Rules the copy has to keep: dated numbers, plate order, and nothing left over from the old site. */

import { describe, expect, it } from 'vitest';
import { allPlates, contactPlate, heroPlate, nextWork, work } from '../src/data/work';
import { experiences } from '../src/data/experiences';
import { otherProjects } from '../src/data/otherProjects';
import { profile } from '../src/data/profile';
import { shots } from '../src/data/shots';
import { RateLimiter } from '../src/lib/rateLimit';
import { generateResponse } from '../src/utils/responseEngine';

const YEAR = /\b20\d\d\b/;

describe('numbers keep their dates', () => {
  const figures = allPlates.flatMap((plate) => [
    ...(plate.figure ? [[`${plate.title}, front`, plate.figure] as const] : []),
    ...(plate.back ? [[`${plate.title}, back`, plate.back.now] as const] : [])
  ]);

  it.each(figures)('%s: the label says when', (_where, figure) => {
    expect(figure.date).toMatch(YEAR);
    // The date has to be on the page, not only in the data.
    expect(figure.label).toMatch(YEAR);
  });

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

describe('plates', () => {
  it('are in the agreed order', () => {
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

  it('turn over only where a failure is on record', () => {
    expect(work.filter((item) => item.back).map((item) => item.slug)).toEqual([
      'chainit',
      'kinetomo',
      'secuspark',
      'agentic-swarm',
      'back-tester'
    ]);
    for (const item of work) expect(Boolean(item.back), item.slug).toBe(Boolean(item.wentWrong));
  });

  it('have unique ids, which become anchors', () => {
    const ids = allPlates.map((plate) => plate.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(heroPlate.id).toBe('top');
    expect(contactPlate.id).toBe('contact');
  });

  it('link round in a loop', () => {
    expect(nextWork('chainit').slug).toBe('kinetomo');
    expect(nextWork('cpr-metro').slug).toBe('chainit');
  });

  it('have a screenshot only where one exists, each with alt text', () => {
    expect(Object.keys(shots).sort()).toEqual(['cpr-metro', 'fieldliaison', 'kinetomo', 'secuspark']);
    for (const shot of Object.values(shots)) expect(shot.alt.length).toBeGreaterThan(20);
  });
});

describe('copy that was withdrawn stays out', () => {
  const everything = JSON.stringify({ profile, experiences, otherProjects, work });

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
