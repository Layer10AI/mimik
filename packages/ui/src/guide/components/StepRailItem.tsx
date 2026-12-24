import type { Screenshot, Step } from '@mimik/core/guides/types';
import { useEffect, useRef } from 'react';
import { useSeen } from '../hooks/use-seen';
import { ScreenshotView } from './ScreenshotView';

interface StepRailItemProps {
  step: Step;
  number: number;
  screenshot: Screenshot | undefined;
  ratio: number | undefined;
  current: boolean;
  onSelect: (stepId: string) => void;
}

export function StepRailItem({ step, number, screenshot, ratio, current, onSelect }: StepRailItemProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const seen = useSeen(ref);

  useEffect(() => {
    const item = ref.current;
    const rail = item?.closest('nav');
    if (!current || !item || !rail) return;
    const box = item.getBoundingClientRect();
    const view = rail.getBoundingClientRect();
    if (box.top < view.top) rail.scrollTop += box.top - view.top;
    else if (box.bottom > view.bottom) rail.scrollTop += box.bottom - view.bottom;
  }, [current]);

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onSelect(step.id)}
      aria-current={current ? 'step' : undefined}
      className={`flex w-full flex-col gap-2 rounded-xl p-2 text-left transition-colors ${current ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:bg-background hover:text-foreground'}`}
    >
      {screenshot && (
        <span
          className="block w-full overflow-hidden rounded-lg bg-background shadow-frame"
          style={{ aspectRatio: ratio }}
        >
          {seen && (
            <ScreenshotView screenshot={screenshot} crop cache cover readOnly className="!rounded-none !border-0" />
          )}
        </span>
      )}
      <span className="flex gap-2 text-sm font-medium leading-snug">
        <span className="min-w-3 shrink-0 tabular-nums">{number}</span>
        <span className="line-clamp-2 min-w-0 break-words">{step.description}</span>
      </span>
    </button>
  );
}
