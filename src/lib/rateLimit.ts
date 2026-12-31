/**
 * A sliding-window limit held in memory. It protects one server instance: instances don't
 * share it, so it slows abuse down and does not replace a spending cap at the provider.
 */

export interface Limit {
  /** Most calls allowed inside the window. */
  max: number;
  windowMs: number;
}

export class RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly limit: Limit,
    /** Most keys remembered. The oldest is dropped past this, so memory can't grow without end. */
    private readonly maxKeys = 5000
  ) {}

  /** Records one call for `key` and says whether it is allowed. */
  take(key: string, now = Date.now()): boolean {
    const since = now - this.limit.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((at) => at > since);
    if (recent.length >= this.limit.max) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.delete(key);
    this.hits.set(key, recent);
    if (this.hits.size > this.maxKeys) {
      const oldest = this.hits.keys().next().value;
      if (oldest !== undefined) this.hits.delete(oldest);
    }
    return true;
  }
}
