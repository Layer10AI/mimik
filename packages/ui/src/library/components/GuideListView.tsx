import { i18n } from '@mimik/core/env';
import { formatDate } from '@mimik/core/export/utils';
import { Star } from 'lucide-react';
import { FaviconImg } from '../../common/components/FaviconImg';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../components/ui/tooltip';
import { ScreenshotView } from '../../guide/components/ScreenshotView';
import { navigate } from '../../navigation/lib/navigate';
import { useFullview } from '../../stores/use-fullview';
import { CardMenu } from './CardMenu';
import { MimikEyes } from './MimikEyes';

interface GuideListViewProps {
  category: 'all' | 'starred' | 'trash';
  onStar: (e: React.MouseEvent, id: string) => void;
  onTrash: (e: React.MouseEvent, id: string) => void;
  onRestore: (e: React.MouseEvent, id: string) => void;
  onPermanentDelete: (e: React.MouseEvent, id: string) => void;
  onDuplicate: (e: React.MouseEvent, id: string) => void;
}

export function GuideListView({
  category,
  onStar,
  onTrash,
  onRestore,
  onPermanentDelete,
  onDuplicate,
}: GuideListViewProps) {
  const { guides, thumbnails, places } = useFullview((s) => ({
    guides: s.guides,
    thumbnails: s.thumbnails,
    places: s.places,
  }));

  return (
    <div className="flex flex-col gap-1">
      {guides.map((guide) => {
        const thumb = thumbnails.get(guide.id);
        const place = places.get(guide.id);
        return (
          <div
            key={guide.id}
            onClick={() => navigate({ page: 'guide', guideId: guide.id })}
            className="flex items-center gap-4 rounded-xl p-2.5 cursor-pointer transition-colors hover:bg-background"
          >
            <div className="relative w-32 aspect-video shrink-0 overflow-hidden rounded-lg shadow-frame [&_svg]:w-16 [&_svg]:h-auto">
              {thumb ? (
                <ScreenshotView
                  screenshot={thumb}
                  alt={guide.title}
                  crop
                  cache
                  cover
                  className="!rounded-none !border-0 w-full"
                  readOnly
                />
              ) : (
                <MimikEyes />
              )}
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <p className="text-base font-semibold truncate text-foreground">{guide.title}</p>
              {guide.description && <p className="text-sm text-muted-foreground truncate">{guide.description}</p>}
              <p className="flex items-center gap-1.5 min-w-0 text-sm text-muted-foreground">
                {place && (
                  <>
                    <FaviconImg domain={place.name} size={16} letterOnly={place.kind === 'app'} appId={place.id} />
                    <span className="truncate">{place.name}</span>
                  </>
                )}
                <span className={`shrink-0 tabular-nums ${place ? 'ml-2' : ''}`}>
                  {guide.stepIds.length !== 1
                    ? i18n.t('guide.stepCountPlural', [String(guide.stepIds.length)])
                    : i18n.t('guide.stepCount', [String(guide.stepIds.length)])}
                </span>
                <span className="ml-2 shrink-0">{formatDate(guide.updatedAt)}</span>
              </p>
            </div>
            <div className="flex items-center gap-0.5">
              {category !== 'trash' && (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button
                      onClick={(e) => onStar(e, guide.id)}
                      aria-label={guide.starred ? i18n.t('common.unstar') : i18n.t('common.star')}
                      className="flex size-9 items-center justify-center rounded-lg transition-colors text-foreground hover:bg-secondary"
                    >
                      <Star size={18} strokeWidth={1.75} fill={guide.starred ? 'currentColor' : 'none'} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>{guide.starred ? i18n.t('common.unstar') : i18n.t('common.star')}</TooltipContent>
                </Tooltip>
              )}
              <CardMenu
                guideId={guide.id}
                starred={guide.starred}
                category={category}
                onStar={onStar}
                onTrash={onTrash}
                onRestore={onRestore}
                onPermanentDelete={onPermanentDelete}
                onDuplicate={onDuplicate}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
