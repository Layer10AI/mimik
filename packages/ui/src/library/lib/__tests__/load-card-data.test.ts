import type { Guide, Step } from '@mimik/core/guides/types';
import { describe, expect, it, vi } from 'vitest';

const STEPS: Record<string, Partial<Step>[]> = {
  site: [{ url: 'https://www.github.com/a' }, { url: 'https://github.com/b' }, { url: 'https://docs.rs/c' }],
  app: [{ url: '' }, { app: { name: 'File Explorer' } }],
  none: [{}],
  shots: ['s1', 's2', 's3', 's4', 's5'].map((id) => ({ id, screenshotId: id === 's2' ? undefined : `shot-${id}` })),
  single: [{ id: 's1', screenshotId: 'shot-s1' }],
};

vi.mock('@mimik/core/guides/service', () => ({
  getFirstScreenshot: async (id: string) => (STEPS[id]![0]!.screenshotId ? { id: 'shot-s1', stepId: 's1' } : null),
  getScreenshotsForSteps: async (ids: string[]) =>
    new Map([...ids].reverse().map((id) => [id.replace('shot-', ''), { id, stepId: id.replace('shot-', '') }])),
  getStepsForGuide: async (id: string) => STEPS[id],
}));

import { loadCardData } from '../load-card-data';

describe('loadCardData', () => {
  it("names a card after the guide's most common site, then its application, else nothing", async () => {
    const guides = ['site', 'app', 'none'].map((id) => ({ id }) as Guide);
    const { places } = await loadCardData(guides);
    expect(places.get('site')).toEqual({ kind: 'site', name: 'github.com' });
    expect(places.get('app')).toEqual({ kind: 'app', name: 'File Explorer' });
    expect(places.has('none')).toBe(false);
  });

  it('previews the two pictures after the cover, in step order, and none for a guide with one', async () => {
    const guides = ['shots', 'single', 'none'].map((id) => ({ id }) as Guide);
    const { thumbnails, previews } = await loadCardData(guides);
    expect(thumbnails.get('shots')?.id).toBe('shot-s1');
    expect(previews.get('shots')?.map((shot) => shot.id)).toEqual(['shot-s3', 'shot-s4']);
    expect(previews.has('single')).toBe(false);
    expect(previews.has('none')).toBe(false);
  });
});
