import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['src/**/*.test.{js,jsx}', 'server/**/*.test.js', 'api/**/*.test.js'],
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    css: true,
    globals: true,
    maxWorkers: 1,
    minWorkers: 1,
    fileParallelism: false,
  },
});
