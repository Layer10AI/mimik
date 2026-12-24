// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

async function reachReady(store: boolean) {
  vi.resetModules();
  vi.stubGlobal('__VALUESCOUT_STORE__', store);
  const { configureCore } = await import('@mimik/core/env');
  configureCore({
    client: 'extension',
    fetch: globalThis.fetch,
    t: (key) => key,
    assetUrl: (path) => path,
    storage: { get: async () => ({}), set: async () => {} },
  });
  const { OnboardingFlow } = await import('../OnboardingFlow');
  const onFinish = vi.fn();
  render(
    <OnboardingFlow
      validate={vi.fn()}
      requestMicrophoneAccess={async () => {}}
      readyAside={null}
      onFinish={onFinish}
    />,
  );
  const advance = () => fireEvent.click(screen.getAllByRole('button').at(-1)!);
  for (let step = 0; step < 3; step++) advance();
  return { onFinish, advance };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe('onboarding in the ValueScout store build', () => {
  it('ends at the ready step, with no star card and no letter', async () => {
    const { onFinish, advance } = await reachReady(true);
    expect(document.querySelector('.fill-amber-400')).toBeNull();
    advance();
    expect(onFinish).toHaveBeenCalledOnce();
    expect(document.body.innerHTML).not.toContain('Westpoint');
  });

  it('keeps the star card and the letter in the ordinary build', async () => {
    const { onFinish, advance } = await reachReady(false);
    expect(document.querySelector('.fill-amber-400')).not.toBeNull();
    advance();
    expect(onFinish).not.toHaveBeenCalled();
    expect(document.body.innerHTML).toContain('Westpoint');
    advance();
    expect(onFinish).toHaveBeenCalledOnce();
  });
});
