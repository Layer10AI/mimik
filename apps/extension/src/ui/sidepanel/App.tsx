import { isLive } from '@mimik/core/capture/is-live';
import { logger } from '@mimik/core/logger';
import { Button, Input, TooltipProvider, UpdateNotice, VoiceNotice } from '@mimik/ui';
import { Globe, Search, Settings, Video } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { browser, i18n } from '#imports';
import { isRecordableUrl } from '@/capture/recordable-tabs';
import { CaptureState, type PauseReason } from '@/core/capture/machine';
import type { GuideMeSession } from '@/core/guideme/session';
import { SESSION_KEY } from '@/core/guideme/session';
import { createTab } from '@/lib/browser-api/create-tab';
import { focusWindow } from '@/lib/browser-api/focus-window';
import { getActiveTab } from '@/lib/browser-api/get-active-tab';
import { getExtensionURL } from '@/lib/browser-api/get-extension-url';
import { localStorage } from '@/lib/browser-api/local-storage';
import { queryTabs } from '@/lib/browser-api/query-tabs';
import { requestHostPermissions } from '@/lib/browser-api/request-host-permissions';
import { updateTab } from '@/lib/browser-api/update-tab';
import { sendMessage } from '@/lib/messaging';
import { getVoiceStatus } from '@/lib/offscreen/get-voice-status';
import { connectToBackground } from '@/lib/port/connect-to-background';
import type { PanelAiUpdate, PanelVoiceUpdate } from '@/lib/port/types';
import { useLetterNotice } from '@/ui/shared/hooks/use-letter-notice';
import { useUpdateNotice } from '@/ui/shared/hooks/use-update-notice';
import { LetterDialog } from '@/ui/shared/LetterDialog';
import { SettingsView } from '@/ui/shared/SettingsView';
import { GuideEditor } from './GuideEditor';
import { GuideMeCompletion } from './GuideMeCompletion';
import { GuideMeView } from './GuideMeView';
import { LibraryView } from './LibraryView';
import { shouldOpenEditorAfterStop } from './lib/should-open-editor-after-stop';
import { MascotIcon } from './MascotIcon';
import { RecordingView } from './RecordingView';

type View =
  | { name: 'library' }
  | { name: 'editor'; guideId: string }
  | { name: 'recording'; guideId: string }
  | { name: 'settings' }
  | { name: 'guideme'; guideId: string }
  | { name: 'guideme-done'; guideId: string };

