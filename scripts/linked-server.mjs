import { createServer } from 'vite';
import { runLinkedServer } from './linked-runtime.mjs';

const vite = await createServer({
  configFile: false,
  appType: 'custom',
  logLevel: 'error',
  define: { __TEST_LEVELS__: 'false' },
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
});
const { matchHost } = await vite.ssrLoadModule('/src/linked/match-host.ts');
await vite.close();
runLinkedServer(matchHost);
