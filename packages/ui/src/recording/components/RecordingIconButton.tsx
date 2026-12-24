import type { ReactNode } from 'react';
import { Tooltip, TooltipContent, TooltipTrigger } from '../../components/ui/tooltip';

const TONES = {
  default: 'text-muted-foreground hover:bg-secondary hover:text-foreground',
  on: 'bg-primary text-primary-foreground hover:bg-primary/90',
  danger: 'text-muted-foreground hover:bg-destructive/10 hover:text-destructive',
  locked: 'text-muted-foreground/60 cursor-default',
} as const;

interface RecordingIconButtonProps {
  id?: string;
  label: string;
  tone?: keyof typeof TONES;
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}

export function RecordingIconButton({
  id,
  label,
  tone = 'default',
  pressed,
  disabled,
  onClick,
  children,
}: RecordingIconButtonProps) {
  const locked = tone === 'locked';
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span className="inline-flex shrink-0">
          <button
            id={id}
            type="button"
            aria-label={label}
            aria-pressed={pressed}
            aria-disabled={locked || undefined}
            disabled={disabled}
            onClick={locked ? undefined : onClick}
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl transition-colors disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:size-[18px] ${TONES[tone]}`}
          >
            {children}
          </button>
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
