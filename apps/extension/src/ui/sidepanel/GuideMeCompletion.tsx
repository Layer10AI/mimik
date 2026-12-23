import { useEffect, useState } from 'react';
import { i18n } from '#imports';
import { getStepsForGuide } from '@/core/guides/service';
import type { Step } from '@/core/guides/types';
import { CheckIcon } from './CheckIcon';
import { CoolMascot } from './CoolMascot';

interface GuideMeCompletionProps {
  guideId: string;
  onDone: () => void;
  onRunAgain: (guideId: string) => void;
}

export function GuideMeCompletion({ guideId, onDone, onRunAgain }: GuideMeCompletionProps) {
  const [steps, setSteps] = useState<Step[]>([]);

  useEffect(() => {
    getStepsForGuide(guideId).then(setSteps);
  }, [guideId]);

  return (
    <div className="min-h-dvh bg-card flex flex-col px-5">
      <div className="flex flex-col items-center text-center pt-10 pb-4">
        <CoolMascot />
        <h1 className="text-2xl font-bold text-balance text-foreground mb-2">{i18n.t('guidemeCompletion.title')}</h1>
        <p className="text-sm text-muted-foreground">
          {i18n.t('guidemeCompletion.stepsCompletedPlural', [String(steps.length)])}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        <div className="flex flex-col gap-2">
          {steps.map((step) => (
            <div key={step.id} className="flex items-center gap-3 text-left">
              <div className="size-7 rounded-lg bg-success flex items-center justify-center shrink-0">
                <CheckIcon />
              </div>
              <span className="text-sm text-muted-foreground">{step.description}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-2.5 py-5">
        <button
          onClick={onDone}
          className="flex-1 h-12 rounded-xl font-semibold text-sm bg-secondary text-foreground hover:bg-lavender transition-colors"
        >
          {i18n.t('guidemeCompletion.allDone')}
        </button>
        <button
          onClick={() => onRunAgain(guideId)}
          className="flex-1 h-12 rounded-xl font-semibold text-sm bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          {i18n.t('guidemeCompletion.runAgain')}
        </button>
      </div>
    </div>
  );
}
