import { ScreenshotView, StepSourceBadge, Tooltip, TooltipContent, TooltipTrigger } from '@mimik/ui';
import { Loader2, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { i18n } from '#imports';
import type { Screenshot, Step } from '@/core/guides/types';
import { timeAgo } from './lib/time-ago';

interface RecordingStepProps {
  step: Step;
  number: number | undefined;
  screenshot: Screenshot | undefined;
  newest: boolean;
  transcribing: boolean;
  domain: string;
  onDelete: () => void;
}

export function RecordingStep({
  step,
  number,
  screenshot,
  newest,
  transcribing,
  domain,
  onDelete,
}: RecordingStepProps) {
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    if (!newest) return;
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
    const scroll = () => ref.current?.scrollIntoView({ behavior, block: 'nearest' });
    scroll();
    const timer = setTimeout(scroll, 300);
    return () => clearTimeout(timer);
  }, [newest]);

  return (
    <li ref={ref} className="group relative flex scroll-my-5 gap-3 pb-6 last:pb-0">
      <span aria-hidden="true" className="absolute top-9 bottom-1.5 left-[13px] w-0.5 bg-border group-last:hidden" />
      <span
        className={`flex h-7 min-w-7 shrink-0 items-center justify-center self-start rounded-lg px-1 text-sm font-bold tabular-nums ${newest ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground'}`}
      >
        {number}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-start gap-1">
          {step.aiPending ? (
            <p className="flex flex-1 items-center gap-2 pt-1 text-sm leading-snug text-muted-foreground">
              <Loader2 size={16} className="shrink-0 animate-spin" />
              {i18n.t(transcribing ? 'editor.transcribingStepDescription' : 'editor.writingStepDescription')}
            </p>
          ) : (
            <p
              className={`min-w-0 flex-1 break-words leading-snug text-foreground ${newest ? 'pt-0.5 text-base font-semibold' : 'pt-1 text-sm font-medium'}`}
            >
              {step.description}
            </p>
          )}
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onDelete}
                aria-label={i18n.t('recording.deleteStep')}
                className="-mt-1 -mr-2 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground opacity-0 transition-opacity hover:bg-secondary hover:text-destructive focus-visible:opacity-100 group-hover:opacity-100 motion-reduce:transition-none"
              >
                <X size={16} />
              </button>
            </TooltipTrigger>
            <TooltipContent align="end">{i18n.t('recording.deleteStep')}</TooltipContent>
          </Tooltip>
        </div>
        {screenshot && (
          <ScreenshotView
            screenshot={screenshot}
            alt={step.description}
            className={`mt-2 !border-0 shadow-frame ${newest ? '!rounded-xl' : 'max-w-36'}`}
            crop
            animate={newest}
            readOnly
          />
        )}
        {newest && (
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="tabular-nums">{timeAgo(step.timestamp)}</span>
            <span className="truncate">{domain}</span>
            {!step.aiPending && <StepSourceBadge source={step.descriptionSource} />}
          </p>
        )}
      </div>
    </li>
  );
}
