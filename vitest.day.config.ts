import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/operating-day/**/*.test.ts'],
    environment: 'node',
    testTimeout: 1800000,
    disableConsoleIntercept: true,
  },
});
