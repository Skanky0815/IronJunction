import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { assetEditorService } from './src/review/asset-editor/editor-service';
const env = (globalThis as { process?: { env: Record<string, string> } })
  .process?.env;
const e2e = env?.E2E_BUILD === '1';
const TEST_LEVEL_MARKERS = ['testebene', 'Testebene'];
const withoutTestLevels = (): Plugin[] =>
  e2e
    ? []
    : [
        {
          name: 'without-test-levels',
          apply: 'build',
          generateBundle(_, bundle) {
            for (const chunk of Object.values(bundle))
              if (
                chunk.type === 'chunk' &&
                TEST_LEVEL_MARKERS.some((marker) => chunk.code.includes(marker))
              )
                this.error(`Testebenen im Produktionsbuild: ${chunk.fileName}`);
          },
        },
      ];
export default defineConfig(({ command }) => ({
  plugins: [react(), assetEditorService(), ...withoutTestLevels()],
  worker: { plugins: withoutTestLevels },
  define: {
    'import.meta.env.VITE_ASSET_REVIEW': JSON.stringify(e2e),
    __TEST_LEVELS__: JSON.stringify(command === 'serve' || e2e),
  },
  server: {
    watch: { ignored: ['**/server/{vendor,storage,database}/**'] },
  },
  build: {
    outDir: e2e ? 'dist-e2e' : 'dist',
    rollupOptions: {
      input: {
        index: 'index.html',
        spiel: 'spiel.html',
        impressum: 'impressum.html',
        datenschutz: 'datenschutz.html',
        review: 'water-crane-review.html',
        lab: 'asset-lab.html',
        editor: 'asset-editor.html',
      },
      preserveEntrySignatures: false,
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        manualChunks(id) {
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id))
            return 'react';
        },
      },
    },
  },
  test: {
    testTimeout: 60000,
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
}));
