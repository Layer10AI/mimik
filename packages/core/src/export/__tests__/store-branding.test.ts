import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const NAVY = /1e1b4b|c7d2fe|4f46e5/i;

async function load(store: boolean) {
  vi.resetModules();
  vi.stubGlobal('__VALUESCOUT_STORE__', store);
  const { configureCore } = await import('@/core/env');
  configureCore({
    client: 'extension',
    fetch: globalThis.fetch,
    t: (key) => key,
    assetUrl: (path) => path,
    storage: { get: async () => ({}), set: async () => {} },
  });
  return import('@/core/export/branding');
}

describe('export branding in the ValueScout store build', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('no packaged asset in tests'))),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it.each([
    [false, '#1E1B4B', '/mimik-mark.png'],
    [true, '#B4461B', '/valuescout/mark.png'],
  ])('with the store build %s, defaults to %s and %s', async (store, accent, logo) => {
    const { loadBranding } = await load(store);
    const brand = await loadBranding();
    expect(brand.accent).toBe(accent);
    expect(brand.custom).toBe(false);
    expect(String(vi.mocked(fetch).mock.calls[0]![0])).toContain(logo);
  });

  it('replaces the navy that older store builds saved by themselves, and keeps a chosen color', async () => {
    const { brandColorFrom } = await load(true);
    expect(brandColorFrom({ brandColor: '#1e1b4b' })).toBe('#B4461B');
    expect(brandColorFrom({ brandColor: '#14B8A6' })).toBe('#14B8A6');
    expect(brandColorFrom({ targetColor: '#4F46E5' })).toBe('#B4461B');
  });

  it('keeps navy in the ordinary build', async () => {
    const { brandColorFrom } = await load(false);
    expect(brandColorFrom({ brandColor: '#1e1b4b' })).toBe('#1E1B4B');
  });

  it('offers each preset once, with none of the navy and indigo', async () => {
    const { BRAND_COLORS } = await load(true);
    expect(new Set(BRAND_COLORS).size).toBe(BRAND_COLORS.length);
    expect(BRAND_COLORS.join()).not.toMatch(NAVY);
  });

  it('writes HTML without navy, indigo or lavender', async () => {
    await load(true);
    const { exportGuideAsHTML } = await import('@/core/export/html-export');
    const guide = { id: 'g', title: 'Invite', description: 'How', createdAt: 0, updatedAt: 0 } as never;
    const steps = [
      { id: 'h', guideId: 'g', blockType: 'heading', description: 'Part one' },
      { id: 'c', guideId: 'g', blockType: 'callout', calloutVariant: 'info', description: 'Note' },
      { id: 's', guideId: 'g', action: 'click', description: 'Click Send' },
    ] as never;
    const html = await exportGuideAsHTML(guide, steps, new Map() as never);
    expect(String(html)).toContain('Click Send');
    expect(String(html)).not.toMatch(NAVY);
    expect(String(html)).toContain('#2E2723');
  });
});
