import { build } from 'vite';

await build({
  configFile: false,
  publicDir: false,
  define: { __TEST_LEVELS__: 'false' },
  ssr: { noExternal: true },
  build: {
    ssr: 'scripts/linked-server-entry.mjs',
    outDir: 'dist-server',
    emptyOutDir: true,
    target: 'node22',
    rollupOptions: {
      external: ['bufferutil', 'utf-8-validate'],
      output: { entryFileNames: 'server.mjs' },
    },
  },
});
