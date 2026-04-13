import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/tests/setupTests.ts',
    css: true,
    include: ['src/tests/**/*.test.ts?(x)'],
    coverage: {
      reporter: ['text', 'html'],
    },
    exclude: ['tests/e2e/**'],
  },
});
