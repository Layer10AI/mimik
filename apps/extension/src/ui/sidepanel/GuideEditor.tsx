import { getMostCommonDomain } from '@mimik/core/guides/domain';
import { BlockCard, EmptyGuideState, FaviconImg, StepCard, Tooltip, TooltipContent, TooltipTrigger } from '@mimik/ui';
import { ArrowLeft, Maximize2, Play } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { i18n } from '#imports';
import { isReplayable } from '@/core/guideme/session';
import { actionSteps, isBlock, stepNumbers } from '@/core/guides/blocks';
import { getGuide, onGuidesChanged } from '@/core/guides/service';
import type { Guide, Screenshot, Step } from '@/core/guides/types';
import { dominantRatio } from '@/core/screenshot/geometry';
import { createTab } from '@/lib/browser-api/create-tab';
import { focusWindow } from '@/lib/browser-api/focus-window';
import { getExtensionURL } from '@/lib/browser-api/get-extension-url';
import { queryTabs } from '@/lib/browser-api/query-tabs';
import { updateTab } from '@/lib/browser-api/update-tab';
import { sendMessage } from '@/lib/messaging';

interface GuideEditorProps {
  guideId: string;
  onBack: () => void;
  onGuideMe?: (guideId: string) => void;
}

interface OpenInFullViewOptions {
  stepId?: string;
  tool?: 'annotate' | 'redact' | 'crop' | 'target';
}

interface GuideData {
  guide: Guide;
  steps: Step[];
  screenshots: Map<string, Screenshot>;
}

export function GuideEditor({ guideId, onBack, onGuideMe }: GuideEditorProps) {
  const [data, setData] = useState<GuideData | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const applyGuide = useCallback((result: GuideData) => {
    setData(result);
  }, []);

  const loadGuide = useCallback(async () => {
    const result = await getGuide(guideId);
    if (!result) {
      setNotFound(true);
      setLoading(false);
      return;
    }
    applyGuide(result);
    setLoading(false);
  }, [guideId, applyGuide]);

  useEffect(() => {
    loadGuide();
  }, [loadGuide]);

  useEffect(() => {
    return onGuidesChanged(loadGuide);
  }, [loadGuide]);

  const openInFullView = useCallback((targetGuideId: string, options?: OpenInFullViewOptions) => {
    const params = new URLSearchParams({ guideId: targetGuideId });
    if (options?.stepId) params.set('stepId', options.stepId);
    if (options?.tool) params.set('tool', options.tool);
    const url = getExtensionURL(`/fullview.html?${params.toString()}`);
    queryTabs({ url: getExtensionURL('/fullview.html') }).then(([tab]) => {
      if (tab?.id) {
        updateTab(tab.id, { active: true, url });
        if (tab.windowId) focusWindow(tab.windowId);
      } else {
        createTab({ url });
      }
    });
  }, []);

  if (loading) return <p className="text-sm text-purple p-4">{i18n.t('common.loading')}</p>;

  if (notFound || !data) {
    return (
      <div className="p-4">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-purple hover:text-foreground mb-4">
          <ArrowLeft size={18} />
          {i18n.t('common.back')}
        </button>
        <p className="text-sm text-destructive">{i18n.t('guide.notFound')}</p>
      </div>
    );
  }

  const actionCount = actionSteps(data.steps).length;
  const numbers = stepNumbers(data.steps);
  const domain = getMostCommonDomain(data.steps);

  return (
    <div className="min-h-dvh bg-card flex flex-col">
      <div className="sticky top-0 z-20 border-b border-border bg-card px-3 py-2.5">
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onBack}
                aria-label={i18n.t('editor.backToLibrary')}
                className="flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                <ArrowLeft size={18} />
              </button>
            </TooltipTrigger>
            <TooltipContent align="start">{i18n.t('editor.backToLibrary')}</TooltipContent>
          </Tooltip>

          <div className="flex-1 min-w-0">
            <Tooltip>
              <TooltipTrigger asChild>
                <h2 className="text-base font-semibold truncate text-foreground leading-tight">{data.guide.title}</h2>
              </TooltipTrigger>
              <TooltipContent align="start">{data.guide.title}</TooltipContent>
            </Tooltip>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground leading-tight">
              <span className="shrink-0 whitespace-nowrap">
                {actionCount !== 1
                  ? i18n.t('guide.stepCountPlural', [String(actionCount)])
                  : i18n.t('guide.stepCount', [String(actionCount)])}
              </span>
              {domain && (
                <>
                  <FaviconImg domain={domain} size={14} className="ml-1.5" />
                  <span className="truncate">{domain}</span>
                </>
              )}
            </div>
          </div>

          {data.steps.length > 0 &&
            (() => {
              const replayable = data.steps.some(isReplayable);
              const label = i18n.t(replayable ? 'editor.guideMe' : 'editor.guideMeUnavailable');
              return (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={async () => {
                        if (!replayable) return;
                        await sendMessage('startGuideMe', { guideId });
                        onGuideMe?.(guideId);
                      }}
                      aria-disabled={!replayable}
                      aria-label={label}
                      className="shrink-0 flex size-10 items-center justify-center rounded-lg transition-colors text-foreground hover:text-accent hover:bg-secondary aria-disabled:opacity-30 aria-disabled:cursor-not-allowed aria-disabled:hover:text-foreground aria-disabled:hover:bg-transparent"
                    >
                      <Play size={18} strokeWidth={1.75} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{label}</TooltipContent>
                </Tooltip>
              );
            })()}

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => openInFullView(guideId)}
                className="shrink-0 flex items-center h-10 gap-1.5 rounded-lg bg-secondary px-3 text-sm font-semibold text-foreground transition-colors hover:bg-lavender"
              >
                <Maximize2 size={16} />
                {i18n.t('editor.openInDashboard')}
              </button>
            </TooltipTrigger>
            <TooltipContent align="end">{i18n.t('editor.openInDashboardHint')}</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-8 px-4 pt-5 pb-8">
        {data.steps.length === 0 ? (
          <EmptyGuideState />
        ) : (
          data.steps.map((step) =>
            isBlock(step) ? (
              <BlockCard key={step.id} step={step} readOnly />
            ) : (
              <StepCard
                key={step.id}
                step={step}
                number={numbers.get(step.id) ?? 0}
                screenshot={data.screenshots.get(step.id)}
                placeholderRatio={dominantRatio(data.screenshots)}
                frameRatio={dominantRatio(data.screenshots)}
                readOnly
              />
            ),
          )
        )}
      </div>
    </div>
  );
}
