import { extractDomain } from '@mimik/core/guides/domain';
import { AiFailureNotice, CameraMascot, FinishButton, RecordingIconButton } from '@mimik/ui';
import { EyeOff, Pause, Play, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { i18n } from '#imports';
import type { PauseReason } from '@/core/capture/machine';
import { stepNumbers } from '@/core/guides/blocks';
import { deleteStep, getScreenshotsForSteps, getStepsForGuide } from '@/core/guides/service';
import type { Screenshot, Step } from '@/core/guides/types';
import { getActiveTab } from '@/lib/browser-api/get-active-tab';
import { localStorage } from '@/lib/browser-api/local-storage';
import { sendMessage } from '@/lib/messaging';
import type { PanelAiUpdate, PanelVoiceUpdate } from '@/lib/port/types';
import { newestStepId } from './lib/newest-step-id';
import { MicToggle } from './MicToggle';
import { RecordingStep } from './RecordingStep';
import { VoiceStatus } from './VoiceStatus';

interface RecordingViewProps {
  guideId: string;
  onStop: () => void;
  onDiscard: () => void;
  voice: PanelVoiceUpdate;
  aiFailure: PanelAiUpdate | null;
  paused: boolean;
  pauseReason: PauseReason | null;
}

interface LiveStep {
  step: Step;
  screenshot?: Screenshot;
}

export function RecordingView({
  guideId,
  onStop,
  onDiscard,
  voice,
  aiFailure,
  paused,
  pauseReason,
}: RecordingViewProps) {
  const [steps, setSteps] = useState<LiveStep[]>([]);
  const [siteUrl, setSiteUrl] = useState('');
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [interviewMode, setInterviewMode] = useState(false);
  const [, setTick] = useState(0);

  const loadSteps = useCallback(async () => {
    const allSteps = await getStepsForGuide(guideId);
    const screenshotIds = allSteps.map((s) => s.screenshotId).filter(Boolean) as string[];
    const screenshotMap = await getScreenshotsForSteps(screenshotIds);

    setSteps(
      allSteps.map((step) => ({
        step,
        screenshot: screenshotMap.get(step.id),
      })),
    );

    if (allSteps.length > 0 && !siteUrl) {
      setSiteUrl(allSteps[0]!.url || '');
    }
  }, [guideId, siteUrl]);

  useEffect(() => {
    loadSteps();
    const interval = setInterval(loadSteps, 800);
    return () => clearInterval(interval);
  }, [loadSteps]);

  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 5000);
    return () => clearInterval(interval);
  }, []);

  const newestId = newestStepId(steps.map(({ step }) => step));
  const numbers = stepNumbers(steps.map(({ step }) => step));

  useEffect(() => {
    getActiveTab().then((tab) => {
      if (tab?.url) setSiteUrl(tab.url);
    });
  }, []);

  useEffect(() => {
    if (import.meta.env.BROWSER === 'firefox') return;
    localStorage.get(['voiceEnabled']).then((stored) => setVoiceEnabled(stored.voiceEnabled === true));
  }, []);

  useEffect(() => {
    localStorage.get(['interviewMode']).then((stored) => setInterviewMode(stored.interviewMode === true));
  }, []);

  useEffect(() => {
    if (voice.phase !== 'error' || voice.reason !== 'permission-denied') return;
    setVoiceEnabled(false);
    void localStorage.set({ voiceEnabled: false });
  }, [voice.phase, voice.reason]);

  const handleBlur = useCallback(async () => {
    await sendMessage('enterBlurMode', undefined);
  }, []);

  const handlePause = useCallback(async () => {
    await sendMessage('pauseCapture', undefined);
  }, []);

  const handleResume = useCallback(async () => {
    await sendMessage(pauseReason === 'blur' ? 'exitBlurMode' : 'resumeCapture', undefined);
  }, [pauseReason]);

  const handleDeleteStep = useCallback(
    async (stepId: string) => {
      await deleteStep(guideId, stepId);
      await loadSteps();
    },
    [guideId, loadSteps],
  );

  return (
    <div className="flex h-dvh flex-col bg-card">
      <div className="flex h-15 shrink-0 items-center gap-2.5 border-b border-border px-5">
        <span
          className={`size-2.5 shrink-0 rounded-full ${paused ? 'bg-input' : 'bg-destructive animate-pulse motion-reduce:animate-none'}`}
        />
        <span role="status" className="min-w-0 truncate text-base font-semibold tabular-nums text-foreground">
          {paused
            ? i18n.t(pauseReason === 'blur' ? 'recording.capturePausedBlur' : 'recording.capturePaused')
            : steps.length === 1
              ? i18n.t('recording.recording', [String(steps.length)])
              : i18n.t('recording.recordingPlural', [String(steps.length)])}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">
        {interviewMode && (
          <p className="pb-4 text-sm text-pretty text-muted-foreground">{i18n.t('recording.interviewRecording')}</p>
        )}
        {steps.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <CameraMascot size={72} />
            <div>
              <p className="text-lg font-semibold text-foreground">{i18n.t('recording.readyTitle')}</p>
              <p className="mt-1 text-sm text-pretty text-muted-foreground">{i18n.t('recording.readySub')}</p>
            </div>
          </div>
        ) : (
          <ol>
            {steps.map(({ step, screenshot }) => (
              <RecordingStep
                key={step.id}
                step={step}
                number={numbers.get(step.id)}
                screenshot={screenshot}
                newest={step.id === newestId}
                transcribing={voice.phase === 'recording' || voice.phase === 'transcribing'}
                domain={extractDomain(step.url || siteUrl)}
                onDelete={() => handleDeleteStep(step.id)}
              />
            ))}
          </ol>
        )}
      </div>

      <div className="shrink-0 border-t border-border">
        <AiFailureNotice failure={aiFailure} />
        {import.meta.env.BROWSER !== 'firefox' && <VoiceStatus update={voice} enabled={voiceEnabled} paused={paused} />}
        <div className="flex items-center gap-1 px-4 py-3">
          <FinishButton onClick={onStop} />
          {import.meta.env.BROWSER !== 'firefox' && (
            <MicToggle
              enabled={voiceEnabled}
              live={voice.phase === 'recording'}
              paused={paused}
              onChange={setVoiceEnabled}
            />
          )}
          <RecordingIconButton label={i18n.t('recording.smartBlur')} disabled={paused} onClick={handleBlur}>
            <EyeOff />
          </RecordingIconButton>
          <RecordingIconButton
            label={i18n.t(paused ? 'recording.resumeCapture' : 'recording.pauseCapture')}
            tone={paused ? 'on' : 'default'}
            onClick={paused ? handleResume : handlePause}
          >
            {paused ? <Play /> : <Pause />}
          </RecordingIconButton>
          <RecordingIconButton label={i18n.t('recording.discard')} tone="danger" onClick={onDiscard}>
            <Trash2 />
          </RecordingIconButton>
        </div>
      </div>
    </div>
  );
}
