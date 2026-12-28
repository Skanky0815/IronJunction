import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it('takes the released version from the build', async () => {
  vi.stubEnv('VITE_APP_VERSION', '1.2.3');
  const { APP_VERSION } = await import('../../src/site/landing/links');
  expect(APP_VERSION).toBe('1.2.3');
});

it('shows no version in local builds', async () => {
  vi.stubEnv('VITE_APP_VERSION', '');
  const { APP_VERSION } = await import('../../src/site/landing/links');
  expect(APP_VERSION).toBe('');
});
