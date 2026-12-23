import type { Step } from '@/core/guides/types';

export function newestStepId(steps: Step[]): string | null {
  let newest: Step | null = null;
  for (const step of steps) if (!newest || step.timestamp >= newest.timestamp) newest = step;
  return newest?.id ?? null;
}
