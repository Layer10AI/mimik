// @vitest-environment jsdom
import type { Step } from '@mimik/core/guides/types';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { useFullviewStore } from '../../../stores/fullview';
import { StepRail } from '../StepRail';

globalThis.IntersectionObserver ??= class {
  observe() {}
  disconnect() {}
} as unknown as typeof IntersectionObserver;

const steps = [
  { id: 'a', description: 'Click New order' },
  { id: 'note', blockType: 'callout', description: 'Ask finance first' },
  { id: 'b', description: 'Click Submit' },
] as Step[];

afterEach(() => useFullviewStore.setState({ activeStepId: null, scrollToStepId: null }));

describe('StepRail', () => {
  it('lists the steps with their numbers and leaves blocks out', () => {
    render(<StepRail steps={steps} screenshots={new Map()} />);
    expect(screen.getAllByRole('button').map((item) => item.textContent)).toEqual([
      '1Click New order',
      '2Click Submit',
    ]);
  });

  it('marks the first step until another is on screen, and scrolls to the one chosen', () => {
    render(<StepRail steps={steps} screenshots={new Map()} />);
    const [first, second] = screen.getAllByRole('button') as [HTMLElement, HTMLElement];
    expect(first.getAttribute('aria-current')).toBe('step');

    fireEvent.click(second);
    expect(useFullviewStore.getState().scrollToStepId).toBe('b');
    expect(second.getAttribute('aria-current')).toBe('step');
    expect(first.hasAttribute('aria-current')).toBe(false);
  });
});
