/**
 * Sliding-window rate limiter. Several windows can be combined,
 * e.g. "3 per second AND 30 per minute". Calls are serialized.
 */
export type RateRule = { limit: number; windowMs: number };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export class RateLimiter {
  private stamps: number[] = [];
  private queue: Promise<void> = Promise.resolve();
  private readonly maxWindow: number;

  constructor(private readonly rules: RateRule[]) {
    this.maxWindow = Math.max(...rules.map((r) => r.windowMs));
  }

  /** Resolves when one more request may be sent. */
  acquire(): Promise<void> {
    const next = this.queue.then(() => this.waitForSlot());
    this.queue = next.catch(() => undefined);
    return next;
  }

  private async waitForSlot(): Promise<void> {
    for (;;) {
      const now = Date.now();
      this.stamps = this.stamps.filter((t) => now - t < this.maxWindow);
      let wait = 0;
      for (const { limit, windowMs } of this.rules) {
        const inWindow = this.stamps.filter((t) => now - t < windowMs);
        if (inWindow.length >= limit) {
          wait = Math.max(wait, inWindow[inWindow.length - limit] + windowMs - now);
        }
      }
      if (wait <= 0) {
        this.stamps.push(now);
        return;
      }
      await sleep(wait + 5);
    }
  }
}
