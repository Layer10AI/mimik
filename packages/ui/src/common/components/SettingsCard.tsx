import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

interface SettingsCardProps {
  icon?: LucideIcon;
  title?: string;
  hint?: string;
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export function SettingsCard({ icon: Icon, title, hint, action, className, children }: SettingsCardProps) {
  return (
    <div className={cn('rounded-xl border border-border bg-card p-4 space-y-4', className)}>
      {title && (
        <div className="flex items-center gap-3">
          {Icon && (
            <div className="size-9 rounded-lg bg-secondary flex items-center justify-center shrink-0">
              <Icon size={18} strokeWidth={1.75} className="text-accent" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-foreground">{title}</div>
            {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
