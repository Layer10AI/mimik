import { i18n } from '@mimik/core/env';
import { isReplayable } from '@mimik/core/guideme/session';
import { createSnapshot, duplicateGuide } from '@mimik/core/guides/service';
import { logger } from '@mimik/core/logger';
import { Check, Copy, Download, Ellipsis, History, MessageSquareQuote, Pencil, Play, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';
import { ExportPreviewModal } from '../../export/components/ExportPreviewModal';
import { LibraryTools } from '../../library/components/LibraryTools';
import { useFullview } from '../../stores/use-fullview';
import { useElementWidth } from '../hooks/use-element-width';
import { navigate } from '../lib/navigate';
import type { Route } from '../types';
import { BarButton } from './BarButton';

interface TopBarProps {
  route: Route;
  guideActions?: ReactNode;
  onGuideMe?: (guideId: string) => void;
}

const LIBRARY_TITLES = {
  all: 'library.allGuides',
  starred: 'library.starred',
  trash: 'library.trash',
} as const;

const SEARCH_KEY = navigator.userAgent.includes('Mac') ? '⌘K' : 'Ctrl K';

const DUPLICATE_SETTLE_MS = 700;
const COMPACT_SEARCH_PX = 960;
const ICON_ONLY_PX = 740;

export function TopBar({ route, guideActions, onGuideMe }: TopBarProps) {
  const {
    guideExportData: exportData,
    setSearchOpen,
    editing,
    setEditing,
    historyOpen,
    setHistoryOpen,
    bumpHistoryRefresh,
    transcriptOpen,
    setTranscriptOpen,
    hasTranscript,
  } = useFullview((s) => ({
    guideExportData: s.guideExportData,
    setSearchOpen: s.setSearchOpen,
    editing: s.editing,
    setEditing: s.setEditing,
    historyOpen: s.historyOpen,
    setHistoryOpen: s.setHistoryOpen,
    bumpHistoryRefresh: s.bumpHistoryRefresh,
    transcriptOpen: s.transcriptOpen,
    setTranscriptOpen: s.setTranscriptOpen,
    hasTranscript: s.hasTranscript,
  }));
  const [exportOpen, setExportOpen] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bar = useRef<HTMLElement>(null);
  const barWidth = useElementWidth(bar);
  const iconOnly = barWidth < ICON_ONLY_PX;

  const routeKey = route.page === 'guide' ? `guide/${route.guideId}` : `library/${route.category}`;
  const [duplicateFailedOnRoute, setDuplicateFailedOnRoute] = useState<string | null>(null);
  const [previousRoute, setPreviousRoute] = useState(routeKey);

  if (previousRoute !== routeKey) {
    setPreviousRoute(routeKey);
    setDuplicateFailedOnRoute(null);
  }

  const duplicateFailed = duplicateFailedOnRoute === routeKey;

  useEffect(() => () => clearTimeout(settleTimer.current ?? undefined), []);

  const handleDuplicate = async (guideId: string) => {
    if (duplicating) return;
    setDuplicating(true);
    setDuplicateFailedOnRoute(null);
    try {
      const copyId = await duplicateGuide(guideId);
      if (copyId) {
        navigate({ page: 'guide', guideId: copyId });
        settleTimer.current = setTimeout(() => setDuplicating(false), DUPLICATE_SETTLE_MS);
        return;
      }
    } catch (err) {
      logger.error(' Duplicate guide failed', err);
    }
    setDuplicateFailedOnRoute(routeKey);
    setDuplicating(false);
  };

  const toggleEditing = (guideId: string) => {
    if (editing) {
      setEditing(false);
      return;
    }
    setEditing(true);
    createSnapshot(guideId)
      .then((snapshot) => {
        if (snapshot) bumpHistoryRefresh();
      })
      .catch((err) => logger.error(' Snapshot before editing failed', err));
  };

  return (
    <>
      <header
        ref={bar}
        className="@container sticky top-0 z-30 flex h-[72px] shrink-0 items-center gap-2 rounded-t-2xl bg-card px-6"
      >
        {route.page === 'library' && (
          <h1 className="mr-auto truncate pl-2 text-2xl font-bold text-foreground">
            {i18n.t(LIBRARY_TITLES[route.category])}
          </h1>
        )}
        <Button
          variant="ghost"
          aria-label={i18n.t('library.searchPlaceholder')}
          onClick={() => setSearchOpen(true)}
          className={`justify-start bg-background font-normal text-muted-foreground ${barWidth < COMPACT_SEARCH_PX ? 'w-auto' : 'w-64'}`}
        >
          <Search size={16} />
          {barWidth >= COMPACT_SEARCH_PX && (
            <span className="flex-1 truncate text-left">{i18n.t('library.searchPlaceholder')}</span>
          )}
          <kbd className="font-sans text-xs">{SEARCH_KEY}</kbd>
        </Button>

        <div className={`flex items-center gap-1.5 ${route.page === 'guide' ? 'ml-auto' : ''}`}>
          {route.page === 'library' && <LibraryTools />}
          {route.page === 'guide' && exportData && (
            <>
              {guideActions}
              <BarButton
                variant={editing ? 'secondary' : 'ghost'}
                iconOnly={iconOnly}
                icon={editing ? <Check size={16} /> : <Pencil size={16} />}
                label={editing ? i18n.t('editor.done') : i18n.t('editor.edit')}
                onClick={() => toggleEditing(exportData.guideId)}
              />
              {onGuideMe && !editing && !historyOpen && exportData.steps.some(isReplayable) && (
                <BarButton
                  variant="secondary"
                  iconOnly={iconOnly}
                  icon={<Play size={16} />}
                  label={i18n.t('guide.guideMe')}
                  onClick={() => onGuideMe(exportData.guideId)}
                />
              )}
              {!editing && (
                <BarButton
                  iconOnly={iconOnly}
                  icon={<Download size={16} />}
                  label={i18n.t('common.export')}
                  onClick={() => setExportOpen(true)}
                />
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label={i18n.t('editor.moreActions')}>
                    <Ellipsis size={18} />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-52">
                  <DropdownMenuItem onSelect={() => setHistoryOpen(!historyOpen)}>
                    <History />
                    {i18n.t('editor.versionHistory')}
                  </DropdownMenuItem>
                  {hasTranscript && (
                    <DropdownMenuItem onSelect={() => setTranscriptOpen(!transcriptOpen)}>
                      <MessageSquareQuote />
                      {i18n.t('transcript.title')}
                    </DropdownMenuItem>
                  )}
                  {!editing && (
                    <DropdownMenuItem disabled={duplicating} onSelect={() => void handleDuplicate(exportData.guideId)}>
                      <Copy />
                      {i18n.t('library.duplicate')}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
              <ExportPreviewModal
                open={exportOpen}
                onOpenChange={setExportOpen}
                guide={exportData.guide}
                steps={exportData.steps}
                screenshots={exportData.screenshots}
              />
            </>
          )}
        </div>
      </header>
      {duplicateFailed && (
        <p role="alert" className="shrink-0 px-7 py-2 text-center text-sm text-destructive">
          {i18n.t('library.duplicateFailed')}
        </p>
      )}
    </>
  );
}
