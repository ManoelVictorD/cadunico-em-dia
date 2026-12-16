import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['src/lib/**'],
      thresholds: { statements: 96, branches: 80, functions: 100, lines: 100 },
    },
    
    include: ['tests/**/*.test.js'],
    environment: 'node',
  },
});
