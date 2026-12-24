import { describe, expect, it } from 'vitest';
import type { Step } from '@/core/guides/types';
import { newestStepId } from '../lib/newest-step-id';

const step = (id: string, timestamp: number) => ({ id, timestamp }) as Step;

describe('newestStepId', () => {
  it('finds a step inserted in the middle of a guide', () => {
    expect(newestStepId([step('a', 1), step('new', 9), step('b', 2)])).toBe('new');
  });

  it('takes the later one when two share a time, and nothing from an empty guide', () => {
    expect(newestStepId([step('a', 1), step('b', 1)])).toBe('b');
    expect(newestStepId([])).toBeNull();
  });
});
