import { i18n } from '@mimik/core/env';
import { formatDate } from '@mimik/core/export/utils';
import { Star } from 'lucide-react';
import { FaviconImg } from '../../common/components/FaviconImg';
import { ScreenshotView } from '../../guide/components/ScreenshotView';
import { navigate } from '../../navigation/lib/navigate';
import { useFullview } from '../../stores/use-fullview';
import { CardMenu } from './CardMenu';
import { MimikEyes } from './MimikEyes';

interface GuideGridViewProps {
  columns: number;
  thumbHeight: number | null;
  category: 'all' | 'starred' | 'trash';
  onStar: (e: React.MouseEvent, id: string) => void;
  onTrash: (e: React.MouseEvent, id: string) => void;
  onRestore: (e: React.MouseEvent, id: string) => void;
  onPermanentDelete: (e: React.MouseEvent, id: string) => void;
  onDuplicate: (e: React.MouseEvent, id: string) => void;
}

export function GuideGridView({
  columns,
  thumbHeight,
  category,
  onStar,
  onTrash,
  onRestore,
  onPermanentDelete,
  onDuplicate,
}: GuideGridViewProps) {
  const { guides, thumbnails, previews, places } = useFullview((s) => ({
    guides: s.guides,
    thumbnails: s.thumbnails,
    previews: s.previews,
    places: s.places,
  }));

  return (
    <div className="grid gap-x-6 gap-y-7" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {guides.map((guide) => {
        const thumb = thumbnails.get(guide.id);
        const following = previews.get(guide.id) ?? [];
        const place = places.get(guide.id);
        return (
          <div
            key={guide.id}
            onClick={() => navigate({ page: 'guide', guideId: guide.id })}
            className="group relative flex cursor-pointer flex-col gap-3"
          >
            <div
              className={`relative grid gap-[3px] overflow-hidden rounded-xl bg-border shadow-frame transition-shadow group-hover:shadow-card ${thumbHeight === null ? 'aspect-video' : ''}`}
              style={{
                height: thumbHeight ?? undefined,
                gridTemplateColumns: following.length > 0 ? 'minmax(0, 3fr) minmax(0, 1fr)' : 'minmax(0, 1fr)',
              }}
            >
              {thumb ? (
                <ScreenshotView
                  screenshot={thumb}
                  alt=""
                  crop
                  cache
                  cover
                  className="min-h-0 !rounded-none !border-0"
                  readOnly
                />
              ) : (
                <MimikEyes />
              )}
              {following.length > 0 && (
                <div className="grid min-h-0 auto-rows-fr gap-[3px]">
                  {following.map((screenshot) => (
                    <ScreenshotView
                      key={screenshot.id}
                      screenshot={screenshot}
                      alt=""
                      crop
                      cache
                      cover
                      className="min-h-0 !rounded-none !border-0"
                      readOnly
                    />
                  ))}
                </div>
              )}
              {guide.starred && (
                <span className="absolute top-2 left-2 z-10 flex size-7 items-center justify-center rounded-lg bg-card text-foreground shadow-sm">
                  <Star size={14} fill="currentColor" />
                </span>
              )}
            </div>
            <div className="flex items-start gap-1">
              <div className="min-w-0 flex-1">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate({ page: 'guide', guideId: guide.id });
                  }}
                  className="block w-full truncate text-left text-base font-semibold text-foreground"
                  title={guide.title}
                >
                  {guide.title}
                </button>
                <p className="mt-0.5 flex h-5 min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
                  {place && (
                    <>
                      <FaviconImg domain={place.name} size={16} letterOnly={place.kind === 'app'} appId={place.id} />
                      <span className="truncate">{place.name}</span>
                    </>
                  )}
                </p>
                <p className="mt-0.5 flex gap-3 text-sm tabular-nums text-muted-foreground">
                  <span>
                    {guide.stepIds.length !== 1
                      ? i18n.t('guide.stepCountPlural', [String(guide.stepIds.length)])
                      : i18n.t('guide.stepCount', [String(guide.stepIds.length)])}
                  </span>
                  <span className="truncate">{formatDate(guide.updatedAt)}</span>
                </p>
              </div>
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
