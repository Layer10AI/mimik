import { extractDomain } from '@mimik/core/guides/domain';
import { FaviconImg, ScreenshotView } from '@mimik/ui';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, TriangleAlert } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { browser, i18n } from '#imports';
import { stepRequiresManual } from '@/core/guideme/manual';
import type { GuideMeSession } from '@/core/guideme/session';
import { BLOCKED_KEY, SESSION_KEY } from '@/core/guideme/session';
import { actionSteps } from '@/core/guides/blocks';
import { getGuide } from '@/core/guides/service';
import type { Guide, Screenshot, Step } from '@/core/guides/types';
import { sendMessage } from '@/lib/messaging';
import { ExitConfirmation } from './ExitConfirmation';

interface GuideMeViewProps {
  guideId: string;
  onExit: () => void;
  onComplete: (guideId: string) => void;
}

interface GuideData {
  guide: Guide;
  steps: Step[];
  screenshots: Map<string, Screenshot>;
}

export function GuideMeView({ guideId, onExit, onComplete }: GuideMeViewProps) {
  const [data, setData] = useState<GuideData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [blockedStepIndex, setBlockedStepIndex] = useState<number | null>(null);

  const loadGuide = useCallback(async () => {
    const result = await getGuide(guideId);
    if (!result) {
      setLoading(false);
      return;
    }
    setData(result);
    setLoading(false);
  }, [guideId]);

  useEffect(() => {
    loadGuide();
  }, [loadGuide]);

  useEffect(() => {
    const handler = (changes: Record<string, { newValue?: unknown }>) => {
      if (changes[BLOCKED_KEY]) {
        setBlockedStepIndex((changes[BLOCKED_KEY].newValue as number | null) ?? null);
      }
      if (!changes[SESSION_KEY]) return;
      const session = changes[SESSION_KEY].newValue as GuideMeSession | null;
      if (!session) return;
      if (!session.active) {
        onComplete(guideId);
        return;
      }
      setActiveStepIndex(session.activeStepIndex);
    };

    browser.storage.local.onChanged.addListener(handler);
    return () => browser.storage.local.onChanged.removeListener(handler);
  }, [guideId, onComplete]);

  useEffect(() => {
    browser.storage.local.get([SESSION_KEY, BLOCKED_KEY]).then((result: Record<string, unknown>) => {
      const session = result[SESSION_KEY] as GuideMeSession | null;
      if (session?.active) setActiveStepIndex(session.activeStepIndex);
      setBlockedStepIndex((result[BLOCKED_KEY] as number | null) ?? null);
    });
  }, []);

  const steps = actionSteps(data?.steps ?? []);
  const viewedStep = steps[activeStepIndex] ?? null;
  const viewedScreenshot = viewedStep ? data?.screenshots.get(viewedStep.id) : undefined;

  if (loading) return <p className="text-sm text-purple p-4">{i18n.t('common.loading')}</p>;
  if (!data) return <p className="text-sm text-purple p-4">{i18n.t('guideme.guideNotFound')}</p>;

  const totalSteps = steps.length;
  const viewedIsManual = viewedStep ? stepRequiresManual(viewedStep, viewedScreenshot) : false;
  const showRoadblock = !viewedIsManual && blockedStepIndex === activeStepIndex;
  const goTo = (stepIndex: number) => sendMessage('guideMeGoTo', { stepIndex }).catch(() => {});

  return (
    <div className="min-h-dvh bg-card flex flex-col relative">
      {showExitConfirm && <ExitConfirmation onCancel={() => setShowExitConfirm(false)} onConfirm={onExit} />}
      <div className="px-3 py-2.5 flex items-center gap-1">
        <button
          onClick={() => setShowExitConfirm(true)}
          aria-label={i18n.t('guideme.exit')}
          className="flex size-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <ArrowLeft size={18} />
        </button>
        <span className="flex-1 text-base font-semibold text-foreground truncate">{data.guide.title}</span>
        <span className="shrink-0 flex items-center gap-1.5 text-sm font-medium px-2.5 py-1 rounded-lg bg-success/10 text-success">
          <span className="w-1.5 h-1.5 rounded-full bg-success" />
          {i18n.t('guideme.live')}
        </span>
      </div>

      <div className="px-4 pb-3 flex gap-1">
        {steps.map((step, idx) => (
          <div
            key={step.id}
            className={`flex-1 h-1 rounded-full ${
              idx < activeStepIndex ? 'bg-success' : idx === activeStepIndex ? 'bg-accent' : 'bg-border'
            }`}
          />
        ))}
      </div>

      <div className="px-4 pb-3">
        <div className="overflow-hidden rounded-2xl bg-card shadow-card">
          <div className="p-4 pb-3">
            <span className="mb-2 flex items-center gap-2 text-sm tabular-nums text-muted-foreground">
              <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                {activeStepIndex + 1}
              </span>
              {i18n.t('guideme.stepOf', [String(activeStepIndex + 1), String(totalSteps)])}
            </span>
            <p className="text-lg font-semibold text-foreground leading-snug">
              {viewedStep?.description || i18n.t('guideme.noDescription')}
            </p>
            {viewedStep?.url && (
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1.5">
                <FaviconImg domain={extractDomain(viewedStep.url)} size={14} className="rounded-full" />
                {extractDomain(viewedStep.url)}
              </span>
            )}
          </div>

          {viewedScreenshot && (
            <ScreenshotView
              key={viewedScreenshot.id}
              screenshot={viewedScreenshot}
              alt={i18n.t('guideme.stepOf', [String(activeStepIndex + 1), String(totalSteps)])}
              crop
              readOnly
              className="mx-4 mb-3"
            />
          )}

          {(viewedIsManual || showRoadblock) && (
            <p className="mx-4 mb-3 flex items-start gap-2 rounded-xl bg-secondary p-3 text-sm leading-relaxed text-foreground">
              <TriangleAlert size={18} className="shrink-0 mt-0.5 text-accent" />
              {viewedIsManual ? i18n.t('guideme.manualStep') : i18n.t('guideme.roadblock')}
            </p>
          )}

          <div className="flex items-center justify-between px-4 pb-3">
            <button
              onClick={() => goTo(activeStepIndex - 1)}
              disabled={activeStepIndex === 0}
              className="flex h-10 items-center gap-1 rounded-lg px-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeft size={18} />
              {i18n.t('guideme.prev')}
            </button>
            <button
              onClick={() => sendMessage('guideMeStepCompleted', { stepIndex: activeStepIndex }).catch(() => {})}
              className="flex h-10 items-center gap-1 rounded-lg bg-secondary px-4 text-sm font-semibold text-foreground transition-colors hover:bg-lavender"
            >
              {activeStepIndex === totalSteps - 1 ? i18n.t('guideme.finish') : i18n.t('guideme.next')}
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 px-4 pb-4 overflow-y-auto">
        {steps.map((step, idx) => {
          const isDone = idx < activeStepIndex;
          const isActive = idx === activeStepIndex;
          return (
            <button
              key={step.id}
              onClick={() => goTo(idx)}
              className={`w-full flex items-start gap-3 p-2 rounded-xl text-left transition-colors ${
                activeStepIndex === idx ? 'bg-background' : 'hover:bg-background'
              }`}
            >
              {isDone ? (
                <span className="shrink-0 flex size-7 items-center justify-center rounded-lg bg-success">
                  <Check size={16} className="text-white" strokeWidth={3} />
                </span>
              ) : isActive ? (
                <span className="shrink-0 flex size-7 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">
                  {idx + 1}
                </span>
              ) : (
                <span className="shrink-0 flex size-7 items-center justify-center rounded-lg bg-secondary text-sm font-bold text-foreground">
                  {idx + 1}
                </span>
              )}
              <span
                className={`pt-1 text-sm leading-snug ${
                  isDone
                    ? 'text-muted-foreground'
                    : isActive
                      ? 'font-semibold text-foreground'
                      : 'text-muted-foreground'
                }`}
              >
                {step.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
