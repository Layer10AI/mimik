import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';

const css = readFileSync(new URL('../../../ui/src/theme.css', import.meta.url), 'utf8');

function palette(selector: string): Record<string, string> {
  const block = css.slice(css.indexOf(selector)).split('}')[0]!;
  return Object.fromEntries([...block.matchAll(/--mimik-([\w-]+): (#\w{6});/g)].map((m) => [m[1]!, m[2]!]));
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('brand', () => {
  it.each([
    [false, undefined, '#4F46E5'],
    [true, 'valuescout', '#B4461B'],
  ])('with the store build %s, marks the page %s and new marks are %s', async (store, brand, color) => {
    vi.stubGlobal('__VALUESCOUT_STORE__', store);
    vi.resetModules();
    const { applyBrand } = await import('../apply-brand');
    const { DEFAULT_TARGET_COLOR } = await import('../screenshot/types');
    const element = { dataset: {} as DOMStringMap } as HTMLElement;
    applyBrand(element);
    expect(element.dataset.brand).toBe(brand);
    expect(DEFAULT_TARGET_COLOR).toBe(color);
  });

  it.each([':root,', ':root[data-brand="valuescout"],'])('keeps text readable in the %s palette', (selector) => {
    const colors = palette(selector);
    for (const surface of ['background', 'card', 'secondary'])
      for (const text of ['foreground', 'muted-foreground'])
        expect(contrast(colors[text]!, colors[surface]!), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors['primary-foreground']!, colors.foreground!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.input!, colors.card!)).toBeGreaterThanOrEqual(3);
  });
});
