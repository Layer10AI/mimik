import { afterEach, describe, expect, it, vi } from 'vitest';

const updater = vi.hoisted(() => ({ on: vi.fn(), checkForUpdates: vi.fn(async () => null) }));

vi.mock('electron', () => ({ app: { isPackaged: true }, dialog: {} }));
vi.mock('electron-updater', () => ({ default: { autoUpdater: updater } }));
vi.mock('../i18n', () => ({ mainI18n: { t: (key: string) => key } }));

async function check(store: boolean) {
  vi.resetModules();
  vi.stubGlobal('__VALUESCOUT_STORE__', store);
  const { checkForUpdates } = await import('../updater');
  checkForUpdates({ notifyWhenUpToDate: false });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('checkForUpdates', () => {
  it('never looks in the original project from the ValueScout app', async () => {
    await check(true);
    expect(updater.checkForUpdates).not.toHaveBeenCalled();
  });

  it('still looks for updates in the ordinary app', async () => {
    await check(false);
    expect(updater.checkForUpdates).toHaveBeenCalledOnce();
  });
});
