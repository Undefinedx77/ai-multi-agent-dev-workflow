import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['patterns/**/*.test.ts', 'tests/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      include: ['patterns/**/*.ts', 'scripts/**/*.ts'],
      exclude: ['**/*.test.ts'],
      reporter: ['text-summary', 'text'],
      thresholds: { 'patterns/**': { lines: 80, branches: 80, functions: 80, statements: 80 } },
    },
  },
});
