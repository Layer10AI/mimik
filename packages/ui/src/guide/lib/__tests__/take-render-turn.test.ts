import { describe, expect, it } from 'vitest';
import { takeRenderTurn } from '../take-render-turn';

describe('takeRenderTurn', () => {
  it('runs four at a time, in order, and carries on past one that fails', async () => {
    let running = 0;
    let most = 0;
    const started: number[] = [];
    const jobs = Array.from({ length: 12 }, (_, i) =>
      takeRenderTurn(async () => {
        started.push(i);
        most = Math.max(most, ++running);
        await new Promise((resolve) => setTimeout(resolve, 2));
        running--;
        if (i === 1) throw new Error('unreadable');
        return i;
      }),
    );
    const settled = await Promise.allSettled(jobs);
    expect(most).toBe(4);
    expect(started).toEqual([...started].sort((a, b) => a - b));
    expect(settled.filter((job) => job.status === 'fulfilled')).toHaveLength(11);
  });
});
