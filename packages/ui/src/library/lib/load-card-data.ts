import { getMostCommonDomain } from '@mimik/core/guides/domain';
import { getMostCommonApp } from '@mimik/core/guides/most-common-app';
import { getFirstScreenshot, getScreenshotsForSteps, getStepsForGuide } from '@mimik/core/guides/service';
import type { Guide, Screenshot, Step } from '@mimik/core/guides/types';
import type { GuidePlace } from '../types';

const PREVIEWS = 2;

function placeOf(steps: Step[]): GuidePlace | null {
  const domain = getMostCommonDomain(steps);
  if (domain) return { kind: 'site', name: domain };
  const app = getMostCommonApp(steps);
  return app ? { kind: 'app', name: app.name, id: app.id } : null;
}

export async function loadCardData(guides: Guide[]): Promise<{
  thumbnails: Map<string, Screenshot>;
  previews: Map<string, Screenshot[]>;
  places: Map<string, GuidePlace>;
}> {
  const thumbnails = new Map<string, Screenshot>();
  const previews = new Map<string, Screenshot[]>();
  const places = new Map<string, GuidePlace>();
  for (const guide of guides) {
    const [screenshot, steps] = await Promise.all([getFirstScreenshot(guide.id), getStepsForGuide(guide.id)]);
    if (screenshot) thumbnails.set(guide.id, screenshot);
    const following = steps
      .flatMap((step) => (step.screenshotId && step.id !== screenshot?.stepId ? [step.screenshotId] : []))
      .slice(0, PREVIEWS);
    if (screenshot && following.length > 0) {
      const found = await getScreenshotsForSteps(following);
      previews.set(
        guide.id,
        steps.flatMap((step) => found.get(step.id) ?? []),
      );
    }
    const place = placeOf(steps);
    if (place) places.set(guide.id, place);
  }
  return { thumbnails, previews, places };
}