export function App() {
  const [isAlive, setIsAlive] = useState(false);
  const updateNotice = useUpdateNotice();
  const letterNotice = useLetterNotice();
  const [view, setView] = useState<View>({ name: 'library' });
  const [search, setSearch] = useState('');
  const [activeUrl, setActiveUrl] = useState<string>();
  const [voice, setVoice] = useState<PanelVoiceUpdate>({ type: 'VOICE_UPDATE', phase: 'idle' });
  const [aiFailure, setAiFailure] = useState<PanelAiUpdate | null>(null);
  const [voiceStarted, setVoiceStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pauseReason, setPauseReason] = useState<PauseReason | null>(null);

  useEffect(() => {
    const disconnect = connectToBackground({
      onConnect: () => {
        setIsAlive(true);
        if (import.meta.env.BROWSER === 'firefox') return;
        getVoiceStatus()
          .then((status) => {
            if (!status?.transcribing) return;
            setVoiceStarted(true);
            setVoice({ type: 'VOICE_UPDATE', phase: 'transcribing' });
          })
          .catch(() => undefined);
      },
      onDisconnect: () => setIsAlive(false),
      onStateUpdate: (update) => {
        const live = isLive(update.state);
        const isPaused = update.state === CaptureState.PAUSED;
        setPaused(isPaused);
        setPauseReason(isPaused ? (update.pauseReason ?? null) : null);
        if (live) {
          setAiFailure(null);
          const guideId = update.currentGuideId;
          if (guideId) {
            setView((prev) => (prev.name === 'recording' ? prev : { name: 'recording', guideId }));
          }
        }
      },
      onVoiceUpdate: (update) => {
        if (update.phase !== 'idle') setVoiceStarted(true);
        setVoice(update);
      },
      onAiUpdate: setAiFailure,
    });

    return disconnect;
  }, []);

  useEffect(() => {
    browser.storage.local.get([SESSION_KEY]).then((data: Record<string, unknown>) => {
      const session = data[SESSION_KEY] as GuideMeSession | null;
      if (session?.active) {
        setView({ name: 'guideme', guideId: session.guideId });
      }
    });

    const handler = (changes: Record<string, { newValue?: unknown }>) => {
      if (!changes[SESSION_KEY]) return;
      const session = changes[SESSION_KEY].newValue as GuideMeSession | null;
      if (session?.active) {
        setView({ name: 'guideme', guideId: session.guideId });
      }
    };

    browser.storage.local.onChanged.addListener(handler);
    return () => browser.storage.local.onChanged.removeListener(handler);
  }, []);

  useEffect(() => {
    const refresh = () => getActiveTab().then((tab) => setActiveUrl(tab?.url || tab?.pendingUrl || ''));
    refresh();
    browser.tabs.onActivated.addListener(refresh);
    browser.tabs.onUpdated.addListener(refresh);
    return () => {
      browser.tabs.onActivated.removeListener(refresh);
      browser.tabs.onUpdated.removeListener(refresh);
    };
  }, []);

  const handleStartRecording = useCallback(async () => {
    const permissionsPromise = requestHostPermissions();
    const granted = await permissionsPromise;
    if (!granted) {
      logger.warn('Host permissions not granted, cannot start recording');
      return;
    }
    const tab = await getActiveTab();
    const url = tab?.url || tab?.pendingUrl || '';
    if (!isRecordableUrl(url)) {
      logger.warn('Active tab can no longer be recorded');
      return;
    }

    try {
      const res = await sendMessage('startRecording', { url });
      if (res.guideId) {
        setView({ name: 'recording', guideId: res.guideId });
      }
    } catch (err) {
      logger.error(' START_RECORDING error', err);
    }
  }, []);

  const handleStopRecording = useCallback(async () => {
    try {
      // Read before stopping: the ValueScout bridge clears interviewMode when the recording stops.
      const stored = await localStorage.get(['interviewMode']);
      const res = await sendMessage('stopRecording', undefined);
      if (res.success) {
        if (!shouldOpenEditorAfterStop(stored.interviewMode)) {
          setView({ name: 'library' });
          return;
        }
        setView(res.inserted && res.guideId ? { name: 'editor', guideId: res.guideId } : { name: 'library' });
        if (res.guideId) {
          const url = getExtensionURL(`/fullview.html?guideId=${res.guideId}`);
          const [tab] = await queryTabs({ url: getExtensionURL('/fullview.html') });
          if (tab?.id) {
            await updateTab(tab.id, { active: true, url });
            if (tab.windowId) await focusWindow(tab.windowId);
          } else {
            await createTab({ url });
          }
        }
      }
    } catch (err) {
      logger.error(' STOP_RECORDING error', err);
    }
  }, []);

  const handleDiscardRecording = useCallback(async () => {
    try {
      await sendMessage('discardRecording', undefined);
      setView({ name: 'library' });
    } catch (err) {
      logger.error(' DISCARD_RECORDING error', err);
    }
  }, []);

  function renderView() {
    if (view.name === 'recording') {
      return (
        <RecordingView
          guideId={view.guideId}
          onStop={handleStopRecording}
          onDiscard={handleDiscardRecording}
          voice={voice}
          aiFailure={aiFailure}
          paused={paused}
          pauseReason={pauseReason}
        />
      );
    }

    if (view.name === 'guideme') {
      return (
        <GuideMeView
          guideId={view.guideId}
          onExit={() => {
            sendMessage('guideMeCancel', undefined).catch(() => {});
            setView({ name: 'library' });
          }}
          onComplete={(id) => setView({ name: 'guideme-done', guideId: id })}
        />
      );
    }

    if (view.name === 'guideme-done') {
      return (
        <GuideMeCompletion
          guideId={view.guideId}
          onDone={() => setView({ name: 'library' })}
          onRunAgain={async (id) => {
            await sendMessage('startGuideMe', { guideId: id });
            setView({ name: 'guideme', guideId: id });
          }}
        />
      );
    }

    if (view.name === 'editor') {
      return (
        <GuideEditor
          guideId={view.guideId}
          onBack={() => setView({ name: 'library' })}
          onGuideMe={(id) => setView({ name: 'guideme', guideId: id })}
        />
      );
    }

    if (view.name === 'settings') {
      return <SettingsView onBack={() => setView({ name: 'library' })} />;
    }

    return (
      <div className="flex min-h-dvh flex-col bg-card px-5 pt-3 pb-5">
        <div className="mb-4 flex items-center gap-2.5">
          <MascotIcon size={30} />
          <span className="min-w-0 flex-1 truncate text-lg font-bold text-foreground">{i18n.t('app.name')}</span>
          {!isAlive && (
            <span role="status" className="text-sm text-muted-foreground">
              {i18n.t('sidepanel.connecting')}
            </span>
          )}
          <button
            type="button"
            onClick={() => setView({ name: 'settings' })}
            aria-label={i18n.t('settings.title')}
            className="-mr-2 flex size-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Settings size={20} strokeWidth={1.75} />
          </button>
        </div>

        <h1 className="text-xl font-bold text-balance text-foreground">{i18n.t('sidepanel.heroTitle')}</h1>
        <p className="mt-1 mb-4 text-sm text-pretty text-muted-foreground">{i18n.t('sidepanel.heroSubtitle')}</p>
        {isRecordableUrl(activeUrl) ? (
          <Button onClick={handleStartRecording} disabled={!isAlive} className="h-12 w-full rounded-xl text-base">
            <Video className="size-5" strokeWidth={1.75} />
            {i18n.t('capture.startCapture')}
          </Button>
        ) : (
          <p className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-background px-4 py-3 text-sm text-muted-foreground">
            <Globe size={18} strokeWidth={1.75} className="shrink-0" />
            {i18n.t('sidepanel.notRecordable')}
          </p>
        )}

        <div className="mt-8 flex-1">
          <UpdateNotice {...updateNotice} className="mb-4" />
          <LetterDialog {...letterNotice} />

          <h2 className="mb-3 text-base font-semibold text-foreground">{i18n.t('sidepanel.recentLabel')}</h2>
          <div className="relative mb-2">
            <Search size={16} className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="text"
              placeholder={i18n.t('sidepanel.searchPlaceholder')}
              aria-label={i18n.t('sidepanel.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-transparent bg-background pr-3 pl-9 !text-sm"
            />
          </div>

          <LibraryView
            onOpen={(guideId) => setView({ name: 'editor', guideId })}
            isAlive={isAlive}
            searchQuery={search}
          />
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      {renderView()}
      {import.meta.env.BROWSER !== 'firefox' && view.name !== 'recording' && (
        <VoiceNotice
          update={voice}
          seenLive={voiceStarted}
          onOpenSettings={() => setView({ name: 'settings' })}
          placement="bottom"
        />
      )}
    </TooltipProvider>
  );
}
