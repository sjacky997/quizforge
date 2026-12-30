import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative assets keep the build portable under any GitHub Pages project path.
  base: './',
  plugins: [react()],
  build: {
    // The whole 838-question pack is intentionally part of the initial bundle
    // today. Raise this just above that size; more/larger subjects should move
    // to per-subject lazy loading instead of raising the limit again.
    chunkSizeWarningLimit: 600,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
