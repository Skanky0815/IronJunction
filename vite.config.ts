import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
const env = (globalThis as { process?: { env: Record<string, string> } })
  .process?.env;
const e2e = env?.E2E_BUILD === '1';
export default defineConfig({
  define: { 'import.meta.env.VITE_ASSET_REVIEW': JSON.stringify(e2e) },
  plugins: [react()],
  build: {
    outDir: e2e ? 'dist-e2e' : 'dist',
    rollupOptions: {
      input: e2e
        ? {
            index: 'index.html',
            spiel: 'spiel.html',
            impressum: 'impressum.html',
            datenschutz: 'datenschutz.html',
            review: 'water-crane-review.html',
            lab: 'asset-lab.html',
            scenarios: 'tests/helpers/scenarios.ts',
          }
        : {
            index: 'index.html',
            spiel: 'spiel.html',
            impressum: 'impressum.html',
            datenschutz: 'datenschutz.html',
            review: 'water-crane-review.html',
            lab: 'asset-lab.html',
          },
      preserveEntrySignatures: e2e ? 'exports-only' : false,
      output: {
        entryFileNames: (chunk) =>
          chunk.name === 'scenarios'
            ? 'e2e-scenarios.js'
            : 'assets/[name]-[hash].js',
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id))
            return 'react';
        },
      },
    },
  },
  test: {
    testTimeout: 30000,
    projects: [
      {
        extends: true,
        test: {
          name: 'logic',
          include: [
            'tests/unit/**/*.test.ts',
            'tests/integration/**/*.test.ts',
          ],
          environment: 'node',
        },
      },
      {
        extends: true,
        test: {
          name: 'ui',
          include: ['tests/ui/**/*.test.tsx'],
          environment: 'jsdom',
        },
      },
    ],
  },
});
