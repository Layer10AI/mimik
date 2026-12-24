import { actionSteps } from '@mimik/core/guides/blocks';
import type { ComponentProps } from 'react';
import { useFullview } from '../../stores/use-fullview';
import { GuideContent } from './GuideContent';
import { StepRail } from './StepRail';

export function GuidePage(props: ComponentProps<typeof GuideContent>) {
  const { widened, data } = useFullview((s) => ({
    widened: s.historyOpen || s.transcriptOpen,
    data: s.guideExportData,
  }));
  const steps = data?.guideId === props.guideId ? data.steps : [];
  return (
    <div className="@container flex flex-1">
      {data && !widened && actionSteps(steps).length > 1 && <StepRail steps={steps} screenshots={data.screenshots} />}
      <main className="min-w-0 flex-1 px-8 pt-4 pb-24">
        <div className={`mx-auto ${widened ? 'max-w-[1160px]' : 'max-w-[860px]'}`}>
          <GuideContent {...props} />
        </div>
      </main>
    </div>
  );
}
