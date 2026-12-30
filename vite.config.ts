import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative assets keep the build portable under any GitHub Pages project path.
  base: './',
  plugins: [react()],
  build: {
    // The 838-question pack plus its English overlay is intentionally part of
    // the initial bundle today. More/larger subjects and locales should move to
    // per-subject lazy loading instead of raising this limit again.
    chunkSizeWarningLimit: 850,
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
