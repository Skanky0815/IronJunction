import { defineConfig, devices } from '@playwright/test';
const env = (globalThis as { process?: { env: Record<string, string> } })
  .process?.env;
const port = Number(env?.E2E_PORT ?? 5173);
const ci = !!env?.CI;
const vite = 'node node_modules/vite/bin/vite.js';
const serve = `--host 127.0.0.1 --port ${port} --strictPort`;
const editorPort = port + 1;
const editorURL = 'http://127.0.0.1:' + editorPort;
const devSpecs = ['**/asset-editor.spec.ts', '**/economy-planner.spec.ts'];
const appServer = {
  command: ci
    ? `E2E_BUILD=1 VITE_LINKED_SERVER=ws://127.0.0.1:5190 ${vite} build && ${vite} preview --outDir dist-e2e ${serve}`
    : `${vite} ${serve}`,
  url: `http://127.0.0.1:${port}`,
  reuseExistingServer: !ci,
  timeout: 180000,
};
const linkedServer = {
  command:
    'LINKED_DATA=test-results/linked-matches node scripts/linked-server.mjs',
  port: 5190,
  reuseExistingServer: !ci,
  timeout: 60000,
};
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: ci ? 1 : 0,
  workers: Number(env?.E2E_WORKERS ?? (ci ? 1 : 2)),
  timeout: ci ? 90000 : 45000,
  expect: { timeout: 15000 },
  use: {
    baseURL: `http://127.0.0.1:${port}`,
    storageState: {
      cookies: [],
      origins: [
        {
          origin: `http://127.0.0.1:${port}`,
          localStorage: [
            { name: 'ironjunction.startMenu', value: 'false' },
            { name: 'ironjunction.shadows', value: 'false' },
          ],
        },
      ],
    },
    trace: ci ? 'on-first-retry' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    ...devices['Desktop Chrome'],
    viewport: { width: 1440, height: 1000 },
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-webgl'] },
  },
  webServer: ci
    ? [
        appServer,
        linkedServer,
        {
          command: `${vite} --host 127.0.0.1 --port ${editorPort} --strictPort`,
          url: editorURL + '/__asset-editor',
          timeout: 180000,
        },
      ]
    : [appServer, linkedServer],
  projects: ci
    ? [
        { name: 'preview', testIgnore: devSpecs },
        {
          name: 'dev-pages',
          testMatch: devSpecs,
          use: { baseURL: editorURL },
        },
      ]
    : undefined,
  reporter: 'list',
});
