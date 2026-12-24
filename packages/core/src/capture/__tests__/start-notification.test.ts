// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

async function start(store: boolean): Promise<ShadowRoot> {
  vi.resetModules();
  vi.stubGlobal('__VALUESCOUT_STORE__', store);
  const attach = vi.spyOn(Element.prototype, 'attachShadow');
  const { showStartNotification } = await import('@/core/capture/start-notification');
  void showStartNotification();
  return attach.mock.results[0]!.value as ShadowRoot;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.documentElement.querySelectorAll('mimik-notification').forEach((host) => {
    host.remove();
  });
});

describe('the start animation', () => {
  it.each([
    ['Mimik', false, 'M116 122 Q124 112 132 122'],
    ['Scout', true, 'M88 34 Q94 26 100 34'],
  ])('ends with %s winking one eye', async (_name, store, eye) => {
    const shadow = await start(store);
    const winking = [...shadow.querySelectorAll('.wink-eye')];
    expect(winking.map((path) => path.getAttribute('d'))).toEqual([eye]);
  });
});
