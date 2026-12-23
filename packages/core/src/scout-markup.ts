import { SCOUT_FACES, SCOUT_HEAD, SCOUT_LAYERS } from '@/core/scout-shapes';

export function scoutMarkup(head: string, layers: string, face: string): string {
  const line = (d: string, color: string, width: number) =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return [
    ...SCOUT_LAYERS.map((d) => line(d, layers, 9)),
    `<path d="${SCOUT_HEAD}" fill="${head}" stroke="${head}" stroke-width="10" stroke-linejoin="round"/>`,
    ...SCOUT_FACES.happy.eyes.map((d) => line(d, face, 5)),
    line(SCOUT_FACES.happy.mouth, face, 3.5),
  ].join('');
}
