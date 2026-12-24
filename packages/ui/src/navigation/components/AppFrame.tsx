import type { ReactNode } from 'react';
import { useSidebarCollapse } from '../hooks/use-sidebar-collapse';
import type { Route } from '../types';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface AppFrameProps {
  route: Route;
  onStartCapture?: () => void;
  onSettings?: () => void;
  settingsExternal?: boolean;
  version?: string;
  guideActions?: ReactNode;
  onGuideMe?: (guideId: string) => void;
  children: ReactNode;
}

export function AppFrame({
  route,
  onStartCapture,
  onSettings,
  settingsExternal,
  version,
  guideActions,
  onGuideMe,
  children,
}: AppFrameProps) {
  const { collapsed, toggle } = useSidebarCollapse();
  return (
    <div className="min-h-dvh flex bg-background">
      <Sidebar
        route={route}
        collapsed={collapsed || route.page === 'guide'}
        onToggle={route.page === 'guide' ? undefined : toggle}
        onStartCapture={onStartCapture}
        onSettings={onSettings}
        settingsExternal={settingsExternal}
        version={version}
      />
      <div className="my-2 mr-2 flex min-w-0 flex-1 flex-col rounded-2xl border border-border bg-card">
        <TopBar route={route} guideActions={guideActions} onGuideMe={onGuideMe} />
        {children}
      </div>
    </div>
  );
}
