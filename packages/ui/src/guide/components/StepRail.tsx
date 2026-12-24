import { i18n } from '@mimik/core/env';
import { stepNumbers } from '@mimik/core/guides/blocks';
import type { Screenshot, Step } from '@mimik/core/guides/types';
import { dominantRatio } from '@mimik/core/screenshot/geometry';
import { useFullview } from '../../stores/use-fullview';
import { StepRailItem } from './StepRailItem';

interface StepRailProps {
  steps: Step[];
  screenshots: Map<string, Screenshot>;
}

export function StepRail({ steps, screenshots }: StepRailProps) {
  const { activeStepId, setActiveStepId, scrollToStep } = useFullview((s) => ({
    activeStepId: s.activeStepId,
    setActiveStepId: s.setActiveStepId,
    scrollToStep: s.scrollToStep,
  }));
  const numbers = stepNumbers(steps);
  const ratio = dominantRatio(screenshots);
  const current = activeStepId !== null && numbers.has(activeStepId) ? activeStepId : steps[0]?.id;

  return (
    <nav
      aria-label={i18n.t('export.steps')}
      className="sticky top-[72px] hidden h-[calc(100dvh-88px)] w-[228px] shrink-0 flex-col gap-1 self-start overflow-y-auto overscroll-contain border-r border-border px-3 pb-4 @min-[1000px]:flex"
    >
      {steps.map((step) => {
        const number = numbers.get(step.id);
        if (number === undefined) return null;
        return (
          <StepRailItem
            key={step.id}
            step={step}
            number={number}
            screenshot={screenshots.get(step.id)}
            ratio={ratio}
            current={step.id === current}
            onSelect={(stepId) => {
              setActiveStepId(stepId);
              scrollToStep(stepId);
            }}
          />
        );
      })}
    </nav>
  );
}
