import { FaviconImg, formatRelativeTime, ScoutMascot, Tooltip, TooltipContent, TooltipTrigger } from '@mimik/ui';
import { LayoutDashboard, Star, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { i18n } from '#imports';
import {
  type GuideChangeEvent,
  getGuideDomain,
  getGuides,
  onGuidesChanged,
  softDeleteGuide,
  toggleStar,
} from '@/core/guides/service';
import type { Guide } from '@/core/guides/types';
import { valuescoutStoreBuild } from '@/core/store-build';
import { openDashboard } from './lib/open-dashboard';

interface LibraryViewProps {
  onOpen: (guideId: string) => void;
  onStartRecording?: () => void;
  isAlive?: boolean;
  searchQuery?: string;
}

interface GuideWithMeta extends Guide {
  domain: string;
}

export function LibraryView({ onOpen, searchQuery = '' }: LibraryViewProps) {
  const [guides, setGuides] = useState<GuideWithMeta[]>([]);
  const [loading, setLoading] = useState(true);

  const loadGuides = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getGuides();
      const withMeta: GuideWithMeta[] = await Promise.all(
        result.map(async (guide) => {
          const domain = await getGuideDomain(guide.id);
          return {
            ...guide,
            domain,
          };
        }),
      );
      setGuides(withMeta);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGuides();
  }, [loadGuides]);

  useEffect(
    () =>
      onGuidesChanged((event: GuideChangeEvent) => {
        if (event.type === 'starred') {
          setGuides((prev) => prev.map((g) => (g.id === event.id ? { ...g, starred: event.starred } : g)));
        } else {
          loadGuides();
        }
      }),
    [loadGuides],
  );

  const handleStar = useCallback(async (e: React.MouseEvent, guideId: string) => {
    e.stopPropagation();
    setGuides((prev) => prev.map((g) => (g.id === guideId ? { ...g, starred: !g.starred } : g)));
    await toggleStar(guideId);
  }, []);

  const handleDelete = useCallback(
    async (e: React.MouseEvent, guideId: string) => {
      e.stopPropagation();
      await softDeleteGuide(guideId);
      await loadGuides();
    },
    [loadGuides],
  );

  const filtered = searchQuery
    ? guides.filter((g) => g.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : guides;

  if (loading) {
    return <p className="text-sm py-4 text-purple">{i18n.t('common.loading')}</p>;
  }

  if (guides.length === 0) {
    return (
      <div className="py-10 text-center flex flex-col items-center">
        {valuescoutStoreBuild ? (
          <ScoutMascot size={84} lively />
        ) : (
          <svg viewBox="0 0 200 200" className="w-20 h-20 animate-[float_3s_ease-in-out_infinite]">
            <style>{`
              @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
              @keyframes sparkle{0%,100%{opacity:.3;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}}
            `}</style>
            <circle cx="45" cy="80" r="3" fill="#818CF8" style={{ animation: 'sparkle 1.5s ease-in-out infinite' }} />
            <circle
              cx="160"
              cy="70"
              r="2.5"
              fill="#818CF8"
              style={{ animation: 'sparkle 1.5s ease-in-out infinite 0.3s' }}
            />
            <circle
              cx="50"
              cy="140"
              r="2"
              fill="#A5B4FC"
              style={{ animation: 'sparkle 1.5s ease-in-out infinite 0.6s' }}
            />
            <circle
              cx="155"
              cy="145"
              r="2.5"
              fill="#818CF8"
              style={{ animation: 'sparkle 1.5s ease-in-out infinite 0.9s' }}
            />
            <circle cx="100" cy="110" r="50" fill="#C7D2FE" />
            <rect x="58" y="110" width="84" height="40" rx="5" fill="#1E1B4B" />
            <path d="M58 110 L58 98 Q58 82 100 82 Q142 82 142 98 L142 110Z" fill="#3730A3" />
            <path d="M58 110 L58 98 Q58 82 100 82 Q142 82 142 98 L142 110Z" fill="#4F46E5" />
            <rect x="58" y="109" width="84" height="2" fill="#C7D2FE" />
            <path d="M82 126 Q88 118 94 126" stroke="#C7D2FE" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M106 126 Q112 118 118 126" stroke="#C7D2FE" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M90 138 Q100 146 110 138" stroke="#C7D2FE" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </svg>
        )}
        <p className="text-lg font-semibold text-foreground mt-4">{i18n.t('library.noGuidesTitle')}</p>
        <p className="text-sm mt-1 text-muted-foreground">{i18n.t('library.noGuidesSub')}</p>
        <button
          type="button"
          onClick={() => void openDashboard()}
          className="mt-4 inline-flex items-center gap-1.5 h-10 text-sm font-semibold text-foreground px-4 rounded-lg bg-secondary hover:bg-lavender transition-colors"
        >
          <LayoutDashboard size={16} />
          {i18n.t('library.openDashboard')}
        </button>
        <p className="text-sm mt-2 text-pretty text-muted-foreground">{i18n.t('library.openDashboardHint')}</p>
      </div>
    );
  }

  if (filtered.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-purple">{i18n.t('library.noMatchingGuides')}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col -mx-2 pb-4">
      {filtered.map((guide) => {
        const isEmpty = guide.stepIds.length === 0;
        return (
          <div
            key={guide.id}
            className="flex items-center gap-3 rounded-xl py-1.5 pr-1 pl-3 cursor-pointer group transition-colors hover:bg-background"
            onClick={() => onOpen(guide.id)}
          >
            <div className="size-7 flex items-center justify-center shrink-0 overflow-hidden">
              <FaviconImg domain={guide.domain} size={20} />
            </div>

            <div className="flex-1 min-w-0">
              <p className={`text-sm font-medium truncate ${isEmpty ? 'text-muted-foreground' : 'text-foreground'}`}>
                {guide.title}
              </p>
              {guide.description && <p className="text-sm text-muted-foreground line-clamp-1">{guide.description}</p>}
              <div className="mt-0.5 flex items-center gap-3 text-sm tabular-nums text-muted-foreground">
                <span className="truncate">{formatRelativeTime(guide.updatedAt)}</span>
                {guide.stepIds.length > 0 && (
                  <span className="shrink-0">
                    {guide.stepIds.length !== 1
                      ? i18n.t('guide.stepCountPlural', [String(guide.stepIds.length)])
                      : i18n.t('guide.stepCount', [String(guide.stepIds.length)])}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center shrink-0">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={(e) => handleStar(e, guide.id)}
                    aria-label={guide.starred ? i18n.t('common.unstar') : i18n.t('common.star')}
                    className={`flex size-9 items-center justify-center rounded-lg transition-colors hover:bg-secondary hover:text-accent ${guide.starred ? 'text-accent' : 'text-muted-foreground'}`}
                  >
                    <Star size={16} strokeWidth={1.75} fill={guide.starred ? 'currentColor' : 'none'} />
                  </button>
                </TooltipTrigger>
                <TooltipContent>{guide.starred ? i18n.t('common.unstar') : i18n.t('common.star')}</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={(e) => handleDelete(e, guide.id)}
                    className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-destructive"
                    aria-label={i18n.t('library.moveToTrash')}
                  >
                    <Trash2 size={16} strokeWidth={1.75} />
                  </button>
                </TooltipTrigger>
                <TooltipContent>{i18n.t('library.moveToTrash')}</TooltipContent>
              </Tooltip>
            </div>
          </div>
        );
      })}
    </div>
  );
}
