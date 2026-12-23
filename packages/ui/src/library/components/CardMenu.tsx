import { i18n } from '@mimik/core/env';
import { Copy, Ellipsis, RotateCcw, Star, StarOff, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../../components/ui/dropdown-menu';

export function CardMenu({
  guideId,
  starred,
  category,
  onStar,
  onTrash,
  onRestore,
  onPermanentDelete,
  onDuplicate,
}: {
  guideId: string;
  starred: boolean;
  category: string;
  onStar: (e: React.MouseEvent, id: string) => void;
  onTrash: (e: React.MouseEvent, id: string) => void;
  onRestore: (e: React.MouseEvent, id: string) => void;
  onPermanentDelete: (e: React.MouseEvent, id: string) => void;
  onDuplicate: (e: React.MouseEvent, id: string) => void;
}) {
  const items: {
    icon: React.ReactNode;
    label: string;
    onClick: (e: React.MouseEvent) => void;
    destructive?: boolean;
  }[] = [];

  if (category === 'trash') {
    items.push({
      icon: <RotateCcw />,
      label: i18n.t('common.restore'),
      onClick: (e) => {
        onRestore(e, guideId);
      },
    });
    items.push({
      icon: <Trash2 />,
      label: i18n.t('library.deletePermanently'),
      onClick: (e) => {
        onPermanentDelete(e, guideId);
      },
      destructive: true,
    });
  } else {
    items.push({
      icon: starred ? <StarOff /> : <Star />,
      label: starred ? i18n.t('common.unstar') : i18n.t('common.star'),
      onClick: (e) => {
        onStar(e, guideId);
      },
    });
    items.push({
      icon: <Copy />,
      label: i18n.t('library.duplicate'),
      onClick: (e) => {
        onDuplicate(e, guideId);
      },
    });
    items.push({
      icon: <Trash2 />,
      label: i18n.t('library.moveToTrash'),
      onClick: (e) => {
        onTrash(e, guideId);
      },
      destructive: true,
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={i18n.t('editor.moreActions')}
          onClick={(e) => e.stopPropagation()}
          className="relative z-10 flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
        >
          <Ellipsis size={18} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
        {items.map((item) => (
          <DropdownMenuItem
            key={item.label}
            variant={item.destructive ? 'destructive' : 'default'}
            onClick={item.onClick}
          >
            {item.icon}
            {item.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
