import { i18n } from '@mimik/core/env';
import { ExternalLink, FileText, PanelLeftClose, PanelLeftOpen, Settings, Star, Trash2, Video } from 'lucide-react';
import { MascotIcon } from '../../common/components/MascotIcon';
import { useFullview } from '../../stores/use-fullview';
import { navigate } from '../lib/navigate';
import type { Route } from '../types';

interface SidebarProps {
  route: Route;
  collapsed: boolean;
  onToggle?: () => void;
  onStartCapture?: () => void;
  onSettings?: () => void;
  settingsExternal?: boolean;
  version?: string;
}

const navItems = [
  { key: 'all' as const, labelKey: 'library.allGuides' as const, icon: FileText },
  { key: 'starred' as const, labelKey: 'library.starred' as const, icon: Star },
  { key: 'trash' as const, labelKey: 'library.trash' as const, icon: Trash2 },
];

export function Sidebar({
  route,
  collapsed,
  onToggle,
  onStartCapture,
  onSettings,
  settingsExternal,
  version,
}: SidebarProps) {
  const counts = useFullview((s) => s.counts);
  const row = collapsed ? 'justify-center w-11 mx-auto' : 'gap-2.5 px-3';
  const toggleLabel = i18n.t(collapsed ? 'library.expandSidebar' : 'library.collapseSidebar');
  const startLabel = i18n.t('capture.startCapture');
  const settingsLabel = i18n.t('settings.title');

  return (
    <aside
      className={`sticky top-0 h-dvh shrink-0 flex flex-col gap-1 overflow-y-auto py-4 ${collapsed ? 'w-[68px]' : 'w-[228px] px-3'}`}
    >
      <div className={collapsed ? 'flex flex-col items-center gap-2 pb-4' : 'flex items-center gap-2 pl-2 pb-4'}>
        <button
          onClick={() => navigate({ page: 'library', category: 'all' })}
          aria-label={i18n.t('app.name')}
          className="flex min-h-9 items-center gap-2.5 rounded-lg"
        >
          <MascotIcon size={30} />
          {!collapsed && (
            <span className="text-left text-base leading-tight font-bold text-foreground">{i18n.t('app.name')}</span>
          )}
        </button>
        {onToggle && (
          <button
            onClick={onToggle}
            aria-label={toggleLabel}
            title={toggleLabel}
            className={`${collapsed ? '' : 'ml-auto'} flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground`}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} strokeWidth={1.75} />
            ) : (
              <PanelLeftClose size={18} strokeWidth={1.75} />
            )}
          </button>
        )}
      </div>

      {onStartCapture && (
        <button
          onClick={onStartCapture}
          aria-label={startLabel}
          title={collapsed ? startLabel : undefined}
          className={`flex items-center justify-center gap-2 h-11 shrink-0 mb-4 rounded-xl bg-primary text-primary-foreground text-sm font-semibold transition-colors hover:bg-primary/90 ${collapsed ? 'w-11 mx-auto' : ''}`}
        >
          <Video size={18} strokeWidth={1.75} />
          {!collapsed && startLabel}
        </button>
      )}

      {navItems.map((item) => {
        const active = route.page === 'library' ? route.category === item.key : item.key === 'all';
        const label = i18n.t(item.labelKey);
        const count = counts[item.key];
        return (
          <button
            key={item.key}
            onClick={() => navigate({ page: 'library', category: item.key })}
            aria-label={label}
            aria-current={active ? 'page' : undefined}
            title={collapsed ? label : undefined}
            className={`flex items-center h-11 shrink-0 rounded-xl text-sm text-foreground transition-colors ${row} ${active ? 'bg-secondary font-semibold' : 'font-medium hover:bg-foreground/5'}`}
          >
            <item.icon size={18} strokeWidth={1.75} className="shrink-0" />
            {!collapsed && (
              <>
                <span className="flex-1 text-left truncate">{label}</span>
                {count > 0 && <span className="text-sm tabular-nums text-muted-foreground">{count}</span>}
              </>
            )}
          </button>
        );
      })}

      {onSettings && (
        <button
          onClick={onSettings}
          aria-label={settingsLabel}
          title={collapsed ? settingsLabel : undefined}
          className={`mt-auto flex items-center h-11 shrink-0 rounded-xl text-sm font-medium text-foreground transition-colors hover:bg-foreground/5 ${row}`}
        >
          <Settings size={18} strokeWidth={1.75} className="shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{settingsLabel}</span>
              {version && <span className="text-xs font-medium text-muted-foreground">{version}</span>}
              {settingsExternal && <ExternalLink size={12} className="text-muted-foreground" />}
            </>
          )}
        </button>
      )}
    </aside>
  );
}
