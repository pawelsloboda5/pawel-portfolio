/**
 * The round behind the duel re-creation, with no timers and no page in it. An answer
 * reads how many answers the round has, and some time later writes that number plus one.
 * Without the lock, an answer that arrives between another's read and its write reads the
 * old number. With the lock it waits its turn.
 *
 * Every answer that arrives is written, whatever the order of calls, so the demo can't
 * be left half-finished.
 */

export type Player = 'A' | 'B';

export class Round {
  count = 0;
  readonly answered = new Set<Player>();
  /** What each answer read and has not written yet. */
  private reads = new Map<Player, number>();
  private holder: Player | null = null;
  private queue: Player[] = [];

  constructor(readonly locked: boolean) {}

  /** A player's answer arrives. Returns what to log now. A second answer from the same player is ignored. */
  answer(player: Player): string[] {
    if (this.answered.has(player)) return [];
    this.answered.add(player);
    if (!this.locked) return [this.read(player)];
    if (this.holder) {
      this.queue.push(player);
      return [`Player ${player} waits for the lock.`];
    }
    this.holder = player;
    return [this.read(player)];
  }

  /** True when this player's answer has read the round and is due to write. */
  due(player: Player): boolean {
    return this.reads.has(player);
  }

  /**
   * The player's write lands. Returns what to log, and the player who took the lock
   * after it, whose own write is now due.
   */
  write(player: Player): { lines: string[]; next?: Player } {
    const before = this.reads.get(player);
    if (before === undefined) return { lines: [] };
    this.reads.delete(player);
    this.count = before + 1;
    if (!this.locked) return { lines: [`Player ${player} writes ${this.count} of 2.`] };

    const lines = [`Player ${player} writes ${this.count} of 2 and lets go of the lock.`];
    const next = this.queue.shift();
    this.holder = next ?? null;
    if (next) lines.push(this.read(next));
    return { lines, next };
  }

  /** Both players have answered and nothing is left to write. */
  get done(): boolean {
    return this.answered.size === 2 && this.reads.size === 0 && this.queue.length === 0;
  }

  /** The round can move on only when both answers were counted. */
  get ok(): boolean {
    return this.count === 2;
  }

  private read(player: Player): string {
    this.reads.set(player, this.count);
    return this.locked
      ? `Player ${player} takes the lock and reads the round: ${this.count} of 2 answers.`
      : `Player ${player} reads the round: ${this.count} of 2 answers.`;
  }
}
