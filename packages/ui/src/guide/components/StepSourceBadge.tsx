import { i18n } from '@mimik/core/env';
import { STEP_SOURCE_LABELS } from '@mimik/core/guides/step-source-labels';
import type { DescriptionSource } from '@mimik/core/guides/types';

const STYLES: Record<DescriptionSource, string> = {
  ai: 'bg-secondary text-accent',
  narration: 'bg-success/10 text-success',
  heuristic: 'bg-background text-muted-foreground',
  manual: 'bg-background text-muted-foreground',
};

export function StepSourceBadge({ source }: { source: DescriptionSource | undefined }) {
  if (!source) return null;

  return (
    <span
      className={`inline-block leading-none text-xs font-medium rounded-md px-1.5 py-1 shrink-0 ${STYLES[source]}`}
      title={i18n.t('stepSource.hint')}
    >
      {i18n.t(STEP_SOURCE_LABELS[source])}
    </span>
  );
}
