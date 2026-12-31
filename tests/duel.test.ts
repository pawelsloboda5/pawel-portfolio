/** The duel re-creation's round: what each order of answers and writes leaves behind. */

import { describe, expect, it } from 'vitest';
import { Round, type Player } from '../src/lib/duelRound';

type Move = ['answer' | 'write', Player];

/** Plays a list of moves and returns every line logged. */
function play(locked: boolean, moves: Move[]) {
  const round = new Round(locked);
  const lines: string[] = [];
  const due: Player[] = [];
  for (const [kind, player] of moves) {
    if (kind === 'answer') {
      lines.push(...round.answer(player));
    } else {
      const result = round.write(player);
      lines.push(...result.lines);
      if (result.next) due.push(result.next);
    }
  }
  // Whoever took the lock after a write is written last, as the page does.
  for (const player of due) lines.push(...round.write(player).lines);
  return { round, lines };
}

describe('without the lock', () => {
  it('counts both answers when the second arrives after the first is written', () => {
    const { round, lines } = play(false, [['answer', 'A'], ['write', 'A'], ['answer', 'B'], ['write', 'B']]);
    expect(lines).toEqual([
      'Player A reads the round: 0 of 2 answers.',
      'Player A writes 1 of 2.',
      'Player B reads the round: 1 of 2 answers.',
      'Player B writes 2 of 2.'
    ]);
    expect(round.done).toBe(true);
    expect(round.ok).toBe(true);
  });

  it('without the lock, counts one of two answers when the second arrives before the first is written', () => {
    const { round, lines } = play(false, [['answer', 'A'], ['answer', 'B'], ['write', 'A'], ['write', 'B']]);
    expect(lines).toEqual([
      'Player A reads the round: 0 of 2 answers.',
      'Player B reads the round: 0 of 2 answers.',
      'Player A writes 1 of 2.',
      'Player B writes 1 of 2.'
    ]);
    expect(round.count).toBe(1);
    expect(round.done).toBe(true);
    expect(round.ok).toBe(false);
  });
});

describe('with the lock', () => {
  it('makes the second answer wait, so both are counted', () => {
    const { round, lines } = play(true, [['answer', 'A'], ['answer', 'B'], ['write', 'A']]);
    expect(lines).toEqual([
      'Player A takes the lock and reads the round: 0 of 2 answers.',
      'Player B waits for the lock.',
      'Player A writes 1 of 2 and lets go of the lock.',
      'Player B takes the lock and reads the round: 1 of 2 answers.',
      'Player B writes 2 of 2 and lets go of the lock.'
    ]);
    expect(round.done).toBe(true);
    expect(round.ok).toBe(true);
  });

  it('counts both answers when they arrive one after the other', () => {
    const { round } = play(true, [['answer', 'B'], ['write', 'B'], ['answer', 'A'], ['write', 'A']]);
    expect(round.count).toBe(2);
    expect(round.ok).toBe(true);
  });
});

describe('whatever the order', () => {
  // The page writes each answer some time after it was read. Try every point at which
  // the second player's answer can arrive, with either player first.
  const orders: Move[][] = [];
  for (const [first, second] of [['A', 'B'], ['B', 'A']] as [Player, Player][]) {
    orders.push([['answer', first], ['answer', second], ['write', first], ['write', second]]);
    orders.push([['answer', first], ['answer', second], ['write', second], ['write', first]]);
    orders.push([['answer', first], ['write', first], ['answer', second], ['write', second]]);
  }

  it.each([true, false])('the round always finishes (lock on: %s)', (locked) => {
    for (const moves of orders) {
      const { round } = play(locked, moves);
      expect(round.done, JSON.stringify(moves)).toBe(true);
      if (locked) expect(round.ok, JSON.stringify(moves)).toBe(true);
    }
  });

  it('ignores a second answer from the same player', () => {
    const round = new Round(false);
    round.answer('A');
    expect(round.answer('A')).toEqual([]);
    round.write('A');
    expect(round.write('A').lines).toEqual([]);
    expect(round.count).toBe(1);
    expect(round.done).toBe(false);
  });
});
